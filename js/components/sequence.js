'use strict'

function createSequence({list, interval, onEdit, onChange, onDuplicate}) {
  const { iconButton } = UI
  const { exercises } = CatalogData
  const { displayedTargets, rotatesStations } = WorkoutFormats
  const { setIntervalExercise, clearIntervalExercise } = Plans
  const planning=Boolean(onEdit)
  let plan
  let step
  let positions
  let lastInterval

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
    const stage=rotating?'<b>Etapa própria</b>':''
    target.innerHTML='<div class="interval-title">'+icon('repeat')+'Antes de cada exercício'+stage+'</div>'+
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
