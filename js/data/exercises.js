'use strict'

const CatalogData = (() => {
  const categories={legs:'Lower Body',upper:'Upper Body',core:'Core',body:'Full Body',cardio:'Cardio'}
  const exercises={
    rest:{
      name:'Rest', symbol:'hourglass', groups:[], sports:[],
      warm:null, easy:null, hard:null, unit:'s', keywords:'descanso pausa recuperação intervalo'
    },
    bike:{
      name:'Stationary Bike', symbol:'bike', groups:['legs','cardio'], sports:['CrossFit'],
      warm:20, easy:4, hard:7, unit:'cal', warmUnit:'s', keywords:'bicicleta ergométrica spinning'
    },
    run:{
      name:'Running', symbol:'runner', groups:['legs','cardio'], sports:['CrossFit','HYROX'],
      warm:100, easy:200, hard:400, unit:'m', noEquipment:true, keywords:'corrida correr rua esteira'
    },
    rope:{
      name:'Single-Under', symbol:'jumpRope', groups:['legs','cardio'], sports:['CrossFit'],
      warm:15, easy:30, hard:60, unit:'reps', keywords:'pular corda single under skipping'
    },
    ski:{
      name:'SkiErg', symbol:'ski', groups:['upper','body','cardio'], sports:['CrossFit','HYROX'],
      warm:50, easy:150, hard:250, unit:'m', keywords:'esqui ergômetro ski erg'
    },
    sledPush:{
      name:'Sled Push', symbol:'sledPush', groups:['legs','upper','body'], sports:['HYROX'],
      warm:5, easy:10, hard:20, unit:'m', keywords:'empurrar trenó'
    },
    sledPull:{
      name:'Sled Pull', symbol:'sledPull', groups:['legs','upper','body'], sports:['HYROX'],
      warm:5, easy:10, hard:20, unit:'m', keywords:'puxar trenó corda'
    },
    broadBurpee:{
      name:'Burpee Broad Jump', symbol:'broadJump', groups:['legs','upper','body','cardio'], sports:['HYROX'],
      warm:2, easy:5, hard:10, unit:'m', noEquipment:true, keywords:'burpee broad jumps salto em distância horizontal'
    },
    rowing:{
      name:'Rowing', symbol:'rower', groups:['legs','upper','body','cardio'], sports:['CrossFit','HYROX'],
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
      name:'Wall Ball', symbol:'wallBall', groups:['legs','upper','body'], sports:['CrossFit','HYROX'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'arremesso de bola na parede medicine ball medicinal wall balls'
    },
    airBike:{
      name:'Air Bike', symbol:'airBike', groups:['legs','upper','cardio'], sports:['CrossFit'],
      warm:15, easy:5, hard:10, unit:'cal', warmUnit:'s', keywords:'bicicleta ventilador assault bike'
    },
    shuttle:{
      name:'Shuttle Run', symbol:'shuttle', groups:['legs','cardio'], sports:['CrossFit'],
      warm:20, easy:60, hard:100, unit:'m', noEquipment:true, keywords:'corrida vai e volta'
    },
    doubleUnder:{
      name:'Double-Under', symbol:'doubleRope', groups:['legs','cardio'], sports:['CrossFit'],
      warm:5, easy:10, hard:20, unit:'reps', keywords:'pular corda duplo double unders'
    },
    lunge:{
      name:'Reverse Lunge', symbol:'lunge', groups:['legs'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', noEquipment:true, keywords:'afundo reverso avanço para trás'
    },
    airSquat:{
      name:'Air Squat', symbol:'squat', groups:['legs'], sports:['CrossFit'],
      warm:6, easy:12, hard:18, unit:'reps', noEquipment:true, keywords:'agachamentos livres'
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
      warm:6, easy:10, hard:16, unit:'reps', noEquipment:true, keywords:'afundos andando passadas avanços caminhando'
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
      name:'Bent-Over Row', symbol:'row', groups:['upper'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'remada curvada barra barbell'
    },
    pullUp:{
      name:'Pull-Up', symbol:'pullUp', groups:['upper'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'barra fixa pronada'
    },
    ringRow:{
      name:'Ring Row', symbol:'rings', groups:['upper'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'remada argolas trx'
    },
    pushUp:{
      name:'Push-Up', symbol:'pushup', groups:['upper'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', noEquipment:true, keywords:'flexão flexões de braços chão'
    },
    kneePush:{
      name:'Knee Push-Up', symbol:'kneePush', groups:['upper'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', noEquipment:true, keywords:'flexão flexões joelhos apoiados'
    },
    benchPress:{
      name:'Bench Press', symbol:'bench', groups:['upper'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'supino reto banco barra barbell'
    },
    strictPress:{
      name:'Strict Press', symbol:'strictPress', groups:['upper'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'desenvolvimento militar ombros barra shoulder overhead press'
    },
    pushPress:{
      name:'Push Press', symbol:'pushPress', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'desenvolvimento impulso barra halteres'
    },
    dips:{
      name:'Parallel Bar Dip', symbol:'dip', groups:['upper'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'mergulho paralelas tríceps'
    },
    burpee:{
      name:'No-Jump Burpee', symbol:'burpee', groups:['body','cardio'], sports:['CrossFit'],
      warm:2, easy:4, hard:6, unit:'reps', noEquipment:true, keywords:'burpee sem salto up down'
    },
    fullBurpee:{
      name:'Burpee', symbol:'fullBurpee', groups:['legs','upper','body','cardio'], sports:['CrossFit'],
      warm:2, easy:5, hard:8, unit:'reps', noEquipment:true, keywords:'burpees com salto flexão'
    },
    press:{
      name:'Thruster', symbol:'press', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:4, easy:6, hard:10, unit:'reps', keywords:'agachamento desenvolvimento barra halteres'
    },
    swing:{
      name:'Kettlebell Swing', symbol:'swing', groups:['legs','body'], sports:['CrossFit'],
      warm:5, easy:10, hard:15, unit:'reps', keywords:'balanço kettlebell kb'
    },
    snatch:{
      name:'Dumbbell Snatch', symbol:'snatch', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'arranco halter alternado'
    },
    clean:{
      name:'Power Clean', symbol:'clean', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:3, easy:5, unit:'reps', keywords:'levantamento olímpico barra barbell'
    },
    slam:{
      name:'Medicine Ball Slam', symbol:'slam', groups:['body','cardio'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'bola medicinal arremesso chão slam ball'
    },
    burpeeBox:{
      name:'Burpee Box Jump-Over', symbol:'jumpOver', groups:['legs','upper','body','cardio'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'burpee salto sobre caixa'
    },
    overheadSquat:{
      name:'Overhead Squat', symbol:'overheadSquat', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'agachamento com barra acima da cabeça ohs'
    },
    pistol:{
      name:'Pistol Squat', symbol:'pistol', groups:['legs'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', noEquipment:true, keywords:'agachamento unilateral single leg squat'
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
      name:'Sumo Deadlift High Pull', symbol:'highPull', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'levantamento terra sumô puxada alta barra sdhp'
    },
    toesBar:{
      name:'Toes-to-Bar', symbol:'toesBar', groups:['upper','core','body'], sports:['CrossFit'],
      warm:2, easy:5, hard:10, unit:'reps', keywords:'pés na barra fixa abdominal abdominais t2b'
    },
    chestBar:{
      name:'Chest-to-Bar Pull-Up', symbol:'chestBar', groups:['upper'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'peito na barra fixa c2b'
    },
    ropeClimb:{
      name:'Rope Climb', symbol:'ropeClimb', groups:['upper','body'], sports:['CrossFit'],
      warm:1, easy:1, hard:2, unit:'reps', keywords:'subida escalada corda'
    },
    barMuscle:{
      name:'Bar Muscle-Up', symbol:'muscleUp', groups:['upper','body'], sports:['CrossFit'],
      warm:1, easy:2, hard:4, unit:'reps', keywords:'barra fixa bmu'
    },
    ringMuscle:{
      name:'Ring Muscle-Up', symbol:'ringMuscle', groups:['upper','body'], sports:['CrossFit'],
      warm:1, easy:2, hard:4, unit:'reps', keywords:'argolas rmu'
    },
    kneesElbow:{
      name:'Knees-to-Elbows', symbol:'kneesElbow', groups:['upper','core','body'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'joelhos nos cotovelos barra fixa abdominal abdominais k2e'
    },
    handstandPush:{
      name:'Handstand Push-Up', symbol:'handstand', groups:['upper','body'], sports:['CrossFit'],
      warm:1, easy:3, hard:6, unit:'reps', keywords:'flexão invertida parada de mãos parede hspu'
    },
    wallWalk:{
      name:'Wall Walk', symbol:'wallWalk', groups:['upper','body'], sports:['CrossFit'],
      warm:1, easy:2, hard:4, unit:'reps', keywords:'caminhada na parede'
    },
    ringDip:{
      name:'Ring Dip', symbol:'ringDip', groups:['upper'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', keywords:'mergulho argolas'
    },
    pushJerk:{
      name:'Push Jerk', symbol:'jerk', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:3, easy:5, hard:8, unit:'reps', keywords:'arremesso barra'
    },
    cleanJerk:{
      name:'Clean and Jerk', symbol:'splitJerk', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:2, easy:4, hard:6, unit:'reps', keywords:'levantamento olímpico arremesso barra clean jerk'
    },
    powerSnatch:{
      name:'Power Snatch', symbol:'wideGrip', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:2, easy:4, unit:'reps', keywords:'arranco barra'
    },
    hangClean:{
      name:'Hang Power Clean', symbol:'hangClean', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:3, easy:6, unit:'reps', keywords:'levantamento olímpico suspensão barra'
    },
    dbThruster:{
      name:'Dumbbell Thruster', symbol:'dbThruster', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', keywords:'agachamento desenvolvimento halteres'
    },
    medClean:{
      name:'Medicine Ball Clean', symbol:'ballClean', groups:['legs','upper','body'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', keywords:'bola medicinal med ball'
    },
    handstandWalk:{
      name:'Handstand Walk', symbol:'handWalk', groups:['upper','body'], sports:['CrossFit'],
      warm:2, easy:5, hard:10, unit:'m', noEquipment:true, keywords:'caminhada de mãos invertida hsw'
    },
    plankHold:{
      name:'Plank Hold', symbol:'plankHold', groups:['core'], sports:['CrossFit'],
      warm:15, easy:20, hard:40, unit:'s', noEquipment:true, keywords:'pranchas estáticas frontal frontais isométricas antebraços cotovelos abdominal abdominais'
    },
    sidePlank:{
      name:'Side Plank', symbol:'sidePlank', groups:['core'], sports:['CrossFit'],
      warm:10, easy:15, hard:30, unit:'s', noEquipment:true, keywords:'pranchas laterais lateral isométricas oblíquos abdominal abdominais'
    },
    plankShoulderTap:{
      name:'Plank Shoulder Tap', symbol:'plankShoulderTap', groups:['upper','core'], sports:['CrossFit'],
      warm:6, easy:12, hard:20, unit:'reps', noEquipment:true, keywords:'pranchas dinâmicas com toques nos ombros alternados abdominal abdominais'
    },
    plankUpDown:{
      name:'Plank Up-Down', symbol:'plankUpDown', groups:['upper','core'], sports:['CrossFit'],
      warm:4, easy:6, hard:10, unit:'reps', noEquipment:true, keywords:'pranchas dinâmicas subindo descendo sobe e desce antebraços cotovelos comandos abdominal abdominais'
    },
    sitUp:{
      name:'Sit-Up', symbol:'sitUp', groups:['core'], sports:['CrossFit'],
      warm:5, easy:10, hard:15, unit:'reps', noEquipment:true, keywords:'abdominal abdominais tradicionais tradicional completos tronco'
    },
    vUp:{
      name:'V-Up', symbol:'vUp', groups:['core'], sports:['CrossFit'],
      warm:3, easy:6, hard:12, unit:'reps', noEquipment:true, keywords:'abdominal abdominais canivetes em v'
    },
    tuckUp:{
      name:'Tuck-Up', symbol:'tuckUp', groups:['core'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', noEquipment:true, keywords:'abdominal abdominais agrupados canivetes com joelhos dobrados'
    },
    hollowHold:{
      name:'Hollow Hold', symbol:'hollowHold', groups:['core'], sports:['CrossFit'],
      warm:10, easy:20, hard:30, unit:'s', noEquipment:true, keywords:'abdominal abdominais isométricos canoa barquinho posição oca'
    },
    hollowRock:{
      name:'Hollow Rock', symbol:'hollowRock', groups:['core'], sports:['CrossFit'],
      warm:5, easy:10, hard:15, unit:'reps', noEquipment:true, keywords:'abdominal abdominais balanço canoa barquinho gangorra'
    },
    archHold:{
      name:'Arch Hold', symbol:'archHold', groups:['core'], sports:['CrossFit'],
      warm:10, easy:20, hard:30, unit:'s', noEquipment:true, keywords:'superman super homem extensão lombar arco isométrico costas'
    },
    deadBug:{
      name:'Dead Bug', symbol:'deadBug', groups:['core'], sports:['CrossFit'],
      warm:6, easy:10, hard:16, unit:'reps', noEquipment:true, keywords:'inseto morto besouro morto abdominal abdominais alternados'
    },
    mountainClimber:{
      name:'Mountain Climber', symbol:'mountainClimber', groups:['core','cardio'], sports:['CrossFit'],
      warm:10, easy:20, hard:30, unit:'reps', noEquipment:true, keywords:'escaladores alpinistas escalada corrida em prancha abdominal abdominais'
    },
    jumpingSquat:{
      name:'Jumping Squat', symbol:'jumpingSquat', groups:['legs','cardio'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', noEquipment:true, keywords:'agachamentos com salto saltos agachamento saltado jump squat'
    },
    jumpingLunge:{
      name:'Jumping Lunge', symbol:'jumpingLunge', groups:['legs','cardio'], sports:['CrossFit'],
      warm:4, easy:8, hard:12, unit:'reps', noEquipment:true, keywords:'avanços afundos passadas com salto saltos alternados'
    },
    gluteBridge:{
      name:'Glute Bridge', symbol:'gluteBridge', groups:['legs'], sports:['CrossFit'],
      warm:6, easy:12, hard:20, unit:'reps', noEquipment:true, keywords:'ponte de glúteos elevação elevações de quadril pélvica pélvicas no chão'
    },
    broadJump:{
      name:'Broad Jump', symbol:'standingBroadJump', groups:['legs','cardio'], sports:['CrossFit'],
      warm:3, easy:5, hard:8, unit:'reps', noEquipment:true, keywords:'saltos horizontais horizontal em distância para frente'
    },
    pikePushUp:{
      name:'Pike Push-Up', symbol:'pikePushUp', groups:['upper'], sports:['CrossFit'],
      warm:2, easy:4, hard:8, unit:'reps', noEquipment:true, keywords:'flexão flexões de braços em v invertido quadril elevado ombros'
    },
    handReleasePushUp:{
      name:'Hand-Release Push-Up', symbol:'handReleasePushUp', groups:['upper'], sports:['CrossFit'],
      warm:3, easy:6, hard:10, unit:'reps', noEquipment:true, keywords:'flexão flexões de braços com retirada das mãos do chão soltando mãos hrpu'
    },
    jumpingJack:{
      name:'Jumping Jack', symbol:'jumpingJack', groups:['legs','cardio'], sports:['CrossFit'],
      warm:10, easy:20, hard:30, unit:'reps', noEquipment:true, keywords:'polichinelos com salto'
    },
    standingJumpingJack:{
      name:'Standing Jumping Jack', symbol:'standingJumpingJack', groups:['legs','cardio'], sports:['CrossFit'],
      warm:8, easy:16, hard:24, unit:'reps', noEquipment:true, keywords:'polichinelos sem salto baixo impacto passos laterais'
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
