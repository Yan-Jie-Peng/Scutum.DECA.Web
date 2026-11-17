/** 设备维修单 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'EqRepairOrder'

/**
 * 前端默认列配置（不含操作列）。
 * 默认可见列与当前列表一致；不含各类 Id。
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
    ColumnCode: 'EqRepairOrderNO',
    labelKey: 'UI.维修单据号',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedAt',
    labelKey: 'UI.创建时间',
    ColumnSn: 2,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'EqRepairReqNO',
    labelKey: 'UI.申请单号',
    ColumnSn: 3,
    ColumnWidth: 11,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqRepairOrderStatus',
    labelKey: 'UI.状态',
    ColumnSn: 4,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'eqRepairOrderStatus',
  }),
  col({
    ColumnCode: 'AssignToName',
    labelKey: 'UI.维修人',
    ColumnSn: 5,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqCode',
    labelKey: 'UI.设备编码',
    ColumnSn: 6,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqName',
    labelKey: 'UI.设备名称',
    ColumnSn: 7,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  // col({
  //   ColumnCode: 'RootCause',
  //   labelKey: 'UI.根本原因',
  //   ColumnSn: 8,
  //   ColumnWidth: 12,
  //   IsVisible: true,
  // }),
  // col({
  //   ColumnCode: 'Solution',
  //   labelKey: 'UI.维修结果',
  //   ColumnSn: 9,
  //   ColumnWidth: 12,
  //   IsVisible: true,
  // }),

  // —— 默认可配置、不显示（多余字段已注释） ——
  // col({ ColumnCode: 'CreatedByName', labelKey: 'UI.创建人', ColumnSn: 10 }),
  // col({
  //   ColumnCode: 'StartedAt',
  //   labelKey: 'UI.启动时间',
  //   ColumnSn: 11,
  //   cellType: 'datetime',
  //   formatType: 'date',
  //   FormatString: 'yyyy-MM-dd HH:mm',
  // }),
  // col({
  //   ColumnCode: 'CompletedAt',
  //   labelKey: 'UI.完成时间',
  //   ColumnSn: 12,
  //   cellType: 'datetime',
  //   formatType: 'date',
  //   FormatString: 'yyyy-MM-dd HH:mm',
  // }),
  // col({
  //   ColumnCode: 'ClosedAt',
  //   labelKey: 'UI.关闭时间',
  //   ColumnSn: 13,
  //   cellType: 'datetime',
  //   formatType: 'date',
  //   FormatString: 'yyyy-MM-dd HH:mm',
  // }),
  // col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: 14 }),
]
