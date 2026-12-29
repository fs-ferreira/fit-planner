'use strict'

function createFormatEditor({getPlan, getSection, onChange, remapRemoved}) {
  const { $, createEditor, iconButton, markSelected } = UI
  const { names } = Plans
  const { formats, validFormat, formatNumber, readSteps, usesMinutes } = WorkoutFormats
  const { setupChoice, setChoice } = Choice
  const editor=createEditor('format',onChange)
  const formatDialog=editor.dialog
  const steppers=Array.from(editor.form.querySelectorAll('input[type=number]'),UI.createStepper)
  setupChoice($('#metric'),'ladder')
  const levelNames=$('#level-names')
  const groupPanel=$('#group-levels')
  let sources

  function offerGrouping(plan){
    const match=Plans.genderPairs(plan)
    groupPanel.hidden=!match
    if(!match) return
    groupPanel.querySelector('p').textContent=match.blocked
      ? 'Para agrupar os pares Masc e Fem, escolha o mesmo movimento em cada par.'
      : 'Agrupe os pares Masc e Fem em '+match.pairs.map(pair=>pair.name).join(', ')+
        '. Os dois pesos serão mantidos.'+(match.different?' Há metas diferentes. Escolha quais manter em toda a seção.':'')
    $('#group-male').hidden=Boolean(match.blocked)
    $('#group-female').hidden=!match.different
    $('#group-male').textContent=match.different?'Manter metas masculinas':'Agrupar por gênero'
    function group(preferFemale){
      sources=match.pairs.map(pair=>({...pair,preferFemale}))
      levelNames.replaceChildren()
      match.pairs.forEach(({name},i)=>addLevel(name,i))
      groupPanel.hidden=true
      editor.clearError()
      levelNames.querySelector('input').focus()
    }
    $('#group-male').onclick=()=>group(false)
    $('#group-female').onclick=()=>group(true)
  }

  levelNames.oninput=()=>{groupPanel.hidden=true}

  function refreshLevelSummary(){
    const count=levelNames.children.length
    $('#level-count').textContent=count
    Array.from(levelNames.children).forEach((row,index)=>{
      const number=index+1
      row.firstChild.setAttribute('aria-label','Nome do nível '+number)
      const remove=row.querySelector('button')
      remove.disabled=count===1
      UI.setLabel(remove,'Remover nível '+number)
    })
  }

  function addLevel(name,source){
    const row=document.createElement('div')
    const input=document.createElement('input')
    row.className='field field-group'
    input.value=name
    input.maxLength=24
    input.placeholder='Nome do nível'
    row.dataset.source=source
    const remove=iconButton('remove','Remover nível',()=>{
      groupPanel.hidden=true
      const next=row.nextElementSibling || row.previousElementSibling
      row.remove()
      editor.clearError()
      refreshLevelSummary()
      next?.querySelector('input').focus()
    })
    remove.classList.add('compact-action')
    row.append(input,remove)
    levelNames.append(row)
    refreshLevelSummary()
    return input
  }
  $('#add-level').onclick=()=>{
    groupPanel.hidden=true
    const source=levelNames.lastElementChild.dataset.source
    addLevel('Nível '+(levelNames.children.length+1),source).select()
  }

  function chooseFormat(type){
    $('#format-form').dataset.type=type
    markSelected($('#format-options').children,button=>button.value===type)
    hideFormatTip()
    $('#duration-fields').hidden=usesMinutes(type) || type==='tabata'
    $('#duration-label').textContent=type==='amrap'?'Minutos':'Limite (min)'
    $('#minutes-field').hidden=!usesMinutes(type)
    $('#minute-label').textContent=type==='death'?'Limite (min)':'Minutos'
    steppers.forEach(sync=>sync())
    $('#rounds-field').hidden=type!=='rft'
    $('#ladder-fields').hidden=type!=='ladder'
    editor.clearError()
  }

  function hideFormatTip(){
    const tip=formatDialog.querySelector('.format-tip:not([hidden])')
    if(tip) tip.hidden=true
  }

  function showFormatTip(button,tip){
    hideFormatTip()
    tip.hidden=false
    positionFormatTip(button,tip)
  }

  function positionFormatTip(button,tip){
    UI.positionPopover(tip,button,{align:'center',side:'top'})
  }
  formatDialog.addEventListener('scroll',hideFormatTip)
  formatDialog.addEventListener('close',hideFormatTip)
  window.addEventListener('resize',()=>{
    const tip=formatDialog.querySelector('.format-tip:not([hidden])')
    if(tip) positionFormatTip(formatDialog.querySelector('[aria-describedby="'+tip.id+'"]'),tip)
  })
  formatDialog.addEventListener('keydown',event=>{
    if(event.key==='Escape' && formatDialog.querySelector('.format-tip:not([hidden])')){
      event.preventDefault()
      hideFormatTip()
    }
  })
  for(const [type,[label,description]] of Object.entries(formats)){
    const button=UI.createButton('option',label)
    button.value=type
    const tip=document.createElement('div')
    tip.id='format-tip-'+type
    tip.className='popover format-tip'
    tip.hidden=true
    tip.setAttribute('role','tooltip')
    tip.textContent=description
    formatDialog.append(tip)
    button.setAttribute('aria-describedby',tip.id)
    button.onpointerenter=event=>{
      if(event.pointerType!=='touch') showFormatTip(button,tip)
    }
    button.onpointerleave=button.onblur=()=>tip.hidden=true
    button.onfocus=()=>{
      if(button.matches(':focus-visible')) showFormatTip(button,tip)
    }
    button.onclick=event=>{
      chooseFormat(type)
      if(event.pointerType==='touch') showFormatTip(button,tip)
    }
    $('#format-options').append(button)
  }
  $('#edit-format').onclick=()=>{
    const editing=getSection()
    const {levels,format}=getPlan()
    $('#format-heading').innerHTML=icon(editing?'wod':'warmup')+names[editing]+' · Formato'
    $('#duration-min').value=Math.floor(format.duration/60)
    $('#duration-sec').value=format.duration%60
    $('#total-minutes').value=Math.ceil(format.duration/60)
    $('#rounds').value=format.rounds || 2
    setChoice($('#metric'),format.metric || 'reps')
    $('#steps').value=(format.steps || [21,15,9]).map(formatNumber).join('-')
    sources=levels.map((_,i)=>i)
    offerGrouping(getPlan())
    $('#level-config').open=!groupPanel.hidden
    levelNames.replaceChildren()
    levels.forEach(addLevel)
    chooseFormat(format.type)
    editor.open()
    $('#format-options [aria-pressed=true]').focus()
    hideFormatTip()
  }

  editor.onSubmit(fail=>{
    const type=editor.form.dataset.type
    for(const input of $('#format-fields').querySelectorAll('input')){
      if(!input.closest('[hidden]') && !input.validity.valid) return fail(input,'Use um número inteiro entre '+input.min+' e '+input.max+'.')
    }
    const format={type,duration:Number($('#duration-min').value)*60+Number($('#duration-sec').value)}
    if(type==='tabata') format.duration=240
    if(usesMinutes(type)) format.duration=Number($('#total-minutes').value)*60
    if(type==='rft') format.rounds=Number($('#rounds').value)
    if(!format.duration) return fail($('#duration-min'),'Informe pelo menos 1 segundo.')
    if(type==='ladder'){
      format.metric=$('#metric').value
      format.steps=readSteps($('#steps').value)
      if(!validFormat(format)) return fail($('#steps'),'Use dois ou mais valores positivos separados por hífen. Repetições devem ser inteiras.')
    }
    const rows=Array.from(levelNames.children)
    const levels=rows.map(row=>row.firstChild.value.trim())
    const invalid=levels.findIndex((name,i)=>!name || levels.some((other,j)=>i!==j && name.toLowerCase()===other.toLowerCase()))
    if(invalid!==-1){
      $('#level-config').open=true
      return fail(rows[invalid].firstChild,'Use um nome diferente para cada nível.')
    }
    const plan=getPlan()
    const mapping=rows.map(row=>sources[Number(row.dataset.source)])
    for(const station of Object.values(plan.stations)) Stations.remap(station,mapping)
    remapRemoved(mapping)
    plan.levels=levels
    plan.format=format
    return true
  })
}
