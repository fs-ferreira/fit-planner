'use strict'

function createTargetEditor({getPlan, getSection, onChange}) {
  const { $, createEditor } = UI
  const { exercises } = CatalogData
  const { units, names, sharedValue, conflictingUnits, validTarget } = Plans
  const { formatNumber, readDecimal } = WorkoutFormats
  const { setupChoice, setChoice } = Choice
  const editor=createEditor('target',()=>{
    onChange()
    $('#planner [data-target="'+targetForm.dataset.exercise+'"]').focus()
  })
  const {form:targetForm, dialog:targetDialog}=editor
  const targetUnit=targetForm.elements.unit
  const weightUnit=targetForm.elements.weightUnit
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

  function editTargets(id){
    const plan=getPlan()
    const targets=plan.targets[id]
    targetForm.dataset.exercise=id
    $('#target-heading').innerHTML=icon(exercises[id].symbol,'exercise')+names[getSection()]+' · '+exercises[id].name
    const loaded=targets.filter(t=>t.weight!==null)
    setChoice(targetUnit,sharedValue(targets,'unit'))
    setChoice(weightUnit,loaded.length ? sharedValue(loaded,'weightUnit') : targets[0].weightUnit)
    const note=$('#target-note')
    const notes={
      tabata:'No Tabata, o esforço dura 20 s. A meta fica salva para outros formatos.',
      death:'No Death By…, a meta começa em 1 e aumenta a cada minuto.',
      ladder:'Durante a Ladder, a progressão substitui os valores na unidade escolhida.'
    }
    note.textContent=plan.interval===id && plan.format.type!=='tabata' ? '' : notes[plan.format.type] || ''
    note.hidden=!note.textContent
    const review=$('#unit-review')
    review.hidden=!conflictingUnits(targets)
    review.textContent='Escolha uma unidade comum e revise os valores anteriores. '+targets.map((t,i)=>
      plan.levels[i]+' · '+formatNumber(t.amount)+' '+t.unit+(t.weight===null?'':' / '+formatNumber(t.weight)+' '+t.weightUnit)
    ).join('  |  ')
    for(const selector of ['#level-headings','#amount-fields','#weight-fields']) $(selector).replaceChildren()
    $('#target-rows').style.setProperty('--levels',targets.length)
    targetDialog.style.width=Math.max(490,350+targets.length*126)+'px'
    targets.forEach((target,i)=>{
      const title=document.createElement('span')
      title.textContent=targets.length===1?'Meta':plan.levels[i]
      $('#level-headings').append(title)
      for(const [key,label] of [['amount','Meta'],['weight','Peso']]){
        const input=document.createElement('input')
        input.className='field numeric'
        input.name=key
        input.inputMode='decimal'
        input.setAttribute('aria-label',label+' · '+plan.levels[i])
        input.value=target[key]===null?'':formatNumber(target[key])
        if(key==='weight') input.placeholder='—'
        $('#'+key+'-fields').append(input)
      }
    })
    setWeightEnabled(loaded.length>0)
    editor.open()
    $('#amount-fields input').select()
  }

  editor.onSubmit(fail=>{
    const id=targetForm.dataset.exercise
    const targets=[]
    const unit=targetUnit.value
    if(!unit || (!weightUnit.disabled && !weightUnit.value)){
      const missing=unit ? weightUnit : targetUnit
      return fail(missing.nextElementSibling,'Escolha uma unidade comum para todos os níveis.')
    }
    for(const [i,amountInput] of [...$('#amount-fields').children].entries()){
      const weightInput=$('#weight-fields').children[i]
      const weight=weightUnit.disabled || !weightInput.value.trim() ? null : readDecimal(weightInput.value)
      const target={weightUnit:weightUnit.value || 'kg',unit,amount:readDecimal(amountInput.value),weight}
      if(!validTarget(target)){
        const badWeight=weight!==null && (!Number.isFinite(weight) || weight<0)
        let error=unit==='reps' ? 'Informe um número inteiro de repetições maior que zero.' : 'Informe uma meta maior que zero.'
        if(badWeight) error='Informe um peso igual ou maior que zero ou deixe o campo vazio.'
        return fail(badWeight ? weightInput : amountInput,getPlan().levels[i]+' · '+error)
      }
      targets.push(target)
    }
    getPlan().targets[id]=targets
    return true
  })
  return editTargets
}
