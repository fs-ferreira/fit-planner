'use strict'

function createCatalog({getPlan, onCatalogChange}) {
  const { $, markSelected } = UI
  const { categories, exercises, exerciseIds } = CatalogData
  const { selectedIds, availableIds } = Plans
  let filter=null

  function renderStats(selected){
    const container=$('#stats')
    const counts=Object.fromEntries(Object.keys(categories).map(key=>[key,0]))
    for(const id of selected){
      for(const group of exercises[id].groups) counts[group]++
    }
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
  const sportButtons=$('#sports').children
  let sport=''
  for(const button of sportButtons){
    button.onclick=()=>{
      sport=button.value
      $('#catalog').scrollTop=0
      renderCatalog(getPlan())
    }
  }

  function searchText(value){
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  }
  const searchIndex=Object.fromEntries(exerciseIds.map(id=>{
    const {name,keywords,sports}=exercises[id]
    const terms=searchText([name,keywords,...sports].join(' '))
    return [id,terms+' '+searchText(name).replaceAll(' ','')]
  }))

  function renderCatalog(plan){
    const catalog=$('#catalog')
    const scrollTop=catalog.scrollTop
    const terms=searchText(searchInput.value).split(' ')
    markSelected(sportButtons,button=>button.value===sport)
    const available=availableIds(plan)
    const matches=available.filter(id=>
      (!sport || exercises[id].sports.includes(sport)) &&
      (!filter || exercises[id].groups.includes(filter)) &&
      terms.every(term=>searchIndex[id].includes(term))
    )
    catalog.replaceChildren()
    $('#filter-label').textContent=matches.length+(matches.length===1?' disponível':' disponíveis')
    $('#show-all').hidden=!filter && !searchInput.value && !sport
    if(!matches.length){
      const message=document.createElement('p')
      message.textContent=available.length
        ? 'Nenhum exercício disponível com esses filtros. Tente outra busca ou limpe os filtros.'
        : 'Todos os exercícios já estão na sequência.'
      catalog.append(message)
    }
    for(const id of matches){
      const groups=exercises[id].groups
      const groupIcons=groups.map(key=>'<span title="'+categories[key]+'">'+icon(key)+'</span>')
      const button=transferItem(id,'<span class="category-icons">'+groupIcons.join('')+'</span>')
      button.classList.add('catalog-item')
      button.setAttribute('aria-keyshortcuts','Alt+ArrowRight')
      button.setAttribute('aria-label',button.title+', '+groups.map(key=>categories[key]).join(', '))
      catalog.append(button)
    }
    catalog.scrollTop=scrollTop
    onCatalogChange()
  }
  searchInput.oninput=()=>{
    $('#catalog').scrollTop=0
    renderCatalog(getPlan())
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
    $('#selected-count').textContent=selected.length+' de '+exerciseIds.length+' selecionados'
    renderStats(selected)
    renderCatalog(plan)
  }
  return {render, resetFilters}
}
