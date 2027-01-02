'use strict'

function createSessionLoads(onChange){
  const { $ }=UI
  const { formatNumber }=WorkoutFormats
  const list=$('#loads-list')
  const ladder=$('#loads-ladder')
  const steps=ladder.querySelector('input')
  const editor=UI.createEditor('loads',()=>onChange(result.plan))
  const submit=editor.form.querySelector('.primary')
  submit.textContent='Aplicar à sessão'
  let current,original,rows,result

  function label(text){
    const span=document.createElement('span')
    span.textContent=text
    return span
  }

  function renderRow(plan,id,index){
    const station=plan.stations[id]
    const interval=id===plan.interval
    const fixedUnit=Plans.loadLadder(plan) && !interval
    const name=Stations.heading(station).name
    const position=interval?'Intervalo':String(index+(plan.interval?0:1))
    const varied=Stations.varied(station)
    const row=document.createElement('div')
    row.className='load-row'
    const title=document.createElement('strong')
    title.append(label(position),name)
    row.append(title)
    if(station.splitWeights) row.insertAdjacentHTML('beforeend',genderKey())
    const fields=Stations.active(station).map((target,i)=>{
      const cell=document.createElement('div')
      const exercise=CatalogData.exercises[station.levels[i].exerciseId].name
      if(varied) cell.append(label(exercise))
      row.append(cell)
      const pair=weightInputs(target,[position,exercise,Plans.levelName(plan,i)].filter(Boolean).join(' · '),station.splitWeights,
        fixedUnit && station.weightUnit===plan.format.metric)
      cell.append(pair)
      return pair.querySelectorAll('input')
    })
    if(fixedUnit){
      row.append(label(station.weightUnit))
      list.append(row)
      return {id,fields}
    }
    const unit=document.createElement('select')
    unit.name='sessionUnit'
    unit.setAttribute('aria-label','Unidade de peso · '+position+' · '+name)
    for(const value of Stations.weightUnits) unit.add(new Option(value))
    unit.value=station.weightUnit
    row.append(unit)
    Choice.setupChoice(unit,index)
    list.append(row)
    return {id,fields,unit}
  }

  function render(plan){
    editor.clearError()
    ladder.hidden=!Plans.loadLadder(plan)
    if(!ladder.hidden){
      ladder.querySelector('span').textContent='Cargas da Ladder por volta ('+plan.format.metric+')'
      steps.value=plan.format.steps.map(formatNumber).join('-')
    }
    const header=document.createElement('div')
    header.className='load-row load-head'
    const columns=plan.levels.length===1 ? ['Peso'] : plan.levels
    header.append(...['Exercício',...columns,'Unid.'].map(label))
    list.replaceChildren(header)
    list.style.setProperty('--levels',plan.levels.length)
    rows=Plans.selectedIds(plan).flatMap((id,i)=>Stations.isRest(plan.stations[id])?[]:[renderRow(plan,id,i)])
    list.scrollTop=0
    list.scrollLeft=0
  }

  $('#restore-loads').onclick=()=>render(original)
  editor.onSubmit(fail=>{
    const changes=rows.map(({id,fields,unit})=>({
      id,values:fields.map(pair=>pair[0]?.value),femaleValues:fields.map(pair=>pair[1]?.value),unit:unit?.value
    }))
    result=Plans.withSessionLoads(current,changes,steps.value)
    if(result.error){
      const field=result.id ? rows.find(row=>row.id===result.id).fields[result.index][result.female?1:0] : steps
      return fail(field,result.error)
    }
    return true
  })

  return (plan,base,name)=>{
    current=plan
    original=base
    $('#loads-heading').textContent='Ajustar cargas · '+name
    const review=Boolean(Plans.validateDrafts([plan]))
    $('#loads-warning').hidden=!review
    $('#cancel-loads').textContent=review?'Fechar':'Cancelar'
    for(const item of [$('#loads-note'),list,$('#restore-loads'),submit]) item.hidden=review
    if(review){
      list.replaceChildren()
      ladder.hidden=true
    }else render(plan)
    editor.open()
  }
}
