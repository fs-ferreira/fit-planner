const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const vm = require('node:vm')

const context=vm.createContext({icon:()=>'<svg></svg>',CatalogData:{}})
for(const file of ['model/stations.js','model/formats.js','components/targets.js']){
  vm.runInContext(readFileSync(join(__dirname,'..','js',file),'utf8'),context,{filename:file})
}
const render=(targets,variants=null)=>context.workoutRow({name:'Exercício'},targets,variants)
const goal=(amount,weight=null)=>({amount,weight,unit:'reps',weightUnit:'kg'})

test('percentual de carga acompanha o número sem espaço e preserva a meta',()=>{
  assert.match(render([{...goal(8,72.5),weightUnit:'%'}]),/8 <small>rep\.<\/small>.*72,5%/)
})

test('variações com metas iguais permanecem nas colunas de cada nível',()=>{
  const html=render([goal(15),goal(15)],['Single-Under','Double-Under'])
  assert.match(html,/level-column-0.*Single-Under.*15.*level-column-1.*Double-Under.*15/)
  assert.doesNotMatch(html,/Iniciante|Avançado|class="weight"/)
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
