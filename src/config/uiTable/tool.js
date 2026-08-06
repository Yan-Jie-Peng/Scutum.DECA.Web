/** 工具档案 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Tool'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id / 穴数明细）。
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
  // —— 默认可见 ——
  col({
    ColumnCode: 'ToolingCode',
    labelKey: 'UI.编码',
    ColumnSn: 1,
    ColumnWidth: 15,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ToolingName',
    labelKey: 'UI.名称',
    ColumnSn: 2,
    ColumnWidth: 20,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Manufacturer',
    labelKey: 'UI.制造商',
    ColumnSn: 3,
    ColumnWidth: 15,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'MfgDate',
    labelKey: 'UI.生产日期',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'ToolingTypeName', labelKey: 'UI.工具类型', ColumnSn: 5 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 6 }),
]
