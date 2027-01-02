'use strict'

function createRepeatEditor(onChange,list,interval){
  const {$}=UI
  const editor=UI.createEditor('repeat',finish)
  const count=$('#set-count')
  const sets=$('#repeat-sets')
  const between=$('#repeat-interval')
  const note=$('#repeat-note')
  const stepper=$('#set-stepper')
  count.max=Stations.maxSets
  const sync=UI.createStepper(count)
  let plan,index,trigger

  function position(){
    if(editor.dialog.open) UI.positionPopover(editor.dialog,trigger,{align:'end'})
  }

  function refresh(){
    sync()
    count.disabled=between.checked
    stepper.inert=between.checked
    if(between.checked){
      const previous=plan.interval && Stations.heading(plan.stations[plan.interval]).name
      note.textContent='Uma vez antes de cada exercício.'+(previous?' '+previous+' volta à sequência.':'')
    }else{
      note.textContent=WorkoutFormats.rotatesStations(plan.format.type)
        ?'Cada série ocupa uma etapa do cronômetro.':'Complete as séries antes de passar ao próximo exercício.'
    }
    position()
  }

  function finish(){
    onChange()
    if(between.checked) interval.focus()
    else list.children[index].querySelector('.set-interval').focus()
  }

  editor.onSubmit(fail=>{
    if(between.checked) Plans.setIntervalExercise(plan,index)
    else{
      if(!Stations.validSets(count.valueAsNumber)){
        return fail(count,'Informe um número inteiro de 1 a '+Stations.maxSets+'.')
      }
      plan.stations[plan.order[index]].sets=count.valueAsNumber
    }
    return true
  })
  editor.form.addEventListener('change',refresh)
  editor.dialog.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'))
  window.addEventListener('resize',position)

  return (draft,i,button)=>{
    plan=draft
    index=i
    trigger=button
    const station=plan.stations[plan.order[i]]
    $('#repeat-heading').textContent=Stations.heading(station).name
    const rest=Stations.isRest(station)
    sets.disabled=rest
    stepper.hidden=rest
    between.checked=rest
    sets.checked=!rest
    count.value=station.sets
    trigger.setAttribute('aria-expanded','true')
    editor.open()
    refresh()
  }
}
