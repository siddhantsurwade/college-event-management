import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const dir = 'dist-demo'
const files = readdirSync(dir, { recursive: true }).filter(name => /\.(js|html|css|map)$/i.test(name))
const source = files.map(name => readFileSync(join(dir, name), 'utf8')).join('\n')
assert.ok(source.includes('ai-ml-workshop-2026'), 'Missing sample catalog')
assert.doesNotMatch(source, /supabase|auth\/v1|sb_publishable_|sb_secret_|eyJhbGci|signInWithPassword/i,
  'Unexpected backend code found in the demo')
assert.doesNotMatch(readFileSync(join(dir, 'index.html'), 'utf8'), /(?:href|src)="\//,
  'Static assets must work under a project subdirectory')
console.log('Checked student demo assets and sample data.')
