/** 设备/维保：旧前端字段 ↔ 后端 DTO 映射 */

// ---------- Eq 台账 ----------
export function fromEqDto(dto) {
  if (!dto) return {}
  return {
    ...dto,
    EquipmentId: dto.EqId,
    EquipmentCode: dto.EqCode,
    EquipmentName: dto.EqName,
    EquipmentSpec: dto.EqSpec,
    Brand: dto.EqBrand,
    Attachment: dto.EqImage || [],
  }
}

export function toEqDto(form, userContext = {}) {
  const dto = {
    EqId: form.EqId || form.EquipmentId || 0,
    EqClassId: form.EqClassId || 0,
    DigitalEntityId: form.DigitalEntityId || 0,
    DigitalEntityTypeId: form.DigitalEntityTypeId || 0,
    EqCode: form.EqCode || form.EquipmentCode || '',
    EqName: form.EqName || form.EquipmentName || '',
    EqBrand: form.EqBrand || form.Brand || '',
    EqSpec: form.EqSpec || form.EquipmentSpec || '',
    IsEnable: form.IsEnable !== false,
    Memo: form.Memo || '',
    WorkCenterId: form.WorkCenterId || 0,
    AreaId: form.AreaId || 0,
    SiteId: form.SiteId || userContext.defaultSiteId || 0,
    WorkUnitId: form.WorkUnitId || 0,
    IsHost: form.IsHost !== false,
  }
  const images = form.EqImage || form.Attachment
  if (images && images.length) {
    dto.EqImage = images
  }
  return dto
}

// ---------- EqFailure ----------
export function fromEqFailureDto(dto) {
  if (!dto) return {}
  return {
    ...dto,
    EquipmentFailureId: dto.EqFailureId,
    EquipmentFailureCode: dto.EqFailureCode,
    EquipmentFailureName: dto.EqFailureName,
  }
}

export function toEqFailureDto(form) {
  return {
    EqFailureId: form.EqFailureId || form.EquipmentFailureId || 0,
    EqClassId: form.EqClassId || 0,
    EqFailureCode: form.EqFailureCode || form.EquipmentFailureCode || '',
    EqFailureName: form.EqFailureName || form.EquipmentFailureName || '',
    EqFailureSeverity: form.EqFailureSeverity || 0,
    Memo: form.Memo || '',
  }
}

// ---------- EqInspSpec / EqMaintSpec ----------
const VALUE_TYPE_MAP = { '布尔': 1, '数值': 2, '范围': 3, '枚举': 4, '字符串': 5 }

export function fromEqInspSpecDto(dto) {
  if (!dto) return { DetailItems: [] }
  return {
    ...dto,
    EquipmentInspectionSpecificationId: dto.EqInspSpecId,
    InspectionSpcCode: dto.EqInspSpecCode,
    InspectionSpcName: dto.EqInspSpecName,
    InspectionSpcVersion: dto.EqInspSpecVersion,
    InspectionSpcStatus: String(dto.EqInspSpecStatus),
    EquipmentGroupId: dto.EqClassId,
    EquipmentGroupName: dto.EqClassName,
    DetailItems: (dto.EqInspItem || []).map(fromEqInspItemDto),
  }
}

export function toEqInspSpecDto(form, userId) {
  return {
    EqInspSpecId: form.EqInspSpecId || form.EquipmentInspectionSpecificationId || 0,
    EqClassId: form.EqClassId || form.EquipmentGroupId || 0,
    EqInspSpecCode: form.EqInspSpecCode || form.InspectionSpcCode || '',
    EqInspSpecName: form.EqInspSpecName || form.InspectionSpcName || '',
    EqInspSpecVersion: form.EqInspSpecVersion || form.InspectionSpcVersion || '',
    EqInspSpecStatus: form.EqInspSpecStatus || 100,
    InspCycleType: form.InspCycleType || 0,
    CycleValue: form.CycleValue || 0,
    Memo: form.Memo || '',
    OpUserId: userId || 0,
    OpDateTime: new Date().toISOString(),
    EqInspItem: (form.DetailItems || form.EquipmentInspectionParameter || []).map(toEqInspItemDto),
  }
}

export function fromEqInspItemDto(item) {
  return {
    ...item,
    SN: item.EqInspItemSn,
    ParameterName: item.EqInspItemName,
    StandardValue: item.NominalValue,
    MinimalValue: item.LslValue,
    MaximumValue: item.UslValue,
    ParameterDataSource: item.InspMethodDesc,
    EquipmentInspectionParameterId: item.EqInspItemId,
  }
}

function toEqInspItemDto(item) {
  const vt = typeof item.ValueType === 'number'
    ? item.ValueType
    : (VALUE_TYPE_MAP[item.ParameterDataType] || 5)
  return {
    EqInspItemId: item.EqInspItemId || item.EquipmentInspectionParameterId || 0,
    EqInspItemSn: item.EqInspItemSn || item.SN || 0,
    EqInspItemName: item.EqInspItemName || item.ParameterName || '',
    ValueType: vt,
    ValuePrecision: item.ValuePrecision || 0,
    NominalValue: String(item.NominalValue ?? item.StandardValue ?? ''),
    LslValue: String(item.LslValue ?? item.MinimalValue ?? ''),
    UslValue: String(item.UslValue ?? item.MaximumValue ?? ''),
    InspMethodDesc: item.InspMethodDesc || item.ParameterDataSource || '',
    IsRequired: !!item.IsRequired,
    Memo: item.Memo || '',
  }
}

export function fromEqMaintSpecDto(dto) {
  if (!dto) return { DetailItems: [] }
  return {
    ...dto,
    EquipmentMaintenanceSpecificationId: dto.EqMaintSpecId,
    MaintenanceSpcCode: dto.EqMaintSpecCode,
    MaintenanceSpcName: dto.EqMaintSpecName,
    MaintenanceSpcVersion: dto.EqMaintSpecVersion,
    MaintenanceSpcStatus: String(dto.EqMaintSpecStatus),
    EquipmentGroupId: dto.EqClassId,
    EquipmentGroupName: dto.EqClassName,
    DetailItems: (dto.EqMaintItem || []).map(fromEqMaintItemDto),
  }
}

export function toEqMaintSpecDto(form, userId) {
  return {
    EqMaintSpecId: form.EqMaintSpecId || form.EquipmentMaintenanceSpecificationId || 0,
    EqClassId: form.EqClassId || form.EquipmentGroupId || 0,
    EqMaintSpecCode: form.EqMaintSpecCode || form.MaintenanceSpcCode || '',
    EqMaintSpecName: form.EqMaintSpecName || form.MaintenanceSpcName || '',
    EqMaintSpecVersion: form.EqMaintSpecVersion || form.MaintenanceSpcVersion || '',
    EqMaintSpecStatus: form.EqMaintSpecStatus || 100,
    MaintCycleType: form.MaintCycleType || 0,
    CycleValue: form.CycleValue || 0,
    Memo: form.Memo || '',
    OpUserId: userId || 0,
    OpDateTime: new Date().toISOString(),
    EqMaintItem: (form.DetailItems || form.EquipmentMaintenanceParameter || []).map(toEqMaintItemDto),
  }
}

export function fromEqMaintItemDto(item) {
  return {
    ...item,
    SN: item.EqMaintItemSn,
    ParameterName: item.EqMaintItemName,
    StandardValue: item.NominalValue,
    MinimalValue: item.LslValue,
    MaximumValue: item.UslValue,
    ParameterDataSource: item.MaintMethodDesc,
    EquipmentMaintenanceParameterId: item.EqMaintItemId,
  }
}

function toEqMaintItemDto(item) {
  const vt = typeof item.ValueType === 'number'
    ? item.ValueType
    : (VALUE_TYPE_MAP[item.ParameterDataType] || 5)
  return {
    EqMaintItemId: item.EqMaintItemId || item.EquipmentMaintenanceParameterId || 0,
    EqMaintItemSn: item.EqMaintItemSn || item.SN || 0,
    EqMaintItemName: item.EqMaintItemName || item.ParameterName || '',
    ValueType: vt,
    ValuePrecision: item.ValuePrecision || 0,
    NominalValue: String(item.NominalValue ?? item.StandardValue ?? ''),
    LslValue: String(item.LslValue ?? item.MinimalValue ?? ''),
    UslValue: String(item.UslValue ?? item.MaximumValue ?? ''),
    MaintMethodDesc: item.MaintMethodDesc || item.ParameterDataSource || '',
    IsRequired: !!item.IsRequired,
    Memo: item.Memo || '',
  }
}

// ---------- 工单 / 维修 ----------
function fromEqInspDetailDto(item) {
  if (!item) return {}
  return {
    ...item,
    SN: item.EqInspItemSn,
    ParameterName: item.EqInspItemName,
    ParameterValue: item.EqInspValue ?? '',
    ParameterResult: String(item.EqInspResult ?? ''),
    Memo: item.Remark || '',
  }
}

function toEqInspDetailDto(item) {
  return {
    EqInspDetailId: item.EqInspDetailId || 0,
    EqInspOrderId: item.EqInspOrderId || 0,
    EqInspItemId: item.EqInspItemId || 0,
    EqInspItemSn: item.EqInspItemSn || item.SN || 0,
    EqInspItemName: item.EqInspItemName || item.ParameterName || '',
    EqInspValue: String(item.EqInspValue ?? item.ParameterValue ?? ''),
    EqInspResult: Number(item.EqInspResult ?? item.ParameterResult ?? 0),
    Remark: item.Remark || item.Memo || '',
  }
}

export function fromEqInspOrderDto(dto) {
  if (!dto) return {}
  return {
    ...dto,
    EquipmentInspectionOrderId: dto.EqInspOrderId,
    EquipmentInspectionOrderNO: dto.OrderNO,
    EquipmentId: dto.EqId,
    EquipmentCode: dto.EqCode,
    EquipmentName: dto.EqName,
    EquipmentInspectionSpecificationId: dto.EqInspSpecId,
    EquipmentInspectionSpcName: dto.EqInspSpecName,
    OrderStatus: String(dto.EqInspOrderStatus),
    OrderDate: dto.PlanDate,
    DetailItems: (dto.EqInspDetail || []).map(fromEqInspDetailDto),
  }
}

export function toEqInspOrderDto(form, userId) {
  const details = form.DetailItems || form.EquipmentInspectionOrderDetail || []
  return {
    EqInspOrderId: form.EqInspOrderId || form.EquipmentInspectionOrderId || 0,
    OrderNO: form.OrderNO || form.EquipmentInspectionOrderNO || '',
    EqId: form.EqId || form.EquipmentId || 0,
    EqInspSpecId: form.EqInspSpecId || form.EquipmentInspectionSpecificationId || 0,
    PlanDate: form.PlanDate || form.OrderDate,
    EqInspOrderStatus: form.EqInspOrderStatus || form.OrderStatus || 100,
    Memo: form.Memo || '',
    OpUserId: userId || 0,
    EqInspDetail: details.map(toEqInspDetailDto),
  }
}

export function mapEqInspSpecItemsToOrderDetails(specItems) {
  return (specItems || []).map(item => {
    const row = fromEqInspItemDto(item)
    return { ...row, ParameterValue: '', ParameterResult: '' }
  })
}

function fromEqMaintDetailDto(item) {
  if (!item) return {}
  return {
    ...item,
    SN: item.EqMaintItemSn,
    ParameterName: item.EqMaintItemName,
    IsDone: !!item.IsDone,
    Memo: item.Remark || '',
  }
}

function toEqMaintDetailDto(item) {
  return {
    EqMaintOrderDetailId: item.EqMaintOrderDetailId || 0,
    EqMaintOrderId: item.EqMaintOrderId || 0,
    EqMaintItemId: item.EqMaintItemId || 0,
    EqMaintItemSn: item.EqMaintItemSn || item.SN || 0,
    EqMaintItemName: item.EqMaintItemName || item.ParameterName || '',
    IsDone: !!item.IsDone,
    Remark: item.Remark || item.Memo || '',
  }
}

export function fromEqMaintOrderDto(dto) {
  if (!dto) return {}
  return {
    ...dto,
    EquipmentMaintenanceOrderId: dto.EqMaintOrderId,
    EquipmentMaintenanceOrderNO: dto.OrderNO,
    EquipmentId: dto.EqId,
    EquipmentCode: dto.EqCode,
    EquipmentName: dto.EqName,
    EquipmentMaintenanceSpecificationId: dto.EqMaintSpecId,
    EquipmentMaintenanceSpcName: dto.EqMaintSpecName,
    OrderStatus: String(dto.EqMaintOrderStatus),
    OrderDate: dto.PlanDate,
    DetailItems: (dto.EqMaintOrderDetail || []).map(fromEqMaintDetailDto),
  }
}

export function toEqMaintOrderDto(form, userId) {
  const details = form.DetailItems || form.EquipmentMaintenanceOrderDetail || []
  return {
    EqMaintOrderId: form.EqMaintOrderId || form.EquipmentMaintenanceOrderId || 0,
    OrderNO: form.OrderNO || form.EquipmentMaintenanceOrderNO || '',
    EqId: form.EqId || form.EquipmentId || 0,
    EqMaintSpecId: form.EqMaintSpecId || form.EquipmentMaintenanceSpecificationId || 0,
    PlanDate: form.PlanDate || form.OrderDate,
    EqMaintOrderStatus: form.EqMaintOrderStatus || form.OrderStatus || 100,
    Memo: form.Memo || '',
    OpUserId: userId || 0,
    EqMaintOrderDetail: details.map(toEqMaintDetailDto),
  }
}

export function mapEqMaintSpecItemsToOrderDetails(specItems) {
  return (specItems || []).map(item => {
    const row = fromEqMaintItemDto(item)
    return { ...row, IsDone: false }
  })
}

export function fromEqRepairReqDto(dto) {
  if (!dto) return {}
  return {
    ...dto,
    EquipmentRepairRequisitionOrderId: dto.EqRepairReqId,
    EquipmentRequistionOrderNO: dto.EqRepairReqNO,
    EquipmentRequistionOrderStatus: String(dto.EqRepairReqStatus),
    EquipmentRequistionOrderDate: dto.CreatedAt,
    EquipmentId: dto.EqId,
    EquipmentCode: dto.EqCode,
    EquipmentName: dto.EqName,
    EquipmentFailureId: dto.EqFailureId,
    EquipmentFailureContent: dto.EqFailureDesc,
    EquipmentFailureName: dto.EqFailureName,
  }
}

export function toEqRepairReqDto(form, userId) {
  return {
    EqRepairReqId: form.EqRepairReqId || form.EquipmentRepairRequisitionOrderId || 0,
    EqRepairReqNO: form.EqRepairReqNO || form.EquipmentRequistionOrderNO || '',
    EqId: form.EqId || form.EquipmentId || 0,
    EqFailureId: form.EqFailureId || form.EquipmentFailureId || 0,
    EqFailureDesc: form.EqFailureDesc || form.EquipmentFailureContent || '',
    EqRepairReqStatus: form.EqRepairReqStatus || 100,
    Memo: form.Memo || '',
    OpUserId: userId || 0,
    CreatedBy: form.CreatedBy || userId || 0,
  }
}

export function fromEqRepairOrderDto(dto) {
  if (!dto) return {}
  return {
    ...dto,
    EquipmentRepairOrderId: dto.EqRepairOrderId,
    EquipmentRepairOrderNO: dto.EqRepairOrderNO,
    OrderNO: dto.EqRepairOrderNO,
    EquipmentRepairOrderStatus: String(dto.EqRepairOrderStatus),
    EquipmentRepairRequisitionOrderId: dto.EqRepairReqId,
    EquipmentId: dto.EqId,
    EquipmentCode: dto.EqCode,
    EquipmentName: dto.EqName,
    OrderDate: dto.CreatedAt,
  }
}

export function toEqRepairOrderDto(form, userId) {
  return {
    EqRepairOrderId: form.EqRepairOrderId || form.EquipmentRepairOrderId || 0,
    EqRepairOrderNO: form.EqRepairOrderNO || form.OrderNO || form.EquipmentRepairOrderNO || '',
    EqRepairReqId: form.EqRepairReqId || form.EquipmentRepairRequisitionOrderId || 0,
    EqId: form.EqId || form.EquipmentId || 0,
    EqRepairOrderStatus: form.EqRepairOrderStatus || form.EquipmentRepairOrderStatus || 100,
    Memo: form.Memo || '',
    OpUserId: userId || 0,
    CreatedBy: userId || 0,
  }
}

/** 规范状态：Design=100 Review=200 Release=300 Obsolete=500 */
export const EQ_SPEC_STATUS = {
  DESIGN: 100,
  REVIEW: 200,
  RELEASE: 300,
  OBSOLETE: 500,
}

export function specStatusLabel(status) {
  const s = Number(status)
  const map = { 100: 'UI.设计', 200: 'UI.审核', 300: 'UI.发布', 500: 'UI.废止' }
  return map[s] || String(status)
}
