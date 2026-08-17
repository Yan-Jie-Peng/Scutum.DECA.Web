<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        title=""
        v-model:quickValue="searchData.QuickKeyword"
        :showColumnSetting="true"
        @apply="handleFilterApply"
        @reset="resetSearch"
        @quick-blur="handleQuickBlurSearch"
        @quick-apply="refreshSearch"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.DefectCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.DefectName" :placeholder="$t('UI.名称')" clearable />
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.DefectClass" filterable clearable :placeholder="$t('UI.缺陷分类')">
              <el-option
                v-for="item in DefectClassList"
                :key="item.DictionaryCode"
                :value="item.DictionaryCode"
                :label="item.DictionaryName"
              ></el-option>
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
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
              <span v-if="col.cellType === 'defectClass'">{{ getDefectClassName(row.DefectClass) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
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

    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码')" prop="DefectCode">
              <el-input v-model="formData.DefectCode" autocomplete="off" :placeholder="$t('UI.编码')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称')" prop="DefectName">
              <el-input v-model="formData.DefectName" autocomplete="off" :placeholder="$t('UI.名称')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.缺陷分类')" prop="DefectClass">
              <el-select v-model="formData.DefectClass" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option
                  v-for="item in DefectClassList"
                  :key="item.DictionaryCode"
                  :value="item.DictionaryCode"
                  :label="item.DictionaryName"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/defect'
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
  name: "InspDefect",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'QCM.Defect.',
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: this.$t('UI.检验缺陷'),
      searchData: {
        QuickKeyword: "",
        DefectCode: "",
        DefectName: "",
        DefectClass: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      DefectClassList: [],
      ruleForm: {
        DefectCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        DefectName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        DefectClass: [
          { required: true, message: this.$t('UI.请选择缺陷分类'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
    };
  },
  async mounted() {
    await this.loadColumns();
    this.getDefectClassList();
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
    getDefectClassName(code) {
      if (code === "" || code == null) return "";
      const item = (this.DefectClassList || []).find((a) => a.DictionaryCode == code);
      return item ? item.DictionaryName : code;
    },
    getDefectClassList() {
      this.$http.get("/api/QualityMgmt/GetDefectClass", JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.DefectClassList = res.data || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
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
      this.searchData.DefectCode = "";
      this.searchData.DefectName = "";
      this.searchData.DefectClass = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.DefectCode = "";
      this.searchData.DefectName = "";
      this.searchData.DefectClass = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [
          { FieldName: "DefectClass", Operator: "ASC" },
          { FieldName: "DefectCode", Operator: "ASC" }
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.DefectCode && this.searchData.DefectCode != "") {
          filters.push({
            FieldName: "DefectCode",
            FieldValues: [this.searchData.DefectCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.DefectName && this.searchData.DefectName != "") {
          filters.push({
            FieldName: "DefectName",
            FieldValues: [this.searchData.DefectName],
            Operator: "Contains"
          });
        }
        if (this.searchData.DefectClass && this.searchData.DefectClass != "") {
          filters.push({
            FieldName: "DefectClass",
            FieldValues: [this.searchData.DefectClass],
            Operator: "Equals"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/QualityMgmt/GetDefectList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
            } else {
              this.$message.error(this.resMessage(res));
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
        doc.$http.get("/api/QualityMgmt/DeleteDefectById", { id: row.DefectId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
            doc.$emit('updateList');
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      doc.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          let url = doc.formData.DefectId
            ? "/api/QualityMgmt/UpdateDefect"
            : "/api/QualityMgmt/CreateDefect";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.DefectId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
              doc.$emit('refresh');
            } else {
              this.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          }).catch(() => {
            this.edit_loading = false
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
      this.edit_loading = false
      this.dialogName = this.$t("UI.新增");
      this.formData = {
        DefectCode: "",
        DefectName: "",
        DefectClass: "",
        Memo: "",
      };
      this.$nextTick(function () {
        this.$refs["form"] && this.$refs["form"].clearValidate();
      });
    }
  }
};
</script>
<style scoped>
</style>
