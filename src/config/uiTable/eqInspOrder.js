/** 设备点检单 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'EqInspOrder'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前页面一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id / EqInspDetail）。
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
  // —— 当前列表默认可见 ——
  col({
    ColumnCode: 'OrderNO',
    labelKey: 'UI.单据号',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'PlanDate',
    labelKey: 'UI.单据日期',
    ColumnSn: 2,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'EqInspOrderStatus',
    labelKey: 'UI.状态',
    ColumnSn: 3,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'eqInspOrderStatus',
  }),
  col({
    ColumnCode: 'EqClassName',
    labelKey: 'UI.设备分类',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqCode',
    labelKey: 'UI.设备编码',
    ColumnSn: 5,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqName',
    labelKey: 'UI.设备名称',
    ColumnSn: 6,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqInspSpecName',
    labelKey: 'UI.点检规格书',
    ColumnSn: 7,
    ColumnWidth: 14,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'EqInspSpecCode', labelKey: 'UI.规程编码', ColumnSn: 8 }),
  col({ ColumnCode: 'OperatorName', labelKey: 'UI.操作人', ColumnSn: 9 }),
  // col({
  //   ColumnCode: 'StartedAt',
  //   labelKey: 'UI.启动时间',
  //   ColumnSn: 10,
  //   cellType: 'datetime',
  //   formatType: 'date',
  //   FormatString: 'yyyy-MM-dd HH:mm',
  // }),
  col({
    ColumnCode: 'CompletedAt',
    labelKey: 'UI.完成时间',
    ColumnSn: 11,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  // col({
  //   ColumnCode: 'ClosedAt',
  //   labelKey: 'UI.关闭时间',
  //   ColumnSn: 12,
  //   cellType: 'datetime',
  //   formatType: 'date',
  //   FormatString: 'yyyy-MM-dd HH:mm',
  // }),
  col({ ColumnCode: 'CreatedByName', labelKey: 'UI.创建人', ColumnSn: 13 }),
  col({
    ColumnCode: 'CreatedAt',
    labelKey: 'UI.创建时间',
    ColumnSn: 14,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 15 }),
]
