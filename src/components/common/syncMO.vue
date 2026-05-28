<template>
  <!-- 同步订单 -->
  <div>
    <el-dialog :title="$t(title)" class="dialog-large" v-model="innerVisible" width="1000px" v-dialogDrag top="2vh" :append-to-body="true">
      <el-form label-width="100px" v-loading="innerLoading">
        <div style="display:flex;justify-content:right;margin-bottom:10px">
          <div style="width:260px;margin-right:10px">
            <el-date-picker v-model="dialogSearch.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false">
            </el-date-picker>
          </div>

          <el-button @click="refreshData">{{ $t('UI.查询') }}</el-button>
        </div>
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-table class="dialogInventoryTableSingle" :data="DataList" :height="$store.state.maxTableHeight -200" row-key="MfgOrderId" @selection-change="ManufacturingOrderChange" ref="refTableDialogMO" :empty-text="$t('UI.没有数据')">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column prop="ProdOrderNo" width="160" :label="$t('UI.销售订单号')">
            </el-table-column>
            <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo" width="165"> </el-table-column>
            <el-table-column :label="$t('UI.订单类型')" prop="MfgOrderTypeName" width="135">
            </el-table-column>
            <el-table-column :label="$t('UI.订单日期')" prop="MfgOrderDate" :formatter="DateTimeFormat" width="100"> </el-table-column>
            <el-table-column :label="$t('UI.区域')" prop="AreaName" width="120px"> </el-table-column>
            <el-table-column :label="$t('UI.产品编码')" prop="ProductCode"> </el-table-column>
            <el-table-column :label="$t('UI.产品名称')" prop="ProductName"> </el-table-column>
            <el-table-column :label="$t('UI.规格型号')" prop="ProductModelNo" show-overflow-tooltip=""> </el-table-column>
            <el-table-column :label="$t('UI.数量')" prop="Qty" width="80"> </el-table-column>
            <el-table-column :label="$t('UI.计划开始时间')" prop="StartDateTime" :formatter="DateTimeFormat" width="120"> </el-table-column>
            <el-table-column :label="$t('UI.计划结束时间')" prop="EndDateTime" :formatter="DateTimeFormat" width="120"> </el-table-column>
          </el-table>
          <div class="pagination">
            <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="dialogSearch.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="dialogSearch.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
          </div>
        </div>
      </el-form>
      <template #footer>
        <span class="dialog-footer" style="display:flex;justify-content:center;margin-top:10px">
          <el-button type="info" class="dialog-footer-sure" @click="saveForm2" :loading="loadingSync">{{ $t('UI.确 定') }}</el-button>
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
      dataStart: this.$moment().add(-1, "months").format("YYYY-MM-DD"),
      dataEnd: this.$moment().add(0, "days").format("YYYY-MM-DD"),
      innerLoading: false,
      innerVisible: false,
      loadingSync: false,
      dialogSearch: {
        MoldCode: "",
        MoldName: "",
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: []
      },
      TotalCount: 0,
      DataList: [],
      MOSelection: [],
    }
  },

  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      default: 'UI.同步订单'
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
      this.innerVisible = val
      if (val) {
        this.dialogSearch = {
          MoldCode: "",
          MoldName: "",
          PageIndex: 1,
          PageSize: 20,
          DataRangeList: [this.dataStart, this.dataEnd]
        }
        this.DataList = []
        this.MOSelection = []
        this.TotalCount = 0
        this.$nextTick(function () {
          this.$refs.refTableDialogMO.clearSelection()
        })
        // this.InitData()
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

    handleSizeChange(val) {
      this.dialogSearch.PageSize = val;
      this.dialogSearch.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.dialogSearch.PageIndex = val;
      this.InitData();
    },
    refreshData() {
      this.dialogSearch.PageIndex = 1;
      this.$refs.refTableDialogMO.clearSelection()
      this.InitData();
    },
    InitData() {
      var doc = this;
      doc.innerLoading = true;
      let start = this.$moment(this.dialogSearch.DataRangeList[0]).format("YYYY-MM-DD")
      let end = this.$moment(this.dialogSearch.DataRangeList[1]).format("YYYY-MM-DD")
      var url = "/api/kingdee/GetkingdeeMoList?beginDateTime=" + start + "&endDateTime=" + end
      let pageCondition = {
        PageIndex: this.dialogSearch.PageIndex,
        PageSize: this.dialogSearch.PageSize
      }

      this.$http.post(url, JSON.stringify(pageCondition)).then(res => {
        doc.innerLoading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount;
          doc.DataList = result.Collection;
        }
      }).catch(e => {
        doc.innerLoading = false;
        this.$message.error(this.$t('UI.请求失败'))
      })
      // var sortFilter = {
      //   pageCondition: {
      //     PageIndex: this.dialogSearch.PageIndex,
      //     PageSize: this.dialogSearch.PageSize
      //   }
      // };
      // let URL;
      // URL = "/api/OrderMgmt/GetMfgOrderList"
      // this.$http
      //   .post(URL, JSON.stringify(sortFilter))
      //   .then(res => {
      //     doc.innerLoading = false;
      //     if (res.status == 200) {
      //       let result = JSON.parse(res.data)
      //       this.TotalCount = result.TotalCount
      //       this.DataList = result.Collection
      //     } else {
      //       let str = this.resMessage(res)
      //       this.$message.error(str)
      //     }
      //   })
      //   .catch(e => {
      //     this.loading = false
      //   })
    },
    ManufacturingOrderChange(val) {
      this.MOSelection = val
    },
    //保存
    saveForm2() {
      this.$emit("setData", this.MOSelection)
      // this.innerVisible = false
    },

  },
}
</script>

<style scoped>
/* >>> .dialogInventoryTableSingle thead .el-checkbox {
  display: none;
} */
</style>
