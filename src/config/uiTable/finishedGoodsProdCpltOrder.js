/** 成品管理 - 报产视图 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'FinishedGoodsProdCpltOrder'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前报产视图一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id）。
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
    ColumnWidth: 17,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'OrderDate',
    labelKey: 'UI.完工日期',
    ColumnSn: 4,
    ColumnWidth: 9,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'ReviewStatus',
    labelKey: 'UI.状态',
    ColumnSn: 5,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'reviewStatus',
  }),
  col({
    ColumnCode: 'Qty',
    labelKey: 'UI.数量',
    ColumnSn: 6,
    ColumnWidth: 7,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  // FQC 不合格数量（= FQC 检验数量 - 合格数量），可由「不良品登记」修改
  col({
    ColumnCode: 'FqcUnQualifiedQty',
    labelKey: 'UI.不合格数量',
    ColumnSn: 7,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'BatchNo',
    labelKey: 'UI.批次',
    ColumnSn: 8,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StorageZoneName',
    labelKey: 'UI.仓库',
    ColumnSn: 9,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StorageCellName',
    labelKey: 'UI.货位',
    ColumnSn: 10,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedByName',
    labelKey: 'UI.创建人',
    ColumnSn: 11,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedAt',
    labelKey: 'UI.创建时间',
    ColumnSn: 12,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReviewedByName',
    labelKey: 'UI.审核人',
    ColumnSn: 13,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReviewedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 14,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ErpStockInOrderNo',
    labelKey: 'UI.ERP入库单号',
    ColumnSn: 15,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ErpInspOrderNo',
    labelKey: 'UI.ERP-FQC单号',
    ColumnSn: 16,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 17,
    ColumnWidth: 10,
    IsVisible: false,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'AreaName', labelKey: 'UI.区域', ColumnSn: 18 }),
  col({ ColumnCode: 'AreaCode', labelKey: 'UI.区域编码', ColumnSn: 19 }),
  col({ ColumnCode: 'StorageZoneCode', labelKey: 'UI.存储区编码', ColumnSn: 20 }),
  // —— FQC 状态（默认可见） ——
  col({
    ColumnCode: 'FqcOrderStatus',
    labelKey: 'UI.FQC状态',
    ColumnSn: 21,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'fqcStatus',
  }),
]
