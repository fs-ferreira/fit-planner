'use strict'

function createCatalog({getPlan, onCatalogChange}) {
  const { $, markSelected } = UI
  const { categories, exercises } = CatalogData
  const { selectedIds } = Plans
  let filter=null

  function renderStats(selected,levels){
    const container=$('#stats')
    const counts=levels.map((_,index)=>Stations.counts(selected,index))
    const different=Object.keys(categories).some(key=>counts.some(count=>count[key]!==counts[0][key]))
    const legend=$('#stats-legend')
    legend.hidden=!different
    legend.textContent=different?'Ordem dos níveis: '+levels.join(' / '):''
    const scale=Math.max(5,...counts.flatMap(count=>Object.values(count)))
    const previous=Array.from(container.querySelectorAll('.stat-values'),node=>node.textContent)
    container.replaceChildren()
    for(const [key,label] of Object.entries(categories)){
      const values=counts.map(count=>count[key])
      const shown=different?values:[values[0]]
      const button=UI.createButton('option stat')
      button.setAttribute('aria-pressed',filter===key)
      const description=different?values.map((value,index)=>levels[index]+': '+value).join(', '):values[0]+' '+(values[0]===1?'ponto':'pontos')
      button.setAttribute('aria-label',label+', '+description)
      button.title=filter===key?'Limpar categoria':'Filtrar por '+label
      const meters=shown.map(count=>'<span class="meter">'+Array.from({length:scale},(_,i)=>i<count?'<i class="filled"></i>':'<i></i>').join('')+'</span>').join('')
      const score=shown.join(' / ')
      button.innerHTML='<span class="stat-score">'+icon(key,'stat-icon')+'<span class="stat-values">'+score+'</span></span><span class="stat-name">'+label+'</span>'+
        '<span class="stat-meters" aria-hidden="true">'+meters+'</span>'
      if(previous.length && previous[container.childElementCount]!==score){
        UI.animate(button.querySelector('.stat-values'),{transform:'translateY(4px)',opacity:.45})
      }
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
  const clearSearch=$('#clear-search')
  function updateSearch(){
    $('#catalog').scrollTop=0
    renderCatalog(getPlan())
  }
  function clearText(){
    searchInput.value=''
    searchInput.focus()
    updateSearch()
  }
  searchInput.oninput=updateSearch
  clearSearch.onclick=clearText
  searchInput.onkeydown=event=>{
    if(event.key==='Escape' && !event.isComposing && searchInput.value){
      event.preventDefault()
      clearText()
    }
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
    clearSearch.hidden=!searchInput.value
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

  function render(){
    const plan=getPlan()
    const selected=selectedIds(plan)
    $('#selected-count').textContent=selected.length+(selected.length===1?' estação':' estações')
    renderStats(selected.map(id=>plan.stations[id]),plan.levels)
    renderCatalog(plan)
  }
  return {render, resetFilters}
}
