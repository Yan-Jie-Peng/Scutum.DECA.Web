/** 设备维修单 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'EqRepairOrder'

/**
 * 前端默认列配置（不含操作列）。
 * 不含各类 Id。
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
  // —— 默认可见：扫列表够用 ——
  col({
    ColumnCode: 'EqRepairOrderNO',
    labelKey: 'UI.维修单据号',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqRepairOrderStatus',
    labelKey: 'UI.状态',
    ColumnSn: 2,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'eqRepairOrderStatus',
  }),
  col({
    ColumnCode: 'EqRepairReqNO',
    labelKey: 'UI.故障登记单号',
    ColumnSn: 3,
    ColumnWidth: 11,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqCode',
    labelKey: 'UI.设备编码',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqName',
    labelKey: 'UI.设备名称',
    ColumnSn: 5,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'AssignToName',
    labelKey: 'UI.维修人',
    ColumnSn: 6,
    ColumnWidth: 10,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'Solution',
    labelKey: 'UI.故障改善对策',
    ColumnSn: 7,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedAt',
    labelKey: 'UI.创建时间',
    ColumnSn: 8,
    ColumnWidth: 13,
    IsVisible: true,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),

  // —— 默认可配置、不显示 ——
  col({
    ColumnCode: 'RootCause',
    labelKey: 'UI.维修描述',
    ColumnSn: 9,
    ColumnWidth: 14,
  }),
  col({
    ColumnCode: 'RepairResult',
    labelKey: 'UI.维修结果',
    ColumnSn: 10,
    ColumnWidth: 10,
    AlignMode: 2,
    cellType: 'eqRepairResult',
  }),
  col({
    ColumnCode: 'CreatedByName',
    labelKey: 'UI.创建人',
    ColumnSn: 11,
    ColumnWidth: 10,
  }),
  col({
    ColumnCode: 'ApprovedByName',
    labelKey: 'UI.审核人',
    ColumnSn: 12,
    ColumnWidth: 10,
  }),
  col({
    ColumnCode: 'ApprovedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 13,
    ColumnWidth: 13,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'StartedAt',
    labelKey: 'UI.启动时间',
    ColumnSn: 14,
    ColumnWidth: 13,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'CompletedAt',
    labelKey: 'UI.完成时间',
    ColumnSn: 15,
    ColumnWidth: 13,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'ClosedByName',
    labelKey: 'UI.确认人',
    ColumnSn: 16,
    ColumnWidth: 10,
  }),
  col({
    ColumnCode: 'ClosedAt',
    labelKey: 'UI.确认时间',
    ColumnSn: 17,
    ColumnWidth: 13,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 18,
    ColumnWidth: 12,
  }),
]
