'use strict'

const FamilyData = [
  ['jumpRope','Jump Rope',['rope','doubleUnder']],
  ['pushUps','Push-Up',['pushUp','kneePush']],
  ['pullUps','Pull-Up',['pullUp','chestBar']],
  ['burpees','Burpee',['fullBurpee','burpee']],
  ['muscleUps','Muscle-Up',['barMuscle','ringMuscle']],
  ['dip','Dip',['dips','ringDip']],
  ['toesToBar','Toes-to-Bar',['toesBar','kneesElbow']],
  ['box','Box Jump',['boxJump','stepUp']],
  ['deadlifts','Deadlift',['deadlift','dbDeadlift']],
  ['thrusters','Thruster',['press','dbThruster']],
  ['lunges','Lunge',['lunge','walkingLunge','dbLunge']],
  ['squats','Squat',['airSquat','frontSquat','backSquat']],
  ...['Clean','Snatch'].map(lift=>{
    const {exerciseIds,exercises,starts,catches}=CatalogData
    const rank=id=>starts.indexOf(exercises[id].start)*catches.length+catches.indexOf(exercises[id].receive)
    const variants=exerciseIds.filter(id=>exercises[id].lift===lift).sort((a,b)=>rank(a)-rank(b))
    return [lift.toLowerCase()+'Family',lift,variants]
  })
]
