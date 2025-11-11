// src/index.js
import { Hono } from 'hono'
import fs from 'fs'
import Database from 'better-sqlite3'

const app = new Hono()

// paths (same as your Python)
const day_data_path = './day_data.db'
const character_db_path = './character_stats.db'

// config
let answer_idx = 0
const inori_age = 13
const compare_columns = new Set([
  "Highest known jump",
  "Highest known score",
  "First appearance",
  "Birthday",
  "Highest known jump combo",
  "Age"
])

// helpers
function openDb(path) {
  if (!fs.existsSync(path)) {
    throw new Error(`DB not found: ${path}`)
  }
  return new Database(path, { readonly: false })
}

function readFirstTable(dbPath) {
  const db = openDb(dbPath)
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;").all().map(r => r.name)
  if (!tables.length) {
    db.close()
    return { rows: [], table: null, columns: [] }
  }
  const table = tables[0]
  const rows = db.prepare(`SELECT * FROM "${table}"`).all()
  const columns = db.prepare(`PRAGMA table_info("${table}")`).all().map(r => r.name)
  db.close()
  return { rows, table, columns }
}

function writeTable(dbPath, tableName, rows) {
  // simple "replace table" approach: drop & create from rows schema
  // For simplicity we replace the entire table by deleting and inserting
  const db = openDb(dbPath)
  const existingColumns = db.prepare(`PRAGMA table_info("${tableName}")`).all().map(r => r.name)
  // If table doesn't exist, create using keys from rows[0]
  if (!existingColumns.length) {
    if (rows.length === 0) {
      db.close()
      return
    }
    const cols = Object.keys(rows[0])
    // create simple text columns - this mirrors CSV-like behavior
    const createCols = cols.map(c => `"${c}" TEXT`).join(', ')
    db.prepare(`CREATE TABLE IF NOT EXISTS "${tableName}" (${createCols})`).run()
  } else {
    // replace behaviour: remove all rows
    db.prepare(`DELETE FROM "${tableName}"`).run()
  }

  if (rows.length === 0) {
    db.close()
    return
  }
  const cols = Object.keys(rows[0])
  const placeholders = cols.map(_ => '?').join(', ')
  const insertStmt = db.prepare(`INSERT INTO "${tableName}" (${cols.map(c=>`"${c}"`).join(',')}) VALUES (${placeholders})`)
  const insertMany = db.transaction((items) => {
    for (const it of items) {
      insertStmt.run(cols.map(c => it[c]))
    }
  })
  insertMany(rows)
  db.close()
}

// read character DB and prepare lower-cased copy
const { rows: characterRows, columns: characterColumns } = readFirstTable(character_db_path)
let character_db = characterRows.map(r => ({ ...r })) // array of objects
// rename column if exists
if (characterColumns.includes("Age relative to Inori")) {
  character_db = character_db.map(r => {
    r["Age"] = r["Age relative to Inori"]
    delete r["Age relative to Inori"]
    return r
  })
}
// apply change_age
character_db = character_db.map(r => {
  const ageVal = r["Age"]
  const parsed = parseInt(ageVal, 10)
  if (!Number.isNaN(parsed)) {
    r["Age"] = String(parsed + inori_age)
  }
  return r
})
// lowercased copy
const character_db_lower = character_db.map(row => {
  const out = {}
  for (const k in row) {
    const v = row[k]
    out[k] = typeof v === 'string' ? v.toLowerCase() : v
  }
  return out
})

/* date helpers: parse and format dd-mm-YYYY HH:MM:SS in timezone +7 */
function pad(n){ return n.toString().padStart(2,'0') }
function formatVietnam(now) {
  const y = now.getUTCFullYear()
  const m = pad(now.getUTCMonth() + 1)
  const d = pad(now.getUTCDate())
  const HH = pad(now.getUTCHours())
  const MM = pad(now.getUTCMinutes())
  const SS = pad(now.getUTCSeconds())
  // We will construct local time for +7 by adding 7 hours to UTC
  return `${d}-${m}-${y} ${HH}:${MM}:${SS}`
}
function parseDDMMYYYY_HHMMSS(s) {
  // s = 'dd-mm-YYYY HH:MM:SS'
  const [dmy, hms] = s.split(' ')
  const [d, m, y] = dmy.split('-').map(Number)
  const [H, M, S] = hms.split(':').map(Number)
  // create Date in UTC equivalent to local +7 by subtracting 7 hours
  const date = new Date(Date.UTC(y, m-1, d, H-7, M, S))
  return date
}

/* Endpoints */

// Basic CORS middleware (allowing the same origins as your original app)
// apply before any route
app.use('*', async (c, next) => {
  // set CORS headers for both preflight and actual responses
  c.header('Access-Control-Allow-Origin', 'http://localhost:5500')
  c.header('Access-Control-Allow-Credentials', 'true')
  c.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  c.header('Access-Control-Allow-Headers', 'Content-Type,Authorization')

  // If preflight, respond here — don't call next()
  if (c.req.method === 'OPTIONS') {
    // 204 No Content is common for preflight responses
    return c.text('', 204)
  }

  // otherwise continue to route handlers
  await next()
})


app.get('/start', (c) => {
  try {
    const { rows: dayRows, table: dayTable } = readFirstTable(day_data_path)
    if (!dayTable || dayRows.length === 0) {
      console.log('DB has no tables or is empty.')
      return c.json({ error: 'no day data' }, 500)
    }

    const firstRow = dayRows[0]
    const first_time_str = firstRow['time']
    const first_time = parseDDMMYYYY_HHMMSS(first_time_str) // JS Date (UTC adjusted)
    const now = new Date() // current time (UTC)
    // to compare dates in Vietnam timezone, add 7 hours to UTC, then compare date parts
    const firstVT = new Date(first_time.getTime() + 7*60*60*1000)
    const nowVT = new Date(now.getTime() + 7*60*60*1000)

    answer_idx = Number(firstRow['data'] || 0)
    if (firstVT.getUTCFullYear() !== nowVT.getUTCFullYear() ||
        firstVT.getUTCMonth() !== nowVT.getUTCMonth() ||
        firstVT.getUTCDate() !== nowVT.getUTCDate()) {

      answer_idx = Math.floor(Math.random() * character_db.length)
      dayRows[0]['data'] = String(answer_idx)
      // update time to now vietnam time formatted dd-mm-YYYY HH:MM:SS
      const nowForFormat = new Date(now.getTime() + 7*60*60*1000)
      const yyyy = nowForFormat.getUTCFullYear()
      const mm = pad(nowForFormat.getUTCMonth() + 1)
      const dd = pad(nowForFormat.getUTCDate())
      const HH = pad(nowForFormat.getUTCHours())
      const MM = pad(nowForFormat.getUTCMinutes())
      const SS = pad(nowForFormat.getUTCSeconds())
      dayRows[0]['time'] = `${dd}-${mm}-${yyyy} ${HH}:${MM}:${SS}`

      writeTable(day_data_path, dayTable, dayRows)
    }

    return c.json({
      columns: Object.keys(character_db[0] || {}),
      characters_name: character_db.map(r => r['Character'])
    })
  } catch (e) {
    console.error(e)
    return c.json({ error: e.message }, 500)
  }
})

app.get('/correct', (c) => {
  try {
    const { rows: dayRows, table: dayTable } = readFirstTable(day_data_path)
    if (!dayTable || dayRows.length === 0) {
      console.log('DB has no tables or is empty.')
      return c.json({ error: 'no day data' }, 500)
    }
    // uses row index 1 in original code
    if (dayRows.length < 2) {
      // create second row if missing
      while (dayRows.length < 2) {
        dayRows.push({ time: '01-01-1970 00:00:00', data: '0' })
      }
    }
    const first_time_str = dayRows[1]['time']
    const first_time = parseDDMMYYYY_HHMMSS(first_time_str)
    const now = new Date()
    const firstVT = new Date(first_time.getTime() + 7*60*60*1000)
    const nowVT = new Date(now.getTime() + 7*60*60*1000)

    let guess_count = Number(dayRows[1]['data'] || 0)
    if (firstVT.getUTCFullYear() !== nowVT.getUTCFullYear() ||
        firstVT.getUTCMonth() !== nowVT.getUTCMonth() ||
        firstVT.getUTCDate() !== nowVT.getUTCDate()) {
      guess_count = 0
    }
    guess_count += 1
    dayRows[1]['data'] = String(guess_count)
    const nowForFormat = new Date(now.getTime() + 7*60*60*1000)
    const yyyy = nowForFormat.getUTCFullYear()
    const mm = pad(nowForFormat.getUTCMonth() + 1)
    const dd = pad(nowForFormat.getUTCDate())
    const HH = pad(nowForFormat.getUTCHours())
    const MM = pad(nowForFormat.getUTCMinutes())
    const SS = pad(nowForFormat.getUTCSeconds())
    dayRows[1]['time'] = `${dd}-${mm}-${yyyy} ${HH}:${MM}:${SS}`

    writeTable(day_data_path, dayTable, dayRows)
    return c.json({ guess_count: Number(guess_count) })
  } catch (e) {
    console.error(e)
    return c.json({ error: e.message }, 500)
  }
})

function map_value(col, value) {
  if (value === 'none') return 0
  if (col === "Highest known jump") {
    const jump_list = [
      "single toe loop","single salchow","single loop","single flip","single lutz","single axel",
      "double toe loop","double salchow","double loop","double flip","double lutz","double axel",
      "triple toe loop","triple salchow","triple loop","triple flip","triple lutz","triple axel",
      "quadruple toe loop","quadruple salchow","quadruple loop","quadruple flip","quadruple lutz","quadruple axel"
    ]
    const idx = jump_list.indexOf(value)
    if (idx >= 0) return idx
    console.warn(`Unknown value ${value}`)
    return 0
  } else if (col === "Highest known score") {
    const num = Number(value)
    return Number.isNaN(num) ? 0 : num
  } else if (col === "First appearance") {
    // take trailing digits
    let i = value.length
    while (i > 0 && /\d/.test(value[i-1])) i--
    if (i === value.length) {
      console.warn('No integer value in appearance')
      return 0
    }
    const suffix = value.slice(i)
    return Number(suffix) || 0
  } else if (col === "Birthday") {
    // value = "dd/mm"
    const [day, month] = value.split('/').map(Number)
    const encoded = (month || 0) + ((day || 0) / 100)
    return encoded
  } else if (col === "Highest known jump combo") {
    const jump_list = {
      "eu": 0.5,"1t": 0.4,"1s": 0.4,"1lo": 0.5,"1f": 0.5,"1lz": 0.6,"1a": 1.1,
      "2t": 1.3,"2s": 1.3,"2lo": 1.7,"2f": 1.8,"2lz": 2.1,"2a": 3.3,
      "3t": 4.2,"3s": 4.3,"3lo": 4.9,"3f": 5.5,"3lz": 5.9,"3a": 8.0,
      "4t": 9.5,"4s": 9.7,"4lo": 10.5,"4f": 11.0,"4lz": 11.5,"4a": 12.5
    }
    const parts = value.split('+').map(p => p.trim())
    let total = 0
    for (const part of parts) {
      if (part in jump_list) total += jump_list[part]
      else throw new Error(`Unknown part: ${part}`)
    }
    return total
  } else if (col === "Age") {
    const num = Number(value)
    return Number.isNaN(num) ? 0 : num
  }
  return 0
}

app.post('/guess', async (c) => {
  try {
    const body = await c.req.json()
    let guess = (body.guess || '').trim()
    if (!guess.replace(/\s/g,'').match(/^[A-Za-z]+$/)) {
      return c.json({ result: 'invalid' })
    }
    guess = guess.toLowerCase()

    const characters_lower = character_db_lower.map(r => r['Character'])
    const matchIndex = characters_lower.indexOf(guess)
    if (matchIndex === -1) {
      return c.json({ result: 'invalid' })
    }
    const matched_row = character_db[matchIndex]
    const row_dict = {}
    for (const col of Object.keys(matched_row)) row_dict[col] = String(matched_row[col] ?? '')

    const answer_row = character_db_lower[answer_idx]
    const guess_row = character_db_lower[matchIndex]

    // initial comparison: strict equality (true/false -> 'true'/'false')
    const comparison = Object.keys(character_db_lower[0] || {}).map((col) => (answer_row[col] === guess_row[col]) ? 'true' : 'false')

    // for compare_columns, compute map_value and set 'lower'/'higher'/'true'
    const cols = Object.keys(character_db_lower[0] || {})
    for (const col of cols) {
      if (compare_columns.has(col)) {
        const answer_value = String(answer_row[col] ?? '')
        const guess_value = String(guess_row[col] ?? '')
        const answer_score = map_value(col, answer_value)
        const guess_score = map_value(col, guess_value)
        const col_idx = cols.indexOf(col)
        if (answer_score < guess_score) comparison[col_idx] = 'lower'
        else if (answer_score > guess_score) comparison[col_idx] = 'higher'
        else comparison[col_idx] = 'true'
      }
    }

    return c.json({
      result: 'valid',
      character_data: row_dict,
      guess_comparison: comparison
    })
  } catch (e) {
    console.error(e)
    return c.json({ result: 'invalid', error: e.message })
  }
})

export default app
