const SystemLayout = () => import(/* webpackChunkName: 'Home' */ '../components/layout/Home.vue')

const routes = [

  {
    path: '',
    redirect: 'login',
    name: '',
  },
  //其他页面
  {
    path: '',
    name: "other",
    component: SystemLayout,
    children: [
      {
        path: '/blankPage',
        name: "blankPage",
        component: () => import(/* webpackChunkName: "other" */ '../page/public/blankPage.vue'),
        meta: {
          title: 'blankPage',
          notShow: true, //不在标签栏里显示。用于重载页面的时候
          noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
        },
      },
      {
        path: '/home',
        name: "home",
        component: () => import(/* webpackChunkName: "other" */ '../page/MES/home.vue'),
        meta: {
          title: 'UI.首页', noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
        },
      },
    ],
  },
  {
    path: '/Board1',
    component: () => import(/* webpackChunkName: "Board" */ '../page/MES/Board/Board1.vue'),
    meta: {},
  },
  {
    path: '/Board2',
    component: () => import(/* webpackChunkName: "Board" */ '../page/MES/Board/Board2.vue'),
    meta: {},
  },
  {
    path: '/importRouting',
    name: 'importRouting',
    component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/importRouting.vue'),
    meta: {
      title: 'UI.工艺路线导入',
      notShow: true,
    },
  },
  //生产排产 
  {
    path: '',
    name: "MES/ProductionScheduling",
    component: SystemLayout,
    children: [
      {
        path: '/WorkingCalendar',
        component: () => import(/* webpackChunkName: "ProductionScheduling" */ '../page/MES/ProductionScheduling/WorkingCalendar.vue'),
        meta: { title: 'UI.工作日历' },
      },
      {
        path: '/PlanScheduling',
        component: () => import(/* webpackChunkName: "ProductionScheduling" */ '../page/MES/ProductionScheduling/PlanScheduling.vue'),
        meta: { title: 'UI.排产排程' },
      },
      {
        path: '/ProductionDispatch',
        component: () => import(/* webpackChunkName: "ProductionScheduling" */ '../page/MES/ProductionScheduling/ProductionDispatch.vue'),
        meta: { title: 'UI.生产调度' },
      },
      {
        path: '/MfgAttainmentRateReport',
        component: () => import(/* webpackChunkName: "ProductionScheduling" */ '../page/MES/ProductionScheduling/MfgAttainmentRateReport.vue'),
        meta: { title: 'UI.生产达成率' },
      },
      {
        path: '/MfgOnTimeRateReport',
        component: () => import(/* webpackChunkName: "ProductionScheduling" */ '../page/MES/ProductionScheduling/MfgOnTimeRateReport.vue'),
        meta: { title: 'UI.生产准时率' },
      },
    ]
  },
  //制造执行
  {
    path: '',
    name: "MES/ManufacturingExecution",
    component: SystemLayout,
    children: [
      {
        path: '/MfgOrder',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/MfgOrder.vue'),
        meta: { title: 'UI.生产订单' },
      },
      {
        path: '/WorkOrder',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/WorkOrder/WorkOrder.vue'),
        meta: { title: 'UI.生产工单' },
      },
      {
        path: '/WorkOrderMgmt',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/WorkOrderMgmt.vue'),
        meta: { title: 'UI.工单管理' },
      },
      {
        path: '/DowntimeRecord',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/DowntimeRecord.vue'),
        meta: { title: 'UI.停线记录' },
      },
      {
        path: '/WorkInProcessMgmt',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/WorkInProcessMgmt.vue'),
        meta: { title: 'UI.在制品管理' },
      },
      {
        path: '/FinishedGoodsMgmt',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/FinishedGoodsMgmt.vue'),
        meta: { title: 'UI.成品管理' },
      },

      {
        path: '/WorkCpltOrder',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/WorkCpltOrder.vue'),
        meta: { title: 'UI.报工' },
      },
      {
        path: '/ProductionDailyReport',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/Report/ProductionDailyReport.vue'),
        meta: { title: 'UI.生产日报' },
      },
      {
        path: '/ProductionOutputStats',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/Report/ProductionOutputStats.vue'),
        meta: { title: 'UI.产量统计' },
      },

    ],
  },
  //物料控制
  {
    path: '',
    name: "MES/RawMaterialMgmt",
    component: SystemLayout,
    children: [
      {
        path: '/OnsiteStorageZone',
        component: () => import(/* webpackChunkName: "RawMaterialMgmt" */ '../page/MES/RawMaterialMgmt/OnsiteStorageZone.vue'),
        meta: { title: 'UI.线边库' },
      },
      {
        path: '/OnsiteStorageMateriaDef',
        component: () => import(/* webpackChunkName: "RawMaterialMgmt" */ '../page/MES/RawMaterialMgmt/OnsiteStorageMateriaDef.vue'),
        meta: { title: 'UI.物料存储区' },
      },
      {
        path: '/OnsiteStockRecord',
        component: () => import(/* webpackChunkName: "RawMaterialMgmt" */ '../page/MES/RawMaterialMgmt/OnsiteStockRecord.vue'),
        meta: { title: 'UI.领料' },
      },
      {
        path: '/OnsiteCurrentStock',
        component: () => import(/* webpackChunkName: "RawMaterialMgmt" */ '../page/MES/RawMaterialMgmt/OnsiteCurrentStock.vue'),
        meta: { title: 'UI.现存量' },
      },
      {
        path: '/MaterialMgmt',
        component: () => import(/* webpackChunkName: "RawMaterialMgmt" */ '../page/MES/RawMaterialMgmt/MaterialMgmt.vue'),
        meta: { title: 'UI.原料管理' },
      },
    ]
  },
  //劳务管理
  {
    path: '',
    name: "MES/LaborManagement",
    component: SystemLayout,
    children: [
      {
        path: '/LaborManagement',
        component: () => import(/* webpackChunkName: "LaborManagement" */ '../page/MES/LaborManagement/LaborManagement.vue'),
        meta: { title: 'UI.人员管理' },
      },
    ]
  },
  //绩效分析
  {
    path: '',
    name: "MES/PerfAnalysis",
    component: SystemLayout,
    children: [
      {
        path: '/IndicatorDef',
        component: () => import(/* webpackChunkName: "PerfAnalysis" */ '../page/MES/PerfAnalysis/IndicatorDef.vue'),
        meta: { title: 'UI.指标定义' },
      },
      {
        path: '/IndicatorCube',
        component: () => import(/* webpackChunkName: "PerfAnalysis" */ '../page/MES/PerfAnalysis/IndicatorCube.vue'),
        meta: { title: 'UI.指标矩阵' },
      },
      {
        path: '/EqRuntimeStats',
        component: () => import(/* webpackChunkName: "PerfAnalysis" */ '../page/MES/PerfAnalysis/EqRuntimeStats.vue'),
        meta: { title: 'UI.设备运行时长统计' },
      },
    ]
  },
  //工艺管理
  {
    path: '',
    name: "MES/ProcessManagement",
    component: SystemLayout,
    children: [
      {
        path: '/Bom',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Bom.vue'),
        meta: { title: 'UI.物料清单' },
      },
      {
        path: '/Routing',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Routing.vue'),
        meta: { title: 'UI.工艺路线' },
      },
      {
        path: '/RoutingSet',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/RoutingSet.vue'),
        meta: { title: 'UI.工艺路线流程', parentPath: '/Routing' },
      },
      {
        path: '/Sop',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Sop.vue'),
        meta: { title: 'UI.标准作业规程' },
      },]
  },
  // 设备管理
  {
    path: '',
    name: "MES/EquipmentManagement",
    component: SystemLayout,
    children: [{
      path: '/Equipment',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Equipment/Equipment.vue'),
      meta: { title: 'UI.设备信息' },
    }, {
      path: '/EquipmentSet',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentSet.vue'),
      meta: { title: 'UI.设备详情' },
    }, {
      path: '/EquipmentSetShow',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentSet.vue'),
      meta: { title: 'UI.设备查看' },
    }, {
      path: '/EquipmentGroup',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentGroup.vue'),
      meta: { title: 'UI.设备组' },
    }, {
      path: '/EqFailure',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EqFailure.vue'),
      meta: { title: 'UI.故障信息' },
    }, {
      path: '/EqInspSpec',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EqInspSpec.vue'),
      meta: { title: 'UI.点检规格书' },
    }, {
      path: '/EqInspOrder',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EqInspOrder.vue'),
      meta: { title: 'UI.点检单' },
    }, {
      path: '/EquipmentInspectionOrderPlan',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentInspectionOrderPlan.vue'),
      meta: { title: 'UI.点检计划' },
    }, {
      path: '/EqMaintSpec',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EqMaintSpec.vue'),
      meta: { title: 'UI.维保规格书' },
    }, {
      path: '/EqMaintOrder',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EqMaintOrder.vue'),
      meta: { title: 'UI.维保单' },
    }, {
      path: '/EquipmentMaintenanceOrderPlan',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentMaintenanceOrderPlan.vue'),
      meta: { title: 'UI.维保计划' },
    },{
      path: '/EqRepairReq',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EqRepairReq.vue'),
      meta: { title: 'UI.故障登记' },
    },  {
      path: '/EquipmentRepairRequisitionOrder',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentRepairRequisitionOrder.vue'),
      meta: { title: 'UI.故障登记' },
    }, {
      path: '/EqRepairOrder',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EqRepairOrder.vue'),
      meta: { title: 'UI.维修单' },
    }, {
      path: '/EquipmentPartInfo',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/SpareParts.vue'),
      meta: { title: 'UI.备件信息' },
    }, {
      path: '/ProductionLine',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/ProductionLine.vue'),
      meta: { title: 'UI.产线' },
    }, {
      path: '/ProductionLineRecycle',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/ProductionLineRecycle.vue'),
      meta: { title: 'UI.产线回收站' },
    }, {
      path: '/EquipmentMonitor',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentMonitor.vue'),
      meta: { title: 'UI.设备监控' },
    }, {
      path: '/EquipmentParamsChange',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentParamsChange.vue'),
      meta: { title: 'UI.参数变更记录' },
    },     {
      path: '/EquipmentAlarm',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentAlarm.vue'),
      meta: { title: 'UI.设备报警记录' },
    }, {
      path: '/OperatingRate',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/OperatingRate.vue'),
      meta: { title: 'UI.开动率统计' },
    }, {
      path: '/MaintStats',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/MaintStats.vue'),
      meta: { title: 'UI.维保统计' },
    }, {
      path: '/EquipmentProduction',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentProduction.vue'),
      meta: { title: 'UI.设备产量统计' },
    }, {
      path: '/EquipmentRunningList',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentRunningList.vue'),
      meta: { title: 'UI.设备运行统计' },
    }, {
      path: '/EquipmentRunningRecord',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentRunningRecord.vue'),
      meta: { title: 'UI.设备运行记录' },
    }, {
      path: '/ProcessRecord',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/ProcessRecord.vue'),
      meta: { title: 'UI.成品工艺记录' },
    }, {
      path: '/EquipmentDebug',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Equipment/EquipmentDebug.vue'),
      meta: { title: 'UI.设备调机' },
    }]
  },
  //工具管理 
  {
    path: '',
    name: "MES/ToolManagement",
    component: SystemLayout,
    children: [{
      path: '/Tool',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/Tool.vue'),
      meta: { title: 'UI.工具档案' },
    },
    {
      path: '/MoldTool',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/MoldTool.vue'),
      meta: { title: 'UI.模具档案' },
    },
    {
      path: '/OtherTool',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/OtherTool.vue'),
      meta: { title: 'UI.其他工具' },
    },
    {
      path: '/ToolingType',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/ToolingType.vue'),
      meta: { title: 'UI.工具类型' },
    },
    {
      path: '/ToolingStockInRecord',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/ToolingStockInRecord.vue'),
      meta: { title: 'UI.工具入库' },
    },
    {
      path: '/ToolingStockOutRecord',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/ToolingStockOutRecord.vue'),
      meta: { title: 'UI.工具出库' },
    },
    {
      path: '/ToolingCurrentStock',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/ToolingCurrentStock.vue'),
      meta: { title: 'UI.工具现存量' },
    },
    {
      path: '/ToolingStockRecord',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/ToolingStockRecord.vue'),
      meta: { title: 'UI.工具台账' },
    },
    {
      path: '/ToolingSetupRecord',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/ToolingSetupRecord.vue'),
      meta: { title: 'UI.工具上下机' },
    },
    {
      path: '/ToolingStorageZone',
      component: () => import(/* webpackChunkName: "ToolManagement" */ '../page/MES/ToolManagement/ToolingStorageZone.vue'),
      meta: { title: 'UI.工具区位' },
    },
    ]
  },
  //基础档案
  {
    path: '',
    name: "MES/BasicInformation",
    component: SystemLayout,
    children: [
      {
        path: '/PhysicalModel',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/PhysicalModel.vue'),
        meta: { title: 'UI.工厂模型' },
      },
      {
        path: '/Enterprise',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Enterprise.vue'),
        meta: { title: 'UI.企业' },
      },
      {
        path: '/Site',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Site.vue'),
        meta: { title: 'UI.工厂' },
      },
      {
        path: '/Area',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Area.vue'),
        meta: { title: 'UI.区域' },
      },
      {
        path: '/Inventory',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Inventory/Inventory.vue'),
        meta: { title: 'UI.存货' },
      },
      {
        path: '/InventorySet',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Inventory/InventorySet.vue'),
        meta: { title: 'UI.存货详情', noRequireAuth: true, parentPath: '/Inventory' },
      },
      {
        path: '/Customer',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Customer.vue'),
        meta: { title: 'UI.客户' },
      },
      {
        path: '/Supplier',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Supplier.vue'),
        meta: { title: 'UI.供应商' },
      },
      {
        path: '/Unit',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Unit.vue'),
        meta: { title: 'UI.单位' },
      },
      {
        path: '/WorkCenter',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/WorkCenter.vue'),
        meta: { title: 'UI.生产中心' },
      }, {
        path: '/WorkShift',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/WorkShift.vue'),
        meta: { title: 'UI.班次' },
      }, {
        path: '/WorkGroup',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/WorkGroup.vue'),
        meta: { title: 'UI.班组' },
      }, {
        path: '/Employee',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Employee.vue'),
        meta: { title: 'UI.人员' },
      }, {
        path: '/Department',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Department.vue'),
        meta: { title: 'UI.部门' },
      }, {
        path: '/StorageZone',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/StorageZone.vue'),
        meta: { title: 'UI.存储区' },
      },
    ],
  },

  //iiot
  {
    path: '',
    name: "MES/IIOT",
    component: SystemLayout,
    children: [
      {
        path: '/DataLink',
        component: () => import(/* webpackChunkName: "IIOT" */ '../page/MES/IIOT/DataCollection.vue'),
        meta: { title: 'UI.通讯连接' },
      },
      {
        path: '/DataMonitor',
        component: () => import(/* webpackChunkName: "IIOT" */ '../page/MES/IIOT/DataMonitor.vue'),
        meta: { title: 'UI.在线诊断' },
      }, {
        path: '/ServiceDiagnosis',
        component: () => import(/* webpackChunkName: "IIOT" */ '../page/MES/IIOT/ServiceDiagnosis.vue'),
        meta: { title: 'UI.服务诊断' },
      }, {
        path: '/iiotLog',
        component: () => import(/* webpackChunkName: "IIOT" */ '../page/MES/IIOT/iiotLog.vue'),
        meta: { title: 'UI.采集日志' },
      },
    ]
  },
  //系统设置
  {
    path: '',
    name: "MES/SystemManagement",
    component: SystemLayout,
    children: [
      {
        path: '/User',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/User.vue'),
        meta: { title: 'UI.用户列表' },
      },
      {
        path: '/Authority',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Authority.vue'),
        meta: { title: 'UI.菜单权限' },
      },
      {
        path: '/OrderNo',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/OrderNo.vue'),
        meta: { title: 'UI.单据号设置' },
      },
      {
        path: '/Role',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Role.vue'),
        meta: { title: 'UI.角色管理' },
      },

      {
        path: '/Navigation',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Navigation.vue'),
        meta: { title: 'UI.菜单管理' },
      },
      {
        path: '/ExternalSite/:id',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/public/ExternalSite.vue'),
        meta: { title: 'UI.外部网站' },
      },
      {
        path: '/NavigationSetAdmin',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/NavigationSet.vue'),
        meta: { title: 'UI.菜单管理设置', noRequireAuth: true },
      },
      {
        path: '/SystemSetting',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/SystemSetting.vue'),
        meta: { title: 'UI.系统设置' },
      },
      {
        path: '/OperateLog',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/OperateLog.vue'),
        meta: { title: 'UI.操作日志' },
      },

      {
        path: '/Subtitle',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Subtitle.vue'),
        meta: { title: 'UI.滚动字幕' },
      },
      {
        path: '/Dictionary',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Dictionary.vue'),
        meta: { title: 'UI.字典' },
      },
      {
        path: '/MailServer',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/MailServer.vue'),
        meta: { title: 'UI.邮箱服务' },
      },
      {
        path: '/Prop',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/PropManagement.vue'),
        meta: { title: 'UI.属性设置' },
      },
      {
        path: '/Param',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/ParamManagement.vue'),
        meta: { title: 'UI.参数设置' },
      },
      {
        path: '/QaQuestion',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/QaQuestion/QaQuestion.vue'),
        meta: { title: 'UI.Q&A知识库' },
      },

    ],
  },

  {
    path: '',
    name: "MES/Reporting",
    component: SystemLayout,
    children: [
      {
        path: '/PrintTemplate',
        component: () => import(/* webpackChunkName: "Reporting" */ '../page/MES/Reporting/PrintTemplate.vue'),
        meta: { title: 'UI.打印模板' },
      },
      {
        path: '/PrintHistory',
        component: () => import(/* webpackChunkName: "Reporting" */ '../page/MES/Reporting/PrintHistory.vue'),
        meta: { title: 'UI.打印历史' },
      },
    ]
  },
  //授权
  //报告
  //大屏看板
  {
    path: '',
    name: "MES/Dashboard",
    component: SystemLayout,
    children: [
      {
        path: '/Dashboard',
        component: () => import(/* webpackChunkName: "Alarm" */ '../page/MES/Dashboard/DashboardList.vue'),
        meta: { title: 'UI.大屏看板' },
      },
      {
        path: '/DashboardConfig',
        component: () => import(/* webpackChunkName: "Alarm" */ '../page/MES/Dashboard/DashboardConfig.vue'),
        meta: {
          title: 'UI.看板配置', noRequireAuth: true, parentPath: '/Dashboard', // 添加该字段，表示进入这个路由是不需要验证权限的
        },
      },
    ]
  },
  //质量管理
  {
    path: '',
    name: "MES/QualityManagement",
    component: SystemLayout,
    children: [
      {
        path: '/Sip',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/Sip.vue'),
        meta: { title: 'UI.标准检验规程' },
      }, {
        path: '/SipSet',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/SipSet.vue'),
        meta: { title: 'UI.标准检验规程详情', noRequireAuth: true, parentPath: '/Sip' },
      }, {
        path: '/InspOrder',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/InspOrder.vue'),
        meta: { title: 'UI.检验单' },
      }, {
        path: '/IQCOrder',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/IQCOrder.vue'),
        meta: { title: 'UI.IQC来料检验' },
      },       {
        path: '/IPQCOrder',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/IPQCOrder.vue'),
        meta: { title: 'UI.首件检' },
      }, {
        path: '/IPQCPatrolOrder',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/IPQCPatrolOrder.vue'),
        meta: { title: 'UI.巡检' },
      }, {
        path: '/FQCOrder',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/FQCOrder.vue'),
        meta: { title: 'UI.FQC最终检验' },
      }, {
        path: '/OQCOrder',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/OQCOrder.vue'),
        meta: { title: 'UI.OQC出货检验' },
      }, {
        path: '/SipBizType',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/SipBizType.vue'),
        meta: { title: 'UI.Sip业务类型' },
      }, {
        path: '/InspDefect',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/InspDefect.vue'),
        meta: { title: 'UI.不良原因' },
      }, {
        path: '/InspItem',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/InspItem.vue'),
        meta: { title: 'UI.检验项目' },
      }, {
        path: '/InspItemType',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/InspItemType.vue'),
        meta: { title: 'UI.项目类型' },
      }, {
        path: '/AqlStandard',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/AqlStandard.vue'),
        meta: { title: 'UI.AQL标准' },
      }, {
        path: '/SamplingPlan',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/SamplingPlan.vue'),
        meta: { title: 'UI.抽样方案' },
      }, {
        path: '/ControlPlan',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/ControlPlan.vue'),
        meta: { title: 'UI.控制计划' },
      }, {
        path: '/ControlPlanSet',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/ControlPlanSet.vue'),
        meta: { title: 'UI.控制计划详情', noRequireAuth: true, parentPath: '/ControlPlan' },
      }, {
        path: '/Defect',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/Defect.vue'),
        meta: { title: 'UI.缺陷档案' },
      }, {
        path: '/SipParam',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/SipParam.vue'),
        meta: { title: 'UI.质检项目' },
      },       {
        path: '/YieldAnalysis',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/YieldAnalysis.vue'),
        meta: { title: 'UI.产品良率分析' },
      }, {
        path: '/QualityTrace',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/QualityTrace.vue'),
        meta: { title: 'UI.质量追溯' },
      }, {
        path: '/StatisticalProcessAnalysis',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/StatisticalProcessAnalysis.vue'),
        meta: { title: 'UI.统计过程分析' },
      }, {
        path: '/SpcControlChart',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/SpcControlChart.vue'),
        meta: { title: 'UI.统计过程控制' },
      }, {
        path: '/ProcessCapability',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/ProcessCapability.vue'),
        meta: { title: 'UI.过程能力指数' },
      }, {
        path: '/FirstPassYield',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/FirstPassYield.vue'),
        meta: { title: 'UI.一次合格率' },
      }, {
        path: '/ProductIssueStatistics',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/ProductIssueStatistics.vue'),
        meta: { title: 'UI.产品问题统计' },
      },
    ]
  },
  //报警管理
  {
    path: '',
    name: "MES/Alarm",
    component: SystemLayout,
    children: [
      {
        path: '/Alarm',
        component: () => import(/* webpackChunkName: "Alarm" */ '../page/MES/Alarm/Alarm.vue'),
        meta: { title: 'UI.报警设置' },
      },
      {
        path: '/AlarmRecord',
        component: () => import(/* webpackChunkName: "Alarm" */ '../page/MES/Alarm/AlarmRecord.vue'),
        meta: { title: 'UI.报警记录' },
      },
    ]
  },
  // {
  //   path: '/EnergyScadaConfig',
  //   component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/EnergyScadaConfig.vue'),
  //   meta: {
  //     title: 'EnergyScadaConfig',
  //     noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
  //   },
  // },
  {
    path: '/login',
    component: () => import(/* webpackChunkName: "login" */ '../page/public/Login.vue'),
    meta: {
      title: '',
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
      showTitle: true, // 添加该字段，使用meta里面的title作为网站当前页面标题
    },
  },
  {
    path: '/agreement',
    component: () => import(/* webpackChunkName: "agreement" */ '../page/public/agreement.vue'),
    meta: {
      showTitle: true, //使用meta里面的title作为网站当前页面标题
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
    },
  },
  {
    path: '/privacyPolicy',
    component: () => import(/* webpackChunkName: "privacyPolicy" */ '../page/public/privacyPolicy.vue'),
    meta: {
      showTitle: true, //使用meta里面的title作为网站当前页面标题
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
    },
  },
  {
    path: '/403',
    component: () => import(/* webpackChunkName: "403" */ '../page/public/403.vue'),
    meta: {
      title: '403',
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
    },
  },
  {
    path: '/404',
    component: () => import(/* webpackChunkName: "404" */ '../page/public/404.vue'),
    meta: {
      title: '404',
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
    },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
    meta: {
      title: '404',
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
    },
  },
]

export default routes
