'use strict'

function createLibrary({getDrafts, hasChanges, validate, load, saved: onSaved, discard, session}) {
  const { $, iconButton, createEditor } = UI
  const { formats, clockText } = WorkoutFormats
  const library = $('#library-dialog')
  const opener = $('#open-library')
  const list = $('#library-list')
  const status = $('#library-status')
  const editor = createEditor('workout', afterSubmit)
  const input = $('#workout-name')
  const submit = editor.form.querySelector('.primary')
  let selected = null
  let action
  let target
  let saved

  function select(entry) {
    selected = entry
    opener.querySelector('span').textContent = entry?.name ?? 'Meus treinos'
    UI.setLabel(opener, entry ? 'Meus treinos · ' + entry.name : 'Meus treinos')
  }

  function summary(plans) {
    const details = document.createElement('span')
    details.className = 'workout-summary'
    plans.forEach(({format}, i) => {
      const part = document.createElement('span')
      part.innerHTML = icon(i ? 'wod' : 'warmup')
      part.append(Plans.names[i] + ' · ' + formats[format.type][0] + ' ' + clockText(format.duration))
      details.append(part)
    })
    return details
  }

  function renderList(message = '') {
    list.replaceChildren()
    let items
    try {
      items = WorkoutLibrary.list()
    } catch {
      status.textContent = 'Não foi possível abrir os treinos neste navegador.'
      return
    }
    status.textContent = message || (items.length
      ? 'Editar abre uma cópia no Planner. Usar na sessão abre o Warmup e mantém seu rascunho.'
      : 'Nenhum treino salvo. Guarde o Warmup e o WOD atuais com um nome.')
    for (const entry of items) {
      const row = document.createElement('div')
      row.className = 'workout-row'
      row.classList.toggle('selected', selected?.id === entry.id)
      const info = document.createElement('div')
      const name = document.createElement('strong')
      name.textContent = entry.name
      info.append(name, summary(entry.plans))
      const open = UI.createButton('secondary compact-action edit-workout', 'Editar')
      open.setAttribute('aria-label', 'Editar ' + entry.name)
      open.onclick = () => {
        if (hasChanges() && !Plans.samePlan(getDrafts(), entry.plans)) promptAction('load', entry)
        else loadEntry(entry)
      }
      const use = UI.createButton('primary compact-action use-workout', 'Usar na sessão')
      use.setAttribute('aria-label', 'Usar na sessão · ' + entry.name)
      use.onclick = () => requestSession(entry)
      const rename = iconButton('pencil', 'Renomear ' + entry.name, () => promptAction('rename', entry))
      const remove = iconButton('trash', 'Excluir ' + entry.name, () => promptAction('remove', entry))
      remove.classList.add('danger')
      row.append(info, open, use, rename, remove)
      list.append(row)
    }
  }

  function loadEntry(entry) {
    library.close()
    select(entry)
    load(entry.plans)
    $('#feedback').textContent = 'Em edição'
    opener.focus()
  }

  function openBlank() {
    library.close()
    select(null)
    load(Plans.emptyPlans(), 0)
    $('#feedback').textContent = 'Novo treino'
    $('#exercise-search').focus()
  }

  function requestSession(entry) {
    const plans = entry ? entry.plans : getDrafts()
    if (entry && Plans.validateDrafts(plans)) {
      status.textContent = 'Use Editar para revisar as metas e o formato antes de usar este treino.'
      return
    }
    const next = {plans: Plans.copyPlans(plans), name: entry?.name ?? selected?.name, fresh: Boolean(entry)}
    const affected = session.affected(next)
    if (affected.length) return promptAction('replace', next, affected.join(' e '))
    const feedback = entry ? status : $('#feedback')
    if (storeSession(next, message => feedback.textContent = message)) startSession(next)
  }

  function storeSession(next, fail) {
    try {
      Plans.savePlans(next.plans)
      return true
    } catch {
      fail('Falha ao gravar neste navegador. A sessão e o rascunho foram mantidos.')
      return false
    }
  }

  function startSession(next) {
    library.close()
    session.use(next)
  }

  function promptAction(mode, entry = null, sections = '') {
    action = mode
    target = entry
    const name = '“' + entry?.name + '”'
    const options = {
      create: ['Salvar treino', 'Salve o Warmup e o WOD atuais neste navegador.', 'Salvar'],
      update: ['Atualizar treino', 'Substituir as duas seções de ' + name + ' pelas do Planner.', 'Atualizar'],
      rename: ['Renomear treino', 'O conteúdo do treino será mantido.', 'Renomear'],
      remove: ['Excluir treino?', 'Excluir ' + name + ' de Meus treinos? O Planner e os cronômetros serão mantidos.', 'Excluir'],
      load: ['Substituir alterações?', 'Editar ' + name + ' vai substituir as alterações pendentes nas duas seções.', 'Editar'],
      blank: ['Abrir treino em branco?', 'As alterações não salvas do Warmup e do WOD serão perdidas. Os treinos salvos e a sessão atual serão mantidos.', 'Abrir em branco'],
      discard: ['Descartar alterações?', 'As alterações não salvas do Warmup e do WOD serão perdidas. A sessão atual será mantida.', 'Descartar'],
      replace: ['Substituir sessão?', 'Você perderá o progresso e os ajustes de carga de ' + sections + '. Os treinos salvos serão mantidos.', 'Usar na sessão']
    }
    const [title, note, button] = options[mode]
    const confirm = ['remove','load','blank','discard','replace'].includes(mode)
    $('#workout-heading').textContent = title
    $('#workout-note').textContent = note
    $('#workout-label').hidden = confirm
    $('#save-copy').hidden = mode !== 'update'
    input.value = entry?.name ?? ''
    submit.textContent = button
    submit.classList.toggle('danger', mode === 'remove' || mode === 'discard')
    if (!editor.dialog.open) editor.open()
    editor.clearError()
    if (confirm) $('#cancel-workout').focus()
    else {
      input.focus()
      input.select()
    }
  }

  editor.onSubmit(fail => {
    if (action === 'load' || action === 'blank' || action === 'discard') return true
    if (action === 'replace') return storeSession(target, message => fail(submit, message, false))
    const focus = action === 'remove' ? submit : input
    try {
      const result = action === 'remove' ? WorkoutLibrary.remove(target)
        : action === 'rename' ? WorkoutLibrary.rename(target, input.value)
        : WorkoutLibrary.save(input.value, getDrafts(), target)
      if (result.error) return fail(focus, result.error)
      saved = result.entry
      return true
    } catch {
      return fail(focus, 'Falha ao gravar. Verifique o espaço e as permissões do navegador.', false)
    }
  })

  function afterSubmit() {
    if (action === 'blank') return openBlank()
    if (action === 'load') return loadEntry(target)
    if (action === 'discard') return discard()
    if (action === 'replace') return startSession(target)
    if (action === 'remove' || action === 'rename') {
      if (selected?.id === target.id) select(saved)
      renderList(action === 'remove' ? 'Treino excluído.' : 'Treino renomeado.')
      $('#close-library').focus()
      return
    }
    select(saved)
    onSaved()
  }

  opener.onclick = () => {
    renderList()
    $('#return-session').hidden = !session.hasProgress()
    library.showModal()
  }
  $('#new-workout').onclick = () => {
    if (hasChanges()) promptAction('blank')
    else openBlank()
  }
  $('#return-session').onclick = () => {
    library.close()
    session.resume()
  }
  $('#discard').onclick = () => promptAction('discard')
  $('#apply').onclick = () => {
    if (validate()) requestSession()
  }
  $('#close-library').onclick = () => library.close()
  $('#save-workout').onclick = () => {
    if (validate()) promptAction(selected ? 'update' : 'create', selected)
  }
  $('#save-new').onclick = () => {
    library.close()
    if (validate()) promptAction('create')
  }
  $('#save-copy').onclick = () => {
    const name = input.value === target.name ? '' : input.value
    promptAction('create')
    input.value = name
  }
}
