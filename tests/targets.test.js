const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const vm = require('node:vm')

const context=vm.createContext({icon:()=>'<svg></svg>',CatalogData:{}})
for(const file of ['model/stations.js','model/formats.js','model/plans.js','components/targets.js']){
  vm.runInContext(readFileSync(join(__dirname,'..','js',file),'utf8'),context,{filename:file})
}
const render=(targets,variants=null)=>context.workoutRow({name:'Exercício'},targets,variants)
const goal=(amount,weight=null)=>({amount,weight,unit:'reps',weightUnit:'kg'})

test('Rest sem duração mostra um traço no Planner e apenas o nome na execução',()=>{
  const target={...goal(null),unit:'s',rest:true}
  const rest=()=>context.workoutRow({name:'Rest'},[target,target],null)
  assert.equal(rest().replace(/<[^>]+>/g,''),'Rest')
  assert.match(context.plannerTargetMarkup([target],false),/>—</)
  target.amount=15.5
  assert.equal(rest().match(/15,5 <small>s<\/small>/g).length,1)
  assert.doesNotMatch(rest(),/weight|empty-load/)
  target.unit='min'
  target.amount=2
  assert.match(context.plannerTargetMarkup([target],false),/2<\/b> <small>min<\/small>/)
  assert.equal(rest().match(/2 <small>min<\/small>/g).length,1)
})

test('Rest combina minutos e segundos no Planner e na execução, inclusive nos treinos anteriores',()=>{
  for(const [amount,unit,expected] of [[1.5,'min','01:30'],[90,'s','01:30'],[62.5,'s','01:02,5'],[1.1,'min','01:06']]){
    const target={...goal(amount),unit,rest:true}
    const planner=context.plannerTargetMarkup([target],false)
    const workout=context.workoutRow({name:'Rest'},[target,target],null)
    assert.equal(planner.replace(/<[^>]+>/g,''),expected)
    assert.equal(workout.replace(/<[^>]+>/g,''),'Rest'+expected)
  }
})

test('Peso depende das cargas ativas, incluindo o intervalo e a carga feminina',()=>{
  const station=()=>({levels:[{exerciseId:'a',targets:{a:goal(8),b:goal(5,12)}}]})
  const plan={levels:['Warmup'],order:['x'],interval:'y',stations:{x:station(),y:station()}}
  const headings=()=>context.workoutHeadings(plan).join()
  assert.equal(headings(),'Meta')
  plan.stations.y.splitWeights=true
  plan.stations.y.levels[0].targets.a.femaleWeight=3.5
  assert.equal(headings(),'Meta,Peso')
  plan.interval=null
  assert.equal(headings(),'Meta')
  plan.stations.x.levels[0].targets.a.weight=0
  assert.equal(headings(),'Meta,Peso')
  plan.levels=['Iniciante','Avançado']
  assert.equal(headings(),'Iniciante,Avançado')
})

test('uma meta única oculta o nome antigo e usa apenas o cabeçalho de meta',()=>{
  const plan={levels:['Nome antigo'],order:['a'],interval:null,
    stations:{a:{levels:[{exerciseId:'a',targets:{a:goal(8)}}]}}}
  assert.equal(context.workoutHeadings(plan).join(),'Meta')
  const html=render([goal(8)])
  assert.match(html,/aria-labelledby="level-column-0"/)
  assert.doesNotMatch(html,/Todos os níveis|level-column-1/)
})

test('o intervalo tem um ícone junto ao nome e a regra só aparece na descrição acessível e na dica',()=>{
  const label='Antes de cada exercício'
  const html=context.workoutRow({name:'Stationary Bike'},[goal(4),goal(7)],null,false,1,label)
  assert.match(html,/Stationary Bike<\/span><span class="repeat-indicator" role="img" aria-label="Antes de cada exercício"/)
  assert.doesNotMatch(html.replace(/<[^>]+>/g,''),/Antes de cada exercício/)
  assert.doesNotMatch(render([goal(8)]),/repeat-indicator/)
})

test('percentual de carga acompanha o número sem espaço e preserva a meta',()=>{
  assert.match(render([{...goal(8,72.5),weightUnit:'%'}]),/8 <small>rep\.<\/small>.*72,5%/)
})

test('séries multiplicam a meta uma vez e mantêm o peso na coluna própria',()=>{
  const html=context.workoutRow({name:'Deadlift'},[{...goal(3,80),weightUnit:'%'}],null,false,2)
  assert.match(html,/2 × <\/span>3 <small>rep\.<\/small>.*class="weight">80%/)
  assert.equal(html.match(/Deadlift/g).length,1)
  assert.doesNotMatch(render([goal(3)]),/×/)
})

test('EMOM e Tabata separam as etapas consecutivas da meta de cada etapa',()=>{
  for(const target of [goal(8),{...goal(20),unit:'s'}]){
    const html=context.workoutRow({name:'Air Squat'},[target,target],null,false,3,'',true)
    assert.match(html,/Air Squat .*3 etapas/)
    assert.doesNotMatch(html,/×/)
    assert.ok(html.includes('class="goal-value">'+target.amount+' '))
  }
})

test('a meta comum aparece uma vez e cada variação permanece na coluna do nível',()=>{
  const html=render([goal(15),goal(15)],['Single-Under','Double-Under'])
  assert.match(html,/15 <small>rep.*level-column-0.*Single-Under.*level-column-1.*Double-Under/)
  assert.equal(html.match(/class="goal-value"/g).length,1)
  assert.doesNotMatch(html,/Iniciante|Avançado|class="weight"/)
})

test('três níveis e cargas iguais para ambos os gêneros formam um único resumo',()=>{
  const html=context.workoutRow({name:'Bent-Over Row'},[goal(12,10),goal(12,10),goal(12,10)],null,true)
  assert.equal(html.match(/12 <small>/g).length,1)
  assert.equal(html.match(/10 kg/g).length,1)
  assert.match(html,/Todos os níveis/)
  assert.doesNotMatch(html,/♂|♀/)
})

test('séries e meta comuns aparecem uma vez com cargas de gênero diferentes por nível',()=>{
  const targets=[goal(6),{...goal(6,20),femaleWeight:15},{...goal(6,20),femaleWeight:10}]
  const html=context.workoutRow({name:'Row'},targets,null,true,2)
  assert.equal(html.match(/2 ×/g).length,1)
  assert.equal(html.match(/class="goal-value"/g).length,1)
  assert.match(html,/level-column-0.*Sem carga.*level-column-1.*15 kg.*level-column-2.*10 kg/)
})

test('um par de cargas comum mantém os dois gêneros e a unidade mesmo sem carga masculina',()=>{
  const target={...goal(12),femaleWeight:75,weightUnit:'%'}
  const html=context.workoutRow({name:'Row'},[target,target,target],null,true)
  assert.equal(html.match(/class="goal-cell"/g).length,1)
  assert.match(html,/♂.*♀.*Masculino · Sem carga.*Feminino · 75%/)
  const different=context.workoutRow({name:'Row'},[target,{...target,weightUnit:'kg'}],null,true)
  assert.match(different,/level-column-0.*75%.*level-column-1.*75 kg/)
})

test('apenas dois níveis iguais mantêm as três metas e os pesos sem duplicar o gênero',()=>{
  const html=context.workoutRow({name:'Thruster'},[goal(4,10),goal(6,15),goal(6,20)],null,true)
  assert.equal(html.match(/class="goal-value"/g).length,3)
  assert.match(html,/level-column-0.*10 kg.*level-column-1.*15 kg.*level-column-2.*20 kg/)
  assert.doesNotMatch(html,/♂|♀/)
})

test('meta comum aparece uma vez e as cargas mantêm as colunas mesmo com um nível vazio',()=>{
  const html=render([goal(6,12.5),goal(6),goal(6,30)])
  assert.equal(html.match(/class="goal-value"/g).length,1)
  assert.match(html,/level-column-0.*12,5 kg.*level-column-1.*Sem carga.*level-column-2.*30 kg/)
})

test('movimento, meta e carga idênticos são compartilhados',()=>{
  const html=render([goal(8,10),goal(8,10)])
  assert.match(html,/Todos os níveis/)
  assert.equal(html.match(/10 kg/g).length,1)
  assert.equal(html.match(/class="goal-value"/g).length,1)
})

test('preserva a progressão inteira e as metas de um único nível',()=>{
  const html=render([goal('21–15–9',7.5)])
  assert.match(html,/21–15–9.*rep\..*7,5 kg/)
  assert.equal(html.match(/class="goal-cell"/g).length,1)
})

test('unidades distintas impedem agrupar metas com o mesmo número',()=>{
  const html=render([goal(30),{...goal(30),unit:'s'}])
  assert.match(html,/level-column-0.*30.*rep\..*level-column-1.*30.*<small>s</)
})

test('uma única legenda de gênero identifica as duas linhas de peso em todos os níveis',()=>{
  const targets=[{...goal(6,20),femaleWeight:12.5},{...goal(8),femaleWeight:15},goal(10,25)]
  const html=context.workoutRow({name:'Row'},targets,null,true)
  assert.equal(html.match(/♂/g).length,1)
  assert.equal(html.match(/♀/g).length,1)
  assert.equal(html.match(/class="goal-value"/g).length,3)
  assert.match(html,/Masculino · 20 kg.*Feminino · 12,5 kg.*Masculino · Sem carga.*Feminino · 15 kg/)
  assert.doesNotMatch(render([goal(5,20),goal(8,30)]),/♂|♀/)
  assert.doesNotMatch(context.workoutRow({name:'Row'},[goal(5)],null,true),/♂|♀/)
})
