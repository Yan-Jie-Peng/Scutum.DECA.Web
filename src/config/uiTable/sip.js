/** 标准检验规程 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Sip'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见含审核/发布人与时间；其余可配置字段默认隐藏、列宽 0（不含各类 Id / SipInspItem）。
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
  // —— 默认可见 ——
  col({
    ColumnCode: 'SipType',
    labelKey: 'UI.类型',
    ColumnSn: 1,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'sipType',
  }),
  col({
    ColumnCode: 'InspType',
    labelKey: 'UI.检验类型',
    ColumnSn: 2,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'inspType',
  }),
  col({
    ColumnCode: 'SipName',
    labelKey: 'UI.SIP名称',
    ColumnSn: 3,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'SipStatus',
    labelKey: 'UI.状态',
    ColumnSn: 4,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'sipStatus',
  }),
  col({
    ColumnCode: 'SipVersion',
    labelKey: 'UI.版本',
    ColumnSn: 5,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'InventoryCode',
    labelKey: 'UI.产品编码',
    ColumnSn: 6,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'InventoryName',
    labelKey: 'UI.产品名称',
    ColumnSn: 7,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'SamplingPlanNo',
    labelKey: 'UI.检验方案',
    ColumnSn: 8,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'SamplingType',
    labelKey: 'UI.抽样类型',
    ColumnSn: 9,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'samplingType',
  }),
  col({
    ColumnCode: 'SampleSize',
    labelKey: 'UI.样本数量',
    ColumnSn: 10,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DesignedByName',
    labelKey: 'UI.设计人',
    ColumnSn: 11,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DesignedAt',
    labelKey: 'UI.设计时间',
    ColumnSn: 12,
    ColumnWidth: 13,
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
  }),
  col({
    ColumnCode: 'ReviewedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 14,
    ColumnWidth: 13,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReleasedByName',
    labelKey: 'UI.发布人',
    ColumnSn: 15,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReleasedAt',
    labelKey: 'UI.发布时间',
    ColumnSn: 16,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),

  // —— 默认可配置、不显示 ——
  col({
    ColumnCode: 'InspLevel',
    labelKey: 'UI.检验等级',
    ColumnSn: 17,
    cellType: 'inspLevel',
  }),
  col({ ColumnCode: 'AqlValue', labelKey: 'UI.AQL值', ColumnSn: 18, AlignMode: 2 }),
  col({ ColumnCode: 'SamplingInterval', labelKey: 'UI.抽检间隔', ColumnSn: 19, AlignMode: 2 }),
  col({ ColumnCode: 'ObsoletedByName', labelKey: 'UI.废止人', ColumnSn: 20 }),
  col({
    ColumnCode: 'ObsoletedAt',
    labelKey: 'UI.废止时间',
    ColumnSn: 21,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({ ColumnCode: 'DrawingVersion', labelKey: 'UI.图纸版本', ColumnSn: 22 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 23 }),
]
