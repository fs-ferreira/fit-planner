'use strict'

function createSequence({list, interval, onEdit, onChange, onDuplicate}) {
  const { iconButton } = UI
  const { exercises } = CatalogData
  const { displayedTargets, rotatesStations } = WorkoutFormats
  const { clearIntervalExercise } = Plans
  const planning=Boolean(onEdit)
  const editRepeat=planning && createRepeatEditor(onChange,list,interval)
  let plan
  let step
  let positions
  let lastInterval

  function renderExercise(container,id,repeatLabel=''){
    const station=plan.stations[id]
    const sets=Plans.setsFor(plan,id)
    const exercise=Stations.heading(station)
    const targets=planning ? Stations.active(station) : displayedTargets(plan,id,step)
    const variants=Stations.varied(station)?station.levels.map(l=>exercises[l.exerciseId].name):null
    if(planning){
      const rest=Stations.isRest(station)
      const label=(rest?'Editar duração de ':'Editar metas de ')+exercise.name
      const editor=iconButton('pencil',label,()=>onEdit(id),'secondary target-editor')
      const visible=rest?targets.slice(0,1):targets
      const description=visible.map((target,i)=>{
        if(target.amount===null) return 'Sem duração definida'
        if(rest){
          const {minutes,seconds}=WorkoutFormats.restParts(target)
          return [minutes && minutes+' min',seconds && WorkoutFormats.formatNumber(seconds)+' s'].filter(Boolean).join(' ')
        }
        const movement=variants ? variants[i]+' · ' : ''
        const load=Stations.hasLoad(target)?' · '+loadDescription(target):''
        const level=Plans.levelName(plan,i)
        return (level?level+' · ':'')+movement+WorkoutFormats.formatNumber(target.amount)+' '+target.unit+load
      })
      UI.setLabel(editor,editor.title+'. '+(sets>1?sets+' séries. ':'')+description.join('. '))
      editor.setAttribute('aria-haspopup','dialog')
      editor.dataset.target=id
      editor.style.setProperty('--levels',targets.length)
      editor.insertAdjacentHTML('afterbegin',plannerTargetMarkup(visible,Stations.isLift(station),sets))
      const item=transferItem(id,exercise.name,'',exercise.symbol)
      item.setAttribute('aria-keyshortcuts',plan.interval===id?'Alt+ArrowLeft':'Alt+ArrowLeft Alt+ArrowUp Alt+ArrowDown')
      const actions=document.createElement('div')
      actions.className='station-actions'
      actions.append(iconButton('duplicate','Duplicar '+exercise.name,()=>onDuplicate(id),'icon-button compact-action duplicate-station'))
      container.append(item,editor,actions)
    }else{
      container.innerHTML=workoutRow(exercise,targets,variants,station.splitWeights,sets,repeatLabel,rotatesStations(plan.format.type))
    }
  }

  function renderInterval(target){
    target.replaceChildren()
    target.className='interval'
    target.hidden=!plan.interval
    if(!plan.interval) return
    const rotating=rotatesStations(plan.format.type)
    const label='Antes de cada exercício'
    const info=document.createElement('div')
    info.className='exercise-info'
    target.append(info)
    renderExercise(info,plan.interval,rotating?label+' · Etapa própria':label)
    if(planning){
      const title=document.createElement('div')
      title.className='interval-title'
      title.innerHTML=icon('repeat')+label+(rotating?'<b>Etapa própria</b>':'')
      const clear=iconButton('repeatOff','Desativar intervalo e manter '+Stations.heading(plan.stations[plan.interval]).name+' na sequência',()=>{
        const position=clearIntervalExercise(plan)
        onChange()
        list.children[position].querySelector('.set-interval').focus()
      })
      clear.classList.add('secondary','compact-action')
      clear.id='clear-interval'
      title.append(clear)
      target.prepend(title)
    }
  }

  function renderSequence(){
    list.replaceChildren()
    const order=plan.order
    order.forEach((id,i)=>{
      const name=Stations.heading(plan.stations[id]).name
      const row=document.createElement('li')
      renderExercise(row,id)
      if(planning){
        const label=Stations.isRest(plan.stations[id])?'Repetir Rest entre exercícios':'Configurar séries de '+name
        const repeat=iconButton('repeat',label,()=>editRepeat(plan,i,repeat))
        repeat.setAttribute('aria-controls','repeat-dialog')
        repeat.setAttribute('aria-haspopup','dialog')
        repeat.setAttribute('aria-expanded','false')
        repeat.classList.toggle('multiple',plan.stations[id].sets>1)
        repeat.classList.add('secondary','set-interval')
        repeat.classList.add('compact-action')
        row.querySelector('.station-actions').prepend(repeat)
      }
      list.append(row)
    })
  }

  // Os itens são recriados na edição. O identificador acompanha cada ocorrência.
  function animateOrder(previous){
    const rows=Array.from(list.children)
    const height=rows[0]?.getBoundingClientRect().height
    if(!height) return
    rows.forEach((row,index)=>{
      const before=previous.get(plan.order[index])
      if(before===index) return
      if(before===undefined || Math.abs(before-index)>2){
        UI.animate(row,{opacity:.25,transform:'translateX(-14px)'})
      }else{
        UI.animate(row,{transform:'translateY('+((before-index)*height)+'px)'},220)
      }
    })
  }

  return function render(nextPlan,currentStep=0){
    const previous=planning && plan===nextPlan && UI.motion.matches && positions
    plan=nextPlan
    step=currentStep
    renderInterval(interval)
    renderSequence()
    if(planning){
      if(previous){
        if(plan.interval && lastInterval!==plan.interval) UI.animate(interval,{opacity:.4,transform:'translateY(8px)'})
        // Deixe a seleção e a rolagem por teclado alcançarem a posição final primeiro.
        queueMicrotask(()=>animateOrder(previous))
      }
      positions=new Map(plan.order.map((id,i)=>[id,i]))
      lastInterval=plan.interval
    }
  }
}
