'use strict'

function createCatalog({getPlan, getSection, onCatalogChange}) {
  const { $, markSelected } = UI
  const { categories, exercises } = CatalogData
  const { selectedIds } = Plans
  let filter=null

  function renderStats(selected){
    const container=$('#stats')
    const counts=Stations.counts(selected,level.selectedIndex)
    const scale=Math.max(5,...Object.values(counts))
    container.replaceChildren()
    for(const [key,label] of Object.entries(categories)){
      const count=counts[key]
      const button=UI.createButton('option stat')
      button.setAttribute('aria-pressed',filter===key)
      button.setAttribute('aria-label',label+', '+count+(count===1?' ponto':' pontos'))
      button.title=filter===key?'Limpar categoria':'Filtrar por '+label
      const segments=Array.from({length:scale},(_,i)=>i<count?'<i class="filled"></i>':'<i></i>')
      button.innerHTML='<span class="stat-score">'+icon(key,'stat-icon')+count+'</span><span class="stat-name">'+label+'</span>'+
        '<span class="meter" aria-hidden="true">'+segments.join('')+'</span>'
      button.onclick=()=>{
        filter=filter===key?null:key
        $('#catalog').scrollTop=0
        render()
        container.children[Object.keys(categories).indexOf(key)].focus()
      }
      container.append(button)
    }
  }
  const searchInput=$('#exercise-search')
  searchInput.oninput=()=>{
    $('#catalog').scrollTop=0
    renderCatalog(getPlan())
  }
  const sportButtons=$('#sports').children
  let sport=''
  for(const button of sportButtons){
    button.onclick=()=>{
      sport=button.value
      $('#catalog').scrollTop=0
      renderCatalog(getPlan())
    }
  }

  const level=$('#stats-level')
  const indexes=[0,0]
  level.onchange=()=>{
    indexes[getSection()]=level.selectedIndex
    const plan=getPlan()
    renderStats(selectedIds(plan).map(id=>plan.stations[id]))
  }

  function renderCatalog(plan){
    const catalog=$('#catalog')
    const scrollTop=catalog.scrollTop
    markSelected(sportButtons,button=>button.value===sport)
    const results=Families.search(searchInput.value,sport,filter)
    const quantities=new Map()
    for(const id of selectedIds(plan)){
      const key=plan.stations[id].familyId
      quantities.set(key,(quantities.get(key)??0)+1)
    }
    catalog.replaceChildren()
    $('#filter-label').textContent=results.length+(results.length===1?' disponível':' disponíveis')
    $('#show-all').hidden=!filter && !searchInput.value && !sport
    if(!results.length){
      const message=document.createElement('p')
      message.textContent='Nenhum exercício disponível com esses filtros. Tente outra busca ou limpe os filtros.'
      catalog.append(message)
    }
    for(const {family,matches} of results){
      const groups=[...new Set(matches.flatMap(id=>exercises[id].groups))]
      const groupIcons=groups.map(key=>'<span title="'+categories[key]+'">'+icon(key)+'</span>').join('')
      const count=quantities.get(family.id)??0
      const variants=family.variants.length
      const note=variants===1?'':matches.length<variants ? exercises[matches[0]].name : variants+' variações'
      const button=transferItem(matches[0],family.name,
        '<span class="category-icons">'+groupIcons+(note?'<small>'+note+'</small>':'')+'</span>')
      button.classList.add('catalog-item')
      button.setAttribute('aria-keyshortcuts','Alt+ArrowRight')
      const quantity=count===1?'1 ocorrência':count+' ocorrências'
      button.setAttribute('aria-label',[button.title,note,...groups.map(key=>categories[key]),quantity].filter(Boolean).join(', '))
      if(count){
        const badge=document.createElement('span')
        badge.className='badge'
        badge.textContent=count
        badge.title=quantity
        button.append(badge)
      }
      catalog.append(button)
    }
    catalog.scrollTop=scrollTop
    onCatalogChange()
  }

  function resetFilters(){
    filter=null
    sport=''
    searchInput.value=''
    $('#catalog').scrollTop=0
  }
  $('#show-all').onclick=()=>{
    resetFilters()
    render()
    searchInput.focus()
  }

  function render(){
    const plan=getPlan()
    const selected=selectedIds(plan)
    level.replaceChildren(...plan.levels.map((label,i)=>new Option(label,i)))
    level.hidden=plan.levels.length===1
    level.selectedIndex=indexes[getSection()]=Math.min(indexes[getSection()],plan.levels.length-1)
    $('#selected-count').textContent=selected.length+(selected.length===1?' estação':' estações')
    renderStats(selected.map(id=>plan.stations[id]))
    renderCatalog(plan)
  }
  return {render, resetFilters}
}
