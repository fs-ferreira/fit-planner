'use strict'

function initGuide({prepare,previewTimer}){
  const { $ }=UI
  const dialog=$('#guide')
  const card=$('.guide-card')
  const highlight=$('.guide-highlight')
  const help=$('#help')
  const back=$('#guide-prev')
  const next=$('#guide-next')
  const skip=$('#guide-skip')
  const progress=$('#guide-progress')

  function visibleRow(list,selector){
    const bounds=list.getBoundingClientRect()
    return [...list.querySelectorAll(selector)].find(row=>{
      const rect=row.getBoundingClientRect()
      return rect.top>=bounds.top-1 && rect.bottom<=bounds.bottom+1
    })
  }

  function visibleStation(){
    return visibleRow($('#sequence'),'li') || $('#plan-interval:not([hidden])') || $('.plan-hint')
  }

  const steps=[
    {
      target:()=>$('header nav'),
      title:'Conheça o Fit Planner',
      text:'Monte seu treino no Planner. Depois, abra Warmup para o aquecimento ou WOD para o treino principal.'
    },
    {
      target:()=>innerHeight<350 ? $('#edit-format') : [$('.switch'),$('#edit-format')],
      title:'Configure cada seção',
      text:'Escolha Warmup ou WOD. No botão com o relógio, defina o formato, a duração e os níveis dessa seção.'
    },
    {
      target:()=>[innerHeight<520 ? $('#catalog-tools') : $('#stats'),$('#filter-row')],
      title:'Encontre exercícios',
      text:'Escolha o nível para ver o esforço por categoria. Combine categoria e modalidade com a busca por família, movimento ou equipamento.'
    },
    {
      target:()=>visibleRow($('#catalog'),'.catalog-item') || visibleStation(),
      title:'Monte a sequência',
      text:'Arraste até a posição desejada ou selecione e use a seta central. Escolha a variação da família ao adicionar. Você pode repetir qualquer exercício.'
    },
    {
      target:()=>$('.transfer-tools'),
      title:'Use as setas',
      text:'Clique no exercício para selecioná-lo. Use as setas entre as listas para enviar, devolver ou mudar a posição na sequência.'
    },
    {
      target:visibleStation,
      title:'Ajuste metas e intervalos',
      text:'Use o lápis para variar movimentos e metas por nível. Duplique para criar uma cópia independente ou use o botão de repetição para definir o intervalo.'
    },
    {
      target:()=>$('.plan-actions'),
      title:'Salve e aplique',
      text:'Salvar guarda uma cópia em Meus treinos. Aplicar envia Warmup e WOD aos cronômetros. Descartar recupera o último plano aplicado.'
    },
    {
      timer:true,
      target:()=>innerWidth>=900 && innerHeight>=520 ? $('.clock') : $('.clock .buttons'),
      title:'Controle o tempo',
      text:'Iniciar dá 10 segundos de preparação. Use a seta na borda esquerda da sequência para ampliá-la sem pausar. Trocar de aba ou abrir a ajuda pausa o treino.'
    },
    {
      timer:true,
      target:()=>$('.tools'),
      title:'Tudo pronto para treinar',
      text:'Ajuste o som, escolha o tema ou use a tela cheia. Para rever este guia, clique no botão de ajuda com o ponto de interrogação.'
    }
  ]

  let index=0
  let restore
  let origin
  let trigger
  let firstVisit=GuidePreference.shouldOpen()
  let frame
  for(const step of steps) progress.append(document.createElement('span'))

  function bounds(){
    const rects=[steps[index].target()].flat().map(node=>node.getBoundingClientRect())
    return {
      left:Math.min(...rects.map(r=>r.left))-6,
      top:Math.min(...rects.map(r=>r.top))-6,
      right:Math.max(...rects.map(r=>r.right))+6,
      bottom:Math.max(...rects.map(r=>r.bottom))+6
    }
  }

  // O cartão fica ao lado do controle quando falta espaço acima ou abaixo.
  function position(){
    if(!dialog.open) return
    const w=dialog.clientWidth
    const h=dialog.clientHeight
    const margin=12
    const gap=18
    const width=card.offsetWidth
    card.style.maxHeight=''
    const height=card.offsetHeight
    let area=bounds()
    const fitsSide=Math.max(area.left,w-area.right)>=width+gap+margin
    const fitsVertical=Math.max(area.top,h-area.bottom)>=height+gap+margin
    if(area.top<0 || area.bottom>h || (!fitsSide && !fitsVertical)){
      const spare=h-(area.bottom-area.top)-(fitsSide ? 0 : height+gap)
      const top=Math.max(margin,spare/2)
      window.scrollBy({top:area.top-top,behavior:'instant'})
      area=bounds()
    }
    const left=Math.max(3,area.left)
    const right=Math.min(w-3,area.right)
    const top=Math.max(3,area.top)
    const bottom=Math.min(h-3,area.bottom)
    Object.assign(highlight.style,{
      left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'
    })
    const centerX=(left+right)/2
    const centerY=(top+bottom)/2
    const clamp=(value,min,max)=>Math.max(min,Math.min(value,max))
    const side=fitsSide && Math.max(top,h-bottom)<height+gap+margin
    let x,y,arrow,offset
    if(side){
      const after=w-right>=width+gap+margin
      x=after ? right+gap : left-width-gap
      y=clamp(centerY-height/2,margin,h-height-margin)
      arrow=after?'left':'right'
      offset=clamp(centerY-y,24,height-24)
    }else{
      const below=h-bottom>=height+gap+margin || h-bottom>=top
      const space=(below?h-bottom:top)-gap-margin
      card.style.maxHeight=Math.max(144,space)+'px'
      x=clamp(centerX-width/2,margin,w-width-margin)
      y=clamp(below?bottom+gap:top-gap-card.offsetHeight,margin,h-card.offsetHeight-margin)
      arrow=below?'top':'bottom'
      offset=clamp(centerX-x,24,width-24)
    }
    card.dataset.arrow=arrow
    card.style.setProperty('--pointer',offset+'px')
    card.style.left=x+'px'
    card.style.top=y+'px'
  }

  function updatePosition(){
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(position)
  }

  function show(i){
    const wasTimer=dialog.open && steps[index].timer
    index=i
    const step=steps[index]
    const last=index===steps.length-1
    if(Boolean(step.timer)!==Boolean(wasTimer)) previewTimer(Boolean(step.timer))
    $('#guide-title').textContent=step.title
    $('#guide-description').textContent=step.text
    $('.guide-copy').scrollTop=0
    $('#guide-count').textContent=(index+1)+' de '+steps.length
    Array.from(progress.children).forEach((part,n)=>part.classList.toggle('filled',n<=index))
    back.hidden=index===0
    next.innerHTML='<span>'+(last?'Concluir':'Próximo')+'</span>'+icon(last?'check':'arrowRight')
    if(!dialog.open) dialog.showModal()
    position()
    if(back.hidden || document.activeElement!==back) next.focus({preventScroll:true})
  }

  function open(source=help){
    if(dialog.open) return
    firstVisit=false
    trigger=source
    origin={left:scrollX,top:scrollY,behavior:'instant'}
    restore=prepare()
    show(0)
    window.addEventListener('resize',updatePosition)
    window.addEventListener('scroll',updatePosition)
  }

  function finish(){
    if(!dialog.open) return
    window.removeEventListener('resize',updatePosition)
    window.removeEventListener('scroll',updatePosition)
    cancelAnimationFrame(frame)
    GuidePreference.markSeen()
    restore()
    dialog.close()
    trigger.focus({preventScroll:true})
    window.scrollTo(origin)
  }

  help.onclick=()=>open()
  skip.onclick=finish
  back.onclick=()=>show(index-1)
  next.onclick=()=>index===steps.length-1 ? finish() : show(index+1)
  dialog.oncancel=event=>{
    event.preventDefault()
    finish()
  }
  dialog.onkeydown=event=>{
    if(event.key==='ArrowLeft' && index>0) show(index-1)
    if(event.key==='ArrowRight' && index<steps.length-1) show(index+1)
  }
  return {open,firstVisit(){ if(firstVisit) open() }}
}
