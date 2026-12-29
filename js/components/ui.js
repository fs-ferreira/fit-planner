'use strict'

const UI = (() => {
  const $ = selector => document.querySelector(selector)
  const motion=window.matchMedia('(prefers-reduced-motion: no-preference)')

  function animate(element,from,duration=180){
    if(!motion.matches || !element.animate) return
    element.animate([from,{transform:'none',opacity:1}],{
      duration,easing:'cubic-bezier(.2,.75,.25,1)'
    })
  }

  function initIcons(){
    for(const item of document.querySelectorAll('[data-icon]')){
      item.insertAdjacentHTML('afterbegin',icon(item.dataset.icon))
    }
    for(const item of document.querySelectorAll('[data-end-icon]')){
      item.insertAdjacentHTML('beforeend',icon(item.dataset.endIcon))
    }
  }

  function createButton(classes,label=''){
    const button=document.createElement('button')
    button.type='button'
    button.className=classes
    button.textContent=label
    return button
  }

  function setLabel(button,label){
    button.title=label
    button.setAttribute('aria-label',label)
  }

  function iconButton(key,label,action,classes='icon-button'){
    const button=createButton(classes)
    button.innerHTML=icon(key)
    setLabel(button,label)
    button.onclick=action
    return button
  }

  function markSelected(buttons,selected){
    Array.from(buttons).forEach((button,i)=>button.setAttribute('aria-pressed',selected(button,i)))
  }

  // Calcula a posição no mesmo sistema de coordenadas dos painéis fixos.
  function positionPopover(panel,trigger,{align='start',side='auto',matchWidth=false}={}){
    const rect=trigger.getBoundingClientRect()
    const gap=8
    const margin=12
    const viewport=document.documentElement.clientWidth
    if(matchWidth) panel.style.width=Math.max(rect.width,105)+'px'
    const above=rect.top-gap-margin
    const below=innerHeight-rect.bottom-gap-margin
    const height=panel.scrollHeight+2
    const up=side==='top' ? above>=height : side==='auto' && below<height && above>below
    panel.style.maxHeight=Math.max(0,up?above:below)+'px'
    const width=panel.offsetWidth
    const left=align==='center' ? rect.left+(rect.width-width)/2
      : align==='end' || width>rect.width ? rect.right-width : rect.left
    panel.style.left=Math.max(margin,Math.min(left,viewport-width-margin))+'px'
    panel.style.top=(up?rect.top-gap-panel.offsetHeight:rect.bottom+gap)+'px'
  }

  function createStepper(input){
    const wrapper=document.createElement('div')
    wrapper.className='field field-group stepper'
    input.inputMode='numeric'
    const label=input.labels[0]
    const minus=control('minus','Diminuir',()=>input.stepDown())
    const plus=control('plus','Aumentar',()=>input.stepUp())
    input.before(wrapper)
    wrapper.append(minus,input,plus)
    input.addEventListener('input',sync)

    function control(symbol,action,step){
      const button=iconButton(symbol,action,()=>{
        step()
        input.dispatchEvent(new Event('input',{bubbles:true}))
        input.dispatchEvent(new Event('change',{bubbles:true}))
        if(button.disabled) input.focus()
      })
      button.classList.add('compact-action')
      button.setAttribute('aria-controls',input.id)
      return button
    }

    function sync(){
      minus.disabled=input.valueAsNumber<=Number(input.min)
      plus.disabled=input.valueAsNumber>=Number(input.max)
      for(const button of [minus,plus]){
        const action=button===minus?'Diminuir':'Aumentar'
        setLabel(button,action+' · '+label.textContent)
      }
    }
    sync()
    return sync
  }

  function createEditor(name,onChange){
    const dialog=$('#'+name+'-dialog')
    const form=dialog.querySelector('form')
    const actions=$('#editor-actions').content.cloneNode(true)
    const error=actions.querySelector('.form-error')
    const cancel=actions.querySelector('.secondary')
    error.id=name+'-error'
    cancel.id='cancel-'+name
    cancel.onclick=()=>dialog.close()
    form.append(actions)

    let invalid
    function clearError(){
      error.textContent=''
      if(invalid){
        invalid.removeAttribute('aria-invalid')
        invalid.removeAttribute('aria-errormessage')
        invalid=null
      }
    }
    form.addEventListener('input',clearError)
    form.addEventListener('change',clearError)
    function open(){
      clearError()
      dialog.showModal()
    }
    function fail(input,message,fieldError=true){
      clearError()
      if(fieldError && input.matches('input,.choice')){
        invalid=input
        input.setAttribute('aria-invalid','true')
        input.setAttribute('aria-errormessage',error.id)
      }
      error.textContent=message
      input.focus()
    }
    function onSubmit(save){
      form.onsubmit=event=>{
        event.preventDefault()
        if(!save(fail)) return
        dialog.close()
        onChange()
      }
    }
    return {dialog,form,open,onSubmit,clearError,fail}
  }

  function displayProfile(){
    return getComputedStyle(document.documentElement).getPropertyValue('--display-profile').trim()
  }

  return { $, motion, animate, initIcons, createButton, setLabel, positionPopover, iconButton, markSelected, createEditor, createStepper, displayProfile }
})()
