'use strict'

const Plans = (() => {
  const { exercises, exerciseIds } = CatalogData
  const { defaultFormat, validFormat, ladderApplies } = WorkoutFormats
  const planKey='hyrox-planner-v1'
  const names=['Warmup','WOD']
  const units = {s:'Tempo (s)', m:'Distância (m)', cal:'Calorias (cal)', reps:'Repetições'}

  function selectedIds(plan){
    return plan.interval===null ? plan.order : [plan.interval,...plan.order]
  }

  function validTarget(target){
    if(!target || !Object.hasOwn(units,target.unit)) return false
    const {amount,unit,weight,weightUnit}=target
    if(weightUnit!=='kg' && weightUnit!=='lbs') return false
    if(!Number.isFinite(amount) || amount<=0) return false
    if(unit==='reps' && !Number.isSafeInteger(amount)) return false
    return weight===null || (Number.isFinite(weight) && weight>=0)
  }

  // Planos antigos podem conter somente a sequência e o intervalo.

  function loadTargets(plan,section){
    const targets={}
    for(const id of exerciseIds){
      const exercise=exercises[id]
      const amounts=plan.levels.map((_,i)=>section ? (i===0?exercise.easy:exercise.hard) : exercise.warm)
      const unit=section ? exercise.unit : exercise.warmUnit ?? exercise.unit
      targets[id]=amounts.map((amount,i)=>{
        const savedTarget=plan.targets?.[id]?.[i]
        const target={weightUnit:'kg',...savedTarget}
        if(validTarget(target)) return target
        return {weightUnit:'kg',unit,amount,weight:null}
      })
    }
    return targets
  }

  function validPlan(plan){
    if(!plan || !Array.isArray(plan.order) || !plan.order.length) return false
    const ids=selectedIds(plan)
    return ids.every(id=>exerciseIds.includes(id)) && new Set(ids).size===ids.length
  }

  function loadPlans(){
    let plans
    try{
      plans=JSON.parse(localStorage.getItem(planKey))
    }catch{
      // O navegador pode bloquear o armazenamento em arquivos locais.
    }
    return normalizePlans(plans)
  }

  function normalizePlans(plans){
    return names.map((_,section)=>{
      const savedPlan=plans?.[section]
      const plan=Array.isArray(savedPlan?.order) ? {...savedPlan} : {}
      // Reaproveita as estações válidas na ordem salva, independentemente da outra seção.
      const available=id=>exerciseIds.includes(id)
      plan.interval=available(plan.interval) ? plan.interval : null
      plan.order=[...new Set((plan.order || []).filter(id=>available(id) && id!==plan.interval))]
      if(!plan.order.length){
        if(plan.interval){
          plan.order=[plan.interval]
          plan.interval=null
        }else{
          plan.interval='bike'
          plan.order=['lunge','row','burpee','press']
        }
        delete plan.returnIndex
      }
      if(!Array.isArray(plan.levels) || !plan.levels.length || !plan.levels.every(name=>typeof name==='string' && name.trim())){
        plan.levels=section ? ['Iniciante','Avançado'] : ['Warmup']
      }
      if(!validFormat(plan.format)) plan.format=defaultFormat(section)
      plan.targets=loadTargets(plan,section)
      return plan
    })
  }

  function copyPlans(plans){
    return structuredClone(plans)
  }

  function sharedValue(targets,key){
    return targets.every(target=>target[key]===targets[0][key]) ? targets[0][key] : ''
  }

  function conflictingUnits(targets){
    const loaded=targets.filter(t=>t.weight!==null)
    return !sharedValue(targets,'unit') || (loaded.length>0 && !sharedValue(loaded,'weightUnit'))
  }

  function levelLabel(plan){
    if(plan.levels.length>2) return plan.levels.length+' níveis'
    return plan.levels.length===2 ? plan.levels.join(' / ') : ''
  }

  function savePlans(plans){
    localStorage.setItem(planKey,JSON.stringify(plans))
  }

  function samePlan(a,b){
    return JSON.stringify(a)===JSON.stringify(b)
  }

  function validateDrafts(drafts){
    const invalid=drafts.findIndex(plan=>!validPlan(plan))
    if(invalid!==-1){
      return {section:invalid, message:'Inclua pelo menos um exercício na sequência de '+names[invalid]+'.'}
    }
    for(const [section,plan] of drafts.entries()){
      const conflict=selectedIds(plan).find(id=>conflictingUnits(plan.targets[id]))
      if(conflict) return {section, conflict}
      const {type,metric}=plan.format
      if(type==='ladder' && !plan.order.some(id=>plan.targets[id].some(target=>ladderApplies(target,metric)))){
        const unit=metric==='reps'?'repetições':'peso em '+metric
        return {section, message:'Ladder · Inclua um exercício com '+unit+' na sequência de '+names[section]+'.'}
      }
    }
    return null
  }

  function clearIntervalExercise(plan){
    const position=Math.min(plan.returnIndex??0,plan.order.length)
    plan.order.splice(position,0,plan.interval)
    plan.interval=null
    delete plan.returnIndex
    return position
  }

  function setIntervalExercise(plan,index){
    const id=plan.order[index]
    // O intervalo anterior ocupa o lugar da estação escolhida.
    if(plan.interval){
      plan.order[index]=plan.interval
      plan.returnIndex=index+1
    }else{
      plan.order.splice(index,1)
      plan.returnIndex=index
    }
    plan.interval=id
  }

  function availableIds(plan){
    const selected=new Set(selectedIds(plan))
    return exerciseIds.filter(id=>!selected.has(id))
  }

  function addExercise(plan,id,index=plan.order.length){
    if(!exerciseIds.includes(id) || selectedIds(plan).includes(id)) return false
    if(!Number.isInteger(index) || index<0 || index>plan.order.length) return false
    plan.order.splice(index,0,id)
    if(index<plan.returnIndex) plan.returnIndex++
    return true
  }

  function moveExercise(plan,id,index){
    const from=plan.order.indexOf(id)
    if(from<0 || from===index || !Number.isInteger(index) || index<0 || index>=plan.order.length) return false
    plan.order.splice(from,1)
    plan.order.splice(index,0,id)
    return true
  }

  function removeExercise(plan,id){
    if(plan.interval===id){
      plan.interval=null
      delete plan.returnIndex
      return
    }
    const index=plan.order.indexOf(id)
    if(index<0) return
    plan.order.splice(index,1)
    if(index<plan.returnIndex) plan.returnIndex--
  }

  return { names, units, selectedIds, validTarget, loadPlans, normalizePlans, savePlans, copyPlans, samePlan,
    sharedValue, conflictingUnits, levelLabel, validateDrafts, clearIntervalExercise,
    setIntervalExercise, availableIds, addExercise, moveExercise, removeExercise }
})()
