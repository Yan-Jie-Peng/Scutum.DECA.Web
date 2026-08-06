/** 工艺路线 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Routing'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前页面一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id / RoutingOperation）。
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
    ColumnCode: 'ProductName',
    labelKey: 'UI.产品名称',
    ColumnSn: 1,
    ColumnWidth: 25,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductCode',
    labelKey: 'UI.产品编码',
    ColumnSn: 2,
    ColumnWidth: 17,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'RoutingName',
    labelKey: 'UI.名称',
    ColumnSn: 3,
    ColumnWidth: 17,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'RoutingDesignNo',
    labelKey: 'UI.设计编号',
    ColumnSn: 4,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'RoutingType',
    labelKey: 'UI.类型',
    ColumnSn: 5,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'routingType',
  }),
  col({
    ColumnCode: 'RoutingScope',
    labelKey: 'UI.作用范围',
    ColumnSn: 6,
    ColumnWidth: 11,
    IsVisible: true,
    cellType: 'routingScope',
  }),
  col({
    ColumnCode: 'RoutingVersion',
    labelKey: 'UI.版本',
    ColumnSn: 7,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'RoutingStatus',
    labelKey: 'UI.状态',
    ColumnSn: 8,
    ColumnWidth: 7,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'routingStatus',
  }),
  col({
    ColumnCode: 'DesignedByName',
    labelKey: 'UI.制单人',
    ColumnSn: 9,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DesignedAt',
    labelKey: 'UI.制单时间',
    ColumnSn: 10,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReviewedByName',
    labelKey: 'UI.审核人',
    ColumnSn: 11,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReviewedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 12,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReleasedByName',
    labelKey: 'UI.发布人',
    ColumnSn: 13,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReleasedAt',
    labelKey: 'UI.发布时间',
    ColumnSn: 14,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'ProductModelNo', labelKey: 'UI.规格型号', ColumnSn: 15 }),
  col({ ColumnCode: 'ObsoletedByName', labelKey: 'UI.废止人', ColumnSn: 16 }),
  col({
    ColumnCode: 'ObsoletedAt',
    labelKey: 'UI.废止时间',
    ColumnSn: 17,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 18 }),
]
