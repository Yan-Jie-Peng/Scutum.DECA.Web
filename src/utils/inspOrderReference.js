/** 首件检引用：按检验项目名称把来源明细对齐到当前 SIP */

export function normalizeInspItemName(name) {
  return String(name == null ? '' : name).trim()
}

function toInt(val) {
  const n = parseInt(val, 10)
  return Number.isNaN(n) ? 0 : n
}

function isNumericType(valueType) {
  return valueType == 2000 || valueType === '2000'
}

export function groupDetailColumns(details) {
  const map = new Map()
  ;(details || []).forEach((row) => {
    const id = row && row.SipInspItemId
    if (id == null || id === '') return
    if (!map.has(id)) {
      map.set(id, {
        SipInspItemId: id,
        InspItemName: row.InspItemName || row._InspItemName || '',
        InspItemSn: row.InspItemSn != null ? row.InspItemSn : (row._InspItemSn || 0),
        rows: []
      })
    }
    map.get(id).rows.push(row)
  })
  return Array.from(map.values()).sort((a, b) => {
    const sn = (a.InspItemSn || 0) - (b.InspItemSn || 0)
    if (sn !== 0) return sn
    return String(a.SipInspItemId).localeCompare(String(b.SipInspItemId))
  })
}

export function collectSampleSns(columns) {
  const set = new Set()
  ;(columns || []).forEach((col) => {
    ;(col.rows || []).forEach((row) => {
      const sn = Number(row.InspSn)
      if (Number.isFinite(sn) && sn >= 1) set.add(sn)
    })
  })
  return Array.from(set).sort((a, b) => a - b)
}

export function pairSipItems(targetItems, sourceColumns) {
  const buckets = new Map()
  ;(sourceColumns || []).forEach((col) => {
    const name = normalizeInspItemName(col.InspItemName)
    if (!name) return
    if (!buckets.has(name)) buckets.set(name, [])
    buckets.get(name).push(col)
  })
  const used = new Set()
  const unmatchedCurrent = []
  const pairs = []
  const sorted = (targetItems || []).slice().sort((a, b) => (a.InspItemSn || 0) - (b.InspItemSn || 0))
  sorted.forEach((item) => {
    const name = normalizeInspItemName(item && item.InspItemName)
    const queue = name ? (buckets.get(name) || []) : []
    const src = queue.find((col) => !used.has(col.SipInspItemId))
    if (!src) {
      if (name && !(buckets.get(name) || []).length) unmatchedCurrent.push(item.InspItemName)
      pairs.push({ item, source: null })
      return
    }
    used.add(src.SipInspItemId)
    pairs.push({ item, source: src })
  })
  const unmatchedSource = []
  ;(sourceColumns || []).forEach((col) => {
    if (used.has(col.SipInspItemId)) return
    const name = normalizeInspItemName(col.InspItemName)
    if (name) unmatchedSource.push(col.InspItemName)
  })
  return {
    pairs,
    unmatchedCurrent: uniqueNames(unmatchedCurrent),
    unmatchedSource: uniqueNames(unmatchedSource)
  }
}

function uniqueNames(list) {
  const seen = new Set()
  const out = []
  ;(list || []).forEach((name) => {
    const text = normalizeInspItemName(name)
    if (!text || seen.has(text)) return
    seen.add(text)
    out.push(text)
  })
  return out
}

/**
 * 生成挂到当前 SIP 项目上的明细。
 * 每个项目只保留来源里该项目自己的样本行（条数不同才能被 countGroups 分开）；
 * 对不上的项目不造空行。
 */
export function buildReferenceDetailRows(targetItems, sourceColumns) {
  const sns = collectSampleSns(sourceColumns)
  const { pairs, unmatchedCurrent, unmatchedSource } = pairSipItems(targetItems, sourceColumns)
  const details = []
  pairs.forEach(({ item, source }) => {
    if (!source || !(source.rows || []).length) return
    const itemSns = collectSampleSns([source])
    const bySn = {}
    ;(source.rows || []).forEach((row) => {
      const sn = Number(row.InspSn)
      if (Number.isFinite(sn)) bySn[sn] = row
    })
    itemSns.forEach((sn) => {
      const srcRow = bySn[sn]
      if (!srcRow) return
      const valueType = item.ValueType != null ? item.ValueType : (srcRow.ValueType != null ? srcRow.ValueType : srcRow._ValueType)
      let inspItemValue = srcRow.InspItemValue
      let inspResult = toInt(srcRow.InspResult) || 0
      if (inspItemValue == null || inspItemValue === '') {
        inspItemValue = isNumericType(valueType) ? null : ''
      }
      const rawKey = item.IsKey != null ? item.IsKey : (srcRow.IsKey != null ? srcRow.IsKey : srcRow._IsKey)
      details.push({
        InspSn: sn,
        InventorySn: srcRow.InventorySn != null && srcRow.InventorySn !== '' ? String(srcRow.InventorySn) : String(sn),
        SipInspItemId: item.SipInspItemId,
        InspItemName: item.InspItemName || '',
        InspItemValue: inspItemValue,
        InspResult: inspResult,
        IsKey: rawKey == null ? true : (rawKey === true || rawKey === 1 || rawKey === '1'),
        ValueType: valueType
      })
    })
  })
  return { details, unmatchedCurrent, unmatchedSource, sns }
}
