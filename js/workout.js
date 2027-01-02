'use strict'

function createWorkout(plans, {enableAudio, beep}) {
  const { $ } = UI
  const stageName=(plan,id)=>Stations.heading(plan.stations[id]).name
  const { names, samePlan } = Plans
  const { formatTitle, readyInstruction, highlightedStation, rotatesStations, clockText, stageInfo } = WorkoutFormats
  const display=$('#display')
  const sheet=$('#workout-sequence')
  const expand=$('#expand-sequence')
  const renderSequence=createSequence({list:$('#stations'), interval:$('#interval')})

  function timerState(duration){
    return {duration,phase:'ready',running:false,remaining:duration*1000,step:0,rest:false}
  }
  const sections=plans.map(plan=>({base:plan,plan,...timerState(plan.format.duration)}))
  let index=0
  let name
  let current=sections[index]
  let lastSecond
  let board=false

  function updateBoard(){
    display.classList.toggle('board',board)
    display.classList.toggle('expanded',board || expand.getAttribute('aria-expanded')==='true')
    $('#board-heading').hidden=!board
    $('#board-toggle').setAttribute('aria-checked',String(!board))
    const title=names[index]+' · '+formatTitle(current.plan.format)
    $('#session-mode').textContent=title
    $('#board-section').textContent=title
    $('#board-name').textContent=name || ''
    $('#board-cap').textContent=clockText(current.plan.format.duration)
  }
  $('#board-toggle').onclick=()=>{
    if(!board && current.running) toggle()
    board=!board
    updateBoard()
    if($('#settings').matches(':popover-open')) $('#settings').hidePopover()
  }

  function revealStep(){
    const row=sheet.querySelector('.current-step')
    if(!row || display.hidden || sheet.scrollHeight<=sheet.clientHeight) return
    const bounds=row.getBoundingClientRect()
    const top=sheet.querySelector('.heading').getBoundingClientRect().bottom
    const bottom=sheet.getBoundingClientRect().bottom-2
    if(bounds.top<top || bounds.height>bottom-top) sheet.scrollTop+=bounds.top-top
    else if(bounds.bottom>bottom) sheet.scrollTop+=bounds.bottom-bottom
  }

  // A área disponível também muda ao girar a tela ou alterar a faixa do relógio.
  new ResizeObserver(()=>{
    if(current.phase==='work') revealStep()
  }).observe(sheet)

  function toggleLayout(){
    const expanded=display.classList.toggle('expanded')
    expand.setAttribute('aria-expanded',expanded)
    UI.setLabel(expand,expanded?'Restaurar tela dividida':'Expandir sequência')
    revealStep()
  }

  expand.onclick=()=>{
    if(!UI.motion.matches) return toggleLayout()
    if(document.startViewTransition){
      // Girar a tela pode cancelar a animação entre as duas capturas.
      // O navegador ainda aplica o novo layout uma única vez.
      const transition=document.startViewTransition(toggleLayout)
      transition.ready.catch(error=>{
        if(error.name!=='InvalidStateError' && error.name!=='AbortError') throw error
      })
      return
    }
    toggleLayout()
    const direction=display.classList.contains('expanded')?1:-1
    UI.animate($('.clock'),{opacity:.6,transform:'translateY('+(direction*24)+'px)'},260)
    UI.animate(sheet,{opacity:.6,transform:'translateX('+(direction*16)+'px)'},260)
  }

  function pending(section){
    return ['prep','work'].includes(section.phase) || section.plan!==section.base
  }

  function replaces({plans,fresh},i){
    // A biblioteca inicia uma sessão nova. O Planner mantém as seções sem mudança na execução.
    return fresh || !samePlan(Plans.execution(sections[i].base),Plans.execution(plans[i]))
  }

  function affected(next){
    return names.filter((_,i)=>pending(sections[i]) && replaces(next,i))
  }

  function applyPlans(next){
    sections.forEach((section,i)=>{
      const plan=next.plans[i]
      if(replaces(next,i)){
        Object.assign(section,{base:plan,plan},timerState(plan.format.duration))
      }else{
        if(section.plan===section.base) section.plan=plan
        section.base=plan
      }
    })
    name=next.name
  }

  function open(i){
    const switched=index!==i
    index=i
    current=sections[i]
    $('#session-name').textContent=name || ''
    $('#session-name').title=name || ''
    updateBoard()
    const issue=Plans.validateDrafts([current.plan],i)
    const warning=$('#sequence-warning')
    warning.hidden=!issue
    warning.textContent=!issue?'':!current.plan.order.length
      ?'Adicione um exercício à sequência de '+names[i]+' no Planner.'
      :issue.message || 'Revise as metas e unidades desta seção no Planner.'
    for(const button of [$('#play'),$('#reset'),$('#adjust-loads')]) button.disabled=Boolean(issue)
    $('#adjust-loads').hidden=!Plans.selectedIds(current.plan).some(id=>!Stations.isRest(current.plan.stations[id]))
    sheet.scrollTop=0
    renderHeadings()
    renderList()
    update()
    if(switched) UI.animate(sheet,{opacity:.55,transform:'translateY(6px)'})
  }

  function renderHeadings(){
    const {plan}=current
    const {levels}=plan
    const single=levels.length===1
    $('#format').hidden=!plan.order.length && !plan.interval
    sheet.style.setProperty('--levels',levels.length)
    sheet.classList.toggle('one-level',single)
    sheet.classList.toggle('many-levels',levels.length>=3)
    sheet.classList.toggle('wide-goals',levels.length>=4)
    $('#format').replaceChildren(...workoutHeadings(plan).map((name,index)=>{
      const column=document.createElement('span')
      column.id='level-column-'+index
      column.textContent=name
      return column
    }))
  }

  function renderList(){
    const plan=current.plan
    const adjusted=current.base!==plan
    $('#adjust-loads').classList.toggle('adjusted',adjusted)
    UI.setLabel($('#adjust-loads'),adjusted?'Cargas ajustadas nesta sessão · Editar':'Ajustar cargas da sessão')
    const varied=Plans.selectedIds(plan).filter(id=>Stations.varied(plan.stations[id])).length
    display.classList.toggle('compact',plan.order.length+varied>5 || plan.levels.length>=3)
    renderSequence(plan,current.step)
    const next=highlightedStation(current)
    if(next){
      $('#interval').classList.toggle('current-step',plan.interval===next)
      for(const [i,row] of Array.from($('#stations').children).entries()){
        row.classList.toggle('current-step',plan.order[i]===next)
      }
      if(current.phase==='work') revealStep()
    }
  }

  function paint(seconds){
    const {phase,plan,step,duration}=current
    const {type}=plan.format
    const active=phase==='work'
    const stage=stageInfo(current)
    const prep=phase==='prep'
    const warning=active && seconds<=10
    const labels={
      ready:readyInstruction(plan.format),prep:'Prepare-se',
      work:warning?'Últimos segundos':'Tempo restante',
      done:'Tempo encerrado'
    }
    let status=labels[phase]
    if(stage.seconds!==undefined){
      const next=highlightedStation(current)
      if(type==='death') status='Repita a sequência · Meta '+(step+1)
      else if(stage.rest) status=next?'Descanso · A seguir, '+stageName(plan,next):'Descanso final'
      else status=stageName(plan,next)
      status+=' · '+stage.seconds+' s'
    }
    if(!current.running && (prep || active)) status+=' · Pausado'
    $('#status').textContent=status
    $('#time').textContent=clockText(seconds)
    const bar=$('#bar')
    bar.classList.toggle('ticking',current.running && seconds===lastSecond-1)
    bar.style.transform='scaleX('+seconds/(prep?10:duration)+')'
    document.body.classList.toggle('warning',warning)
    lastSecond=seconds
  }

  function update(){
    const active=['prep','work'].includes(current.phase)
    document.body.classList.toggle('active',active)
    $('#play').innerHTML=current.running?icon('pause')+'Pausar':icon('play')+(active?'Continuar':'Iniciar')
    paint(Math.ceil(current.remaining/1000))
  }

  function finish(){
    current.running=false
    current.phase='done'
    sheet.querySelector('.current-step')?.classList.remove('current-step')
    beep(880,.3)
    beep(660,.3,.25)
    beep(440,.9,.5)
    update()
  }

  function tick(){
    if(!current.running) return
    const now=performance.now()
    const started=current.phase==='prep' && now>=current.end
    if(started){
      current.phase='work'
      current.end+=current.duration*1000
    }
    current.remaining=Math.max(0,current.end-now)
    const seconds=Math.ceil(current.remaining/1000)
    if(!seconds){
      finish()
      return
    }
    if(!started && seconds===lastSecond) return
    const stage=stageInfo(current)
    const newStage=stage.step!==undefined && stage.step!==current.step
    const restChanged=Boolean(stage.rest)!==Boolean(current.rest)
    current.rest=Boolean(stage.rest)
    if(newStage) current.step=stage.step
    if(newStage || restChanged || (started && rotatesStations(current.plan.format.type))) renderList()
    if(started) beep(1200,.7)
    else if(newStage) beep(1200,.4)
    else if(stage.rest && restChanged) beep(500,.4)
    else if(seconds<=10) beep(current.phase==='prep'?650:950,.18)
    paint(seconds)
  }

  function toggle(){
    if(board) return
    if($('#play').disabled) return
    if(current.running){
      tick()
      current.running=false
    }else{
      enableAudio()
      if(['ready','done'].includes(current.phase)){
        current.step=0
        current.rest=false
        current.phase='prep'
        current.remaining=10000
        renderList()
        beep(650,.18)
      }
      current.end=performance.now()+current.remaining
      current.running=true
    }
    update()
  }

  function reset(){
    Object.assign(current,timerState(current.duration))
    sheet.scrollTop=0
    renderList()
    update()
  }
  $('#play').onclick=toggle
  $('#reset').onclick=reset
  const editLoads=createSessionLoads(plan=>{
    current.plan=samePlan(current.base,plan)?current.base:plan
    updateBoard()
    renderHeadings()
    renderList()
  })
  $('#adjust-loads').onclick=()=>{
    if(current.running) toggle()
    editLoads(current.plan,current.base,names[index])
  }
  document.addEventListener('keydown',event=>{
    if(event.code==='Space' && !$('#display').hidden && !$('dialog[open]') && (event.target===document.body || event.target===$('#play'))){
      event.preventDefault()
      if(!event.repeat) toggle()
    }
  })
  setInterval(tick,40)
  return {
    open, applyPlans, affected,
    hasProgress:()=>sections.some(pending),
    pause(){ if(current.running) toggle() },
    get index(){ return index }
  }
}
