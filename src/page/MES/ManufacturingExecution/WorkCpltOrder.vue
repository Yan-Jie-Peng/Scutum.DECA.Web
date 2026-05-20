<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="完工报产" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckList" class="chart-check" style="display:inline-flex;flex-wrap:wrap;align-items:center;margin-left:12px;gap:4px" @change="handleCheckedChange">
              <el-checkbox label="100" class="checkItem-status checkItem-status-orange">未审核</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-purple">已审核</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1" style="width:130px">
            <el-input v-model="searchData.WorkOrderNO" placeholder="工单号" clearable />
          </div>
          <div class="t-search-out1" style="width:120px">
            <inventory-select v-model="searchData.ProductId" :filters="filters"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:320px;" v-model="searchData.DataRangeList" type="datetimerange" value-format="YYYY-MM-DD HH:mm" format="YYYY-MM-DD HH:mm" :range-separator="$t('UI.Ctl_ProductionCompetionOrder_To_Title')" :start-placeholder="$t('UI.Ctl_ProductionCompetionOrder_StartDate_Title')" :end-placeholder="$t('UI.Ctl_ProductionCompetionOrder_EndDate_Title')" :clearable="true" />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" :row-style="rowStyle">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="90">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="WorkCpltOrderDate" label="报工时间" :formatter="DateTimeFormatHM" width="150">
          </el-table-column>
          <el-table-column prop="WorkCenterName" label="生产中心" width="160">
          </el-table-column>
          <el-table-column prop="WorkOrderNo" label="工单号" width="160">
          </el-table-column>
          <el-table-column prop="ProductCode" label="产品编码" min-width="180px">
          </el-table-column>
          <el-table-column prop="ProductName" label="产品名称" min-width="180px">
          </el-table-column>
          <el-table-column prop="ProductModelNo" label="产品规格" min-width="180px">
          </el-table-column>
          <el-table-column prop="OpUserName" label="操作人" width="120">
          </el-table-column>
          <el-table-column prop="OpDateTime" label="操作时间" :formatter="DateTimeFormatHM" width="150">
          </el-table-column>
          <el-table-column prop="WorkCpltOrderStatus" width="80" label="状态">
            <template #default="{row}">
              <div v-show="row.WorkCpltOrderStatus=='100'" class="tag-status tag-status-orange">未审核</div>
              <div v-show="row.WorkCpltOrderStatus=='200'" class="tag-status tag-status-purple">已审核</div>
            </template>
          </el-table-column>
          <el-table-column prop="Qty" label="合格数量" width="90">
          </el-table-column>
          <el-table-column prop="BadQty" label="不合格数量" width="100">
          </el-table-column>

          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="80" fixed="right" align="center">
            <template #default="{ row, $index }">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.Ctl_Edit_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.Func_Check_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.Func_UnCheck_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.Ctl_Delete_Title')}}</el-button>

                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="工单号:" prop="WorkOrderNo">
              <WorkOrderSelect :width="1100" @change="SelectWorkOrder" v-model="formData.WorkOrderId" :name='formData.WorkOrderNo' :disabled="!canEdit" :filters="filtersWorkOrder"></WorkOrderSelect>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报工时间:" prop="WorkCpltOrderDate">
              <el-date-picker v-model="formData.WorkCpltOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="生产中心:" prop="WorkCenterName">
              <el-input v-model="formData.WorkCenterName" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品编码:" prop="ProductCode">
              <el-input v-model="formData.ProductCode" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品名称:" prop="ProductName">
              <el-input v-model="formData.ProductName" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品规格:" prop="ProductModelNo">
              <el-input v-model="formData.ProductModelNo" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合格数:" prop="Qty">
              <el-input-number v-model="formData.Qty" :min="0" :disabled="!canEdit">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="不合格数:" prop="BadQty">
              <el-input-number v-model="formData.BadQty" :min="0" :disabled="!canEdit">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" :disabled="!canEdit" :autosize="{ minRows: 2 }" v-model="formData.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import moment from 'moment'
let dataStart = moment().add(-2, "days").format("YYYY-MM-DD 00:00");
let dataEnd = moment().format("YYYY-MM-DD 23:59");
export default {
  name: "WorkCpltOrder",
  data() {
    return {
      suffix: 'WOM.WorkCpltOrder.',
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      CheckList: ['100', '200'],
      activeNameType: "first",
      exportExcelLoading: false,
      canEdit: false, //是否可编辑
      dialogMOVisible: false,
      loading: false,

      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 20,
        WorkOrderNO: "",
        ProductId: "",
        WorkOrderId: "",
        DataRangeList: [dataStart, dataEnd],
      },
      tableData: [],
      ruleForm: {
        WorkOrderNo: [
          { required: true, message: "请选择工单", trigger: "change" }
        ],
        OpDateTime: [
          { required: true, message: "请填写报工时间", trigger: "change" }
        ],
        Qty: [
          { required: true, message: "请填写合格数", trigger: "change" }
        ],
        BadQty: [
          { required: true, message: "请填写不合格数", trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      filtersWorkOrder: [{
        FieldName: "WorkOrderStatus", FieldValues: [210], Operator: "Equals"
      }]
    };
  },

  created() {
    this.$bus.$on("refreshWorkCpltOrder", this.getData)
  },
  components: {},
  async mounted() {
    this.getData();
  },
  beforeUnmount() {
    this.$bus.$off("refreshWorkCpltOrder", this.getData)
  },
  methods: {
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Add_Title');
      this.$forceUpdate();
      this.DetailItems = [];
      // this.DetailItemsScrap = []
      this.formData = {
        WorkOrderId: '',
        WorkOrderNO: "",
        Memo: '',
        // WorkCpltOrderDate: this.$moment().format("YYYY-MM-DD HH:mm:ss")
        WorkCpltOrderDate: this.$moment().format("YYYY-MM-DD")
      };
      this.$nextTick(function () {
        this.$refs.formData.resetFields();
        this.$refs.multipleTable.clearSelection();

      });
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.$nextTick(function () {
        this.$http
          .get('/api/OrderMgmt/GetWorkCpltOrderById', { id: row.WorkCpltOrderId })
          .then(res => {
            if (res.status == 200) {
              this.formData = JSON.parse(res.data)
              console.log(JSON.parse(res.data))
            } else {
              this.$message.error(this.resMessage(res));
            }
          });
      });
    },
    EditVisiable(row) {
      if (row.WorkCpltOrderStatus == "100") return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.WorkCpltOrderStatus == "100") return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.WorkCpltOrderStatus == "100") return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.WorkCpltOrderStatus == "200") return true;
      else return false;
    },
    handleCheckedChange(value) {
      this.$nextTick(function () {
        this.getData();
      })
    },

    SelectWorkOrder(val) {
      this.formData.ProductId = val.ProductId
      this.formData.ProductName = val.ProductName
      this.formData.ProductCode = val.ProductCode
      this.formData.ProductModelNo = val.ProductModelNo
      this.formData.WorkOrderNo = val.WorkOrderNo
      this.formData.WorkOrderId = val.WorkOrderId
      this.formData.WorkCenterId = val.WorkCenterId
      this.formData.WorkCenterName = val.WorkCenterName
    },
    ReferenceSubmit() {
      var doc = this;
      if (doc.WorkOrderSelection.length > 1) {
        this.$message.warning(this.$t("UI.Msg_onlyOne"));
        return;
      }
      if (doc.WorkOrderSelection.length == 1) {
        doc.formData.WorkOrderNO =
          doc.WorkOrderSelection[0].OrderNO;
        doc.formData.WorkOrderId = doc.WorkOrderSelection[0].WorkOrderId;
        doc.formData.ProductId = doc.WorkOrderSelection[0].ProductId;
        doc.formData.ProductCode = doc.WorkOrderSelection[0].ProductCode;
        doc.formData.ProductName = doc.WorkOrderSelection[0].ProductName;
        doc.formData.RemianQuantity = doc.WorkOrderSelection[0].RemianQuantity;
        doc.formData.CompletionQuantity = doc.WorkOrderSelection[0].CompletionQuantity;

        doc.dialogMOVisible = false;
      } else {
        doc.formData.ManufacturingOrderNO = "";
        doc.formData.WorkOrderId = "";
        doc.dialogMOVisible = false;
        doc.formData.WoOutputDetail = []
        // doc.ProductList = []
      }
    },

    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          this.formData.OpUserId = this.$store.state.UserId
          this.formData.OpDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")

          let url1 = this.formData.WorkCpltOrderId
            ? "/api/OrderMgmt/UpdateWorkCpltOrder"
            : "/api/OrderMgmt/CreateWorkCpltOrder";
          this.edit_loading = true
          // if (this.formData.QualifiedQty > (this.formData.RemianQuantity)) {
          //   this.$confirm("报产数量已超过工单数量，是否仍继续提交？", this.$t("UI.Msg_System_Notes"), {
          //     confirmButtonText: this.$t("UI.Func_Continue_Title"),
          //     cancelButtonText: this.$t("UI.Func_Cancel_Title"),
          //     type: 'warning'
          //   }).then(() => {
          //     this.saveData(url1, doc.formData)
          //   }).catch(() => {
          //     this.edit_loading = false
          //   });
          // } else {
          //   this.saveData(url1, doc.formData)
          // }
          this.saveData(url1, doc.formData)


        }
      });
    },
    // 保存的方法
    saveData(url, model) {
      let doc = this
      let obj = JSON.parse(JSON.stringify(model))
      this.$http.post(url, obj).then(res => {
        if (res.status == 200) {
          this.edit_loading = false
          doc.$message.success(doc.$t("UI.Msg_System_Success"));
          doc.editVisible = false;
          if (!doc.formData.WorkCpltOrderId) {
            doc.searchData.PageIndex = 1;
          }
          this.getData()


        } else {
          doc.edit_loading = false
          doc.$message.error(doc.resMessage(res));
        }
      }).catch(() => {
        doc.edit_loading = false
      });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/OrderMgmt/DeleteWorkCpltOrderById";
        doc.$http
          .get(url, { id: row.WorkCpltOrderId })
          .then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    uncheck: function (index, row) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        var url = "/api/OrderMgmt/UnCheck";
        doc.$http
          .get(url, {
            id: row.WorkCpltOrderId,
            operatorId: doc.$store.state.UserId
          })
          .then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_UnCheckSucess"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    check: function (index, row) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/OrderMgmt/CheckWorkCpltOrder";
        doc.$http
          .get(url, {
            id: row.WorkCpltOrderId,
            operatorId: doc.$store.state.UserId
          })
          .then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_UnCheckSucess"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },

    show(index, row) {
      var doc = this;
      doc.dialogName = doc.$t('UI.Func_ViewDetails_Title');
      doc.canEdit = false
      doc.activeName = "first"
      doc.editVisible = true
      var url = "/api/OrderMgmt/GetWorkCpltOrderById?id=" + row.WorkCpltOrderId;
      doc.$http.get(url).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.formData = result
        }
      })
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.WorkOrderNO = "";
      this.searchData.ProductId = "";
      this.searchData.WorkOrderId = "";
      this.searchData.DataRangeList = [];
      this.checkList = [];
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.WorkOrderNO = "";
      this.searchData.ProductId = "";
      this.searchData.WorkOrderId = "";
      this.searchData.DataRangeList = [dataStart, dataEnd];
      this.checkList = ['100', '200'];
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkCpltOrderDate", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.QuickKeyword &&
        this.searchData.QuickKeyword !== ""
      ) {
      } else {
        if (this.searchData.WorkOrderId && this.searchData.WorkOrderId != "") {
          filters.push({ FieldName: "WorkOrderId", FieldValues: [this.searchData.WorkOrderId], Operator: "Equals" });
        }
        if (this.searchData.ProductId && this.searchData.ProductId != "") {
          filters.push({ FieldName: "ProductId", FieldValues: [this.searchData.ProductId], Operator: "Equals" });
        }
        // if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        //   filters.push({ FieldName: 'WorkCpltOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD HH:mm")], Operator: 'IsGreaterThanOrEqaulTo' })
        //   filters.push({ FieldName: 'WorkCpltOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD HH:mm")], Operator: 'IsLessThan' })
        // }

        if (this.CheckList.length > 0) {
          filters.push({ FieldName: 'WorkCpltOrderStatus', FieldValues: this.CheckList, Operator: 'Or' })
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/OrderMgmt/GetWorkCpltOrderList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection;
              console.log(result)
              this.TotalCount = JSON.parse(res.data).TotalCount;
              this.tableData = result;

            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
            this.loading = false;
          });
      }
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
  }
};
</script>
<style scoped>
</style>
