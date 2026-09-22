/** 项目类型 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'InspItemType'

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
    ColumnCode: 'InspItemTypeName',
    labelKey: 'UI.名称',
    ColumnSn: 1,
    ColumnWidth: 20,
    IsVisible: true,
  }),
]
