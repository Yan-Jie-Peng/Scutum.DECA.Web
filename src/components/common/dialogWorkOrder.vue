<template>
  <!-- 单选产品 -->
  <div>
    <el-dialog :title="$t(title)" v-model="innerVisible" width="1000px" v-dialogDrag top="2vh" :append-to-body="true">
      <el-form label-width="100px" v-loading="innerLoading">
        <!-- <div style="display:flex;justify-content:right;margin-bottom:10px">
          <el-input placeholder="模具编码" style="width:200px;margin-right:10px" v-model="dialogSearch.MoldCode" clearable></el-input>
          <el-input placeholder="模具名称" style="width:200px;margin-right:10px" v-model="dialogSearch.MoldName" clearable></el-input>
          <el-button @click="InitInventory">查询</el-button>
        </div> -->
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-table class="dialogInventoryTableSingle" :data="MoldDialogList" :height="$store.state.maxTableHeight -200" row-key="WorkOrderId" @selection-change="ManufacturingOrderChange" ref="refTableDialogInventory" :empty-text="$t('UI.没有数据')">
            <el-table-column type="selection" width="55" reserve-selection :selectable="selectableCallback"> </el-table-column>
            <el-table-column prop="OrderDate" :label="$t('UI.工单日期')" :formatter="DateTimeFormat">
            </el-table-column>
            <el-table-column prop="OrderNO" :label="$t('UI.工单号')">
            </el-table-column>
            <el-table-column prop="ProductCode" :label="$t('UI.产品编码')">
            </el-table-column>
            <el-table-column prop="ProductName" :label="$t('UI.产品名称')">
            </el-table-column>
          </el-table>
          <!-- <div class="pagination">
            <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="dialogSearch.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="dialogSearch.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
          </div> -->
        </div>
      </el-form>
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
      innerLoading: false,
      innerVisible: false,
      dialogSearch: {
        MoldCode: "",
        MoldName: "",
        PageIndex: 1,
        PageSize: 20
      },
      TotalCount: 0,
      MoldDialogList: [],
      MoldSelection: [],
    }
  },

  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      default: 'UI.选择工单'
    },
    filters: {
      default: [],
    },
    dialogWorkOrders: {
      default: [],
    },
    defaultWorkOrder: {}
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
          PageSize: 20
        }
        this.MoldDialogList = []

        this.TotalCount = 0
        this.$nextTick(function () {
          this.$refs.refTableDialogInventory.clearSelection()
          this.MoldSelection = []
          if (this.defaultWorkOrder) {
            this.$refs.refTableDialogInventory.toggleRowSelection(this.defaultWorkOrder, true)
            this.MoldSelection.push(this.defaultWorkOrder)
          }
        })
        this.InitInventory()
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
    selectableCallback(row, index) { //scope.row.useStatus == true 状态是【使用中】的时候不可选
      if (row.WorkOrderId == this.defaultWorkOrder.WorkOrderId) {
        return false;
      } else {
        return true;
      }
    },
    handleSizeChange(val) {
      this.dialogSearch.PageSize = val;
      this.dialogSearch.PageIndex = 1;
      this.InitInventory();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.dialogSearch.PageIndex = val;
      this.dialogSearch.PageIndex = val;
      this.InitInventory();
    },
    InitInventory() {
      console.log(this.dialogWorkOrders)
      if (this.dialogWorkOrders.length > 0) {
        this.MoldDialogList = this.dialogWorkOrders
        return
      }
      var doc = this;
      doc.innerLoading = true;
      var url = "/api/OrderMgmt/GetList";
      var sortFilter = {
        pageCondition: {
          PageIndex: this.dialogSearch.PageIndex,
          PageSize: this.dialogSearch.PageSize
        }
      };
      var filters = JSON.parse(JSON.stringify(this.filters));

      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.innerLoading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount;
          doc.MoldDialogList = result.Collection;
        }
      });
    },
    ManufacturingOrderChange(val) {
      this.MoldSelection = val
      // if (val.length > 1) {
      //   //单选
      //   this.MoldSelection = [val[val.length - 1]];
      //   this.$refs.refTableDialogInventory.clearSelection();
      //   this.$refs.refTableDialogInventory.toggleRowSelection(val.pop());
      // } else if (val.length == 1) {
      //   this.MoldSelection = [val[0]];
      // } else if (val.length == 0) {
      //   this.MoldSelection = [];
      // }
    },
    //保存
    saveForm2() {
      this.$emit("setWorkOrder", this.MoldSelection)
      this.innerVisible = false
    },

  },
}
</script>

<style scoped>
>>> .dialogInventoryTableSingle thead .el-checkbox {
  display: none;
}
</style>
