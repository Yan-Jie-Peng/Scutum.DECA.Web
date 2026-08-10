/** 生产单元 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'WorkUnit'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 WorkUnitId / WorkCenterId。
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
    ColumnCode: 'WorkCenterName',
    labelKey: 'UI.生产中心',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkUnitCode',
    labelKey: 'UI.编码',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkUnitName',
    labelKey: 'UI.名称',
    ColumnSn: 3,
    ColumnWidth: 14,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'WorkCenterCode', labelKey: 'UI.生产中心编码', ColumnSn: 4 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 5 }),
]
