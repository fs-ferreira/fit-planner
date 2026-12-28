'use strict'

const Choice = (() => {
  const { $ } = UI

  function positionChoices(menu){
    UI.positionPopover(menu,menu.previousElementSibling,{matchWidth:true})
  }

  function repositionChoices(){
    const menu=$('.choice-menu:popover-open')
    if(menu) positionChoices(menu)
  }
  window.addEventListener('resize',repositionChoices)
  document.addEventListener('scroll',repositionChoices,true)

  // O select original mantém o valor e as opções disponíveis.

  function setupChoice(field,level){
    const trigger=UI.createButton('field choice')
    const menu=document.createElement('div')
    const label=field.parentElement.querySelector('label')
    const name=field.getAttribute('aria-label') || label.textContent
    trigger.id=field.name+'-'+level
    trigger.setAttribute('role','combobox')
    trigger.setAttribute('aria-label',name)
    trigger.setAttribute('aria-expanded','false')
    trigger.setAttribute('aria-haspopup','listbox')
    menu.id=trigger.id+'-options'
    menu.className='popover choice-menu'
    menu.popover='auto'
    trigger.popoverTargetElement=menu
    menu.setAttribute('role','listbox')
    menu.setAttribute('aria-label',name)
    trigger.setAttribute('aria-controls',menu.id)
    if(!field.hasAttribute('aria-label')) label.htmlFor=trigger.id
    field.hidden=true
    field.after(trigger,menu)
    let active=field.selectedIndex

    function sync(){
      trigger.textContent=field.selectedOptions[0]?.textContent || 'Escolher'
      trigger.insertAdjacentHTML('beforeend',icon('down'))
      for(const option of menu.children){
        option.setAttribute('aria-selected',option.dataset.value===field.value)
      }
    }
    function highlight(index){
      menu.children[active]?.classList.remove('highlight')
      active=index
      const option=menu.children[active]
      option.classList.add('highlight')
      trigger.setAttribute('aria-activedescendant',option.id)
      option.scrollIntoView({block:'nearest'})
    }
    function open(){
      trigger.focus()
      menu.showPopover({source:trigger})
      trigger.setAttribute('aria-expanded','true')
      positionChoices(menu)
      highlight(Math.max(0,field.selectedIndex))
    }
    function choose(index){
      field.selectedIndex=index
      menu.hidePopover()
      trigger.focus()
      field.dispatchEvent(new Event('change',{bubbles:true}))
    }
    for(const source of field.options){
      const item=document.createElement('div')
      item.id=menu.id+'-'+source.index
      item.dataset.value=source.value
      item.setAttribute('role','option')
      item.textContent=source.textContent
      item.insertAdjacentHTML('beforeend',icon('check'))
      item.onpointermove=()=>highlight(source.index)
      item.onclick=()=>choose(source.index)
      menu.append(item)
    }
    field.onchange=sync
    sync()
    menu.onbeforetoggle=event=>{
      if(event.newState==='closed'){
        trigger.setAttribute('aria-expanded','false')
        trigger.removeAttribute('aria-activedescendant')
      }
    }
    menu.onmousedown=event=>event.preventDefault()
    trigger.onclick=event=>{
      event.preventDefault()
      if(menu.matches(':popover-open')) menu.hidePopover()
      else open()
    }
    trigger.onkeydown=event=>{
      const key=event.key
      const expanded=menu.matches(':popover-open')
      if(key==='Tab'){
        if(expanded) menu.hidePopover()
        return
      }
      if(key==='Escape' && !expanded) return
      const keys=['ArrowDown','ArrowUp','Home','End','Enter',' ','Escape']
      if(!keys.includes(key)) return
      event.preventDefault()
      if(key==='Escape') return menu.hidePopover()
      if(key==='Enter' || key===' ') return expanded ? choose(active) : open()
      if(!expanded) open()
      const last=menu.children.length-1
      if(key==='Home') highlight(0)
      if(key==='End') highlight(last)
      if(key==='ArrowDown') highlight(Math.min(last,active+1))
      if(key==='ArrowUp') highlight(Math.max(0,active-1))
    }
  }

  function setChoice(field,value){
    field.value=value
    field.onchange()
  }

  return { setupChoice, setChoice }
})()
