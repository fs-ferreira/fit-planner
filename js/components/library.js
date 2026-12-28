'use strict'

function createLibrary({getDrafts, hasChanges, validate, load}) {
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

  function identify(drafts) {
    // Um mesmo conteúdo pode ter sido salvo sob mais de um nome.
    try {
      const matches = WorkoutLibrary.list().filter(item => Plans.samePlan(item.plans, drafts))
      select(matches.length === 1 ? matches[0] : null)
    } catch {
      select(null)
    }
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
      ? 'Carregue um treino para editar no Planner. Use Aplicar para enviá-lo aos cronômetros.'
      : 'Nenhum treino salvo. Guarde o Warmup e o WOD atuais com um nome.')
    for (const entry of items) {
      const row = document.createElement('div')
      row.className = 'workout-row'
      row.classList.toggle('selected', selected?.id === entry.id)
      const info = document.createElement('div')
      const name = document.createElement('strong')
      name.textContent = entry.name
      info.append(name, summary(entry.plans))
      const open = UI.createButton('secondary compact-action load-workout', 'Carregar')
      open.setAttribute('aria-label', 'Carregar ' + entry.name)
      open.onclick = () => {
        const unsaved = hasChanges() && !Plans.samePlan(getDrafts(), selected?.plans)
        if (unsaved && !Plans.samePlan(getDrafts(), entry.plans)) promptAction('load', entry)
        else loadEntry(entry)
      }
      const rename = iconButton('pencil', 'Renomear ' + entry.name, () => promptAction('rename', entry))
      const remove = iconButton('trash', 'Excluir ' + entry.name, () => promptAction('remove', entry))
      remove.classList.add('danger')
      row.append(info, open, rename, remove)
      list.append(row)
    }
  }

  function loadEntry(entry) {
    library.close()
    select(entry)
    load(entry.plans)
    $('#feedback').textContent = hasChanges() ? 'Carregado · Aplicar para usar' : 'Treino carregado.'
    opener.focus()
  }

  function promptAction(mode, entry = null) {
    action = mode
    target = entry
    const name = '“' + entry?.name + '”'
    const options = {
      create: ['Salvar treino', 'Salve o Warmup e o WOD atuais neste navegador.', 'Salvar'],
      update: ['Atualizar treino', 'Substituir as duas seções de ' + name + ' pelas do Planner.', 'Atualizar'],
      rename: ['Renomear treino', 'O conteúdo do treino será mantido.', 'Renomear'],
      remove: ['Excluir treino?', 'Excluir ' + name + ' de Meus treinos? O Planner e os cronômetros serão mantidos.', 'Excluir'],
      load: ['Substituir alterações?', 'Carregar ' + name + ' vai substituir as alterações pendentes nas duas seções.', 'Carregar']
    }
    const [title, note, button] = options[mode]
    const confirm = mode === 'remove' || mode === 'load'
    $('#workout-heading').textContent = title
    $('#workout-note').textContent = note
    $('#workout-label').hidden = confirm
    $('#save-copy').hidden = mode !== 'update'
    input.value = entry?.name ?? ''
    submit.textContent = button
    submit.classList.toggle('danger', mode === 'remove')
    if (!editor.dialog.open) editor.open()
    editor.clearError()
    if (confirm) $('#cancel-workout').focus()
    else {
      input.focus()
      input.select()
    }
  }

  editor.onSubmit(fail => {
    if (action === 'load') return true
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
    if (action === 'load') return loadEntry(target)
    if (action === 'remove' || action === 'rename') {
      if (selected?.id === target.id) select(saved)
      renderList(action === 'remove' ? 'Treino excluído.' : 'Treino renomeado.')
      $('#close-library').focus()
      return
    }
    select(saved)
    $('#feedback').textContent = hasChanges() ? 'Salvo · Aplicar para usar' : 'Treino salvo.'
  }

  opener.onclick = () => {
    renderList()
    library.showModal()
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
  return {identify, hasSelection: () => Boolean(selected)}
}
