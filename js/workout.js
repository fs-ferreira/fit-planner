'use strict'

function createWorkout(plans, {enableAudio, beep}) {
  const { $ } = UI
  const { exercises } = CatalogData
  const { names, samePlan, levelLabel } = Plans
  const { formats, timeline, rotatesStations, clockText, stageInfo } = WorkoutFormats
  const renderSequence=createSequence({list:$('#stations'), interval:$('#interval')})

  function timerState(duration){
    return {duration,phase:'ready',running:false,remaining:duration*1000,step:0,rest:false}
  }
  const sections=plans.map(plan=>({plan,...timerState(plan.format.duration)}))
  let index=0
  let current=sections[index]
  let lastSecond

  function applyPlans(next){
    sections.forEach((section,i)=>{
      if(!samePlan(section.plan,next[i])){
        Object.assign(section,timerState(next[i].format.duration),{plan:next[i]})
      }
    })
    renderList()
  }

  function open(i){
    index=i
    current=sections[i]
    $('#mode').textContent=names[i]+' · '+formats[current.plan.format.type][0]
    $('#format').textContent=levelLabel(current.plan)
    renderList()
    update()
  }

  function renderList(){
    const plan=current.plan
    $('#display').classList.toggle('compact',plan.order.length>5)
    const {type}=plan.format
    renderSequence(plan,current.step)
    const order=timeline(plan)
    const focus=rotatesStations(type)
    const inRest=stageInfo(current).rest && current.step<7
    const next=order[(current.step+(inRest?1:0))%order.length]
    if(focus){
      $('#interval').classList.toggle('current-step',plan.interval===next)
      for(const [i,row] of Array.from($('#stations').children).entries()){
        row.classList.toggle('current-step',plan.order[i]===next)
      }
    }
    const reminder=order.includes('lunge') && plan.targets.lunge.every(t=>t.unit==='reps') ? ' Cada passo para trás vale uma repetição.' : ''
    const hints={
      amrap:'Faça o máximo de voltas possível.'+reminder,
      time:'Complete a sequência uma vez e descanse até o fim.',
      rft:plan.format.rounds===1?'Faça uma volta dentro do tempo total.':'Faça '+plan.format.rounds+' voltas dentro do tempo total.',
      emom:'Faça a meta destacada e descanse até o próximo minuto.',
      tabata:'Alterne 20 s de esforço e 10 s de descanso.',
      chipper:'Complete a meta de cada exercício antes de passar ao próximo.',
      ladder:'Siga os valores da esquerda para a direita, um por volta.',
      death:'Repita a sequência a cada minuto. Se não atingir a meta, descanse até o fim.'
    }
    $('footer').textContent=hints[type]
  }

  function paint(seconds){
    const {phase,plan,step,duration}=current
    const {type}=plan.format
    const active=phase==='work'
    const stage=stageInfo(current)
    const prep=phase==='prep'
    const warning=active && seconds<=10
    const labels={
      ready:'Tempo definido',prep:'Prepare-se',
      work:warning?'Últimos segundos':'Tempo restante',
      done:'Tempo encerrado'
    }
    let status=labels[phase]
    if(stage.seconds!==undefined){
      const order=timeline(plan)
      const next=order[step%order.length]
      if(type==='death') status='Meta · '+(step+1)+' por exercício'
      else if(stage.rest) status=step===7?'Descanso final':'Descanso · A seguir, '+exercises[order[(step+1)%order.length]].name
      else status=exercises[next].name
      status+=' · '+stage.seconds+' s'
    }
    if(!current.running && (prep || active)) status+=' · Pausado'
    $('#status').textContent=status
    $('#time').textContent=clockText(seconds)
    $('#bar').style.width=(seconds/(prep?10:duration)*100)+'%'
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
    if(newStage || restChanged) renderList()
    if(started) beep(1200,.7)
    else if(newStage) beep(1200,.4)
    else if(stage.rest && restChanged) beep(500,.4)
    else if(seconds<=10) beep(current.phase==='prep'?650:950,.18)
    paint(seconds)
  }

  function toggle(){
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
    renderList()
    update()
  }
  $('#play').onclick=toggle
  $('#reset').onclick=reset
  document.addEventListener('keydown',event=>{
    if(event.code==='Space' && !$('#display').hidden && !$('dialog[open]') && (event.target===document.body || event.target===$('#play'))){
      event.preventDefault()
      if(!event.repeat) toggle()
    }
  })
  setInterval(tick,40)
  return {
    open, applyPlans,
    pause(){ if(current.running) toggle() },
    get index(){ return index }
  }
}
