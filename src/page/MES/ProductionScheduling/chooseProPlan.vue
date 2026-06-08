<template>
  <div>
    <el-dialog :title="$t(title)" v-model="innerVisible" class="dialog-large" v-dialogDrag top="2vh" :append-to-body="true">
      <div class="transfer-container">
        <div class="transfer-left">
          <div v-loading="innerLoading1">
            <div style="display: flex">
              <div style="width:calc(100% - 70px )">
                <el-input :placeholder="$t('UI.订单号')" style="margin-bottom:10px;width:calc(100% )" v-model="dialogSearch1.ProdPlanNo" clearable></el-input>
                <el-date-picker style="margin-bottom:10px;width:calc(100% )" v-model="dialogSearch1.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
                </el-date-picker>
              </div>
              <div class="t-refresh-out" @click="searchLeft" style="width: 64px;margin-left:6px;line-height: 65px;height: 100%;">{{ $t('UI.查询') }}</div>
            </div>
            <div class="border reference" :style="{height:$store.state.maxTableHeight-100+'px'}">
              <div class="task-list auto-order-list" :style="{height:$store.state.maxTableHeight-100 - 34+'px',overflow:'auto'}">
                <div :class="checkLeftIndex==index?' auto-order-card auto-order-card-checked':'auto-order-card'" @click="clickCard(order,index)" v-for="(order,index) in dataList1" :key="'auto-'+order.ProdPlanId" style="cursor: pointer;">
                  <div class="card-header">
                    <span>{{ order.ProdPlanNo }}</span>
                    <el-popover trigger="hover">
                      <template #reference>
                        <i class="scutumfont scutum-xitongguanli set-icon"></i>
                      </template>
                      <div style="margin-bottom:10px">
                        <el-button link @click.stop="reSave(order)">{{ $t('UI.重排') }}</el-button>
                      </div>
                      <div>
                        <el-button link @click.stop="toDelete(order)">{{ $t('UI.删除') }}</el-button>
                      </div>
                    </el-popover>
                  </div>
                  <div class="card-body">
                    <div class="row" style="display: flex;    justify-content: space-around;margin-bottom: 10px;">
                      <div class="row-item">
                        <div class="icon-ding-dan icon-row" style="background-color: #ffae41;">
                          <i class="scutum-wuliaotaizhang scutumfont" style="font-size: 12px;"></i>
                        </div>
                        <div class="row-item-text">{{ order.ProdPlanInputItems.length }}</div>
                      </div>
                      <div class="row-item">
                        <div class="icon-ding-dan icon-row" style="background-color: #0700a2;">
                          <i class="scutum-shuzihuagongzuoguanli scutumfont"></i>
                        </div>
                        <div class="row-item-text">{{ order.ApsFactorItems.length }}</div>
                      </div>
                      <div class="row-item">
                        <div class="icon-ding-dan icon-row" style="background-color: #12cf15;">
                          <i class="scutum-dingdan4 scutumfont"></i>
                        </div>
                        <div class="row-item-text">{{ order.ProdPlanOutputItems.length }}</div>
                      </div>
                    </div>
                    <div class="row-bottom">
                      <div>{{ order.LastUpdatedUserName }}</div>
                      <div>{{ $moment(order.LastUpdatedDateTime).format("YYYY-MM-DD HH:mm") }}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="pagination" style="margin-top:10px">
                <el-pagination @current-change="handleCurrentChange" :current-page="dialogSearch1.PageIndex" :page-size="5" layout="total,  prev, pager, next" :total="TotalCount">
                </el-pagination>
              </div>
            </div>
          </div>
        </div>

        <div class="transfer-right">
          <div v-loading="innerLoading2">
            <div style="display:flex;justify-content:right;">

            </div>
            <!--@*引用内容*@-->
            <div class="border reference" style="display: flex;position: relative;justify-content: space-between;">
              <div style="width: 25%;border-right: 1px solid #e8e8e8;padding-right: 10px;box-sizing: border-box;">
                <div class="title-name title-name-1">{{ $t('UI.生产订单') }}</div>
                <div class="border reference" :style="{'max-height':$store.state.maxTableHeight-100-210+'px',overflow:'auto'}">
                  <div class="task-list auto-order-list">
                    <div class="auto-order-card" v-for="order in CenterList" :key="'auto-'+order.id">
                      <div class="card-header">{{ $t('UI.订单号') }}: {{ order.MfgOrderNo }}</div>
                      <div class="card-body">
                        <div class="row">{{ $t('UI.产品名称') }}: {{ order.ProductName }}</div>
                        <div class="row">{{ $t('UI.产品规格') }}: {{ order.ProductModelNo }}</div>
                        <div class="row">{{ $t('UI.订单数量') }}: {{ order.Qty }}</div>
                        <div class="row" style="color:#666; margin-bottom: 5px;">{{ $moment(order.StartDateTime).format("YYYY-MM-DD") }} ~ {{  $moment(order.EndDateTime).format("YYYY-MM-DD")  }}</div>
                        <div class="process-grid" v-if="order.processes">
                          <div class="grid-item" v-for="(process,index) in order.processes" :key="index">
                            <span>{{ process.name }}</span>
                            <span>{{ process.qty }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="title-name title-name-1">{{ $t('UI.排产因子') }}</div>
                <div class="factor-list">
                  <div v-for="factor in ApsFactorItems" :key="factor.id" class="factor-item" :class="{ 'is-selected': true }">
                    <i class="scutumfont scutum-gouxuan1"></i>
                    {{getFactorName(factor) }}
                    <span class="factor-badge">{{ factor.Priority }}</span>
                  </div>

                </div>
              </div>
              <div style="width: calc(75% - 10px);">
                <div class="title-name title-name-1">
                  <span>{{ $t('UI.生产工单') }}</span>
                  <div style="position:absolute;right:-8px;top:10px">
                    <el-checkbox-group v-model="CheckList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check" @change="changeStatus">
                      <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.等待中') }}</el-checkbox>
                      <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.待生产') }}</el-checkbox>
                      <el-checkbox label="210" class="checkItem-status checkItem-status-green">{{ $t('UI.进行中') }}</el-checkbox>
                      <el-checkbox label="220" class="checkItem-status checkItem-status-yellow">{{ $t('UI.已挂起') }}</el-checkbox>
                      <el-checkbox label="300" class="checkItem-status checkItem-status-blue">{{ $t('UI.已完成') }}</el-checkbox>
                      <el-checkbox label="400" class="checkItem-status checkItem-status-gray">{{ $t('UI.已关闭') }}</el-checkbox>
                    </el-checkbox-group>
                  </div>
                </div>
                <!--@*明细列表*@-->
                <el-table class="dialogInventoryTableSingle" ref="tableRef" :data="RightList" :height="$store.state.maxTableHeight-100-18" row-key="WorkOrderId" :empty-text="$t('UI.没有数据')" @selection-change="handleSelectChange">

                  <el-table-column type="selection" width="55" :reserve-selection="true" />
                  <el-table-column prop="WorkOrderNo" :label="$t('UI.工单号')" align="center" min-width="150">
                  </el-table-column>
                  <el-table-column prop="OperationName" :label="$t('UI.工序')" align="center">
                  </el-table-column>
                  <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" align="center" min-width="150">
                  </el-table-column>
                  <el-table-column prop="ProductName" :label="$t('UI.产品名称')" align="center" min-width="150">
                  </el-table-column>
                  <el-table-column prop="ProductModelNo" :label="$t('UI.产品规格')" align="center" show-overflow-tooltip="" min-width="150">
                  </el-table-column>
                  <el-table-column prop="Qty" :label="$t('UI.工单数量')" align="center">
                  </el-table-column>
                  <el-table-column prop="WorkOrderStatus" :label="$t('UI.工单状态')" align="center">
                    <template #default="{row,$index}">
                      <div v-show="row.WorkOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.等待中') }}</div>
                      <div v-show="row.WorkOrderStatus=='200'" class="tag-status tag-status-purple">{{ $t('UI.待生产') }}</div>
                      <div v-show="row.WorkOrderStatus=='210'" class="tag-status tag-status-green">{{ $t('UI.运行中') }}</div>
                      <div v-show="row.WorkOrderStatus=='220'" class="tag-status tag-status-yellow">{{ $t('UI.已挂起') }}</div>
                      <div v-show="row.WorkOrderStatus=='300'" class="tag-status tag-status-blue">{{ $t('UI.已完成') }}</div>
                      <div v-show="row.WorkOrderStatus=='400'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="StartDateTime" style="width:160px" align="center" :formatter="DateTimeFormat">
                    <template #header>
                      <div>{{ $t('UI.计划') }}</div>
                      <div>{{ $t('UI.开始日期') }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="EndDateTime" style="width:160px" align="center" :formatter="DateTimeFormat">
                    <template #header>
                      <div>{{ $t('UI.计划') }}</div>
                      <div>{{ $t('UI.结束日期') }}</div>
                    </template>
                  </el-table-column>
                </el-table>
                <div style="display:flex;justify-content:right;margin-top:14px">
                  <div class="t-refresh-out" style="margin-right:10px;background-color: #f94d4d;width:80px" @click="unCheck">{{ $t('UI.取消发布') }}</div>
                  <div class="t-refresh-out" style="margin-right:10px;background-color: #12cf15;width:80px" @click="toCheck">{{ $t('UI.发布') }}</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      <!-- <template #footer>
        <span class="dialog-footer" style="display:flex;justify-content:center;margin-top:10px">
          <el-button @click="innerVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template> -->
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      CenterList: [],
      ApsFactorItems: [],
      RightList: [],
      RightAllList: [],
      CheckList: ['100', '200', '210', '220', '300', '400'],
      WorkOrderSelection: [],
      TotalCount: 0,
      checkLeftIndex: 0,
      innerLoading1: false,
      innerLoading2: false,
      innerVisible: false,
      dialogSearch1: {
        InventoryCode: "",
        InventoryName: "",
        DataRangeList: []
      },
      dialogSearch2: {
        InventoryCode: "",
        InventoryName: "",
        DataRangeList: []
      },
      dataList1: [],
      selectList1: [],
      dataList2: [],
      selectList2: [],
      checkedLeftIds: [],
      checkedRightIds: [],
      unscheduledOrders: [
        // { id: 'o1', orderNo: 'PO-202602-001', productName: this.$t('UI.智能手机 旗舰版'), productSpec: this.$t('UI.256GB 钛合金'), deliveryDate: this.$moment().add(20, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p1-1', name: this.$t('UI.SMT贴片'), qty: 3000, estHours: 48, setupTime: 120, teardownTime: 60 }, { id: 'p1-2', name: this.$t('UI.主板测试'), qty: 3000, estHours: 12, setupTime: 60, teardownTime: 30 }, { id: 'p1-3', name: this.$t('UI.整机组装'), qty: 3000, estHours: 48, setupTime: 180, teardownTime: 90 }] }, { id: 'o1', orderNo: 'PO-202602-001', productName: this.$t('UI.智能手机 旗舰版'), productSpec: this.$t('UI.256GB 钛合金'), deliveryDate: this.$moment().add(20, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p1-1', name: this.$t('UI.SMT贴片'), qty: 3000, estHours: 48, setupTime: 120, teardownTime: 60 }, { id: 'p1-2', name: this.$t('UI.主板测试'), qty: 3000, estHours: 12, setupTime: 60, teardownTime: 30 }, { id: 'p1-3', name: this.$t('UI.整机组装'), qty: 3000, estHours: 48, setupTime: 180, teardownTime: 90 }] }, { id: 'o1', orderNo: 'PO-202602-001', productName: this.$t('UI.智能手机 旗舰版'), productSpec: this.$t('UI.256GB 钛合金'), deliveryDate: this.$moment().add(20, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p1-1', name: this.$t('UI.SMT贴片'), qty: 3000, estHours: 48, setupTime: 120, teardownTime: 60 }, { id: 'p1-2', name: this.$t('UI.主板测试'), qty: 3000, estHours: 12, setupTime: 60, teardownTime: 30 }, { id: 'p1-3', name: this.$t('UI.整机组装'), qty: 3000, estHours: 48, setupTime: 180, teardownTime: 90 }] }, { id: 'o1', orderNo: 'PO-202602-001', productName: this.$t('UI.智能手机 旗舰版'), productSpec: this.$t('UI.256GB 钛合金'), deliveryDate: this.$moment().add(20, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p1-1', name: this.$t('UI.SMT贴片'), qty: 3000, estHours: 48, setupTime: 120, teardownTime: 60 }, { id: 'p1-2', name: this.$t('UI.主板测试'), qty: 3000, estHours: 12, setupTime: 60, teardownTime: 30 }, { id: 'p1-3', name: this.$t('UI.整机组装'), qty: 3000, estHours: 48, setupTime: 180, teardownTime: 90 }] },
        // { id: 'o2', orderNo: 'PO-202602-002', productName: this.$t('UI.无线降噪耳机'), productSpec: this.$t('UI.入耳式 白色'), deliveryDate: this.$moment().add(30, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p2-1', name: this.$t('UI.CNC加工'), qty: 8000, estHours: 72, setupTime: 240, teardownTime: 120 }, { id: 'p2-2', name: this.$t('UI.外壳阳极氧化'), qty: 8000, estHours: 36, setupTime: 120, teardownTime: 60 }] },
        // { id: 'o3', orderNo: 'PO-202602-003', productName: this.$t('UI.智能手表'), productSpec: this.$t('UI.运动版 黑'), deliveryDate: this.$moment().add(25, 'days').format('YYYY-MM-DD'), processes: [{ id: 'p3-1', name: this.$t('UI.屏幕贴合'), qty: 5000, estHours: 24, setupTime: 60, teardownTime: 30 }, { id: 'p3-2', name: this.$t('UI.整机组装'), qty: 5000, estHours: 36, setupTime: 120, teardownTime: 60 }] }
      ],

      // 自动排产算法因子配置
      // scheduleFactors: [
      //   { id: 'f1', name: this.$t('UI.订单优先级'), selected: true, order: 1 },
      //   { id: 'f3', name: this.$t('UI.设备利用率'), selected: true, order: 2 },
      //   { id: 'f2', name: this.$t('UI.工时均衡'), selected: false, order: null },
      //   { id: 'f4', name: this.$t('UI.降低在制品库存'), selected: false, order: null },
      //   { id: 'f5', name: this.$t('UI.交期达成'), selected: false, order: null }
      // ],
    }
  },

  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      default: 'UI.排产历史'
    },
    filters: {
      default: [],
    }
  },

  watch: {
    visible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      this.checkLeftIndex = 0
      this.innerVisible = val
      if (val) {
        this.dialogSearch1 = {
          InventoryCode: "",
          InventoryName: "",
        }
        this.dataList1 = []
        this.selectList1 = []
        this.ApsFactorItems = []
        this.CenterList = []
        this.RightList = []
        this.RightAllList = []
        this.CheckList = ['100', '200', '210', '220', '300', '400']
        this.InitDataLeft()
        this.$nextTick(() => {
          this.$refs.tableRef.clearSelection()
        })
      }
    },
    // 如果内部有新值变化，更新外部visible
    innerVisible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      if (!val) {
      }
      this.$emit('update:visible', val)
    },
  },
  mounted() {
    this.getApsFactor()
  },
  methods: {

    // 其他接口类方法 (根据原逻辑保留)
    getApsFactor() {
      return
      this.selectedFactors = [];
      this.$http.post("/api/Aps/getApsFactorList").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.selectedFactors = result;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getFactorName(item) {
      let obj = this.selectedFactors.find(a => {
        return a.EnumValue == item.ApsFactor
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    handleCurrentChange() {
    },
    clickCard(item, index) {
      this.checkLeftIndex = index
      this.CenterList = item.ProdPlanInputItems
      this.RightAllList = item.ProdPlanOutputItems
      this.ApsFactorItems = item.ApsFactorItems
      this.changeStatus()

    },
    changeStatus() {
      this.RightList = this.RightAllList.filter(a => {
        return this.CheckList.indexOf(a.WorkOrderStatus + '') > -1
      })
    },
    handleSelectChange(selection) {
      console.log(selection)
      this.WorkOrderSelection = selection
    },
    unCheck() {
      let arr = this.WorkOrderSelection.filter(a => {
        return a.WorkOrderStatus == 200
      })
      if (arr.length == 0) {
        this.$message.warning(this.$t('UI.请选择待生产的工单'))
        return
      }

      let ids = arr.map(a => {
        return a.WorkOrderId
      })
      this.$http.post("/api/OrderMgmt/uncheckWorkOrders?userId=" + this.$store.state.UserId, JSON.stringify(ids)).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'));
          this.WorkOrderSelection = []
          this.$refs.tableRef.clearSelection()
          this.InitDataLeft(1)
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    toCheck() {
      let arr = this.WorkOrderSelection.filter(a => {
        return a.WorkOrderStatus == 100
      })
      if (arr.length == 0) {
        this.$message.warning(this.$t('UI.请选择等待中的工单'))
        return
      }
      let ids = arr.map(a => {
        return a.WorkOrderId
      })
      this.$http.post("/api/OrderMgmt/checkWorkOrders?userId=" + this.$store.state.UserId, JSON.stringify(ids)).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'));
          this.WorkOrderSelection = []
          this.$refs.tableRef.clearSelection()
          this.InitDataLeft(1)
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    searchLeft() {
      this.checkedLeftIds = []
      this.InitDataLeft()
    },
    InitDataLeft(type) {
      var doc = this;
      doc.innerLoading1 = true;
      var url = "/api/Aps/GetProdPlanList";
      var sortFilter = {
        sortConditions: [{ FieldName: "ProdPlanDate", Operator: "DESC" }],

      };
      var filters = JSON.parse(JSON.stringify(this.filters));
      if (this.dialogSearch1.ProdPlanNo) {
        filters.push({ FieldName: "ProdPlanNo", FieldValues: [this.dialogSearch1.ProdPlanNo], Operator: "Contains" });
      }
      if (this.dialogSearch1.DataRangeList && this.dialogSearch1.DataRangeList.length > 0) {
        filters.push({ FieldName: 'ProdPlanDate', FieldValues: [this.$moment(this.dialogSearch1.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'ProdPlanDate', FieldValues: [this.$moment(this.dialogSearch1.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.innerLoading1 = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          console.log(result.Collection)
          doc.dataList1 = result.Collection;
          this.TotalCount = result.TotalCount
          doc.dataList1.forEach(item0 => {
            item0.ProdPlanInputItems.forEach(item1 => {
              let arr = item0.ProdPlanOutputItems.filter(a => {
                return a.MfgOrderId == item1.MfgOrderId
              })

              item1.processes = arr.map(a => {
                return {
                  name: a.OperationName,
                  qty: a.Qty,
                }
              })
            })

          })
          if (doc.dataList1.length > 0) {
            this.clickCard(doc.dataList1[0], 0)
          } else if (type == 1) {
            this.clickCard(this.dataList1[this.checkLeftIndex], this.checkLeftIndex)

          }
        }
      });
    },
    reSave(item) {
      this.$emit("reProPlan", item)
      this.innerVisible = false
    },
    toDelete(item) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = '/api/Aps/cleanUpProdPlan?prodPlanId=' + item.ProdPlanId;
        doc.$http.post(url).then(res => {
          if (res.status == 200) {
            this.checkLeftIndex = 0
            doc.CenterList = []
            doc.RightAllList = []
            doc.ApsFactorItems = []
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.InitDataLeft()
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    }

  },
}
</script>

<style scoped>
.transfer-container {
  position: relative;
  display: flex;
  justify-content: space-between;
  overflow: auto;
}
.transfer-left,
.transfer-right {
  position: relative;
  overflow: auto;
  border: 1px solid #dedede;
  padding: 10px;
  box-sizing: border-box;
  border-radius: 4px;
}
.transfer-left {
  width: 20%;
}
.transfer-right {
  width: calc(80% - 10px);
}
>>> .el-table__row {
  cursor: pointer;
}
>>> .check-row {
  background-color: #ada5cc;
}
>>> .el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell {
  background-color: #fff;
}
>>> .check-row:hover > td.el-table__cell {
  background-color: #ada5cc !important;
}

/* ★ 订单组的蓝框网格样式 (手动/自动模式共用) */
.auto-order-list {
  background: #fff;
}
.auto-order-card {
  border: 1px solid #d4d4d4;
  margin: 0 0px 10px 0px;
  border-radius: 4px;
  overflow: hidden;
}
.auto-order-card-checked {
  border: 1px solid #ada5cc;
}
.auto-order-card .card-header {
  position: relative;
  background-color: #e4e7ed;
  color: #5d6271;
  padding: 6px 10px;
  font-size: 14px;
  font-weight: bold;
}
.auto-order-card-checked .card-header {
  background-color: #ada5cc;
  color: #fff;
}
.set-icon {
  position: absolute;
  right: 10px;
  top: 6px;
  color: #000;
  font-size: 18px;
  cursor: pointer;
}
.set-icon:hover {
  color: #333;
}
.auto-order-card .card-body {
  padding: 10px 10px 5px 10px;
  font-size: 15px;
  line-height: 1.8;
}
.auto-order-card .process-grid {
  border-top: 1px solid #d4d4d4;
  border-bottom: 1px solid #d4d4d4;
  margin-top: 8px;
}
.auto-order-card .grid-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 8px;
  border-bottom: 1px solid #d4d4d4;
  border-left: 1px solid #d4d4d4;
  border-right: 1px solid #d4d4d4;
}
.auto-order-card .grid-item:last-child {
  border-bottom: none;
}

.icon-row {
  width: 26px;
  height: 26px;
  line-height: 26px;
  border-radius: 100px;
  background-color: green;
  display: flex;
  align-content: center;
  justify-content: center;
}
.icon-row .scutumfont {
  color: #fff;
  display: block;
  font-size: 15px;
}
.row-item {
  display: flex;
}
.row-item-text {
  color: #000;
  font-size: 14px;
  margin-left: 5px;
}
.row-bottom {
  position: relative;
  color: #666;
  display: flex;
  justify-content: space-between;
  padding-top: 5px;
}
.row-bottom div {
  white-space: nowrap;
}
.row-bottom:after {
  position: absolute;
  content: "";
  left: -10px;
  right: -10px;
  top: 0;
  height: 1px;
  background-color: #d4d4d4;
}
.title-name {
  position: relative;
  font-weight: bold;
  font-size: 15px;
  padding: 10px 15px 10px 0;
  border-bottom: 1px solid #d4d4d4;
  color: #333;
  margin-bottom: 8px;
}
/* 排产因子列表（固定三分之一高度） */
.factor-list {
  padding: 4px 10px 0 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  overflow-y: auto;
  height: 170px; /* 固定大概三分之一的高度 */
  flex-shrink: 0;
}
.factor-item {
  background: #e4e7ed;
  color: #000;
  padding: 5px 10px;
  text-align: center;
  border-radius: 4px;
  position: relative;
  user-select: none;
  transition: all 0.2s;
}
.factor-item.is-selected {
  background: #ada5cc;
  color: #fff;
}
.factor-item.is-selected .scutum-gouxuan1 {
  float: left;
  line-height: 20px;
}
.factor-badge {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  font-weight: bold;
}
</style>
