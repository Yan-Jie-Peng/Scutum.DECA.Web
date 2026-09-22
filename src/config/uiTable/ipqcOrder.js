import { buildInspOrderColumns } from './inspOrderColumns'

/** 首件检 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'IpqcOrder'

/** 巡检 UiTableCode，与后端 UiTable.UiTableCode 对应（与首件检独立） */
export const PATROL_UI_TABLE_CODE = 'IpqcPatrolOrder'

export const DEFAULT_COLUMNS = buildInspOrderColumns({ sourceVisible: true })

/** 首件检/巡检：插入机台号、SIP版本列（各自独立数组，避免互相污染） */
function buildIpqcWorkOrderColumns() {
  const cols = buildInspOrderColumns({ sourceVisible: true })
  const areaIdx = cols.findIndex((c) => c.ColumnCode === 'AreaName')
  if (areaIdx >= 0) {
    cols.splice(areaIdx + 1, 0, {
      ColumnCode: 'MachineNo',
      ColumnDisplayName: '',
      labelKey: 'UI.机台号',
      AlignMode: 1,
      FreezeMode: 0,
      IsVisible: true,
      FormatString: '',
      formatType: '',
      cellType: 'text',
      ColumnWidth: 10,
      allowFormat: false,
      ColumnSn: 0,
    })
  }
  const sipNameIdx = cols.findIndex((c) => c.ColumnCode === 'SipName')
  const insertAt = sipNameIdx >= 0 ? sipNameIdx + 1 : cols.length
  cols.splice(insertAt, 0, {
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
  })
  cols.forEach((c, i) => { c.ColumnSn = i + 1 })
  return cols
}

export const FIRST_ARTICLE_COLUMNS = buildIpqcWorkOrderColumns()

export const PATROL_COLUMNS = buildIpqcWorkOrderColumns()
