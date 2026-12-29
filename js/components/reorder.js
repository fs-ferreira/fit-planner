'use strict'

// O rascunho só muda ao soltar em um destino válido.
function enableReorder(columns,onDrop){
  const { $ }=UI
  const catalog=$('#catalog-panel')
  const sequence=$('#sequence-panel')
  const list=$('#sequence')
  let active=false

  function contains(element,x,y){
    const rect=element.getBoundingClientRect()
    return x>=rect.left && x<=rect.right && y>=rect.top && y<=rect.bottom
  }

  columns.addEventListener('pointerdown',event=>{
    if(active || !event.isPrimary || event.button!==0) return
    const item=event.target.closest('.transfer-item')
    if(!item || (event.pointerType==='touch' && !event.target.closest('.grip'))) return
    active=true
    const fromCatalog=catalog.contains(item)
    const fromInterval=!!item.closest('#plan-interval')
    const source=item.closest('li')
    const {pointerId,clientX:startX,clientY:startY}=event
    const controller=new AbortController()
    const options={signal:controller.signal}
    const ghost=document.createElement('div')
    const marker=document.createElement('div')
    let dragging=false
    let frame
    let x=startX
    let y=startY

    function start(){
      dragging=true
      // O cursor virtual do guia não tem um ponteiro físico para capturar.
      if(event.isTrusted) columns.setPointerCapture(pointerId)
      columns.classList.add('is-dragging')
      item.classList.add('drag-source')
      ghost.className='drag-preview'
      ghost.setAttribute('aria-hidden','true')
      ghost.append(item.querySelector('.exercise').cloneNode(true),item.querySelector('.name').firstChild.cloneNode(true))
      marker.className='drop-marker'
      marker.hidden=true
      document.body.append(ghost,marker)
    }

    function destination(){
      if(x<0 || y<0 || x>=innerWidth || y>=innerHeight) return null
      if(!fromCatalog && contains(catalog,x,y)) return {panel:catalog}
      if(fromInterval || !contains(sequence,x,y)) return null
      const rows=Array.from(list.children)
      const slot=rows.findIndex(row=>{
        const rect=row.getBoundingClientRect()
        return y<rect.top+rect.height/2
      })
      const gap=slot===-1 ? rows.length : slot
      const from=rows.indexOf(source)
      // Ao retirar a linha de origem, as posições seguintes recuam uma casa.
      const index=from>=0 && gap>from ? gap-1 : gap
      const bounds=list.getBoundingClientRect()
      const edge=rows[gap]?.getBoundingClientRect().top ?? rows.at(-1)?.getBoundingClientRect().bottom ?? bounds.top
      const top=Math.max(bounds.top,Math.min(edge,bounds.bottom))
      return {panel:sequence,index,top,left:bounds.left,width:list.clientWidth}
    }

    function preview(){
      if(!item.isConnected || !item.getClientRects().length) return cancel()
      const target=destination()
      catalog.classList.toggle('drop-target',target?.panel===catalog)
      sequence.classList.toggle('drop-target',target?.panel===sequence)
      marker.hidden=target?.panel!==sequence
      if(!marker.hidden){
        marker.style.left=target.left+'px'
        marker.style.top=target.top+'px'
        marker.style.width=target.width+'px'
      }
      const left=Math.max(8,Math.min(x+14,innerWidth-ghost.offsetWidth-8))
      const top=y>ghost.offsetHeight+20 ? y-ghost.offsetHeight-14 : y+14
      ghost.style.transform='translate('+left+'px,'+top+'px)'
      cancelAnimationFrame(frame)
      // Role a sequência antes da página enquanto o ponteiro estiver sobre a lista.
      if(target?.panel===sequence && contains(list,x,y)){
        const bounds=list.getBoundingClientRect()
        const delta=y<bounds.top+44 ? -10 : y>bounds.bottom-44 ? 10 : 0
        if(delta){
          frame=requestAnimationFrame(()=>{ list.scrollTop+=delta })
          return
        }
      }
      const delta=y<52 ? -12 : y>innerHeight-52 ? 12 : 0
      if(delta && x>=0 && x<innerWidth && y>=0 && y<innerHeight){
        frame=requestAnimationFrame(()=>{
          const before=scrollY
          window.scrollBy(0,delta)
          if(scrollY!==before) preview()
        })
      }
    }

    function cancel(){
      controller.abort()
      active=false
      cancelAnimationFrame(frame)
      if(columns.hasPointerCapture(pointerId)) columns.releasePointerCapture(pointerId)
      item.classList.remove('drag-source')
      columns.classList.remove('is-dragging')
      catalog.classList.remove('drop-target')
      sequence.classList.remove('drop-target')
      ghost.remove()
      marker.remove()
    }

    window.addEventListener('pointermove',move=>{
      if(move.pointerId!==pointerId) return
      x=move.clientX
      y=move.clientY
      if(!dragging){
        if(Math.hypot(x-startX,y-startY)<7) return
        start()
      }
      preview()
    },options)
    window.addEventListener('pointerup',end=>{
      if(end.pointerId!==pointerId) return
      x=end.clientX
      y=end.clientY
      const target=dragging && item.isConnected && destination()
      cancel()
      if(target) onDrop(item,target.panel===catalog?'catalog':'sequence',target.index)
    },options)
    window.addEventListener('pointercancel',e=>{
      if(e.pointerId===pointerId) cancel()
    },options)
    columns.addEventListener('lostpointercapture',e=>{
      if(e.target===columns && e.pointerId===pointerId) cancel()
    },options)
    window.addEventListener('scroll',()=>{ if(dragging) preview() },{...options,capture:true})
    window.addEventListener('blur',cancel,options)
    window.addEventListener('resize',cancel,options)
    document.addEventListener('keydown',key=>{
      if(key.key==='Escape') cancel()
    },options)
  })
}
