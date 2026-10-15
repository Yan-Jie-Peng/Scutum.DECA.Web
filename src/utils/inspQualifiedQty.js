/** 打印模板：非必检且无结果时填写（默认）；自动组手工线等可用 N/A */
export const OPTIONAL_EMPTY_TEXT = 'NA'
export const OPTIONAL_EMPTY_TEXT_SLASH = 'N/A'

/** 必检：IsKey 为真；缺省按非必检（调用方合并 SIP 时应补默认必检） */
export function isRiskInspItem(item) {
  if (!item) return true
  const v = item.IsKey != null ? item.IsKey : item._IsKey
  return v === true || v === 1 || v === '1'
}

/**
 * 展示值为空且明细（或单项）均为非必检时，填 emptyText（默认 NA）；否则原样返回。
 * @param {string|number|null|undefined} display
 * @param {object|object[]} detailsOrItem 明细或明细列表（需带 IsKey/_IsKey）
 * @param {string} [emptyText]
 */
export function fillOptionalNa(display, detailsOrItem, emptyText) {
  if (display != null && String(display) !== '') return display
  const list = Array.isArray(detailsOrItem)
    ? detailsOrItem.filter(Boolean)
    : (detailsOrItem ? [detailsOrItem] : [])
  if (!list.length) return display == null ? '' : String(display)
  const fill = emptyText != null && String(emptyText) !== '' ? String(emptyText) : OPTIONAL_EMPTY_TEXT
  if (list.every((d) => !isRiskInspItem(d))) return fill
  return display == null ? '' : String(display)
}

function toInt(val) {
  const n = parseInt(val, 10)
  return Number.isNaN(n) ? 0 : n
}

/**
 * 按样品 InspSn 统计合格件数：
 * - 任一项 NG(-1) → 该件不合格（含非必检已判 NG）
 * - 必检(IsKey)：必须全为 1
 * - 非必检未检(0)：忽略；已检须为 1
 * - 若该件全是非必检：至少有一项已检且已检全合格，才计 1 件
 */
export function calcQualifiedQty(details) {
  const bySn = {}
  ;(details || []).forEach((d) => {
    const sn = d.InspSn
    if (!bySn[sn]) bySn[sn] = []
    bySn[sn].push(d)
  })
  return Object.values(bySn).filter((rows) => {
    if (!rows.length) return false
    if (rows.some((d) => toInt(d.InspResult) === -1)) return false
    const required = rows.filter((d) => isRiskInspItem(d))
    if (required.length) {
      return required.every((d) => toInt(d.InspResult) === 1)
    }
    const judged = rows.filter((d) => toInt(d.InspResult) !== 0)
    return judged.length > 0 && judged.every((d) => toInt(d.InspResult) === 1)
  }).length
}

/** 不良件数：max(Qty - 按明细重算合格数, 0) */
export function calcDefectQty(details, qty) {
  const q = Number(qty) || 0
  const qualified = calcQualifiedQty(details)
  return Math.max(q - qualified, 0)
}

/** SIP/明细合并 IsKey：明细优先，未配默认必检 */
export function resolveDetailIsKey(detail, sipItem) {
  const raw = detail && detail.IsKey != null
    ? detail.IsKey
    : (sipItem && sipItem.IsKey != null ? sipItem.IsKey : null)
  if (raw == null) return true
  return raw === true || raw === 1 || raw === '1'
}
