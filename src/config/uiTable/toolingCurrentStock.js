/** 工具现存量 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'ToolingCurrentStock'

/**
 * 前端默认列配置（无操作列）。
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
    ColumnCode: 'AreaName',
    labelKey: 'UI.区域',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StorageZoneName',
    labelKey: 'UI.存储区',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StorageUnitName',
    labelKey: 'UI.存储单元',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StorageCellName',
    labelKey: 'UI.存储单元格',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ToolingName',
    labelKey: 'UI.工具',
    ColumnSn: 5,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Qty',
    labelKey: 'UI.数量',
    ColumnSn: 6,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({ ColumnCode: 'ToolingCode', labelKey: 'UI.工具编码', ColumnSn: 7 }),
  col({ ColumnCode: 'StorageZoneCode', labelKey: 'UI.存储区编码', ColumnSn: 8 }),
]
