/** 系统公告 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Subtitle'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 SubtitleId / SubtitleTypeId。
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
    ColumnCode: 'SubtitleSN',
    labelKey: 'UI.序号',
    ColumnSn: 1,
    ColumnWidth: 6,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'SubtitleTypeName',
    labelKey: 'UI.类型',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'SubtitleContext',
    labelKey: 'UI.内容',
    ColumnSn: 3,
    ColumnWidth: 28,
    IsVisible: true,
    cellType: 'html',
  }),
  col({
    ColumnCode: 'IsEnable',
    labelKey: 'UI.是否启用',
    ColumnSn: 4,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'boolTag',
  }),

  // —— 默认可配置、不显示 ——
  col({
    ColumnCode: 'Frequency',
    labelKey: 'UI.播放频率',
    ColumnSn: 5,
    AlignMode: 3,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'ForeColor',
    labelKey: 'UI.文字颜色',
    ColumnSn: 6,
    AlignMode: 2,
    cellType: 'colorValue',
  }),
  col({
    ColumnCode: 'BackColor',
    labelKey: 'UI.背景色',
    ColumnSn: 7,
    AlignMode: 2,
    cellType: 'colorValue',
  }),
]
