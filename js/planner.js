'use strict'

function createPlanner({initialPlans, session}) {
  const { $, markSelected } = UI
  const { formats, formatSummary } = WorkoutFormats
  const { names, levelLabel, validateDrafts, copyPlans, samePlan } = Plans
  const plannerTabs=[...document.querySelectorAll('.switch button')]
  let baseline=initialPlans
  let drafts=copyPlans(baseline)
  let editing=0
  const getPlan=()=>drafts[editing]
  const removed=[null,null]
  function remapRemoved(sources){
    if(removed[editing]) Stations.remap(removed[editing].station,sources)
  }
  const context={getPlan, getSection:()=>editing, onChange:renderPlanner, onAdd:add, remapRemoved}
  const transfers=createTransfers({...context,onRemove:removeExercise})
  const catalog=createCatalog({...context,onCatalogChange:transfers.refresh})
  const editTargets=createTargetEditor({...context,onChange(id,added){
    renderPlanner()
    if(added) transfers.focusStation(id)
    else $('#planner [data-target="'+id+'"]').focus()
  }})
  createFormatEditor(context)
  const undo=$('#undo-transfer')
  const renderSequence=createSequence({
    list:$('#sequence'), interval:$('#plan-interval'), onEdit:editTargets, onChange:renderPlanner, onDuplicate:duplicate
  })
  createLibrary({
    getDrafts:()=>drafts, hasChanges, validate, session,
    load(plans,section=editing){
      removed.fill(null)
      baseline=plans
      drafts=copyPlans(plans)
      openPlanner(section)
    },
    saved(){
      baseline=copyPlans(drafts)
      renderPlanner('Treino salvo.')
    },
    discard(){
      removed.fill(null)
      drafts=copyPlans(baseline)
      renderPlanner('Alterações descartadas.')
      $('#save-workout').focus()
    }
  })

  function hasChanges(){
    return !samePlan(drafts,baseline)
  }

  function add(exerciseId,index){
    const plan=getPlan()
    const station=Stations.create(exerciseId,editing,plan.levels.length)
    if(Families.byId.get(station.familyId).variants.length>1){
      editTargets(null,station,index)
    }else if(Plans.insert(plan,station,index)){
      renderPlanner()
      transfers.focusStation(station.id)
    }
  }

  function duplicate(id){
    const key=Plans.duplicate(getPlan(),id)
    renderPlanner()
    transfers.focusStation(key)
  }

  undo.onclick=()=>{
    const last=removed[editing]
    if(!last || !Plans.restore(getPlan(),last)) return
    removed[editing]=null
    renderPlanner()
    $('#planner [data-target="'+last.station.id+'"]').focus()
  }

  function removeExercise(id){
    const plan=getPlan()
    removed[editing]=Plans.removeExercise(plan,id)
    const index=removed[editing].index
    renderPlanner()
    const rows=$('#sequence').children
    const neighbor=rows[Math.max(0,index)] || $('#sequence').lastElementChild
    const focus=neighbor?.querySelector('.transfer-item') || undo
    focus.focus({preventScroll:true})
  }

  function renderPlanner(message=''){
    transfers.clear()
    const last=removed[editing]
    undo.hidden=!last
    if(last) UI.setLabel(undo,'Restaurar '+Stations.heading(last.station).name)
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
    $('#discard').hidden=!changed
    $('#feedback').textContent=message || (changed?'Não salvo':'')
  }

  function openPlanner(i){
    editing=i
    catalog.resetFilters()
    renderPlanner()
  }
  plannerTabs.forEach((button,i)=>button.onclick=()=>openPlanner(i))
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
  function leave(){
    transfers.clear()
  }
  return {open:openPlanner,leave}
}
