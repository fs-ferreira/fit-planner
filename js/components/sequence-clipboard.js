'use strict'

function createSequenceClipboard({getPlan,getSection,onPaste}){
  const {$,setLabel}=UI
  const {names}=Plans
  const copy=$('#copy-sequence')
  const paste=$('#paste-sequence')
  const fields=$('#paste-levels')
  const editor=UI.createEditor('paste',apply)
  const submit=editor.form.querySelector('.primary')
  let snapshot=null
  let from

  function render(){
    const section=getSection()
    copy.disabled=!getPlan().order.length
    paste.disabled=!snapshot || from===section
    setLabel(copy,'Copiar sequência do '+names[section])
    setLabel(paste,'Colar sequência do '+names[1-section]+' no '+names[section])
  }

  copy.onclick=()=>{
    from=getSection()
    snapshot=Plans.copySequence(getPlan())
    render()
    $('#feedback').textContent='Sequência copiada. Cole no '+names[1-from]+'.'
  }

  function apply(){
    const plan=getPlan()
    const mapping=Array.from(fields.querySelectorAll('select'),field=>field.selectedIndex)
    onPaste(Plans.pasteSequence(plan,snapshot,mapping.length ? mapping : undefined))
  }

  paste.onclick=()=>{
    const plan=getPlan()
    const replacing=Plans.selectedIds(plan).length>0
    const destination=names[getSection()]
    const count=snapshot.order.length
    const summary=count+(count===1?' estação':' estações')+(snapshot.interval?' e 1 intervalo':' sem intervalo')
    fields.replaceChildren()
    if(snapshot.levels.length>1){
      const mapping=Plans.matchLevels(snapshot,plan)
      plan.levels.forEach((name,i)=>{
        const group=document.createElement('div')
        group.className='form-field'
        const label=document.createElement('label')
        label.className='field-label'
        label.textContent=plan.levels.length===1?'Nível de origem':'Para '+name
        const select=document.createElement('select')
        select.name='pasteLevel'
        for(const level of snapshot.levels) select.add(new Option(level))
        select.selectedIndex=mapping[i]
        group.append(label,select)
        fields.append(group)
        Choice.setupChoice(select,i)
      })
    }else if(!replacing){
      return apply()
    }
    $('#paste-heading').textContent='Colar a sequência do '+names[from]+' no '+destination+'?'
    const action=replacing?' A sequência atual, incluindo o intervalo, será substituída.':''
    const levels=snapshot.levels.length>1 ? ' Escolha de qual nível copiar os movimentos e as metas.' :
      plan.levels.length>1 ? ' Todos os níveis receberão as mesmas metas e cargas.' : ''
    $('#paste-note').textContent='A cópia tem '+summary+'.'+action+' O formato e o tempo serão mantidos.'+levels
    submit.textContent=replacing?'Substituir':'Colar'
    editor.open()
    $('#cancel-paste').focus()
  }

  editor.onSubmit(()=>true)
  return {render,clear(){snapshot=null}}
}
