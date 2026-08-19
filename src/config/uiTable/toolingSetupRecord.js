/** 工具上下机 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'ToolingSetupRecord'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致（不含各类 Id）。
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
  col({
    ColumnCode: 'WorkCenterName',
    labelKey: 'UI.生产中心',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ToolingCode',
    labelKey: 'UI.模具编码',
    ColumnSn: 2,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ToolingSetupType',
    labelKey: 'UI.装卸类型',
    ColumnSn: 3,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'toolingSetupType',
  }),
  col({
    ColumnCode: 'BeginAt',
    labelKey: 'UI.开始时间',
    ColumnSn: 4,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  col({
    ColumnCode: 'BeginByName',
    labelKey: 'UI.开始操作员',
    ColumnSn: 5,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EndAt',
    labelKey: 'UI.结束时间',
    ColumnSn: 6,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  col({
    ColumnCode: 'EndByName',
    labelKey: 'UI.结束操作员',
    ColumnSn: 7,
    ColumnWidth: 10,
    IsVisible: true,
  }),
]
