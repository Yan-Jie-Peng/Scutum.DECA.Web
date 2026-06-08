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
        path: '/WorkCpltOrder',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/WorkCpltOrder.vue'),
        meta: { title: 'UI.报工' },
      },
      {
        path: '/WorkOrderScheduling',
        component: () => import(/* webpackChunkName: "ManufacturingExecution" */ '../page/MES/ManufacturingExecution/WorkOrder/WorkOrderScheduling.vue'),
        meta: { title: 'UI.生产排班' },
      },


    ],
  },
  //物料控制
  {
    path: '',
    name: "MES/MaterialControl",
    component: SystemLayout,
    children: [
      {
        path: '/OnsiteStorageZone',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/OnsiteStorageZone.vue'),
        meta: { title: 'UI.线边库' },
      },
      {
        path: '/OnsiteStorageMateriaDef',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/OnsiteStorageMateriaDef.vue'),
        meta: { title: 'UI.物料存储区' },
      },
      {
        path: '/MaterialReq',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/MaterialReq.vue'),
        meta: { title: 'UI.物料需求' },
      },
      {
        path: '/OnsiteStockRecord',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/OnsiteStockRecord.vue'),
        meta: { title: 'UI.领料' },
      },
      {
        path: '/OnsiteCurrentStock',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/OnsiteCurrentStock.vue'),
        meta: { title: 'UI.现存量' },
      },
      {
        path: '/MaterialRecive',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/MaterialRecive.vue'),
        meta: { title: 'UI.产线收料' },
      },
      {
        path: '/MaterialConsumption',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/MaterialConsumption.vue'),
        meta: { title: 'UI.生产耗料' },
      },
      {
        path: '/MaterialReturn',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/MaterialReturn.vue'),
        meta: { title: 'UI.产线退料' },
      },
      {
        path: '/MaterialMgmt',
        component: () => import(/* webpackChunkName: "MaterialControl" */ '../page/MES/MaterialControl/MaterialMgmt.vue'),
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
        path: '/LineShiftSchedule',
        component: () => import(/* webpackChunkName: "LaborManagement" */ '../page/MES/LaborManagement/LineShiftSchedule.vue'),
        meta: { title: 'UI.生产排班' },
      },
      {
        path: '/LineStartRecord',
        component: () => import(/* webpackChunkName: "LaborManagement" */ '../page/MES/LaborManagement/LineStartRecord.vue'),
        meta: { title: 'UI.生产开班' },
      },
      {
        path: '/LineEndRecord',
        component: () => import(/* webpackChunkName: "LaborManagement" */ '../page/MES/LaborManagement/LineEndRecord.vue'),
        meta: { title: 'UI.生产结班' },
      },
      {
        path: '/PersonnelMgmt',
        component: () => import(/* webpackChunkName: "LaborManagement" */ '../page/MES/LaborManagement/PersonnelMgmt.vue'),
        meta: { title: 'UI.人员管理' },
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
        path: '/Process',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Process.vue'),
        meta: { title: 'UI.工艺路线' },
      },
      {
        path: '/Bom',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Bom.vue'),
        meta: { title: 'UI.物料清单' },
      },
      {
        path: '/Recipe',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Recipe.vue'),
        meta: { title: 'UI.配方' },
      },
      {
        path: '/RecipeSet',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/RecipeSet.vue'),
        meta: { title: 'UI.配方详情', noRequireAuth: true },
      },
      {
        path: '/Procedure',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Procedure.vue'),
        meta: { title: 'UI.程式' },
      },
      {
        path: '/Routing',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Routing.vue'),
        meta: { title: 'UI.工艺路线' },
      },
      {
        path: '/RoutingSet',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/RoutingSet.vue'),
        meta: { title: 'UI.工艺路线流程' },
      },
      {
        path: '/Sop',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/ProcessManagement/Sop.vue'),
        meta: { title: 'UI.标准作业规程' },
      },]
  },
  //模具管理
  {
    path: '',
    name: "MES/MoldManagement",
    component: SystemLayout,
    children: [
      {
        path: '/Mold',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/Mold.vue'),
        meta: { title: 'UI.模具信息' },
      },
      {
        path: '/MoldPosition',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldPosition.vue'),
        meta: { title: 'UI.模具位置' },
      },
      {
        path: '/MoldMonitor',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldMonitor.vue'),
        meta: { title: 'UI.模具监控' },
      },
      {
        path: '/MoldUsagePlan',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldUseRecord.vue'),
        meta: { title: 'UI.模具使用计划' },
      }, {
        path: '/MoldInspectionItem',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldInspectionItem.vue'),
        meta: { title: 'UI.检查项目' },
      }, {
        path: '/MoldInspectionSpec',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldInspectionSpec.vue'),
        meta: { title: 'UI.检查规程' },
      }, {
        path: '/MoldInspectionOrder',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldInspectionOrder.vue'),
        meta: { title: 'UI.检查单' },
      }, {
        path: '/MoldStockInit',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldStockRecord.vue'),
        meta: { title: 'UI.初始化' },
      }, {
        path: '/MoldStockIn',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldStockRecordIn.vue'),
        meta: { title: 'UI.入库' },
      }, {
        path: '/MoldStockOut',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldStockRecordOut.vue'),
        meta: { title: 'UI.出库' },
      },
      {
        path: '/MoldFailure',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldFailure.vue'),
        meta: { title: 'UI.故障档案' },
      }, {
        path: '/MoldMaintenanceItem',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldMaintenanceItem.vue'),
        meta: { title: 'UI.保养项目' },
      }, {
        path: '/MoldMaintenanceSpec',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldMaintenanceSpec.vue'),
        meta: { title: 'UI.保养规程' },
      },
      {
        path: '/MoldMaintenanceOrder',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldMaintenanceOrder.vue'),
        meta: { title: 'UI.保养单' },
      },
      {
        path: '/MoldMaintenanceRecord',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldMaintenanceRecord.vue'),
        meta: { title: 'UI.模具维保记录' },
      },
      {
        path: '/MoldRepairRequest',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldRepairRequisitionOrder.vue'),
        meta: { title: 'UI.维修申请单' },
      },
      {
        path: '/MoldRepairOrder',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldRepairOrder.vue'),
        meta: { title: 'UI.维修单' },
      },
      {
        path: '/MoldFailureDeclare',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldFailureDeclareRecord.vue'),
        meta: { title: 'UI.故障申报' },
      },
      {
        path: '/MoldResume',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldResume.vue'),
        meta: {
          title: 'UI.模具履历',
          noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
        },
      },
      {
        path: '/MoldStockInOutRecord',
        component: () => import(/* webpackChunkName: "MoldManagement" */ '../page/MES/MoldManagement/MoldStockInOutRecord.vue'),
        meta: { title: 'UI.出入库台账' },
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
      path: '/EquipmentFailure',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentFailure.vue'),
      meta: { title: 'UI.故障信息' },
    }, {
      path: '/EquipmentInspectionSpecification',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentInspectionSpecification.vue'),
      meta: { title: 'UI.点检规格书' },
    }, {
      path: '/EquipmentInspectionOrder',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentInspectionOrder.vue'),
      meta: { title: 'UI.点检单' },
    }, {
      path: '/EquipmentInspectionOrderPlan',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentInspectionOrderPlan.vue'),
      meta: { title: 'UI.点检计划' },
    }, {
      path: '/EquipmentMaintenanceSpecification',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentMaintenanceSpecification.vue'),
      meta: { title: 'UI.维保规格书' },
    }, {
      path: '/EquipmentMaintenanceOrder',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentMaintenanceOrder.vue'),
      meta: { title: 'UI.维保单' },
    }, {
      path: '/EquipmentMaintenanceOrderPlan',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentMaintenanceOrderPlan.vue'),
      meta: { title: 'UI.维保计划' },
    }, {
      path: '/EquipmentRepairRequisitionOrder',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentRepairRequisitionOrder.vue'),
      meta: { title: 'UI.维修申请' },
    }, {
      path: '/EquipmentRepairOrder',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/EquipmentRepairOrder.vue'),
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
    }, {
      path: '/EquipmentAlarm',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentAlarm.vue'),
      meta: { title: 'UI.设备报警记录' },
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
      path: '/EquipmentEnergyRecord',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentEnergyRecord.vue'),
      meta: { title: 'UI.设备能耗统计' },
    }, {
      path: '/ProcessRecord',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/ProcessRecord.vue'),
      meta: { title: 'UI.成品工艺记录' },
    }, {
      path: '/EquipmentProductionAndEnergy',
      component: () => import(/* webpackChunkName: "EquipmentManagement" */ '../page/MES/EquipmentManagement/Report/EquipmentProductionAndEnergy.vue'),
      meta: { title: 'UI.产量能耗明细' },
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
        meta: { title: 'UI.存货详情', noRequireAuth: true },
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
        path: '/WarehousePosition',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/WarehouseLocation.vue'),
        meta: { title: 'UI.库位' },
      }, {
        path: '/Warehouse',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Warehouse.vue'),
        meta: { title: 'UI.仓库' },
      }, {
        path: '/Position',
        component: () => import(/* webpackChunkName: "BasicInformation" */ '../page/MES/BasicInformation/Position.vue'),
        meta: { title: 'UI.货位' },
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
        path: '/AclMenuManagementSet',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/AclMenuManagementSet.vue'),
        meta: { title: 'UI.菜单权限详情', noRequireAuth: true },
      },
      {
        path: '/AclFunctionManagement',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/AclFunctionManagement.vue'),
        meta: { title: 'UI.功能权限' },
      },
      {
        path: '/AclFunctionManagementSet',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/AclFunctionManagementSet.vue'),
        meta: { title: 'UI.功能权限详情', noRequireAuth: true },
      },
      {
        path: '/AclWorkManagement',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/AclWorkManagement.vue'),
        meta: { title: 'UI.工作域权限' },
      },
      {
        path: '/AclWorkManagementSet',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/AclWorkManagementSet.vue'),
        meta: { title: 'UI.工作域权限详情' },
      },
      {
        path: '/SystemMsgSetting',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/SystemMsgSetting.vue'),
        meta: { title: 'UI.系统消息设置' },
      },
      {
        path: '/OrderNo',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/OrderNo.vue'),
        meta: { title: 'UI.单据号设置' },
      },
      {
        path: '/Owner',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Owner.vue'),
        meta: { title: 'UI.所有者' },
      },
      {
        path: '/Role',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Role.vue'),
        meta: { title: 'UI.角色管理' },
      },

      {
        path: '/Navigation',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Navigation.vue'),
        meta: { title: 'UI.菜单管理', noRequireAuth: true },
      },
      {
        path: '/NavigationSetAdmin',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/NavigationSet.vue'),
        meta: { title: 'UI.菜单管理设置', noRequireAuth: true },
      },
      {
        path: '/Dictionary',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Dictionary.vue'),
        meta: { title: 'UI.用户字典' },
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
        path: '/LoginLog',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/LoginLog.vue'),
        meta: { title: 'UI.登录日志' },
      },
      {
        path: '/SystemMessage',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/SystemMessage.vue'),
        meta: { title: 'UI.系统消息' },
      },
      {
        path: '/K3ERPSync',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/K3ERPSync.vue'),
        meta: { title: 'UI.一键同步' },
      },

      {
        path: '/Subtitle',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/Subtitle.vue'),
        meta: { title: 'UI.滚动字幕' },
      },
      {
        path: '/SystemDictionary',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/SystemDictionary.vue'),
        meta: { title: 'UI.系统字典' },
      },
      {
        path: '/MailServer',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/MailServer.vue'),
        meta: { title: 'UI.邮箱服务' },
      },
      {
        path: '/BackupStrategy',
        component: () => import(/* webpackChunkName: "SystemManagement" */ '../page/MES/SystemManagement/BackupStrategy.vue'),
        meta: { title: 'UI.数据库备份策略' },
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

    ],
  },

  //报告
  // {
  //   path: '',
  //   name: "MES/Reporting",
  //   component: SystemLayout,
  //   children: [
  //     {
  //       path: '/ReportList',
  //       component: () => import(/* webpackChunkName: "Reporting" */ '../page/MES/Reporting/ReportList.vue'),
  //       meta: { title: 'UI.报告模板' },
  //     },
  //     {
  //       path: '/ReportSet',
  //       component: () => import(/* webpackChunkName: "Reporting" */ '../page/MES/Reporting/ReportSet.vue'),
  //       meta: { title: 'UI.报告模板配置', noRequireAuth: true },
  //     },
  //     {
  //       path: '/ReportPolicy',
  //       component: () => import(/* webpackChunkName: "Reporting" */ '../page/MES/Reporting/ReportPolicy.vue'),
  //       meta: { title: 'UI.报告策略' },
  //     },
  //   ]
  // },
  //打印报告
  {
    path: '',
    name: "MES/Reporting",
    component: SystemLayout,
    children: [
      {
        path: '/PrintReport',
        component: () => import(/* webpackChunkName: "PrintReport" */ '../page/MES/DevExpressReporting/PrintReport.vue'),
        meta: { title: 'UI.标签打印' },
      },
    ]
  },
  //系统
  {
    path: '',
    name: "MES/System",
    component: SystemLayout,
    children: [
      {
        path: '/SystemLicense',
        component: () => import(/* webpackChunkName: "System" */ '../page/MES/System/LicenseSet.vue'),
        meta: { title: 'UI.系统授权', noRequireAuth: true },
      },
    ]
  },
  //授权
  {
    path: '/LicenseImport',
    name: "/LicenseImport",
    component: () => import(/* webpackChunkName: "Reporting" */ '../page/MES/System/LicenseImport.vue'),
    meta: {
      title: 'UI.导入授权文件',
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
    },
  },
  //报告
  {
    path: '/Report',
    name: "/Report",
    component: () => import(/* webpackChunkName: "Reporting" */ '../page/MES/Reporting/Report.vue'),
    meta: {
      title: 'UI.报告下载',
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
    },
  },
  //安灯呼叫
  {
    path: '',
    name: "MES/Andon",
    component: SystemLayout,
    children: [
      {
        path: '/AndonPolicy',
        component: () => import(/* webpackChunkName: "Andon" */ '../page/MES/Andon/RequestSet.vue'),
        meta: { title: 'UI.安灯策略' },
      },
      {
        path: '/AndonRecord',
        component: () => import(/* webpackChunkName: "Andon" */ '../page/MES/Andon/Request.vue'),
        meta: { title: 'UI.安灯记录' },
      },
    ]
  },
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
          title: 'UI.看板配置', noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
        },
      },
    ]
  },
  //能源管理
  {
    path: '',
    name: "MES/Energy",
    component: SystemLayout,
    children: [
      {
        path: '/Energy',
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Energy.vue'),
        meta: { title: 'UI.能源介质' },
      },
      {
        path: '/Meter',
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Meter.vue'),
        meta: { title: 'UI.仪表' },
      },
      {
        path: '/MeterManualRecord',
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/MeterManualRecord.vue'),
        meta: { title: 'UI.手工抄表' },
      },
      {
        path: '/EnergyPrice',
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/EnergyPrice.vue'),
        meta: { title: 'UI.能源计价' },
      },
      {
        path: '/EnergyStage',
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/EnergyStage.vue'),
        meta: { title: 'UI.能源阶段' },
      },
      {
        path: '/EnergyScada',
        name: "EnergyScada",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/EnergyScada.vue'),
        meta: { title: 'UI.能源监控' },
      },
      {
        path: '/EnergyScadaConfig',
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/EnergyScadaConfig.vue'),
        meta: { title: 'UI.监控绘制', noRequireAuth: true },
      },
      {
        path: '/EnergyPerformance',
        name: "EnergyPerformance",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Performance/EnergyPerformance.vue'),
        meta: { title: 'UI.多级能耗' },
      },
      {
        path: '/EquipmentEnergyPerformance',
        name: "EquipmentEnergyPerformance",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Performance/EquipmentEnergyPerformance.vue'),
        meta: { title: 'UI.设备能耗' },
      },
      {
        path: '/AreaEnergyPerformance',
        name: "AreaEnergyPerformance",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Performance/AreaEnergyPerformance.vue'),
        meta: { title: 'UI.区域能耗' },
      },
      {
        path: '/WorkCenterEnergyPerformance',
        name: "WorkCenterEnergyPerformance",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Performance/WorkCenterEnergyPerformance.vue'),
        meta: { title: 'UI.生产中心能耗' },
      },
      {
        path: '/ProductEnergyPerformance',
        name: "ProductEnergyPerformance",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Performance/ProductEnergyPerformance.vue'),
        meta: { title: 'UI.产品能耗' },
      },
      {
        path: '/WorkShiftEnergyPerformance',
        name: "WorkShiftEnergyPerformance",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Performance/WorkShiftEnergyPerformance.vue'),
        meta: { title: 'UI.班次能耗' },
      },
      {
        path: '/EnergyOverview',
        name: "EnergyOverview",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/EnergyOverview.vue'),
        meta: { title: 'UI.能源概况', },
      },

      {
        path: '/MeterHistory',
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/MeterHistory.vue'),
        meta: { title: 'UI.仪表计量' },
      },
      {
        path: '/EnergyConsumptionAnalysis',
        name: "EnergyConsumptionAnalysis",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Analysis/EnergyConsumptionAnalysis.vue'),
        meta: { title: 'UI.多级能耗分析' },
      },
      {
        path: '/AreaEnergyConsumptionAnalysis',
        name: "AreaEnergyConsumptionAnalysis",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Analysis/AreaEnergyConsumptionAnalysis.vue'),
        meta: { title: 'UI.区域能耗分析' },
      },
      {
        path: '/WorkCenterEnergyConsumptionAnalysis',
        name: "WorkCenterEnergyConsumptionAnalysis",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Analysis/WorkCenterEnergyConsumptionAnalysis.vue'),
        meta: { title: 'UI.生产中心能耗分析' },
      },
      {
        path: '/EquipmentEnergyConsumptionAnalysis',
        name: "EquipmentEnergyConsumptionAnalysis",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Analysis/EquipmentEnergyConsumptionAnalysis.vue'),
        meta: { title: 'UI.设备能耗分析' },
      },
      {
        path: '/ProductEnergyConsumptionAnalysis',
        name: "ProductEnergyConsumptionAnalysis",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Analysis/ProductEnergyConsumptionAnalysis.vue'),
        meta: { title: 'UI.产品能耗分析' },
      },
      {
        path: '/EnergyBalance',
        name: "EnergyBalance",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Analysis/EnergyBalance.vue'),
        meta: { title: 'UI.能源平衡分析' },
      },
      {
        path: '/IndicatorPhysical',
        name: "IndicatorPhysical",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Indicator/IndicatorPhysical.vue'),
        meta: { title: 'UI.多级能耗指标' },
      },
      {
        path: '/IndicatorPhysicalToProduct',
        name: "IndicatorPhysicalToProduct",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Indicator/IndicatorPhysicalToProduct.vue'),
        meta: { title: 'UI.产品能耗指标' },
      },
      {
        path: '/EnergyConsumptionPrediction',
        name: "EnergyConsumptionPrediction",
        component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/Prediction/EnergyConsumptionPrediction.vue'),
        meta: { title: 'UI.能耗预测' },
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
        meta: { title: 'UI.质检规格书' },
      }, {
        path: '/InspOrder',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/InspOrder.vue'),
        meta: { title: 'UI.检验单' },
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
        path: '/AqlStandard',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/AqlStandard.vue'),
        meta: { title: 'UI.AQL标准' },
      }, {
        path: '/SamplingPlan',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/SamplingPlan.vue'),
        meta: { title: 'UI.抽样计划' },
      }, {
        path: '/SipParam',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/SipParam.vue'),
        meta: { title: 'UI.质检项目' },
      }, {
        path: '/YieldAnalysis',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/YieldAnalysis.vue'),
        meta: { title: 'UI.良率分析' },
      }, {
        path: '/StatisticalProcessAnalysis',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/StatisticalProcessAnalysis.vue'),
        meta: { title: 'UI.统计过程分析' },
      }, {
        path: '/YieldAnalysis',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/YieldAnalysis.vue'),
        meta: { title: 'UI.良率分析' },
      }, {
        path: '/StatisticalProcessAnalysis',
        component: () => import(/* webpackChunkName: "processManagement" */ '../page/MES/QualityManagement/StatisticalProcessAnalysis.vue'),
        meta: { title: 'UI.统计过程分析' },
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
    path: '/EnergyScadaView',
    component: () => import(/* webpackChunkName: "Energy" */ '../page/MES/Energy/EnergyScadaView.vue'),
    meta: {
      title: 'UI.能源监控',
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
    },
  },
  {
    path: '/yellowPage',
    component: () => import(/* webpackChunkName: "together" */ '../page/public/yellowPage.vue'),
    meta: {
      noRequireAuth: true, // 添加该字段，表示进入这个路由是不需要验证权限的
      showTitle: true, // 添加该字段，使用meta里面的title作为网站当前页面标题
    },
  },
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
