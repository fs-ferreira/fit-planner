'use strict'

const WorkoutFormats = (() => {
  const formats={
    amrap:['AMRAP','Complete o máximo de voltas possível no tempo definido.'],
    time:['For Time','Complete uma volta o mais rápido possível, antes do limite de tempo.'],
    emom:['EMOM','A cada minuto, faça o exercício destacado e descanse o tempo restante. O intervalo também ocupa um minuto.'],
    tabata:['Tabata','8 ciclos de 20 s de esforço e 10 s de descanso. A cada ciclo, avance um exercício, incluindo o intervalo. As cargas são mantidas.'],
    chipper:['Chipper','Complete todas as repetições de cada etapa antes de avançar. Percorra a lista uma vez.'],
    rft:['RFT','Rounds For Time. Complete as voltas definidas no menor tempo possível, dentro do limite.'],
    ladder:['Ladder','Defina a sequência de valores, como 21-15-9. Cada volta substitui a meta de repetições ou o peso na unidade escolhida em todos os níveis. O intervalo mantém sua meta.'],
    death:['Death By…','Faça a sequência toda a cada minuto. Comece com 1 por exercício e aumente 1 a cada minuto, na unidade de cada meta. O intervalo fica fixo. Se não alcançar a meta, descanse até o fim.']
  }

  function defaultFormat(section){
    return section ? {type:'amrap',duration:1200} : {type:'rft',duration:480,rounds:2}
  }

  function validFormat(format){
    if(!format || typeof format.type!=='string' || !Object.hasOwn(formats,format.type)) return false
    const {type,duration,rounds,metric,steps}=format
    if(!Number.isInteger(duration) || duration<1 || duration>5999) return false
    if(type==='rft') return Number.isInteger(rounds) && rounds>0 && rounds<=999
    if(type==='tabata') return duration===240
    if(usesMinutes(type)) return duration%60===0
    if(type==='ladder') return (metric==='reps' || Stations.weightUnits.includes(metric)) && Array.isArray(steps) &&
      steps.length>=2 && steps.every(n=>Number.isFinite(n) && n>0 && (metric!=='reps' || Number.isSafeInteger(n)))
    return true
  }

  function clockText(seconds){
    return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
  }

  function formatSummary(format){
    const {type,rounds,steps,duration,metric}=format
    if(type==='rft') return rounds+(rounds===1?' volta':' voltas')+' · '+clockText(duration)
    if(type==='ladder') return steps.map(formatNumber).join('–')+(metric==='%'?'%':' '+(metric==='reps'?'rep.':metric))
    if(type==='tabata') return '8 × 20 s / 10 s'
    return clockText(duration)
  }

  function formatNumber(value){
    return String(value).replace('.',',')
  }

  function readDecimal(text){
    const value=text.trim().replace(',','.')
    return /^(?:\d+\.?\d*|\.\d+)$/.test(value) ? Number(value) : NaN
  }

  function readSteps(text){
    return text.trim().split(/\s*[-–]\s*|\s+/).map(readDecimal)
  }

  function ladderApplies(target,metric){
    return metric==='reps' ? target.unit==='reps' : Stations.hasLoad(target) && target.weightUnit===metric
  }

  function displayedTargets(plan,id,step){
    const {type,metric,steps}=plan.format
    return Stations.active(plan.stations[id]).map(target=>{
      if(type==='tabata') return {...target,amount:20,unit:'s'}
      if(id===plan.interval) return target
      if(type==='death') return {...target,amount:step+1}
      if(type==='ladder' && ladderApplies(target,metric)){
        const progression=steps.map(formatNumber).join('–')
        if(metric==='reps') return {...target,amount:progression}
        return Stations.setWeights({...target},target.weight===null?null:progression,
          Stations.femaleWeight(target)===null?null:progression)
      }
      return target
    })
  }

  function timeline(plan){
    const order=[]
    for(const id of plan.order){
      if(plan.interval) order.push(plan.interval)
      for(let i=0;i<plan.stations[id].sets;i++) order.push(id)
    }
    return order
  }

  function stageInfo(current){
    const {plan,remaining,duration,phase}=current
    const type=plan.format.type
    const seconds=Math.ceil(remaining/1000)
    const elapsed=duration-seconds
    const timed=phase==='work' && (usesMinutes(type) || type==='tabata')
    if(!timed) return {}
    if(type==='tabata'){
      const offset=elapsed%30
      const rest=offset>=20
      return {step:Math.floor(elapsed/30),rest,seconds:(rest?30:20)-offset}
    }
    return {step:Math.floor(elapsed/60),seconds:60-elapsed%60}
  }

  function rotatesStations(type){
    return type==='emom' || type==='tabata'
  }

  function usesMinutes(type){
    return type==='emom' || type==='death'
  }

  return { formats, defaultFormat, validFormat, clockText, formatSummary, formatNumber,
    readDecimal, readSteps, ladderApplies, displayedTargets, timeline, stageInfo, rotatesStations, usesMinutes }
})()
