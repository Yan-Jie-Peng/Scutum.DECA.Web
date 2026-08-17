/** 字典 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Dictionary'

/**
 * 前端默认列配置（不含操作列）。
 * 不含 DictionaryId / DictionaryIndexId。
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
    ColumnCode: 'DictionaryCode',
    labelKey: 'UI.字典编码',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DictionaryName',
    labelKey: 'UI.字典名称',
    ColumnSn: 2,
    ColumnWidth: 18,
    IsVisible: true,
  }),
]
