let Audit = "Audit"//审核和撤审-用Audit
let Publish = "Audit"//发布和取消发布-用Audit
let Add = "Edit"//添加-用Edit
let Edit = "Edit"//编辑-用Edit
let Delete = "Edit"//删除-用Edit
let View = "View"//查看-用View
let Exec = "Exec"//调度-用Exec

let ModuleFunctionJson = {
  "BAS.PhysicalModel.Add": "BAS.PhysicalModel." + Add,
  "BAS.PhysicalModel.Edit": "BAS.PhysicalModel." + Edit,
  "BAS.PhysicalModel.Delete": "BAS.PhysicalModel." + Delete,
  "BAS.PhysicalModel.View": "BAS.PhysicalModel." + View,

  "BAS.Enterprise.Edit": "BAS.Enterprise." + Edit,
  "BAS.Enterprise.View": "BAS.Enterprise." + View,

  "BAS.Factory.Add": "BAS.Factory." + Add,
  "BAS.Factory.Edit": "BAS.Factory." + Edit,
  "BAS.Factory.Delete": "BAS.Factory." + Delete,
  "BAS.Factory.View": "BAS.Factory." + View,

  "BAS.Area.Add": "BAS.Area." + Add,
  "BAS.Area.Edit": "BAS.Area." + Edit,
  "BAS.Area.Delete": "BAS.Area." + Delete,
  "BAS.Area.View": "BAS.Area." + View,

  "BAS.WorkCenter.Add": "BAS.WorkCenter." + Add,
  "BAS.WorkCenter.Edit": "BAS.WorkCenter." + Edit,
  "BAS.WorkCenter.Delete": "BAS.WorkCenter." + Delete,
  "BAS.WorkCenter.View": "BAS.WorkCenter." + View,

  "BAS.Warehouse.Add": "BAS.Warehouse." + Add,
  "BAS.Warehouse.Edit": "BAS.Warehouse." + Edit,
  "BAS.Warehouse.Delete": "BAS.Warehouse." + Delete,
  "BAS.Warehouse.View": "BAS.Warehouse." + View,

  "BAS.Unit.Add": "BAS.Unit." + Add,
  "BAS.Unit.Edit": "BAS.Unit." + Edit,
  "BAS.Unit.Delete": "BAS.Unit." + Delete,
  "BAS.Unit.View": "BAS.Unit." + View,

  "BAS.Inventory.Add": "BAS.Inventory." + Add,
  "BAS.Inventory.Edit": "BAS.Inventory." + Edit,
  "BAS.Inventory.Delete": "BAS.Inventory." + Delete,
  "BAS.Inventory.View": "BAS.Inventory." + View,

  "BAS.Customer.Add": "BAS.Customer." + Add,
  "BAS.Customer.Edit": "BAS.Customer." + Edit,
  "BAS.Customer.Delete": "BAS.Customer." + Delete,
  "BAS.Customer.View": "BAS.Customer." + View,

  "BAS.Supplier.Add": "BAS.Supplier." + Add,
  "BAS.Supplier.Edit": "BAS.Supplier." + Edit,
  "BAS.Supplier.Delete": "BAS.Supplier." + Delete,
  "BAS.Supplier.View": "BAS.Supplier." + View,

  "BAS.WorkGroup.Add": "BAS.WorkGroup." + Add,
  "BAS.WorkGroup.Edit": "BAS.WorkGroup." + Edit,
  "BAS.WorkGroup.Delete": "BAS.WorkGroup." + Delete,
  "BAS.WorkGroup.View": "BAS.WorkGroup." + View,

  "BAS.WorkShift.Add": "BAS.WorkShift." + Add,
  "BAS.WorkShift.Edit": "BAS.WorkShift." + Edit,
  "BAS.WorkShift.Delete": "BAS.WorkShift." + Delete,
  "BAS.WorkShift.View": "BAS.WorkShift." + View,

  "PRC.Bom.Add": "PRC.Bom." + Add,
  "PRC.Bom.Edit": "PRC.Bom." + Edit,
  "PRC.Bom.Audit": "PRC.Bom." + Audit,
  "PRC.Bom.Publish": "PRC.Bom." + Publish,
  "PRC.Bom.Delete": "PRC.Bom." + Delete,
  "PRC.Bom.View": "PRC.Bom." + View,

  "PRC.Routing.Add": "PRC.Routing." + Add,
  "PRC.Routing.Edit": "PRC.Routing." + Edit,
  "PRC.Routing.Audit": "PRC.Routing." + Audit,
  "PRC.Routing.Delete": "PRC.Routing." + Delete,
  "PRC.Routing.View": "PRC.Routing." + View,

  "PRC.Procedure.Add": "PRC.Procedure." + Add,
  "PRC.Procedure.Edit": "PRC.Procedure." + Edit,
  "PRC.Procedure.Delete": "PRC.Procedure." + Delete,
  "PRC.Procedure.View": "PRC.Procedure." + View,

  "PRC.Recipe.Add": "PRC.Recipe." + Add,
  "PRC.Recipe.Edit": "PRC.Recipe." + Edit,
  "PRC.Recipe.Audit": "PRC.Recipe." + Audit,
  "PRC.Recipe.Delete": "PRC.Recipe." + Delete,
  "PRC.Recipe.View": "PRC.Recipe." + View,

  "APS.MfgOrder.Add": "APS.MfgOrder." + Add,
  "APS.MfgOrder.Edit": "APS.MfgOrder." + Edit,
  "APS.MfgOrder.Audit": "APS.MfgOrder." + Audit,
  "APS.MfgOrder.Delete": "APS.MfgOrder." + Delete,
  "APS.MfgOrder.View": "APS.MfgOrder." + View,

  "APS.WorkingCalendar.Add": "APS.WorkingCalendar." + Add,
  "APS.WorkingCalendar.Edit": "APS.WorkingCalendar." + Edit,
  "APS.WorkingCalendar.View": "APS.WorkingCalendar." + View,

  "APS.PlanScheduling.Add": "APS.PlanScheduling." + Add,
  "APS.PlanScheduling.Edit": "APS.PlanScheduling." + Edit,
  "APS.PlanScheduling.Delete": "APS.PlanScheduling." + Delete,
  "APS.PlanScheduling.View": "APS.PlanScheduling." + View,

  "WOM.WorkOrder.Add": "WOM.WorkOrder." + Add,
  "WOM.WorkOrder.Edit": "WOM.WorkOrder." + Edit,
  "WOM.WorkOrder.Audit": "WOM.WorkOrder." + Audit,
  "WOM.WorkOrder.Exec": "WOM.WorkOrder." + Exec,
  "WOM.WorkOrder.Delete": "WOM.WorkOrder." + Delete,
  "WOM.WorkOrder.View": "WOM.WorkOrder." + View,

  "WOM.WorkCpltOrder.Add": "WOM.WorkCpltOrder." + Add,
  "WOM.WorkCpltOrder.Edit": "WOM.WorkCpltOrder." + Edit,
  "WOM.WorkCpltOrder.Audit": "WOM.WorkCpltOrder." + Audit,
  "WOM.WorkCpltOrder.Delete": "WOM.WorkCpltOrder." + Delete,
  "WOM.WorkCpltOrder.View": "WOM.WorkCpltOrder." + View,

  "WOM.WorkOrderReport.View": "WOM.WorkOrderReport." + View,

  "WOM.MyWorkOrder.View": "WOM.MyWorkOrder." + View,

  "EQP.Equipment.Add": "EQP.Equipment." + Add,
  "EQP.Equipment.Edit": "EQP.Equipment." + Edit,
  "EQP.Equipment.Audit": "EQP.Equipment." + Audit,
  "EQP.Equipment.Delete": "EQP.Equipment." + Delete,
  "EQP.Equipment.View": "EQP.Equipment." + View,

  "EQP.EquipmentDebug.Add": "EQP.EquipmentDebug." + Add,
  "EQP.EquipmentDebug.Edit": "EQP.EquipmentDebug." + Edit,
  "EQP.EquipmentDebug.Audit": "EQP.EquipmentDebug." + Audit,
  "EQP.EquipmentDebug.Delete": "EQP.EquipmentDebug." + Delete,
  "EQP.EquipmentDebug.View": "EQP.EquipmentDebug." + View,

  "EQP.EquipmentMonitor.View": "EQP.EquipmentMonitor." + View,

  "EQP.EquipmentReoprt.View": "EQP.EquipmentReoprt." + View,

  "EQP.EquipmentFailure.Add": "EQP.EquipmentFailure." + Add,
  "EQP.EquipmentFailure.Edit": "EQP.EquipmentFailure." + Edit,
  "EQP.EquipmentFailure.Delete": "EQP.EquipEquipmentFailurement." + Delete,
  "EQP.EquipmentFailure.View": "EQP.EquipmentFailure." + View,

  "EQP.EquipmentRepairRequisitionOrder.Add": "EQP.EquipmentRepairRequisitionOrder." + Add,
  "EQP.EquipmentRepairRequisitionOrder.Edit": "EQP.EquipmentRepairRequisitionOrder." + Edit,
  "EQP.EquipmentRepairRequisitionOrder.Audit": "EQP.EquipmentRepairRequisitionOrder." + Audit,
  "EQP.EquipmentRepairRequisitionOrder.Delete": "EQP.EquipmentRepairRequisitionOrder." + Delete,
  "EQP.EquipmentRepairRequisitionOrder.View": "EQP.EquipmentRepairRequisitionOrder." + View,

  "EQP.EquipmentRepairOrder.Add": "EQP.EquipmentRepairOrder." + Add,
  "EQP.EquipmentRepairOrder.Edit": "EQP.EquipmentRepairOrder." + Edit,
  "EQP.EquipmentRepairOrder.Audit": "EQP.EquipmentRepairOrder." + Audit,
  "EQP.EquipmentRepairOrder.Delete": "EQP.EquipmentRepairOrder." + Delete,
  "EQP.EquipmentRepairOrder.View": "EQP.EquipmentRepairOrder." + View,

  "EQP.EquipmentMaintenanceSpecification.Add": "EQP.EquipmentMaintenanceSpecification." + Add,
  "EQP.EquipmentMaintenanceSpecification.Edit": "EQP.EquipmentMaintenanceSpecification." + Edit,
  "EQP.EquipmentMaintenanceSpecification.Audit": "EQP.EquipmentMaintenanceSpecification." + Audit,
  "EQP.EquipmentMaintenanceSpecification.Delete": "EQP.EquipmentMaintenanceSpecification." + Delete,
  "EQP.EquipmentMaintenanceSpecification.View": "EQP.EquipmentMaintenanceSpecification." + View,

  "EQP.EquipmentMaintenanceOrder.Add": "EQP.EquipmentMaintenanceOrder." + Add,
  "EQP.EquipmentMaintenanceOrder.Edit": "EQP.EquipmentMaintenanceOrder." + Edit,
  "EQP.EquipmentMaintenanceOrder.Audit": "EQP.EquipmentMaintenanceOrder." + Audit,
  "EQP.EquipmentMaintenanceOrder.Delete": "EQP.EquipmentMaintenanceOrder." + Delete,
  "EQP.EquipmentMaintenanceOrder.View": "EQP.EquipmentMaintenanceOrder." + View,

  "EQP.EquipmentInspectionSpecification.Add": "EQP.EquipmentInspectionSpecification." + Add,
  "EQP.EquipmentInspectionSpecification.Edit": "EQP.EquipmentInspectionSpecification." + Edit,
  "EQP.EquipmentInspectionSpecification.Audit": "EQP.EquipmentInspectionSpecification." + Audit,
  "EQP.EquipmentInspectionSpecification.Delete": "EQP.EquipmentInspectionSpecification." + Delete,
  "EQP.EquipmentInspectionSpecification.View": "EQP.EquipmentInspectionSpecification." + View,

  "EQP.EquipmentInspectionOrder.Add": "EQP.EquipmentInspectionOrder." + Add,
  "EQP.EquipmentInspectionOrder.Edit": "EQP.EquipmentInspectionOrder." + Edit,
  "EQP.EquipmentInspectionOrder.Audit": "EQP.EquipmentInspectionOrder." + Audit,
  "EQP.EquipmentInspectionOrder.Delete": "EQP.EquipmentInspectionOrder." + Delete,
  "EQP.EquipmentInspectionOrder.View": "EQP.EquipmentInspectionOrder." + View,

  "EQP.EquipmentPartInfo.Add": "EQP.EquipmentPartInfo." + Add,
  "EQP.EquipmentPartInfo.Edit": "EQP.EquipmentPartInfo." + Edit,
  "EQP.EquipmentPartInfo.Delete": "EQP.EquipmentPartInfo." + Delete,
  "EQP.EquipmentPartInfo.View": "EQP.EquipmentPartInfo." + View,

  "EQP.EquipmentPartStockIn.Add": "EQP.EquipmentPartStockIn." + Add,
  "EQP.EquipmentPartStockIn.Edit": "EQP.EquipmentPartStockIn." + Edit,
  "EQP.EquipmentPartStockIn.Audit": "EQP.EquipmentPartStockIn." + Audit,
  "EQP.EquipmentPartStockIn.Delete": "EQP.EquipmentPartStockIn." + Delete,
  "EQP.EquipmentPartStockIn.View": "EQP.EquipmentPartStockIn." + View,

  "EQP.EquipmentPartStockOut.Add": "EQP.EquipmentPartStockOut." + Add,
  "EQP.EquipmentPartStockOut.Edit": "EQP.EquipmentPartStockOut." + Edit,
  "EQP.EquipmentPartStockOut.Audit": "EQP.EquipmentPartStockOut." + Audit,
  "EQP.EquipmentPartStockOut.Delete": "EQP.EquipmentPartStockOut." + Delete,
  "EQP.EquipmentPartStockOut.View": "EQP.EquipmentPartStockOut." + View,

  "EQP.EquipmentPartStocktaking.Add": "EQP.EquipmentPartStocktaking." + Add,
  "EQP.EquipmentPartStocktaking.Edit": "EQP.EquipmentPartStocktaking." + Edit,
  "EQP.EquipmentPartStocktaking.Audit": "EQP.EquipmentPartStocktaking." + Audit,
  "EQP.EquipmentPartStocktaking.Delete": "EQP.EquipmentPartStocktaking." + Delete,
  "EQP.EquipmentPartStocktaking.View": "EQP.EquipmentPartStocktaking." + View,

  "MLD.Mold.Add": "MLD.Mold." + Add,
  "MLD.Mold.Edit": "MLD.Mold." + Edit,
  "MLD.Mold.View": "MLD.Mold." + View,

  "MLD.MoldPosition.Add": "MLD.MoldPosition." + Add,
  "MLD.MoldPosition.Edit": "MLD.MoldPosition." + Edit,
  "MLD.MoldPosition.Delete": "MLD.MoldPosition." + Delete,
  "MLD.MoldPosition.View": "MLD.MoldPosition." + View,

  "MLD.MoldInspectionItem.Add": "MLD.MoldInspectionItem." + Add,
  "MLD.MoldInspectionItem.Edit": "MLD.MoldInspectionItem." + Edit,
  "MLD.MoldInspectionItem.Delete": "MLD.MoldInspectionItem." + Delete,
  "MLD.MoldInspectionItem.View": "MLD.MoldInspectionItem." + View,

  "MLD.MoldInspectionSpec.Add": "MLD.MoldInspectionSpec." + Add,
  "MLD.MoldInspectionSpec.Edit": "MLD.MoldInspectionSpec." + Edit,
  "MLD.MoldInspectionSpec.Delete": "MLD.MoldInspectionSpec." + Delete,
  "MLD.MoldInspectionSpec.View": "MLD.MoldInspectionSpec." + View,

  "MLD.MoldInspectionOrder.Add": "MLD.MoldInspectionOrder." + Add,
  "MLD.MoldInspectionOrder.Edit": "MLD.MoldInspectionOrder." + Edit,
  "MLD.MoldInspectionOrder.Audit": "MLD.MoldInspectionOrder." + Audit,
  "MLD.MoldInspectionOrder.Delete": "MLD.MoldInspectionOrder." + Delete,
  "MLD.MoldInspectionOrder.View": "MLD.MoldInspectionOrder." + View,

  "MLD.MoldStockInit.Add": "MLD.MoldStockInit." + Add,
  "MLD.MoldStockInit.Edit": "MLD.MoldStockInit." + Edit,
  "MLD.MoldStockInit.Delete": "MLD.MoldStockInit." + Delete,
  "MLD.MoldStockInit.View": "MLD.MoldStockInit." + View,

  "MLD.MoldStockOut.Add": "MLD.MoldStockOut." + Add,
  "MLD.MoldStockOut.Edit": "MLD.MoldStockOut." + Edit,
  "MLD.MoldStockOut.Delete": "MLD.MoldStockOut." + Delete,
  "MLD.MoldStockOut.View": "MLD.MoldStockOut." + View,

  "MLD.MoldStockIn.Add": "MLD.MoldStockIn." + Add,
  "MLD.MoldStockIn.Edit": "MLD.MoldStockIn." + Edit,
  "MLD.MoldStockIn.Delete": "MLD.MoldStockIn." + Delete,
  "MLD.MoldStockIn.View": "MLD.MoldStockIn." + View,

  "MLD.MoldFailure.Add": "MLD.MoldFailure." + Add,
  "MLD.MoldFailure.Edit": "MLD.MoldFailure." + Edit,
  "MLD.MoldFailure.Delete": "MLD.MoldFailure." + Delete,
  "MLD.MoldFailure.View": "MLD.MoldFailure." + View,

  "MLD.MoldFailureDeclare.Add": "MLD.MoldFailureDeclare." + Add,
  "MLD.MoldFailureDeclare.Edit": "MLD.MoldFailureDeclare." + Edit,
  "MLD.MoldFailureDeclare.Delete": "MLD.MoldFailureDeclare." + Delete,
  "MLD.MoldFailureDeclare.View": "MLD.MoldFailureDeclare." + View,

  "MLD.MoldRepairRequest.Add": "MLD.MoldRepairRequest." + Add,
  "MLD.MoldRepairRequest.Edit": "MLD.MoldRepairRequest." + Edit,
  "MLD.MoldRepairRequest.Audit": "MLD.MoldRepairRequest." + Audit,
  "MLD.MoldRepairRequest.Delete": "MLD.MoldRepairRequest." + Delete,
  "MLD.MoldRepairRequest.View": "MLD.MoldRepairRequest." + View,

  "MLD.MoldRepairOrder.Add": "MLD.MoldRepairOrder." + Add,
  "MLD.MoldRepairOrder.Edit": "MLD.MoldRepairOrder." + Edit,
  "MLD.MoldRepairOrder.Audit": "MLD.MoldRepairOrder." + Audit,
  "MLD.MoldRepairOrder.Delete": "MLD.MoldRepairOrder." + Delete,
  "MLD.MoldRepairOrder.View": "MLD.MoldRepairOrder." + View,

  "MLD.MoldMaintenanceItem.Add": "MLD.MoldMaintenanceItem." + Add,
  "MLD.MoldMaintenanceItem.Edit": "MLD.MoldMaintenanceItem." + Edit,
  "MLD.MoldMaintenanceItem.Delete": "MLD.MoldMaintenanceItem." + Delete,
  "MLD.MoldMaintenanceItem.View": "MLD.MoldMaintenanceItem." + View,

  "MLD.MoldMaintenanceSpec.Add": "MLD.MoldMaintenanceSpec." + Add,
  "MLD.MoldMaintenanceSpec.Edit": "MLD.MoldMaintenanceSpec." + Edit,
  "MLD.MoldMaintenanceSpec.Delete": "MLD.MoldMaintenanceSpec." + Delete,
  "MLD.MoldMaintenanceSpec.View": "MLD.MoldMaintenanceSpec." + View,

  "MLD.MoldMaintenanceOrder.Add": "MLD.MoldMaintenanceOrder." + Add,
  "MLD.MoldMaintenanceOrder.Edit": "MLD.MoldMaintenanceOrder." + Edit,
  "MLD.MoldMaintenanceOrder.Audit": "MLD.MoldMaintenanceOrder." + Audit,
  "MLD.MoldMaintenanceOrder.Delete": "MLD.MoldMaintenanceOrder." + Delete,
  "MLD.MoldMaintenanceOrder.View": "MLD.MoldMaintenanceOrder." + View,

  "MLD.MoldMonitor.View": "MLD.MoldMonitor." + View,

  "MLD.MoldAccount.View": "MLD.MoldAccount." + View,

  "ENM.Energy.Add": "ENM.Energy." + Add,
  "ENM.Energy.Edit": "ENM.Energy." + Edit,
  "ENM.Energy.Delete": "ENM.Energy." + Delete,
  "ENM.Energy.View": "ENM.Energy." + View,

  "ENM.EnergyPrice.Add": "ENM.EnergyPrice." + Add,
  "ENM.EnergyPrice.Edit": "ENM.EnergyPrice." + Edit,
  "ENM.EnergyPrice.Delete": "ENM.EnergyPrice." + Delete,
  "ENM.EnergyPrice.View": "ENM.EnergyPrice." + View,

  "ENM.Meter.Add": "ENM.Meter." + Add,
  "ENM.Meter.Edit": "ENM.Meter." + Edit,
  "ENM.Meter.Delete": "ENM.Meter." + Delete,
  "ENM.Meter.View": "ENM.Meter." + View,

  "ENM.MeterManualRecord.Add": "ENM.MeterManualRecord." + Add,
  "ENM.MeterManualRecord.Edit": "ENM.MeterManualRecord." + Edit,
  "ENM.MeterManualRecord.Delete": "ENM.MeterManualRecord." + Delete,
  "ENM.MeterManualRecord.View": "ENM.MeterManualRecord." + View,

  "ENM.EnergyScada.Add": "ENM.EnergyScada." + Add,
  "ENM.EnergyScada.Edit": "ENM.EnergyScada." + Edit,
  "ENM.EnergyScada.Delete": "ENM.EnergyScada." + Delete,
  "ENM.EnergyScada.View": "ENM.EnergyScada." + View,

  "ENM.EnergyPerformance.Add": "ENM.EnergyPerformance." + Add,
  "ENM.EnergyPerformance.Edit": "ENM.EnergyPerformance." + Edit,
  "ENM.EnergyPerformance.Delete": "ENM.EnergyPerformance." + Delete,
  "ENM.EnergyPerformance.View": "ENM.EnergyPerformance." + View,

  "ENM.ProductEnergyPerformance.Add": "ENM.ProductEnergyPerformance." + Add,
  "ENM.ProductEnergyPerformance.Edit": "ENM.ProductEnergyPerformance." + Edit,
  "ENM.ProductEnergyPerformance.Delete": "ENM.ProductEnergyPerformance." + Delete,
  "ENM.ProductEnergyPerformance.View": "ENM.ProductEnergyPerformance." + View,

  "ENM.IndicatorPhysical.Add": "ENM.IndicatorPhysical." + Add,
  "ENM.IndicatorPhysical.Edit": "ENM.IndicatorPhysical." + Edit,
  "ENM.IndicatorPhysical.Delete": "ENM.IndicatorPhysical." + Delete,
  "ENM.IndicatorPhysical.View": "ENM.IndicatorPhysical." + View,

  "ENM.IndicatorPhysicalToProduct.Add": "ENM.IndicatorPhysicalToProduct." + Add,
  "ENM.IndicatorPhysicalToProduct.Edit": "ENM.IndicatorPhysicalToProduct." + Edit,
  "ENM.IndicatorPhysicalToProduct.Delete": "ENM.IndicatorPhysicalToProduct." + Delete,
  "ENM.IndicatorPhysicalToProduct.View": "ENM.IndicatorPhysicalToProduct." + View,

  "ENM.EnergyConsumptionPrediction.Add": "ENM.EnergyConsumptionPrediction." + Add,
  "ENM.EnergyConsumptionPrediction.Edit": "ENM.EnergyConsumptionPrediction." + Edit,
  "ENM.EnergyConsumptionPrediction.Delete": "ENM.EnergyConsumptionPrediction." + Delete,
  "ENM.EnergyConsumptionPrediction.View": "ENM.EnergyConsumptionPrediction." + View,

  "ENM.EnergyConsumptionAnalysis.View": "ENM.EnergyConsumptionAnalysis." + View,

  "ENM.EnergyBalance.View": "ENM.EnergyBalance." + View,

  "WHM.WarehousePosition.Add": "WHM.WarehousePosition." + Add,
  "WHM.WarehousePosition.Edit": "WHM.WarehousePosition." + Edit,
  "WHM.WarehousePosition.Delete": "WHM.WarehousePosition." + Delete,
  "WHM.WarehousePosition.View": "WHM.WarehousePosition." + View,

  "WHM.StockOpeningOrder.Add": "WHM.StockOpeningOrder." + Add,
  "WHM.StockOpeningOrder.Edit": "WHM.StockOpeningOrder." + Edit,
  "WHM.StockOpeningOrder.Audit": "WHM.StockOpeningOrder." + Audit,
  "WHM.StockOpeningOrder.Delete": "WHM.StockOpeningOrder." + Delete,
  "WHM.StockOpeningOrder.View": "WHM.StockOpeningOrder." + View,

  "WHM.PurchaseStockInOrder.Add": "WHM.PurchaseStockInOrder." + Add,
  "WHM.PurchaseStockInOrder.Edit": "WHM.PurchaseStockInOrder." + Edit,
  "WHM.PurchaseStockInOrder.Audit": "WHM.PurchaseStockInOrder." + Audit,
  "WHM.PurchaseStockInOrder.Delete": "WHM.PurchaseStockInOrder." + Delete,
  "WHM.PurchaseStockInOrder.View": "WHM.PurchaseStockInOrder." + View,

  "WHM.ProductStockInOrder.Add": "WHM.ProductStockInOrder." + Add,
  "WHM.ProductStockInOrder.Edit": "WHM.ProductStockInOrder." + Edit,
  "WHM.ProductStockInOrder.Audit": "WHM.ProductStockInOrder." + Audit,
  "WHM.ProductStockInOrder.Delete": "WHM.ProductStockInOrder." + Delete,
  "WHM.ProductStockInOrder.View": "WHM.ProductStockInOrder." + View,

  "WHM.OtherStockInOrder.Add": "WHM.OtherStockInOrder." + Add,
  "WHM.OtherStockInOrder.Edit": "WHM.OtherStockInOrder." + Edit,
  "WHM.OtherStockInOrder.Audit": "WHM.OtherStockInOrder." + Audit,
  "WHM.OtherStockInOrder.Delete": "WHM.OtherStockInOrder." + Delete,
  "WHM.OtherStockInOrder.View": "WHM.OtherStockInOrder." + View,

  "WHM.SalesStockOutOrder.Add": "WHM.SalesStockOutOrder." + Add,
  "WHM.SalesStockOutOrder.Edit": "WHM.SalesStockOutOrder." + Edit,
  "WHM.SalesStockOutOrder.Audit": "WHM.SalesStockOutOrder." + Audit,
  "WHM.SalesStockOutOrder.Delete": "WHM.SalesStockOutOrder." + Delete,
  "WHM.SalesStockOutOrder.View": "WHM.SalesStockOutOrder." + View,

  "WHM.MaterialStockOutOrder.Add": "WHM.MaterialStockOutOrder." + Add,
  "WHM.MaterialStockOutOrder.Edit": "WHM.MaterialStockOutOrder." + Edit,
  "WHM.MaterialStockOutOrder.Audit": "WHM.MaterialStockOutOrder." + Audit,
  "WHM.MaterialStockOutOrder.Delete": "WHM.MaterialStockOutOrder." + Delete,
  "WHM.MaterialStockOutOrder.View": "WHM.MaterialStockOutOrder." + View,

  "WHM.OtherStockOutOrder.Add": "WHM.OtherStockOutOrder." + Add,
  "WHM.OtherStockOutOrder.Edit": "WHM.OtherStockOutOrder." + Edit,
  "WHM.OtherStockOutOrder.Audit": "WHM.OtherStockOutOrder." + Audit,
  "WHM.OtherStockOutOrder.Delete": "WHM.OtherStockOutOrder." + Delete,
  "WHM.OtherStockOutOrder.View": "WHM.OtherStockOutOrder." + View,

  "WHM.WarehouseTransferOrder.Add": "WHM.WarehouseTransferOrder." + Add,
  "WHM.WarehouseTransferOrder.Edit": "WHM.WarehouseTransferOrder." + Edit,
  "WHM.WarehouseTransferOrder.Audit": "WHM.WarehouseTransferOrder." + Audit,
  "WHM.WarehouseTransferOrder.Delete": "WHM.WarehouseTransferOrder." + Delete,
  "WHM.WarehouseTransferOrder.View": "WHM.WarehouseTransferOrder." + View,

  "WHM.StocktakingOrder.Add": "WHM.StocktakingOrder." + Add,
  "WHM.StocktakingOrder.Edit": "WHM.StocktakingOrder." + Edit,
  "WHM.StocktakingOrder.Audit": "WHM.StocktakingOrder." + Audit,
  "WHM.StocktakingOrder.Delete": "WHM.StocktakingOrder." + Delete,
  "WHM.StocktakingOrder.View": "WHM.StocktakingOrder." + View,

  "WHM.CurrentStock.Add": "WHM.CurrentStock." + Add,
  "WHM.CurrentStock.Edit": "WHM.CurrentStock." + Edit,
  "WHM.CurrentStock.View": "WHM.CurrentStock." + View,

  "OPM.Staff.Add": "OPM.Staff." + Add,
  "OPM.Staff.Edit": "OPM.Staff." + Edit,
  "OPM.Staff.Delete": "OPM.Staff." + Delete,
  "OPM.Staff.View": "OPM.Staff." + View,

  "OPM.StaffScheduling.Add": "OPM.StaffScheduling." + Add,
  "OPM.StaffScheduling.Edit": "OPM.StaffScheduling." + Edit,
  "OPM.StaffScheduling.Delete": "OPM.StaffScheduling." + Delete,
  "OPM.StaffScheduling.View": "OPM.StaffScheduling." + View,

  "OPM.StaffAttendance.Add": "OPM.StaffAttendance." + Add,
  "OPM.StaffAttendance.Edit": "OPM.StaffAttendance." + Edit,
  "OPM.StaffAttendance.Delete": "OPM.StaffAttendance." + Delete,
  "OPM.StaffAttendance.View": "OPM.StaffAttendance." + View,

  "OPM.MyScheduling.View": "OPM.MyScheduling." + View,

  "ADN.AndonPolicy.Add": "ADN.AndonPolicy." + Add,
  "ADN.AndonPolicy.Edit": "ADN.AndonPolicy." + Edit,
  "ADN.AndonPolicy.Delete": "ADN.AndonPolicy." + Delete,
  "ADN.AndonPolicy.View": "ADN.AndonPolicy." + View,

  "ADN.AndonRecord.Add": "ADN.AndonRecord." + Add,
  "ADN.AndonRecord.Edit": "ADN.AndonRecord." + Edit,
  "ADN.AndonRecord.Delete": "ADN.AndonRecord." + Delete,
  "ADN.AndonRecord.View": "ADN.AndonRecord." + View,

  "ADN.Andon.Add": "ADN.Andon." + Add,
  "ADN.Andon.Edit": "ADN.Andon." + Edit,
  "ADN.Andon.Delete": "ADN.Andon." + Delete,
  "ADN.Andon.View": "ADN.Andon." + View,

  "ADN.MyAndon.Add": "ADN.MyAndon." + Add,
  "ADN.MyAndon.Edit": "ADN.MyAndon." + Edit,
  "ADN.MyAndon.Delete": "ADN.MyAndon." + Delete,
  "ADN.MyAndon.View": "ADN.MyAndon." + View,

  "IOT.DataLink.Add": "IOT.DataLink." + Add,
  "IOT.DataLink.Edit": "IOT.DataLink." + Edit,
  "IOT.DataLink.Delete": "IOT.DataLink." + Delete,
  "IOT.DataLink.View": "IOT.DataLink." + View,

  "IOT.DataMonitor.Add": "IOT.DataMonitor." + Add,
  "IOT.DataMonitor.Edit": "IOT.DataMonitor." + Edit,
  "IOT.DataMonitor.Delete": "IOT.DataMonitor." + Delete,
  "IOT.DataMonitor.View": "IOT.DataMonitor." + View,

  "SYS.User.Add": "SYS.User." + Add,
  "SYS.User.Edit": "SYS.User." + Edit,
  "SYS.User.Audit": "SYS.User." + Audit,
  "SYS.User.Delete": "SYS.User." + Delete,
  "SYS.User.View": "SYS.User." + View,

  "SYS.Role.Add": "SYS.Role." + Add,
  "SYS.Role.Edit": "SYS.Role." + Edit,
  "SYS.Role.Delete": "SYS.Role." + Delete,
  "SYS.Role.View": "SYS.Role." + View,

  "SYS.Navigation.Add": "SYS.Navigation." + Add,
  "SYS.Navigation.Edit": "SYS.Navigation." + Edit,
  "SYS.Navigation.Delete": "SYS.Navigation." + Delete,
  "SYS.Navigation.View": "SYS.Navigation." + View,

  "SYS.Authority.Add": "SYS.Authority." + Add,
  "SYS.Authority.Edit": "SYS.Authority." + Edit,
  "SYS.Authority.Delete": "SYS.Authority." + Delete,
  "SYS.Authority.View": "SYS.Authority." + View,

  "SYS.OrderNO.Add": "SYS.OrderNO." + Add,
  "SYS.OrderNO.Edit": "SYS.OrderNO." + Edit,
  "SYS.OrderNO.Delete": "SYS.OrderNO." + Delete,
  "SYS.OrderNO.View": "SYS.OrderNO." + View,

  "SYS.Dictionary.Add": "SYS.Dictionary." + Add,
  "SYS.Dictionary.Edit": "SYS.Dictionary." + Edit,
  "SYS.Dictionary.Delete": "SYS.Dictionary." + Delete,
  "SYS.Dictionary.View": "SYS.Dictionary." + View,

  "SYS.Dashboard.Add": "SYS.Dashboard." + Add,
  "SYS.Dashboard.Edit": "SYS.Dashboard." + Edit,
  "SYS.Dashboard.Delete": "SYS.Dashboard." + Delete,
  "SYS.Dashboard.View": "SYS.Dashboard." + View,

  "SYS.MailServer.Add": "SYS.MailServer." + Add,
  "SYS.MailServer.Edit": "SYS.MailServer." + Edit,
  "SYS.MailServer.Delete": "SYS.MailServer." + Delete,
  "SYS.MailServer.View": "SYS.MailServer." + View,

  "SYS.SystemLicense.Add": "SYS.SystemLicense." + Add,
  "SYS.SystemLicense.Edit": "SYS.SystemLicense." + Edit,
  "SYS.SystemLicense.Delete": "SYS.SystemLicense." + Delete,
  "SYS.SystemLicense.View": "SYS.SystemLicense." + View,

  "SYS.Subtitle.Add": "SYS.Subtitle." + Add,
  "SYS.Subtitle.Edit": "SYS.Subtitle." + Edit,
  "SYS.Subtitle.Delete": "SYS.Subtitle." + Delete,
  "SYS.Subtitle.View": "SYS.Subtitle." + View,

  "SYS.SystemSetting.Add": "SYS.SystemSetting." + Add,
  "SYS.SystemSetting.Edit": "SYS.SystemSetting." + Edit,
  "SYS.SystemSetting.Delete": "SYS.SystemSetting." + Delete,
  "SYS.SystemSetting.View": "SYS.SystemSetting." + View,

  "SYS.Param.Add": "SYS.Param." + Add,
  "SYS.Param.Edit": "SYS.Param." + Edit,
  "SYS.Param.Delete": "SYS.Param." + Delete,
  "SYS.Param.View": "SYS.Param." + View,

  "SYS.Prop.Add": "SYS.Prop." + Add,
  "SYS.Prop.Edit": "SYS.Prop." + Edit,
  "SYS.Prop.Delete": "SYS.Prop." + Delete,
  "SYS.Prop.View": "SYS.Prop." + View,

  "QCM.InspItem.Add": "QCM.InspItem." + Add,
  "QCM.InspItem.Edit": "QCM.InspItem." + Edit,
  "QCM.InspItem.Delete": "QCM.InspItem." + Delete,
  "QCM.InspItem.View": "QCM.InspItem." + View,

  "QCM.Sip.Add": "QCM.Sip." + Add,
  "QCM.Sip.Edit": "QCM.Sip." + Edit,
  "QCM.Sip.Audit": "QCM.Sip." + Audit,
  "QCM.Sip.Delete": "QCM.Sip." + Delete,
  "QCM.Sip.View": "QCM.Sip." + View,

  "QCM.InspOrder.Add": "QCM.InspOrder." + Add,
  "QCM.InspOrder.Edit": "QCM.InspOrder." + Edit,
  "QCM.InspOrder.Audit": "QCM.InspOrder." + Audit,
  "QCM.InspOrder.Delete": "QCM.InspOrder." + Delete,
  "QCM.InspOrder.View": "QCM.InspOrder." + View,

  "QCM.SipBizType.Add": "QCM.SipBizType." + Add,
  "QCM.SipBizType.Edit": "QCM.SipBizType." + Edit,
  "QCM.SipBizType.Delete": "QCM.SipBizType." + Delete,
  "QCM.SipBizType.View": "QCM.SipBizType." + View,

  "ALM.Alarm.Add": "ALM.Alarm." + Add,
  "ALM.Alarm.Edit": "ALM.Alarm." + Edit,
  "ALM.Alarm.Delete": "ALM.Alarm." + Delete,
  "ALM.Alarm.View": "ALM.Alarm." + View,

  "MTC.MaterialReq.Add": "MTC.MaterialReq." + Add,
  "MTC.MaterialReq.Edit": "MTC.MaterialReq." + Edit,
  "MTC.MaterialReq.Delete": "MTC.MaterialReq." + Delete,
  "MTC.MaterialReq.View": "MTC.MaterialReq." + View,

  "MTC.OnsiteStorageZone.Add": "MTC.OnsiteStorageZone." + Add,
  "MTC.OnsiteStorageZone.Edit": "MTC.OnsiteStorageZone." + Edit,
  "MTC.OnsiteStorageZone.Delete": "MTC.OnsiteStorageZone." + Delete,
  "MTC.OnsiteStorageZone.View": "MTC.OnsiteStorageZone." + View,

  "MTC.OnsiteStorageMateriaDef.Add": "MTC.OnsiteStorageMateriaDef." + Add,
  "MTC.OnsiteStorageMateriaDef.Edit": "MTC.OnsiteStorageMateriaDef." + Edit,
  "MTC.OnsiteStorageMateriaDef.Delete": "MTC.OnsiteStorageMateriaDef." + Delete,
  "MTC.OnsiteStorageMateriaDef.View": "MTC.OnsiteStorageMateriaDef." + View,

  "MTC.OnsiteStockRecord.Add": "MTC.OnsiteStockRecord." + Add,
  "MTC.OnsiteStockRecord.Edit": "MTC.OnsiteStockRecord." + Edit,
  "MTC.OnsiteStockRecord.Delete": "MTC.OnsiteStockRecord." + Delete,
  "MTC.OnsiteStockRecord.View": "MTC.OnsiteStockRecord." + View,

  "MTC.OnsiteCurrentStock.Add": "MTC.OnsiteCurrentStock." + Add,
  "MTC.OnsiteCurrentStock.Edit": "MTC.OnsiteCurrentStock." + Edit,
  "MTC.OnsiteCurrentStock.Delete": "MTC.OnsiteCurrentStock." + Delete,
  "MTC.OnsiteCurrentStock.View": "MTC.OnsiteCurrentStock." + View,

  "TLM.Tool.Add": "TLM.Tool." + Add,
  "TLM.Tool.Edit": "TLM.Tool." + Edit,
  "TLM.Tool.Delete": "TLM.Tool." + Delete,
  "TLM.Tool.View": "TLM.Tool." + View,

  "TLM.ToolingCurrentStock.Add": "TLM.ToolingCurrentStock." + Add,
  "TLM.ToolingCurrentStock.Edit": "TLM.ToolingCurrentStock." + Edit,
  "TLM.ToolingCurrentStock.Delete": "TLM.ToolingCurrentStock." + Delete,
  "TLM.ToolingCurrentStock.View": "TLM.ToolingCurrentStock." + View,

  "TLM.ToolingStockRecord.Add": "TLM.ToolingStockRecord." + Add,
  "TLM.ToolingStockRecord.Edit": "TLM.ToolingStockRecord." + Edit,
  "TLM.ToolingStockRecord.Delete": "TLM.ToolingStockRecord." + Delete,
  "TLM.ToolingStockRecord.View": "TLM.ToolingStockRecord." + View,

  "TLM.ToolingStockInRecord.Add": "TLM.ToolingStockInRecord." + Add,
  "TLM.ToolingStockInRecord.Edit": "TLM.ToolingStockInRecord." + Edit,
  "TLM.ToolingStockInRecord.Delete": "TLM.ToolingStockInRecord." + Delete,
  "TLM.ToolingStockInRecord.View": "TLM.ToolingStockInRecord." + View,

  "TLM.ToolingStockOutRecord.Add": "TLM.ToolingStockOutRecord." + Add,
  "TLM.ToolingStockOutRecord.Edit": "TLM.ToolingStockOutRecord." + Edit,
  "TLM.ToolingStockOutRecord.Delete": "TLM.ToolingStockOutRecord." + Delete,
  "TLM.ToolingStockOutRecord.View": "TLM.ToolingStockOutRecord." + View,
}
export default ModuleFunctionJson