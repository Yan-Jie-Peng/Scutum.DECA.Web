/** 存货列表 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'InventoryList'

/**
 * 前端默认列配置（不含序号、不含操作列）。
 * ColumnWidth 为百分比权重；formatType / cellType / labelKey / allowFormat 仅前端使用，不入库。
 * 列表默认可见列保持原样；其余来自 InventorySet，默认隐藏，可在字段配置中开启。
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
    ColumnWidth: 8,
    ...partial,
  }
  merged.allowFormat = !!merged.formatType
  return merged
}

export const DEFAULT_COLUMNS = [
  // —— 当前列表默认可见 ——
  col({
    ColumnCode: 'InventoryCode',
    labelKey: 'UI.存货编码',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'InventoryName',
    labelKey: 'UI.存货名称',
    ColumnSn: 2,
    ColumnWidth: 16,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'InventoryModelNo',
    labelKey: 'UI.规格型号',
    ColumnSn: 3,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'MainUnitName',
    labelKey: 'UI.单位',
    ColumnSn: 4,
    ColumnWidth: 6,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IsSelf',
    labelKey: 'UI.自制件',
    ColumnSn: 5,
    ColumnWidth: 6,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'boolTag',
  }),
  col({
    ColumnCode: 'IsPurchase',
    labelKey: 'UI.采购件',
    ColumnSn: 6,
    ColumnWidth: 6,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'boolTag',
  }),

  // —— InventorySet 其它字段，默认隐藏 ——
  col({ ColumnCode: 'InventoryClassName', labelKey: 'UI.分类', ColumnSn: 7 }),
  col({ ColumnCode: 'InventoryTypeName', labelKey: 'UI.存货类型', ColumnSn: 8 }),
  col({ ColumnCode: 'InventoryExtCode', labelKey: 'UI.External编码', ColumnSn: 9 }),
  col({ ColumnCode: 'InventoryBrand', labelKey: 'UI.品牌', ColumnSn: 10, ColumnWidth: 6 }),
  col({ ColumnCode: 'InventoryOrigin', labelKey: 'UI.产地', ColumnSn: 11, ColumnWidth: 6 }),
  col({ ColumnCode: 'UnitGroupName', labelKey: 'UI.单位组', ColumnSn: 12 }),
  col({ ColumnCode: 'StockUnitName', labelKey: 'UI.库存单位', ColumnSn: 13, ColumnWidth: 6 }),

  col({
    ColumnCode: 'StartDate',
    labelKey: 'UI.启用日期',
    ColumnSn: 14,
    ColumnWidth: 10,
    AlignMode: 2,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'EndDate',
    labelKey: 'UI.停用日期',
    ColumnSn: 15,
    ColumnWidth: 10,
    AlignMode: 2,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),

  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 16, ColumnWidth: 10 }),
  col({ ColumnCode: 'IsHalf', labelKey: 'UI.半成品', ColumnSn: 17, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'IsSale', labelKey: 'UI.销售件', ColumnSn: 18, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'IsOutsourcing', labelKey: 'UI.委外件', ColumnSn: 19, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'HasBatch', labelKey: 'UI.批次管理', ColumnSn: 20, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'HasGtin', labelKey: 'UI.Gtin管理', ColumnSn: 21, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'IsFIFO', labelKey: 'UI.先进先出', ColumnSn: 22, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'HasExpDate', labelKey: 'UI.有效期管理', ColumnSn: 23, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'IsInspection', labelKey: 'UI.质量管理', ColumnSn: 24, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'HasShelfLife', labelKey: 'UI.保质期管理', ColumnSn: 25, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'HasSN', labelKey: 'UI.序列号管理', ColumnSn: 26, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'HasPackSpec', labelKey: 'UI.包装管理', ColumnSn: 27, ColumnWidth: 6, AlignMode: 2, cellType: 'boolTag' }),
  col({ ColumnCode: 'BatchMode', labelKey: 'UI.批次模式', ColumnSn: 28 }),
  col({ ColumnCode: 'ShelfLifeDays', labelKey: 'UI.保质期', ColumnSn: 29, ColumnWidth: 6, AlignMode: 3, cellType: 'number' }),
  col({ ColumnCode: 'GrossWeight', labelKey: 'UI.毛重', ColumnSn: 30, ColumnWidth: 6, AlignMode: 3, cellType: 'number' }),
  col({ ColumnCode: 'NetWeight', labelKey: 'UI.净重', ColumnSn: 31, ColumnWidth: 6, AlignMode: 3, cellType: 'number' }),
  col({ ColumnCode: 'Depth', labelKey: 'UI.长度', ColumnSn: 32, ColumnWidth: 6, AlignMode: 3, cellType: 'number' }),
  col({ ColumnCode: 'Width', labelKey: 'UI.宽度', ColumnSn: 33, ColumnWidth: 6, AlignMode: 3, cellType: 'number' }),
  col({ ColumnCode: 'Height', labelKey: 'UI.高度', ColumnSn: 34, ColumnWidth: 6, AlignMode: 3, cellType: 'number' }),
]
