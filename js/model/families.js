'use strict'

const Families = (() => {
  const {exercises,exerciseIds}=CatalogData
  const byExercise=new Map()
  for(const [id,name,variants] of FamilyData){
    const family={id,name,variants}
    for(const key of variants) byExercise.set(key,family)
  }
  // Manter a ordem do catálogo, inclusive a sequência das estações do HYROX.
  for(const id of exerciseIds){
    if(!byExercise.has(id)) byExercise.set(id,{id,name:exercises[id].name,variants:[id]})
  }
  const entries=[...new Set(exerciseIds.map(id=>byExercise.get(id)))]
  const byId=new Map(entries.map(entry=>[entry.id,entry]))
  const clean=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  const index=new Map(exerciseIds.map(id=>{
    const {name,keywords,sports}=exercises[id]
    const text=clean([name,keywords,byExercise.get(id).name,...sports].join(' '))
    return [id,text+' '+clean(name).replaceAll(' ','')]
  }))
  function search(query,sport,category){
    const normalized=clean(query)
    const terms=normalized.split(' ')
    const results=[]
    for(const family of entries){
      const matches=family.variants.filter(id=>{
        const exercise=exercises[id]
        return (!sport || exercise.sports.includes(sport)) && (!category || exercise.groups.includes(category))
          && terms.every(term=>index.get(id).includes(term))
      })
      if(!matches.length) continue
      const exact=matches.findIndex(id=>clean(exercises[id].name)===normalized)
      if(exact>0) matches.unshift(...matches.splice(exact,1))
      results.push({family,matches})
    }
    return results
  }
  return {entries,byExercise,byId,search}
})()
