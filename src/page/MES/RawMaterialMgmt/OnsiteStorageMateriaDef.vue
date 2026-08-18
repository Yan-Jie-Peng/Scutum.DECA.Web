<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.物料存储区')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageZoneId" :placeholder="$t('UI.存储区')" clearable filterable @change="changeSStorageZone">
              <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :label="item.StorageZoneName" :value="item.StorageZoneId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageUnitId" :placeholder="$t('UI.存储单元')" clearable filterable @change="changeSStorageUnit">
              <el-option v-for="item in SStorageUnitList" :key="item.StorageUnitId" :label="item.StorageUnitName" :value="item.StorageUnitId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageCellId" :placeholder="$t('UI.存储单元格')" clearable filterable>
              <el-option v-for="item in SStorageCellList" :key="item.StorageCellId" :label="item.StorageCellName" :value="item.StorageCellId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.MaterialId" v-model:keyword="searchData.MaterialCode" :filters="InventoryFilters"></inventory-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">

          <el-table-column prop="StorageZoneName" :label="$t('UI.存储区')">
          </el-table-column>
          <el-table-column prop="StorageUnitName" :label="$t('UI.存储单元')">
          </el-table-column>
          <el-table-column prop="StorageCellName" :label="$t('UI.存储单元格')">
          </el-table-column>
          <el-table-column prop="MaterialName" :label="$t('UI.物料')">
          </el-table-column>
          <el-table-column prop="MaxQty" :label="$t('UI.最大值')">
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
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储区') + ':'" prop="StorageZoneId">
              <el-select v-model="formData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeStorageZone">
                <el-option v-for="(item, index) in StorageZoneList" :key="index" :value="item.StorageZoneId" :label="item.StorageZoneName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储单元') + ':'" prop="StorageUnitId">
              <el-select v-model="formData.StorageUnitId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeStorageUnit">
                <el-option v-for="(item, index) in StorageUnitList" :key="index" :value="item.StorageUnitId" :label="item.StorageUnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储单元格') + ':'" prop="StorageCellId">
              <el-select v-model="formData.StorageCellId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in StorageCellList" :key="index" :value="item.StorageCellId" :label="item.StorageCellName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料') + ':'" prop="MaterialId">
              <inventory-select v-model="formData.MaterialId" :name="formData.MaterialName" :filters="InventoryFilters" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.最大数量') + ':'" prop="MaxQty">
              <el-input-number :min="0" :controls="false" v-model="formData.MaxQty" :placeholder="$t('UI.输入数字')"></el-input-number>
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
  name: "OnsiteStorageMateriaDef",
  data() {
    return {
      InventoryFilters: [],
      suffix: 'MTC.OnsiteStorageMateriaDef.',
      activeName: "first",
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        StorageZoneId: "",
        StorageUnitId: "",
        StorageCellId: "",
        MaterialId: "",
        MaterialCode: "",
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        StorageZoneId: [
          { required: true, message: this.$t('UI.请选择存储区'), trigger: "change" }
        ],
        StorageUnitId: [
          { required: true, message: this.$t('UI.请选择存储单元'), trigger: "change" }
        ],
        StorageCellId: [
          { required: true, message: this.$t('UI.请选择存储单元格'), trigger: "change" }
        ],
        MaterialId: [
          { required: true, message: this.$t('UI.请选择物料'), trigger: "change" }
        ],
        MaxQty: [
          { required: true, message: this.$t('UI.请填写最大数量'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      MaterialList: [],
      StorageZoneList: [],
      StorageUnitList: [],
      StorageCellList: [],
      SStorageUnitList: [],
      SStorageCellList: [],
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.getMaterialList()
    this.getStorageZoneList()
  },
  methods: {
    changeSStorageZone() {
      this.searchData.StorageUnitId = ""
      this.searchData.StorageCellId = ""
      this.SStorageCellList = []
      if (this.searchData.StorageZoneId) {
        this.getStorageUnitList(this.searchData.StorageZoneId).then(res => {
          this.SStorageUnitList = res
        })
      } else {
        this.SStorageUnitList = []
      }
    },
    changeSStorageUnit() {
      this.searchData.StorageCellId = ""
      this.SStorageCellList = []
      let arr = this.SStorageUnitList.filter(a => { return a.StorageUnitId == this.searchData.StorageUnitId })
      if (arr.length > 0) {
        this.SStorageCellList = arr[0].StorageCell
      }
    },
    changeStorageUnit() {
      this.formData.StorageCellId = ""
      this.StorageCellList = []
      let arr = this.StorageUnitList.filter(a => { return a.StorageUnitId == this.formData.StorageUnitId })
      if (arr.length > 0) {
        this.StorageCellList = arr[0].StorageCell
      }
    },
    changeStorageZone() {
      this.formData.StorageUnitId = ""
      if (this.formData.StorageZoneId) {
        this.getStorageUnitList(this.formData.StorageZoneId).then(res => {
          this.StorageUnitList = res
        })
      } else {
        this.StorageUnitList = []
      }
    },
    getStorageUnitList(StorageZoneId) {
      var doc = this;
      var url = "/api/FactoryModel/GetStorageUnitList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "StorageZoneId", FieldValues: [StorageZoneId], Operator: "Equals" })
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            var result = res.data.Collection;
            resolve(result)
          } else {
            doc.$message.error(doc.resMessage(res));
            reject()
          }
        });
      })
    },
    getStorageZoneList() {
      var doc = this;
      var url = "/api/FactoryModel/GetStorageZoneList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.StorageZoneList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getMaterialList() {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.MaterialList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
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
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.MaterialId = "";
      this.searchData.MaterialCode = "";
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.MaterialId = "";
      this.searchData.MaterialCode = "";
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "Id", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.StorageZoneId &&
          this.searchData.StorageZoneId != ""
        ) {
          filters.push({
            FieldName: "StorageZoneId",
            FieldValues: [this.searchData.StorageZoneId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.StorageUnitId &&
          this.searchData.StorageUnitId != ""
        ) {
          filters.push({
            FieldName: "StorageUnitId",
            FieldValues: [this.searchData.StorageUnitId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.StorageCellId &&
          this.searchData.StorageCellId != ""
        ) {
          filters.push({
            FieldName: "StorageCellId",
            FieldValues: [this.searchData.StorageCellId],
            Operator: "Equals"
          });
        }
        if (
          this.searchData.MaterialId &&
          this.searchData.MaterialId != ""
        ) {
          filters.push({
            FieldName: "MaterialId",
            FieldValues: [this.searchData.MaterialId],
            Operator: "Equals"
          });
        } else if (
          this.searchData.MaterialCode &&
          this.searchData.MaterialCode != ""
        ) {
          filters.push({
            FieldName: "MaterialCode",
            FieldValues: [this.searchData.MaterialCode],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/RawMaterialMgmt/GetOnsiteStorageMateriaDefList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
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
        var url = "/api/RawMaterialMgmt/DeleteOnsiteStorageMateriaDefById";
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
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.Id
            ? "/api/RawMaterialMgmt/UpdateOnsiteStorageMateriaDef"
            : "/api/RawMaterialMgmt/CreateOnsiteStorageMateriaDef";
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.Id) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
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
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
</style>
