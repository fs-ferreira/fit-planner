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
  const source = readFileSync(join(__dirname, '..', 'js', 'app.js'), 'utf8')
  vm.runInNewContext(source, {
    UI: { $: selector => elements[selector], initIcons() {}, markSelected() {} },
    Plans: { loadPlans: () => [] },
    createToolbar: () => ({}),
    window: { scrollTo() {} },
    initHome(callbacks) { entry = callbacks; return () => {} },
    initGuide(callbacks) {
      guide = callbacks
      return { firstVisit() { events.push('verificar guia') } }
    },
    createWorkout: () => workout,
    createPlanner(options) {
      session = options.session
      return {
        open: i => events.push('editar ' + i),
        leave: () => events.push('sair do Planner')
      }
    }
  })

  if (!home) entry.openPlanner()
  events.length = 0
  return { elements, events, guide, entry, session }
}

test('usar um treino abre o Warmup e voltar à sessão retoma a última seção sem aplicar de novo', () => {
  const { elements, events, session } = startNavigation()
  session.use({name:'Força', plans:[], fresh:true})
  assert.deepEqual(events, ['usar Força','sair do Planner','abrir 0'])
  elements['#wod-tab'].onclick()
  elements['#planner-tab'].onclick()
  events.length = 0
  session.resume()
  assert.deepEqual(events, ['sair do Planner','abrir 1'])
  assert.equal(elements['#display'].hidden, false)
})

test('o início vem antes do guia e permite abrir o Warmup diretamente', () => {
  const { elements, events, entry } = startNavigation(true)
  assert.equal(elements['#home'].hidden, false)
  assert.equal(elements['#planner'].hidden, true)
  assert.equal(elements['#display'].hidden, true)
  entry.openTimer(0)
  assert.equal(elements['#home'].hidden, true)
  assert.equal(elements['#display'].hidden, false)
  elements['#home-tab'].onclick()
  assert.equal(elements['#display'].hidden, true)
  assert.deepEqual(events, ['sair do Planner', 'abrir 0', 'pausar 0'])
  entry.openPlanner()
  assert.equal(elements['#planner'].hidden, false)
  assert.equal(events.at(-1), 'verificar guia')
})

test('voltar ao início e rever o guia preserva a edição do Planner', () => {
  const { elements, events, guide, entry } = startNavigation()
  elements['#home-tab'].onclick()
  const restore = guide.prepare()
  guide.previewTimer(true)
  restore()
  assert.equal(elements['#home'].hidden, false)
  assert.equal(elements['#display'].hidden, true)
  entry.openPlanner()
  assert.deepEqual(events, ['abrir 0', 'verificar guia'])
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

test('a prévia do cronômetro mantém a edição aberta no Planner', () => {
  const { elements, events, guide } = startNavigation()
  const restore = guide.prepare()
  guide.previewTimer(true)
  assert.equal(elements['#display'].hidden, false)
  guide.previewTimer(false)
  assert.equal(elements['#planner'].hidden, false)
  guide.previewTimer(true)
  restore()
  assert.equal(elements['#planner'].hidden, false)
  assert.deepEqual(events, ['abrir 0', 'abrir 0'])
})

test('abrir a ajuda pausa o cronômetro e sair do guia volta à seção de origem', () => {
  for (const [i, tab] of ['warmup', 'wod'].entries()) {
    const { elements, events, guide } = startNavigation()
    elements['#' + tab + '-tab'].onclick()
    events.length = 0
    const restore = guide.prepare()
    assert.equal(elements['#planner'].hidden, false)
    assert.equal(events[0], 'pausar ' + i)
    restore()
    assert.equal(elements['#display'].hidden, false)
    assert.equal(events.at(-1), 'abrir ' + i)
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
