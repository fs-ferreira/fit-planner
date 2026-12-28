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
  for (const file of ['data/exercises.js', 'model/formats.js', 'model/plans.js', 'model/library.js']) {
    const source = readFileSync(join(__dirname, '..', 'js', file), 'utf8')
    vm.runInContext(source, context, { filename: file })
  }
  return vm.runInContext('({ Plans, WorkoutFormats, CatalogData, WorkoutLibrary })', context)
}

test('treinos com nome sobrevivem à recarga e são independentes das seções aplicadas', () => {
  const storage = new Map()
  const { Plans, WorkoutLibrary } = setup(storage)
  const draft = Plans.loadPlans()
  Plans.savePlans(draft)
  const first = WorkoutLibrary.save('  Força  A  ', draft).entry
  draft[0].targets.bike[0].amount = 55
  draft[1].targets.row[1].weight = 12.5
  draft[1].format = {type: 'tabata', duration: 240}
  const second = WorkoutLibrary.save('Força B', draft).entry
  assert.notEqual(first.id, second.id)
  assert.equal(first.name, 'Força A')
  assert.equal(Plans.loadPlans()[0].targets.bike[0].amount, 20)
  const [b, a] = setup(storage).WorkoutLibrary.list()
  assert.equal(b.plans[0].targets.bike[0].amount, 55)
  assert.equal(b.plans[1].targets.row[1].weight, 12.5)
  assert.equal(b.plans[1].format.type, 'tabata')
  assert.equal(a.plans[1].format.type, 'amrap')
})

test('editar, renomear e excluir afetam somente a versão escolhida', () => {
  const { Plans, WorkoutLibrary } = setup()
  const plans = Plans.loadPlans()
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
  const draft = Plans.loadPlans()
  const first = WorkoutLibrary.save('A', draft).entry
  draft[0].order.reverse()
  storage.set = () => { throw Error('quota') }
  assert.throws(() => WorkoutLibrary.save('A', draft, first), /quota/)
  assert.equal(WorkoutLibrary.list()[0].plans[0].order[0], 'lunge')
  assert.equal(draft[0].order[0], 'press')
})

test('cada exercício tem metas válidas nos dois planos iniciais', () => {
  const { Plans, CatalogData } = setup()
  const plans = Plans.loadPlans()
  assert.equal(Plans.validateDrafts(plans), null)
  for (const plan of plans) {
    for (const id of CatalogData.exerciseIds) {
      assert.equal(plan.targets[id].length, plan.levels.length)
      assert.ok(plan.targets[id].every(Plans.validTarget), id)
    }
  }
})

test('os planos antigos preservam estações válidas e pesos sem unidade', () => {
  const { Plans } = setup()
  const row = { amount: 8, unit: 'reps', weight: 4.5 }
  Plans.savePlans([{ order: ['antigo', 'row'], targets: { row: [row] } },
                   { order: ['antigo'], interval: 'run' }])
  const [warmup, wod] = Plans.loadPlans()
  assert.equal(warmup.order.join(), 'row')
  assert.equal(warmup.targets.row[0].weightUnit, 'kg')
  assert.equal(warmup.targets.row[0].weight, 4.5)
  assert.equal(wod.order.join(), 'run')
  assert.equal(wod.interval, null)
})

test('o catálogo só oferece exercícios fora da sequência e do intervalo de cada seção', () => {
  const { Plans, CatalogData } = setup()
  const [warmup,wod] = Plans.loadPlans()
  const available = Plans.availableIds(warmup)
  assert.equal(available.length, CatalogData.exerciseIds.length - 5)
  assert.ok(!available.includes('bike') && !available.includes('row'))
  const initial = warmup.order.join()
  assert.equal(Plans.addExercise(warmup,'bike'), false)
  assert.equal(Plans.addExercise(warmup,'row'), false)
  assert.equal(Plans.addExercise(warmup,'run'), true)
  assert.equal(Plans.addExercise(warmup,'run'), false)
  assert.equal(warmup.order.join(), initial + ',run')
  assert.ok(!Plans.availableIds(warmup).includes('run'))
  assert.deepEqual(Plans.availableIds(wod), available)
  for(const id of Plans.availableIds(warmup)) Plans.addExercise(warmup,id)
  assert.equal(Plans.availableIds(warmup).length, 0)
  assert.equal(Plans.selectedIds(warmup).length, CatalogData.exerciseIds.length)
})

test('a inserção respeita a posição escolhida e mantém o intervalo e as metas', () => {
  const { Plans } = setup()
  const [plan] = Plans.loadPlans()
  plan.targets.run[0].weight = 7.5
  assert.equal(Plans.addExercise(plan,'run',2),true)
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
  assert.equal(Plans.addExercise(plan,'run',-1),false)
  assert.equal(Plans.addExercise(plan,'run',5),false)
  assert.equal(Plans.addExercise(plan,'run',0),true)
  assert.equal(plan.order.join(),'run,lunge,row,burpee,press')
  assert.equal(plan.targets.run[0].weight,7.5)
})

test('a posição de retorno do intervalo acompanha as inserções anteriores', () => {
  const { Plans } = setup()
  const [plan] = Plans.loadPlans()
  Plans.clearIntervalExercise(plan)
  Plans.setIntervalExercise(plan,2)
  Plans.addExercise(plan,'run',1)
  Plans.clearIntervalExercise(plan)
  assert.equal(plan.order.join(),'bike,run,lunge,row,burpee,press')
})

test('devolver e recolocar um exercício mantém as metas e a ordem dos demais', () => {
  const { Plans } = setup()
  const drafts = Plans.loadPlans()
  const plan = drafts[1]
  plan.targets.row[1].weight = 12.5
  Plans.removeExercise(plan,'row')
  Plans.removeExercise(plan,'row')
  assert.equal(plan.order.join(), 'lunge,burpee,press')
  assert.ok(Plans.availableIds(plan).includes('row'))
  Plans.addExercise(plan,'row')
  assert.equal(plan.order.join(), 'lunge,burpee,press,row')
  assert.equal(plan.targets.row[1].weight, 12.5)
  Plans.removeExercise(plan,'bike')
  assert.equal(plan.interval, null)
  assert.ok(Plans.availableIds(plan).includes('bike'))
  Plans.setIntervalExercise(plan,2)
  Plans.removeExercise(plan,'lunge')
  Plans.clearIntervalExercise(plan)
  assert.equal(plan.order.join(), 'burpee,press,row')
  for(const id of [...plan.order]) Plans.removeExercise(plan,id)
  assert.equal(Plans.validateDrafts(drafts).section, 1)
})

test('o intervalo conta uma vez na seleção e se repete na execução', () => {
  const { Plans, WorkoutFormats } = setup()
  const [plan] = Plans.loadPlans()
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
  const plans = Plans.loadPlans()
  const drafts = Plans.copyPlans(plans)
  drafts[1].targets.bike[0].unit = 'm'
  assert.equal(Plans.validateDrafts(drafts).conflict, 'bike')
  assert.equal(plans[1].targets.bike[0].unit, 'cal')
  assert.equal(Plans.validateDrafts(plans), null)
})

test('Ladder e Death By preservam o intervalo e as metas salvas', () => {
  const { Plans, WorkoutFormats } = setup()
  const [, plan] = Plans.loadPlans()
  const targets = JSON.stringify(plan.targets)
  plan.format = { type: 'ladder', duration: 600, metric: 'reps', steps: [21, 15, 9] }
  assert.equal(WorkoutFormats.displayedTargets(plan, 'row', 0)[0].amount, '21–15–9')
  plan.format = { type: 'death', duration: 600 }
  assert.equal(WorkoutFormats.displayedTargets(plan, 'row', 5)[0].amount, 6)
  assert.equal(WorkoutFormats.displayedTargets(plan, 'bike', 5)[0].amount, 4)
  assert.equal(JSON.stringify(plan.targets), targets)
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
