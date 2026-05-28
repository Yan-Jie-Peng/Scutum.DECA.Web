<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.物料需求')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.MfgOrderNo" :placeholder="$t('UI.订单号')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')">
          </el-table-column>
          <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" draggable :append-to-body="true" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.制造订单')" prop="MfgOrderNo">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.MfgOrderNo" readonly>
                <template #append>
                  <el-button @click="showMfgOrder" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.生产中心')" prop="WorkCenterId">
              <el-select v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName">
        <el-tab-pane :label="$t('UI.物料需求')" name="first">
          <el-table :data="formData.MaterialReqDetail" :max-height="$store.state.maxTableHeight-400" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header" :loading="loadingTab1">
            <el-table-column prop="WorkOrderNo" :label="$t('UI.工单号')">
            </el-table-column>
            <el-table-column prop="MaterialId" :label="$t('UI.物料')">
              <template #header>
                <div style="text-align:center">
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span>{{ $t('UI.物料') }}</span>
                </div>
              </template>
              <template #default="scope">
                <inventory-select v-model="scope.row.MaterialId" :name="scope.row.MaterialName" :filters="InventoryFilters" :placeholder="$t('UI.请选择')"></inventory-select>
              </template>
            </el-table-column>
            <el-table-column prop="BatchNo" :label="$t('UI.批次号')">
              <template #header>
                <div style="text-align:center">
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span>{{ $t('UI.批次号') }}</span>
                </div>
              </template>
              <template #default="scope">
                <el-input v-model="scope.row.BatchNo"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="Qty" :label="$t('UI.数量')">
              <template #header>
                <div style="text-align:center">
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span>{{ $t('UI.数量') }}</span>
                </div>
              </template>
              <template #default="scope">
                <el-input-number :min="0" :controls="false" v-model="scope.row.Qty">
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="Memo" :label="$t('UI.备注')">
              <template #default="scope">
                <el-input v-model="scope.row.Memo"></el-input>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 引入制造订单 -->
    <el-dialog v-model="dialogMOVisible" :close-on-click-modal="false" class="dialog-large" draggable :append-to-body="true" :title="$t('UI.制造订单')" top="5vh">
      <el-form :model="form" label-width="100px" v-loading="moLoading">
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-table :data="MfgOrderList" :height="$store.state.maxTableHeight -100" row-key="MfgOrderNo" @selection-change="MfgOrderChange" ref="refTable" :empty-text="$t('UI.没有数据')" class="moTable">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column :label="$t('UI.计划单号')" prop="ProdOrderNo"> </el-table-column>
            <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo"> </el-table-column>
            <el-table-column prop="MfgOrderStatus" :label="$t('UI.订单状态')">
              <template v-slot="scope">
                <el-tag :type="
                   scope.row.MfgOrderStatus == '100'
                      ? 'success'
                      : scope.row.MfgOrderStatus == '200'
                      ? 'warning'
                      : scope.row.MfgOrderStatus == '300'
                      ? 'danger'
                      : 'info'
                  " disable-transitions>{{
                    $t(
                      scope.row.MfgOrderStatus == "100"
                        ? "UI.新建"
                        : scope.row.MfgOrderStatus == "200"
                        ? "UI.执行"
                        : scope.row.MfgOrderStatus == "300"
                        ? "UI.完成"
                        : "UI.关闭"
                    )
                  }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.单据日期')" prop="MfgOrderDate" :formatter="DateTimeFormat"> </el-table-column>
            <el-table-column :label="$t('UI.生产中心')" prop="WorkCenterName"> </el-table-column>
            <el-table-column :label="$t('UI.产品编码')" prop="ProductCode"> </el-table-column>
            <el-table-column :label="$t('UI.产品名称')" prop="ProductName"> </el-table-column>
            <el-table-column :label="$t('UI.工艺')" prop="ProcessName"> </el-table-column>
            <el-table-column :label="$t('UI.配方')" prop="RecipeProcedureVersion"> </el-table-column>
            <el-table-column :label="$t('UI.数量')" prop="Qty"> </el-table-column>
            <el-table-column :label="$t('UI.上级订单')" prop="ParentOrderNo"> </el-table-column>
            <el-table-column :label="$t('UI.开始时间')" prop="StartDateTime" :formatter="DateTimeFormat"> </el-table-column>
            <el-table-column :label="$t('UI.结束时间')" prop="EndDateTime" :formatter="DateTimeFormat"> </el-table-column>
          </el-table>
        </div>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="ReferenceSubmit" class="dialog-footer-sure">{{ $t("UI.引用") }}</el-button>
          <el-button @click="dialogMOVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 选择产品 -->
    <dialogInventory v-model:visible="visibleInventory" @setInventory="
    setInventory" :filters="filters"></dialogInventory>

  </div>
</template>

<script>
export default {
  name: 'MaterialReq',
  data() {
    return {
      loadingTab1: false,
      InventoryFilters: [],//{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }
      indexMaterial: "",
      visibleInventory: false,
      suffix: 'MTC.MaterialReq.',
      activeName: "first",
      loadingInventory: true,
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.物料需求'),
      importVisible: false, //数据导入
      searchData: {
        QuickKeyword: "",
        MfgOrderNo: "",
        PageIndex: 1,
        PageSize: 20,
      },
      DetailItems: [],
      tableData: [],
      ruleForm: {
        MfgOrderNo: [
          { required: true, message: this.$t('UI.请选择制造订单'), trigger: "change" }
        ],
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      ProductList: [],
      WorkCenterList: [],
      dialogMOVisible: false,
      moLoading: false,
      MfgOrderSelection: [],
      MfgOrderList: [],
      InventoryList: []
    }
  },
  created() { },
  computed: {},
  watch: {
  },
  async mounted() {
    this.getData()
    // this.InitInventoryList()
    //   .then(res => {
    //     this.loadingInventory = false;
    //   })
    //   .catch(() => {
    //     this.loadingInventory = false;
    //   }); //产品
    this.getWorkCenterList(); //生产中心
  },
  methods: {
    showMfgOrder: function () {
      this.dialogMOVisible = true;
      this.moLoading = true;
      this.MfgOrderSelection = []
      this.$nextTick(function () {
        this.$refs.refTable.clearSelection()
      })
      this.InitMfgOrder();
    },

    InitMfgOrder: function () {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/OrderMgmt/GetMfgOrderList";
        var sortFilter = {
          sortConditions: [{ FieldName: "StartDateTime", Operator: "DESC" }],
        };
        var filters = [];
        filters.push({
          FieldName: "MfgOrderStatus",
          FieldValues: ["200"],
          Operator: "Equals"
        });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          doc.moLoading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.MfgOrderList = result;
            resolve()
          }
        });
      })
    },

    MfgOrderChange(val) {
      if (val.length > 1) {
        //单选
        this.MfgOrderSelection = [val[val.length - 1]];
        this.$refs.refTable.clearSelection();
        this.$refs.refTable.toggleRowSelection(val.pop());
      } else if (val.length == 1) {
        this.MfgOrderSelection = [val[0]];
      } else if (val.length == 0) {
        this.MfgOrderSelection = [];
      }
    },
    ReferenceSubmit() {
      var doc = this;
      if (doc.MfgOrderSelection.length > 1) {
        this.$message.warning(this.$t("UI.只能选择一条记录"));
        return;
      }
      if (doc.MfgOrderSelection.length == 0) {
        this.$message.warning(this.$t('UI.请选择制造订单'));
        return;
      }
      if (doc.MfgOrderSelection.length == 1) {
        doc.formData.MfgOrderId = doc.MfgOrderSelection[0].MfgOrderId ? doc.MfgOrderSelection[0].MfgOrderId : null
        doc.formData.MfgOrderNo = doc.MfgOrderSelection[0].MfgOrderNo
        var url = "/api/OrderMgmt/GetWorkOrderList";
        var sortFilter = {};
        var filters = [];
        if (this.formData.MfgOrderId) {
          filters.push({
            FieldName: "MfgOrderId",
            FieldValues: [this.formData.MfgOrderId],
            Operator: "Equals"
          });
        }
        sortFilter.filterConditions = filters
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.formData.MaterialReqDetail = JSON.parse(res.data).Collection;
          }
        });
        doc.dialogMOVisible = false;
      }
    },
    //生产中心
    getWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
        }
      });
    },
    setInventory(val) {
      if (val && val.length > 0) {
        this.formData.MaterialReqDetail[this.indexMaterial].MaterialId = val[0].InventoryId
        this.formData.MaterialReqDetail[this.indexMaterial].MaterialCode = val[0].InventoryCode
        this.formData.MaterialReqDetail[this.indexMaterial].MaterialName = val[0].InventoryName
      }
    },
    showMaterial(index) {
      this.visibleInventory = true
      this.indexMaterial = index
    },
    //产品
    InitInventoryList: function () {
      this.loadingInventory = true;
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/MasterData/GetInventoryList";
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          this.loadingInventory = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            doc.InventoryList = result
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //修改列表的查询时间
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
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
      this.searchData.MfgOrderNo = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.MfgOrderNo = "";
      this.refreshSearch();
    },
    //查询所有状态下的列表数据
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "MaterialReqId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.MfgOrderNo &&
          this.searchData.MfgOrderNo != ""
        ) {
          filters.push({
            FieldName: "MfgOrderNo",
            FieldValues: [this.searchData.MfgOrderNo],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/MaterialControl/GetMaterialReqList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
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

    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MaterialControl/DeleteMaterialReqById";
        doc.$http.get(url, { id: row.MaterialReqId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first"
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
        };
        this.$refs.form.resetFields();
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeName = "first"
      this.edit_loading = false
      this.editVisible = true;
      var doc = this;
      var url = "/api/MaterialControl/GetMaterialReqById";
      doc.$http.get(url, { id: row.MaterialReqId }).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          doc.formData = result;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    // 保存编辑
    saveEdit(type) {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          for (let i = 0; i < this.formData.MaterialReqDetail.length; i++) {
            if (!this.formData.MaterialReqDetail[i].MaterialId) {
              this.$message.warning(this.$t('UI.物料需求明细第') + (i + 1) + this.$t('UI.行，物料不能为空'))
              return
            }
            if (!this.formData.MaterialReqDetail[i].BatchNo) {
              this.$message.warning(this.$t('UI.物料需求明细第') + (i + 1) + this.$t('UI.行，批次号不能为空'))
              return
            }
            if (!this.formData.MaterialReqDetail[i].Qty) {
              this.$message.warning(this.$t('UI.物料需求明细第') + (i + 1) + this.$t('UI.行，数量不能为空'))
              return
            }
          }
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          let url = !doc.formData.MaterialReqId ? "/api/MaterialControl/CreateMaterialReq" : "/api/MaterialControl/UpdateMaterialReq"
          doc.$http.post(url, JSON.stringify(this.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              this.getData();
              doc.editVisible = false;
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
  },
}
</script>

<style scoped>
</style>
