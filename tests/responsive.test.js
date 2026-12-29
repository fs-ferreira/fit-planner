'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { readdirSync, readFileSync } = require('node:fs')
const { join } = require('node:path')

const styles = join(__dirname, '..', 'styles')
const read = name => readFileSync(join(styles, name), 'utf8')

test('os quatro perfis cobrem as larguras de tela, inclusive os limites', () => {
  const profiles = []
  for (const block of read('responsive.css').split('@media').slice(1)) {
    const profile = block.match(/--display-profile:\s*([\w-]+)/)
    if (profile) profiles.push([profile[1], block.split('{')[0].replace(/\s/g, '')])
  }
  assert.deepEqual(profiles, [
    ['phone', '(width<768px)'],
    ['tablet', '(768px<=width<1024px)'],
    ['desktop', '(1024px<=width<=2560px)'],
    ['tv', '(width>2560px)']
  ])
})

test('os componentes usam apenas as faixas de largura definidas em responsive.css', () => {
  for (const file of readdirSync(styles).filter(name => name.endsWith('.css'))) {
    for (const [query] of read(file).matchAll(/@(?:media|container)[^{]+/g)) {
      if (!/width|height/.test(query)) continue
      assert.equal(file, 'responsive.css', query)
      assert.doesNotMatch(query, /height|@container/)
      for (const [limit] of query.matchAll(/[\d.]+[a-z%]+/g)) {
        assert.ok(['768px', '1024px', '2560px'].includes(limit), query)
      }
    }
  }
})
