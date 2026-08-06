/** 单位 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Unit'

/**
 * 前端默认列配置（不含操作列）。
 * IsBasicUnit / ExchangeRate 仅在单位组启用固定转换率时于列表中渲染。
 * 不含 UnitId / UnitGroupId。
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
    ColumnCode: 'UnitCode',
    labelKey: 'UI.单位编码',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'UnitName',
    labelKey: 'UI.单位名称',
    ColumnSn: 2,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IsBasicUnit',
    labelKey: 'UI.基础单位',
    ColumnSn: 3,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'switch',
  }),
  col({
    ColumnCode: 'ExchangeRate',
    labelKey: 'UI.转换率',
    ColumnSn: 4,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'UnitGroupCode', labelKey: 'UI.单位组编码', ColumnSn: 5 }),
  col({ ColumnCode: 'UnitGroupName', labelKey: 'UI.单位组名称', ColumnSn: 6 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 7 }),
]
