/** 打印历史 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'PrintHistory'

/**
 * 前端默认列配置。
 * 默认可见列与当前列表一致。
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
  col({
    ColumnCode: 'PrintedAt',
    labelKey: 'UI.打印时间',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  col({
    ColumnCode: 'PrintTemplateName',
    labelKey: 'UI.模板名称',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'OrderTypeName',
    labelKey: 'UI.单据类型',
    ColumnSn: 3,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'OrderNo',
    labelKey: 'UI.单据编号',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'MfgOrderNo',
    labelKey: 'UI.制造订单号',
    ColumnSn: 5,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'AreaName',
    labelKey: 'UI.车间',
    ColumnSn: 6,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductCode',
    labelKey: 'UI.产品编码',
    ColumnSn: 7,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'PageCount',
    labelKey: 'UI.页数',
    ColumnSn: 8,
    ColumnWidth: 6,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'PrintedByName',
    labelKey: 'UI.打印人',
    ColumnSn: 9,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DynamicFields',
    labelKey: 'UI.动态字段',
    ColumnSn: 10,
    ColumnWidth: 14,
    IsVisible: true,
  }),
]
