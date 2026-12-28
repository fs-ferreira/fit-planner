'use strict'

function targetMarkup(targets,levels){
  const { sharedValue, conflictingUnits } = Plans
  const { formatNumber } = WorkoutFormats
  const unitLabel=unit=>unit==='reps' ? 'rep.' : unit
  function levelHeading(level){
    const label=document.createElement('small')
    label.textContent=level
    return label.outerHTML
  }
  const many=targets.length>2
  const hasWeight=targets.some(target=>target.weight!==null)
  if((many || hasWeight) && targets.length>1 && !conflictingUnits(targets)){
    const unit=targets[0].unit
    const load=targets.find(t=>t.weight!==null)
    const row=key=>targets.map(t=>'<b>'+(t[key]===null?'—':formatNumber(t[key]))+'</b>').join('')
    const headings=many ? levels.map(levelHeading).join('')+'<span></span>' : ''
    const weights=load ? '<span class="pair-load">'+row('weight')+'<small>'+icon('dumbbell')+load.weightUnit+'</small></span>' : ''
    return '<span class="targets pair'+(many?' many':'')+'" style="--count:'+targets.length+'">'+headings+
      row('amount')+'<small>'+unitLabel(unit)+'</small>'+weights+'</span>'
  }
  const share=!hasWeight && !many && sharedValue(targets,'unit')
  const values=targets.map(({amount,unit,weight,weightUnit},i)=>{
    const suffix=share && i<targets.length-1 ? '' : ' <small>' + unitLabel(unit) + '</small>'
    const load=weight===null ? '' : '<span class="weight">'+icon('dumbbell')+formatNumber(weight)+' '+weightUnit+'</span>'
    return '<span class="target">'+(many?levelHeading(levels[i]):'')+'<strong>'+formatNumber(amount)+suffix+'</strong>'+load+'</span>'
  })
  const style=many?' many':hasWeight?' loaded':''
  return '<span class="targets'+style+'">'+values.join(style?'':'<span class="divider">/</span>')+'</span>'
}
