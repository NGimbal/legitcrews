#!/usr/bin/env node
/**
 * Ingest Syracuse & Onondaga County Contractor License Rosters:
 * 1. City of Syracuse Licensed Electrical Contractors (Master / Restricted Electricians)
 * 2. City of Syracuse Licensed HVAC Contractors (Master HVAC Mech / Refrigeration)
 * 3. City of Syracuse Licensed Sprinkler Contractors (Class T Fire Suppression)
 * 4. Onondaga County WEP Master List of Licensed Plumbers
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { openDb, syncStateSources } from './db.mjs'
import { ingestNormalizedLicenses } from './pipeline.mjs'

const cleanPhone = raw => {
  const d = String(raw || '').replace(/\D+/g, '')
  if (d.length === 11 && d.startsWith('1')) return d.slice(1)
  return d.length === 10 ? d : null
}

const ROOT = resolve(import.meta.dirname, '../..')
const DATA_DIR = resolve(ROOT, 'data/syracuse-licenses')

function decodeHtml(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;/g, "'")
    .replace(/&#8211;/g, '-')
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseCityStateZip(line) {
  const m = String(line || '').trim().match(/^(.+?)[,\s]+([A-Z]{2}|NEW YORK)\s+(\d{5})(?:-\d{4})?$/i)
  if (!m) return { city: null, state: 'NY', zip: null }
  const st = m[2].toUpperCase() === 'NEW YORK' ? 'NY' : m[2].toUpperCase()
  return { city: m[1].replace(/,\s*$/, '').trim(), state: st, zip: m[3] }
}

function parseElectrical(md) {
  const blocks = md.split(/\n{2,}/)
  const records = []
  let currentSection = 'Master Electrician'
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i].trim()
    if (!b || b === '---') continue
    if (/^##\s+/.test(b)) {
      if (/RESTRICTED/i.test(b)) currentSection = 'Restricted Electrician'
      else if (/MASTER/i.test(b)) currentSection = 'Master Electrician'
      continue
    }
    const lines = b.split('\n').map(l => l.trim()).filter(Boolean)
    const licLineIdx = lines.findIndex(l => /License\s*-\s*#\s*(\d+)/i.test(l))
    if (licLineIdx < 1) continue
    const licMatch = lines[licLineIdx].match(/^(.*?License)\s*-\s*#\s*(\d+)/i)
    if (!licMatch) continue
    const header = lines[licLineIdx - 1]
    const parts = header.split(/\s+[–—-]\s+/)
    const businessName = parts[0].trim()
    const contactName = parts.length > 1 ? parts.slice(1).join(' - ').trim() : null
    const rest = lines.slice(licLineIdx + 1)
    let phone = null
    const addrLines = []
    for (const l of rest) {
      if (!phone && /\d{3}[-\s.]?\d{3}[-\s.]?\d{4}/.test(l)) {
        phone = cleanPhone(l)
      } else {
        addrLines.push(l)
      }
    }
    const csz = addrLines.length ? parseCityStateZip(addrLines[addrLines.length - 1]) : { city: 'Syracuse', state: 'NY', zip: null }
    const street = addrLines.length > 1 ? addrLines.slice(0, -1).join(', ') : null
    records.push({
      licenseNumber: `SYR-E-${licMatch[2]}`,
      licenseType: licMatch[1].trim() || currentSection,
      businessName,
      contactName,
      status: 'active',
      trades: ['electrical'],
      phone,
      address: street,
      city: csz.city || 'Syracuse',
      state: csz.state || 'NY',
      zip: csz.zip,
      locator: { row: records.length, license: licMatch[2] },
    })
  }
  return records
}

function parseHvac(md) {
  const records = []
  const chunks = md.split(/-{20,}/)
  for (const chunk of chunks) {
    const clean = chunk.replace(/```/g, '').replace(/\r/g, '\n').trim()
    if (!clean) continue
    // Match MASTER or LIMITED HVAC MECH + optional license number + business name + phone + owner name
    const m = clean.match(/((?:MASTER|LIMITED|RESTRICTED)\s+HVAC\s+MECH(?:\s+CLASS:\s*[^\n\d]+)?)\s+(?:(\d{2,6})\s+)?(.+?)\s+(\d{3}[\s-]\d{5,7})\s+([^\n]+)/i)
    if (!m) continue
    const licClass = m[1].replace(/\s+/g, ' ').trim()
    const licNum = (m[2] || '').trim()
    const businessName = m[3].trim()
    if (!businessName || /^FIRMS NAME/i.test(businessName)) continue
    const phone = cleanPhone(m[4])
    const afterPhone = m[5].trim()
    const afterIdx = clean.indexOf(m[4]) + m[4].length
    const tail = clean.slice(afterIdx).trim()
    const tailLines = tail.split('\n').map(l => l.trim()).filter(l => l && !/^(\d+\/\d+\/\d+|WEB033L|FIRMS NAME)/i.test(l))
    let contactName = null
    let address = null
    let csz = { city: 'Syracuse', state: 'NY', zip: null }
    if (tailLines.length >= 2) {
      contactName = tailLines[0]
      const last = tailLines[tailLines.length - 1]
      csz = parseCityStateZip(last)
      address = tailLines.length > 2 ? tailLines.slice(1, -1).join(', ') : null
    } else {
      const addrStart = afterPhone.search(/\s+\d+\s+[A-Z]/i)
      if (addrStart > 0) {
        contactName = afterPhone.slice(0, addrStart).trim()
        const addrFull = afterPhone.slice(addrStart).trim()
        csz = parseCityStateZip(addrFull)
        address = addrFull
      } else {
        contactName = afterPhone
      }
    }
    const slug = businessName.toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 16)
    const isLimited = /LIMITED/i.test(licClass)
    const isRefrig = /REFRIGER/i.test(licClass)
    records.push({
      licenseNumber: licNum ? `SYR-H-${licNum}` : `SYR-H-${slug}`,
      licenseType: isLimited
        ? (isRefrig ? 'Limited HVAC / Refrigeration' : 'Limited HVAC Mechanic')
        : (isRefrig ? 'Master HVAC / Refrigeration' : 'Master HVAC Mechanic'),
      businessName,
      contactName: contactName && contactName.length <= 60 ? contactName : null,
      status: 'active',
      trades: ['hvac'],
      phone,
      address,
      city: csz.city || 'Syracuse',
      state: csz.state || 'NY',
      zip: csz.zip,
      locator: { row: records.length, license: licNum || slug },
    })
  }
  return records
}

function parseSprinkler(md) {
  const records = []
  for (const line of md.split('\n')) {
    if (!line.startsWith('|')) continue
    const cols = line.split('|').slice(1, -1).map(c => c.trim())
    if (cols.length < 4 || /License Type/i.test(cols[1]) || /^---/.test(cols[0])) continue
    const licMatch = cols[1].match(/^(.*?License)\s*-\s*#\s*(\d+)/i)
    if (!licMatch) continue
    const nameParts = cols[0].split(/\s+[-–—]\s+/)
    const businessName = nameParts[0].trim()
    const contactName = nameParts.length > 1 ? nameParts.slice(1).join(' - ').trim() : null
    const addrParts = cols[2].split(/<br\s*\/?>/i).map(s => s.trim()).filter(Boolean)
    const csz = addrParts.length ? parseCityStateZip(addrParts[addrParts.length - 1]) : { city: 'Syracuse', state: 'NY', zip: null }
    const street = addrParts.length > 1 ? addrParts.slice(0, -1).join(', ') : null
    const phoneMatch = cols[3].match(/(\d{3}[-\s.]?\d{3}[-\s.]?\d{4})/)
    records.push({
      licenseNumber: `SYR-S-${licMatch[2]}`,
      licenseType: licMatch[1].trim() || 'Class T Fire Suppression',
      businessName,
      contactName,
      status: 'active',
      trades: ['fire-protection'],
      phone: phoneMatch ? cleanPhone(phoneMatch[1]) : null,
      address: street,
      city: csz.city || 'Syracuse',
      state: csz.state || 'NY',
      zip: csz.zip,
      locator: { row: records.length, license: licMatch[2] },
    })
  }
  return records
}

function parseOnondagaPlumbers(html) {
  const records = []
  const matches = html.matchAll(/<tr><td>([\s\S]*?)<\/td><td[^>]*>([\s\S]*?)<\/td><\/tr>/gi)
  for (const m of matches) {
    const businessName = decodeHtml(m[1])
    const phone = cleanPhone(decodeHtml(m[2]))
    if (!businessName || /^company|business|name/i.test(businessName)) continue
    const slug = businessName.toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 24)
    records.push({
      licenseNumber: `ONON-MP-${slug}`,
      licenseType: 'Master Plumber',
      businessName,
      status: 'active',
      trades: ['plumbing'],
      phone,
      city: 'Syracuse',
      state: 'NY',
      locator: { row: records.length, name: businessName },
    })
  }
  return records
}

async function main() {
  const { db } = openDb()
  syncStateSources(db, 'ny')

  // 1. Syracuse Electrical
  const elecJson = JSON.parse(readFileSync(resolve(DATA_DIR, 'electrical.json'), 'utf8'))
  const elecRecs = parseElectrical(elecJson.markdown || '')
  console.log(`Parsed ${elecRecs.length} Syracuse Electrical Contractors`)
  const elecOut = ingestNormalizedLicenses(db, {
    sourceId: 'ny-onondaga-syracuse-electricians',
    jurisdictionPath: 'ny/onondaga/syracuse',
    url: 'https://www.syr.gov/files/sharedassets/public/v/3/departments/codes/documents/electrical-contractor-list.pdf',
    extractorName: 'syr-electrical-pdf-v1',
    records: elecRecs,
  })
  console.log('  Syracuse Electrical:', elecOut)

  // 2. Syracuse HVAC
  const hvacJson = JSON.parse(readFileSync(resolve(DATA_DIR, 'hvac.json'), 'utf8'))
  const hvacRecs = parseHvac(hvacJson.markdown || '')
  console.log(`Parsed ${hvacRecs.length} Syracuse HVAC Contractors`)
  const hvacOut = ingestNormalizedLicenses(db, {
    sourceId: 'ny-onondaga-syracuse-heating-and-cooling',
    jurisdictionPath: 'ny/onondaga/syracuse',
    url: 'https://www.syr.gov/files/sharedassets/public/v/1/departments/codes/documents/2022licensedcontractorshvac.pdf',
    extractorName: 'syr-hvac-pdf-v1',
    records: hvacRecs,
  })
  console.log('  Syracuse HVAC:', hvacOut)

  // 3. Syracuse Sprinkler
  const sprJson = JSON.parse(readFileSync(resolve(DATA_DIR, 'sprinkler.json'), 'utf8'))
  const sprRecs = parseSprinkler(sprJson.markdown || '')
  console.log(`Parsed ${sprRecs.length} Syracuse Sprinkler Contractors`)
  const sprOut = ingestNormalizedLicenses(db, {
    sourceId: 'ny-onondaga-syracuse-sprinkler-contractors',
    jurisdictionPath: 'ny/onondaga/syracuse',
    url: 'https://syr.gov/Departments/Central-Permit-Office/Licensed-Sprinkler-Contractors',
    extractorName: 'syr-sprinkler-web-v1',
    records: sprRecs,
  })
  console.log('  Syracuse Sprinkler:', sprOut)

  // 4. Onondaga County Master Plumbers
  const plumbersHtml = readFileSync(resolve(DATA_DIR, 'plumbers.html'), 'utf8')
  const plumbRecs = parseOnondagaPlumbers(plumbersHtml)
  console.log(`Parsed ${plumbRecs.length} Onondaga County Master Plumbers`)
  const plumbOut = ingestNormalizedLicenses(db, {
    sourceId: 'ny-onondaga-plumber-list',
    jurisdictionPath: 'ny/onondaga',
    url: 'https://onondaga.gov/wep/plumbingcontrol/plumbing-plumberlist/',
    extractorName: 'onondaga-plumbers-html-v1',
    records: plumbRecs,
  })
  console.log('  Onondaga Plumbers:', plumbOut)
}

main().catch(err => { console.error(err); process.exit(1) })
