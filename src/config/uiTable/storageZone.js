/** 存储区 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'StorageZone'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 StorageZoneId / AreaId / Area / StorageUnit。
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
    ColumnCode: 'StorageZoneCode',
    labelKey: 'UI.编码',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StorageZoneName',
    labelKey: 'UI.名称',
    ColumnSn: 2,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StorageType',
    labelKey: 'UI.存储类型',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'storageType',
  }),
  col({
    ColumnCode: 'HasStorageUnit',
    labelKey: 'UI.是否有存储单元',
    ColumnSn: 4,
    ColumnWidth: 12,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'boolTag',
  }),
  col({
    ColumnCode: 'AreaName',
    labelKey: 'UI.区域',
    ColumnSn: 5,
    ColumnWidth: 14,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({
    ColumnCode: 'IsDisable',
    labelKey: 'UI.禁用',
    ColumnSn: 6,
    AlignMode: 2,
    cellType: 'boolTag',
  }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 7 }),
]
