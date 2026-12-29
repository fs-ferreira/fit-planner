'use strict'

function initGuide({prepare}){
  const {$}=UI
  const dialog=$('#guide')
  const stage=$('#guide-stage')
  const card=$('.guide-card')
  const highlight=$('#guide-highlight')
  const cursor=$('#guide-cursor')
  const help=$('#help')
  const back=$('#guide-prev')
  const next=$('#guide-next')
  const progress=$('#guide-progress')
  // As alturas mínimas mantêm origem e destino do arraste no documento.
  // A largura vem da tela real para que a demonstração use o mesmo perfil.
  const profiles={
    phone:{planner:1200,workout:460,side:(step,w,h)=>w>h?'right':'bottom'},
    tablet:{planner:920,workout:700,side:()=>'bottom'},
    desktop:{planner:740,workout:550,side:step=>step.side},
    tv:{planner:1400,workout:1000,side:step=>step.side}
  }
  const steps=[
    {
      title:'Comece pelo Warmup',
      text:'Arraste um exercício do catálogo para a sequência.',
      side:'corner', result:'#sequence li',
      actions:[{drag:'bike'}]
    },
    {
      title:'Configure o WOD',
      text:'Escolha o formato e a duração do treino.',
      side:'right', result:'#edit-format',
      actions:['.switch button:last-child','#edit-format','#format-options [value="time"]',
        {type:'#duration-min',value:'12'},'#format-dialog .primary']
    },
    {
      title:'Encontre o exercício',
      text:'Busque pelo nome do exercício ou do equipamento.',
      side:'corner', result:'#sequence li',
      actions:[{type:'#exercise-search',value:'remada'},{drag:'row'}]
    },
    {
      title:'Ajuste metas e cargas',
      side:'left', result:'#sequence li',
      text:'Use o lápis para definir a meta e o peso de cada nível.',
      actions:['#sequence .target-editor',{type:'#amount-fields input:first-child',value:'6'},
        {type:'#amount-fields input:last-child',value:'10'},'#weight-switch',
        {type:'#weight-fields > :first-child input',value:'10'},
        {type:'#weight-fields > :last-child input',value:'20'},'#target-dialog .primary']
    },
    {
      title:'Configure as séries',
      text:'Escolha o número de séries seguidas ou intercale o exercício com os demais.',
      side:'left', result:'#sequence li',
      actions:['#sequence .set-interval',{type:'#set-count',value:'2'},'#repeat-dialog .primary']
    },
    {
      title:'Adapte o movimento',
      text:'Use a seta para adicionar o exercício e escolha uma variação para cada nível.',
      side:'right', result:'#sequence li:last-child',
      actions:['#clear-search','#catalog [data-exercise="rope"]','#send-exercise','#vary-movement',
        '#movement-1','#movement-1-options [data-value="doubleUnder"]','#target-dialog .primary']
    },
    {
      title:'Salve o treino',
      text:'Dê um nome ao treino para encontrá-lo em Meus treinos.',
      side:'corner', result:'#open-library',
      actions:['#save-workout',{type:'#workout-name',value:'Treino A'},'#workout-dialog .primary']
    },
    {
      title:'Inicie o treino',
      side:'bottom', result:'#display',
      text:'Acompanhe o tempo e a sequência de exercícios.',
      actions:['#wod-tab',1000,'#play',1800,'#expand-sequence',8300]
    }
  ]

  // Copie somente o HTML inicial. A página de demonstração usa os componentes
  // reais, sem carregar o aplicativo, o armazenamento ou o guia recursivamente.
  const page=document.documentElement.cloneNode(true)
  page.querySelectorAll('#home,#guide,#empty-session,script[src="js/model/library.js"],script[src="js/model/guide.js"],script[src="js/components/guide.js"],script[src="js/components/toolbar.js"]').forEach(node=>node.remove())
  page.querySelector('script[src="js/app.js"]').setAttribute('src','js/components/demo.js')
  const source='<!doctype html>'+page.outerHTML
  let firstVisit=GuidePreference.shouldOpen()
  let trigger,frame,pending,index,animation
  let focus,area,view,viewport
  let control=next
  let dragging=false
  let point={x:0,y:0}
  for(const step of steps) progress.append(document.createElement('span'))

  // O cartão fica no mesmo lugar até a troca de passo. Reserve espaço
  // para ele ao enquadrar o controle, inclusive em orientação horizontal.
  function layout(){
    const width=stage.clientWidth,height=stage.clientHeight
    const profile=profiles[UI.displayProfile()]
    const side=profile.side(steps[index],width,height)
    card.dataset.side=side
    const bounds=card.getBoundingClientRect()
    const left=side==='left'?bounds.right+22:14
    const right=side==='right'?bounds.left-22:width-14
    const bottom=side==='bottom'?bounds.top-22:height-14
    viewport={width,height,left,right,bottom,side,bounds,profile}
  }

  function focusRect(){
    const doc=frame.contentDocument
    const ghost=doc.querySelector('.drag-preview')
    if(ghost){
      const rect=ghost.getBoundingClientRect()
      const marker=doc.querySelector('.drop-marker:not([hidden])')
      const drop=marker?.getBoundingClientRect()
      const left=Math.min(drop?.left??point.x-14,rect.left)
      const right=Math.max(drop?.right??point.x+14,rect.right)
      return {left,top:rect.top-5,width:right-left,height:rect.height+52}
    }
    const panel=doc.querySelector('dialog[open]')
    const target=panel || focus?.closest('#sequence li,.catalog-item,.field-group') || focus
    if(!target?.isConnected || !target.getClientRects().length) return
    const rect=target.getBoundingClientRect()
    return {left:rect.left,top:rect.top,width:rect.width,height:rect.height}
  }

  function ease(previous,target,t){
    if(!previous || !UI.motion.matches) return target
    for(const key of Object.keys(target)){
      const distance=target[key]-previous[key]
      if(Math.abs(distance)>.0001) target[key]=previous[key]+distance*t
    }
    return target
  }

  function paint(delta){
    // Durante o treino, mantenha o relógio e a sequência inteiros acima
    // do cartão, sem escurecer a tela nem acompanhar os dígitos.
    const overview=frame.contentDocument.querySelector('#display:not([hidden])')
    const rect=overview
      ? {left:0,top:0,width:frame.offsetWidth,height:frame.offsetHeight}
      : focusRect()
    if(!rect) return
    const {width,height,left,right,side,bounds}=viewport
    const pad=6
    const available=right-left
    const bottom=side==='corner' && rect.left+rect.width>bounds.left-20
      ?bounds.top-22:viewport.bottom
    const scale=Math.max(.15,Math.min(1,Math.max(.82,width/frame.offsetWidth),
      (available-pad*2)/rect.width,(bottom-24)/rect.height))
    function align(size,total,start,end,pos,length){
      const offset=(size-total*scale)/2
      const center=(start+end)/2-(pos+length/2)*scale
      const preferred=total*scale>size+1 ? Math.min(0,Math.max(size-total*scale,center)) : offset
      return Math.max(start+pad-pos*scale,Math.min(preferred,end-pad-(pos+length)*scale))
    }
    const x=overview?(left+right-rect.width*scale)/2:align(width,frame.offsetWidth,left,right,rect.left,rect.width)
    const y=overview?(12+bottom-rect.height*scale)/2:align(height,frame.offsetHeight,12,bottom,rect.top,rect.height)
    const speed=1-Math.exp(-delta/72)
    view=ease(view,{x,y,scale},speed)
    frame.style.transform='translate('+view.x+'px,'+view.y+'px) scale('+view.scale+')'
    const px=view.x+point.x*view.scale,py=view.y+point.y*view.scale
    cursor.style.transform='translate('+px+'px,'+py+'px)'
    if(overview){
      highlight.hidden=true
      return
    }
    const target={left:view.x+rect.left*view.scale-pad,top:view.y+rect.top*view.scale-pad,
      width:rect.width*view.scale+2*pad,height:rect.height*view.scale+2*pad}
    area=ease(area,target,dragging?Math.min(1,speed*2.5):speed)
    for(const key of Object.keys(area)) highlight.style[key]=area[key]+'px'
    highlight.hidden=false
  }

  function actionTarget(action){
    const selector=typeof action==='string'?action:action.type || '#catalog [data-exercise="'+action.drag+'"]'
    const node=frame.contentDocument.querySelector(selector)
    if(!node) throw new Error('Controle ausente no guia: '+selector)
    return node
  }

  function write(node,value){
    node.value=value
    node.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}))
  }

  function pointer(target,type){
    target.dispatchEvent(new frame.contentWindow.PointerEvent(type,{
      pointerId:1,pointerType:'mouse',isPrimary:true,bubbles:true,
      clientX:point.x,clientY:point.y,buttons:type==='pointerup'?0:1
    }))
  }

  // Reproduza as etapas anteriores sem esperas ao navegar pelo guia.
  function replay(action){
    if(typeof action==='number') return
    const node=actionTarget(action)
    if(action.drag){
      node.click()
      actionTarget('#send-exercise').click()
    }else if(action.type) write(node,action.value)
    else node.click()
  }

  function moveTo(node,dragging=false){
    const from=point
    const rect=node.getBoundingClientRect()
    const x=rect.left+Math.min(rect.width*.55,180)
    const y=rect.top+rect.height*.55
    return fraction=>{
      const t=UI.motion.matches?fraction*fraction*(3-2*fraction):1
      point={x:from.x+(x-from.x)*t,y:from.y+(y-from.y)*t-(dragging?35*Math.sin(Math.PI*t):0)}
      if(dragging) pointer(frame.contentWindow,'pointermove')
    }
  }

  // Cada trecho tem uma duração, uma ação inicial e, opcionalmente, uma
  // animação por quadro. Há apenas um relógio para cancelar ao navegar.
  function timeline(actions){
    const parts=[]
    const add=(duration,start)=>parts.push({duration,start})
    add(700)
    for(const [position,action] of actions.entries()){
      if(typeof action==='number'){
        add(action)
        continue
      }
      let node
      add(640,()=>{
        node=actionTarget(action)
        focus=node
        return moveTo(action.drag?node.querySelector('.grip'):node)
      })
      add(220,()=>{
        cursor.classList.add('pressed')
        if(action.drag) pointer(node,'pointerdown')
      })
      if(action.drag){
        add(1450,()=>{
          dragging=true
          return moveTo(actionTarget('.plan-hint'),true)
        })
        add(600)
      }
      add(230,()=>{
        cursor.classList.remove('pressed')
        if(action.drag){
          dragging=false
          pointer(frame.contentWindow,'pointerup')
        }
        else if(action.type) node.select()
        else node.click()
        if(action==='#wod-tab'){
          // Reserve o espaço da sequência completa antes de enquadrá-la.
          frame.height=Math.max(frame.offsetHeight,frame.contentDocument.documentElement.scrollHeight)
        }
        if(action==='#expand-sequence') cursor.hidden=true
        // Ao limpar a busca, o botão some, mas o destaque deve continuar no campo.
        if(position===actions.length-1 && !node.getClientRects().length){
          focus=frame.contentDocument.querySelector(steps[index].result)
        }
      })
      if(action.type){
        add(140*action.value.length,()=>t=>{
          const value=action.value.slice(0,Math.ceil(t*action.value.length))
          if(node.value!==value) write(node,value)
        })
      }
      add(action.type?460:400)
    }
    add(1950)
    return parts
  }

  function play(){
    const parts=timeline(steps[index].actions)
    let previous,elapsed=0,update
    function tick(now){
      const delta=Math.min(80,now-(previous??now))
      previous=now
      elapsed+=delta
      const part=parts[0]
      const time=Math.min(part.duration,elapsed)
      update?.(time/part.duration)
      paint(delta)
      if(time===part.duration){
        parts.shift()
        if(!parts.length){
          seek(index)
          return
        }
        elapsed=0
        update=parts[0].start?.()
      }
      animation=requestAnimationFrame(tick)
    }
    animation=requestAnimationFrame(tick)
  }

  function caption(i){
    cancelAnimationFrame(animation)
    index=i
    const step=steps[i]
    $('#guide-title').textContent=step.title
    $('#guide-description').textContent=step.text
    $('#guide-count').textContent=(i+1)+' de '+steps.length
    Array.from(progress.children).forEach((part,n)=>{
      part.classList.toggle('done',n<i)
      part.classList.toggle('current',n===i)
    })
    back.disabled=i===0
    const last=i===steps.length-1
    next.innerHTML=(last?'Concluir':'Avançar')+icon(last?'check':'arrowRight')
    if(control.disabled){
      control=next
      next.focus({preventScroll:true})
    }
    card.scrollTop=0
    layout()
    if(UI.motion.matches) card.animate([{opacity:.6},{opacity:1}],{duration:180})
  }

  // Prepare a próxima reprodução fora de vista, para não piscar entre
  // repetições nem roubar o foco de quem está lendo o cartão.
  function seek(i){
    cancelAnimationFrame(animation)
    if(i!==index) caption(i)
    removeFrame(pending)
    const incoming=document.createElement('iframe')
    pending=incoming
    incoming.tabIndex=-1
    incoming.title='Demonstração do Fit Planner'
    const {width,height,profile,left,right,bottom}=viewport
    incoming.width=profile===profiles.phone?Math.max(320,Math.min(width,right-left+28)):width
    incoming.height=i===steps.length-1
      ?Math.max(profile.workout,bottom-24)
      :Math.max(profile.planner,height)
    incoming.style.visibility='hidden'
    incoming.onload=()=>{
      if(pending!==incoming || !dialog.open) return
      pending=null
      removeFrame(frame)
      frame=incoming
      frame.onload=null
      const win=frame.contentWindow
      const root=win.document.documentElement
      root.className=document.documentElement.className
      root.classList.add('demo-page')
      root.style.cssText=document.documentElement.style.cssText
      // Um diálogo nativo pode capturar o foco mesmo dentro de um iframe
      // inerte. Devolva-o à navegação antes de aceitar outra tecla.
      win.document.addEventListener('focusin',()=>queueMicrotask(()=>{
        if(frame && document.activeElement===frame) control.focus({preventScroll:true})
      }))
      win.addEventListener('keydown',event=>{
        event.preventDefault()
        event.stopImmediatePropagation()
        navigate(event)
      },true)
      win.startDemo()
      for(const step of steps.slice(0,i)) step.actions.forEach(replay)
      win.scrollTo(0,0)
      dragging=false
      cursor.classList.remove('pressed')
      focus=actionTarget(steps[i].actions[0])
      const start=focus.getBoundingClientRect()
      point={x:Math.min(start.left+Math.min(start.width*.55,180)+45,frame.offsetWidth-40),y:start.bottom+38}
      view=null
      paint(16)
      frame.style.visibility='visible'
      cursor.hidden=false
      play()
    }
    incoming.srcdoc=source
    stage.prepend(incoming)
  }

  function removeFrame(node){
    if(!node) return
    node.onload=null
    node.remove()
  }

  function resize(){
    layout()
    seek(index)
  }

  function open(source=help){
    if(dialog.open) return
    firstVisit=false
    trigger=source
    control=next
    index=undefined
    area=null
    cursor.hidden=highlight.hidden=true
    prepare()
    dialog.showModal()
    window.addEventListener('resize',resize)
    seek(0)
  }

  function finish(){
    if(!dialog.open) return
    cancelAnimationFrame(animation)
    window.removeEventListener('resize',resize)
    removeFrame(pending)
    removeFrame(frame)
    pending=frame=focus=null
    GuidePreference.markSeen()
    dialog.close()
    trigger.focus({preventScroll:true})
  }

  help.onclick=()=>{
    $('#settings').hidePopover()
    open($(document.fullscreenElement?'#settings-floating':'#settings-toggle'))
  }
  $('#guide-skip').onclick=finish
  back.onclick=()=>{ if(index>0) seek(index-1) }
  next.onclick=()=>index===steps.length-1 ? finish() : seek(index+1)
  dialog.oncancel=event=>{
    event.preventDefault()
    finish()
  }
  dialog.addEventListener('focusin',event=>{
    if(event.target.matches('button')) control=event.target
  })
  function navigate(event){
    if(event.key==='Escape'){
      event.preventDefault()
      finish()
    }
    if(event.key==='ArrowLeft' && index>0) seek(index-1)
    if(event.key==='ArrowRight' && index<steps.length-1) seek(index+1)
  }
  dialog.onkeydown=navigate
  return {open,firstVisit(){ if(firstVisit) open() }}
}
