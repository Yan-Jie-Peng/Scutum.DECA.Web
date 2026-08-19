/** 标准作业规程 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Sop'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见：当前列表列 + 设计/审核/发布；不含各类 Id / WorkInstruction。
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
    ColumnCode: 'ProductName',
    labelKey: 'UI.产品',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'SopName',
    labelKey: 'UI.名称',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'SopVersion',
    labelKey: 'UI.版本',
    ColumnSn: 3,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'SopStatus',
    labelKey: 'UI.状态',
    ColumnSn: 4,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'sopStatus',
  }),
  col({
    ColumnCode: 'DesignedByName',
    labelKey: 'UI.设计人',
    ColumnSn: 5,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DesignedAt',
    labelKey: 'UI.设计时间',
    ColumnSn: 6,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReviewedByName',
    labelKey: 'UI.审核人',
    ColumnSn: 7,
    ColumnWidth: 8,
    IsVisible: false,
  }),
  col({
    ColumnCode: 'ReviewedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 8,
    ColumnWidth: 13,
    IsVisible: false,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReleasedByName',
    labelKey: 'UI.发布人',
    ColumnSn: 9,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReleasedAt',
    labelKey: 'UI.发布时间',
    ColumnSn: 10,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 11,
    ColumnWidth: 12,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'ProductCode', labelKey: 'UI.产品编码', ColumnSn: 12 }),
  col({ ColumnCode: 'ObsoletedByName', labelKey: 'UI.废止人', ColumnSn: 13 }),
  col({
    ColumnCode: 'ObsoletedAt',
    labelKey: 'UI.废止时间',
    ColumnSn: 14,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
]
