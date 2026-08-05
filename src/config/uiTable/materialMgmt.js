/** 原料管理主表 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'MaterialMgmt'

/**
 * 前端默认列配置（不含展开列）。
 * 默认可见列与当前主表一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id / Closed*）。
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
  // —— 当前主表默认可见 ——
  col({
    ColumnCode: 'MfgOrderNo',
    labelKey: 'UI.订单号',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ErpStatus',
    labelKey: 'UI.ERP状态',
    ColumnSn: 2,
    ColumnWidth: 8,
    IsVisible: true,
    cellType: 'erpStatus',
  }),
  col({
    ColumnCode: 'MfgOrderDate',
    labelKey: 'UI.订单日期',
    ColumnSn: 3,
    ColumnWidth: 8,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'MfgOrderStatus',
    labelKey: 'UI.订单状态',
    ColumnSn: 4,
    ColumnWidth: 7,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'mfgOrderStatus',
  }),
  col({
    ColumnCode: 'ProductCode',
    labelKey: 'UI.产品编码',
    ColumnSn: 5,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductName',
    labelKey: 'UI.产品名称',
    ColumnSn: 6,
    ColumnWidth: 16,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductModelNo',
    labelKey: 'UI.规格型号',
    ColumnSn: 7,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Qty',
    labelKey: 'UI.数量',
    ColumnSn: 8,
    ColumnWidth: 7,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'ProductUnitName',
    labelKey: 'UI.单位',
    ColumnSn: 9,
    ColumnWidth: 7,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'PlanStartAt',
    labelKey: 'UI.计划开始时间',
    ColumnSn: 10,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'PlanEndAt',
    labelKey: 'UI.计划结束时间',
    ColumnSn: 11,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'AreaName', labelKey: 'UI.区域', ColumnSn: 12 }),
  col({ ColumnCode: 'AreaCode', labelKey: 'UI.区域编码', ColumnSn: 13 }),
  col({ ColumnCode: 'DeptName', labelKey: 'UI.部门', ColumnSn: 14 }),
  col({ ColumnCode: 'DeptCode', labelKey: 'UI.部门编码', ColumnSn: 15 }),
  col({ ColumnCode: 'ProdOrderNo', labelKey: 'UI.销售订单号', ColumnSn: 16 }),
  col({ ColumnCode: 'MfgOrderTypeName', labelKey: 'UI.订单类型', ColumnSn: 17 }),
  col({ ColumnCode: 'RoutingName', labelKey: 'UI.工艺路线名称', ColumnSn: 18 }),
  col({ ColumnCode: 'RoutingVersion', labelKey: 'UI.工艺路线', ColumnSn: 19 }),
  col({ ColumnCode: 'RoutingDesignNo', labelKey: 'UI.工艺设计号', ColumnSn: 20 }),
  col({ ColumnCode: 'BomVersion', labelKey: 'UI.BOM版本', ColumnSn: 21 }),
  col({ ColumnCode: 'SiteName', labelKey: 'UI.工厂名称', ColumnSn: 22 }),
  col({ ColumnCode: 'SiteCode', labelKey: 'UI.工厂编码', ColumnSn: 23 }),
  col({
    ColumnCode: 'CpltQty',
    labelKey: 'UI.完工数量',
    ColumnSn: 24,
    AlignMode: 3,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'ReviewedCpltQty',
    labelKey: 'UI.已审核完工数量',
    ColumnSn: 25,
    AlignMode: 3,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'UnReviewedCpltQty',
    labelKey: 'UI.未审核完工数量',
    ColumnSn: 26,
    AlignMode: 3,
    cellType: 'number',
    formatType: 'number',
  }),
  col({ ColumnCode: 'CreatedByName', labelKey: 'UI.制单人', ColumnSn: 27 }),
  col({
    ColumnCode: 'CreatedAt',
    labelKey: 'UI.制单时间',
    ColumnSn: 28,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({ ColumnCode: 'ReviewedByName', labelKey: 'UI.审核人', ColumnSn: 29 }),
  col({
    ColumnCode: 'ReviewedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 30,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 31 }),
]
