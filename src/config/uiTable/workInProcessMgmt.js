/** 在制品管理 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'WorkInProcessMgmt'

/**
 * 前端默认列配置。
 * 默认可见列与当前页面一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id）。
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
    ColumnCode: 'WorkOrderNo',
    labelKey: 'UI.工单号',
    ColumnSn: 1,
    ColumnWidth: 13,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'MfgOrderNo',
    labelKey: 'UI.订单号',
    ColumnSn: 2,
    ColumnWidth: 13,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkCenterName',
    labelKey: 'UI.生产中心',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'OperationName',
    labelKey: 'UI.工序',
    ColumnSn: 4,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductCode',
    labelKey: 'UI.产品编码',
    ColumnSn: 5,
    ColumnWidth: 18,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductName',
    labelKey: 'UI.产品名称',
    ColumnSn: 6,
    ColumnWidth: 18,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkOrderStatus',
    labelKey: 'UI.工单状态',
    ColumnSn: 7,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'workOrderStatus',
  }),
  col({
    ColumnCode: 'PlanQty',
    labelKey: 'UI.计划数量',
    ColumnSn: 8,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'ReportedQty',
    labelKey: 'UI.报工数量',
    ColumnSn: 9,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'BadQty',
    labelKey: 'UI.不良数量',
    ColumnSn: 10,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'ProductionWipQty',
    labelKey: 'UI.在制品数量',
    ColumnSn: 11,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'PlanStartAt',
    labelKey: 'UI.计划开始时间',
    ColumnSn: 12,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  col({
    ColumnCode: 'LastReportAt',
    labelKey: 'UI.最后报工时间',
    ColumnSn: 13,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'WorkCenterCode', labelKey: 'UI.生产中心编码', ColumnSn: 14 }),
  col({
    ColumnCode: 'OperationSn',
    labelKey: 'UI.工序序号',
    ColumnSn: 15,
    AlignMode: 3,
    cellType: 'number',
    formatType: 'number',
  }),
]
