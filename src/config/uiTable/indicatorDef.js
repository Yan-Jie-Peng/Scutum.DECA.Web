/** 指标定义 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'IndicatorDef'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 Id / IndicatorId / CreatedBy / NormalizeRule。
 * EffectiveStatus 为前端按 EffectiveFrom/EffectiveTo 计算；公式定义对应后端 Description。
 * 报警值字段与页面一致使用 WarringValue。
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
    ColumnCode: 'IndicatorCode',
    labelKey: 'UI.指标编码',
    ColumnSn: 1,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IndicatorName',
    labelKey: 'UI.指标名称',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IndicatorVersion',
    labelKey: 'UI.版本',
    ColumnSn: 3,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'TimeGranularityNames',
    labelKey: 'UI.时间维度',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'timeGranularityNames',
  }),
  col({
    ColumnCode: 'AreaNames',
    labelKey: 'UI.适用区域',
    ColumnSn: 5,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'areaScope',
  }),
  col({
    ColumnCode: 'IndicatorExpr',
    labelKey: 'UI.计算公式',
    ColumnSn: 6,
    ColumnWidth: 16,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Description',
    labelKey: 'UI.公式定义',
    ColumnSn: 7,
    ColumnWidth: 16,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IndicatorCaliber',
    labelKey: 'UI.统计口径',
    ColumnSn: 8,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EffectiveFrom',
    labelKey: 'UI.生效开始',
    ColumnSn: 9,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  col({
    ColumnCode: 'EffectiveTo',
    labelKey: 'UI.生效结束',
    ColumnSn: 10,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
  col({
    ColumnCode: 'EffectiveStatus',
    labelKey: 'UI.状态',
    ColumnSn: 11,
    ColumnWidth: 8,
    IsVisible: true,
    cellType: 'effectiveStatus',
  }),
  col({
    ColumnCode: 'TargetValue',
    labelKey: 'UI.目标值',
    ColumnSn: 12,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'WarringValue',
    labelKey: 'UI.报警值',
    ColumnSn: 13,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'CriticalValue',
    labelKey: 'UI.严重值',
    ColumnSn: 14,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 15,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedByName',
    labelKey: 'UI.创建人',
    ColumnSn: 16,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedAt',
    labelKey: 'UI.创建时间',
    ColumnSn: 17,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),
]
