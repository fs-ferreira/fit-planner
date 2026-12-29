'use strict'

const unitLabel=unit=>unit==='reps' ? 'rep.' : unit

function plannerTargetMarkup(targets,lift){
  const unit=Plans.sharedValue(targets,'unit')
  const visible=lift && unit ? targets.slice(0,1) : targets
  const values=visible.map(t=>'<b>'+WorkoutFormats.formatNumber(t.amount)+'</b>'+
    (unit?'':' <small>'+unitLabel(t.unit)+'</small>'))
  const suffix=unit?' <small>'+unitLabel(unit)+'</small>':''
  return '<span class="goal-summary">'+values.join(' <span class="divider">/</span> ')+suffix+'</span>'
}

// A posição de cada célula corresponde ao cabeçalho da seção, mesmo sem carga.
function workoutGoals(targets,variants){
  const first=targets[0]
  const common=targets.length>1 && !variants && targets.every(t=>t.amount===first.amount && t.unit===first.unit)
  const sameLoad=targets.every(t=>t.weight===first.weight && (t.weight===null || t.weightUnit===first.weightUnit))
  const shared=common && sameLoad
  const amountByName=common && !sameLoad
  return {shared,amountByName,cells:shared ? [first] : targets}
}

function workoutRow(exercise,targets,variants){
  const {formatNumber}=WorkoutFormats
  const {shared,amountByName,cells}=workoutGoals(targets,variants)
  const amount=t=>'<strong class="goal-value">'+formatNumber(t.amount)+' <small>'+unitLabel(t.unit)+'</small></strong>'
  const title='<span class="station-heading">'+icon(exercise.symbol,'exercise')+
    '<span class="name">'+exercise.name+(amountByName?amount(targets[0]):'')+'</span></span>'
  const columns=cells.map((t,i)=>{
    const movement=variants?'<b class="movement">'+variants[i]+'</b>':''
    const load=t.weight!==null
      ? '<span class="weight">'+icon('dumbbell')+formatNumber(t.weight)+' '+t.weightUnit+'</span>'
      : amountByName?'<span class="empty-load" aria-label="Sem carga">—</span>':''
    const headers=targets.length===1 && load?'level-column-0 level-column-1':'level-column-'+i
    const label=shared?'aria-label="Todos os níveis"':'aria-labelledby="'+headers+'"'
    return '<span class="goal-cell" role="group" '+label+'>'+movement+(amountByName?'':amount(t))+load+'</span>'
  })
  const style=shared?' shared':targets.length===1?' single':''
  return title+'<span class="workout-goals'+style+'">'+columns.join('')+'</span>'
}
