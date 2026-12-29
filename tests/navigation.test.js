const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const vm = require('node:vm')

function startNavigation(home = false) {
  const elements = {
    '#home': { hidden: false },
    '#home-tab': {},
    'header nav': { hidden: true },
    '#planner': { hidden: true },
    '#display': { hidden: true },
    '#empty-session': { hidden: true },
    '#empty-warmup': {},
    '#empty-wod': {},
    '#choose-workout': {},
    '#create-workout': {},
    '#planner-tab': { setAttribute() {}, focus() {} },
    '#warmup-tab': { focus() {} },
    '#wod-tab': { focus() {} }
  }
  const events = []
  const workout = {
    index: 0,
    applyPlans(next) { events.push('usar ' + next.name) },
    open(i) { this.index = i; events.push('abrir ' + i) },
    pause() { events.push('pausar ' + this.index) }
  }
  let guide
  let entry
  let session
  let keydown
  const source = readFileSync(join(__dirname, '..', 'js', 'app.js'), 'utf8')
  vm.runInNewContext(source, {
    UI: { $: selector => elements[selector], initIcons() {}, markSelected() {} },
    Plans: { emptyPlans: () => [{order:[]},{order:[]}], copyPlans: structuredClone },
    createToolbar: () => ({}),
    window: { scrollTo() {} },
    document: { addEventListener(type,listener) { if(type==='keydown') keydown=listener } },
    initHome(callbacks) { entry = callbacks; return () => {} },
    initGuide(callbacks) {
      guide = callbacks
      return { firstVisit() { events.push('verificar guia') } }
    },
    createWorkout: () => workout,
    createPlanner(options) {
      session = options.session
      return {
        chooseWorkout: () => events.push('escolher treino'),
        open: i => events.push('editar ' + i),
        leave: () => events.push('sair do Planner')
      }
    }
  })

  if (!home) entry.openPlanner()
  events.length = 0
  return { elements, events, guide, entry, session, keydown }
}

test('Alt e setas alternam só entre Warmup e WOD e preservam os atalhos do Planner',()=>{
  const {elements,events,keydown}=startNavigation()
  const press=key=>{
    let handled=false
    keydown({key,altKey:true,preventDefault(){handled=true}})
    return handled
  }
  assert.equal(press('ArrowRight'),false)
  elements['#warmup-tab'].onclick()
  events.length=0
  for(const key of ['ArrowLeft','ArrowRight','ArrowRight','ArrowLeft']) assert.equal(press(key),true)
  assert.deepEqual(events,['pausar 0','abrir 1','pausar 1','abrir 0'])
  elements['#home-tab'].onclick()
  assert.equal(press('ArrowLeft'),false)
})

test('abrir um treino salvo ou alterar o rascunho atualiza a sessão sem sair do Planner', () => {
  const { elements, events, session } = startNavigation()
  session.sync([], 'Força', true)
  session.sync([], 'Força', false)
  assert.deepEqual(events, ['usar Força','usar Força'])
  assert.equal(elements['#planner'].hidden, false)
  assert.equal(elements['#display'].hidden, true)
})

test('voltar à sessão retoma a última seção sem aplicar de novo', () => {
  const { elements, events, session } = startNavigation()
  session.sync([{order:[]},{order:['row']}], 'Força', true)
  elements['#wod-tab'].onclick()
  elements['#planner-tab'].onclick()
  events.length = 0
  session.resume()
  assert.deepEqual(events, ['sair do Planner','abrir 1'])
  assert.equal(elements['#display'].hidden, false)
})

test('abrir uma seção vazia oferece a biblioteca e o Planner sem mostrar o relógio', () => {
  const { elements, events, entry } = startNavigation(true)
  assert.equal(elements['#home'].hidden, false)
  assert.equal(elements['#planner'].hidden, true)
  assert.equal(elements['#display'].hidden, true)
  entry.openTimer(0)
  assert.equal(elements['#home'].hidden, true)
  assert.equal(elements['#display'].hidden, true)
  assert.equal(elements['#empty-session'].hidden, false)
  assert.equal(elements['#empty-warmup'].hidden, false)
  assert.equal(elements['#empty-wod'].hidden, true)
  elements['#choose-workout'].onclick()
  assert.equal(events.pop(), 'escolher treino')
  elements['#home-tab'].onclick()
  assert.equal(elements['#empty-session'].hidden, true)
  assert.equal(elements['#display'].hidden, true)
  assert.deepEqual(events, ['sair do Planner', 'abrir 0', 'pausar 0'])
  entry.openPlanner()
  assert.equal(elements['#planner'].hidden, false)
  assert.equal(events.at(-1), 'verificar guia')
})

test('escolher um treino pelo WOD abre o próprio WOD e criar preserva a seção', () => {
  const {elements, entry, session, events} = startNavigation(true)
  entry.openTimer(1)
  assert.equal(elements['#empty-wod'].hidden,false)
  elements['#create-workout'].onclick()
  assert.ok(events.includes('editar 1'))
  elements['#wod-tab'].onclick()
  session.sync([{order:['bike']},{order:['row']}], 'Força', true)
  session.resume()
  assert.equal(elements['#empty-session'].hidden,true)
  assert.equal(elements['#display'].hidden,false)
  assert.equal(events.at(-1),'abrir 1')
})

test('voltar ao início e rever o guia preserva a edição do Planner', () => {
  const { elements, events, guide, entry } = startNavigation()
  elements['#home-tab'].onclick()
  guide.prepare()
  assert.equal(elements['#home'].hidden, false)
  assert.equal(elements['#display'].hidden, true)
  entry.openPlanner()
  assert.deepEqual(events, ['pausar 0', 'verificar guia'])
})

test('trocar diretamente entre os cronômetros só encerra a edição ao sair do Planner', () => {
  const { elements, events } = startNavigation()
  for (const tab of ['warmup', 'wod', 'warmup', 'warmup', 'wod', 'planner']) {
    elements['#' + tab + '-tab'].onclick()
  }
  assert.deepEqual(events, [
    'sair do Planner', 'abrir 0',
    'pausar 0', 'abrir 1',
    'pausar 1', 'abrir 0',
    'pausar 0', 'abrir 1',
    'pausar 1', 'editar 1', 'verificar guia'
  ])
})

test('a demonstração não abre o cronômetro real nem fecha a edição do Planner', () => {
  const { elements, events, guide } = startNavigation()
  guide.prepare()
  assert.equal(elements['#display'].hidden, true)
  assert.equal(elements['#planner'].hidden, false)
  assert.deepEqual(events, ['pausar 0'])
})

test('abrir a ajuda pausa o cronômetro sem mudar a seção de origem', () => {
  for (const [i, tab] of ['warmup', 'wod'].entries()) {
    const { elements, events, guide, session } = startNavigation()
    session.sync([{order:['bike']},{order:['row']}], 'Força', true)
    elements['#' + tab + '-tab'].onclick()
    events.length = 0
    guide.prepare()
    assert.equal(elements['#planner'].hidden, true)
    assert.equal(elements['#display'].hidden, false)
    assert.deepEqual(events, ['pausar ' + i])
  }
})

test('a preferência do guia é independente dos treinos e tolera armazenamento bloqueado', () => {
  const source = readFileSync(join(__dirname, '..', 'js', 'model', 'guide.js'), 'utf8')
  const load = localStorage => vm.runInNewContext(source + '\nGuidePreference', { localStorage })
  const data = new Map([['hyrox-planner-v1', 'plano']])
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) }
  const preference = load(storage)
  assert.equal(preference.shouldOpen(), true)
  preference.markSeen()
  assert.equal(load(storage).shouldOpen(), false)
  assert.equal(data.get('hyrox-planner-v1'), 'plano')
  const blocked = load(undefined)
  assert.equal(blocked.shouldOpen(), true)
  assert.doesNotThrow(() => blocked.markSeen())
})
