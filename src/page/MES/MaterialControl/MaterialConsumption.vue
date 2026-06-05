<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.耗料记录')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')">
          </el-table-column>
          <el-table-column prop="InventoryCode" :label="$t('UI.物料编码')">
          </el-table-column>
          <el-table-column prop="InventoryName" :label="$t('UI.物料名称')">
          </el-table-column>
          <el-table-column prop="ConsumedQty" :label="$t('UI.数量')">
          </el-table-column>
          <el-table-column prop="ConsumptionMode" :label="$t('UI.耗料方式')">
            <template #default="{row}">{{getConsumptionModeText(row.ConsumptionMode)}}</template>
          </el-table-column>
          <el-table-column prop="ConsumedByUserName" :label="$t('UI.操作人')">
          </el-table-column>
          <el-table-column prop="ConsumedAt" :label="$t('UI.操作时间')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.备注')">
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
          <el-col :span="24">
            <el-form-item :label="$t('UI.制造订单')" prop="MfgOrderNo">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.MfgOrderNo" readonly>
                <template #append>
                  <el-button @click="showMfgOrder" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料') + ':'" prop="InventoryId">
              <inventory-select v-model="formData.InventoryId" :name="formData.InventoryName" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.数量') + ':'" prop="ConsumedQty">
              <el-input-number :min="0" :controls="false" v-model="formData.ConsumedQty" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.耗料方式') + ':'" prop="ConsumptionMode">
              <el-select v-model="formData.ConsumptionMode" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option :value="1" :label="$t('UI.手动')"></el-option>
                <el-option :value="2" :label="$t('UI.倒冲')"></el-option>
                <el-option :value="3" :label="$t('UI.IoT定时')"></el-option>
                <el-option :value="4" :label="$t('UI.扫码实时')"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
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
        <div class="border reference">
          <el-table :data="MfgOrderList" :height="$store.state.maxTableHeight -100" row-key="MfgOrderNo" @selection-change="MfgOrderChange" ref="refTable" :empty-text="$t('UI.没有数据')" class="moTable">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo"> </el-table-column>
            <el-table-column :label="$t('UI.单据日期')" prop="MfgOrderDate" :formatter="DateTimeFormat"> </el-table-column>
            <el-table-column :label="$t('UI.生产中心')" prop="WorkCenterName"> </el-table-column>
            <el-table-column :label="$t('UI.产品编码')" prop="ProductCode"> </el-table-column>
            <el-table-column :label="$t('UI.产品名称')" prop="ProductName"> </el-table-column>
            <el-table-column :label="$t('UI.数量')" prop="Qty"> </el-table-column>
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
  </div>
</template>

<script>
export default {
  name: 'MaterialConsumption',
  data() {
    return {
      suffix: 'MTC.MaterialConsumption.',
      activeName: "first",
      loadingInventory: true,
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: this.$t('UI.耗料'),
      searchData: {
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        MfgOrderNo: [
          { required: true, message: this.$t('UI.请选择制造订单'), trigger: "change" }
        ],
        InventoryId: [
          { required: true, message: this.$t('UI.请选择物料'), trigger: "change" }
        ],
        ConsumedQty: [
          { required: true, message: this.$t('UI.请填写数量'), trigger: "change" }
        ],
        ConsumptionMode: [
          { required: true, message: this.$t('UI.请选择耗料方式'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dialogMOVisible: false,
      moLoading: false,
      MfgOrderSelection: [],
      MfgOrderList: [],
      ConsumptionModeList: [
        { value: 1, label: 'UI.手动' },
        { value: 2, label: 'UI.倒冲' },
        { value: 3, label: 'UI.IoT定时' },
        { value: 4, label: 'UI.扫码实时' },
      ],
    }
  },
  created() { },
  computed: {},
  watch: {},
  async mounted() {
    this.getData()
  },
  methods: {
    getConsumptionModeText(mode) {
      var map = {
        1: this.$t('UI.手动'),
        2: this.$t('UI.倒冲'),
        3: this.$t('UI.IoT定时'),
        4: this.$t('UI.扫码实时'),
      }
      return map[mode] || ''
    },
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
        doc.dialogMOVisible = false;
      }
    },
    //修改列表的查询时间
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.refreshSearch();
    },
    resetSearch() {
      this.refreshSearch();
    },
    //查询所有状态下的列表数据
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "Id", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        filters.push({
          FieldName: "MfgOrderNo",
          FieldValues: [this.searchData.QuickKeyword],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/MaterialControl/GetMaterialConsumptionList", JSON.stringify(sortFilter))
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
    },

    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MaterialControl/DeleteMaterialConsumptionById";
        doc.$http.get(url, { id: row.Id }).then(res => {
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
        this.formData = {};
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
      var url = "/api/MaterialControl/GetMaterialConsumptionById";
      doc.$http.get(url, { id: row.Id }).then(res => {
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
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          let url = !doc.formData.Id ? "/api/MaterialControl/CreateMaterialConsumption" : "/api/MaterialControl/UpdateMaterialConsumption"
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
