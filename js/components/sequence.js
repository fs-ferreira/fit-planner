'use strict'

function createSequence({list, interval, onEdit, onChange, onDuplicate}) {
  const { iconButton } = UI
  const { exercises } = CatalogData
  const { displayedTargets, rotatesStations } = WorkoutFormats
  const { setIntervalExercise, clearIntervalExercise } = Plans
  const planning=Boolean(onEdit)
  let plan
  let step

  function renderExercise(container,id){
    const station=plan.stations[id]
    const exercise=Stations.heading(station)
    const targets=planning ? Stations.active(station) : displayedTargets(plan,id,step)
    const variants=Stations.varied(station)?station.levels.map(l=>exercises[l.exerciseId].name):null
    if(planning){
      const editor=iconButton('pencil','Editar metas de '+exercise.name,()=>onEdit(id),'secondary target-editor')
      const description=targets.map((target,i)=>{
        const movement=variants ? variants[i]+' · ' : ''
        const load=target.weight===null?'':' · '+WorkoutFormats.formatNumber(target.weight)+' '+target.weightUnit
        return plan.levels[i]+' · '+movement+WorkoutFormats.formatNumber(target.amount)+' '+target.unit+load
      })
      UI.setLabel(editor,editor.title+'. '+description.join('. '))
      editor.setAttribute('aria-haspopup','dialog')
      editor.dataset.target=id
      editor.style.setProperty('--levels',targets.length)
      editor.insertAdjacentHTML('afterbegin',plannerTargetMarkup(targets,Stations.isLift(station)))
      const item=transferItem(id,exercise.name,'',exercise.symbol)
      item.setAttribute('aria-keyshortcuts',plan.interval===id?'Alt+ArrowLeft':'Alt+ArrowLeft Alt+ArrowUp Alt+ArrowDown')
      const actions=document.createElement('div')
      actions.className='station-actions'
      actions.append(iconButton('duplicate','Duplicar '+exercise.name,()=>onDuplicate(id),'icon-button compact-action duplicate-station'))
      container.append(item,editor,actions)
    }else{
      container.innerHTML=workoutRow(exercise,targets,variants)
    }
  }

  function renderInterval(target){
    target.replaceChildren()
    target.hidden=!plan.interval
    if(!plan.interval) return
    target.className='interval'
    const rotating=rotatesStations(plan.format.type)
    const frequency=rotating?'<b>Etapa própria</b>':plan.order.length ? '<b>'+plan.order.length+'× por volta</b>' : ''
    target.innerHTML='<div class="interval-title">'+icon('repeat')+'Antes de cada exercício'+frequency+'</div>'+
      '<div class="exercise-info"></div>'
    renderExercise(target.querySelector('.exercise-info'),plan.interval)
    if(planning){
      const clear=iconButton('repeatOff','Desativar intervalo e manter '+Stations.heading(plan.stations[plan.interval]).name+' na sequência',()=>{
        const position=clearIntervalExercise(plan)
        onChange()
        list.children[position].querySelector('.set-interval').focus()
      })
      clear.classList.add('secondary','compact-action')
      clear.id='clear-interval'
      target.querySelector('.interval-title').append(clear)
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
        const repeat=iconButton('repeat','Usar '+name+' como intervalo',()=>{
          setIntervalExercise(plan,i)
          onChange()
          interval.focus()
        })
        repeat.classList.add('secondary','set-interval')
        repeat.classList.add('compact-action')
        row.querySelector('.station-actions').prepend(repeat)
      }
      list.append(row)
    })
  }

  return function render(nextPlan,currentStep=0){
    plan=nextPlan
    step=currentStep
    renderInterval(interval)
    renderSequence()
  }
}
