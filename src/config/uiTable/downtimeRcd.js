/** 停线记录 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'DowntimeRcd'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前页面一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id）。
 */
function col(partial) {
  const merged = {
    ColumnDisplayName: '',
    AlignMode: 1,
    FreezeMode: 0,
    IsVisible: false,
    FormatString: '',
    formatType: '',
    cellType: 'text',
    ColumnWidth: 0,
    ...partial,
  }
  merged.allowFormat = !!merged.formatType
  return merged
}

export const DEFAULT_COLUMNS = [
  // —— 当前列表默认可见 ——
  col({
    ColumnCode: 'WorkCenterName',
    labelKey: 'UI.生产中心',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DowntimeStatus',
    labelKey: 'UI.状态',
    ColumnSn: 2,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'downtimeStatus',
  }),
  col({
    ColumnCode: 'BeginAt',
    labelKey: 'UI.开始停线时间',
    ColumnSn: 3,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'CreateUserName',
    labelKey: 'UI.开始停线人',
    ColumnSn: 4,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IsScheduled',
    labelKey: 'UI.计划内/外',
    ColumnSn: 5,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'isScheduled',
  }),
  col({
    ColumnCode: 'DowntimeReason',
    labelKey: 'UI.停线原因',
    ColumnSn: 6,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EndAt',
    labelKey: 'UI.结束停线时间',
    ColumnSn: 7,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'CloseUserName',
    labelKey: 'UI.结束停线人',
    ColumnSn: 8,
    ColumnWidth: 10,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'AreaName', labelKey: 'UI.区域', ColumnSn: 9 }),
  col({ ColumnCode: 'AreaCode', labelKey: 'UI.区域编码', ColumnSn: 10 }),
  col({ ColumnCode: 'WorkCenterCode', labelKey: 'UI.生产中心编码', ColumnSn: 11 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 12 }),
]
