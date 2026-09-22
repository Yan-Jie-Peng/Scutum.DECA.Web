/** 打印模板 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'PrintTemplate'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致。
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
    ColumnCode: 'PrintTemplateName',
    labelKey: 'UI.模板名称',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DataSourceName',
    labelKey: 'UI.数据源',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'FileName',
    labelKey: 'UI.文件名',
    ColumnSn: 3,
    ColumnWidth: 16,
    IsVisible: true,
    cellType: 'fileName',
  }),
  col({
    ColumnCode: 'FileType',
    labelKey: 'UI.文件类型',
    ColumnSn: 4,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'UploadDateTime',
    labelKey: 'UI.上传时间',
    ColumnSn: 5,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 6,
    ColumnWidth: 14,
    IsVisible: true,
  }),
]
