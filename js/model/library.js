'use strict'

const WorkoutLibrary = (() => {
  const key = 'hyrox-workouts-v1'

  function list() {
    const items = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(items) || !items.every(item =>
      typeof item?.id === 'string' && typeof item.name === 'string' &&
      Array.isArray(item.plans) && item.plans.length === Plans.names.length
    )) throw new Error('Biblioteca inválida')
    return items.map(item => ({...item, plans: Plans.normalizePlans(item.plans)}))
  }

  function cleanName(name) {
    return name.trim().replace(/\s+/g, ' ').normalize()
  }

  // Confira a versão antes de substituir um treino aberto em outra aba.
  function commit(previous, changes) {
    const items = list()
    if (previous) {
      const index = items.findIndex(item => item.id === previous.id)
      if (index < 0 || items[index].revision !== previous.revision) {
        return {error: 'Este treino mudou em outra aba. Abra Meus treinos novamente.'}
      }
      items.splice(index, 1)
    }

    let entry = null
    if (changes) {
      const name = cleanName(changes.name)
      if (!name) return {error: 'Informe um nome para o treino.'}
      if (items.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        return {error: 'Já existe um treino com esse nome. Escolha outro.'}
      }
      entry = {
        id: previous?.id ?? crypto.randomUUID(),
        revision: (previous?.revision ?? 0) + 1,
        name,
        plans: Plans.copyPlans(changes.plans)
      }
      items.unshift(entry)
    }
    localStorage.setItem(key, JSON.stringify(items))
    return {entry}
  }

  function save(name, plans, previous = null) {
    if (Plans.validateDrafts(plans)) return {error: 'Revise as duas seções antes de salvar.'}
    return commit(previous, {name, plans})
  }

  function rename(previous, name) {
    return commit(previous, {name, plans: previous.plans})
  }

  function remove(previous) {
    return commit(previous, null)
  }

  return {list, save, rename, remove}
})()
