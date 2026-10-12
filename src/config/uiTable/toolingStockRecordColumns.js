/**
 * 工具出入库/台账记录共用默认列（GetToolingStockRecordList / ToolingStockRecordDto）。
 * @param {{ includeBizType?: boolean }} options 台账页默认显示业务类型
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

export function buildToolingStockRecordColumns({ includeBizType = false } = {}) {
  let sn = 1
  const nextSn = () => sn++
  const columns = []

  if (includeBizType) {
    columns.push(col({
      ColumnCode: 'ToolingStockBizType',
      labelKey: 'UI.业务类型',
      ColumnSn: nextSn(),
      ColumnWidth: 10,
      IsVisible: true,
      cellType: 'toolingStockBizType',
    }))
  }

  columns.push(
    col({
      ColumnCode: 'StorageZoneName',
      labelKey: 'UI.存储区',
      ColumnSn: nextSn(),
      ColumnWidth: 12,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'StorageUnitName',
      labelKey: 'UI.存储单元',
      ColumnSn: nextSn(),
      ColumnWidth: 12,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'StorageCellName',
      labelKey: 'UI.存储单元格',
      ColumnSn: nextSn(),
      ColumnWidth: 12,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'ToolingName',
      labelKey: 'UI.工具',
      ColumnSn: nextSn(),
      ColumnWidth: 14,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'Memo',
      labelKey: 'UI.备注',
      ColumnSn: nextSn(),
      ColumnWidth: 12,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'OperatedByName',
      labelKey: 'UI.操作人',
      ColumnSn: nextSn(),
      ColumnWidth: 10,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'OperatedAt',
      labelKey: 'UI.操作时间',
      ColumnSn: nextSn(),
      ColumnWidth: 18,
      IsVisible: true,
      cellType: 'datetime',
      formatType: 'date',
      FormatString: 'yyyy-MM-dd HH:mm:ss',
    }),
    col({ ColumnCode: 'ToolingCode', labelKey: 'UI.工具编码', ColumnSn: nextSn() }),
    col({ ColumnCode: 'StorageZoneCode', labelKey: 'UI.存储区编码', ColumnSn: nextSn() }),
  )

  return columns
}
