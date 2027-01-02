'use strict'

function createFormatEditor({getPlan, getSection, onChange, remapRemoved}) {
  const { $, createEditor, iconButton, markSelected } = UI
  const { names } = Plans
  const { formats, validFormat, formatNumber, readSteps, usesMinutes } = WorkoutFormats
  const { setupChoice, setChoice } = Choice
  let rows
  const editor=createEditor('format',()=>{
    onChange()
    if(rows.length===1) $('#edit-format').focus()
  })
  const formatDialog=editor.dialog
  const resetDuration=createDuration($('#duration-fields'))
  const resetMinutes=createDuration($('#minutes-field'))
  const syncRounds=UI.createStepper($('#rounds'))
  setupChoice($('#metric'),'ladder')
  const levelNames=$('#level-names')
  const groupPanel=$('#group-levels')
  const addButton=$('#add-level')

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
      rows=match.pairs.map(pair=>({name:pair.name,source:{...pair,preferFemale}}))
      refreshLevels(0)
    }
    $('#group-male').onclick=()=>group(false)
    $('#group-female').onclick=()=>group(true)
  }

  function renderLevels(){
    const single=rows.length===1
    $('#levels-heading').hidden=single
    $('#level-count').textContent=single?'':rows.length
    levelNames.hidden=single
    levelNames.replaceChildren()
    if(single) return
    rows.forEach((row,index)=>{
      const field=document.createElement('div')
      field.className='field field-group'
      const input=document.createElement('input')
      input.value=row.name
      input.maxLength=24
      input.placeholder='Nome do nível'
      input.setAttribute('aria-label','Nome do nível '+(index+1))
      input.oninput=()=>{
        row.name=input.value
        groupPanel.hidden=true
      }
      const remove=iconButton('remove','Remover nível '+(index+1),()=>{
        rows.splice(index,1)
        refreshLevels(Math.min(index,rows.length-1))
      },'icon-button compact-action')
      field.append(input,remove)
      levelNames.append(field)
    })
  }

  function refreshLevels(index){
    groupPanel.hidden=true
    editor.clearError()
    renderLevels()
    if(rows.length===1) addButton.focus()
    else levelNames.children[index].querySelector('input').select()
  }

  addButton.onclick=()=>{
    const last=rows.at(-1)
    if(rows.length===1 && (!last.name.trim() || last.name===names[getSection()])) last.name='Iniciante'
    let number=rows.length+1
    let name=number===2?'Avançado':'Nível '+number
    if(number===2 && last.name.trim().toLowerCase()==='avançado') name='Iniciante'
    while(rows.some(row=>row.name.trim().toLowerCase()===name.toLowerCase())) name='Nível '+(++number)
    rows.push({name,source:last.source})
    refreshLevels(rows.length-1)
  }

  function chooseFormat(type){
    $('#format-form').dataset.type=type
    markSelected($('#format-options').children,button=>button.value===type)
    hideFormatTip()
    $('#tabata-info').hidden=type!=='tabata'
    $('#duration-fields').hidden=usesMinutes(type) || type==='tabata'
    $('#duration-label').textContent=type==='amrap'?'Minutos':'Limite (min)'
    $('#minutes-field').hidden=!usesMinutes(type)
    $('#minute-label').textContent=type==='death'?'Limite (min)':'Minutos'
    if(usesMinutes(type)) resetMinutes()
    else if(type!=='tabata') resetDuration()
    syncRounds()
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
  function openFormat(editLevels){
    const editing=getSection()
    const {levels,format}=getPlan()
    $('#format-heading').innerHTML=icon(editing?'wod':'warmup')+names[editing]+' · Formato'
    $('#duration-min').value=Math.floor(format.duration/60)
    $('#duration-sec').value=format.duration%60
    $('#total-minutes').value=Math.ceil(format.duration/60)
    $('#rounds').value=format.rounds || 2
    setChoice($('#metric'),format.metric || 'reps')
    $('#steps').value=(format.steps || [21,15,9]).map(formatNumber).join('-')
    rows=levels.map((name,source)=>({name,source}))
    offerGrouping(getPlan())
    renderLevels()
    chooseFormat(format.type)
    editor.open()
    if(editLevels) levelNames.querySelector('input').select()
    else $('#format-options [aria-pressed=true]').focus()
    hideFormatTip()
  }
  $('#edit-format').onclick=()=>openFormat(false)
  $('#volume').onclick=()=>openFormat(true)

  editor.onSubmit(fail=>{
    const type=editor.form.dataset.type
    for(const input of $('#format-fields').querySelectorAll('input')){
      if(!input.closest('[hidden]') && !input.validity.valid) return fail(input,'Use um número inteiro entre '+input.min+' e '+input.max+'.')
    }
    const format={type,duration:Number($('#duration-min').value)*60+Number($('#duration-sec').value)}
    if(type==='tabata') format.duration=240
    if(usesMinutes(type)) format.duration=Number($('#total-minutes').value)*60
    if(type==='rft') format.rounds=Number($('#rounds').value)
    if(!format.duration){
      if(usesMinutes(type)) return fail($('#total-minutes'),'Informe pelo menos 1 minuto.')
      return fail($('#duration-min'),'Informe pelo menos 1 segundo.')
    }
    if(type==='ladder'){
      format.metric=$('#metric').value
      format.steps=readSteps($('#steps').value)
      if(!validFormat(format)) return fail($('#steps'),'Use dois ou mais valores positivos separados por hífen. Repetições devem ser inteiras.')
    }
    const plan=getPlan()
    const levels=rows.map(row=>row.name.trim())
    if(levels.length===1){
      // Abrir e concluir o formato de um treino antigo não deve apagar o nome salvo.
      levels[0]=plan.levels.length===1 ? plan.levels[0] : ''
    }else{
      const invalid=levels.findIndex((name,i)=>!name || levels.some((other,j)=>i!==j && name.toLowerCase()===other.toLowerCase()))
      if(invalid!==-1) return fail(levelNames.children[invalid].querySelector('input'),'Use um nome diferente para cada nível.')
    }
    const mapping=rows.map(row=>row.source)
    for(const station of Object.values(plan.stations)) Stations.remap(station,mapping)
    remapRemoved(mapping)
    plan.levels=levels
    plan.format=format
    return true
  })
}
