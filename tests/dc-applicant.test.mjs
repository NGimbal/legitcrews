import test from 'node:test'
import assert from 'node:assert/strict'
import { extractContractorFromApplicant as extract } from '../scripts/ingest/run-dc.mjs'

test('DC placeholders never hide the real applicant', () => {
  assert.deepEqual(extract('NULL  NULL; KARLEN  MURRAY', 'LETTY A LIMBACH TRUSTEE'), { name: 'KARLEN MURRAY', isOwner: false })
  assert.deepEqual(extract('NA  NA; MARGO RICKS', 'WOODHULL, ANNEMARIE'), { name: 'MARGO RICKS', isOwner: false })
  assert.deepEqual(extract('NULL NULL; JOHN WILLIAMS; ACME ROOFING LLC', 'SCOTT, P'), { name: 'ACME ROOFING LLC', isOwner: false })
})

test('a DC applicant that is only a placeholder or blank is unknown, not the owner', () => {
  assert.deepEqual(extract('NULL  NULL', 'SCOTT, P'), { name: null, isOwner: false })
  assert.deepEqual(extract('', 'SCOTT, P'), { name: null, isOwner: false })
  assert.deepEqual(extract(null, 'SCOTT, P'), { name: null, isOwner: false })
})

test('DC owners are still owners', () => {
  assert.equal(extract('NA NA; 1048 WISCONSIN LLC', '1048 WISCONSIN LLC').isOwner, true)
  assert.equal(extract('OWNER', 'SCOTT, P').isOwner, true)
})
