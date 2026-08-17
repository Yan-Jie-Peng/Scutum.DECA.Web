/** 检验缺陷 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Defect'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 DefectId。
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
    ColumnCode: 'DefectCode',
    labelKey: 'UI.编码',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DefectName',
    labelKey: 'UI.名称',
    ColumnSn: 2,
    ColumnWidth: 16,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DefectClass',
    labelKey: 'UI.缺陷分类',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'defectClass',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 4,
    ColumnWidth: 20,
    IsVisible: true,
  }),
]
