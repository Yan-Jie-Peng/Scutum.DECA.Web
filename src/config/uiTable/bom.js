/** 物料清单 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Bom'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见：当前列表列 + 设计/审核/发布；不含各类 Id / BomOutput。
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
    ColumnCode: 'ProductCode',
    labelKey: 'UI.产品',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ProductName',
    labelKey: 'UI.产品名称',
    ColumnSn: 2,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'BomName',
    labelKey: 'UI.配方名称',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'BomDesignNo',
    labelKey: 'UI.设计编号',
    ColumnSn: 4,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'BomVersion',
    labelKey: 'UI.版本',
    ColumnSn: 5,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'BomStatus',
    labelKey: 'UI.状态',
    ColumnSn: 6,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'bomStatus',
  }),
  col({
    ColumnCode: 'DesignedByName',
    labelKey: 'UI.设计人',
    ColumnSn: 7,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DesignedAt',
    labelKey: 'UI.设计时间',
    ColumnSn: 8,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReviewedByName',
    labelKey: 'UI.审核人',
    ColumnSn: 9,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReviewedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 10,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ReleasedByName',
    labelKey: 'UI.发布人',
    ColumnSn: 11,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ReleasedAt',
    labelKey: 'UI.发布时间',
    ColumnSn: 12,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'UnitCode', labelKey: 'UI.单位编码', ColumnSn: 13 }),
  col({ ColumnCode: 'UnitName', labelKey: 'UI.单位', ColumnSn: 14 }),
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
