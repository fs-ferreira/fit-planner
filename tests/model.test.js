const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const vm = require('node:vm')

// Reproduz os scripts clássicos do navegador sem acessar dados reais.
function setup(storage = new Map()) {
  const context = vm.createContext({
    structuredClone,
    crypto: require('node:crypto'),
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value)
    }
  })
  for (const file of ['data/exercises.js', 'data/families.js', 'model/families.js', 'model/stations.js', 'model/formats.js', 'model/plans.js', 'model/library.js']) {
    const source = readFileSync(join(__dirname, '..', 'js', file), 'utf8')
    vm.runInContext(source, context, { filename: file })
  }
  return vm.runInContext('({ Plans, WorkoutFormats, CatalogData, WorkoutLibrary, Families, Stations })', context)
}

test('um treino em branco começa independente e exige as duas sequências antes de salvar', () => {
  const storage = new Map()
  const {Plans, Stations, WorkoutLibrary} = setup(storage)
  const active = Plans.normalizePlans()
  WorkoutLibrary.save('Anterior',active)
  const drafts = Plans.emptyPlans()
  for (const [i,plan] of drafts.entries()) {
    assert.equal(plan.interval,null)
    assert.equal(plan.order.length,0)
    assert.equal(Object.keys(plan.stations).length,0)
    assert.ok(Plans.samePlan(plan.levels,active[i].levels))
    assert.ok(Plans.samePlan(plan.format,active[i].format))
    assert.equal(Plans.validateDrafts(drafts).section,i)
    assert.ok(WorkoutLibrary.save('Novo',drafts).error)
    Plans.insert(plan,Stations.create('bike',i,plan.levels.length))
  }
  assert.equal(Plans.validateDrafts(drafts),null)
  assert.ok(WorkoutLibrary.save('Novo',drafts).entry)
  assert.equal(WorkoutLibrary.list().length,2)
  assert.ok(Plans.samePlan(WorkoutLibrary.list()[1].plans,active))
  assert.equal(Plans.emptyPlans()[0].order.length,0)
})

test('uma nova sessão começa em branco mesmo com um plano antigo e uma biblioteca salva', () => {
  const storage = new Map()
  const {Plans, WorkoutLibrary} = setup(storage)
  const example = Plans.normalizePlans()
  storage.set('hyrox-planner-v1', JSON.stringify(example))
  WorkoutLibrary.save('Força',example)
  const drafts = Plans.copyPlans(example)
  Plans.duplicate(drafts[1],'row')
  const reload = setup(storage)
  assert.ok(reload.Plans.emptyPlans().every(plan => !plan.order.length && !plan.interval))
  assert.ok(Plans.samePlan(reload.WorkoutLibrary.list()[0].plans,example))
  assert.equal(storage.get('hyrox-planner-v1'),JSON.stringify(example))
})

test('um rascunho pode manter apenas o WOD pronto ou um intervalo sem estações', () => {
  const {Plans, Stations} = setup()
  const plans = Plans.emptyPlans()
  const wod = plans[1]
  Plans.insert(wod,Stations.create('bike',1,2))
  assert.equal(plans[0].order.length,0)
  assert.equal(Plans.validateDrafts([wod],1),null)
  Plans.setIntervalExercise(wod,0)
  assert.equal(wod.order.length,0)
  assert.ok(wod.interval)
  assert.match(Plans.validateDrafts([wod],1).message,/WOD/)
})

test('treinos com nome sobrevivem à recarga e são independentes das seções aplicadas', () => {
  const storage = new Map()
  const { Plans, WorkoutLibrary } = setup(storage)
  const draft = Plans.normalizePlans()
  const first = WorkoutLibrary.save('  Força  A  ', draft).entry
  draft[0].stations.bike.levels[0].targets.bike.amount = 55
  draft[1].stations.row.levels[1].targets.row.weight = 12.5
  draft[1].format = {type: 'tabata', duration: 240}
  const second = WorkoutLibrary.save('Força B', draft).entry
  assert.notEqual(first.id, second.id)
  assert.equal(first.name, 'Força A')
  assert.equal(first.plans[0].stations.bike.levels[0].targets.bike.amount, 20)
  const [b, a] = setup(storage).WorkoutLibrary.list()
  assert.equal(b.plans[0].stations.bike.levels[0].targets.bike.amount, 55)
  assert.equal(b.plans[1].stations.row.levels[1].targets.row.weight, 12.5)
  assert.equal(b.plans[1].format.type, 'tabata')
  assert.equal(a.plans[1].format.type, 'amrap')
})

test('cargas da sessão isolam níveis, variações, estações repetidas, intervalo e biblioteca', () => {
  const storage = new Map()
  const { Plans, Stations, WorkoutLibrary } = setup(storage)
  const drafts = Plans.normalizePlans([null, {
    levels: ['A','B','C'], order: ['rope','clean'], interval: 'row'
  }])
  const plan = drafts[1]
  const rope = plan.stations.rope
  rope.varyByLevel = true
  rope.levels[1].targets.rope.weight = 3
  Stations.choose(rope,1,'doubleUnder',1)
  plan.stations.clean.levels[2].targets.clean.weight = 35
  const copy = Plans.duplicate(plan,'clean')
  WorkoutLibrary.save('Força', drafts)
  const before = Plans.copyPlans(drafts)
  const {plan: session} = Plans.withSessionLoads(plan, [
    {id: 'row', values: ['8','10','12'], unit: 'kg'},
    {id: 'rope', values: ['','2,5',''], unit: 'kg'},
    {id: 'clean', values: ['10.5','20','  '], unit: 'lbs'}
  ])
  assert.equal(Stations.active(session.stations.row)[2].weight, 12)
  assert.equal(session.stations.rope.levels[1].targets.doubleUnder.weight, 2.5)
  assert.equal(session.stations.rope.levels[1].targets.rope.weight, 3)
  const loads = Stations.active(session.stations.clean)
  assert.deepEqual(Array.from(loads, target => target.weight), [10.5,20,null])
  assert.ok(loads.every(target => target.weightUnit === 'lbs' && target.amount === loads[0].amount))
  assert.equal(Stations.active(session.stations[copy])[2].weight, 35)
  assert.ok(Plans.samePlan(before, drafts))
  assert.ok(Plans.samePlan(before, setup(storage).WorkoutLibrary.list()[0].plans))
})

test('carga inválida no último nível mantém todos os pesos anteriores', () => {
  const { Plans } = setup()
  const plan = Plans.normalizePlans()[1]
  const before = Plans.copyPlans(plan)
  for (const invalid of ['-1','2,3.4','peso','Infinity']) {
    const result = Plans.withSessionLoads(plan, [
      {id: 'row', values: ['2','3'], unit: 'lbs'},
      {id: 'press', values: ['5',invalid], unit: 'kg'}
    ])
    assert.equal(result.id,'press')
    assert.equal(result.index,1)
    assert.ok(result.error)
    assert.ok(Plans.samePlan(before,plan))
  }
})

test('Ladder de peso ajusta a progressão da sessão e mantém o intervalo independente', () => {
  const { Plans, WorkoutFormats } = setup()
  const plan = Plans.normalizePlans()[0]
  plan.format = {type:'ladder',duration:480,metric:'kg',steps:[10,20]}
  plan.stations.row.levels[0].targets.row.weight = 10
  const {plan: session} = Plans.withSessionLoads(plan, [
    {id:'row', values:[null], unit:'kg'},
    {id:'bike', values:['5'], unit:'kg'}
  ],'12,5 - 15 - 20')
  assert.equal(WorkoutFormats.displayedTargets(session,'row',0)[0].weight,'12,5–15–20')
  assert.equal(WorkoutFormats.displayedTargets(session,'bike',0)[0].weight,5)
  assert.equal(WorkoutFormats.displayedTargets(plan,'row',0)[0].weight,'10–20')
  assert.ok(Plans.withSessionLoads(plan, [],'3-0').error)
})

test('pesos por gênero são opcionais por estação e preservam a meta única, a memória e os níveis livres', () => {
  const {Plans,Stations,WorkoutLibrary}=setup()
  const plans=Plans.normalizePlans([null,{levels:['Base','Grupo A','Elite'],order:['clean','row']}])
  const plan=plans[1]
  const clean=plan.stations.clean
  assert.equal(clean.splitWeights,false)
  clean.splitWeights=true
  Stations.setWeights(clean.levels[0].targets.clean,30,22.5)
  Stations.setWeights(clean.levels[1].targets.clean,0,null)
  Stations.setWeights(clean.levels[2].targets.clean,null,35)
  const duplicate=Plans.duplicate(plan,'clean')
  Stations.choose(clean,1,'hangClean')
  Stations.choose(clean,1,'clean')
  assert.equal(Plans.validateDrafts(plans),null)
  assert.equal(Plans.genderPairs(plan),null)
  WorkoutLibrary.save('Duplas',plans)
  for(const copy of [Plans.copyPlans(plans)[1],WorkoutLibrary.list()[0].plans[1]]){
    assert.equal(copy.levels.join('/'),'Base/Grupo A/Elite')
    assert.equal(copy.stations.row.splitWeights,false)
    for(const id of ['clean',duplicate]){
      assert.equal(copy.stations[id].splitWeights,true)
      const targets=Stations.active(copy.stations[id])
      assert.equal(new Set(targets.map(t=>t.amount)).size,1)
      assert.deepEqual(Array.from(targets,t=>[t.weight,Stations.femaleWeight(t)]),[[30,22.5],[0,null],[null,35]])
    }
  }
  Stations.remap(clean,[2,0,0])
  assert.deepEqual(Array.from(Stations.active(clean),Stations.femaleWeight),[35,22.5,22.5])
  clean.levels[2].targets.clean.femaleWeight=-1
  assert.equal(Plans.validateDrafts(plans).conflict,'clean')
})

test('a sessão aceita uma carga feminina isolada, inclusive na Ladder, e rejeita entradas inválidas',()=>{
  const {Plans,Stations,WorkoutFormats}=setup()
  const plan=Plans.normalizePlans()[0]
  plan.stations.row.splitWeights=true
  const row={id:'row',values:[''],femaleValues:['12,5'],unit:'lbs'}
  const adjusted=Plans.withSessionLoads(plan,[row]).plan
  const target=Stations.active(adjusted.stations.row)[0]
  assert.equal(target.weight,null)
  assert.equal(Stations.femaleWeight(target),12.5)
  assert.equal(Stations.hasLoad(Stations.active(plan.stations.row)[0]),false)
  const invalid=Plans.withSessionLoads(plan,[{...row,femaleValues:['-3']}])
  assert.ok(invalid.error && invalid.female)
  adjusted.format={type:'ladder',metric:'lbs',duration:600,steps:[10,20]}
  assert.equal(Plans.validateDrafts([adjusted]),null)
  const [displayed]=WorkoutFormats.displayedTargets(adjusted,'row',0)
  assert.equal(displayed.weight,null)
  assert.equal(Stations.femaleWeight(displayed),'10–20')
})

test('o nível único dispensa nome, inclusive após salvar e reabrir o WOD',()=>{
  const storage=new Map()
  const {Plans,Stations,WorkoutLibrary}=setup(storage)
  const [initialWarm,initialWod]=Plans.emptyPlans()
  assert.equal(initialWarm.levels.length,1)
  assert.equal(Plans.levelName(initialWarm,0),'')
  assert.equal(Plans.levelLabel(initialWarm),'')
  assert.equal(Plans.levelName(initialWod,1),'Avançado')
  const plans=Plans.normalizePlans([
    {levels:['Antigo'],order:['bike']},
    {levels:[''],order:['plankHold'],interval:'row'}
  ])
  assert.equal(Plans.matchLevels(initialWod,{levels:['Avançado']}).join(),'0')
  plans[1].stations.plankHold.levels[0].targets.plankHold.amount=31
  assert.ok(WorkoutLibrary.save('Sem divisões',plans).entry)
  const [warm,wod]=setup(storage).WorkoutLibrary.list()[0].plans
  assert.equal(warm.levels[0],'Antigo')
  for(const plan of [warm,wod]){
    assert.equal(plan.levels.length,1)
    assert.equal(Plans.levelName(plan,0),'')
    assert.equal(Plans.levelLabel(plan),'')
  }
  assert.equal(wod.interval,'row')
  assert.equal(Stations.active(wod.stations.plankHold)[0].amount,31)
  assert.equal(Plans.validateDrafts([warm,wod]),null)
})

test('agrupar pares antigos é explícito, respeita a origem das metas e preserva as duas cargas',()=>{
  const {Plans,Stations}=setup()
  const plan=Plans.normalizePlans([null,{levels:['Masc Base','Fem Base','Fem Forte','Masc Forte'],order:['row']}])[1]
  const station=plan.stations.row
  station.levels.forEach((level,i)=>{level.targets.row={amount:5+i,weight:10+i}})
  const match=Plans.genderPairs(plan)
  assert.equal(match.different,true)
  assert.equal(match.pairs.map(p=>p.name).join('/'),'Base/Forte')
  assert.equal(plan.levels.length,4)
  Stations.remap(station,match.pairs.map(pair=>({...pair,preferFemale:true})))
  assert.equal(station.splitWeights,true)
  assert.deepEqual(Array.from(Stations.active(station),t=>[t.amount,t.weight,Stations.femaleWeight(t)]),
    [[6,10,11],[7,13,12]])
})

test('editar, renomear e excluir afetam somente a versão escolhida', () => {
  const { Plans, WorkoutLibrary } = setup()
  const plans = Plans.normalizePlans()
  const first = WorkoutLibrary.save('A', plans).entry
  const second = WorkoutLibrary.save('B', plans).entry
  assert.ok(WorkoutLibrary.save('   ', plans).error)
  assert.ok(WorkoutLibrary.save(' a ', plans).error)
  assert.ok(WorkoutLibrary.rename(second, 'A').error)
  plans[1].order.reverse()
  const updated = WorkoutLibrary.save('A', plans, first).entry
  const renamed = WorkoutLibrary.rename(updated, 'C').entry
  assert.equal(renamed.id, first.id)
  assert.equal(renamed.plans[1].order[0], 'press')
  assert.ok(WorkoutLibrary.remove(first).error)
  assert.equal(WorkoutLibrary.list().length, 2)
  WorkoutLibrary.remove(renamed)
  assert.equal(WorkoutLibrary.list()[0].id, second.id)
  assert.equal(WorkoutLibrary.list()[0].plans[1].order[0], 'lunge')
})

test('uma falha de gravação mantém a biblioteca anterior e o rascunho', () => {
  const storage = new Map()
  const { Plans, WorkoutLibrary } = setup(storage)
  const draft = Plans.normalizePlans()
  const first = WorkoutLibrary.save('A', draft).entry
  draft[0].order.reverse()
  storage.set = () => { throw Error('quota') }
  assert.throws(() => WorkoutLibrary.save('A', draft, first), /quota/)
  assert.equal(WorkoutLibrary.list()[0].plans[0].order[0], 'lunge')
  assert.equal(draft[0].order[0], 'press')
})

test('cada exercício tem metas válidas nos dois planos iniciais', () => {
  const { Plans, CatalogData, Stations } = setup()
  const plans = Plans.normalizePlans()
  assert.equal(Plans.validateDrafts(plans), null)
  for (const [section,plan] of plans.entries()) {
    for (const id of CatalogData.exerciseIds) {
      const targets=Stations.active(Stations.create(id,section,plan.levels.length))
      assert.equal(targets.length, plan.levels.length)
      assert.ok(targets.every(Plans.validTarget), id)
    }
  }
})

test('os planos antigos preservam estações válidas e pesos sem unidade', () => {
  const { Plans } = setup()
  const row = { amount: 8, unit: 'reps', weight: 4.5 }
  const [warmup, wod] = Plans.normalizePlans([
    {order:['antigo','row'], targets:{row:[row]}}, {order:['antigo'], interval:'run'}
  ])
  assert.equal(warmup.order.join(), 'row')
  assert.equal(warmup.stations.row.weightUnit, 'kg')
  assert.equal(warmup.stations.row.levels[0].targets.row.weight, 4.5)
  assert.equal(wod.order.join(), 'run')
  assert.equal(wod.interval, null)
})

test('Tempo em foco limita cada ajuste ao intervalo do campo selecionado',()=>{
  const {WorkoutFormats:{clampDurationPart,restParts}}=setup()
  assert.equal(clampDurationPart(2-5,'min'),0)
  assert.equal(clampDurationPart(98+5,'min'),99)
  assert.equal(clampDurationPart(50+30,'s'),59)
  assert.equal(clampDurationPart(12.5-15,'s'),0)
  assert.equal(clampDurationPart(12.5+15,'s'),27.5)
  assert.equal(clampDurationPart(59.5,'s'),59)
  const rest=restParts({amount:120,unit:'min'})
  assert.equal(rest.minutes,99)
  assert.equal(rest.seconds,59)
})

test('Rest aparece em Todos e aceita uma duração opcional sem pontuar em categorias',()=>{
  const {Families,Plans,Stations}=setup()
  for(const term of ['Rest','descanso','pausa']){
    assert.equal(Families.search(term)[0].family.id,'rest')
  }
  assert.equal(Families.search('descanso','','cardio').length,0)
  const [plan]=Plans.emptyPlans()
  const rest=Stations.create('rest',0,1)
  Plans.insert(plan,rest)
  assert.equal(Plans.validateDrafts([plan]),null)
  assert.equal(Stations.active(rest)[0].amount,null)
  assert.deepEqual(Stations.counts([rest],0),Stations.counts([],0))
  for(const value of [0,-1,NaN,Infinity,'30',undefined]){
    assert.equal(Stations.setRestDuration(rest,value),false)
  }
  assert.equal(Stations.setRestDuration(rest,12.5),true)
  assert.equal(Stations.active(rest)[0].amount,12.5)
  assert.equal(Stations.setRestDuration(rest,null),true)
  assert.equal(Stations.active(rest)[0].amount,null)
  assert.equal(Plans.validTarget({amount:null,unit:'s',weight:null,weightUnit:'kg'}),false)
})

test('Rest mantém uma duração por ocorrência ao duplicar, copiar, mudar níveis e recarregar',()=>{
  const {Plans,Stations,WorkoutLibrary,WorkoutFormats}=setup()
  const plans=Plans.normalizePlans()
  const wod=plans[1]
  const rest=Stations.create('rest',1,2)
  Plans.insert(wod,rest,1)
  const copy=Plans.duplicate(wod,rest.id)
  Stations.setRestDuration(rest,30.5)
  plans[0]=Plans.pasteSequence(plans[0],Plans.copySequence(wod))
  assert.equal(Stations.active(plans[0].stations[plans[0].order[1]])[0].amount,30.5)
  assert.ok(WorkoutLibrary.save('Com descanso',plans).entry)
  const saved=WorkoutLibrary.list()[0].plans[1]
  assert.ok(Plans.samePlan(saved,wod))
  const adjusted=Plans.withSessionLoads(saved,[{id:rest.id,unit:'kg',values:['2','3']}]).plan
  assert.ok(Plans.samePlan(adjusted,saved))
  for(const station of Object.values(saved.stations)) Stations.remap(station,[0,1,1])
  saved.levels.push('Extra')
  assert.equal(Plans.validateDrafts([saved]),null)
  for(const type of ['emom','tabata','death','ladder']){
    saved.format={type,metric:'reps',steps:[9,6,3]}
    for(const id of [rest.id,copy]){
      const targets=WorkoutFormats.displayedTargets(saved,id,2)
      assert.equal(targets.length,3)
      assert.ok(targets.every(t=>t.unit==='s' && t.amount===(id===copy?null:30.5) && !Stations.hasLoad(t)))
    }
  }
})

test('Rest em minutos pode ser intervalo e volta à posição original sem séries',()=>{
  const {Plans,Stations,WorkoutFormats,WorkoutLibrary}=setup()
  const plans=Plans.normalizePlans()
  const plan=plans[1]
  Plans.clearIntervalExercise(plan)
  const rest=Stations.create('rest',1,2)
  Plans.insert(plan,rest,1)
  assert.equal(Stations.setRestDuration(rest,1.5,'min'),true)
  assert.equal(Stations.setRestDuration(rest,2,'m'),false)
  assert.equal(Stations.setRestDuration(plan.stations.bike,2,'min'),false)
  assert.ok(Stations.active(rest).every(t=>t.unit==='min' && t.amount===1.5))
  Plans.setIntervalExercise(plan,1)
  assert.equal(plan.interval,rest.id)
  assert.equal(WorkoutFormats.timeline(plan).join(),plan.order.flatMap(id=>[rest.id,id]).join())
  assert.ok(WorkoutLibrary.save('Pausa em minutos',plans).entry)
  const saved=WorkoutLibrary.list()[0].plans[1]
  assert.ok(Plans.samePlan(saved,plan))
  assert.equal(Plans.clearIntervalExercise(saved),1)
  assert.equal(saved.order[1],rest.id)
  const duplicate=Plans.duplicate(saved,rest.id)
  assert.ok(Stations.setRestDuration(saved.stations[duplicate],30,'s'))
  assert.equal(saved.stations[rest.id].unit,'min')
  assert.equal(saved.stations[duplicate].unit,'s')
  saved.stations[rest.id].sets=2
  assert.equal(Plans.validateDrafts([saved]).conflict,rest.id)
})

test('a leitura de Rest descarta séries, pesos e durações inválidas',()=>{
  const {Stations,Plans}=setup()
  const plan=Plans.emptyPlans()[1]
  const rest=Stations.create('rest',1,2)
  Plans.insert(plan,rest)
  rest.sets=3
  rest.splitWeights=true
  rest.levels[0].targets.rest={amount:-3,weight:25}
  rest.levels[1].targets.rest.amount=12
  assert.equal(Plans.validateDrafts([plan]).conflict,rest.id)
  const saved=Plans.normalizePlans([null,plan])[1].stations[rest.id]
  assert.ok(Plans.samePlan(saved,Stations.create('rest',1,2,rest.id)))
})

test('o catálogo reúne 18 famílias, incluindo 24 combinações de barra, e mantém os filtros',()=>{
  const { Families,CatalogData }=setup()
  assert.equal(Families.entries.length,58)
  assert.equal(Families.entries.filter(f=>f.variants.length>1).length,18)
  assert.equal(CatalogData.exerciseIds.length,102)
  assert.equal(Families.search('','CrossFit').flatMap(f=>f.matches).length,97)
  assert.equal(Families.search('','HYROX').length,9)
  assert.equal(Families.search('joelhos','CrossFit','upper')[0].family.id,'pushUps')
  assert.equal(Families.search('burpee sem salto','CrossFit','upper').length,0)
  assert.equal(CatalogData.exercises[Families.search('Hang Clean')[0].matches[0]].name,'Hang Clean')
  assert.equal(CatalogData.exercises[Families.byId.get('cleanFamily').variants[0]].name,'Clean')
  for(const name of ['cleanFamily','snatchFamily']){
    const lifts=Families.byId.get(name).variants.map(id=>CatalogData.exercises[id])
    assert.equal(new Set(lifts.map(x=>x.start+x.receive)).size,12)
    assert.equal(new Set(lifts.map(x=>x.name)).size,12)
  }
})

test('a busca em português seleciona a variação certa e combina equipamento, modalidade e categoria',()=>{
  const {Families}=setup()
  const find=(...args)=>Array.from(Families.search(...args)).flatMap(result=>result.matches)
  for(const [id,singular,plural] of [
    ['mountainClimber','escalador','escaladores'],
    ['jumpingSquat','agachamento com salto','agachamentos com salto'],
    ['plankShoulderTap','prancha com toque no ombro','pranchas com toque no ombro'],
    ['walkingLunge','avanco caminhando','avanços caminhando'],
    ['vUp','abdominal canivete','abdominais canivete (V-up)'],
    ['gluteBridge','elevacao de quadril','elevações de quadril'],
    ['fullBurpee','burpee','burpees']
  ]){
    for(const query of [singular,plural]) assert.equal(find(query,'CrossFit')[0],id,query)
  }
  const bodyweight=find('sem equipamento')
  assert.equal(bodyweight.length,32)
  for(const query of ['sem equip','sem equipamentos','peso corporal','calistenia']){
    assert.deepEqual(find(query),bodyweight)
  }
  assert.deepEqual(find('sem equipamento','HYROX'),['run','broadBurpee'])
  assert.deepEqual(find('agachamento sem equipamento','CrossFit','legs'),['airSquat','jumpingSquat','pistol'])
  assert.deepEqual(find('prancha sem equipamento','CrossFit','upper'),['plankShoulderTap','plankUpDown'])
  assert.deepEqual(find('toque no ombro','CrossFit','core'),['plankShoulderTap'])
  assert.deepEqual(find('polichinelo sem salto'),['standingJumpingJack'])
  assert.deepEqual(find('prancha','HYROX','core'),[])
})

test('as categorias contam apenas uma vez por estação e por nível, inclusive nos treinos antigos',()=>{
  const {CatalogData,Plans,Stations}=setup()
  assert.deepEqual(Object.values(CatalogData.categories),['Lower Body','Upper Body','Core','Full Body','Cardio'])
  for(const exercise of Object.values(CatalogData.exercises)){
    assert.equal(new Set(exercise.groups).size,exercise.groups.length,exercise.name)
    for(const group of exercise.groups) assert.ok(Object.hasOwn(CatalogData.categories,group),exercise.name)
  }
  const [plan]=Plans.normalizePlans([{order:['airBike','barMuscle','ringMuscle','cleanJerk']}])
  const selected=Plans.selectedIds(plan).map(id=>plan.stations[id])
  assert.equal(Stations.counts(selected,0).upper,4)
  const station=Stations.create('plankShoulderTap',1,3)
  station.varyByLevel=true
  assert.ok(Stations.choose(station,1,'plankUpDown',1))
  const stations=[station,...['kneesElbow','toesBar','airSquat'].map(id=>Stations.create(id,1,3))]
  for(const i of [0,1,2]) assert.equal(Stations.counts(stations,i).core,3)
})

test('os novos movimentos funcionam como estação e intervalo nas duas seções, sem perder as metas',()=>{
  const {Plans,Stations,WorkoutLibrary,Families,CatalogData}=setup()
  const timed=['plankHold','sidePlank','hollowHold','archHold']
  const reps=['plankShoulderTap','plankUpDown','sitUp','vUp','tuckUp','hollowRock','deadBug',
    'mountainClimber','jumpingSquat','jumpingLunge','gluteBridge','broadJump','pikePushUp',
    'handReleasePushUp','jumpingJack','standingJumpingJack']
  const plans=Plans.emptyPlans()
  for(const [section,plan] of plans.entries()){
    for(const id of [...timed,...reps]){
      const station=Stations.create(id,section,plan.levels.length)
      assert.equal(station.unit,timed.includes(id)?'s':'reps',id)
      assert.ok(CatalogData.exercises[id].noEquipment)
      for(const target of Stations.active(station)){
        assert.ok(Stations.validTarget(target),id)
        assert.equal(target.weight,null)
      }
      for(const variant of Families.byExercise.get(id).variants){
        assert.equal(CatalogData.exercises[variant].unit,station.unit)
      }
      Plans.insert(plan,station)
      Plans.setIntervalExercise(plan,plan.order.length-1)
      assert.equal(plan.interval,station.id)
      Plans.clearIntervalExercise(plan)
    }
    Plans.setIntervalExercise(plan,0)
  }
  assert.ok(WorkoutLibrary.save('Sem equipamento',plans).entry)
  assert.ok(Plans.samePlan(WorkoutLibrary.list()[0].plans,plans))
})

test('repetir e duplicar cria estações independentes e o intervalo conta uma vez por nível',()=>{
  const {Plans,Stations}=setup()
  const plan=Plans.normalizePlans()[1]
  const station=Stations.create('burpee',1,2)
  station.varyByLevel=true
  Stations.choose(station,1,'fullBurpee',1)
  Plans.insert(plan,station)
  const copy=Plans.duplicate(plan,station.id)
  plan.stations[copy].levels[1].targets.fullBurpee.amount=35
  assert.equal(Stations.active(station)[1].amount,8)
  Plans.setIntervalExercise(plan,plan.order.indexOf(copy))
  const selected=Plans.selectedIds(plan).map(id=>plan.stations[id])
  assert.equal(Stations.counts(selected,1).upper-Stations.counts(selected,0).upper,2)
  assert.equal(plan.interval,copy)
  assert.ok(plan.order.includes(station.id))
})

test('colar no WOD mantém séries, intervalo e cargas em cópias independentes por nível',()=>{
  const {Plans,Stations,WorkoutLibrary}=setup()
  const [warm,wod]=Plans.emptyPlans()
  assert.equal(Plans.copySequence(warm),null)
  const bike=Stations.create('bike',0,1)
  bike.sets=3
  bike.splitWeights=true
  bike.weightUnit='lbs'
  Stations.setWeights(bike.levels[0].targets.bike,7.5,5)
  Plans.insert(warm,bike)
  Plans.duplicate(warm,bike.id)
  Plans.insert(warm,Stations.create('sidePlank',0,1))
  Plans.setIntervalExercise(warm,2)
  const snapshot=Plans.copySequence(warm)
  bike.levels[0].targets.bike.amount=99
  const pasted=Plans.pasteSequence(wod,snapshot)
  assert.equal(pasted.format.type,'amrap')
  assert.equal(pasted.format.duration,1200)
  assert.equal(pasted.levels.join(),'Iniciante,Avançado')
  assert.equal(pasted.returnIndex,2)
  assert.equal(pasted.stations[pasted.interval].levels[1].exerciseId,'sidePlank')
  const [first,second]=pasted.order.map(id=>pasted.stations[id])
  assert.notEqual(first.id,bike.id)
  assert.notEqual(first.id,second.id)
  assert.equal(first.sets,3)
  for(const t of Stations.active(first)){
    assert.equal(t.unit,'s')
    assert.equal(t.amount,20)
    assert.equal(t.weightUnit,'lbs')
    assert.equal(t.weight,7.5)
    assert.equal(t.femaleWeight,5)
  }
  first.levels[0].targets.bike.amount=14
  assert.equal(Stations.active(first)[1].amount,20)
  assert.equal(Stations.active(second)[0].amount,20)
  assert.equal(Stations.active(bike)[0].amount,99)
  assert.equal(Stations.active(snapshot.stations[bike.id])[0].amount,20)
  assert.ok(WorkoutLibrary.save('Cópia',[warm,pasted]).entry)
  assert.ok(Plans.samePlan(WorkoutLibrary.list()[0].plans[1],pasted))
})

test('colar no Warmup usa o nível escolhido, preserva variações e substitui o intervalo antigo',()=>{
  const {Plans,Stations}=setup()
  const [warm,wod]=Plans.normalizePlans()
  const station=Stations.create('plankShoulderTap',1,2)
  station.varyByLevel=true
  station.levels[1].targets.plankShoulderTap.amount=37
  Stations.choose(station,1,'plankUpDown',1)
  Plans.insert(wod,station)
  Plans.clearIntervalExercise(wod)
  const snapshot=Plans.copySequence(wod)
  const pasted=Plans.pasteSequence(warm,snapshot,[1])
  assert.equal(pasted.interval,null)
  assert.equal(pasted.returnIndex,undefined)
  assert.equal(Object.keys(pasted.stations).length,wod.order.length)
  assert.equal(pasted.format.type,'rft')
  assert.equal(pasted.format.duration,480)
  const copy=pasted.stations[pasted.order.at(-1)]
  assert.equal(copy.varyByLevel,false)
  assert.equal(copy.levels[0].exerciseId,'plankUpDown')
  assert.ok(Stations.choose(copy,0,'plankShoulderTap'))
  assert.equal(Stations.active(copy)[0].amount,37)
  assert.equal(Plans.validateDrafts([pasted,wod]),null)
  assert.equal(warm.interval,'bike')
  assert.equal(station.levels[1].exerciseId,'plankUpDown')
  warm.levels=['Avançado','Iniciante','Extra']
  const triple=Plans.pasteSequence(warm,snapshot)
  assert.equal(triple.stations[triple.order.at(-1)].levels.map(l=>l.exerciseId).join(),
    'plankUpDown,plankShoulderTap,plankUpDown')
})

test('a inserção respeita a posição escolhida e mantém o intervalo e as metas', () => {
  const { Plans, Stations } = setup()
  const [plan] = Plans.normalizePlans()
  const station=Stations.create('run',0,1,'run')
  station.levels[0].targets.run.weight=7.5
  assert.equal(Plans.insert(plan,station,2),true)
  assert.equal(plan.order.join(),'lunge,row,run,burpee,press')
  assert.equal(Plans.moveExercise(plan,'run',0),true)
  assert.equal(plan.order.join(),'run,lunge,row,burpee,press')
  assert.equal(Plans.moveExercise(plan,'run',4),true)
  assert.equal(plan.order.join(),'lunge,row,burpee,press,run')
  assert.equal(Plans.moveExercise(plan,'bike',0),false)
  assert.equal(Plans.moveExercise(plan,'row',5),false)
  assert.equal(Plans.moveExercise(plan,'row',1),false)
  assert.equal(plan.interval,'bike')
  Plans.removeExercise(plan,'run')
  assert.equal(Plans.insert(plan,station,-1),false)
  assert.equal(Plans.insert(plan,station,5),false)
  assert.equal(Plans.insert(plan,station,0),true)
  assert.equal(plan.order.join(),'run,lunge,row,burpee,press')
  assert.equal(plan.stations.run.levels[0].targets.run.weight,7.5)
})

test('a posição de retorno do intervalo acompanha as inserções anteriores', () => {
  const { Plans, Stations } = setup()
  const [plan] = Plans.normalizePlans()
  Plans.clearIntervalExercise(plan)
  Plans.setIntervalExercise(plan,2)
  Plans.insert(plan,Stations.create('run',0,1,'run'),1)
  Plans.clearIntervalExercise(plan)
  assert.equal(plan.order.join(),'bike,run,lunge,row,burpee,press')
})

test('devolver e recolocar um exercício mantém as metas e a ordem dos demais', () => {
  const { Plans } = setup()
  const drafts = Plans.normalizePlans()
  const plan = drafts[1]
  plan.stations.row.levels[1].targets.row.weight = 12.5
  const removed=Plans.removeExercise(plan,'row')
  Plans.removeExercise(plan,'row')
  assert.equal(plan.order.join(), 'lunge,burpee,press')
  Plans.restore(plan,{...removed,index:plan.order.length})
  assert.equal(plan.order.join(), 'lunge,burpee,press,row')
  assert.equal(plan.stations.row.levels[1].targets.row.weight, 12.5)
  Plans.removeExercise(plan,'bike')
  assert.equal(plan.interval, null)
  assert.ok(!plan.stations.bike)
  Plans.setIntervalExercise(plan,2)
  Plans.removeExercise(plan,'lunge')
  Plans.clearIntervalExercise(plan)
  assert.equal(plan.order.join(), 'burpee,press,row')
  for(const id of [...plan.order]) Plans.removeExercise(plan,id)
  assert.equal(Plans.validateDrafts(drafts).section, 1)
})

test('as séries usam etapas consecutivas com um único intervalo por bloco',()=>{
  const {Plans,WorkoutFormats,WorkoutLibrary}=setup()
  const plans=Plans.normalizePlans()
  const plan=plans[1]
  const previous=Plans.execution(plan)
  plan.stations.row.sets=2
  assert.ok(!Plans.samePlan(previous,Plans.execution(plan)))
  assert.equal(WorkoutFormats.timeline(plan).join(),'bike,lunge,bike,row,row,bike,burpee,bike,press')
  Plans.setIntervalExercise(plan,1)
  assert.equal(Plans.setsFor(plan,'row'),1)
  assert.equal(WorkoutFormats.timeline(plan).join(),'row,lunge,row,bike,row,burpee,row,press')
  WorkoutLibrary.save('Séries',plans)
  const restored=WorkoutLibrary.list()[0].plans[1]
  Plans.clearIntervalExercise(restored)
  assert.equal(Plans.setsFor(restored,'row'),2)
  const copy=Plans.duplicate(restored,'row')
  assert.equal(restored.stations[copy].sets,2)
  restored.stations[copy].sets=3
  assert.equal(WorkoutFormats.timeline(restored).join(),'lunge,bike,row,row,'+[copy,copy,copy,'burpee','press'].join())
})

test('planos antigos e contagens inválidas voltam a uma série sem perder metas',()=>{
  const {Plans}=setup()
  const plans=Plans.normalizePlans()
  const station=plans[0].stations.row
  station.levels[0].targets.row.amount=17
  for(const value of [0,-1,2.5,1000,undefined]){
    station.sets=value
    assert.equal(Plans.validateDrafts(plans).section,0)
    const saved=Plans.normalizePlans(plans)[0].stations.row
    assert.equal(saved.sets,1)
    assert.equal(saved.levels[0].targets.row.amount,17)
  }
})

test('o intervalo conta uma vez na seleção e se repete na execução', () => {
  const { Plans, WorkoutFormats } = setup()
  const [plan] = Plans.normalizePlans()
  Plans.setIntervalExercise(plan, 0)
  assert.equal(plan.interval, 'lunge')
  assert.equal(Plans.selectedIds(plan).length, 5)
  assert.equal(WorkoutFormats.timeline(plan).join(), 'lunge,bike,lunge,row,lunge,burpee,lunge,press')
  Plans.clearIntervalExercise(plan)
  assert.equal(plan.order.join(), 'bike,lunge,row,burpee,press')
  assert.equal(plan.interval, null)
})

test('as alterações ficam no rascunho e unidades incompatíveis impedem a aplicação', () => {
  const { Plans } = setup()
  const plans = Plans.normalizePlans()
  const drafts = Plans.copyPlans(plans)
  drafts[1].stations.bike.review=[{unit:'m',weightUnit:'kg'},{unit:'cal',weightUnit:'kg'}]
  assert.equal(Plans.validateDrafts(drafts).conflict, 'bike')
  assert.equal(plans[1].stations.bike.unit, 'cal')
  assert.equal(Plans.validateDrafts(plans), null)
})

test('RFT exibe o total prescrito e um único limite para todas as voltas',()=>{
  const {WorkoutFormats:f}=setup()
  assert.equal(f.formatTitle(f.defaultFormat(0)),'RFT · 2 voltas')
  for(const [rounds,text] of [[1,'1 volta'],[7,'7 voltas'],[999,'999 voltas']]){
    const format={type:'rft',duration:2100,rounds}
    assert.equal(f.formatTitle(format),'RFT · '+text)
    assert.equal(f.formatTitle(format,true),'RFT · '+text)
    assert.equal(f.formatSummary(format),text+' · 35:00')
  }
})

test('os oito formatos identificam o objetivo na execução e a duração no Planner',()=>{
  const {WorkoutFormats:f}=setup()
  const cases=[
    [{type:'amrap'},/Máximo de voltas/],
    [{type:'time'},/1 volta/],
    [{type:'emom'},/1 etapa por minuto/],
    [{type:'tabata'},/8 × 20 s \/ 10 s/],
    [{type:'chipper'},/1 passagem em ordem/],
    [{type:'rft',rounds:4},/4 voltas/],
    [{type:'ladder',metric:'reps',steps:[21,15,9]},/3 voltas/],
    [{type:'death'},/\+1 por minuto/]
  ]
  assert.equal(cases.length,Object.keys(f.formats).length)
  for(const [params,rule] of cases){
    const format={...params,duration:240}
    assert.match(f.formatTitle(format),rule)
    assert.ok(f.readyInstruction(format))
    assert.match(f.formatSummary(format),/04:00$/)
  }
  assert.equal(f.formatSummary({type:'ladder',metric:'kg',steps:[2.5,5],duration:735}),'2,5–5 kg · 12:15')
})

test('o destaque acompanha o intervalo e o próximo exercício e termina no último descanso',()=>{
  const {Plans,WorkoutFormats:f}=setup()
  const [plan]=Plans.normalizePlans()
  plan.format={type:'tabata',duration:240}
  const current={plan,phase:'work',duration:240,remaining:240000}
  function station(remaining){
    current.remaining=remaining*1000
    return f.highlightedStation({...current,...f.stageInfo(current)})
  }
  assert.equal(station(240),'bike')
  assert.equal(station(220),'lunge')
  assert.equal(station(210),'lunge')
  assert.equal(station(11),'press')
  assert.equal(station(10),null)
  plan.format.type='emom'
  assert.equal(station(180),'lunge')
  assert.equal(station(1),'row')
  current.phase='done'
  assert.equal(station(0),null)
})

test('Ladder e Death By preservam o intervalo e as metas salvas', () => {
  const { Plans, WorkoutFormats } = setup()
  const [, plan] = Plans.normalizePlans()
  const targets = JSON.stringify(plan.stations)
  plan.format = { type: 'ladder', duration: 600, metric: 'reps', steps: [21, 15, 9] }
  assert.equal(WorkoutFormats.displayedTargets(plan, 'row', 0)[0].amount, '21–15–9')
  plan.format = { type: 'death', duration: 600 }
  assert.equal(WorkoutFormats.displayedTargets(plan, 'row', 5)[0].amount, 6)
  assert.equal(WorkoutFormats.displayedTargets(plan, 'bike', 5)[0].amount, 4)
  assert.equal(JSON.stringify(plan.stations), targets)
})

test('o relógio alterna esforço e descanso no Tabata e avança no minuto do EMOM', () => {
  const { WorkoutFormats } = setup()
  const stage = (type, elapsed) => WorkoutFormats.stageInfo({
    plan: { format: { type } }, phase: 'work', duration: 240, remaining: (240 - elapsed) * 1000
  })
  assert.equal(stage('tabata', 19).seconds, 1)
  assert.equal(stage('tabata', 20).rest, true)
  assert.equal(stage('tabata', 30).step, 1)
  assert.equal(stage('emom', 59).seconds, 1)
  assert.equal(stage('emom', 60).step, 1)
})

test('a migração é estável e mantém as ocorrências antigas de cada família separadas',()=>{
  const {Plans,Stations,WorkoutLibrary}=setup()
  const old=[{order:['clean','hangClean','snatch','powerSnatch'],interval:'burpee'},
    {order:['rope','doubleUnder','row'],interval:null,targets:{
      rope:[{unit:'reps',amount:65,weight:null},{unit:'s',amount:42,weight:5}]
    }}]
  const plans=Plans.normalizePlans(old)
  const [warm,wod]=plans
  assert.ok(Plans.samePlan(plans,Plans.normalizePlans(old)))
  assert.equal(warm.order.map(id=>Stations.heading(warm.stations[id]).name).join('|'),
    'Power Clean|Hang Power Clean|Dumbbell Snatch|Power Snatch')
  assert.equal(Stations.heading(warm.stations.burpee).name,'No-Jump Burpee')
  assert.equal(Plans.validateDrafts(plans).conflict,'rope')
  assert.ok(WorkoutLibrary.save('Revisar',plans).error)
  assert.equal(Stations.active(wod.stations.rope)[1].amount,42)
  assert.ok(Plans.samePlan(plans,Plans.normalizePlans(plans)))
})

test('memória inativa persiste no plano e na biblioteca sem alterar a execução',()=>{
  const storage=new Map()
  const {Plans,Stations,WorkoutLibrary}=setup(storage)
  const draft=Plans.normalizePlans()
  const wod=draft[1]
  const station=Stations.create('rope',1,2)
  Plans.insert(wod,station)
  station.varyByLevel=true
  const before=Plans.copyPlans(wod)
  Stations.choose(station,1,'doubleUnder',1)
  station.levels[1].targets.doubleUnder={amount:25,weight:1.5}
  Stations.choose(station,1,'rope',1)
  assert.ok(!Plans.samePlan(before,wod))
  assert.ok(Plans.samePlan(Plans.execution(before),Plans.execution(wod)))
  assert.equal(Stations.choose(station,1,'pushUp',1),false)
  const duplicate=Plans.duplicate(wod,station.id)
  const removed=Plans.removeExercise(wod,duplicate)
  assert.equal(removed.station.id,duplicate)
  WorkoutLibrary.save('Corda',draft)
  const reload=setup(storage)
  for(const plans of [Plans.copyPlans(draft),reload.WorkoutLibrary.list()[0].plans]){
    assert.ok(Plans.samePlan(plans,draft))
    const saved=plans[1].stations[station.id]
    assert.equal(plans[1].stations[duplicate],undefined)
    Stations.choose(saved,1,'doubleUnder',1)
    assert.equal(Stations.active(saved)[1].amount,25)
    assert.equal(Stations.active(saved)[1].weight,1.5)
    assert.equal(Stations.active(saved)[0].amount,30)
  }
})

test('duplicar, alterar níveis e restaurar não sobrescreve edições em outras estações',()=>{
  const {Plans,Stations}=setup()
  const plan=Plans.normalizePlans()[1]
  const id=Plans.duplicate(plan,'lunge')
  const copy=plan.stations[id]
  Stations.remap(copy,[0,1,1])
  copy.levels[2].targets.lunge.amount=35
  assert.equal(copy.levels[1].targets.lunge.amount,12)
  Stations.remap(copy,[0,2])
  const removed=Plans.removeExercise(plan,id)
  plan.stations.lunge.levels[1].targets.lunge.amount=50
  Plans.restore(plan,removed)
  assert.equal(plan.order[1],id)
  assert.equal(Stations.active(plan.stations[id])[1].amount,35)
  assert.equal(Stations.active(plan.stations.lunge)[1].amount,50)
  Plans.setIntervalExercise(plan,1)
  const interval=Plans.removeExercise(plan,id)
  Plans.restore(plan,interval)
  assert.equal(plan.interval,id)
  assert.equal(Stations.active(plan.stations[plan.interval])[1].amount,35)
})

test('as progressões usam apenas as metas ativas e distinguem um intervalo repetido',()=>{
  const {Plans,Stations,WorkoutFormats}=setup()
  const plans=Plans.normalizePlans()
  const plan=plans[1]
  const id=Plans.duplicate(plan,'row')
  Plans.setIntervalExercise(plan,plan.order.indexOf(id))
  plan.format={type:'ladder',duration:480,metric:'kg',steps:[10,20]}
  plan.stations[id].levels[0].targets.row.weight=15
  const station=plan.stations.lunge
  Stations.choose(station,1,'walkingLunge')
  station.levels[0].targets.walkingLunge.weight=7.5
  Stations.choose(station,1,'lunge')
  assert.match(Plans.validateDrafts(plans).message,/Ladder/)
  Stations.choose(station,1,'walkingLunge')
  assert.equal(Plans.validateDrafts(plans),null)
  assert.equal(WorkoutFormats.displayedTargets(plan,'lunge',0)[0].weight,'10–20')
  assert.equal(WorkoutFormats.displayedTargets(plan,id,0)[0].weight,15)
  plan.format={type:'death',duration:240}
  assert.equal(WorkoutFormats.displayedTargets(plan,'row',3)[0].amount,4)
  assert.equal(WorkoutFormats.displayedTargets(plan,id,3)[0].amount,8)
  assert.equal(Stations.active(station)[0].weight,7.5)
})

test('uma variação inválida afeta apenas sua estação e preserva a outra seção',()=>{
  const {Plans,Stations}=setup()
  const drafts=Plans.normalizePlans()
  const [warm,wod]=drafts
  warm.stations.lunge.levels[0].exerciseId='retirado'
  wod.stations.row.levels[0].targets.row.amount=-1
  const [a,b]=Plans.normalizePlans(drafts)
  assert.equal(a.order.join(),'row,burpee,press')
  assert.equal(Stations.active(b.stations.row)[0].amount,8)
  assert.equal(b.order.join(),'lunge,row,burpee,press')
})

test('Clean e Snatch com barra compartilham movimento e meta, com pesos por nível',()=>{
  const {Plans,Stations,Families}=setup()
  for(const familyId of ['cleanFamily','snatchFamily']){
    const {variants}=Families.byId.get(familyId)
    const plans=Plans.normalizePlans([null,{order:[variants[0]],levels:['A','B','C']}])
    const plan=plans[1]
    const lift=plan.stations[variants[0]]
    assert.equal(Stations.choose(lift,1,variants[1],1),false)
    for(const id of variants){
      assert.ok(Stations.choose(lift,1,id))
      assert.ok(lift.levels.every(l=>l.exerciseId===id))
      assert.equal(new Set(Stations.active(lift).map(t=>t.amount)).size,1)
      lift.levels[0].targets[id].weight=12.5
      lift.levels[2].targets[id].weight=25
      assert.equal(Plans.validateDrafts(plans),null)
    }
    Stations.choose(lift,1,variants[0])
    assert.equal(Stations.active(lift).map(t=>t.weight).join(','),'12.5,,25')
    lift.levels[2].targets[variants[0]].amount=99
    assert.equal(Plans.validateDrafts(plans).conflict,lift.id)
  }
  assert.ok(!Stations.isLift(Stations.create('snatch',1,2)))
  assert.ok(!Stations.isLift(Stations.create('cleanJerk',1,2)))
})

test('metas e movimentos antigos divergentes ficam disponíveis para revisão sem misturar cargas',()=>{
  const {Plans,Stations}=setup()
  const targets={clean:[{unit:'reps',amount:5,weight:10},{unit:'reps',amount:8,weight:22.5}]}
  const drafts=Plans.normalizePlans([null,{order:['clean'],targets}])
  const lift=drafts[1].stations.clean
  assert.equal(lift.liftReview[1].amount,8)
  assert.equal(Stations.active(lift)[1].amount,5)
  assert.equal(Stations.active(lift)[1].weight,22.5)
  assert.equal(Plans.validateDrafts(drafts).conflict,'clean')
  assert.ok(Plans.samePlan(drafts,Plans.normalizePlans(drafts)))
  delete lift.liftReview
  lift.varyByLevel=true
  lift.levels[1]={exerciseId:'hangClean',targets:{hangClean:{amount:9,weight:42}}}
  const restored=Plans.normalizePlans(drafts)[1].stations.clean
  assert.equal(restored.varyByLevel,false)
  assert.equal(restored.liftReview[1].exerciseId,'hangClean')
  assert.equal(Stations.active(restored)[1].weight,null)
  Stations.choose(restored,1,'hangClean')
  assert.equal(Stations.active(restored)[1].weight,42)
  assert.equal(Stations.active(restored)[0].amount,9)
})
