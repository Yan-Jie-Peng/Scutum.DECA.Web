/** 人员 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Employee'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 EmplId / EmpUserId。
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
    ColumnCode: 'EmplCode',
    labelKey: 'UI.人员编码',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EmplName',
    labelKey: 'UI.人员姓名',
    ColumnSn: 2,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EmpStatus',
    labelKey: 'UI.人员状态',
    ColumnSn: 3,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'empStatus',
  }),
  col({
    ColumnCode: 'EmpContractType',
    labelKey: 'UI.合同类型',
    ColumnSn: 4,
    ColumnWidth: 10,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'empContractType',
  }),
  col({
    ColumnCode: 'UserName',
    labelKey: 'UI.关联用户',
    ColumnSn: 5,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'TerminatedAt',
    labelKey: 'UI.离职时间',
    ColumnSn: 6,
    ColumnWidth: 12,
    IsVisible: true,
    cellType: 'date',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd',
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'UserCode', labelKey: 'UI.用户编码', ColumnSn: 7 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 8 }),
]
