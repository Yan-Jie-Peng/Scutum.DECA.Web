/** 指标矩阵 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'IndicatorCube'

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
    ColumnCode: 'TimeDisplay',
    labelKey: 'UI.时间',
    ColumnSn: 1,
    ColumnWidth: 18,
    IsVisible: true,
    cellType: 'timeDim',
  }),
  col({
    ColumnCode: 'IndicatorVersion',
    labelKey: 'UI.版本',
    ColumnSn: 2,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IndicatorValue',
    labelKey: 'UI.指标值',
    ColumnSn: 3,
    ColumnWidth: 10,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'CalcAt',
    labelKey: 'UI.计算时间',
    ColumnSn: 4,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  // —— 可选列 ——
  col({
    ColumnCode: 'DimYear',
    labelKey: 'UI.年',
    ColumnSn: 5,
    ColumnWidth: 8,
    AlignMode: 2,
  }),
  col({
    ColumnCode: 'DimMonth',
    labelKey: 'UI.月',
    ColumnSn: 6,
    ColumnWidth: 8,
    AlignMode: 2,
  }),
  col({
    ColumnCode: 'DimWeek',
    labelKey: 'UI.周',
    ColumnSn: 7,
    ColumnWidth: 8,
    AlignMode: 2,
  }),
  col({
    ColumnCode: 'DimDay',
    labelKey: 'UI.日',
    ColumnSn: 8,
    ColumnWidth: 12,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'DimWorkShiftName',
    labelKey: 'UI.班次',
    ColumnSn: 9,
    ColumnWidth: 10,
    cellType: 'workShift',
  }),
]
