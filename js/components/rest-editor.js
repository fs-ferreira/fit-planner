'use strict'

function createRestEditor(onChange,commit){
  const {$,createEditor}=UI
  const {formatNumber,readDecimal,restParts}=WorkoutFormats
  const editor=createEditor('rest',onChange)
  const minutes=$('#rest-min')
  const seconds=$('#rest-sec')
  const clear=$('#clear-rest')
  const resetDuration=createDuration($('#rest-fields'))
  let station,initial

  function refresh(){
    clear.disabled=!minutes.value && !seconds.value && !minutes.validity.badInput
  }
  function fill(min,sec){
    minutes.value=min||''
    seconds.value=sec?formatNumber(sec):''
    resetDuration()
    refresh()
  }
  editor.form.addEventListener('input',refresh)
  clear.onclick=()=>{
    fill(0,0)
    editor.clearError()
    minutes.focus()
  }

  editor.onSubmit(fail=>{
    const min=Number(minutes.value)
    const sec=seconds.value.trim()?readDecimal(seconds.value):0
    if(!minutes.validity.valid || !Number.isSafeInteger(min)){
      return fail(minutes,'Informe minutos inteiros de 0 a 99.')
    }
    if(!Number.isFinite(sec) || sec>59){
      return fail(seconds,'Informe um valor de 0 a 59 segundos. Você pode usar casas decimais.')
    }
    if(min!==initial.minutes || sec!==initial.seconds){
      if(sec>0) Stations.setRestDuration(station,min*60+sec,'s')
      else Stations.setRestDuration(station,min||null,min?'min':'s')
    }
    return commit()
  })
  return (draft,heading)=>{
    station=draft
    $('#rest-heading').innerHTML=heading
    initial=restParts(Stations.active(station)[0])
    fill(initial.minutes,initial.seconds)
    editor.open()
  }
}
