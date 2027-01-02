'use strict'

function initHome({openPlanner,openTimer,openGuide}){
  const { $ }=UI
  const { formatTitle,clockText }=WorkoutFormats
  const sessions=[$('#home-warmup'),$('#home-wod')]
  $('#home-planner').onclick=openPlanner
  $('#home-guide').onclick=()=>openGuide($('#home-guide'))
  sessions.forEach((button,i)=>button.onclick=()=>openTimer(i))

  return function renderHome(plans){
    let seconds=0
    sessions.forEach((button,i)=>{
      const plan=plans[i]
      if(!plan.order.length){
        button.querySelector('.session-summary').textContent='Sem treino ativo'
        button.querySelector('.session-time').textContent=''
        button.title='Abrir '+Plans.names[i]
        return
      }
      const count=Plans.selectedIds(plan).length
      const format=formatTitle(plan.format,true)
      seconds+=plan.format.duration
      button.querySelector('.session-summary').textContent=format+' · '+count+(count===1?' estação':' estações')
      button.querySelector('.session-time').textContent=clockText(plan.format.duration)
      button.title='Abrir cronômetro de '+Plans.names[i]
    })
    const minutes=Math.floor(seconds/60)
    const duration=[minutes && minutes+' min',seconds%60 && seconds%60+' s'].filter(Boolean)
    $('#home-duration').parentElement.hidden=!seconds
    $('#home-duration').textContent=seconds?duration.join(' ')+' no total':''
  }
}
