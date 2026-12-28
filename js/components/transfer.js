'use strict'

function transferItem(id,name,details='',symbol=CatalogData.exercises[id].symbol){
  const button=UI.createButton('transfer-item')
  button.dataset.exercise=id
  button.setAttribute('aria-pressed','false')
  UI.setLabel(button,'Selecionar ou arrastar '+name)
  button.innerHTML='<span class="grip">'+icon('grip')+'</span>'+icon(symbol,'exercise')+'<span class="name">'+name+details+'</span>'
  return button
}

function createTransfers({getPlan,onChange,onRemove,onAdd}){
  const { $ }=UI
  const columns=$('.plan-columns')
  const send=$('#send-exercise')
  const back=$('#return-exercise')
  const up=$('#move-up')
  const down=$('#move-down')
  let selected=null

  function refresh(){
    if(!selected?.isConnected) selected=null
    const fromCatalog=selected?.classList.contains('catalog-item')
    const order=getPlan().order
    const index=selected && !fromCatalog ? order.indexOf(selected.dataset.exercise) : -1
    send.disabled=!fromCatalog
    back.disabled=!selected || fromCatalog
    up.disabled=index<=0
    down.disabled=index<0 || index===order.length-1
  }

  function select(item){
    selected?.setAttribute('aria-pressed','false')
    selected=item
    selected?.setAttribute('aria-pressed','true')
    refresh()
  }

  function clear(){
    select(null)
  }

  function transfer(item,destination,index){
    if(!item?.isConnected) return
    const id=item.dataset.exercise
    const fromCatalog=item.classList.contains('catalog-item')
    if(destination==='catalog'){
      if(!fromCatalog) onRemove(id)
      return
    }
    if(fromCatalog) return onAdd(id,index)
    if(!Plans.moveExercise(getPlan(),id,index)) return
    onChange()
    focusStation(id)
  }

  function focusStation(id){
    const station=$('#sequence [data-exercise="'+id+'"]')
    select(station)
    station.focus({preventScroll:true})
    station.closest('li').scrollIntoView({block:'nearest'})
  }

  function move(item,delta){
    if(item.classList.contains('catalog-item')) return
    const index=getPlan().order.indexOf(item.dataset.exercise)
    if(index>=0) transfer(item,'sequence',index+delta)
  }

  send.onclick=()=>transfer(selected,'sequence')
  back.onclick=()=>transfer(selected,'catalog')
  up.onclick=()=>move(selected,-1)
  down.onclick=()=>move(selected,1)

  columns.addEventListener('click',event=>{
    const item=event.target.closest('.transfer-item')
    if(item) select(selected===item ? null : item)
  })
  columns.addEventListener('keydown',event=>{
    const item=event.target.closest('.transfer-item')
    if(event.key==='Escape' && selected) clear()
    if(!item || !event.altKey || !event.key.startsWith('Arrow')) return
    event.preventDefault()
    const fromCatalog=item.classList.contains('catalog-item')
    if(event.key==='ArrowRight' && fromCatalog) transfer(item,'sequence')
    if(event.key==='ArrowLeft' && !fromCatalog) transfer(item,'catalog')
    if(event.key==='ArrowUp') move(item,-1)
    if(event.key==='ArrowDown') move(item,1)
  })
  enableReorder(columns,transfer)
  return {clear,refresh,focusStation}
}
