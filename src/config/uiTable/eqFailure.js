/** 设备故障档案 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'EqFailure'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见：现列表列 + 故障等级；不含各类 Id。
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
    ColumnCode: 'EqClassName',
    labelKey: 'UI.设备分类',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqFailureCode',
    labelKey: 'UI.故障编码',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqFailureName',
    labelKey: 'UI.故障名称',
    ColumnSn: 3,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqFailureSeverity',
    labelKey: 'UI.故障等级',
    ColumnSn: 4,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'eqFailureSeverity',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 5,
    ColumnWidth: 16,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'EqClassCode', labelKey: 'UI.设备分类编码', ColumnSn: 6 }),
]
