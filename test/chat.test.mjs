import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, cpSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import manifest from '../component/component.json' with {type:'json'}
import page from '../component/views/pages.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import contracts from './fixtures/contracts-chat.json' with {type:'json'}

const cli = (...args) => JSON.parse(execFileSync(process.execPath,
  [process.env.AIDES_COMPONENT_CLI, ...args, '--json'], {stdio:'pipe'}))

test('chat cites original pages and separates text-layer inspection from explicit local OCR', () => {
  assert.equal(manifest.minAidesVersion, '0.8.3')
  assert.deepEqual(manifest.views.find(v => v.id === 'pages').requires, ['connector:pdf'])
  assert.deepEqual(page.chat, [
    {mode:'summary', connector:'pdf', operation:'inspect', layout:'table',
      fields:['result.pages.page', 'result.pages.hasText']},
    {mode:'summary', connector:'pdf', operation:'ocr', layout:'list',
      fields:['page', 'ocr', 'confidence']}
  ])
  const [inspection, empty, scan] = contracts
  assert.deepEqual(inspection.output.result.pages.map(p => p.page), [7, 2])
  assert.deepEqual(inspection.output.result.pages.map(p => p.hasText), [false, true])
  assert.deepEqual(empty.output.result.pages, [])
  assert.equal(scan.output.page, inspection.output.result.pages[0].page)
  assert.equal(scan.output.ocr, true)
  cli('test', 'component', 'test/fixtures/contracts-chat.json')
})

test('both languages identify the original page, local recognition, text layer and empty results', () => {
  const columns = page.layout.find(n => n.type === 'result' && n.action === 'ocra').columns
  for (const [language, original, local, empty] of [
    [en, 'Original page', 'Local OCR', /No PDF pages/], [zh, '原件页码', '本机 OCR', /没有可显示/]
  ]) {
    assert.equal(language['field.page'], original)
    assert.ok(language['field.hasText'])
    assert.equal(language[columns.page.label.slice(6)], original)
    assert.equal(language[columns.ocr.label.slice(6)], local)
    assert.ok(language[columns.confidence.label.slice(6)])
    assert.match(language[page.emptyState.slice(6)], empty)
  }
})

test('rejects view-only previews, automatic actions, undeclared fields and older hosts', t => {
  const dir = mkdtempSync(join(tmpdir(), 'pdf-chat-'))
  t.after(() => rmSync(dir, {recursive:true, force:true}))
  cpSync(new URL('../component/', import.meta.url), dir, {recursive:true})
  const validate = () => cli('validate', dir)
  const writePage = value => writeFileSync(join(dir, 'views/pages.json'), JSON.stringify(value))
  validate()
  for (const change of [
    {operation:'thumbnail', fields:['name']}, {operation:'proof', fields:['name']},
    {onOpen:'ocra'}, {fields:['result.pages.handle']}, {fields:['result.pages']},
    {connector:'other'}
  ]) {
    writePage({...page, chat:[{...page.chat[0], ...change}]})
    assert.throws(validate, e => JSON.parse(e.stderr).field.includes('#/chat'))
  }
  writePage(page)
  writeFileSync(join(dir, 'component.json'), JSON.stringify({...manifest, minAidesVersion:'0.8.2'}))
  assert.throws(validate, e => JSON.parse(e.stderr).code === 'version')
})
