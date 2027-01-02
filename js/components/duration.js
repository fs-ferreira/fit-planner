'use strict'

// A mesma faixa de atalhos acompanha o campo ativo, inclusive na ordem de Tab.
function createDuration(container){
  const {formatNumber,readDecimal,clampDurationPart}=WorkoutFormats
  const inputs=[...container.querySelectorAll('[data-duration]')]
  const shortcuts=UI.$('#duration-shortcuts').content.firstElementChild.cloneNode(true)
  const feedback=shortcuts.querySelector('.duration-feedback')
  const buttons=[]
  let active

  function read(input){
    if(input.validity.badInput) return NaN
    if(!input.value.trim()) return 0
    if(input.type==='number') return input.valueAsNumber
    const text=input.value.trim()
    return text.startsWith('-')?-readDecimal(text.slice(1)):readDecimal(text)
  }

  function resize(input){
    input.classList.toggle('long-value',input.value.length>2)
    input.classList.toggle('decimal-value',input.value.length>4)
  }

  function pad(input){
    const value=read(input)
    if(input.value && Number.isFinite(value) && input.validity.valid){
      const [whole,fraction]=formatNumber(value).split(',')
      input.value=whole.padStart(2,'0')+(fraction?','+fraction:'')
    }
    resize(input)
  }

  function adjusted(value,delta){
    if(!Number.isFinite(value) || (active.type==='number' && !Number.isInteger(value))) return null
    const next=clampDurationPart(value+delta,active.dataset.duration)
    return next===value?null:next
  }

  function sync(){
    const raw=read(active)
    const value=clampDurationPart(raw,active.dataset.duration)
    if(Number.isFinite(value) && value!==raw) active.value=String(value)
    for(const button of buttons){
      button.disabled=adjusted(value,Number(button.value))===null
    }
    resize(active)
  }

  function change(delta){
    const value=adjusted(read(active),delta)
    if(value===null) return
    active.value=formatNumber(Number(value.toPrecision(15)))
    pad(active)
    active.dispatchEvent(new Event('input',{bubbles:true}))
    active.dispatchEvent(new Event('change',{bubbles:true}))
    feedback.textContent=active.labels[0].textContent+' · '+active.value
  }

  for(const group of shortcuts.querySelectorAll('div')){
    for(let i=0;i<3;i++){
      const button=UI.createButton('compact-action')
      button.onclick=event=>{
        change(Number(button.value))
        if(button.disabled && event.detail===0) active.focus({preventScroll:true})
      }
      group.append(button)
      buttons.push(button)
    }
  }

  function activate(input){
    active=input
    for(const field of inputs) field.parentElement.classList.toggle('selected',field===input)
    const seconds=input.dataset.duration==='s'
    const deltas=seconds?[-30,-15,-5,5,15,30]:[-5,-2,-1,1,2,5]
    shortcuts.setAttribute('aria-label',seconds?'Atalhos de segundos':'Atalhos de minutos')
    input.parentElement.after(shortcuts)
    buttons.forEach((button,i)=>{
      const delta=deltas[i],n=Math.abs(delta)
      const unit=seconds?'segundos':n===1?'minuto':'minutos'
      button.value=delta
      button.textContent=(delta<0?'−':'+')+n
      button.setAttribute('aria-controls',input.id)
      UI.setLabel(button,(delta<0?'Subtrair ':'Adicionar ')+n+' '+unit)
    })
    sync()
  }

  for(const input of inputs){
    input.addEventListener('focus',()=>{
      if(active!==input) activate(input)
      input.select()
    })
    input.addEventListener('blur',()=>pad(input))
    input.addEventListener('input',()=>{
      if(active!==input) activate(input)
      else sync()
    })
    input.addEventListener('keydown',event=>{
      if(event.key!=='ArrowDown' && event.key!=='ArrowUp') return
      event.preventDefault()
      change(event.key==='ArrowUp'?1:-1)
    })
  }

  return function reset(){
    feedback.textContent=''
    inputs.forEach(pad)
    activate(inputs[0])
  }
}
