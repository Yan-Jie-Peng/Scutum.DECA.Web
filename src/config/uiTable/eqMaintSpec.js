/** 设备保养规程 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'EqMaintSpec'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见：当前列表列 + 设计/发布；不含各类 Id / EqMaintItem。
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
    ColumnCode: 'EqClassName',
    labelKey: 'UI.设备分类',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqMaintSpecCode',
    labelKey: 'UI.编码',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqMaintSpecName',
    labelKey: 'UI.名称',
    ColumnSn: 3,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqMaintSpecVersion',
    labelKey: 'UI.版本',
    ColumnSn: 4,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqMaintSpecStatus',
    labelKey: 'UI.状态',
    ColumnSn: 5,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'eqMaintSpecStatus',
  }),
  col({
    ColumnCode: 'MaintCycleType',
    labelKey: 'UI.作业周期',
    ColumnSn: 6,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'maintCycleType',
  }),
  col({
    ColumnCode: 'CycleValue',
    labelKey: 'UI.周期',
    ColumnSn: 7,
    ColumnWidth: 18,
    AlignMode: 1,
    IsVisible: true,
    cellType: 'maintCycleValue',
  }),
  col({
    ColumnCode: 'DesignedByName',
    labelKey: 'UI.设计人',
    ColumnSn: 8,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DesignedAt',
    labelKey: 'UI.设计时间',
    ColumnSn: 9,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  // col({
  //   ColumnCode: 'ReviewedByName',
  //   labelKey: 'UI.审核人',
  //   ColumnSn: 10,
  //   ColumnWidth: 8,
  //   IsVisible: true,
  // }),
  // col({
  //   ColumnCode: 'ReviewedAt',
  //   labelKey: 'UI.审核时间',
  //   ColumnSn: 11,
  //   ColumnWidth: 13,
  //   IsVisible: true,
  //   cellType: 'datetime',
  //   formatType: 'date',
  //   FormatString: 'yyyy-MM-dd HH:mm',
  // }),
  col({
    ColumnCode: 'ReleasedByName',
    labelKey: 'UI.发布人',
    ColumnSn: 12,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReleasedAt',
    labelKey: 'UI.发布时间',
    ColumnSn: 13,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'EqClassCode', labelKey: 'UI.设备分类编码', ColumnSn: 14 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 15 }),
  col({ ColumnCode: 'ObsoletedByName', labelKey: 'UI.废止人', ColumnSn: 16 }),
  col({
    ColumnCode: 'ObsoletedAt',
    labelKey: 'UI.废止时间',
    ColumnSn: 17,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
]
