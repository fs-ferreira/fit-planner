'use strict'

const Plans = (() => {
  const { defaultFormat, validFormat, ladderApplies } = WorkoutFormats
  const { units,validTarget,shared:sharedValue,conflicting:conflictingUnits,active }=Stations
  const names=['Warmup','WOD']

  function selectedIds(plan){
    return plan.interval===null ? plan.order : [plan.interval,...plan.order]
  }

  // O intervalo ocorre uma vez antes de cada bloco e lembra as séries ao voltar à sequência.
  function setsFor(plan,id){
    return id===plan.interval?1:plan.stations[id].sets
  }

  function emptyPlans(){
    return names.map((_,section)=>({
      version:2,levels:section?['Iniciante','Avançado']:[''],format:defaultFormat(section),
      stations:{},order:[],interval:null
    }))
  }

  function normalizePlans(plans){
    return emptyPlans().map((plan,section)=>{
      const saved=Array.isArray(plans?.[section]?.order) ? plans[section] : {}
      // Uma única coluna de metas não precisa de nome, inclusive no WOD.
      if(Array.isArray(saved.levels) && saved.levels.length &&
        saved.levels.every(level=>typeof level==='string' && (saved.levels.length===1 || level.trim()))) plan.levels=[...saved.levels]
      if(validFormat(saved.format)) plan.format=saved.format
      const {levels}=plan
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

  // A cópia fica independente das edições posteriores e não leva o formato.
  function copySequence({levels,order,interval,returnIndex,stations}){
    if(!order.length) return null
    return structuredClone({levels,order,interval,returnIndex,stations})
  }

  function matchLevels(source,destination){
    if(destination.levels.length===1) return [0]
    return destination.levels.map((name,index)=>{
      const match=source.levels.findIndex(level=>level.toLowerCase()===name.toLowerCase())
      return match<0 ? Math.min(index,source.levels.length-1) : match
    })
  }

  function pasteSequence(destination,source,mapping=matchLevels(source,destination)){
    const stations={}
    function add(id){
      const station=structuredClone(source.stations[id])
      station.id=crypto.randomUUID()
      Stations.remap(station,mapping)
      stations[station.id]=station
      return station.id
    }
    const order=source.order.map(add)
    const interval=source.interval===null ? null : add(source.interval)
    const plan={...destination,stations,order,interval}
    if(interval && source.returnIndex!==undefined) plan.returnIndex=source.returnIndex
    else delete plan.returnIndex
    return plan
  }

  function levelLabel(plan){
    if(plan.levels.length>2) return plan.levels.length+' níveis'
    return plan.levels.length===2 ? plan.levels.join(' / ') : ''
  }

  function levelName(plan,index){
    return plan.levels.length>1 ? plan.levels[index] : ''
  }

  // Sugestão para níveis que já eram pares. A conversão só acontece no editor.
  function genderPairs(plan){
    const groups=new Map()
    for(const [i,name] of plan.levels.entries()){
      const match=name.trim().match(/^(masc(?:ulino)?|fem(?:inino)?)\.?\s+(.+)$/i)
      if(!match) return null
      const key=match[2].toLowerCase()
      const group=groups.get(key)??{name:match[2]}
      const gender=/^m/i.test(match[1])?'male':'female'
      if(gender in group) return null
      group[gender]=i
      groups.set(key,group)
    }
    const pairs=[...groups.values()]
    if(pairs.length*2!==plan.levels.length) return null
    let different=false
    for(const station of Object.values(plan.stations)){
      if(station.review || station.liftReview || station.splitWeights) return null
      for(const {male,female} of pairs){
        const m=station.levels[male],f=station.levels[female]
        if(m.exerciseId!==f.exerciseId) return {blocked:true}
        for(const [id,t] of Object.entries(m.targets)){
          if(f.targets[id] && t.amount!==f.targets[id].amount) different=true
        }
      }
    }
    return {pairs,different}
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
        return {sets:setsFor(plan,id),movements:station.levels.map(l=>l.exerciseId),splitWeights:station.splitWeights,targets:active(station)}
      })}
  }

  function loadLadder(plan){
    return plan.format.type==='ladder' && plan.format.metric!=='reps'
  }

  // Trabalhe sempre numa cópia. Nem um erro no último nível altera a sessão aberta.
  function withSessionLoads(plan,rows,steps){
    const next=copyPlans(plan)
    if(loadLadder(plan)){
      next.format.steps=WorkoutFormats.readSteps(steps)
      if(!validFormat(next.format)) return {error:'Informe pelo menos duas cargas positivas separadas por hífen.'}
    }
    const parse=text=>text.trim()?WorkoutFormats.readDecimal(text):null
    for(const {id,values,femaleValues=values,unit} of rows){
      const station=next.stations[id]
      if(Stations.isRest(station)) continue
      const ladder=loadLadder(plan) && id!==plan.interval
      if(!ladder) station.weightUnit=unit
      for(const [i,level] of station.levels.entries()){
        if(ladder && station.weightUnit===plan.format.metric) continue
        const male=parse(values[i])
        const female=station.splitWeights?parse(femaleValues[i]):male
        const target=level.targets[level.exerciseId]
        Stations.setWeights(target,male,female)
        if(!validTarget({...target,unit:station.unit,weightUnit:station.weightUnit})){
          return {id,index:i,female:station.splitWeights && Stations.validWeight(male) && !Stations.validWeight(female),
            error:'Informe um peso igual ou maior que zero ou deixe o campo vazio.'}
        }
      }
    }
    return {plan:next}
  }

  function validateDrafts(drafts,offset=0){
    for(const [index,plan] of drafts.entries()){
      const section=index+offset
      const ids=selectedIds(plan)
      if(!plan.order.length || new Set(ids).size!==ids.length || !ids.every(id=>plan.stations[id]?.id===id)){
        return {section,message:'Inclua pelo menos um exercício na sequência de '+names[section]+'.'}
      }
      for(const id of ids){
        const station=plan.stations[id]
        const family=Families.byId.get(station.familyId)
        if(!Stations.validSets(station.sets)){
          return {section,message:'Revise a quantidade de séries de '+names[section]+'.'}
        }
        if(!family || station.levels.length!==plan.levels.length ||
          station.levels.some(l=>!family.variants.includes(l.exerciseId)) ||
          (!station.varyByLevel && Stations.varied(station))){
          return {section,message:'Revise os movimentos de '+names[section]+'.'}
        }
        const targets=active(station)
        if(Stations.isRest(station) && (station.sets!==1 || station.splitWeights || sharedValue(targets,'amount')==='')){
          return {section,conflict:id}
        }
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

  return {names,units,selectedIds,setsFor,validTarget,emptyPlans,normalizePlans,copyPlans,samePlan,
    copySequence,matchLevels,pasteSequence,
    sharedValue,conflictingUnits,levelLabel,levelName,genderPairs,validateDrafts,clearIntervalExercise,execution,loadLadder,withSessionLoads,
    setIntervalExercise,insert,duplicate,moveExercise,removeExercise,restore}
})()
