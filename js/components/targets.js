'use strict'

const unitLabel=unit=>unit==='reps' ? 'rep.' : unit

function weightText(value,unit){
  return WorkoutFormats.formatNumber(value)+(unit==='%'?'':' ')+unit
}

function loadDescription(target){
  if(!Stations.hasLoad(target)) return ''
  const describe=value=>value===null?'sem carga':weightText(value,target.weightUnit)
  const female=Stations.femaleWeight(target)
  return target.weight===female ? describe(target.weight)
    : 'Masculino '+describe(target.weight)+' · Feminino '+describe(female)
}

function genderIcon(female){
  const label=female?'Feminino':'Masculino'
  return '<span class="gender-icon" role="img" aria-label="'+label+'" title="'+label+'">'+(female?'♀':'♂')+'</span>'
}

function genderKey(){
  return '<span class="gender-key">'+genderIcon(false)+genderIcon(true)+'</span>'
}

function weightInputs(target,label,split,ladder=false){
  const pair=document.createElement('div')
  pair.className='weight-pair'
  pair.classList.toggle('paired',split)
  for(const female of split?[false,true]:[false]){
    const description=split?(female?'Peso feminino':'Peso masculino'):'Peso'
    const value=female?Stations.femaleWeight(target):target.weight
    if(ladder){
      const text=document.createElement('span')
      text.textContent=value===null?'—':'Ladder'
      text.setAttribute('aria-label',description+' · '+text.textContent)
      pair.append(text)
    }else{
      const input=document.createElement('input')
      input.className='field numeric'
      input.inputMode='decimal'
      input.name=female?'femaleWeight':'weight'
      input.autocomplete='off'
      input.placeholder='—'
      input.setAttribute('aria-label',label ? description+' · '+label : description)
      input.value=value===null?'':WorkoutFormats.formatNumber(value)
      pair.append(input)
    }
  }
  return pair
}

function setPrefix(sets){
  return sets>1?'<span class="set-count">'+sets+' × </span>':''
}

function restMarkup(target,planner=false){
  const {minutes,seconds}=WorkoutFormats.restParts(target)
  const number=value=>planner?'<b>'+value+'</b>':value
  if(!seconds) return number(minutes)+' <small>min</small>'
  if(!minutes) return number(WorkoutFormats.formatNumber(seconds))+' <small>s</small>'
  const [whole,fraction]=String(seconds).split('.')
  return number(String(minutes).padStart(2,'0')+':'+whole.padStart(2,'0')+(fraction?','+fraction:''))
}

function plannerTargetMarkup(targets,lift,sets=1){
  if(targets[0].amount===null) return '<span class="goal-summary" aria-hidden="true">—</span>'
  if(targets[0].rest) return '<span class="goal-summary">'+restMarkup(targets[0],true)+'</span>'
  const unit=Plans.sharedValue(targets,'unit')
  const visible=lift && unit ? targets.slice(0,1) : targets
  const values=visible.map(t=>'<b>'+WorkoutFormats.formatNumber(t.amount)+'</b>'+
    (unit?'':' <small>'+unitLabel(t.unit)+'</small>'))
  const suffix=unit?' <small>'+unitLabel(unit)+'</small>':''
  const amounts=values.join(' <span class="divider">/</span> ')
  const grouped=sets>1 && values.length>1?'('+amounts+')':amounts
  return '<span class="goal-summary">'+setPrefix(sets)+grouped+suffix+'</span>'
}

function workoutHeadings(plan){
  if(plan.levels.length>1) return plan.levels
  const loaded=Plans.selectedIds(plan).some(id=>Stations.active(plan.stations[id]).some(Stations.hasLoad))
  return loaded ? ['Meta','Peso'] : ['Meta']
}

// A posição de cada célula corresponde ao cabeçalho da seção, mesmo sem carga.
function workoutGoals(targets,variants,paired){
  const first=targets[0]
  // A meta independe do movimento e da carga. Compare os valores exibidos
  // na sessão, inclusive progressões e pesos ajustados temporariamente.
  const common=targets.length>1 && targets.every(t=>t.amount===first.amount && t.unit===first.unit)
  const split=paired && targets.some(t=>Stations.femaleWeight(t)!==t.weight)
  const shared=common && !variants && targets.every(t=>
    t.weight===first.weight && (!split || Stations.femaleWeight(t)===Stations.femaleWeight(first)) &&
    (!Stations.hasLoad(t) || t.weightUnit===first.weightUnit))
  return {shared,amountByName:common && !shared,cells:shared ? [first] : targets,split}
}

function workoutLoad(t,split,single){
  const show=(value,gender='')=>{
    const empty=value===null
    const text=empty?'—':weightText(value,t.weightUnit)
    const label=gender || empty?' aria-label="'+gender+(empty?'Sem carga':text)+'"':''
    return '<span class="'+(empty?'empty-load':'weight')+'"'+label+'>'+text+'</span>'
  }
  if(!split) return show(t.weight)
  return '<span class="gender-loads">'+(single?genderKey():'')+
    show(t.weight,'Masculino · ')+show(Stations.femaleWeight(t),'Feminino · ')+'</span>'
}

function workoutRow(exercise,targets,variants,paired=false,sets=1,repeatLabel='',rotating=false){
  const {formatNumber}=WorkoutFormats
  const {shared,amountByName,cells,split}=workoutGoals(targets,variants,paired)
  const loaded=targets.some(Stations.hasLoad)
  const single=targets.length===1
  const stages=rotating && sets>1?' <small class="set-count">'+sets+' etapas</small>':''
  const prefix=rotating?'':setPrefix(sets)
  const amount=t=>'<strong class="goal-value">'+(t.rest?restMarkup(t):prefix+formatNumber(t.amount)+' <small>'+unitLabel(t.unit)+'</small>')+'</strong>'
  const name=repeatLabel
    ? '<span class="repeat-name"><span>'+exercise.name+'</span><span class="repeat-indicator" role="img" aria-label="'+
      repeatLabel+'" title="'+repeatLabel+'">'+icon('repeat')+'</span></span>'
    : exercise.name+stages
  const title='<span class="station-heading">'+icon(exercise.symbol,'exercise')+
    '<span class="name">'+name+(amountByName?amount(targets[0]):'')+'</span></span>'
  if(targets[0].amount===null) return title
  const columns=cells.map((t,i)=>{
    const movement=variants?'<b class="movement">'+variants[i]+'</b>':''
    const load=loaded?workoutLoad(t,split,single || shared):''
    const headers=targets.length===1 && load?'level-column-0 level-column-1':'level-column-'+i
    const label=shared?'aria-label="Todos os níveis"':'aria-labelledby="'+headers+'"'
    return '<span class="goal-cell" role="group" '+label+'>'+movement+(amountByName?'':amount(t))+load+'</span>'
  })
  const style=shared?' shared':targets.length===1?' single':''
  const key=split && !single && !shared?genderKey():''
  return title+'<span class="workout-goals'+style+(split?' split-loads':'')+'">'+key+columns.join('')+'</span>'
}
