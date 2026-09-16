/** 部门 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'Department'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含 DeptId / ParentId / DeptArea / DeptEmp。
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
    ColumnCode: 'DeptCode',
    labelKey: 'UI.编码',
    ColumnSn: 1,
    ColumnWidth: 15,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'DeptName',
    labelKey: 'UI.名称',
    ColumnSn: 2,
    ColumnWidth: 20,
    IsVisible: true,
  }),

  // —— 默认可配置、不显示 ——
  col({ ColumnCode: 'ParentName', labelKey: 'UI.上级部门', ColumnSn: 3 }),
  col({ ColumnCode: 'ErpInnerUser', labelKey: 'UI.ERP入库账号', ColumnSn: 4 }),
  col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 5 }),
]
