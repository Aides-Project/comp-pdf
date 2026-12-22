import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import connector from '../component/connector/pdf.json' with {type:'json'}
const operation = id => connector.operations.find(o => o.id === id)

test('read only on demand via the selected host resource', () => {
  assert.deepEqual(connector.resources, [{id:'source', type:'directory'}])
  for (const o of connector.operations) {
    assert.deepEqual(o.resources, ['source'])
    assert.equal(o.execution.adapter, 'host')
    assert.deepEqual(o.effects, [o.id === 'save' ? 'create' : 'read'])
    assert(o.availability.every(c => ['agent','view'].includes(c)))
  }
  assert.deepEqual(operation('thumbnail').availability, ['view'])
  assert.equal(operation('inspect').execution.profile.id, 'pdf')
  assert.deepEqual(operation('inspect').input.properties.params.required, ['pages'])
})

test('offline contracts include denials', () => {
  execFileSync(process.execPath, [process.env.AIDES_COMPONENT_CLI, 'test', 'component', 'test/fixtures/contracts.json'])
})

import page from '../component/views/pages.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}

const action = id => page.actions.find(a => a.id === id)
test('explicit actions preserve page origin, order and rotation', () => {
  assert.deepEqual(page.dataSources.map(s => s.operation), ['files'])
  const a = {source:1, page:'$state.pageA', rotate:'$state.rotateA'}
  const b = {source:2, page:'$state.pageB', rotate:'$state.rotateB'}
  assert.deepEqual(action('merge').input.params.pages, [a,b])
  assert.deepEqual(action('reverse').input.params.pages, [b,a])
  assert.deepEqual(action('pair').input.params.pages, [a,{...b, source:1}])
  assert.deepEqual(action('extract').input.params.pages, [a])
  for (const id of ['proof1','proof2','save']) assert.equal(action(id).input.handle, '$result.file')
  assert.equal(action('save').input.directory, '$data.files.directory')
  assert.deepEqual(operation('save').input.properties.handle, operation('stage').output.properties.file)
})

test('every native label has English and Chinese text', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort())
  for (const [,key] of JSON.stringify(page).matchAll(/@l10n:([\w.]+)/g)) {
    assert(en[key]?.trim() && zh[key]?.trim(), key)
  }
})

test('OCR is a separate action for each source and never a data source', () => {
  const ocr = operation('ocr')
  assert.deepEqual(ocr.execution, {adapter:'host', version:1, capability:'system', action:'ocr'})
  assert.deepEqual(ocr.availability, ['agent','view'])
  assert.deepEqual(ocr.output.required.sort(), ['confidence','ocr','page','text'])
  assert.deepEqual(page.actions.filter(a => a.operation === 'ocr').map(a => a.input), [
    {handle:'$state.fileA', page:'$state.pageA'}, {handle:'$state.fileB', page:'$state.pageB'}
  ])
})
