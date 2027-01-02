'use strict'

function createLibrary({getDrafts, hasChanges, validate, load, saved: onSaved, discard, discardAffected, session, onSelection}) {
  const { $, iconButton, createEditor } = UI
  const { formatTitle, clockText } = WorkoutFormats
  const library = $('#library-dialog')
  const opener = $('#open-library')
  const list = $('#library-list')
  const status = $('#library-status')
  const editor = createEditor('workout', afterSubmit)
  const input = $('#workout-name')
  const submit = editor.form.querySelector('.primary')
  let selected = null
  let picking = false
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
      part.append(Plans.names[i] + ' · ' + formatTitle(format,true) + ' · ' + clockText(format.duration))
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
      ? 'Selecione um treino para abrir no Planner, no Warmup e no WOD.'
      : 'Nenhum treino salvo. Crie um treino no Planner e use Salvar para guardá-lo aqui.')
    for (const entry of items) {
      const row = document.createElement('div')
      row.className = 'workout-row'
      row.classList.toggle('selected', selected?.id === entry.id)
      const info = UI.createButton('open-workout')
      info.setAttribute('aria-label', 'Abrir treino ' + entry.name)
      info.onclick = () => requestOpen(entry)
      const name = document.createElement('strong')
      name.textContent = entry.name
      info.append(name, summary(entry.plans))
      row.append(info)
      if (!picking) {
        const rename = iconButton('pencil', 'Renomear ' + entry.name, () => promptAction('rename', entry))
        const remove = iconButton('trash', 'Excluir ' + entry.name, () => promptAction('remove', entry))
        remove.classList.add('danger')
        row.append(rename, remove)
      }
      list.append(row)
    }
  }

  function openWorkout(entry) {
    library.close()
    select(entry)
    if (!entry) {
      load(Plans.emptyPlans(), 0)
      $('#exercise-search').focus()
      return
    }
    load(entry.plans)
    if (picking) return session.resume()
    opener.focus()
    validate()
  }

  function requestOpen(entry) {
    const affected = session.affected({fresh:true})
    if (hasChanges() || affected.length) promptAction('load', entry, affected.join(' e '))
    else openWorkout(entry)
  }

  function promptAction(mode, entry = null, sections = '') {
    action = mode
    target = entry
    const name = entry ? '“' + entry.name + '”' : 'um treino em branco'
    const pending = mode === 'load' && hasChanges() ? 'Você tem alterações pendentes no treino atual. Deseja descartá-las e abrir ' + name + '?' : ''
    const progress = sections ? 'O progresso e os ajustes temporários de ' + sections + ' serão perdidos.' : ''
    const options = {
      create: ['Salvar treino', 'Salve o Warmup e o WOD atuais neste navegador.', 'Salvar'],
      update: ['Atualizar treino', 'Substituir as duas seções de ' + name + ' pelas do Planner.', 'Atualizar'],
      rename: ['Renomear treino', 'O conteúdo do treino será mantido.', 'Renomear'],
      remove: ['Excluir treino?', 'Excluir ' + name + ' de Meus treinos? O Planner e os cronômetros serão mantidos.', 'Excluir'],
      load: [pending ? 'Descartar alterações?' : 'Abrir ' + name + '?', [pending,progress].filter(Boolean).join(' '), pending ? 'Descartar e abrir' : 'Abrir treino'],
      discard: ['Descartar alterações?', 'O Planner, o Warmup e o WOD voltarão à última versão aberta ou salva. ' + progress, 'Descartar']
    }
    const [title, note, button] = options[mode]
    const confirm = ['remove','load','discard'].includes(mode)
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
    if (action === 'load' || action === 'discard') return true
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
    if (action === 'load') return openWorkout(target)
    if (action === 'discard') return discard()
    if (action === 'remove' || action === 'rename') {
      if (selected?.id === target.id) {
        select(saved)
        onSelection()
      }
      renderList(action === 'remove' ? 'Treino excluído.' : 'Treino renomeado.')
      $('#close-library').focus()
      return
    }
    select(saved)
    onSaved()
  }

  function openLibrary(choose) {
    picking = choose
    $('#new-workout').hidden = picking
    $('#save-new').hidden = picking
    $('#picker-planner').hidden = !picking
    $('#return-session').hidden = picking || !session.hasProgress()
    renderList()
    library.showModal()
  }
  opener.onclick = () => openLibrary(false)
  $('#picker-planner').onclick = () => {
    library.close()
    session.edit()
  }
  $('#new-workout').onclick = () => requestOpen(null)
  $('#return-session').onclick = () => {
    library.close()
    session.resume()
  }
  $('#discard').onclick = () => promptAction('discard', null, discardAffected().join(' e '))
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
  return {get selected(){ return selected }, chooseWorkout:()=>openLibrary(true)}
}
