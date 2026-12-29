'use strict'

function initSettings() {
  const { $ } = UI
  const themeToggle=$('#theme-toggle')
  const themes=$('#themes')
  const settings=$('#settings')
  const settingsToggle=$('#settings-toggle')
  const floating=$('#settings-floating')

  function positionSettings(){
    if(settings.matches(':popover-open')) UI.positionPopover(settings,floating.hidden?settingsToggle:floating,{align:'end',side:'bottom'})
  }
  settings.addEventListener('toggle',()=>{
    if(settings.matches(':popover-open')) positionSettings()
    else {
      themes.hidden=true
      themeToggle.setAttribute('aria-expanded','false')
      settings.scrollTop=0
    }
  })
  window.addEventListener('resize',positionSettings)
  window.addEventListener('scroll',positionSettings,{passive:true})
  themeToggle.onclick=()=>{
    themes.hidden=!themes.hidden
    themeToggle.setAttribute('aria-expanded',String(!themes.hidden))
    if(!themes.hidden) themes.scrollIntoView({block:'nearest'})
  }
}

function initTheme() {
  const { $, markSelected } = UI
  const root=document.documentElement
  const picker=$('#color')
  const modes=document.querySelectorAll('[data-mode]')
  const palette={'Lima':'#cbff42','Azul':'#459cff','Turquesa':'#23dfbd','Roxo':'#ae87ff','Rosa':'#ff609e','Laranja':'#ff923c'}

  function applyTheme(mode,color){
    const light=mode==='light'
    root.classList.toggle('light',light)
    picker.value=color
    const channels=picker.value.slice(1).match(/../g).map(hex=>{
      const value=parseInt(hex,16)/255
      return value<=.04045 ? value/12.92 : ((value+.055)/1.055)**2.4
    })
    const luminance=.2126*channels[0]+.7152*channels[1]+.0722*channels[2]
    root.classList.toggle('contrast',light ? luminance>.2 : luminance<.23)
    root.style.setProperty('--primary',picker.value)
    root.style.setProperty('--ink',luminance>.179?'#000':'#fff')
    let accent=picker.value
    if(light && luminance>.15) accent='color-mix(in srgb,var(--primary) 42%,black)'
    if(!light && luminance<.29) accent='color-mix(in srgb,var(--primary) 40%,white)'
    root.style.setProperty('--accent',accent)
    markSelected(modes,button=>button.dataset.mode===mode)
    markSelected($('#palette').children,button=>button.value===picker.value)
    try{localStorage.setItem('hyrox-theme',JSON.stringify({mode,color:picker.value}))}catch{}
  }

  function changeColor(color){
    applyTheme(root.classList.contains('light')?'light':'dark',color)
  }
  for(const [name,color] of Object.entries(palette)){
    const button=UI.createButton('swatch')
    UI.setLabel(button,name)
    button.value=color
    button.style.background=color
    button.onclick=()=>changeColor(color)
    $('#palette').append(button)
  }
  modes.forEach(button=>button.onclick=()=>applyTheme(button.dataset.mode,picker.value))
  picker.oninput=()=>changeColor(picker.value)
  let saved
  try{saved=JSON.parse(localStorage.getItem('hyrox-theme'))}catch{}
  applyTheme(saved?.mode==='light'?'light':'dark',saved?.color || palette.Lima)
}

function createToolbar() {
  const { $ } = UI
  let audio
  let muted=false
  initSettings()
  initTheme()
  const settings=$('#settings')

  function enableAudio(){
    if(muted || !window.AudioContext) return
    audio ??= new AudioContext()
    audio.resume()
  }

  function beep(hz,length=.1,delay=0){
    if(!audio || muted) return
    const start=audio.currentTime+delay
    const oscillator=audio.createOscillator()
    const gain=audio.createGain()
    oscillator.frequency.value=hz
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(.32,start+.01)
    gain.gain.exponentialRampToValueAtTime(.001,start+length)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start+length)
  }

  $('#sound').onclick=()=>{
    muted=!muted
    enableAudio()
    beep(650)
    $('#sound').setAttribute('aria-checked',String(!muted))
    $('#sound svg').outerHTML=icon(muted?'mute':'sound')
  }
  $('#full').hidden=!document.fullscreenEnabled
  $('#full').onclick=()=>{
    if(settings.matches(':popover-open')) settings.hidePopover()
    return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  }
  document.onfullscreenchange=()=>{
    const full=Boolean(document.fullscreenElement)
    $('#settings-floating').hidden=!full
    $('#full').setAttribute('aria-checked',String(full))
    $('#full svg').outerHTML=icon(full?'exit':'full')
  }
  return {enableAudio, beep}
}
