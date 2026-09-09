/** 工具档案 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Tool'

/** 模具档案单独列配置（避免与其他工具共用默认列） */
export const MOLD_UI_TABLE_CODE = 'MoldTool'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id / 穴数明细）。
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
    ColumnCode: 'ToolingCode',
    labelKey: 'UI.编码',
    ColumnSn: 1,
    ColumnWidth: 15,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ToolingName',
    labelKey: 'UI.名称',
    ColumnSn: 2,
    ColumnWidth: 20,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Manufacturer',
    labelKey: 'UI.制造商',
    ColumnSn: 3,
    ColumnWidth: 15,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'MfgDate',
    labelKey: 'UI.生产日期',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'ToolingTypeName', labelKey: 'UI.工具类型', ColumnSn: 5 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 6 }),
]

/** 模具档案默认列（对齐表单/导出字段） */
export const MOLD_DEFAULT_COLUMNS = [
  col({
    ColumnCode: 'ToolingCode',
    labelKey: 'UI.工具编码',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ToolingName',
    labelKey: 'UI.工具名称',
    ColumnSn: 2,
    ColumnWidth: 16,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Manufacturer',
    labelKey: 'UI.制造商',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'MfgDate',
    labelKey: 'UI.生产日期',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'Depth',
    labelKey: 'UI.长',
    ColumnSn: 5,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Width',
    labelKey: 'UI.宽',
    ColumnSn: 6,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Height',
    labelKey: 'UI.高',
    ColumnSn: 7,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Weight',
    labelKey: 'UI.重量',
    ColumnSn: 8,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'InjectionMoldTypeName',
    labelKey: 'UI.模具类型',
    ColumnSn: 9,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'IsCavityMgtByProductText',
    labelKey: 'UI.按产品管理穴数',
    ColumnSn: 10,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StandardWorkTimes',
    labelKey: 'UI.标准工作次数',
    ColumnSn: 11,
    ColumnWidth: 12,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CurrentWorkTimes',
    labelKey: 'UI.当前工作次数',
    ColumnSn: 12,
    ColumnWidth: 12,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CavityQtyDisplay',
    labelKey: 'UI.穴数',
    ColumnSn: 13,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'UsefulCavityQtyDisplay',
    labelKey: 'UI.有用穴数',
    ColumnSn: 14,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 15,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({ ColumnCode: 'ToolingTypeName', labelKey: 'UI.工具类型', ColumnSn: 16 }),
]
