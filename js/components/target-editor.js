'use strict'

function createTargetEditor({getPlan,getSection,onChange}){
  const { $,createEditor }=UI
  const {exercises,starts,catches}=CatalogData
  const {units,names,sharedValue,conflictingUnits,validTarget,levelName}=Plans
  const {formatNumber,readDecimal}=WorkoutFormats
  const {setupChoice,setChoice}=Choice
  let station,family,inserting,position,choosing,lift
  const changed=()=>onChange(station.id,inserting)
  const editor=createEditor('target',changed)
  const editRest=createRestEditor(changed,commit)
  const {form:targetForm,dialog:targetDialog}=editor
  const targetUnit=targetForm.elements.unit
  const weightUnit=targetForm.elements.weightUnit
  const vary=$('#vary-movement')
  const fields=$('#movement-fields')
  const amounts=$('#amount-fields')
  const weights=$('#weight-fields')
  const split=$('#vary-weight')
  const shared=$('#shared-weight')
  $('#weight-label').insertAdjacentHTML('beforeend',genderKey())
  for(const [value,label] of Object.entries(units)) targetUnit.add(new Option(label,value))
  setupChoice(targetUnit,'shared')
  setupChoice(weightUnit,'shared')

  function setWeightEnabled(enabled){
    $('#weight-switch').setAttribute('aria-checked',enabled)
    $('#weight-label .gender-key').hidden=!station.splitWeights
    split.setAttribute('aria-checked',station.splitWeights)
    shared.hidden=true
    for(const input of $('#load-fields').querySelectorAll('input,select,button')) input.disabled=!enabled
  }
  $('#weight-switch').onclick=()=>{
    setWeightEnabled(weightUnit.disabled)
    editor.clearError()
  }

  function changeSplit(enabled,preferFemale=false){
    const targets=Stations.active(station)
    for(const [i,pair] of [...weights.children].entries()){
      const inputs=pair.querySelectorAll('input')
      const next=weightInputs(targets[i],levelName(getPlan(),i),enabled)
      const value=inputs[preferFemale?1:0].value
      for(const input of next.querySelectorAll('input')) input.value=value
      pair.replaceWith(next)
    }
    station.splitWeights=enabled
    setWeightEnabled(true)
    editor.clearError()
    split.focus()
  }
  split.onclick=()=>{
    if(!station.splitWeights) return changeSplit(true)
    const differs=[...weights.children].some(pair=>{
      const [m,f]=pair.querySelectorAll('input')
      return m.value.trim()!==f.value.trim()
    })
    if(!differs) return changeSplit(false)
    shared.hidden=false
    shared.querySelector('p').textContent=station.levels.length===1?'Qual peso manter?':'Qual peso manter em cada nível?'
    $('#keep-both').focus()
  }
  $('#keep-male').onclick=()=>changeSplit(false)
  $('#keep-female').onclick=()=>changeSplit(false,true)
  $('#keep-both').onclick=()=>{
    shared.hidden=true
    split.focus()
    editor.clearError()
  }

  function fillValues(){
    const targets=Stations.active(station)
    targets.forEach((target,i)=>{
      if(!lift || i===0) amounts.children[lift?0:i].value=formatNumber(target.amount)
      weights.children[i].replaceWith(weightInputs(target,levelName(getPlan(),i),station.splitWeights))
    })
    setWeightEnabled(!weightUnit.disabled || targets.some(Stations.hasLoad))
  }

  // Só a cópia do diálogo recebe as trocas até a confirmação.
  function capture(fail){
    if(!shared.hidden) return fail($('#keep-both'),'Escolha quais cargas manter.')
    const unit=targetUnit.value
    if(!unit || (!weightUnit.disabled && !weightUnit.value)){
      const missing=unit ? weightUnit : targetUnit
      return fail(missing.nextElementSibling,station.levels.length===1?'Escolha a unidade.':'Escolha uma unidade comum para todos os níveis.')
    }
    const values=[]
    for(const [i,pair] of [...weights.children].entries()){
      const input=amounts.children[lift?0:i]
      const loads=[...pair.querySelectorAll('input')]
      const parsed=loads.map(load=>weightUnit.disabled || !load.value.trim() ? null : readDecimal(load.value))
      const bad=parsed.findIndex(value=>!Stations.validWeight(value))
      if(bad!==-1) return fail(loads[bad],loads[bad].getAttribute('aria-label')+' · Informe um peso positivo, zero ou deixe em branco.')
      const amount=readDecimal(input.value)
      const value=Stations.setWeights({amount},...parsed)
      if(!validTarget({...value,unit,weightUnit:weightUnit.value||'kg'})){
        const message=unit==='reps'?'Informe um número inteiro de repetições maior que zero.':'Informe uma meta maior que zero.'
        return fail(input,input.getAttribute('aria-label')+' · '+message)
      }
      values.push(value)
    }
    station.levels.forEach((level,i)=>{level.targets[level.exerciseId]=values[i]})
    station.unit=unit
    station.weightUnit=weightUnit.value||'kg'
    delete station.review
    $('#unit-review').hidden=!station.liftReview
    return true
  }

  function selector(parent,key,label,options,value,index,change){
    const field=document.createElement('select')
    const block=document.createElement('div')
    block.className='form-field'
    const title=document.createElement('label')
    title.className='field-label'
    title.textContent=label
    block.append(title,field)
    parent.append(block)
    field.name=key
    for(const [id,text] of options) field.add(new Option(text,id))
    field.value=value
    setupChoice(field,index??'all')
    const button=field.nextElementSibling
    if(index!==null) button.setAttribute('aria-label',label+' · '+getPlan().levels[index])
    field.addEventListener('change',event=>{
      event.stopPropagation()
      if(!field.value) return
      if(!capture(editor.fail)){
        setChoice(field,value)
        return
      }
      const id=change(field.value)
      Stations.choose(station,getSection(),id,index)
      choosing=false
      renderMovements()
      fillValues()
      const next=document.getElementById(button.id) ?? fields.querySelector('.choice')
      next.focus()
    })
  }

  function renderMovements(){
    fields.replaceChildren()
    $('#movement-options').hidden=family.variants.length===1
    if(family.variants.length===1) return
    vary.hidden=lift || station.levels.length===1
    vary.setAttribute('aria-checked',station.varyByLevel)
    const options=ids=>ids.map(id=>[id,exercises[id].name])
    if(choosing){
      const ids=[...new Set(station.levels.map(l=>l.exerciseId))]
      selector(fields,'common','Escolha o movimento compartilhado',options(ids),'',null,id=>id)
      return
    }
    const levels=station.varyByLevel?station.levels:[station.levels[0]]
    for(const [i,level] of levels.entries()){
      const index=station.varyByLevel?i:null
      const group=document.createElement('div')
      group.className='movement-group'
      fields.append(group)
      if(index!==null){
        const heading=document.createElement('strong')
        heading.textContent=getPlan().levels[i]
        group.append(heading)
      }
      const exercise=exercises[level.exerciseId]
      if(!exercise.lift){
        selector(group,'movement','Movimento',options(family.variants),level.exerciseId,index,id=>id)
        continue
      }
      const variant=(start,receive)=>family.variants.find(id=>exercises[id].start===start && exercises[id].receive===receive)
      for(const [key,label,list] of [['start','Saída',starts],['receive','Recepção',catches]]){
        selector(group,key,label,list.map(v=>[v,v]),exercise[key],index,
          value=>key==='start'?variant(value,exercise.receive):variant(exercise.start,value))
      }
      const preview=document.createElement('output')
      preview.textContent=exercise.name
      group.append(preview)
    }
  }

  vary.onclick=()=>{
    if(lift) return
    station.varyByLevel=!station.varyByLevel
    choosing=!station.varyByLevel && Stations.varied(station)
    editor.clearError()
    renderMovements()
    if(choosing) fields.querySelector('.choice').focus()
  }

  function editTargets(id,addition=null,index){
    const plan=getPlan()
    inserting=Boolean(addition)
    position=index
    station=addition??structuredClone(plan.stations[id])
    family=Families.byId.get(station.familyId)
    const heading=icon(exercises[family.variants[0]].symbol,'exercise')+names[getSection()]+' · '+family.name
    if(Stations.isRest(station)) return editRest(station,heading)
    lift=Stations.isLift(station)
    station.varyByLevel=!lift && station.varyByLevel
    const sharedLift=lift && station.levels.length>1
    $('#target-rows').classList.toggle('single-target',station.levels.length===1)
    $('#target-rows').classList.toggle('shared-lift',sharedLift)
    $('#lift-label').hidden=!sharedLift
    choosing=false
    const targets=Stations.active(station)
    targetForm.querySelector('[type=submit]').textContent=inserting?'Adicionar':'Concluir'
    $('#target-heading').innerHTML=heading
    const loaded=targets.filter(Stations.hasLoad)
    setChoice(targetUnit,sharedValue(targets,'unit'))
    setChoice(weightUnit,loaded.length ? sharedValue(loaded,'weightUnit') : targets[0].weightUnit)
    const note=$('#target-note')
    const notes={
      tabata:'No Tabata, o esforço dura 20 s. A meta fica salva para outros formatos.',
      death:'No Death By…, a meta começa em 1 e aumenta a cada minuto.',
      ladder:'Durante a Ladder, a progressão substitui os valores na unidade escolhida.'
    }
    note.textContent=plan.interval===station.id && plan.format.type!=='tabata' ? '' : notes[plan.format.type] || ''
    note.hidden=!note.textContent
    const review=$('#unit-review')
    review.hidden=!station.liftReview && !conflictingUnits(targets)
    const message=station.liftReview
      ? 'O treino anterior tinha movimentos ou metas diferentes. Confira a variação comum, a meta e as cargas antes de concluir.'
      : 'Escolha uma unidade comum e revise os valores anteriores.'
    review.textContent=message+' '+(station.liftReview??targets).map((t,i)=>
      (targets.length>1?plan.levels[i]+' · ':'')+(t.exerciseId?exercises[t.exerciseId].name+' · ':'')+
      formatNumber(t.amount)+' '+t.unit+(Stations.hasLoad(t)?' / '+loadDescription(t):'')
    ).join('  |  ')
    for(const selector of ['#level-headings','#amount-fields','#weight-fields']) $(selector).replaceChildren()
    $('#target-rows').style.setProperty('--levels',targets.length)
    targetDialog.style.width=Math.max(520,350+targets.length*155)/16+'rem'
    targets.forEach((target,i)=>{
      const title=document.createElement('span')
      title.style.setProperty('--level',i+1)
      const name=levelName(plan,i)
      title.textContent=name || 'Meta'
      $('#level-headings').append(title)
      weights.append(weightInputs(target,name,station.splitWeights))
      if(!lift || i===0){
        const input=document.createElement('input')
        input.className='field numeric'
        input.name='amount'
        input.style.setProperty('--level',i+1)
        input.inputMode='decimal'
        input.setAttribute('aria-label',sharedLift?'Meta comum':name?'Meta · '+name:'Meta')
        input.value=formatNumber(target.amount)
        amounts.append(input)
      }
    })
    setWeightEnabled(loaded.length>0 || station.splitWeights)
    renderMovements()
    editor.open()
    if(inserting && family.variants.length>1) fields.querySelector('.choice').focus()
    else amounts.firstElementChild.select()
  }

  function commit(){
    if(inserting) return Plans.insert(getPlan(),station,position)
    getPlan().stations[station.id]=station
    return true
  }
  editor.onSubmit(fail=>{
    if(choosing) return fail(fields.querySelector('.choice'),'Escolha o movimento para todos os níveis.')
    if(!capture(fail)) return
    if(weightUnit.disabled) station.splitWeights=false
    delete station.liftReview
    return commit()
  })
  return editTargets
}
