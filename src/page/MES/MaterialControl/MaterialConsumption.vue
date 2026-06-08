<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.生产耗料')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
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
          <el-table-column prop="BatchNo" :label="$t('UI.批次号')" show-overflow-tooltip>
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
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.制造订单')" prop="MfgOrderId">
              <mfg-order-select v-model="formData.MfgOrderId" :name="formData.MfgOrderNo" :width="1100" :placeholder="$t('UI.请选择')" @change="onMfgOrderChange"></mfg-order-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料') + ':'" prop="InventoryId">
              <inventory-select v-model="formData.InventoryId" :name="formData.InventoryName" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.批次号') + ':'" prop="BatchNo">
              <el-input v-model="formData.BatchNo" :placeholder="$t('UI.输入文本')"></el-input>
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
                <el-option v-for="(item, index) in ConsumptionModeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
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
        MfgOrderId: [
          { required: true, message: this.$t('UI.请选择制造订单'), trigger: "change" }
        ],
        InventoryId: [
          { required: true, message: this.$t('UI.请选择物料'), trigger: "change" }
        ],
        BatchNo: [
          { required: true, message: this.$t('UI.请输入批次号'), trigger: "change" }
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
      ConsumptionModeList: [],
    }
  },
  created() { },
  computed: {},
  watch: {},
  mounted() {
    this.getConsumptionModeList()
    this.getData()
  },
  methods: {
    getConsumptionModeText(mode) {
      var arr = this.ConsumptionModeList.filter(a => a.EnumValue == mode)
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
      return ''
    },
    getConsumptionModeList() {
      this.$http
        .post('/api/MaterialControl/GetConsumptionModeList', JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            this.ConsumptionModeList = JSON.parse(res.data)
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {})
    },
    onMfgOrderChange(row) {
      this.formData.MfgOrderNo = row.MfgOrderNo || ''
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
          doc.formData.ConsumedByUserID = doc.$store.state.UserId
          doc.formData.ConsumedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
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
