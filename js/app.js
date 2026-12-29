'use strict'

function startApp() {
  const { $, markSelected } = UI
  const timerTabs=[$('#warmup-tab'),$('#wod-tab')]
  // O guia captura os templates antes de montar os controles e os dados da sessão.
  const guide=initGuide({prepare:()=>workout.pause()})
  UI.initIcons()
  let plans=Plans.emptyPlans()
  const toolbar=createToolbar()
  const workout=createWorkout(plans,toolbar)
  // A página inicial preserva a seção aberta e o estado do Planner.
  let section=null
  const planner=createPlanner({
    initial:plans,
    session:{
      affected:workout.affected,
      hasProgress:workout.hasProgress,
      resume:()=>openSession(workout.index),
      edit:()=>enter(null),
      sync(drafts,name,fresh){
        plans=Plans.copyPlans(drafts)
        workout.applyPlans({plans,name,fresh})
      }
    }
  })

  function openSession(i){
    const refresh=section===i
    enter(i)
    if(refresh) workout.open(i)
    window.scrollTo(0,0)
    timerTabs[i].focus({preventScroll:true})
  }

  function showSection(i){
    const home=i==='home'
    const planning=i===null
    const empty=!home && !planning && !plans[i].order.length
    $('#home').hidden=!home
    $('header nav').hidden=home
    $('#planner-tab').setAttribute('aria-pressed',planning)
    markSelected(timerTabs,(_,n)=>n===i)
    $('#display').hidden=planning || home || empty
    $('#empty-session').hidden=!empty
    $('#empty-warmup').hidden=i!==0
    $('#empty-wod').hidden=i!==1
    $('#planner').hidden=!planning
  }

  function select(i){
    showSection(i)
    if(i===section) return
    if(section===null) planner.leave()
    else workout.pause()
    section=i
    if(i===null) planner.open(workout.index)
    else workout.open(i)
  }

  function enter(i){
    const fromHome=!$('#home').hidden
    select(i)
    if(fromHome){
      window.scrollTo(0,0)
      const tab=i===null ? $('#planner-tab') : timerTabs[i]
      tab.focus({preventScroll:true})
    }
    if(i===null) guide.firstVisit()
  }
  const openPlanner=()=>enter(null)
  const renderHome=initHome({openPlanner,openTimer:enter,openGuide:guide.open})
  $('#planner-tab').onclick=openPlanner
  $('#create-workout').onclick=openPlanner
  $('#choose-workout').onclick=planner.chooseWorkout
  timerTabs.forEach((tab,i)=>tab.onclick=()=>enter(i))
  $('#home-tab').onclick=()=>{
    if(section!==null) workout.pause()
    renderHome(plans)
    showSection('home')
    window.scrollTo(0,0)
  }
  planner.open(0)
  renderHome(plans)
}

startApp()
