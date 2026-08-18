<template>
  <div>
    <el-dialog :title="$t(title)" v-model="innerVisible" class="dialog-large" v-dialogDrag top="2vh" :append-to-body="true">
      <div class="transfer-container">
        <div class="transfer-left">
          <div v-loading="innerLoading1">
            <div style="display:flex;justify-content:right;margin-bottom:10px">
              <div class="t-search-out1" style="max-width:200px">
                <el-input :placeholder="$t('UI.订单号')" style="margin-right:10px" v-model="dialogSearch1.MfgOrderNo" clearable></el-input>
              </div>
              <div class="t-search-out1" style="max-width:200px">
                <inventory-select v-model="dialogSearch1.ProductId" v-model:keyword="dialogSearch1.ProductCode"></inventory-select>
              </div>
              <div class="t-search-out1" style="max-width:250px">
                <el-date-picker v-model="dialogSearch1.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="true">
                </el-date-picker>
              </div>
              <div class="t-refresh-out" @click="searchLeft">{{ $t('UI.查询') }}</div>
            </div>
            <!--@*引用内容*@-->
            <div class="border reference">
              <!--@*明细列表*@-->
              <el-table class="dialogInventoryTableSingle" :data="dataList1" :height="$store.state.maxTableHeight-100" row-key="MfgOrderId" :empty-text="$t('UI.没有数据')" :row-class-name="rowClassNameLeft" @row-click="rowClickLeft">
                <el-table-column prop="MfgOrderDate" :label="$t('UI.下单日期')" align="center">
                </el-table-column>
                <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')" align="center">
                </el-table-column>
                <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" align="center">
                </el-table-column>
                <el-table-column prop="ProductName" :label="$t('UI.产品名称')" align="center">
                </el-table-column>
                <el-table-column prop="ProductModelNo" :label="$t('UI.产品规格')" align="center" show-overflow-tooltip="">
                </el-table-column>
                <el-table-column prop="Qty" :label="$t('UI.订单数量')" align="center">
                </el-table-column>
                <el-table-column prop="StartDateTime" style="width:80px" align="center" :formatter="DateTimeFormat">
                  <template #header>
                    <div>{{ $t('UI.计划') }}</div>
                    <div>{{ $t('UI.开始日期') }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="EndDateTime" style="width:80px" align="center" :formatter="DateTimeFormat">
                  <template #header>
                    <div>{{ $t('UI.计划') }}</div>
                    <div>{{ $t('UI.结束日期') }}</div>
                  </template>
                </el-table-column>
              </el-table>

            </div>
          </div>
        </div>
        <div class="transfer-btns">
          <div class="transfer-btn-icon el-icon-back" :checked="checkedRightIds.length>0" @click="toLeft"> </div>
          <div class="transfer-btn-icon el-icon-right" :checked="checkedLeftIds.length>0" @click="toRight"> </div>
        </div>
        <div class="transfer-right">
          <div v-loading="innerLoading2">
            <div style="display:flex;justify-content:right;margin-bottom:10px;height: 28px;">
              <div class="t-search-out1" style="max-width:200px">
                <!-- <el-input placeholder="订单号" style="margin-right:10px" v-model="dialogSearch2.MfgOrderNo" clearable></el-input> -->
              </div>
              <!-- <div class="t-search-out1" style="max-width:200px">
                <inventory-select v-model="dialogSearch2.ProductId" v-model:keyword="dialogSearch2.ProductCode"></inventory-select>
              </div>
              <div class="t-search-out1" style="max-width:250px">
                <el-date-picker v-model="dialogSearch2.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" :clearable="false">
                </el-date-picker>
              </div> -->
              <!-- <div class="t-refresh-out" @click="InitDataLeft">
                查询
              </div> -->
            </div>
            <!--@*引用内容*@-->
            <div class="border reference">
              <!--@*明细列表*@-->
              <el-table class="dialogInventoryTableSingle" :data="dataList2" :height="$store.state.maxTableHeight-100" row-key="MfgOrderId" :empty-text="$t('UI.没有数据')" :row-class-name="rowClassNameRight" @row-click="rowClickRight">
                <el-table-column :label="$t('UI.优先级')" align="center">
                  <template #default="{row}">
                    <el-input-number :controls="false" v-model="row.Priority" @click.stop></el-input-number>
                  </template>
                </el-table-column>
                <el-table-column prop="MfgOrderDate" :label="$t('UI.下单日期')" align="center">
                </el-table-column>
                <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')" align="center">
                </el-table-column>
                <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" align="center">
                </el-table-column>
                <el-table-column prop="ProductName" :label="$t('UI.产品名称')" align="center">
                </el-table-column>
                <el-table-column prop="ProductModelNo" :label="$t('UI.产品规格')" align="center" show-overflow-tooltip="">
                </el-table-column>
                <el-table-column prop="Qty" :label="$t('UI.订单数量')" align="center">
                </el-table-column>
                <el-table-column prop="StartDateTime" style="width:80px" align="center" :formatter="DateTimeFormat">
                  <template #header>
                    <div>{{ $t('UI.计划') }}</div>
                    <div>{{ $t('UI.开始日期') }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="EndDateTime" style="width:80px" align="center" :formatter="DateTimeFormat">
                  <template #header>
                    <div>{{ $t('UI.计划') }}</div>
                    <div>{{ $t('UI.结束日期') }}</div>
                  </template>
                </el-table-column>
              </el-table>

            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer" style="display:flex;justify-content:center;margin-top:10px">
          <el-button type="info" class="dialog-footer-sure" @click="saveForm2">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="innerVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      innerLoading1: false,
      innerLoading2: false,
      innerVisible: false,
      dialogSearch1: {
        ProductId: "",
        ProductCode: "",
        MfgOrderNo: "",
        DataRangeList: []
      },
      dialogSearch2: {
        ProductId: "",
        ProductCode: "",
        DataRangeList: []
      },
      dataList1: [],
      selectList1: [],
      dataList2: [],
      checkedLeftIds: [],
      checkedRightIds: [],
    }
  },

  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      default: 'UI.选择订单'
    },
    filters: {
      default: [],
    },
    checkedRightData: {
      type: Array
    }
  },

  watch: {
    visible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      this.innerVisible = val
      if (val) {
        this.dialogSearch1 = {
          ProductId: "",
          ProductCode: "",
          MfgOrderNo: "",
          DataRangeList: []
        }
        this.dataList1 = []
        this.selectList1 = []
        // this.dialogSearch2 = {
        //   InventoryCode: "",
        //   InventoryName: "",
        // }
        this.checkedLeftIds = []
        this.dataList2 = this.checkedRightData
        this.checkedRightIds = []

        this.InitDataLeft()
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
  },
  methods: {
    rowClassNameLeft({ row }) {
      if (this.checkedLeftIds.indexOf(row.MfgOrderId) > -1) {
        return 'check-row'

      }
    },
    rowClassNameRight({ row }) {
      if (this.checkedRightIds.indexOf(row.MfgOrderId) > -1) {
        return 'check-row'

      }
    },
    rowClickLeft(row) {
      let index = this.checkedLeftIds.indexOf(row.MfgOrderId)
      if (index == -1) {
        this.checkedLeftIds.push(row.MfgOrderId)
      } else {
        this.checkedLeftIds.splice(index, 1)
      }
      console.log(this.checkedLeftIds)
    },
    rowClickRight(row) {
      let index = this.checkedRightIds.indexOf(row.MfgOrderId)
      if (index == -1) {
        this.checkedRightIds.push(row.MfgOrderId)
      } else {
        this.checkedRightIds.splice(index, 1)
      }
    },
    toRight() {
      if (this.checkedLeftIds.length > 0) {
        let list0 = []
        let RightIds = this.dataList2.map(a => {
          return a.MfgOrderId
        })
        this.dataList1.forEach(item => {
          if (this.checkedLeftIds.indexOf(item.MfgOrderId) > -1 && RightIds.indexOf(item.MfgOrderId) == -1) {
            item.Priority = 0
            this.dataList2.push(item)
          } else {
            list0.push(item)
          }
        })

        this.checkedLeftIds = []
        this.dataList1 = list0
      }
    },
    toLeft() {
      if (this.checkedRightIds.length > 0) {
        let list0 = []
        let LeftIds = this.dataList1.map(a => {
          return a.MfgOrderId
        })
        this.dataList2.forEach(item => {
          if (this.checkedRightIds.indexOf(item.MfgOrderId) > -1 && LeftIds.indexOf(item.MfgOrderId) == -1) {
            this.dataList1.push(item)
          } else {
            list0.push(item)
          }
        })
        this.checkedRightIds = []
        this.dataList2 = list0

      }
    },
    searchLeft() {
      this.checkedLeftIds = []
      this.InitDataLeft()
    },
    searchRight() {
      this.checkedRightIds = []
      this.InitDataRight()
    },
    //获取未排产的订单
    InitDataLeft() {
      var doc = this;
      doc.innerLoading1 = true;
      var sortFilter = {
        sortConditions: [{ FieldName: "MfgOrderDate", Operator: "DESC" }],

      };
      var filters = []
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" })
      if (this.dialogSearch1.MfgOrderNo) {
        filters.push({ FieldName: "MfgOrderNo", FieldValues: [this.dialogSearch1.MfgOrderNo], Operator: "Contains" });
      }
      if (this.dialogSearch1.ProductId) {
        filters.push({ FieldName: "ProductId", FieldValues: [this.dialogSearch1.ProductId], Operator: "Equals" });
      } else if (this.dialogSearch1.ProductCode) {
        filters.push({ FieldName: "ProductCode", FieldValues: [this.dialogSearch1.ProductCode], Operator: "Contains" });
      }

      if (this.dialogSearch1.DataRangeList && this.dialogSearch1.DataRangeList.length > 0) {
        filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.dialogSearch1.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.dialogSearch1.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      sortFilter.filterConditions = filters;
      this.$http.post("/api/Aps/GetUnscheduledMfgOrder", JSON.stringify(sortFilter)).then(res => {
        doc.innerLoading1 = false;
        if (res.status == 200) {
          let result = res.data
          let arr = []
          result.forEach(item => {
            item.WorkOrderUnscheduledList = item.WorkOrderUnscheduledList.filter(a => {
              return a.UnscheduledQty > 0
            })
            if (item.WorkOrderUnscheduledList.length > 0) {
              arr.push(item)
            }

          })
          let selectList2 = this.dataList2.map(a => {
            return a.MfgOrderId
          })
          doc.dataList1 = arr.filter(a => {
            return selectList2.indexOf(a.MfgOrderId) == -1
          })
          // this.UnscheduledMfgOrderList=result
        } else {
          this.$message.error(this.resMessage(res));
        }
      })

    },
    InitDataRight() {

    },
    //保存
    saveForm2() {
      this.$emit("setData", this.dataList2)
      this.innerVisible = false
    },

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
  width: calc(((100% - 80px) / 2));
  min-width: 580px;
  overflow: auto;
  border: 1px solid #dedede;
  padding: 10px;
  box-sizing: border-box;
  border-radius: 4px;
}
.transfer-btns {
  position: relative;
  width: 60px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  height: 150px;
  margin: auto;
  justify-content: center;
  padding: 0 10px;
  box-sizing: border-box;
}
.transfer-btn-icon {
  cursor: pointer;
  width: 40px;
  height: 40px;
  border-radius: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #d7d5e6;
  color: #fff;
  font-size: 24px;
}
.transfer-btn-icon[checked="true"] {
  background: #8076a3;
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
</style>
