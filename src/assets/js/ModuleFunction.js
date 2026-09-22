let Audit = "Audit"//审核和撤审-用Audit
let Publish = "Audit"//发布和取消发布-用Audit
let Add = "Edit"//添加-用Edit
let Edit = "Edit"//编辑-用Edit
let Delete = "Edit"//删除-用Edit
let View = "View"//查看-用View
let Exec = "Exec"//调度-用Exec
let Standard = "Standard"//置顶回复-用Standard
let ModuleFunctionJson = {
  "BAS.Bom.Add": "BAS.Bom." + Add,
  "BAS.Bom.Edit": "BAS.Bom." + Edit,
  "BAS.Bom.Delete": "BAS.Bom." + Delete,
  "BAS.Bom.Audit": "BAS.Bom." + Audit,
  "BAS.Bom.View": "BAS.Bom." + View,

  "BAS.Customer.Add": "BAS.Customer." + Add,
  "BAS.Customer.Edit": "BAS.Customer." + Edit,
  "BAS.Customer.Delete": "BAS.Customer." + Delete,
  "BAS.Customer.View": "BAS.Customer." + View,

  "BAS.Department.Add": "BAS.Department." + Add,
  "BAS.Department.Edit": "BAS.Department." + Edit,
  "BAS.Department.Delete": "BAS.Department." + Delete,
  "BAS.Department.View": "BAS.Department." + View,

  "BAS.Inventory.Add": "BAS.Inventory." + Add,
  "BAS.Inventory.Edit": "BAS.Inventory." + Edit,
  "BAS.Inventory.Delete": "BAS.Inventory." + Delete,
  "BAS.Inventory.View": "BAS.Inventory." + View,

  "BAS.Labor.Add": "BAS.Labor." + Add,
  "BAS.Labor.Edit": "BAS.Labor." + Edit,
  "BAS.Labor.Delete": "BAS.Labor." + Delete,
  "BAS.Labor.View": "BAS.Labor." + View,

  "BAS.LogicalResource.Add": "BAS.LogicalResource." + Add,
  "BAS.LogicalResource.Edit": "BAS.LogicalResource." + Edit,
  "BAS.LogicalResource.Delete": "BAS.LogicalResource." + Delete,
  "BAS.LogicalResource.View": "BAS.LogicalResource." + View,

  "BAS.Routing.Add": "BAS.Routing." + Add,
  "BAS.Routing.Edit": "BAS.Routing." + Edit,
  "BAS.Routing.Delete": "BAS.Routing." + Delete,
  "BAS.Routing.Audit": "BAS.Routing." + Audit,
  "BAS.Routing.View": "BAS.Routing." + View,

  "BAS.Sop.Add": "BAS.Sop." + Add,
  "BAS.Sop.Edit": "BAS.Sop." + Edit,
  "BAS.Sop.Delete": "BAS.Sop." + Delete,
  "BAS.Sop.Audit": "BAS.Sop." + Audit,
  "BAS.Sop.View": "BAS.Sop." + View,

  "BAS.Supplier.Add": "BAS.Supplier." + Add,
  "BAS.Supplier.Edit": "BAS.Supplier." + Edit,
  "BAS.Supplier.Delete": "BAS.Supplier." + Delete,
  "BAS.Supplier.View": "BAS.Supplier." + View,

  "BAS.Unit.Add": "BAS.Unit." + Add,
  "BAS.Unit.Edit": "BAS.Unit." + Edit,
  "BAS.Unit.Delete": "BAS.Unit." + Delete,
  "BAS.Unit.View": "BAS.Unit." + View,

  "BAS.WorkCalendar.Add": "BAS.WorkCalendar." + Add,
  "BAS.WorkCalendar.Edit": "BAS.WorkCalendar." + Edit,
  "BAS.WorkCalendar.Delete": "BAS.WorkCalendar." + Delete,
  "BAS.WorkCalendar.View": "BAS.WorkCalendar." + View,

  "BAS.WorkGroup.Add": "BAS.WorkGroup." + Add,
  "BAS.WorkGroup.Edit": "BAS.WorkGroup." + Edit,
  "BAS.WorkGroup.Delete": "BAS.WorkGroup." + Delete,
  "BAS.WorkGroup.View": "BAS.WorkGroup." + View,

  "BAS.WorkShift.Add": "BAS.WorkShift." + Add,
  "BAS.WorkShift.Edit": "BAS.WorkShift." + Edit,
  "BAS.WorkShift.Delete": "BAS.WorkShift." + Delete,
  "BAS.WorkShift.View": "BAS.WorkShift." + View,

  "APS.MfgAttainmentRateReport.Add": "APS.MfgAttainmentRateReport." + Add,
  "APS.MfgAttainmentRateReport.Edit": "APS.MfgAttainmentRateReport." + Edit,
  "APS.MfgAttainmentRateReport.Delete": "APS.MfgAttainmentRateReport." + Delete,
  "APS.MfgAttainmentRateReport.View": "APS.MfgAttainmentRateReport." + View,

  "APS.MfgOnTimeRateReport.Add": "APS.MfgOnTimeRateReport." + Add,
  "APS.MfgOnTimeRateReport.Edit": "APS.MfgOnTimeRateReport." + Edit,
  "APS.MfgOnTimeRateReport.Delete": "APS.MfgOnTimeRateReport." + Delete,
  "APS.MfgOnTimeRateReport.View": "APS.MfgOnTimeRateReport." + View,

  "APS.MfgOrder.Add": "APS.MfgOrder." + Add,
  "APS.MfgOrder.Edit": "APS.MfgOrder." + Edit,
  "APS.MfgOrder.Delete": "APS.MfgOrder." + Delete,
  "APS.MfgOrder.Audit": "APS.MfgOrder." + Audit,
  "APS.MfgOrder.View": "APS.MfgOrder." + View,

  "APS.PlanScheduling.Add": "APS.PlanScheduling." + Add,
  "APS.PlanScheduling.Edit": "APS.PlanScheduling." + Edit,
  "APS.PlanScheduling.Delete": "APS.PlanScheduling." + Delete,
  "APS.PlanScheduling.Exec": "APS.PlanScheduling." + Exec,
  "APS.PlanScheduling.View": "APS.PlanScheduling." + View,

  "APS.ProductionDispatch.Add": "APS.ProductionDispatch." + Add,
  "APS.ProductionDispatch.Edit": "APS.ProductionDispatch." + Edit,
  "APS.ProductionDispatch.Delete": "APS.ProductionDispatch." + Delete,
  "APS.ProductionDispatch.Exec": "APS.ProductionDispatch." + Exec,
  "APS.ProductionDispatch.View": "APS.ProductionDispatch." + View,

  "WOM.DailyProductionReport.Add": "WOM.DailyProductionReport." + Add,
  "WOM.DailyProductionReport.Edit": "WOM.DailyProductionReport." + Edit,
  "WOM.DailyProductionReport.Delete": "WOM.DailyProductionReport." + Delete,
  "WOM.DailyProductionReport.View": "WOM.DailyProductionReport." + View,

  "WOM.FinishedGoodsMgmt.Add": "WOM.FinishedGoodsMgmt." + Add,
  "WOM.FinishedGoodsMgmt.Edit": "WOM.FinishedGoodsMgmt." + Edit,
  "WOM.FinishedGoodsMgmt.Delete": "WOM.FinishedGoodsMgmt." + Delete,
  "WOM.FinishedGoodsMgmt.View": "WOM.FinishedGoodsMgmt." + View,

  "WOM.LaborManagement.Add": "WOM.LaborManagement." + Add,
  "WOM.LaborManagement.Edit": "WOM.LaborManagement." + Edit,
  "WOM.LaborManagement.Delete": "WOM.LaborManagement." + Delete,
  "WOM.LaborManagement.View": "WOM.LaborManagement." + View,

  "WOM.LineStopRecord.Add": "WOM.LineStopRecord." + Add,
  "WOM.LineStopRecord.Edit": "WOM.LineStopRecord." + Edit,
  "WOM.LineStopRecord.Delete": "WOM.LineStopRecord." + Delete,
  "WOM.LineStopRecord.View": "WOM.LineStopRecord." + View,

  "WOM.MaterialMgmt.Add": "WOM.MaterialMgmt." + Add,
  "WOM.MaterialMgmt.Edit": "WOM.MaterialMgmt." + Edit,
  "WOM.MaterialMgmt.Delete": "WOM.MaterialMgmt." + Delete,
  "WOM.MaterialMgmt.View": "WOM.MaterialMgmt." + View,

  "WOM.ProductionYieldStats.Add": "WOM.ProductionYieldStats." + Add,
  "WOM.ProductionYieldStats.Edit": "WOM.ProductionYieldStats." + Edit,
  "WOM.ProductionYieldStats.Delete": "WOM.ProductionYieldStats." + Delete,
  "WOM.ProductionYieldStats.View": "WOM.ProductionYieldStats." + View,

  "WOM.WorkInProcessMgmt.Add": "WOM.WorkInProcessMgmt." + Add,
  "WOM.WorkInProcessMgmt.Edit": "WOM.WorkInProcessMgmt." + Edit,
  "WOM.WorkInProcessMgmt.Delete": "WOM.WorkInProcessMgmt." + Delete,
  "WOM.WorkInProcessMgmt.View": "WOM.WorkInProcessMgmt." + View,

  "WOM.WorkOrderMgmt.Add": "WOM.WorkOrderMgmt." + Add,
  "WOM.WorkOrderMgmt.Edit": "WOM.WorkOrderMgmt." + Edit,
  "WOM.WorkOrderMgmt.Delete": "WOM.WorkOrderMgmt." + Delete,
  "WOM.WorkOrderMgmt.Audit": "WOM.WorkOrderMgmt." + Audit,
  "WOM.WorkOrderMgmt.Exec": "WOM.WorkOrderMgmt." + Exec,
  "WOM.WorkOrderMgmt.View": "WOM.WorkOrderMgmt." + View,

  "EQP.EqFailure.Add": "EQP.EqFailure." + Add,
  "EQP.EqFailure.Edit": "EQP.EqFailure." + Edit,
  "EQP.EqFailure.Delete": "EQP.EqFailure." + Delete,
  "EQP.EqFailure.View": "EQP.EqFailure." + View,

  "EQP.EqInspAttainmentRate.Add": "EQP.EqInspAttainmentRate." + Add,
  "EQP.EqInspAttainmentRate.Edit": "EQP.EqInspAttainmentRate." + Edit,
  "EQP.EqInspAttainmentRate.Delete": "EQP.EqInspAttainmentRate." + Delete,
  "EQP.EqInspAttainmentRate.View": "EQP.EqInspAttainmentRate." + View,

  "EQP.EqInspOrder.Add": "EQP.EqInspOrder." + Add,
  "EQP.EqInspOrder.Edit": "EQP.EqInspOrder." + Edit,
  "EQP.EqInspOrder.Delete": "EQP.EqInspOrder." + Delete,
  "EQP.EqInspOrder.Exec": "EQP.EqInspOrder." + Exec,
  "EQP.EqInspOrder.View": "EQP.EqInspOrder." + View,

  "EQP.EqInspSpec.Add": "EQP.EqInspSpec." + Add,
  "EQP.EqInspSpec.Edit": "EQP.EqInspSpec." + Edit,
  "EQP.EqInspSpec.Delete": "EQP.EqInspSpec." + Delete,
  "EQP.EqInspSpec.Audit": "EQP.EqInspSpec." + Audit,
  "EQP.EqInspSpec.View": "EQP.EqInspSpec." + View,

  "EQP.EqMaintAttainmentRate.Add": "EQP.EqMaintAttainmentRate." + Add,
  "EQP.EqMaintAttainmentRate.Edit": "EQP.EqMaintAttainmentRate." + Edit,
  "EQP.EqMaintAttainmentRate.Delete": "EQP.EqMaintAttainmentRate." + Delete,
  "EQP.EqMaintAttainmentRate.View": "EQP.EqMaintAttainmentRate." + View,

  "EQP.EqMaintOrder.Add": "EQP.EqMaintOrder." + Add,
  "EQP.EqMaintOrder.Edit": "EQP.EqMaintOrder." + Edit,
  "EQP.EqMaintOrder.Delete": "EQP.EqMaintOrder." + Delete,
  "EQP.EqMaintOrder.Exec": "EQP.EqMaintOrder." + Exec,
  "EQP.EqMaintOrder.View": "EQP.EqMaintOrder." + View,

  "EQP.EqMaintSpec.Add": "EQP.EqMaintSpec." + Add,
  "EQP.EqMaintSpec.Edit": "EQP.EqMaintSpec." + Edit,
  "EQP.EqMaintSpec.Delete": "EQP.EqMaintSpec." + Delete,
  "EQP.EqMaintSpec.Audit": "EQP.EqMaintSpec." + Audit,
  "EQP.EqMaintSpec.View": "EQP.EqMaintSpec." + View,

  "EQP.EqRepairOrder.Add": "EQP.EqRepairOrder." + Add,
  "EQP.EqRepairOrder.Edit": "EQP.EqRepairOrder." + Edit,
  "EQP.EqRepairOrder.Delete": "EQP.EqRepairOrder." + Delete,
  "EQP.EqRepairOrder.Exec": "EQP.EqRepairOrder." + Exec,
  "EQP.EqRepairOrder.View": "EQP.EqRepairOrder." + View,

  "EQP.EqRepairReq.Add": "EQP.EqRepairReq." + Add,
  "EQP.EqRepairReq.Edit": "EQP.EqRepairReq." + Edit,
  "EQP.EqRepairReq.Delete": "EQP.EqRepairReq." + Delete,
  "EQP.EqRepairReq.Audit": "EQP.EqRepairReq." + Audit,
  "EQP.EqRepairReq.View": "EQP.EqRepairReq." + View,

  "EQP.Equipment.Add": "EQP.Equipment." + Add,
  "EQP.Equipment.Edit": "EQP.Equipment." + Edit,
  "EQP.Equipment.Delete": "EQP.Equipment." + Delete,
  "EQP.Equipment.View": "EQP.Equipment." + View,

  "EQP.EqUtilizationRate.Add": "EQP.EqUtilizationRate." + Add,
  "EQP.EqUtilizationRate.Edit": "EQP.EqUtilizationRate." + Edit,
  "EQP.EqUtilizationRate.Delete": "EQP.EqUtilizationRate." + Delete,
  "EQP.EqUtilizationRate.View": "EQP.EqUtilizationRate." + View,

  "QCM.ControlPlan.Add": "QCM.ControlPlan." + Add,
  "QCM.ControlPlan.Edit": "QCM.ControlPlan." + Edit,
  "QCM.ControlPlan.Delete": "QCM.ControlPlan." + Delete,
  "QCM.ControlPlan.Audit": "QCM.ControlPlan." + Audit,
  "QCM.ControlPlan.View": "QCM.ControlPlan." + View,

  "QCM.Cpk.Add": "QCM.Cpk." + Add,
  "QCM.Cpk.Edit": "QCM.Cpk." + Edit,
  "QCM.Cpk.Delete": "QCM.Cpk." + Delete,
  "QCM.Cpk.View": "QCM.Cpk." + View,

  "QCM.Defect.Add": "QCM.Defect." + Add,
  "QCM.Defect.Edit": "QCM.Defect." + Edit,
  "QCM.Defect.Delete": "QCM.Defect." + Delete,
  "QCM.Defect.View": "QCM.Defect." + View,

  "QCM.InspItemType.Add": "QCM.InspItemType." + Add,
  "QCM.InspItemType.Edit": "QCM.InspItemType." + Edit,
  "QCM.InspItemType.Delete": "QCM.InspItemType." + Delete,
  "QCM.InspItemType.View": "QCM.InspItemType." + View,

  "QCM.FirstPassYield.Add": "QCM.FirstPassYield." + Add,
  "QCM.FirstPassYield.Edit": "QCM.FirstPassYield." + Edit,
  "QCM.FirstPassYield.Delete": "QCM.FirstPassYield." + Delete,
  "QCM.FirstPassYield.View": "QCM.FirstPassYield." + View,

  "QCM.FQCOrder.Add": "QCM.FQCOrder." + Add,
  "QCM.FQCOrder.Edit": "QCM.FQCOrder." + Edit,
  "QCM.FQCOrder.Delete": "QCM.FQCOrder." + Delete,
  "QCM.FQCOrder.Audit": "QCM.FQCOrder." + Audit,
  "QCM.FQCOrder.View": "QCM.FQCOrder." + View,

  "QCM.IPQCOrder.Add": "QCM.IPQCOrder." + Add,
  "QCM.IPQCOrder.Edit": "QCM.IPQCOrder." + Edit,
  "QCM.IPQCOrder.Delete": "QCM.IPQCOrder." + Delete,
  "QCM.IPQCOrder.Audit": "QCM.IPQCOrder." + Audit,
  "QCM.IPQCOrder.View": "QCM.IPQCOrder." + View,

  "QCM.IPQCFirstOrder.Add": "QCM.IPQCFirstOrder." + Add,
  "QCM.IPQCFirstOrder.Edit": "QCM.IPQCFirstOrder." + Edit,
  "QCM.IPQCFirstOrder.Delete": "QCM.IPQCFirstOrder." + Delete,
  "QCM.IPQCFirstOrder.Audit": "QCM.IPQCFirstOrder." + Audit,
  "QCM.IPQCFirstOrder.View": "QCM.IPQCFirstOrder." + View,

  "QCM.IPQCPatrolOrder.Add": "QCM.IPQCPatrolOrder." + Add,
  "QCM.IPQCPatrolOrder.Edit": "QCM.IPQCPatrolOrder." + Edit,
  "QCM.IPQCPatrolOrder.Delete": "QCM.IPQCPatrolOrder." + Delete,
  "QCM.IPQCPatrolOrder.Audit": "QCM.IPQCPatrolOrder." + Audit,
  "QCM.IPQCPatrolOrder.View": "QCM.IPQCPatrolOrder." + View,

  "QCM.IQCOrder.Add": "QCM.IQCOrder." + Add,
  "QCM.IQCOrder.Edit": "QCM.IQCOrder." + Edit,
  "QCM.IQCOrder.Delete": "QCM.IQCOrder." + Delete,
  "QCM.IQCOrder.Audit": "QCM.IQCOrder." + Audit,
  "QCM.IQCOrder.View": "QCM.IQCOrder." + View,

  "QCM.OQCOrder.Add": "QCM.OQCOrder." + Add,
  "QCM.OQCOrder.Edit": "QCM.OQCOrder." + Edit,
  "QCM.OQCOrder.Delete": "QCM.OQCOrder." + Delete,
  "QCM.OQCOrder.View": "QCM.OQCOrder." + View,

  "QCM.QualityTraceability.Add": "QCM.QualityTraceability." + Add,
  "QCM.QualityTraceability.Edit": "QCM.QualityTraceability." + Edit,
  "QCM.QualityTraceability.Delete": "QCM.QualityTraceability." + Delete,
  "QCM.QualityTraceability.View": "QCM.QualityTraceability." + View,

  "QCM.SamplingPlan.Add": "QCM.SamplingPlan." + Add,
  "QCM.SamplingPlan.Edit": "QCM.SamplingPlan." + Edit,
  "QCM.SamplingPlan.Delete": "QCM.SamplingPlan." + Delete,
  "QCM.SamplingPlan.Audit": "QCM.SamplingPlan." + Audit,
  "QCM.SamplingPlan.View": "QCM.SamplingPlan." + View,

  "QCM.Sip.Add": "QCM.Sip." + Add,
  "QCM.Sip.Edit": "QCM.Sip." + Edit,
  "QCM.Sip.Delete": "QCM.Sip." + Delete,
  "QCM.Sip.Audit": "QCM.Sip." + Audit,
  "QCM.Sip.View": "QCM.Sip." + View,

  "QCM.SPC.Add": "QCM.SPC." + Add,
  "QCM.SPC.Edit": "QCM.SPC." + Edit,
  "QCM.SPC.Delete": "QCM.SPC." + Delete,
  "QCM.SPC.View": "QCM.SPC." + View,

  "TLM.Tool.Add": "TLM.Tool." + Add,
  "TLM.Tool.Edit": "TLM.Tool." + Edit,
  "TLM.Tool.Delete": "TLM.Tool." + Delete,
  "TLM.Tool.View": "TLM.Tool." + View,

  "TLM.ToolingCurrentStock.Add": "TLM.ToolingCurrentStock." + Add,
  "TLM.ToolingCurrentStock.Edit": "TLM.ToolingCurrentStock." + Edit,
  "TLM.ToolingCurrentStock.Delete": "TLM.ToolingCurrentStock." + Delete,
  "TLM.ToolingCurrentStock.View": "TLM.ToolingCurrentStock." + View,

  "TLM.ToolingSetupRecord.Add": "TLM.ToolingSetupRecord." + Add,
  "TLM.ToolingSetupRecord.Edit": "TLM.ToolingSetupRecord." + Edit,
  "TLM.ToolingSetupRecord.Delete": "TLM.ToolingSetupRecord." + Delete,
  "TLM.ToolingSetupRecord.View": "TLM.ToolingSetupRecord." + View,

  "TLM.ToolingStockInRecord.Add": "TLM.ToolingStockInRecord." + Add,
  "TLM.ToolingStockInRecord.Edit": "TLM.ToolingStockInRecord." + Edit,
  "TLM.ToolingStockInRecord.Delete": "TLM.ToolingStockInRecord." + Delete,
  "TLM.ToolingStockInRecord.View": "TLM.ToolingStockInRecord." + View,

  "TLM.ToolingStockOutRecord.Add": "TLM.ToolingStockOutRecord." + Add,
  "TLM.ToolingStockOutRecord.Edit": "TLM.ToolingStockOutRecord." + Edit,
  "TLM.ToolingStockOutRecord.Delete": "TLM.ToolingStockOutRecord." + Delete,
  "TLM.ToolingStockOutRecord.View": "TLM.ToolingStockOutRecord." + View,

  "TLM.ToolingStockRecord.Add": "TLM.ToolingStockRecord." + Add,
  "TLM.ToolingStockRecord.Edit": "TLM.ToolingStockRecord." + Edit,
  "TLM.ToolingStockRecord.Delete": "TLM.ToolingStockRecord." + Delete,
  "TLM.ToolingStockRecord.View": "TLM.ToolingStockRecord." + View,

  "TLM.ToolingStorageZone.Add": "TLM.ToolingStorageZone." + Add,
  "TLM.ToolingStorageZone.Edit": "TLM.ToolingStorageZone." + Edit,
  "TLM.ToolingStorageZone.Delete": "TLM.ToolingStorageZone." + Delete,
  "TLM.ToolingStorageZone.View": "TLM.ToolingStorageZone." + View,

  "ALM.Alarm.Add": "ALM.Alarm." + Add,
  "ALM.Alarm.Edit": "ALM.Alarm." + Edit,
  "ALM.Alarm.Delete": "ALM.Alarm." + Delete,
  "ALM.Alarm.View": "ALM.Alarm." + View,

  "ALM.AlarmDistribution.Add": "ALM.AlarmDistribution." + Add,
  "ALM.AlarmDistribution.Edit": "ALM.AlarmDistribution." + Edit,
  "ALM.AlarmDistribution.Delete": "ALM.AlarmDistribution." + Delete,
  "ALM.AlarmDistribution.View": "ALM.AlarmDistribution." + View,

  "ALM.AlarmRecord.Add": "ALM.AlarmRecord." + Add,
  "ALM.AlarmRecord.Edit": "ALM.AlarmRecord." + Edit,
  "ALM.AlarmRecord.Delete": "ALM.AlarmRecord." + Delete,
  "ALM.AlarmRecord.View": "ALM.AlarmRecord." + View,

  "ALM.ResponseTimelinessRate.Add": "ALM.ResponseTimelinessRate." + Add,
  "ALM.ResponseTimelinessRate.Edit": "ALM.ResponseTimelinessRate." + Edit,
  "ALM.ResponseTimelinessRate.Delete": "ALM.ResponseTimelinessRate." + Delete,
  "ALM.ResponseTimelinessRate.View": "ALM.ResponseTimelinessRate." + View,

  "IOT.DataLink.Add": "IOT.DataLink." + Add,
  "IOT.DataLink.Edit": "IOT.DataLink." + Edit,
  "IOT.DataLink.Delete": "IOT.DataLink." + Delete,
  "IOT.DataLink.View": "IOT.DataLink." + View,

  "IOT.DataMonitor.Add": "IOT.DataMonitor." + Add,
  "IOT.DataMonitor.Edit": "IOT.DataMonitor." + Edit,
  "IOT.DataMonitor.Delete": "IOT.DataMonitor." + Delete,
  "IOT.DataMonitor.View": "IOT.DataMonitor." + View,

  "IOT.iiotLog.Add": "IOT.iiotLog." + Add,
  "IOT.iiotLog.Edit": "IOT.iiotLog." + Edit,
  "IOT.iiotLog.Delete": "IOT.iiotLog." + Delete,
  "IOT.iiotLog.View": "IOT.iiotLog." + View,

  "IOT.ServiceDiagnosis.Add": "IOT.ServiceDiagnosis." + Add,
  "IOT.ServiceDiagnosis.Edit": "IOT.ServiceDiagnosis." + Edit,
  "IOT.ServiceDiagnosis.Delete": "IOT.ServiceDiagnosis." + Delete,
  "IOT.ServiceDiagnosis.View": "IOT.ServiceDiagnosis." + View,

  "PRF.IndicatorDef.Add": "PRF.IndicatorDef." + Add,
  "PRF.IndicatorDef.Edit": "PRF.IndicatorDef." + Edit,
  "PRF.IndicatorDef.Delete": "PRF.IndicatorDef." + Delete,
  "PRF.IndicatorDef.View": "PRF.IndicatorDef." + View,

  "PRF.IndicatorCube.View": "PRF.IndicatorCube." + View,

  "SYS.Authority.Add": "SYS.Authority." + Add,
  "SYS.Authority.Edit": "SYS.Authority." + Edit,
  "SYS.Authority.Delete": "SYS.Authority." + Delete,
  "SYS.Authority.View": "SYS.Authority." + View,

  "SYS.OrderNO.Add": "SYS.OrderNO." + Add,
  "SYS.OrderNO.Edit": "SYS.OrderNO." + Edit,
  "SYS.OrderNO.Delete": "SYS.OrderNO." + Delete,
  "SYS.OrderNO.View": "SYS.OrderNO." + View,

  "REP.PrintTemplate.Add": "REP.PrintTemplate." + Add,
  "REP.PrintTemplate.Edit": "REP.PrintTemplate." + Edit,
  "REP.PrintTemplate.Delete": "REP.PrintTemplate." + Delete,
  "REP.PrintTemplate.View": "REP.PrintTemplate." + View,

  "REP.PrintHistory.View": "REP.PrintHistory." + View,

  "SYS.Subtitle.Add": "SYS.Subtitle." + Add,
  "SYS.Subtitle.Edit": "SYS.Subtitle." + Edit,
  "SYS.Subtitle.Delete": "SYS.Subtitle." + Delete,
  "SYS.Subtitle.View": "SYS.Subtitle." + View,

  "SYS.SystemSettings.Add": "SYS.SystemSettings." + Add,
  "SYS.SystemSettings.Edit": "SYS.SystemSettings." + Edit,
  "SYS.SystemSettings.Delete": "SYS.SystemSettings." + Delete,
  "SYS.SystemSettings.View": "SYS.SystemSettings." + View,

  "SYS.Question.Add": "SYS.Question." + Add,
  "SYS.Question.Standard": "SYS.Question." + Standard,
  "SYS.Question.View": "SYS.Question." + View,
}
export default ModuleFunctionJson
