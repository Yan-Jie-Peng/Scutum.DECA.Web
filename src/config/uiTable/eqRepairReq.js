/** 设备故障登记 UiTableCode，与后端 UiTable.UiTableCode 对应 */
export const UI_TABLE_CODE = 'EqRepairReq'

/**
 * 前端默认列配置（不含操作列）。
 * 不含各类 Id；嵌套维修单不作为列表列。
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
    ColumnCode: 'EqRepairReqNO',
    labelKey: 'UI.故障登记单号',
    ColumnSn: 1,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqRepairReqStatus',
    labelKey: 'UI.状态',
    ColumnSn: 2,
    ColumnWidth: 8,
    AlignMode: 2,
    IsVisible: true,
    cellType: 'eqRepairReqStatus',
  }),
  col({
    ColumnCode: 'EqCode',
    labelKey: 'UI.设备编码',
    ColumnSn: 3,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqName',
    labelKey: 'UI.设备名称',
    ColumnSn: 4,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqFailureName',
    labelKey: 'UI.故障缺陷',
    ColumnSn: 5,
    ColumnWidth: 12,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'EqFailureDesc',
    labelKey: 'UI.故障描述',
    ColumnSn: 6,
    ColumnWidth: 14,
    IsVisible: true,
  }),
  col({
    ColumnCode: 'CreatedByName',
    labelKey: 'UI.创建人',
    ColumnSn: 7,
    ColumnWidth: 10,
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
    ColumnCode: 'EqFailureCode',
    labelKey: 'UI.故障编码',
    ColumnSn: 9,
    ColumnWidth: 10,
  }),
  col({
    ColumnCode: 'ApprovedByName',
    labelKey: 'UI.审核人',
    ColumnSn: 10,
    ColumnWidth: 10,
  }),
  col({
    ColumnCode: 'ApprovedAt',
    labelKey: 'UI.审核时间',
    ColumnSn: 11,
    ColumnWidth: 13,
    cellType: 'datetime',
    formatType: 'date',
    FormatString: 'yyyy-MM-dd HH:mm',
  }),
  col({
    ColumnCode: 'Memo',
    labelKey: 'UI.备注',
    ColumnSn: 12,
    ColumnWidth: 12,
  }),
]
