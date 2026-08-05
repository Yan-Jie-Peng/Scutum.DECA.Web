/** 班次管理（产线排班）UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'LineShiftSchedule'

/**
 * 前端默认列配置（不含序号、操作列）。
 * 默认可见列与当前页面一致；其余可配置字段默认隐藏、列宽 0（不含各类 Id）。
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
  // —— 当前列表默认可见 ——
  col({
    ColumnCode: 'ScheduleDate',
    labelKey: 'UI.排班日期',
    ColumnSn: 1,
    ColumnWidth: 10,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),
  col({
    ColumnCode: 'WorkShiftName',
    labelKey: 'UI.班次',
    ColumnSn: 2,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'WorkGroupName',
    labelKey: 'UI.班组',
    ColumnSn: 3,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'LaborCount',
    labelKey: 'UI.人员数量',
    ColumnSn: 4,
    ColumnWidth: 8,
    AlignMode: 3,
    IsVisible: true,
    cellType: 'number',
    formatType: 'number',
  }),
  col({
    ColumnCode: 'ShiftRunStatus',
    labelKey: 'UI.状态',
    ColumnSn: 5,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'shiftRunStatus',
  }),
  col({
    ColumnCode: 'StartLeaderUserName',
    labelKey: 'UI.开班线长',
    ColumnSn: 6,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'StartAt',
    labelKey: 'UI.开班时间',
    ColumnSn: 7,
    ColumnWidth: 15,
    IsVisible: true,
    cellType: 'startAtLink',
  }),
  col({
    ColumnCode: 'EndLeaderUserName',
    labelKey: 'UI.结班线长',
    ColumnSn: 8,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EndAt',
    labelKey: 'UI.结班时间',
    ColumnSn: 9,
    ColumnWidth: 15,
    IsVisible: true,
    cellType: 'endAtLink',
  }),
  col({
    ColumnCode: 'CreatedByUserName',
    labelKey: 'UI.创建人',
    ColumnSn: 10,
    ColumnWidth: 8,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedAt',
    labelKey: 'UI.创建时间',
    ColumnSn: 11,
    ColumnWidth: 15,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm:ss',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'AreaName', labelKey: 'UI.区域', ColumnSn: 12 }),
  col({ ColumnCode: 'AreaCode', labelKey: 'UI.区域编码', ColumnSn: 13 }),
  col({ ColumnCode: 'WorkShiftCode', labelKey: 'UI.班次编码', ColumnSn: 14 }),
  col({ ColumnCode: 'WorkGroupCode', labelKey: 'UI.班组编码', ColumnSn: 15 }),
]
