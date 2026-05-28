<template>
  <div style="height:100%">
    <div class="table-main" :style="{height:$store.state.maxTableHeight   +'px'}">
      <el-table :height="$store.state.maxTableHeight " :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" @selection-change="handleSelectionChange" :row-key="getRowKey">

        <el-table-column prop="MoldCode" :label="$t('UI.模具编码')">
        </el-table-column>
        <el-table-column prop="MoldName" :label="$t('UI.模具名称')" min-width="200">
        </el-table-column>
        <el-table-column prop="EquipmentName" :label="$t('UI.设备')">
        </el-table-column>
        <el-table-column prop="ProductName" :label="$t('UI.产品')" min-width="200">
        </el-table-column>
        <el-table-column prop="OrderNO" :label="$t('UI.工单号')">
        </el-table-column>
        <el-table-column prop="StartDateTime" :label="$t('UI.开始时间')" :formatter="DateTimeFormatHMS">
        </el-table-column>
        <el-table-column prop="EndDateTime" :label="$t('UI.结束时间')" :formatter="DateTimeFormatHMS">
        </el-table-column>

      </el-table>

    </div>
    <!-- <div class="pagination">
      <el-pagination @size-change=" handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount">
      </el-pagination>
    </div> -->
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      suffix: 'Manufacturing:WorkOrder:',
      ParameterSN: "",
      ParameterProcessSegmentId: "",
      EquipmentIDParameter: "",
      ProcessFlowParameterVisible: false,
      reasonMemo: "",
      MORequirements: "",
      dialogMORequirementVisible: false,
      BindEquipList: [],
      equipmentformData: {},
      EquipmentId: "",
      WorkOrderId: "",
      dialogBindEquipVisible: false,
      reason_tz: [{ value: this.$t('UI.插单') }, { value: this.$t('UI.临时停止生产') }, { value: this.$t('UI.交货期延长') }],
      EquipmentHaltDictionaryListChild: [],
      EquipmentHaltDictionaryList: [],
      reasontzMemo: "",
      dialogReasontzVisible: false,
      reasontz: "",
      dialogReasonVisible: false,
      reasonValue: "",
      reasonParent: "",
      reasonTitle: "",
      dialogReasonFinishVisible: false,
      reasonFinish: "",
      currentRow: "",
      multipleSelection: [],
      importVisible: false,

      InventoryId: "",
      SearchInvList: [],
      SearchParamsList: [],
      loading: true,
      searchData: {
        PageIndex: 1,
        PageSize: 50,
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InventoryClassList: [],
      dataList: [],
      classItems: [],
      ruleFormeEuipment: {
        EquipmentId: [{ required: true, message: this.$t('UI.请选择变更设备'), trigger: 'change' }]
      }
    }
  },
  props: ["searchData0", "inputSearch0", "type", "WorkShiftList"],
  created() { },
  computed: {},
  mounted() {
  },
  watch: {
  },
  components: {},
  methods: {

    getMold(row) {
      if (row.WorkOrderMold && row.WorkOrderMold.length > 0) {
        return row.WorkOrderMold[0].MoldCode
      }
    },
    getDetailData(row, label) {
      if (row.WorkOrderDetail && row.WorkOrderDetail[0]) {
        return row.WorkOrderDetail[0][label]
      }
    },
    getRowKey(row) {
      return row.WorkOrderId
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.InitData()
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.InitData()
    },


    getData() {
      // this.searchData = JSON.parse(JSON.stringify(this.searchData0))
      this.InitData()
    },
    InitData: function () {

      let starttime = this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")
      let endtime = this.$moment(this.searchData.DataRangeList[1]).format("YYYY-MM-DD")
      if (this.WorkShiftList.length > 0) {
        let workShift1 = this.WorkShiftList[0]
        let workShift2 = this.WorkShiftList[this.WorkShiftList.length - 1]
        starttime = starttime + " " + workShift1.StartTime
        if (workShift2.IsCrossDay == 1) {
          endtime = this.$moment(endtime).add(1, "days").format("YYYY-MM-DD") + " " + workShift2.EndTime
        } else {
          endtime = endtime + " " + workShift2.EndTime
        }
      }
      let url = "/api/Mold/getProductionPlan?startDateTime=" + starttime + "&endDateTime=" + endtime
      this.loading = true
      this.$http
        .post(url)
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            let arr = []
            result.forEach(item => {
              if (item.WorkOrderMold && item.WorkOrderMold.length > 0) {
                arr.push({
                  MoldId: item.WorkOrderMold[0].MoldId,
                  MoldCode: item.WorkOrderMold[0].MoldCode,
                  MoldName: item.WorkOrderMold[0].MoldName,
                  EndDateTime: item.EndDateTime,
                  StartDateTime: item.StartDateTime,
                  OrderNO: item.OrderNO,
                  OrderDate: item.OrderDate,
                  EquipmentName: item.WorkOrderEquipment[0].EquipmentName,
                  EquipmentCode: item.WorkOrderEquipment[0].EquipmentCode,
                  ProductName: item.WorkOrderDetail[0].ProductName,
                })
              }
            })
            if (this.searchData.MoldId) {
              this.dataList = arr.filter(a => {
                return a.MoldId == this.searchData.MoldId
              })
            } else {
              this.dataList = arr

            }
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
        .catch(e => {
          this.loading = false
        })
    },

  },
}
</script>
<style scoped>
.description {
  padding: 10px 0;
}
>>> .el-descriptions--small td {
  width: 25%;
  border-bottom: none;
}
>>> .el-table__header-wrapper .el-checkbox {
  display: block !important;
}
</style>

