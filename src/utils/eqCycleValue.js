/**
 * 设备点检/保养规程 CycleValue 解析与序列化。
 * 格式（无前缀，多项英文逗号分隔）：
 * 日: 07:15,19:45
 * 周: 1-07:15,7-07:15
 * 月: 1-07:15,15-07:15
 * 季: 上-1-07:15,下-1-07:15
 * 年: 1-1-07:15,6-1-07:15
 */

export const CYCLE_KIND = {
  NONE: 'none',
  DAY: 'day',
  WEEK: 'week',
  MONTH: 'month',
  QUARTER: 'quarter',
  YEAR: 'year',
}

const WEEKDAY_LABELS = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日']
const QUARTER_PARTS = ['上', '中', '下']
const QUARTER_LABELS = { 上: '上旬', 中: '中旬', 下: '下旬' }

const TIME_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/

export function resolveCycleKind(typeText) {
  const t = String(typeText == null ? '' : typeText)
  if (!t || /无/.test(t)) return CYCLE_KIND.NONE
  if (/天|日/.test(t)) return CYCLE_KIND.DAY
  if (/周/.test(t)) return CYCLE_KIND.WEEK
  if (/季/.test(t)) return CYCLE_KIND.QUARTER
  if (/月/.test(t)) return CYCLE_KIND.MONTH
  if (/年/.test(t)) return CYCLE_KIND.YEAR
  return CYCLE_KIND.NONE
}

export function padTime(time) {
  const m = String(time || '').trim().match(TIME_RE)
  if (!m) return ''
  return `${String(m[1]).padStart(2, '0')}:${m[2]}`
}

function splitItems(raw) {
  return String(raw == null ? '' : raw)
    .trim()
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

function emptyRow(kind) {
  if (kind === CYCLE_KIND.DAY) return { time: '' }
  if (kind === CYCLE_KIND.WEEK) return { weekday: null, time: '' }
  if (kind === CYCLE_KIND.MONTH) return { day: null, time: '' }
  if (kind === CYCLE_KIND.QUARTER) return { part: null, day: null, time: '' }
  if (kind === CYCLE_KIND.YEAR) return { month: null, day: null, time: '' }
  return {}
}

export function createEmptyCycleRows(kind, count = 1) {
  if (kind === CYCLE_KIND.NONE) return []
  const n = Math.max(1, Number(count) || 1)
  return Array.from({ length: n }, () => emptyRow(kind))
}

export function parseCycleValue(raw, kind) {
  if (kind === CYCLE_KIND.NONE) return []
  const items = splitItems(raw)
  if (!items.length) return createEmptyCycleRows(kind, 1)

  return items.map((item) => {
    if (kind === CYCLE_KIND.DAY) {
      return { time: padTime(item) || item }
    }
    if (kind === CYCLE_KIND.WEEK) {
      const m = item.match(/^([1-7])-(.+)$/)
      return m
        ? { weekday: Number(m[1]), time: padTime(m[2]) || m[2] }
        : { weekday: null, time: padTime(item) || item }
    }
    if (kind === CYCLE_KIND.MONTH) {
      const m = item.match(/^(\d{1,2})-(.+)$/)
      return m
        ? { day: Number(m[1]), time: padTime(m[2]) || m[2] }
        : { day: null, time: padTime(item) || item }
    }
    if (kind === CYCLE_KIND.QUARTER) {
      const m = item.match(/^([上中下])-(\d{1,2})-(.+)$/)
      return m
        ? { part: m[1], day: Number(m[2]), time: padTime(m[3]) || m[3] }
        : { part: null, day: null, time: padTime(item) || item }
    }
    if (kind === CYCLE_KIND.YEAR) {
      const m = item.match(/^(\d{1,2})-(\d{1,2})-(.+)$/)
      return m
        ? { month: Number(m[1]), day: Number(m[2]), time: padTime(m[3]) || m[3] }
        : { month: null, day: null, time: padTime(item) || item }
    }
    return emptyRow(kind)
  })
}

export function serializeCycleValue(rows, kind) {
  if (kind === CYCLE_KIND.NONE) return ''
  const list = Array.isArray(rows) ? rows : []
  const parts = []
  list.forEach((row) => {
    if (!row) return
    const time = padTime(row.time)
    if (!time) return
    if (kind === CYCLE_KIND.DAY) {
      parts.push(time)
      return
    }
    if (kind === CYCLE_KIND.WEEK) {
      const wd = Number(row.weekday)
      if (wd >= 1 && wd <= 7) parts.push(`${wd}-${time}`)
      return
    }
    if (kind === CYCLE_KIND.MONTH) {
      const day = Number(row.day)
      if (day >= 1 && day <= 31) parts.push(`${day}-${time}`)
      return
    }
    if (kind === CYCLE_KIND.QUARTER) {
      const part = QUARTER_PARTS.includes(row.part) ? row.part : ''
      const day = Number(row.day)
      if (part && day >= 1 && day <= 31) parts.push(`${part}-${day}-${time}`)
      return
    }
    if (kind === CYCLE_KIND.YEAR) {
      const month = Number(row.month)
      const day = Number(row.day)
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        parts.push(`${month}-${day}-${time}`)
      }
    }
  })
  return parts.join(',')
}

export function formatCycleValueDisplay(raw, kind) {
  if (kind === CYCLE_KIND.NONE) return ''
  const rows = parseCycleValue(raw, kind)
  const labels = []
  rows.forEach((row) => {
    if (!row || !row.time) return
    const time = padTime(row.time) || row.time
    if (kind === CYCLE_KIND.DAY) {
      labels.push(time)
    } else if (kind === CYCLE_KIND.WEEK) {
      if (!(Number(row.weekday) >= 1 && Number(row.weekday) <= 7)) return
      labels.push(`${WEEKDAY_LABELS[row.weekday]} ${time}`)
    } else if (kind === CYCLE_KIND.MONTH) {
      if (!(Number(row.day) >= 1 && Number(row.day) <= 31)) return
      labels.push(`${row.day}号 ${time}`)
    } else if (kind === CYCLE_KIND.QUARTER) {
      if (!QUARTER_LABELS[row.part] || !(Number(row.day) >= 1 && Number(row.day) <= 31)) return
      labels.push(`${QUARTER_LABELS[row.part]}${row.day}号 ${time}`)
    } else if (kind === CYCLE_KIND.YEAR) {
      if (!(Number(row.month) >= 1 && Number(row.month) <= 12)) return
      if (!(Number(row.day) >= 1 && Number(row.day) <= 31)) return
      labels.push(`${row.month}月${row.day}日 ${time}`)
    }
  })
  return labels.join(',')
}

export function validateCycleRows(rows, kind) {
  if (kind === CYCLE_KIND.NONE) return { ok: true }
  const list = Array.isArray(rows) ? rows : []
  if (!list.length) return { ok: false, reason: 'empty' }
  for (let i = 0; i < list.length; i++) {
    const row = list[i]
    if (!padTime(row && row.time)) return { ok: false, reason: 'time', index: i }
    if (kind === CYCLE_KIND.WEEK) {
      const wd = Number(row.weekday)
      if (!(wd >= 1 && wd <= 7)) return { ok: false, reason: 'weekday', index: i }
    }
    if (kind === CYCLE_KIND.MONTH || kind === CYCLE_KIND.QUARTER || kind === CYCLE_KIND.YEAR) {
      const day = Number(row.day)
      if (!(day >= 1 && day <= 31)) return { ok: false, reason: 'day', index: i }
    }
    if (kind === CYCLE_KIND.QUARTER && !QUARTER_PARTS.includes(row.part)) {
      return { ok: false, reason: 'part', index: i }
    }
    if (kind === CYCLE_KIND.YEAR) {
      const month = Number(row.month)
      if (!(month >= 1 && month <= 12)) return { ok: false, reason: 'month', index: i }
    }
  }
  return { ok: true }
}

export function getWeekdayOptions() {
  return [1, 2, 3, 4, 5, 6, 7].map((v) => ({ value: v, label: WEEKDAY_LABELS[v] }))
}

export function getQuarterPartOptions() {
  return QUARTER_PARTS.map((v) => ({ value: v, label: QUARTER_LABELS[v] }))
}

export function getDayOptions() {
  return Array.from({ length: 31 }, (_, i) => {
    const v = i + 1
    return { value: v, label: `${v}号` }
  })
}

export function getMonthOptions() {
  return Array.from({ length: 12 }, (_, i) => {
    const v = i + 1
    return { value: v, label: `${v}月` }
  })
}
