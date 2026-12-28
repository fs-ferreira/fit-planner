'use strict'

function createPlanner({getPlans, onApply}) {
  const { $, markSelected } = UI
  const { formats, formatSummary } = WorkoutFormats
  const { names, levelLabel, validateDrafts, copyPlans, samePlan, savePlans } = Plans
  const plannerTabs=[...document.querySelectorAll('.switch button')]
  let drafts=null
  let editing=0
  const getPlan=()=>drafts[editing]
  const context={getPlan, getSection:()=>editing, onChange:renderPlanner}
  const transfers=createTransfers({...context,onRemove:removeExercise})
  const catalog=createCatalog({getPlan,onCatalogChange:transfers.refresh})
  const editTargets=createTargetEditor(context)
  createFormatEditor(context)
  const undo=$('#undo-transfer')
  const renderSequence=createSequence({
    list:$('#sequence'), interval:$('#plan-interval'), onEdit:editTargets, onChange:renderPlanner
  })
  const library=createLibrary({
    getDrafts:()=>drafts, hasChanges, validate,
    load(plans){
      drafts=copyPlans(plans)
      openPlanner(editing)
    }
  })

  function hasChanges(){
    const plans=getPlans()
    return drafts.some((draft,i)=>!samePlan(draft,plans[i]))
  }

  function removeExercise(id){
    const plan=getPlan()
    const index=plan.order.indexOf(id)
    const previous={...plan,order:[...plan.order]}
    Plans.removeExercise(plan,id)
    renderPlanner()
    undo.hidden=false
    UI.setLabel(undo,'Desfazer remoção de '+CatalogData.exercises[id].name)
    undo.onclick=()=>{
      drafts[editing]=previous
      renderPlanner()
      $('#planner [data-target="'+id+'"]').focus()
    }
    const rows=$('#sequence').children
    const neighbor=rows[Math.max(0,index)] || $('#sequence').lastElementChild
    const focus=neighbor?.querySelector('.transfer-item') || undo
    focus.focus({preventScroll:true})
  }

  function renderPlanner(message=''){
    transfers.clear()
    undo.hidden=true
    undo.onclick=null
    const plan=getPlan()
    const label=formats[plan.format.type][0]
    const summary=formatSummary(plan.format)
    markSelected(plannerTabs,(_,i)=>i===editing)
    $('#volume').textContent=levelLabel(plan)
    $('#edit-format').innerHTML=icon('edit')+label+'<small>'+summary+'</small>'+icon('pencil')
    $('#edit-format').setAttribute('aria-label','Editar formato de '+names[editing]+', '+label+' '+summary)
    catalog.render()
    renderSequence(plan)
    const hint=$('.plan-hint')
    hint.hidden=plan.order.length>0
    hint.textContent=plan.interval?'Arraste um exercício para cá ou desative o intervalo.':'Arraste um exercício para cá ou selecione e use a seta central.'
    const changed=hasChanges()
    $('#planner-tab').classList.toggle('dirty',changed)
    $('#feedback').textContent=message || (changed?'Pendente de aplicar':'')
  }

  function openPlanner(i){
    if(!drafts){
      drafts=copyPlans(getPlans())
      library.identify(drafts)
    }
    editing=i
    catalog.resetFilters()
    renderPlanner()
  }
  plannerTabs.forEach((button,i)=>button.onclick=()=>openPlanner(i))
  $('#discard').onclick=()=>{
    drafts=null
    openPlanner(editing)
    $('#feedback').textContent='Alterações descartadas.'
  }
  function validate(){
    const issue=validateDrafts(drafts)
    if(issue){
      openPlanner(issue.section)
      if(issue.conflict) editTargets(issue.conflict)
      else $('#feedback').textContent=issue.message
      return false
    }
    return true
  }
  $('#apply').onclick=()=>{
    if(!validate()) return
    const next=copyPlans(drafts)
    try{
      savePlans(next)
    }catch{
      $('#feedback').textContent='Não foi possível salvar neste navegador. Rascunhos mantidos.'
      return
    }
    onApply(next)
    renderPlanner('Warmup e WOD aplicados.')
  }
  function leave(){
    transfers.clear()
    // Ao voltar do cronômetro, preserve o vínculo com o treino em edição.
    if(!hasChanges() && !library.hasSelection()) drafts=null
  }
  return {open:openPlanner,leave}
}
