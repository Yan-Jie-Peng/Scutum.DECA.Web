/** 生产准时率报表 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'MfgOnTimeRateReport'

/**
 * 前端默认列配置（不含序号）。
 * 默认可见列与当前页面一致；其余可配置字段默认隐藏、列宽 0（不含 Id / ErpStatus / ActualQty / AttainmentRate）。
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
    ColumnCode: 'MfgOrderNo',
    labelKey: 'UI.制造订单',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductCode',
    labelKey: 'UI.产品编码',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductName',
    labelKey: 'UI.产品名称',
    ColumnSn: 3,
    ColumnWidth: 16,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkCenterName',
    labelKey: 'UI.生产中心',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'PlanQty',
    labelKey: 'UI.计划数量',
    ColumnSn: 5,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'OnTimeQty',
    labelKey: 'UI.准时产量',
    ColumnSn: 6,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'OnTimeRate',
    labelKey: 'UI.准时率',
    ColumnSn: 7,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'percentRate',
  }),
  col({
    ColumnCode: 'PlanStartTime',
    labelKey: 'UI.工单实际开始日期',
    ColumnSn: 8,
    ColumnWidth: 16,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  col({
    ColumnCode: 'PlanEndTime',
    labelKey: 'UI.工单实际结束日期',
    ColumnSn: 9,
    ColumnWidth: 16,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'AreaName', labelKey: 'UI.区域', ColumnSn: 10 }),
  col({ ColumnCode: 'AreaCode', labelKey: 'UI.区域编码', ColumnSn: 11 }),
  col({ ColumnCode: 'ProdOrderNo', labelKey: 'UI.销售订单号', ColumnSn: 12 }),
  col({
    ColumnCode: 'MfgOrderStatus',
    labelKey: 'UI.订单状态',
    ColumnSn: 13,
    AlignMode: 2,
    cellType: 'mfgOrderStatus',
  }),
]
