'use strict'

function createSequence({list, interval, onEdit, onChange}) {
  const { exerciseHeading, iconButton } = UI
  const { exercises } = CatalogData
  const { displayedTargets, rotatesStations } = WorkoutFormats
  const { setIntervalExercise, clearIntervalExercise } = Plans
  const planning=Boolean(onEdit)
  let plan
  let step

  function renderExercise(container,id){
    const exercise=exercises[id]
    let targets=planning ? plan.targets[id] : displayedTargets(plan,id,step)
    if(!planning && targets.every(t=>t.amount===targets[0].amount && t.unit===targets[0].unit && t.weight===targets[0].weight && t.weightUnit===targets[0].weightUnit)){
      targets=targets.slice(0,1)
    }
    const markup=targetMarkup(targets,plan.levels)
    if(planning){
      const editor=iconButton('pencil','Editar metas de '+exercise.name,()=>onEdit(id),'secondary target-editor')
      editor.dataset.target=id
      editor.insertAdjacentHTML('afterbegin',markup)
      const item=transferItem(id)
      item.setAttribute('aria-keyshortcuts',plan.interval===id?'Alt+ArrowLeft':'Alt+ArrowLeft Alt+ArrowUp Alt+ArrowDown')
      container.append(item,editor)
    }else{
      container.innerHTML=exerciseHeading(id)+markup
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
      const clear=iconButton('repeatOff','Desativar intervalo e manter '+exercises[plan.interval].name+' na sequência',()=>{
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
      const name=exercises[id].name
      const row=document.createElement('li')
      renderExercise(row,id)
      if(planning){
        const repeat=iconButton('repeat','Usar '+name+' como intervalo',()=>{
          setIntervalExercise(plan,i)
          onChange()
          interval.focus()
        })
        repeat.classList.add('secondary','set-interval')
        row.append(repeat)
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
