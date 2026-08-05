/** 不参与配置、不入库的系统列编码 */
export const SYSTEM_COLUMN_CODES = new Set(['RowIndex', 'Actions', 'Operation'])

/**
 * 将库中列配置合并到前端默认配置上。
 * cellType / formatType / allowFormat / labelKey 始终以默认配置为准。
 */
export function mergeColumns(defaultCols, dbCols) {
  const defaults = (defaultCols || []).map(c => ({ ...c }))
  const safeDb = (dbCols || []).filter(c => c && c.ColumnCode && !SYSTEM_COLUMN_CODES.has(c.ColumnCode))
  if (!safeDb.length) {
    return defaults.sort((a, b) => a.ColumnSn - b.ColumnSn)
  }
  const map = Object.fromEntries(safeDb.map(c => [c.ColumnCode, c]))
  const merged = defaults.map(def => {
    const db = map[def.ColumnCode]
    if (!db) return { ...def }
    const allowFormat = !!def.formatType || !!def.allowFormat
    return {
      ...def,
      UiColumnId: db.UiColumnId || 0,
      ColumnDisplayName: db.ColumnDisplayName || def.ColumnDisplayName,
      ColumnSn: db.ColumnSn != null ? db.ColumnSn : def.ColumnSn,
      ColumnWidth: db.ColumnWidth != null ? db.ColumnWidth : def.ColumnWidth,
      AlignMode: db.AlignMode != null ? db.AlignMode : def.AlignMode,
      IsVisible: db.IsVisible != null ? db.IsVisible : def.IsVisible,
      FreezeMode: db.FreezeMode != null ? db.FreezeMode : def.FreezeMode,
      FormatString: allowFormat ? (db.FormatString || def.FormatString || '') : '',
      allowFormat,
      formatType: def.formatType || '',
    }
  })
  return merged.sort((a, b) => a.ColumnSn - b.ColumnSn)
}

/** 左冻 → 普通 → 右冻，组内按 ColumnSn；操作列由模板最后写死 */
export function sortForTable(cols) {
  const list = cols || []
  const bySn = (a, b) => a.ColumnSn - b.ColumnSn
  const left = list.filter(c => c.FreezeMode === 1).sort(bySn)
  const normal = list.filter(c => !c.FreezeMode || c.FreezeMode === 0).sort(bySn)
  const right = list.filter(c => c.FreezeMode === 2).sort(bySn)
  return [...left, ...normal, ...right]
}

export function alignToEl(mode) {
  return ({ 1: 'left', 2: 'center', 3: 'right' })[mode] || 'left'
}

export function freezeToEl(mode) {
  if (mode === 1) return 'left'
  if (mode === 2) return 'right'
  return false
}

/** 设计基准宽：权重 8 → 96px，12 → 144px；列少时仍可撑满，列多时出横滚 */
const BASE_TABLE_WIDTH = 1200
const MIN_COL_PX = 10

/**
 * ColumnWidth 存的是百分比权重，换算为 el-table-column 的 min-width（像素）。
 * 不能把权重直接当 px，否则列再多也不会触发横向滚动。
 */
export function widthToMinPx(pct) {
  const w = Number(pct)
  if (pct == null || pct === '' || !w || w <= 0) return MIN_COL_PX
  return Math.max(MIN_COL_PX, Math.round((w / 100) * BASE_TABLE_WIDTH))
}

/** @deprecated 请用 widthToMinPx */
export function widthPercent(pct) {
  return widthToMinPx(pct)
}

/** 用 i18n 补全默认列显示名 */
export function resolveDefaultColumns(defaultCols, t) {
  return (defaultCols || []).map(c => ({
    ...c,
    ColumnDisplayName: c.ColumnDisplayName || (c.labelKey && t ? t(c.labelKey) : c.ColumnCode),
  }))
}

/** 保存到后端时的精简字段 */
export function toSaveColumns(editList) {
  return (editList || [])
    .filter(c => c && c.ColumnCode && !SYSTEM_COLUMN_CODES.has(c.ColumnCode))
    .map((c, i) => {
      const allowFormat = !!c.formatType || !!c.allowFormat
      return {
        UiColumnId: c.UiColumnId || 0,
        ColumnCode: c.ColumnCode,
        ColumnSn: i + 1,
        ColumnWidth: (() => {
          const n = Number(c.ColumnWidth)
          return c.ColumnWidth != null && c.ColumnWidth !== '' && !Number.isNaN(n) ? n : 0
        })(),
        ColumnDisplayName: c.ColumnDisplayName || '',
        FormatString: allowFormat ? (c.FormatString || '') : '',
        AlignMode: c.AlignMode != null ? c.AlignMode : 1,
        IsVisible: c.IsVisible !== false,
        FreezeMode: c.FreezeMode != null ? c.FreezeMode : 0,
      }
    })
}

export function isAdminUser(store) {
  const userCode = (store && store.state && store.state.UserCode) || ''
  const admin = (store && store.state && store.state.accountCodeAdmin) || 'admin'
  const adminUpper = (store && store.state && store.state.accountCodeAdminUpper) || 'ADMIN'
  return userCode === admin || userCode.toUpperCase() === adminUpper
}

/**
 * 简单 FormatString 应用：日期类用 moment；数字类支持 0.00 一类占位。
 * 特殊 cellType（boolTag/status 等）不应调用此函数。
 */
export function formatCellValue(val, col, moment) {
  if (val == null || val === '') return ''
  if (!col) return val
  const allowFormat = !!col.formatType || !!col.allowFormat
  if (!allowFormat || !col.FormatString) {
    // 日期无 FormatString 时给一个保守默认
    if ((col.cellType === 'date' || col.cellType === 'datetime' || col.formatType === 'date') && moment) {
      const m = moment(val)
      return m.isValid() ? m.format('YYYY-MM-DD') : val
    }
    return val
  }
  const fmt = col.FormatString
  if (col.cellType === 'datetime' || col.cellType === 'date' || col.formatType === 'date') {
    if (!moment) return val
    const m = moment(val)
    if (!m.isValid()) return val
    const momentFmt = fmt
      .replace(/yyyy/g, 'YYYY')
      .replace(/dd/g, 'DD')
    return m.format(momentFmt)
  }
  if (col.cellType === 'number' || col.formatType === 'number') {
    const num = typeof val === 'number' ? val : Number(val)
    if (Number.isNaN(num)) return val
    // 千分位格式：#,##0 或 #,##0.00
    if (fmt.indexOf('#,##0') === 0) {
      const decMatch = fmt.match(/#,##0\.(0+)/)
      const decimals = decMatch ? decMatch[1].length : 0
      return num.toLocaleString('zh-CN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    }
    // 纯小数位格式：0.00 / 0.0 / 0.000
    const m = fmt.match(/^0\.(0+)$/)
    if (m) return num.toFixed(m[1].length)
    if (fmt === '0') return String(Math.round(num))
    return num
  }
  return val
}
