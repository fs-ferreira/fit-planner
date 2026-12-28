'use strict'

const CatalogData = (() => {
  const categories={legs:'Lower Body',pull:'Upper Pull',push:'Upper Push',body:'Full Body',cardio:'Cardio'}
  const exercises={
    bike:{
      name:'Stationary Bike', symbol:'bike', groups:['legs','cardio'], sports:['CrossFit'],
      warm:20, easy:4, hard:7, unit:'cal', warmUnit:'s', keywords:'bicicleta ergométrica spinning'
    },
    run:{
      name:'Running', symbol:'runner', groups:['legs','cardio'], sports:['CrossFit','HYROX'],
      warm:100, easy:200, hard:400, unit:'m', keywords:'corrida correr rua esteira sem equipamento'
    },
    rope:{
      name:'Single-Under', symbol:'jumpRope', groups:['legs','cardio'], sports:['CrossFit'],
      warm:15, easy:30, hard:60, unit:'reps', keywords:'pular corda single under skipping'
    },
    ski:{
      name:'SkiErg', symbol:'ski', groups:['pull','body','cardio'], sports:['CrossFit','HYROX'],
      warm:50, easy:150, hard:250, unit:'m', keywords:'esqui ergômetro ski erg'
    },
    sledPush:{
      name:'Sled Push', symbol:'sledPush', groups:['legs','push','body'], sports:['HYROX'],
      warm:5, easy:10, hard:20, unit:'m', keywords:'empurrar trenó'
    },
    sledPull:{
      name:'Sled Pull', symbol:'sledPull', groups:['legs','pull','body'], sports:['HYROX'],
      warm:5, easy:10, hard:20, unit:'m', keywords:'puxar trenó corda'
    },
    broadBurpee:{
      name:'Burpee Broad Jump', symbol:'broadJump', groups:['legs','push','body','cardio'], sports:['HYROX'],
      warm:2, easy:5, hard:10, unit:'m', keywords:'burpee broad jumps salto em distância horizontal sem equipamento'
    },
    rowing:{
      name:'Rowing', symbol:'rower', groups:['legs','pull','body','cardio'], sports:['CrossFit','HYROX'],
      warm:50, easy:150, hard:250, unit:'m', keywords:'remo ergômetro remada row erg rower'
    },
    carry:{
      name:'Farmer’s Carry', symbol:'carry', groups:['legs','body'], sports:['CrossFit','HYROX'],
      warm:10, easy:20, hard:40, unit:'m', keywords:'caminhada do fazendeiro farmer carry farmers walk halteres kettlebell'
    },
    sandLunge:{
      name:'Sandbag Lunge', symbol:'bagLunge', groups:['legs','body'], sports:['HYROX'],
      warm:5, easy:10, hard:20, unit:'m', keywords:'afundo passada avanço saco de areia sandbag lunges'
    },
    wallBall:{
      name:'Wall Ball', symbol:'wallBall', groups:['legs','push','body'], sports:['CrossFit','HYROX'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'arremesso de bola na parede medicine ball medicinal wall balls'
    },
    airBike:{
      name:'Air Bike', symbol:'airBike', groups:['legs','pull','push','cardio'], sports:['CrossFit'],
      warm:15, easy:5, hard:10, unit:'cal', warmUnit:'s', keywords:'bicicleta ventilador assault bike'
    },
    shuttle:{
      name:'Shuttle Run', symbol:'shuttle', groups:['legs','cardio'], sports:['CrossFit'],
      warm:20, easy:60, hard:100, unit:'m', keywords:'corrida vai e volta sem equipamento'
    },
    doubleUnder:{
      name:'Double-Under', symbol:'doubleRope', groups:['legs','cardio'], sports:['CrossFit'],
      warm:5, easy:10, hard:20, unit:'reps', keywords:'pular corda duplo double unders'
    },
    lunge:{
      name:'Reverse Lunge', symbol:'lunge', groups:['legs'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'afundo reverso avanço para trás sem equipamento'
    },
    airSquat:{
      name:'Air Squat', symbol:'squat', groups:['legs'], sports:['CrossFit'],
      warm:6, easy:12, hard:18, unit:'reps', keywords:'agachamento livre sem equipamento'
    },
    frontSquat:{
      name:'Front Squat', symbol:'frontSquat', groups:['legs'], sports:['CrossFit'],
      warm:4, easy:6, hard:10, unit:'reps', keywords:'agachamento frontal barra barbell'
    },
    backSquat:{
      name:'Back Squat', symbol:'backSquat', groups:['legs'], sports:['CrossFit'],
      warm:4, easy:6, hard:10, unit:'reps', keywords:'agachamento costas barra barbell'
    },
    walkingLunge:{
      name:'Walking Lunge', symbol:'walkingLunge', groups:['legs'], sports:['CrossFit'],
      warm:6, easy:10, hard:16, unit:'reps', keywords:'afundo andando passada avanço sem equipamento'
    },
    stepUp:{
      name:'Box Step-Up', symbol:'stepUp', groups:['legs'], sports:['CrossFit'],
      warm:4, easy:10, hard:16, unit:'reps', keywords:'subida caixa banco degrau'
    },
    boxJump:{
      name:'Box Jump', symbol:'boxJump', groups:['legs','cardio'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'salto na caixa'
    },
    deadlift:{
      name:'Deadlift', symbol:'deadlift', groups:['legs','body'], sports:['CrossFit'],
      warm:4, easy:6, hard:10, unit:'reps', keywords:'levantamento terra barra barbell'
    },
    row:{
      name:'Bent-Over Row', symbol:'row', groups:['pull'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'remada curvada barra barbell'
    },
    pullUp:{
      name:'Pull-Up', symbol:'pullUp', groups:['pull'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'barra fixa pronada'
    },
    ringRow:{
      name:'Ring Row', symbol:'rings', groups:['pull'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'remada argolas trx'
    },
    pushUp:{
      name:'Push-Up', symbol:'pushup', groups:['push'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'flexão de braços chão sem equipamento'
    },
    kneePush:{
      name:'Knee Push-Up', symbol:'kneePush', groups:['push'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'flexão joelhos apoiados sem equipamento'
    },
    benchPress:{
      name:'Bench Press', symbol:'bench', groups:['push'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'supino reto banco barra barbell'
    },
    strictPress:{
      name:'Strict Press', symbol:'strictPress', groups:['push'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'desenvolvimento militar ombros barra shoulder overhead press'
    },
    pushPress:{
      name:'Push Press', symbol:'pushPress', groups:['legs','push','body'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'desenvolvimento impulso barra halteres'
    },
    dips:{
      name:'Parallel Bar Dip', symbol:'dip', groups:['push'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'mergulho paralelas tríceps'
    },
    burpee:{
      name:'No-Jump Burpee', symbol:'burpee', groups:['body','cardio'], sports:['CrossFit'],
      warm:2, easy:4, hard:6, unit:'reps', keywords:'burpee sem salto sem equipamento up down'
    },
    fullBurpee:{
      name:'Burpee', symbol:'fullBurpee', groups:['legs','push','body','cardio'], sports:['CrossFit'],
      warm:2, easy:5, hard:8, unit:'reps', keywords:'burpee com salto flexão sem equipamento'
    },
    press:{
      name:'Thruster', symbol:'press', groups:['legs','push','body'], sports:['CrossFit'],
      warm:4, easy:6, hard:10, unit:'reps', keywords:'agachamento desenvolvimento barra halteres'
    },
    swing:{
      name:'Kettlebell Swing', symbol:'swing', groups:['legs','body'], sports:['CrossFit'],
      warm:5, easy:10, hard:15, unit:'reps', keywords:'balanço kettlebell kb'
    },
    snatch:{
      name:'Dumbbell Snatch', symbol:'snatch', groups:['legs','pull','body'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'arranco halter alternado'
    },
    clean:{
      name:'Power Clean', symbol:'clean', groups:['legs','pull','body'], sports:['CrossFit'],
      warm:3, easy:5, unit:'reps', keywords:'levantamento olímpico barra barbell'
    },
    slam:{
      name:'Medicine Ball Slam', symbol:'slam', groups:['body','cardio'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'bola medicinal arremesso chão slam ball'
    },
    burpeeBox:{
      name:'Burpee Box Jump-Over', symbol:'jumpOver', groups:['legs','push','body','cardio'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'burpee salto sobre caixa'
    },
    overheadSquat:{
      name:'Overhead Squat', symbol:'overheadSquat', groups:['legs','push','body'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'agachamento com barra acima da cabeça ohs'
    },
    pistol:{
      name:'Pistol Squat', symbol:'pistol', groups:['legs'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'agachamento unilateral single leg squat sem equipamento'
    },
    dbLunge:{
      name:'Dumbbell Front-Rack Lunge', symbol:'rackLunge', groups:['legs','body'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'afundo avanço frontal halteres'
    },
    dbDeadlift:{
      name:'Dumbbell Deadlift', symbol:'dbDeadlift', groups:['legs','body'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'levantamento terra halteres'
    },
    sumoPull:{
      name:'Sumo Deadlift High Pull', symbol:'highPull', groups:['legs','pull','body'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'levantamento terra sumô puxada alta barra sdhp'
    },
    toesBar:{
      name:'Toes-to-Bar', symbol:'toesBar', groups:['pull','body'], sports:['CrossFit'],
      warm:2, easy:5, hard:10, unit:'reps', keywords:'pés na barra fixa t2b'
    },
    chestBar:{
      name:'Chest-to-Bar Pull-Up', symbol:'chestBar', groups:['pull'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'peito na barra fixa c2b'
    },
    ropeClimb:{
      name:'Rope Climb', symbol:'ropeClimb', groups:['pull','body'], sports:['CrossFit'],
      warm:1, easy:1, hard:2, unit:'reps', keywords:'subida escalada corda'
    },
    barMuscle:{
      name:'Bar Muscle-Up', symbol:'muscleUp', groups:['pull','push','body'], sports:['CrossFit'],
      warm:1, easy:2, hard:4, unit:'reps', keywords:'barra fixa bmu'
    },
    ringMuscle:{
      name:'Ring Muscle-Up', symbol:'ringMuscle', groups:['pull','push','body'], sports:['CrossFit'],
      warm:1, easy:2, hard:4, unit:'reps', keywords:'argolas rmu'
    },
    kneesElbow:{
      name:'Knees-to-Elbows', symbol:'kneesElbow', groups:['pull','body'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'joelhos nos cotovelos barra fixa k2e'
    },
    handstandPush:{
      name:'Handstand Push-Up', symbol:'handstand', groups:['push','body'], sports:['CrossFit'],
      warm:1, easy:3, hard:6, unit:'reps', keywords:'flexão invertida parada de mãos parede hspu'
    },
    wallWalk:{
      name:'Wall Walk', symbol:'wallWalk', groups:['push','body'], sports:['CrossFit'],
      warm:1, easy:2, hard:4, unit:'reps', keywords:'caminhada na parede'
    },
    ringDip:{
      name:'Ring Dip', symbol:'ringDip', groups:['push'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'mergulho argolas'
    },
    pushJerk:{
      name:'Push Jerk', symbol:'jerk', groups:['legs','push','body'], sports:['CrossFit'],
      warm:3, easy:5, hard:8, unit:'reps', keywords:'arremesso barra'
    },
    cleanJerk:{
      name:'Clean and Jerk', symbol:'splitJerk', groups:['legs','pull','push','body'], sports:['CrossFit'],
      warm:2, easy:4, hard:6, unit:'reps', keywords:'levantamento olímpico arremesso barra clean jerk'
    },
    powerSnatch:{
      name:'Power Snatch', symbol:'wideGrip', groups:['legs','pull','body'], sports:['CrossFit'],
      warm:2, easy:4, unit:'reps', keywords:'arranco barra'
    },
    hangClean:{
      name:'Hang Power Clean', symbol:'hangClean', groups:['legs','pull','body'], sports:['CrossFit'],
      warm:3, easy:6, unit:'reps', keywords:'levantamento olímpico suspensão barra'
    },
    dbThruster:{
      name:'Dumbbell Thruster', symbol:'dbThruster', groups:['legs','push','body'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'agachamento desenvolvimento halteres'
    },
    medClean:{
      name:'Medicine Ball Clean', symbol:'ballClean', groups:['legs','pull','body'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'bola medicinal med ball'
    },
    handstandWalk:{
      name:'Handstand Walk', symbol:'handWalk', groups:['push','body'], sports:['CrossFit'],
      warm:2, easy:5, hard:10, unit:'m', keywords:'caminhada de mãos invertida sem equipamento hsw'
    }
  }
  // As três chaves históricas da barra continuam válidas em planos antigos.
  const starts=['Floor','Low Hang','Hang','High Hang']
  const catches=['Squat','Power','Muscle']
  const knownLifts={'Power Clean':'clean','Hang Power Clean':'hangClean','Power Snatch':'powerSnatch'}
  const position={'Floor':'chão solo','Low Hang':'abaixo joelho','Hang':'meio coxa','High Hang':'quadril bolso'}
  for(const lift of ['Clean','Snatch']){
    const base=exercises[lift==='Clean'?'clean':'powerSnatch']
    for(const start of starts){
      for(const receive of catches){
        const name=[start==='Floor'?'':start,receive==='Squat'?'':receive,lift].filter(Boolean).join(' ')
        const id=knownLifts[name] ?? 'bar'+name.replaceAll(' ','')
        const entry=exercises[id] ?? {...base,name}
        exercises[id]={...entry,hard:entry.easy,lift,start,receive,
          keywords:[entry.keywords,'barra barbell',lift==='Clean'?'arremesso encaixe':'arranco',
            start,position[start],receive,receive==='Squat'?'agachamento':''].join(' ')}
      }
    }
  }
  const exerciseIds=Object.keys(exercises)

  return { categories, exercises, exerciseIds, starts, catches }
})()
