/** 编码规则 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'OrderNoCfg'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 OrderNoCfgId。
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
    ColumnCode: 'OrderType',
    labelKey: 'UI.单据类型',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'orderType',
  }),
  col({
    ColumnCode: 'PrefixFormat',
    labelKey: 'UI.前缀',
    ColumnSn: 2,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'prefixFormat',
  }),
  col({
    ColumnCode: 'SequenceNo',
    labelKey: 'UI.序列号',
    ColumnSn: 3,
    ColumnWidth: 10,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'SuffixFormat',
    labelKey: 'UI.后缀',
    ColumnSn: 4,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'suffixFormat',
  }),
  col({
    ColumnCode: 'OrderNoStep',
    labelKey: 'UI.步长',
    ColumnSn: 5,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'OrderNoPeriod',
    labelKey: 'UI.周期',
    ColumnSn: 6,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'orderNoPeriod',
  }),

  // —— 默认可配置、不显示 ——
  col({
    ColumnCode: 'IsPreix',
    labelKey: 'UI.启用前缀',
    ColumnSn: 7,
    AlignMode: 2,
    cellType: 'boolTag',
  }),
  col({
    ColumnCode: 'IsSuffix',
    labelKey: 'UI.启用后缀',
    ColumnSn: 8,
    AlignMode: 2,
    cellType: 'boolTag',
  }),
  col({
    ColumnCode: 'IsDate',
    labelKey: 'UI.启用周期',
    ColumnSn: 9,
    AlignMode: 2,
    cellType: 'boolTag',
  }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 10 }),
]
