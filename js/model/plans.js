'use strict'

const Plans = (() => {
  const { defaultFormat, validFormat, ladderApplies } = WorkoutFormats
  const { units,validTarget,shared:sharedValue,conflicting:conflictingUnits,active }=Stations
  const planKey='hyrox-planner-v1'
  const names=['Warmup','WOD']

  function selectedIds(plan){
    return plan.interval===null ? plan.order : [plan.interval,...plan.order]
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
    return names.map((name,section)=>{
      const saved=Array.isArray(plans?.[section]?.order) ? plans[section] : {}
      const levels=Array.isArray(saved.levels) && saved.levels.length &&
        saved.levels.every(level=>typeof level==='string' && level.trim())
        ? [...saved.levels] : section ? ['Iniciante','Avançado'] : [name]
      const plan={version:2,levels,format:validFormat(saved.format)?saved.format:defaultFormat(section),
        stations:{},order:[],interval:null}
      function accept(id){
        if(typeof id!=='string' || !/^[a-zA-Z0-9_-]+$/.test(id) || id in plan.stations) return false
        const station=saved.version===2
          ? Stations.read(id,saved.stations?.[id],section,levels.length)
          : Families.byExercise.has(id) && Stations.legacy(id,section,levels.length,saved.targets?.[id])
        if(!station) return false
        plan.stations[id]=station
        return true
      }
      if(accept(saved.interval)) plan.interval=saved.interval
      plan.order=(saved.order||[]).filter(accept)
      if(!plan.order.length){
        if(plan.interval){
          plan.order.push(plan.interval)
          plan.interval=null
        }else{
          plan.interval='bike'
          plan.order=['lunge','row','burpee','press']
          for(const id of selectedIds(plan)){
            plan.stations[id]=Stations.legacy(id,section,levels.length,saved.targets?.[id])
          }
        }
      }else if(plan.interval && Number.isInteger(saved.returnIndex)){
        plan.returnIndex=Math.max(0,Math.min(saved.returnIndex,plan.order.length))
      }
      return plan
    })
  }

  function copyPlans(plans){
    return structuredClone(plans)
  }

  function levelLabel(plan){
    if(plan.levels.length>2) return plan.levels.length+' níveis'
    return plan.levels.length===2 ? plan.levels.join(' / ') : ''
  }

  function savePlans(plans){
    localStorage.setItem(planKey,JSON.stringify(plans))
  }

  // A ordem das chaves de um objeto não altera o conteúdo do treino.
  function samePlan(a,b){
    if(a===b) return true
    if(!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b)) return false
    const keys=Object.keys(a)
    return keys.length===Object.keys(b).length && keys.every(k=>Object.hasOwn(b,k) && samePlan(a[k],b[k]))
  }

  function execution(plan){
    return {format:plan.format,levels:plan.levels,interval:plan.interval,order:plan.order,
      stations:selectedIds(plan).map(id=>{
        const station=plan.stations[id]
        return {movements:station.levels.map(l=>l.exerciseId),targets:active(station)}
      })}
  }

  function validateDrafts(drafts){
    for(const [section,plan] of drafts.entries()){
      const ids=selectedIds(plan)
      if(!plan.order.length || new Set(ids).size!==ids.length || !ids.every(id=>plan.stations[id]?.id===id)){
        return {section,message:'Inclua pelo menos um exercício na sequência de '+names[section]+'.'}
      }
      for(const id of ids){
        const station=plan.stations[id]
        const family=Families.byId.get(station.familyId)
        if(!family || station.levels.length!==plan.levels.length ||
          station.levels.some(l=>!family.variants.includes(l.exerciseId)) ||
          (!station.varyByLevel && Stations.varied(station))){
          return {section,message:'Revise os movimentos de '+names[section]+'.'}
        }
        const targets=active(station)
        if(Stations.isLift(station) && (station.varyByLevel || station.liftReview || !sharedValue(targets,'amount'))){
          return {section,conflict:id}
        }
        if(conflictingUnits(targets) || !targets.every(validTarget)) return {section,conflict:id}
      }
      const {type,metric}=plan.format
      if(type==='ladder' && !plan.order.some(id=>active(plan.stations[id]).some(t=>ladderApplies(t,metric)))){
        const unit=metric==='reps'?'repetições':'peso em '+metric
        return {section,message:'Ladder · Inclua um exercício com '+unit+' na sequência de '+names[section]+'.'}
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

  function insert(plan,station,index=plan.order.length){
    if(station.id in plan.stations || !Number.isInteger(index) || index<0 || index>plan.order.length) return false
    plan.stations[station.id]=station
    plan.order.splice(index,0,station.id)
    if(index<plan.returnIndex) plan.returnIndex++
    return true
  }

  function duplicate(plan,id){
    const station=structuredClone(plan.stations[id])
    station.id=crypto.randomUUID()
    insert(plan,station,plan.order.indexOf(id)+1)
    return station.id
  }

  function moveExercise(plan,id,index){
    const from=plan.order.indexOf(id)
    if(from<0 || from===index || !Number.isInteger(index) || index<0 || index>=plan.order.length) return false
    plan.order.splice(from,1)
    plan.order.splice(index,0,id)
    return true
  }

  function removeExercise(plan,id){
    const station=plan.stations[id]
    if(!station) return null
    const interval=plan.interval===id
    const index=interval ? plan.returnIndex??0 : plan.order.indexOf(id)
    if(interval){
      plan.interval=null
      delete plan.returnIndex
    }else{
      plan.order.splice(index,1)
      if(index<plan.returnIndex) plan.returnIndex--
    }
    delete plan.stations[id]
    return {station,index,interval}
  }

  function restore(plan,{station,index,interval}){
    const position=Math.min(index,plan.order.length)
    if(!insert(plan,station,position)) return false
    if(interval && !plan.interval) setIntervalExercise(plan,position)
    return true
  }

  return {names,units,selectedIds,validTarget,loadPlans,normalizePlans,savePlans,copyPlans,samePlan,
    sharedValue,conflictingUnits,levelLabel,validateDrafts,clearIntervalExercise,execution,
    setIntervalExercise,insert,duplicate,moveExercise,removeExercise,restore}
})()
