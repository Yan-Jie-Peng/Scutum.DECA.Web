/** 工单管理 - 报工视图 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'WorkCpltOrder'

/**
 * 前端默认列配置（不含勾选、操作列）。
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
    ColumnCode: 'MfgOrderNo',
    labelKey: 'UI.订单号',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkOrderNo',
    labelKey: 'UI.工单号',
    ColumnSn: 2,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductCode',
    labelKey: 'UI.产品编码',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductName',
    labelKey: 'UI.产品名称',
    ColumnSn: 4,
    ColumnWidth: 17,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkCenterName',
    labelKey: 'UI.生产中心',
    ColumnSn: 5,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkCpltOrderDate',
    labelKey: 'UI.报工日期',
    ColumnSn: 6,
    ColumnWidth: 9,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'Qty',
    labelKey: 'UI.合格数量',
    ColumnSn: 7,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'BadQty',
    labelKey: 'UI.不合格数量',
    ColumnSn: 8,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'ReviewStatus',
    labelKey: 'UI.状态',
    ColumnSn: 9,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'reviewStatus',
  }),
  col({
    ColumnCode: 'CreatedByName',
    labelKey: 'UI.报工人',
    ColumnSn: 10,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedAt',
    labelKey: 'UI.报工时间',
    ColumnSn: 11,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReviewedByName',
    labelKey: 'UI.审核人',
    ColumnSn: 12,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReviewedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 13,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'AreaName', labelKey: 'UI.区域', ColumnSn: 14 }),
  col({ ColumnCode: 'AreaCode', labelKey: 'UI.区域编码', ColumnSn: 15 }),
  col({ ColumnCode: 'ProductModelNo', labelKey: 'UI.产品规格', ColumnSn: 16 }),
  col({ ColumnCode: 'WorkCenterCode', labelKey: 'UI.生产中心编码', ColumnSn: 17 }),
  col({ ColumnCode: 'OpUserName', labelKey: 'UI.操作人', ColumnSn: 18 }),
  col({
    ColumnCode: 'OpDateTime',
    labelKey: 'UI.操作时间',
    ColumnSn: 19,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 20 }),
]
