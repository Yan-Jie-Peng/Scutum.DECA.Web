/** 班次 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'WorkShift'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 WorkShiftId。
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
    ColumnCode: 'WorkShiftCode',
    labelKey: 'UI.编码',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkShiftName',
    labelKey: 'UI.名称',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StartTime',
    labelKey: 'UI.起始时间',
    ColumnSn: 3,
    ColumnWidth: 12,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EndTime',
    labelKey: 'UI.结束时间',
    ColumnSn: 4,
    ColumnWidth: 12,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IsCrossDay',
    labelKey: 'UI.跨天',
    ColumnSn: 5,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'boolTag',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 6 }),
]
