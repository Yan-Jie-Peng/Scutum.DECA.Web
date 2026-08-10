<template>
  <div v-dialogDrag>
    <div :class="FilterId?'':'container'">
      <SearchToolbar :title="$t('UI.生产单元')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.WorkUnitCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.WorkUnitName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height:  (FilterId?MaxHeight:$store.state.maxTableHeight)  + 'px' }">
        <el-table :height=" (FilterId?MaxHeight:$store.state.maxTableHeight) " :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column
            v-for="col in columns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
          >
            <template #default="{ row }">
              <span>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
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
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.生产单元')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterId">
              <el-select v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="24">
            <el-form-item label="类型:" prop="WorkUnitType">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.WorkUnitType" clearable>
                <el-option v-for="(item) in WorkUnitTypeList" :key="item.Key" :value="item.Key" :label="item.Description">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="WorkUnitCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.WorkUnitCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="WorkUnitName">
              <el-input v-model="formData.WorkUnitName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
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
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>
<script>
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/workUnit'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

export default {
  name: "WorkUnit",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'BAS.LogicalResource.',
      loadingERPSync: false,
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        WorkUnitCode: "",
        WorkUnitName: "",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        WorkCenterId: [
          { required: true, message: this.$t('UI.生产中心不能为空'), trigger: "change" }
        ],
        WorkUnitType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
        WorkUnitCode: [
          { required: true, message: this.$t('UI.请选择编码'), trigger: "change" }
        ],
        WorkUnitName: [
          { required: true, message: this.$t('UI.请选择名称'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      WorkCenterList: [],
      WorkUnitTypeList: [],
      WorkUnitType: ""
    };
  },
  props: ["FilterId", "MaxHeight"],//, "WorkUnitType"
  created() { },
  async mounted() {
    await this.loadColumns()
    this.getWorkCenterList()
    // Promise.all([this.getWorkCenterList(), this.getWorkUnitTypeList()]).then(() => {
    //   let arr = this.WorkCenterList.filter(a => { return a.WorkCenterId == this.FilterId })
    //   if (arr.length > 0) {
    //     let WorkCenterType = arr[0].WorkCenterType
    //     if (WorkCenterType == "1010") {
    //       this.WorkUnitTypeList = this.WorkUnitTypeList.filter(a => { return a.Key == 1010 })
    //       this.WorkUnitType = 1010
    //     }
    //     if (WorkCenterType == "1020") {
    //       this.WorkUnitTypeList = this.WorkUnitTypeList.filter(a => { return a.Key == 1010 })
    //       this.WorkUnitType = 1010
    //     }
    //     if (WorkCenterType == "1030") {
    //       this.WorkUnitTypeList = this.WorkUnitTypeList.filter(a => { return a.Key == 1020 })
    //       this.WorkUnitType = 1020
    //     }
    //     if (WorkCenterType == "1040") {
    //       this.WorkUnitTypeList = this.WorkUnitTypeList.filter(a => { return a.Key == 1030 })
    //       this.WorkUnitType = 1030
    //     }
    //   }
    // })
    this.getData();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    getWorkUnitType(type) {
      let obj = this.WorkUnitTypeList.find(a => {
        return a.Key == type
      })
      if (obj) {
        return obj.Description
      }
    },
    getWorkUnitTypeList() {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/SystemMgmt/GetDictionaryByEnumType";
        var filter = { type: "WorkUnitType" };
        this.$http.get(url, filter).then(res => {
          if (res.status == 200) {
            let result = res.data;
            this.WorkUnitTypeList = result
            this.WorkUnitTypeList.forEach(item => {
              item.Key = parseInt(item.Key)
            })
            resolve()
          }
        });
      })
    },
    getWorkCenterList() {
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify({}))
          .then(res => {
            if (res.status == 200) {
              let result = res.data;
              this.WorkCenterList = result.Collection;
              resolve()
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
              reject()
            }
          })
          .catch(e => {
          });
      })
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
      this.searchData.WorkUnitCode = "";
      this.searchData.WorkUnitName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.WorkUnitCode = "";
      this.searchData.WorkUnitName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.WorkUnitName &&
          this.searchData.WorkUnitName != ""
        ) {
          filters.push({
            FieldName: "WorkUnitName",
            FieldValues: [this.searchData.WorkUnitName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.WorkUnitCode &&
          this.searchData.WorkUnitCode != ""
        ) {
          filters.push({
            FieldName: "WorkUnitCode",
            FieldValues: [this.searchData.WorkUnitCode],
            Operator: "Contains"
          });
        }

        if (this.FilterId && this.FilterId != "") {
          filters.push({
            FieldName: "WorkCenterId",
            FieldValues: [this.FilterId],
            Operator: "Equals"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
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
        var url = "/api/FactoryModel/DeleteWorkUnitById";
        doc.$http.get(url, { id: row.WorkUnitId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
            doc.$emit("updateList", 'WorkUnit' + row.WorkUnitId)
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
      this.dialogName = this.FilterId ? this.$t('UI.生产单元') : this.$t('UI.编辑');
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
          let url1 = doc.formData.WorkUnitId
            ? "/api/FactoryModel/UpdateWorkUnit"
            : "/api/FactoryModel/CreateWorkUnit";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.getData();
              doc.$emit("updateList")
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
      this.dialogName = this.FilterId ? this.$t('UI.生产单元') : this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          WorkCenterId: this.FilterId,
          // WorkUnitType: this.WorkUnitType,
          Memo: ""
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
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
</style>
