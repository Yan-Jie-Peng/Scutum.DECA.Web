<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.部门')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.DeptCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.DeptName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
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
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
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
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="10vh">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.上级部门') + ':'" prop="ParentId">
              <el-select v-model="formData.ParentId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item, index) in DepartmentList" :key="index" :value="item.DeptId" :label="item.DeptName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="DeptCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.DeptCode">
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="DeptName">
              <el-input v-model="formData.DeptName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.ERP入库账号') + ':'" prop="ErpInnerUser">
              <el-input v-model="formData.ErpInnerUser" :placeholder="$t('UI.输入文本')" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName">
        <el-tab-pane :label="$t('UI.选择人员')" name="emp">
          <el-container style="min-height: 120px; max-height: 400px; overflow: auto; border: 1px solid #eee;">
            <el-aside style="width: 100%">
              <el-divider content-position="center">{{$t('UI.人员')}}</el-divider>
              <div class="item-out" v-loading="loadingEmp">
                <template v-if="employeeList.length > 0">
                  <div class="item-container selectable-item" style="width: 155px;" v-for="item in employeeList" :key="item.EmplId">
                    <el-button v-if="item.checked" class="hover-action-btn" size="small" text @click.stop="setSupervisor(item)">{{ $t('UI.设置为主管') }}</el-button>
                    <el-checkbox v-model="item.checked" @change="changeEmpChecked(item)">
                      <span v-if="item.isSupervisor" class="item-tag">（{{ $t('UI.主管') }}）</span>{{ item.EmplName }}
                    </el-checkbox>
                  </div>
                </template>
                <span v-else-if="!loadingEmp" class="empty-tip">{{ $t('UI.暂无数据') }}</span>
              </div>
            </el-aside>
          </el-container>
        </el-tab-pane>
        <el-tab-pane :label="$t('UI.选择区域')" name="area">
          <el-container style="min-height: 120px; max-height: 400px; overflow: auto; border: 1px solid #eee;">
            <el-aside style="width: 100%">
              <el-divider content-position="center">{{$t('UI.区域')}}</el-divider>
              <div class="item-out" v-loading="loadingArea">
                <template v-if="areaList.length > 0">
                  <div class="item-container selectable-item" style="width:340px;" v-for="item in areaList" :key="item.AreaId">
                    <el-button v-if="item.checked" class="hover-action-btn" size="small" text @click.stop="setDefaultArea(item)">{{ $t('UI.设置为默认区域') }}</el-button>
                    <el-checkbox v-model="item.checked" @change="changeAreaChecked(item)">
                      <span v-if="item.isDefault" class="item-tag">（{{ $t('UI.默认') }}）</span>{{ item.AreaName }}
                    </el-checkbox>
                  </div>
                </template>
                <span v-else-if="!loadingArea" class="empty-tip">{{ $t('UI.暂无数据') }}</span>
              </div>
            </el-aside>
          </el-container>
        </el-tab-pane>
      </el-tabs>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/department'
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
  name: "Department",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'BAS.Department.',
      loadingERPSync: false,
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: this.$t('UI.部门'),
      searchData: {
        QuickKeyword: "",
        DeptCode: "",
        DeptName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        DeptCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        DeptName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ]
      },
      editVisible: false,
      DepartmentList: [],
      TotalCount: 0,
      formData: {},
      activeName: "emp",
      loadingEmp: false,
      loadingArea: false,
      employeeList: [],
      areaList: [],
      selectedEmpList: [],
      selectedAreaList: []
    };
  },
  created() { },
  async mounted() {
    await this.loadColumns();
    this.InitDepartmentList();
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
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.DeptCode = "";
      this.searchData.DeptName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.DeptCode = "";
      this.searchData.DeptName = "";
      this.refreshSearch();
    },
    InitDepartmentList: function () {
      var doc = this;
      var url = "/api/MasterData/GetDepartmentList";
      var sortFilter = {}
      var filters = [];
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.DepartmentList = res.data.Collection;
        }
      });
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "DeptCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        // QuickKeyword 由 SearchToolbar 组件处理，此处不做额外查询
      } else {
        if (
          this.searchData.DeptName &&
          this.searchData.DeptName != ""
        ) {
          filters.push({
            FieldName: "DeptName",
            FieldValues: [this.searchData.DeptName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.DeptCode &&
          this.searchData.DeptCode != ""
        ) {
          filters.push({
            FieldName: "DeptCode",
            FieldValues: [this.searchData.DeptCode],
            Operator: "Contains"
          });
        }

        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/MasterData/GetDepartmentList", JSON.stringify(sortFilter))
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
          .catch(() => {
            this.loading = false;
          });
      }
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MasterData/DeleteDepartmentById";
        doc.$http.get(url, { id: row.DeptId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false;
      this.activeName = "emp";
      this.selectedEmpList = [];
      this.selectedAreaList = [];
      this.employeeList = [];
      this.areaList = [];
      this.formData = {
        ParentId: "",
        DeptCode: "",
        DeptName: "",
        ErpInnerUser: "",
        Memo: ""
      };
      this.$nextTick(function () {
        if (doc.$refs.formData) {
          doc.$refs.formData.resetFields();
        }
        Promise.all([doc.getDepartment(row.DeptId), doc.getEmployeeList(), doc.getAreaList()]).then(([deptRes]) => {
          if (deptRes && deptRes.status == 200) {
            let result = deptRes.data;
            doc.formData = result;
            if (doc.formData.ParentId === 0 || doc.formData.ParentId === "0") {
              doc.formData.ParentId = "";
            }
            doc.initSelectedFromForm(result);
          }
        });
      });
    },
    initSelectedFromForm(result) {
      const deptEmp = result.DeptEmp || [];
      const deptArea = result.DeptArea || [];
      this.selectedEmpList = deptEmp.map(item => ({
        EmplId: item.EmplId,
        EmplName: item.EmplName,
        isSupervisor: !!item.IsSupervisor
      }));
      this.selectedAreaList = deptArea.map(item => ({
        AreaId: item.AreaId,
        AreaName: item.AreaName,
        isDefault: !!item.IsDefault
      }));
      this.syncEmpCheckedState();
      this.syncAreaCheckedState();
    },
    getEmployeeList() {
      this.loadingEmp = true;
      const sortFilter = {
        filterConditions: [
          { FieldName: "EmpStatus", FieldValues: [1, 2], Operator: "Equals" }
        ]
      };
      return this.$http.post("/api/MasterData/GetEmployeeList", JSON.stringify(sortFilter)).then(res => {
        this.loadingEmp = false;
        if (res.status == 200) {
          this.employeeList = res.data.Collection.map(emp => ({
            ...emp,
            checked: false,
            isSupervisor: false
          }));
        } else {
          this.$message.error(this.resMessage(res));
        }
        return res;
      }).catch(() => {
        this.loadingEmp = false;
      });
    },
    getAreaList() {
      this.loadingArea = true;
      const sortFilter = {
        sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
        filterConditions: [
        ],
      };
      if (this.$store.state.defaultSiteId) {
        sortFilter.filterConditions.push({
          FieldName: "SiteId",
          FieldValues: [this.$store.state.defaultSiteId],
          Operator: "Equals"
        });
      }
      return this.$http.post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter)).then(res => {
        this.loadingArea = false;
        if (res.status == 200) {
          this.areaList = res.data.Collection.map(area => ({
            ...area,
            checked: false,
            isDefault: false
          }));
        } else {
          this.$message.error(this.resMessage(res));
        }
        return res;
      }).catch(() => {
        this.loadingArea = false;
      });
    },
    syncEmpCheckedState() {
      this.employeeList.forEach(item => {
        const found = this.selectedEmpList.find(s => s.EmplId === item.EmplId);
        item.checked = !!found;
        item.isSupervisor = found ? found.isSupervisor : false;
      });
    },
    syncAreaCheckedState() {
      this.areaList.forEach(item => {
        const found = this.selectedAreaList.find(s => s.AreaId === item.AreaId);
        item.checked = !!found;
        item.isDefault = found ? found.isDefault : false;
      });
    },
    changeEmpChecked(item) {
      if (item.checked) {
        if (!this.selectedEmpList.some(a => a.EmplId === item.EmplId)) {
          this.selectedEmpList.push({
            EmplId: item.EmplId,
            EmplName: item.EmplName,
            isSupervisor: false
          });
        }
        item.isSupervisor = false;
      } else {
        item.isSupervisor = false;
        const idx = this.selectedEmpList.findIndex(a => a.EmplId === item.EmplId);
        if (idx > -1) {
          this.selectedEmpList.splice(idx, 1);
        }
      }
    },
    changeAreaChecked(item) {
      if (item.checked) {
        if (!this.selectedAreaList.some(a => a.AreaId === item.AreaId)) {
          this.selectedAreaList.push({
            AreaId: item.AreaId,
            AreaName: item.AreaName,
            isDefault: false
          });
        }
        item.isDefault = false;
      } else {
        item.isDefault = false;
        const idx = this.selectedAreaList.findIndex(a => a.AreaId === item.AreaId);
        if (idx > -1) {
          this.selectedAreaList.splice(idx, 1);
        }
      }
    },
    setSupervisor(item) {
      this.employeeList.forEach(e => { e.isSupervisor = false; });
      this.selectedEmpList.forEach(e => { e.isSupervisor = false; });
      item.isSupervisor = true;
      const selected = this.selectedEmpList.find(a => a.EmplId === item.EmplId);
      if (selected) {
        selected.isSupervisor = true;
      }
    },
    setDefaultArea(item) {
      this.areaList.forEach(a => { a.isDefault = false; });
      this.selectedAreaList.forEach(a => { a.isDefault = false; });
      item.isDefault = true;
      const selected = this.selectedAreaList.find(a => a.AreaId === item.AreaId);
      if (selected) {
        selected.isDefault = true;
      }
    },
    //获取该部门详情
    getDepartment(deptId) {
      let doc = this
      return new Promise(function (resolve) {
        doc.$http
          .get("/api/MasterData/GetDepartmentById", {
            id: deptId
          })
          .then(res => {
            if (res.status == 200) {
              resolve(res)
            } else {
              let str = doc.resMessage(res);
              doc.$message.error(str);
            }
          })
          .catch(() => { /* ignore */ });
      })

    },
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let formData = JSON.parse(JSON.stringify(doc.formData));
          if (
            formData.DeptId &&
            formData.ParentId == formData.DeptId
          ) {
            return doc.$message.error(this.$t('UI.上级部门不能选择本部门'));
          }
          if (formData.ParentId == "") {
            formData.ParentId = 0;
          }
          formData.DeptEmp = doc.selectedEmpList.map(item => ({
            EmplId: item.EmplId,
            IsSupervisor: !!item.isSupervisor
          }));
          formData.DeptArea = doc.selectedAreaList.map(item => ({
            AreaId: item.AreaId,
            IsDefault: !!item.isDefault
          }));
          let url1 = formData.DeptId
            ? "/api/MasterData/UpdateDepartment"
            : "/api/MasterData/CreateDepartment";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitDepartmentList();
              if (!doc.formData.DeptId) {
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
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false;
      this.dialogName = this.$t('UI.新增');
      this.activeName = "emp";
      this.selectedEmpList = [];
      this.selectedAreaList = [];
      this.employeeList = [];
      this.areaList = [];

      this.$nextTick(function () {
        this.formData = {
          ErpInnerUser: "",
          Memo: ""
        };
        this.$refs.formData.resetFields();
        Promise.all([this.getEmployeeList(), this.getAreaList()]).then(() => {
          this.syncEmpCheckedState();
          this.syncAreaCheckedState();
        });
      });
    }
  }
};
</script>
<style scoped>
.item-out {
  padding: 0 10px;
}
.item-container {
  position: relative;
  float: left;
  width: 90px;
  overflow: visible;
  height: 40px;
  box-sizing: border-box;
  line-height: 40px;
  display: flex;
  align-items: center;
}
.item-container :deep(.el-checkbox) {
  width: 100%;
  overflow: hidden;
  margin-right: 4px;
}
.item-container :deep(.el-checkbox__label) {
  width: calc(100% - 24px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
  line-height: 20px;
}
.selectable-item .hover-action-btn {
  display: none;
  position: absolute;
  top: -22px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1;
  white-space: nowrap;
  font-size: 12px;
  padding: 0 4px;
}
.selectable-item:hover .hover-action-btn {
  display: inline-flex;
}
.item-tag {
  color: var(--el-color-primary);
}
.empty-tip {
  display: block;
  text-align: center;
  width: 100%;
  line-height: 40px;
}
:deep(.el-divider__text) {
  font-size: 16px;
}
</style>
