#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { globSync } from 'node:fs'

const dir = process.argv[2] || 'data/ny-chunks'
const files = globSync(`${dir}/chunk-*.sql`).sort()
console.log(`Uploading ${files.length} SQL chunks to remote Cloudflare D1 (legitcrews)...`)

for (let i = 0; i < files.length; i++) {
  const f = files[i]
  const t0 = Date.now()
  let lastErr
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      execFileSync('npx', ['wrangler', 'd1', 'execute', 'legitcrews', '--remote', '--yes', `--file=${f}`], { stdio: 'pipe' })
      lastErr = null
      break
    } catch (err) {
      lastErr = err
      if (attempt < 3) {
        console.log(`  [${i + 1}/${files.length}] retry ${attempt}/2 for ${f}...`)
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000 * attempt)
      }
    }
  }
  if (lastErr) throw lastErr
  console.log(`  [${i + 1}/${files.length}] OK ${f} (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
}
console.log('All chunks uploaded to remote Cloudflare D1!')
