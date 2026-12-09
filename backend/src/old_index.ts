// src/index.js
import { Hono } from 'hono'

const app = new Hono()

// config (unchanged)
let answer_idx = 0
const inori_age = 13
const compare_columns = new Set([
  "Highest Known Jump",
  "Highest Known Score",
  "First Appearance",
  "Birthday",
  "Highest Known Jump Combo",
  "Age"
])

/* --- Helpers for D1 --- */
/**
 * readFirstTableDB(d1)
 *  - d1 is the D1 binding (e.g. c.env.CHARACTER_STATS_DB)
 *  - returns: { rows: Array<Object>, table: string|null, columns: Array<string> }
 */
async function readFirstTableDB(db) {
  const tablesRes = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;").all()
  const tables = (tablesRes?.results || []).map(r => r.name).filter(name => !name.startsWith('_cf_'))
  if (!tables.length) return { rows: [], table: null, columns: [] }

  const table = tables[0]
  const rowsRes = await db.prepare(`SELECT * FROM "${table}"`).all()
  const rows = rowsRes?.results || []

  const colsRes = await db.prepare(`PRAGMA table_info("${table}")`).all()
  const columns = (colsRes?.results || []).map(r => r.name)
  return { rows, table, columns }
}


async function writeTableDB(db, tableName, rows) {
  // read existing columns (D1 returns { results: [...] })
  const existingColsRes = await db.prepare(`PRAGMA table_info("${tableName}")`).all()
  const existingColumns = (existingColsRes?.results || []).map(r => r.name)

  const incomingCols = rows.length ? Object.keys(rows[0]) : []

  if (!existingColumns.length && incomingCols.length === 0) {
    console.log(`writeTableDB: no existing table and no rows for "${tableName}" — nothing to do.`)
    return
  }

  let needCreate = false
  if (!existingColumns.length) {
    needCreate = true
  } else {
    const sameLength = existingColumns.length === incomingCols.length
    const sameNames = sameLength && existingColumns.every((c, i) => c === incomingCols[i])
    if (!sameNames) {
      await db.prepare(`DROP TABLE IF EXISTS "${tableName}"`).run()
      needCreate = true
    } else {
      await db.prepare(`DELETE FROM "${tableName}"`).run()
    }
  }

  if (needCreate) {
    if (incomingCols.length === 0) {
      return
    }
    const createCols = incomingCols.map(c => `"${c}" TEXT`).join(', ')
    await db.prepare(`CREATE TABLE IF NOT EXISTS "${tableName}" (${createCols})`).run()
  }

  if (rows.length === 0) {
    return
  }

  const cols = incomingCols
  const placeholders = cols.map(_ => '?').join(', ')
  const insertSQL = `INSERT INTO "${tableName}" (${cols.map(c => `"${c}"`).join(',')}) VALUES (${placeholders})`
  const insertStmt = db.prepare(insertSQL)

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const it = rows[rowIndex]

    // Convert undefined -> null, ensure primitive types
    const vals = cols.map(c => {
      const v = it[c]
      if (v === undefined) return null
      // If the value is an object or array, convert to JSON string so binding count is correct
      if (typeof v === 'object' && v !== null) return JSON.stringify(v)
      return v
    })

    try {
      // Use bind(...) then run() — more reliable with D1/miniflare in some versions
      await insertStmt.bind(...vals).run()
    } catch (err) {
      console.error(`writeTableDB: failed inserting into "${tableName}"`, {
        sql: insertSQL,
        values: vals,
        error: err?.message ?? err
      })
      throw err
    }
  }

}



/* date helpers: parse and format dd-mm-YYYY HH:MM:SS in timezone +7 */
function pad(n){ return n.toString().padStart(2,'0') }

function parseDDMMYYYY_HHMMSS(s) {
  // s = 'dd-mm-YYYY HH:MM:SS'
  const [dmy, hms] = s.split(' ')
  const [d, m, y] = dmy.split('-').map(Number)
  const [H, M, S] = hms.split(':').map(Number)
  // create Date in UTC equivalent to local +7 by subtracting 7 hours
  const date = new Date(Date.UTC(y, m-1, d, H-7, M, S))
  return date
}

/* --- CORS middleware (dynamic origin) --- */
app.use('*', async (c, next) => {
  const origin = c.req.header('Origin')
  const allowedOrigins = [
    'https://medalistdle.netlify.app',
    'http://127.0.0.1:5500',
    'http://localhost:5500'
  ]

  if (allowedOrigins.includes(origin)) {
    c.header('Access-Control-Allow-Origin', origin)
  }

  c.header('Access-Control-Allow-Credentials', 'true')
  c.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  c.header('Access-Control-Allow-Headers', 'Content-Type,Authorization')

  if (c.req.method === 'OPTIONS') {
    return c.text('', 204)
  }

  await next()
})


/* map_value (unchanged logic) */
function map_value(col, value) {
  if (value === 'none') return 0
  if (col === "Highest Known Jump") {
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
  } else if (col === "Highest Known Score") {
    const num = Number(value)
    return Number.isNaN(num) ? 0 : num
  } else if (col === "First Appearance") {
    let i = value.length
    while (i > 0 && /\d/.test(value[i-1])) i--
    if (i === value.length) {
      console.warn('No integer value in appearance')
      return 0
    }
    const suffix = value.slice(i)
    return Number(suffix) || 0
  } else if (col === "Birthday") {
    const [day, month] = value.split('/').map(Number)
    const encoded = (month || 0) + ((day || 0) / 100)
    return encoded
  } else if (col === "Highest Known Jump Combo") {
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

/* --- Helper to load and normalize character DB rows from D1 binding --- */
async function loadCharacterDb(d1binding) {
  const { rows: characterRows, columns: characterColumns } = await readFirstTableDB(d1binding)
  let character_db = characterRows.map(r => ({ ...r })) // shallow copy
  // rename "Age relative to Inori" => "Age" when present
  if (characterColumns.includes("Age Relative To Inori")) {
    const ageColIndex = characterColumns.indexOf("Age Relative To Inori");
    characterColumns[ageColIndex] = "Age"; // rename column in place

    character_db = character_db.map(r => {
      const newRow = {};
      characterColumns.forEach(col => {
        if (col === "Age") {
          newRow[col] = r["Age Relative To Inori"];
        } else {
          newRow[col] = r[col];
        }
      });
      return newRow;
    });
  }


  // apply change_age (add inori_age)
  character_db = character_db.map(r => {
    const ageVal = r["Age"]
    const parsed = parseInt(ageVal, 10)
    if (!Number.isNaN(parsed)) {
      r["Age"] = String(parsed + inori_age)
    }
    return r
  })

  // lowercased copy of values (keys stay same)
  const character_db_lower = character_db.map(row => {
    const out = {}
    for (const k in row) {
      const v = row[k]
      out[k] = typeof v === 'string' ? v.toLowerCase() : v
    }
    return out
  })

  // ensure Character exists always
  return { character_db, character_db_lower }
}

/* --- /start route: uses DAY_DATA_DB and CHARACTER_STATS_DB D1 bindings --- */
app.get('/start', async (c) => {
  try {
    const dayDb = c.env.DAY_DATA_DB
    const charDb = c.env.CHARACTER_STATS_DB
    const { rows: dayRows, table: dayTable } = await readFirstTableDB(dayDb)
    if (!dayTable || dayRows.length === 0) {
      console.log('DB has no tables or is empty.')
      return c.json({ error: 'no day data' }, 500)
    }
    const { character_db, character_db_lower } = await loadCharacterDb(charDb)
    if (!character_db.length) {
      console.log('Character DB empty.')
      return c.json({ error: 'no character data' }, 500)
    }

    const firstRow = dayRows[0]
    const relevant_count = dayRows[2]['data']
    const first_time_str = firstRow['time']
    const first_time = parseDDMMYYYY_HHMMSS(first_time_str) // JS Date (UTC adjusted)
    const now = new Date()
    const firstVT = new Date(first_time.getTime() + 7 * 60 * 60 * 1000)
    const nowVT = new Date(now.getTime() + 7 * 60 * 60 * 1000)

    let answer_idx = Number(firstRow['data'] || 0)
    if (
      firstVT.getUTCFullYear() !== nowVT.getUTCFullYear() ||
      firstVT.getUTCMonth() !== nowVT.getUTCMonth() ||
      firstVT.getUTCDate() !== nowVT.getUTCDate()
    ) {
      answer_idx = Math.floor(Math.random() * relevant_count)
      dayRows[0]['data'] = String(answer_idx)
      // update time to now vietnam time formatted dd-mm-YYYY HH:MM:SS
      const nowForFormat = new Date(now.getTime() + 7 * 60 * 60 * 1000)
      const yyyy = nowForFormat.getUTCFullYear()
      const mm = pad(nowForFormat.getUTCMonth() + 1)
      const dd = pad(nowForFormat.getUTCDate())
      const HH = pad(nowForFormat.getUTCHours())
      const MM = pad(nowForFormat.getUTCMinutes())
      const SS = pad(nowForFormat.getUTCSeconds())
      dayRows[0]['time'] = `${dd}-${mm}-${yyyy} ${HH}:${MM}:${SS}`
      await writeTableDB(dayDb, dayTable, dayRows)
    }

    // --- Calculate milliseconds until next Vietnam midnight ---
    const nextMidnightVT = new Date(nowVT)
    nextMidnightVT.setUTCHours(0, 0, 0, 0)
    nextMidnightVT.setUTCDate(nextMidnightVT.getUTCDate() + 1)
    const ms_until_next_day = nextMidnightVT - nowVT

    return c.json({
      columns: Object.keys(character_db[0] || {}),
      characters_name: character_db.map(r => r['Character']),
      ms_until_next_day
    })
  } catch (e) {
    console.error(e)
    return c.json({ error: e.message }, 500)
  }
})


/* --- /correct route --- */
app.get('/correct', async (c) => {
  try {
    const dayDb = c.env.DAY_DATA_DB
    const { rows: dayRows, table: dayTable } = await readFirstTableDB(dayDb)
    if (!dayTable || dayRows.length === 0) {
      console.log('DB has no tables or is empty.')
      return c.json({ error: 'no day data' }, 500)
    }
    // ensure row 1 exists
    if (dayRows.length < 2) {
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

    await writeTableDB(dayDb, dayTable, dayRows)
    return c.json({ 
      guess_count: Number(guess_count),
      guess_date: `${dd}/${mm}/${yyyy}`
     })
  } catch (e) {
    console.error(e)
    return c.json({ error: e.message }, 500)
  }
})

/* --- /guess route --- */
app.post('/guess', async (c) => {
  try {
    const body = await c.req.json()
    let guess = (body.guess || '').trim()
    if (!guess.replace(/\s/g,'').match(/^[A-Za-z]+$/)) {
      return c.json({ result: 'invalid' })
    }
    guess = guess.toLowerCase()

    // load character database fresh from D1
    const { character_db, character_db_lower } = await loadCharacterDb(c.env.CHARACTER_STATS_DB)
    // load answer index from day DB
    const { rows: dayRows } = await readFirstTableDB(c.env.DAY_DATA_DB)
    if (!dayRows.length) return c.json({ result: 'invalid', error: 'no day row' })
    answer_idx = Number(dayRows[0]['data'] || 0)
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

    // for compare_columns, compute map_value and set 'lower'/'higher'/'true'/'unknown'
    const cols = Object.keys(character_db_lower[0] || {})
    for (const col of cols) {
      if (compare_columns.has(col)) {
        const answer_value = String(answer_row[col] ?? '')
        const guess_value = String(guess_row[col] ?? '')
        const answer_score = map_value(col, answer_value)
        const guess_score = map_value(col, guess_value)
        const col_idx = cols.indexOf(col)
        if (answer_score == guess_score) {
          comparison[col_idx] = 'true'
        } 
        else if (answer_score == 0 || guess_score == 0) {
          comparison[col_idx] = 'unknown'
        }
        else if (answer_score < guess_score) {
          comparison[col_idx] = 'lower'
        }
        else {
          comparison[col_idx] = 'higher'
        } 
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
