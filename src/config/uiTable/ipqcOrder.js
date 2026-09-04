import { buildInspOrderColumns } from './inspOrderColumns'

/** IPQC过程检验 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'IpqcOrder'

export const DEFAULT_COLUMNS = buildInspOrderColumns({ sourceVisible: true })

/** 首件检：在 SIP名称后插入 SIP版本列 */
export const FIRST_ARTICLE_COLUMNS = (() => {
  const cols = buildInspOrderColumns({ sourceVisible: true })
  const sipNameIdx = cols.findIndex((c) => c.ColumnCode === 'SipName')
  const insertAt = sipNameIdx >= 0 ? sipNameIdx + 1 : cols.length
  const sipVersionCol = {
    ColumnCode: 'SipVersion',
    ColumnDisplayName: '',
    labelKey: 'UI.SIP版本',
    AlignMode: 2,
    FreezeMode: 0,
    IsVisible: true,
    FormatString: '',
    formatType: '',
    cellType: 'sipVersion',
    ColumnWidth: 9,
    allowFormat: false,
    ColumnSn: 0,
  }
  cols.splice(insertAt, 0, sipVersionCol)
  cols.forEach((c, i) => { c.ColumnSn = i + 1 })
  return cols
})()
