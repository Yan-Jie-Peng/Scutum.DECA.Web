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
    ColumnCode: 'ToolingSetupType',
    labelKey: 'UI.业务类型',
    ColumnSn: 1,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'toolingSetupType',
  }),
  col({
    ColumnCode: 'ToolingCode',
    labelKey: 'UI.工具编码',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ToolingName',
    labelKey: 'UI.工具名称',
    ColumnSn: 3,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqCode',
    labelKey: 'UI.设备编码',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqName',
    labelKey: 'UI.设备名称',
    ColumnSn: 5,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'OperatedByName',
    labelKey: 'UI.操作人',
    ColumnSn: 6,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'OperatedAt',
    labelKey: 'UI.操作时间',
    ColumnSn: 7,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 8,
    ColumnWidth: 12,
    IsVisible: true,
  }),
]
