'use strict'

// Este script só é carregado no documento da demonstração. Ele não recebe
// a biblioteca, o áudio, o tema ou os dados de treino da janela principal.
const WorkoutLibrary = {
  save(name,plans){
    return {entry:{id:'demo', name, plans:Plans.copyPlans(plans)}}
  }
}

function startDemo(){
  const {$}=UI
  UI.initIcons()
  $('#sound').innerHTML=icon('mute')
  $('#full').innerHTML=icon('full')+'<span>Tela cheia</span>'
  const initial=Plans.emptyPlans()
  const workout=createWorkout(initial,{beep(){},enableAudio(){}})
  const planner=createPlanner({
    initial,
    session:{
      affected:workout.affected,
      sync(drafts,name,fresh){
        workout.applyPlans({plans:Plans.copyPlans(drafts),name,fresh})
      }
    }
  })
  $('header nav').hidden=false
  $('#planner').hidden=false
  $('#planner-tab').setAttribute('aria-pressed',true)
  planner.open(0)
  $('#wod-tab').onclick=()=>{
    planner.leave()
    $('#planner').hidden=true
    $('#planner-tab').setAttribute('aria-pressed',false)
    $('#wod-tab').setAttribute('aria-pressed',true)
    // A cena final enquadra apenas o cronômetro e a sequência.
    $('header').hidden=true
    $('#display').hidden=false
    workout.open(1)
    window.scrollTo(0,0)
  }
}
