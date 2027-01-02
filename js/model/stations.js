'use strict'

const Stations = (() => {
  const {exercises,categories}=CatalogData
  const weightUnits=['kg','lbs','%']
  const maxSets=999
  function validSets(value){
    return Number.isInteger(value) && value>=1 && value<=maxSets
  }
  const units={s:'Tempo (s)',m:'Distância (m)',cal:'Calorias (cal)',reps:'Repetições'}

  // O peso único dos planos antigos vale para ambos. null explícito significa sem carga.
  function femaleWeight(t){
    return Object.hasOwn(t,'femaleWeight') ? t.femaleWeight : t.weight
  }
  function setWeights(t,male,female=male){
    t.weight=male
    if(female===male) delete t.femaleWeight
    else t.femaleWeight=female
    return t
  }
  function hasLoad(t){
    return t.weight!==null || femaleWeight(t)!==null
  }
  function validWeight(value){
    return value===null || (Number.isFinite(value) && value>=0)
  }
  function validValues(t){
    return t && Number.isFinite(t.amount) && t.amount>0 && validWeight(t.weight) && validWeight(femaleWeight(t))
  }
  function isRest(station){
    return station.familyId==='rest'
  }
  function validRestDuration(value,unit){
    return (unit==='s' || unit==='min') && (value===null || (Number.isFinite(value) && value>0))
  }
  function setRestDuration(station,value,unit=station.unit){
    if(!isRest(station) || !validRestDuration(value,unit)) return false
    station.unit=unit
    for(const level of station.levels) level.targets.rest.amount=value
    return true
  }
  function validTarget(t){
    if(t?.rest) return validRestDuration(t.amount,t.unit) && !hasLoad(t)
    return validValues(t) && Object.hasOwn(units,t.unit) && weightUnits.includes(t.weightUnit)
      && (t.unit!=='reps' || Number.isSafeInteger(t.amount))
  }
  function initial(id,section,index){
    const exercise=exercises[id]
    const amount=section ? (exercise.lift || index===0 ? exercise.easy : exercise.hard) : exercise.warm
    return {amount,weight:null}
  }
  function create(id,section,count,key=crypto.randomUUID()){
    const exercise=exercises[id]
    return {
      id:key,familyId:Families.byExercise.get(id).id,varyByLevel:false,splitWeights:false,sets:1,
      unit:section ? exercise.unit : exercise.warmUnit??exercise.unit,weightUnit:'kg',
      levels:Array.from({length:count},(_,i)=>({exerciseId:id,targets:{[id]:initial(id,section,i)}}))
    }
  }
  function active(station){
    return station.levels.map(({exerciseId,targets},i)=>{
      const target={...targets[exerciseId],unit:station.unit,weightUnit:station.weightUnit,...station.review?.[i]}
      if(isRest(station)) target.rest=true
      if(!station.splitWeights) delete target.femaleWeight
      return target
    })
  }
  function shared(targets,key){
    return targets.every(t=>t[key]===targets[0][key]) ? targets[0]?.[key] : ''
  }
  function conflicting(targets){
    const loaded=targets.filter(hasLoad)
    return !shared(targets,'unit') || (loaded.length>0 && !shared(loaded,'weightUnit'))
  }

  function isLift(station){
    const family=Families.byId.get(station.familyId)
    return Boolean(exercises[family.variants[0]].lift)
  }

  // Um levantamento tem uma meta por variante e um par de cargas por nível.
  // Não transferir o peso de um movimento antigo para outra variação.
  function alignLift(station){
    if(!isLift(station)) return station
    const targets=active(station)
    if(varied(station) || !shared(targets,'amount')){
      station.liftReview=targets.map((t,i)=>({...t,exerciseId:station.levels[i].exerciseId}))
    }
    station.varyByLevel=false
    const first=station.levels[0].exerciseId
    for(const level of station.levels){
      level.exerciseId=first
      level.targets[first]??={amount:targets[0].amount,weight:null}
      level.targets[first].amount=targets[0].amount
    }
    return station
  }

  // Na migração, só os movimentos efetivamente selecionados viram estações.
  function legacy(id,section,count,old){
    const station=create(id,section,count,id)
    if(isRest(station)) return station
    const targets=active(station).map((fallback,i)=>{
      const saved={weightUnit:'kg',weight:null,...old?.[i]}
      if(!validTarget(saved)) return fallback
      station.levels[i].targets[id]=setWeights({amount:saved.amount},saved.weight,femaleWeight(saved))
      return saved
    })
    station.unit=targets[0].unit
    station.weightUnit=targets.find(hasLoad)?.weightUnit??targets[0].weightUnit
    if(conflicting(targets)) station.review=targets.map(({unit,weightUnit})=>({unit,weightUnit}))
    return alignLift(station)
  }

  function read(key,record,section,count){
    const family=Families.byId.get(record?.familyId)
    if(!family || !Array.isArray(record.levels)) return null
    const first=record.levels[0]?.exerciseId
    if(!family.variants.includes(first)) return null
    const station=create(first,section,count,key)
    // O descanso tem uma única duração e não herda configurações de movimento.
    if(isRest(station)){
      setRestDuration(station,record.levels[0].targets?.rest?.amount,record.unit)
      return station
    }
    if(validSets(record.sets)) station.sets=record.sets
    if(typeof record.unit==='string' && Object.hasOwn(units,record.unit)) station.unit=record.unit
    if(weightUnits.includes(record.weightUnit)) station.weightUnit=record.weightUnit
    station.varyByLevel=count>1 && family.variants.length>1 && record.varyByLevel===true
    station.splitWeights=record.splitWeights===true
    for(const [i,level] of station.levels.entries()){
      const saved=record.levels[i]
      const id=station.varyByLevel ? saved?.exerciseId??first : first
      if(!family.variants.includes(id)) return null
      level.exerciseId=id
      level.targets={}
      for(const variant of family.variants){
        const value=saved?.targets?.[variant]
        if(validValues(value)) level.targets[variant]=setWeights({amount:value.amount},value.weight,femaleWeight(value))
      }
      level.targets[id]??=initial(id,section,i)
    }
    if(Array.isArray(record.review) && record.review.length===count &&
      record.review.every(t=>t && Object.hasOwn(units,t.unit) && weightUnits.includes(t.weightUnit))){
      station.review=record.review.map(({unit,weightUnit})=>({unit,weightUnit}))
    }
    active(station).forEach((target,i)=>{
      const level=station.levels[i]
      if(!validTarget(target)) level.targets[level.exerciseId]=initial(level.exerciseId,section,i)
    })
    if(isLift(station) && Array.isArray(record.liftReview) && record.liftReview.length===count &&
      record.liftReview.every(t=>validTarget(t) && family.variants.includes(t.exerciseId))){
      station.liftReview=structuredClone(record.liftReview)
    }
    return alignLift(station)
  }
  function choose(station,section,id,index=null){
    if(!Families.byId.get(station.familyId).variants.includes(id)) return false
    if(isLift(station)){
      if(index!==null) return false
      const remembered=station.levels.find(level=>level.targets[id])
      const amount=remembered?.targets[id].amount??initial(id,section,0).amount
      station.varyByLevel=false
      for(const level of station.levels){
        level.exerciseId=id
        level.targets[id]??={weight:null}
        level.targets[id].amount=amount
      }
      return true
    }
    station.levels.forEach((level,i)=>{
      if(index!==null && index!==i) return
      level.exerciseId=id
      level.targets[id]??=initial(id,section,i)
    })
    return true
  }
  function mergeLevels(levels,{male,female,preferFemale}){
    const m=levels[male],f=levels[female]
    const source=preferFemale?f:m
    const targets={}
    for(const id of new Set([...Object.keys(m.targets),...Object.keys(f.targets)])){
      const amount=(source.targets[id]??m.targets[id]??f.targets[id]).amount
      targets[id]=setWeights({amount},m.targets[id]?.weight??null,f.targets[id]?femaleWeight(f.targets[id]):null)
    }
    return {exerciseId:source.exerciseId,targets}
  }
  function remap(station,sources){
    station.levels=sources.map(i=>typeof i==='number'?structuredClone(station.levels[i]):mergeLevels(station.levels,i))
    if(sources.some(i=>typeof i!=='number')){
      station.splitWeights=station.levels.some(level=>Object.values(level.targets).some(hasLoad))
    }
    const index=i=>typeof i==='number'?i:i.preferFemale?i.female:i.male
    if(station.review) station.review=sources.map(i=>({...station.review[index(i)]}))
    if(station.liftReview) station.liftReview=sources.map(i=>({...station.liftReview[index(i)]}))
    if(sources.length===1) station.varyByLevel=false
  }
  function varied(station){
    return station.levels.some(l=>l.exerciseId!==station.levels[0].exerciseId)
  }
  function heading(station){
    const first=exercises[station.levels[0].exerciseId]
    const family=Families.byId.get(station.familyId)
    return varied(station) ? {name:family.name,symbol:exercises[family.variants[0]].symbol} : first
  }
  function counts(stations,index){
    const result=Object.fromEntries(Object.keys(categories).map(key=>[key,0]))
    for(const station of stations){
      for(const group of exercises[station.levels[index].exerciseId].groups) result[group]++
    }
    return result
  }
  return {units,weightUnits,maxSets,validSets,validTarget,validWeight,hasLoad,femaleWeight,setWeights,initial,create,active,shared,conflicting,legacy,read,choose,remap,varied,heading,counts,isLift,isRest,setRestDuration}
})()
