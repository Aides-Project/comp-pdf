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
