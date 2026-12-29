'use strict'

function startApp() {
  const { $, markSelected } = UI
  const timerTabs=[$('#warmup-tab'),$('#wod-tab')]
  UI.initIcons()
  let plans=Plans.loadPlans()
  const toolbar=createToolbar()
  const workout=createWorkout(plans,toolbar)
  // A página inicial preserva a seção aberta e o estado do Planner.
  let section=null
  const planner=createPlanner({
    initialPlans:plans,
    session:{
      affected:workout.affected,
      hasProgress:workout.hasProgress,
      resume:()=>openSession(workout.index),
      use(next){
        plans=next.plans
        workout.applyPlans(next)
        openSession(0)
      }
    }
  })

  function openSession(i){
    enter(i)
    window.scrollTo(0,0)
    timerTabs[i].focus({preventScroll:true})
  }

  function showSection(i){
    const home=i==='home'
    const planning=i===null
    $('#home').hidden=!home
    $('header nav').hidden=home
    $('#planner-tab').setAttribute('aria-pressed',planning)
    markSelected(timerTabs,(_,n)=>n===i)
    $('#display').hidden=planning || home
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

  const guide=initGuide({
    prepare(){
      const fromHome=!$('#home').hidden
      const previous=section
      select(null)
      return ()=>{
        select(previous)
        if(fromHome) showSection('home')
      }
    },
    previewTimer(visible){
      // A prévia não fecha nem recria o rascunho aberto no Planner.
      showSection(visible ? workout.index : null)
      if(visible) workout.open(workout.index)
    }
  })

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
