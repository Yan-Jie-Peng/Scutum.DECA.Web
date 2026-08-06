/** 在线诊断点位列表 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Tag'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前在线诊断点位列表一致；不含各类 Id。
 * RealtimeValue / LastUpdateTime / Status 列表展示走实时推送（store）。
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
    ColumnCode: 'TagFullName',
    labelKey: 'UI.点位名称',
    ColumnSn: 1,
    ColumnWidth: 28,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ValueType',
    labelKey: 'UI.数据类型',
    ColumnSn: 2,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'valueType',
  }),
  col({
    ColumnCode: 'RealtimeValue',
    labelKey: 'UI.点位值',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'tagRealtimeValue',
  }),
  col({
    ColumnCode: 'LastUpdateTime',
    labelKey: 'UI.时间',
    ColumnSn: 4,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'tagRealtimeTime',
  }),
  col({
    ColumnCode: 'Status',
    labelKey: 'UI.质量',
    ColumnSn: 5,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'tagRealtimeStatus',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 6,
    ColumnWidth: 12,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'TagAddress', labelKey: 'UI.点位地址', ColumnSn: 7 }),
  col({ ColumnCode: 'TagTopic', labelKey: 'UI.主题', ColumnSn: 8 }),
  col({ ColumnCode: 'ChannelName', labelKey: 'UI.通道名称', ColumnSn: 9 }),
  col({ ColumnCode: 'DeviceName', labelKey: 'UI.设备名称', ColumnSn: 10 }),
  col({
    ColumnCode: 'TagType',
    labelKey: 'UI.点位类型',
    ColumnSn: 11,
    AlignMode: 2,
    cellType: 'tagType',
  }),
  col({
    ColumnCode: 'CalcMethod',
    labelKey: 'UI.计算方法',
    ColumnSn: 12,
    AlignMode: 2,
    cellType: 'calcMethod',
  }),
  col({ ColumnCode: 'CalcExpression', labelKey: 'UI.计算表达式', ColumnSn: 13 }),
  col({
    ColumnCode: 'RwType',
    labelKey: 'UI.读写类型',
    ColumnSn: 14,
    AlignMode: 2,
    cellType: 'rwType',
  }),
  col({ ColumnCode: 'DefaultValue', labelKey: 'UI.缺省值', ColumnSn: 15 }),
  col({
    ColumnCode: 'UploadMethod',
    labelKey: 'UI.上传方法',
    ColumnSn: 16,
    AlignMode: 2,
    cellType: 'uploadMethod',
  }),
]
