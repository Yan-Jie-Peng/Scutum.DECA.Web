/** 参数报警设置 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'ParamAlarmSetting'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含各类 Id / 嵌套策略明细。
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
    ColumnCode: 'AlarmSourceName',
    labelKey: 'UI.报警来源名称',
    ColumnSn: 1,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'AlarmType',
    labelKey: 'UI.报警方式',
    ColumnSn: 2,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'alarmType',
  }),
  col({
    ColumnCode: 'ParamSourceName',
    labelKey: 'UI.参数源名称',
    ColumnSn: 3,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'ParamName',
    labelKey: 'UI.参数名称',
    ColumnSn: 4,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'TotalCount',
    labelKey: 'UI.累计报警次数',
    ColumnSn: 5,
    ColumnWidth: 12,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'TotalDuration',
    labelKey: 'UI.累计报警时长',
    ColumnSn: 6,
    ColumnWidth: 14,
    IsVisible: true,
    cellType: 'alarmDuration',
  }),

  // —— 默认可配置、不显示 ——
  col({
    ColumnCode: 'ParamSource',
    labelKey: 'UI.参数源',
    ColumnSn: 7,
    AlignMode: 2,
    cellType: 'paramSource',
  }),
  col({
    ColumnCode: 'CompareMethod',
    labelKey: 'UI.报警条件',
    ColumnSn: 8,
    AlignMode: 2,
    cellType: 'compareMethod',
  }),
  col({
    ColumnCode: 'Threshold',
    labelKey: 'UI.上限值',
    ColumnSn: 9,
    AlignMode: 3,
  }),
]
