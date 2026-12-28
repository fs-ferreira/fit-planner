'use strict'

function createTargetEditor({getPlan,getSection,onChange}){
  const { $,createEditor }=UI
  const {exercises,starts,catches}=CatalogData
  const {units,names,sharedValue,conflictingUnits,validTarget}=Plans
  const {formatNumber,readDecimal}=WorkoutFormats
  const {setupChoice,setChoice}=Choice
  let station,family,inserting,position,choosing,lift
  const editor=createEditor('target',()=>onChange(station.id,inserting))
  const {form:targetForm,dialog:targetDialog}=editor
  const targetUnit=targetForm.elements.unit
  const weightUnit=targetForm.elements.weightUnit
  const vary=$('#vary-movement')
  const fields=$('#movement-fields')
  const amounts=$('#amount-fields')
  const weights=$('#weight-fields')
  for(const [value,label] of Object.entries(units)) targetUnit.add(new Option(label,value))
  setupChoice(targetUnit,'shared')
  setupChoice(weightUnit,'shared')

  function setWeightEnabled(enabled){
    $('#weight-switch').setAttribute('aria-checked',enabled)
    for(const input of $('#load-fields').querySelectorAll('input,select,button')) input.disabled=!enabled
  }
  $('#weight-switch').onclick=()=>{
    setWeightEnabled(weightUnit.disabled)
    editor.clearError()
  }

  function fillValues(){
    const targets=Stations.active(station)
    targets.forEach((target,i)=>{
      if(!lift || i===0) amounts.children[lift?0:i].value=formatNumber(target.amount)
      weights.children[i].value=target.weight===null?'':formatNumber(target.weight)
    })
    setWeightEnabled(!weightUnit.disabled || targets.some(t=>t.weight!==null))
  }

  // Só a cópia do diálogo recebe as trocas até a confirmação.
  function capture(fail){
    const unit=targetUnit.value
    if(!unit || (!weightUnit.disabled && !weightUnit.value)){
      const missing=unit ? weightUnit : targetUnit
      return fail(missing.nextElementSibling,'Escolha uma unidade comum para todos os níveis.')
    }
    const values=[]
    for(const [i,load] of [...weights.children].entries()){
      const input=amounts.children[lift?0:i]
      const weight=weightUnit.disabled || !load.value.trim() ? null : readDecimal(load.value)
      const amount=readDecimal(input.value)
      if(!validTarget({amount,unit,weight,weightUnit:weightUnit.value||'kg'})){
        const badWeight=weight!==null && (!Number.isFinite(weight) || weight<0)
        const message=badWeight ? 'Informe um peso positivo, zero ou deixe em branco.'
          : unit==='reps'?'Informe um número inteiro de repetições maior que zero.':'Informe uma meta maior que zero.'
        const label=lift && !badWeight?'Meta comum':getPlan().levels[i]
        return fail(badWeight?load:input,label+' · '+message)
      }
      values.push({amount,weight})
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
    lift=Stations.isLift(station)
    station.varyByLevel=!lift && station.varyByLevel
    $('#target-rows').classList.toggle('shared-lift',lift)
    $('#lift-label').hidden=!lift
    choosing=false
    const targets=Stations.active(station)
    targetForm.querySelector('[type=submit]').textContent=inserting?'Adicionar':'Concluir'
    $('#target-heading').innerHTML=icon(exercises[family.variants[0]].symbol,'exercise')+names[getSection()]+' · '+family.name
    const loaded=targets.filter(t=>t.weight!==null)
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
      plan.levels[i]+' · '+(t.exerciseId?exercises[t.exerciseId].name+' · ':'')+
      formatNumber(t.amount)+' '+t.unit+(t.weight===null?'':' / '+formatNumber(t.weight)+' '+t.weightUnit)
    ).join('  |  ')
    for(const selector of ['#level-headings','#amount-fields','#weight-fields']) $(selector).replaceChildren()
    $('#target-rows').style.setProperty('--levels',targets.length)
    targetDialog.style.width=Math.max(520,350+targets.length*155)+'px'
    targets.forEach((target,i)=>{
      const title=document.createElement('span')
      title.style.setProperty('--level',i+1)
      title.textContent=targets.length===1 && !lift?'Meta':plan.levels[i]
      $('#level-headings').append(title)
      for(const [key,label] of [['amount','Meta'],['weight','Peso']]){
        if(lift && key==='amount' && i>0) continue
        const input=document.createElement('input')
        input.className='field numeric'
        input.name=key
        input.inputMode='decimal'
        input.setAttribute('aria-label',lift && key==='amount'?'Meta comum':label+' · '+plan.levels[i])
        input.value=target[key]===null?'':formatNumber(target[key])
        if(key==='weight') input.placeholder='—'
        $('#'+key+'-fields').append(input)
      }
    })
    setWeightEnabled(loaded.length>0)
    renderMovements()
    editor.open()
    if(inserting && family.variants.length>1) fields.querySelector('.choice').focus()
    else amounts.firstElementChild.select()
  }

  editor.onSubmit(fail=>{
    if(choosing) return fail(fields.querySelector('.choice'),'Escolha o movimento para todos os níveis.')
    if(!capture(fail)) return
    delete station.liftReview
    if(inserting) return Plans.insert(getPlan(),station,position)
    getPlan().stations[station.id]=station
    return true
  })
  return editTargets
}
