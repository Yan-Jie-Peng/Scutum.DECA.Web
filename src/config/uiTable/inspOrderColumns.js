/**
 * 质检单（IQC/IPQC/FQC/OQC）共用默认列。
 * @param {{ sourceVisible?: boolean }} options sourceVisible=true 时「生产订单」默认显示（IPQC/FQC）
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

export function buildInspOrderColumns({ sourceVisible = false } = {}) {
  let sn = 1
  const nextSn = () => sn++

  const columns = [
    col({
      ColumnCode: 'InspOrderNo',
      labelKey: 'UI.单据号',
      ColumnSn: nextSn(),
      ColumnWidth: 13,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'InspOrderDate',
      labelKey: 'UI.质检日期',
      ColumnSn: nextSn(),
      ColumnWidth: 10,
      IsVisible: true,
      cellType: 'date',
      formatType: 'date',
      FormatString: 'yyyy-MM-dd',
    }),
    col({
      ColumnCode: 'InspOrderStatus',
      labelKey: 'UI.状态',
      ColumnSn: nextSn(),
      ColumnWidth: 8,
      AlignMode: 2,
      IsVisible: true,
      cellType: 'inspOrderStatus',
    }),
  ]

  if (sourceVisible) {
    columns.push(col({
      ColumnCode: 'SourceOrderNo',
      labelKey: 'UI.生产订单',
      ColumnSn: nextSn(),
      ColumnWidth: 13,
      IsVisible: true,
    }))
    columns.push(col({
      ColumnCode: 'MfgOrderNo',
      labelKey: 'UI.订单号',
      ColumnSn: nextSn(),
      ColumnWidth: 13,
      IsVisible: true,
    }))
    columns.push(col({
      ColumnCode: 'AreaName',
      labelKey: 'UI.区域',
      ColumnSn: nextSn(),
      ColumnWidth: 10,
      IsVisible: true,
    }))
  }

  columns.push(
    col({
      ColumnCode: 'InventoryCode',
      labelKey: 'UI.产品编码',
      ColumnSn: nextSn(),
      ColumnWidth: 12,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'InventoryName',
      labelKey: 'UI.产品名称',
      ColumnSn: nextSn(),
      ColumnWidth: 12,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'BatchNo',
      labelKey: 'UI.样件编号',
      ColumnSn: nextSn(),
      ColumnWidth: 10,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'Qty',
      labelKey: 'UI.检测数量',
      ColumnSn: nextSn(),
      ColumnWidth: 9,
      AlignMode: 2,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'QualifiedQty',
      labelKey: 'UI.合格数量',
      ColumnSn: nextSn(),
      ColumnWidth: 10,
      AlignMode: 2,
      IsVisible: false,
    }),
    col({
      ColumnCode: 'SipName',
      labelKey: 'UI.SIP名称',
      ColumnSn: nextSn(),
      ColumnWidth: 12,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'GeneratedByName',
      labelKey: 'UI.送样员',
      ColumnSn: nextSn(),
      ColumnWidth: 8,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'GeneratedAt',
      labelKey: 'UI.送样时间',
      ColumnSn: nextSn(),
      ColumnWidth: 13,
      IsVisible: true,
      cellType: 'datetime',
      formatType: 'date',
      FormatString: 'yyyy-MM-dd HH:mm',
    }),
    col({
      ColumnCode: 'CreatedByName',
      labelKey: 'UI.检验员',
      ColumnSn: nextSn(),
      ColumnWidth: 8,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'CreatedAt',
      labelKey: 'UI.检验时间',
      ColumnSn: nextSn(),
      ColumnWidth: 13,
      IsVisible: true,
      cellType: 'datetime',
      formatType: 'date',
      FormatString: 'yyyy-MM-dd HH:mm',
    }),
    col({
      ColumnCode: 'JudgedByName',
      labelKey: 'UI.判定员',
      ColumnSn: nextSn(),
      ColumnWidth: 8,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'JudgedAt',
      labelKey: 'UI.判定时间',
      ColumnSn: nextSn(),
      ColumnWidth: 13,
      IsVisible: true,
      cellType: 'datetime',
      formatType: 'date',
      FormatString: 'yyyy-MM-dd HH:mm',
    }),
    col({
      ColumnCode: 'ReviewedByName',
      labelKey: 'UI.审核人',
      ColumnSn: nextSn(),
      ColumnWidth: 8,
      IsVisible: true,
    }),
    col({
      ColumnCode: 'ReviewedAt',
      labelKey: 'UI.审核时间',
      ColumnSn: nextSn(),
      ColumnWidth: 13,
      IsVisible: true,
      cellType: 'datetime',
      formatType: 'date',
      FormatString: 'yyyy-MM-dd HH:mm',
    }),
    col({
      ColumnCode: 'InspResult',
      labelKey: 'UI.检测结果',
      ColumnSn: nextSn(),
      ColumnWidth: 8,
      AlignMode: 2,
      IsVisible: true,
      cellType: 'inspOrderResult',
    }),
  )

  if (!sourceVisible) {
    columns.push(col({ ColumnCode: 'SourceOrderNo', labelKey: 'UI.生产订单', ColumnSn: nextSn() }))
    columns.push(col({ ColumnCode: 'MfgOrderNo', labelKey: 'UI.订单号', ColumnSn: nextSn() }))
    columns.push(col({ ColumnCode: 'AreaName', labelKey: 'UI.区域', ColumnSn: nextSn() }))
  }

  columns.push(col({ ColumnCode: 'Memo', labelKey: 'UI.备注', ColumnSn: nextSn() }))

  return columns
}
