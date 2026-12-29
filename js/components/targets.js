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
      input.setAttribute('aria-label',description+' · '+label)
      input.value=value===null?'':WorkoutFormats.formatNumber(value)
      pair.append(input)
    }
  }
  return pair
}

function plannerTargetMarkup(targets,lift){
  const unit=Plans.sharedValue(targets,'unit')
  const visible=lift && unit ? targets.slice(0,1) : targets
  const values=visible.map(t=>'<b>'+WorkoutFormats.formatNumber(t.amount)+'</b>'+
    (unit?'':' <small>'+unitLabel(t.unit)+'</small>'))
  const suffix=unit?' <small>'+unitLabel(unit)+'</small>':''
  return '<span class="goal-summary">'+values.join(' <span class="divider">/</span> ')+suffix+'</span>'
}

// A posição de cada célula corresponde ao cabeçalho da seção, mesmo sem carga.
function workoutGoals(targets,variants,paired){
  const first=targets[0]
  if(paired) return {shared:false,amountByName:false,cells:targets,split:targets.some(Stations.hasLoad)}
  const common=targets.length>1 && !variants && targets.every(t=>t.amount===first.amount && t.unit===first.unit)
  const sameLoad=targets.every(t=>t.weight===first.weight && (t.weight===null || t.weightUnit===first.weightUnit))
  const shared=common && sameLoad
  const amountByName=common && !sameLoad
  return {shared,amountByName,cells:shared ? [first] : targets,split:false}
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

function workoutRow(exercise,targets,variants,paired=false){
  const {formatNumber}=WorkoutFormats
  const {shared,amountByName,cells,split}=workoutGoals(targets,variants,paired)
  const loaded=targets.some(Stations.hasLoad)
  const single=targets.length===1
  const amount=t=>'<strong class="goal-value">'+formatNumber(t.amount)+' <small>'+unitLabel(t.unit)+'</small></strong>'
  const title='<span class="station-heading">'+icon(exercise.symbol,'exercise')+
    '<span class="name">'+exercise.name+(amountByName?amount(targets[0]):'')+'</span></span>'
  const columns=cells.map((t,i)=>{
    const movement=variants?'<b class="movement">'+variants[i]+'</b>':''
    const load=loaded?workoutLoad(t,split,single):''
    const headers=targets.length===1 && load?'level-column-0 level-column-1':'level-column-'+i
    const label=shared?'aria-label="Todos os níveis"':'aria-labelledby="'+headers+'"'
    return '<span class="goal-cell" role="group" '+label+'>'+movement+(amountByName?'':amount(t))+load+'</span>'
  })
  const style=shared?' shared':targets.length===1?' single':''
  const key=split && !single?genderKey():''
  return title+'<span class="workout-goals'+style+(split?' split-loads':'')+'">'+key+columns.join('')+'</span>'
}
