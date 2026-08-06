<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.工具上下机')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.ToolingSetupType" :placeholder="$t('UI.业务类型')" clearable filterable>
              <el-option v-for="item in ToolingSetupTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <tooling-select v-model="searchData.ToolingId" need-setup-only></tooling-select>
          </div>
          <div class="t-search-out1">
            <EqSelect v-model="searchData.EqId" />
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')" @change="changeDate">
            </el-date-picker>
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
              <span v-if="col.cellType === 'toolingSetupType'">{{ getToolingSetupTypeName(row) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" header-align="center" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleView($index, row)" class="table-btn"  >{{ $t("UI.查看") }}</el-button>
                <el-button text @click="handleTeardown(row)" class="table-btn" v-if="canTeardown(row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.下模") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.业务类型') + ':'" prop="ToolingSetupType">
              <el-select v-model="formData.ToolingSetupType" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="item in ToolingSetupTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.工具') + ':'" prop="ToolingId">
              <tooling-select v-if="canEdit" v-model="formData.ToolingId" :name="formData.ToolingName" need-setup-only :placeholder="$t('UI.请选择')"></tooling-select>
              <el-input v-else :model-value="formData.ToolingName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.设备') + ':'" prop="EqId">
              <EqSelect v-if="canEdit" v-model="formData.EqId" :name="formData.EqName" :placeholder="$t('UI.请选择')" />
              <el-input v-else :model-value="formData.EqName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="!canEdit">
            <el-form-item :label="$t('UI.操作人') + ':'">
              <el-input :model-value="formData.OperatedByName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="!canEdit">
            <el-form-item :label="$t('UI.操作时间') + ':'">
              <el-input :model-value="formData.OperatedAt" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')" :disabled="!canEdit"></el-input>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/toolingSetupRecord'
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
  name: 'ToolingSetupRecord',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'TLM.ToolingSetupRecord.',
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: "",
      searchData: {
        QuickKeyword: "",
        ToolingSetupType: "",
        ToolingId: "",
        EqId: "",
        DataRangeList: null,
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        ToolingSetupType: [
          { required: true, message: this.$t('UI.请选择业务类型'), trigger: "change" }
        ],
        ToolingId: [
          { required: true, message: this.$t('UI.请选择工具'), trigger: "change" }
        ],
        EqId: [
          { required: true, message: this.$t('UI.请选择设备'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      ToolingSetupTypeList: [],
      latestStateMap: {},
    }
  },
  computed: {
    setupTypeValue() {
      const item = this.ToolingSetupTypeList.find(t => t.EnumString === 'Setup');
      return item ? item.EnumValue : 1;
    },
    teardownTypeValue() {
      const item = this.ToolingSetupTypeList.find(t => t.EnumString === 'Teardown');
      return item ? item.EnumValue : 2;
    },
  },
  async mounted() {
    await this.loadColumns();
    this.getToolingSetupTypeList();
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
    getToolingSetupTypeName(row) {
      const item = this.ToolingSetupTypeList.find(t => t.EnumValue == row.ToolingSetupType);
      return item ? item.DisplayName : row.ToolingSetupType;
    },
    getToolingSetupTypeList() {
      this.$http.post("/api/ToolingMgmt/GetToolingSetupTypeList").then(res => {
        if (res.status == 200) {
          let result = res.data;
          if (typeof result === 'string') {
            result = JSON.parse(result);
          }
          this.ToolingSetupTypeList = Array.isArray(result) ? result : [];
        }
      });
    },
    canTeardown(row) {
      const key = row.ToolingId + '-' + row.EqId;
      return this.latestStateMap[key] === this.setupTypeValue;
    },
    fetchLatestSetupRecord(toolingId, eqId) {
      const sortFilter = {
        sortConditions: [{ FieldName: "OperatedAt", Operator: "DESC" }],
        pageCondition: { PageIndex: 1, PageSize: 1 },
        filterConditions: [
          { FieldName: "ToolingId", FieldValues: [toolingId], Operator: "Equals" },
          { FieldName: "EqId", FieldValues: [eqId], Operator: "Equals" },
        ]
      };
      return this.$http.post("/api/ToolingMgmt/GetToolingSetupRecordList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const collection = res.data.Collection || [];
          return collection.length > 0 ? collection[0] : null;
        }
        return null;
      });
    },
    refreshLatestStates() {
      const keys = new Set();
      const pairs = [];
      this.tableData.forEach(row => {
        const key = row.ToolingId + '-' + row.EqId;
        if (!keys.has(key)) {
          keys.add(key);
          pairs.push({ key, ToolingId: row.ToolingId, EqId: row.EqId });
        }
      });
      const map = {};
      return Promise.all(pairs.map(pair =>
        this.fetchLatestSetupRecord(pair.ToolingId, pair.EqId).then(latest => {
          map[pair.key] = latest ? latest.ToolingSetupType : null;
        })
      )).then(() => {
        this.latestStateMap = map;
      });
    },
    async validateBeforeSave(formData) {
      const latest = await this.fetchLatestSetupRecord(formData.ToolingId, formData.EqId);
      if (formData.ToolingSetupType == this.setupTypeValue) {
        if (latest && latest.ToolingSetupType == this.setupTypeValue) {
          return this.$t('UI.该工具已在该设备上模，请先下模');
        }
      }
      if (formData.ToolingSetupType == this.teardownTypeValue) {
        if (!latest || latest.ToolingSetupType != this.setupTypeValue) {
          return this.$t('UI.该工具未在该设备上模，无法下模');
        }
      }
      return null;
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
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
      this.searchData.ToolingSetupType = "";
      this.searchData.ToolingId = "";
      this.searchData.EqId = "";
      this.searchData.DataRangeList = null;
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.ToolingSetupType = "";
      this.searchData.ToolingId = "";
      this.searchData.EqId = "";
      this.searchData.DataRangeList = null;
      this.refreshSearch();
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: "OperatedAt", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      const filters = [];
      if (!this.searchData.QuickKeyword || this.searchData.QuickKeyword === "") {
        if (this.searchData.ToolingSetupType !== "" && this.searchData.ToolingSetupType != null) {
          filters.push({
            FieldName: "ToolingSetupType",
            FieldValues: [this.searchData.ToolingSetupType],
            Operator: "Equals"
          });
        }
        if (this.searchData.ToolingId) {
          filters.push({
            FieldName: "ToolingId",
            FieldValues: [this.searchData.ToolingId],
            Operator: "Equals"
          });
        }
        if (this.searchData.EqId) {
          filters.push({
            FieldName: "EqId",
            FieldValues: [this.searchData.EqId],
            Operator: "Equals"
          });
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({
            FieldName: "OperatedAt",
            FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")],
            Operator: "IsGreaterThanOrEqaulTo"
          });
          filters.push({
            FieldName: "OperatedAt",
            FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")],
            Operator: "IsLessThan"
          });
        }
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http.post("/api/ToolingMgmt/GetToolingSetupRecordList", JSON.stringify(sortFilter)).then(res => {
        this.loading = false;
        if (res.status == 200) {
          const result = res.data;
          this.TotalCount = result.TotalCount;
          this.tableData = result.Collection;
          this.refreshLatestStates();
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loading = false;
      });
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false;
      this.dialogName = this.$t('UI.新增');
      this.$nextTick(() => {
        this.formData = {
          ToolingSetupType: this.setupTypeValue,
          Memo: "",
        };
        this.$refs.form.resetFields();
      });
    },
    handleTeardown(row) {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false;
      this.dialogName = this.$t('UI.下模');
      this.$nextTick(() => {
        this.formData = {
          ToolingSetupType: this.teardownTypeValue,
          ToolingId: row.ToolingId,
          ToolingName: row.ToolingName,
          EqId: row.EqId,
          EqName: row.EqName,
          Memo: "",
        };
        this.$refs.form.clearValidate();
      });
    },
    handleView(index, row) {
      this.canEdit = false;
      this.edit_loading = false;
      this.editVisible = true;
      this.dialogName = this.$t('UI.查看');
      this.$http.get("/api/ToolingMgmt/GetToolingSetupRecordById", { id: row.ToolingOpRecordId }).then(res => {
        if (res.status == 200) {
          this.formData = res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    saveEdit() {
      const doc = this;
      this.$refs.form.validate(async valid => {
        if (!valid) {
          return;
        }
        const errorMsg = await doc.validateBeforeSave(doc.formData);
        if (errorMsg) {
          doc.$message.warning(errorMsg);
          return;
        }
        if (doc.edit_loading) {
          return;
        }
        doc.edit_loading = true;
        const payload = {
          ToolingId: doc.formData.ToolingId,
          ToolingSetupType: doc.formData.ToolingSetupType,
          EqId: doc.formData.EqId,
          OperatedBy: doc.$store.state.UserId,
          OperatedAt: doc.$moment().format("YYYY-MM-DD HH:mm:ss"),
          Memo: doc.formData.Memo || "",
        };
        doc.$http.post("/api/ToolingMgmt/CreateToolingSetupRecord", JSON.stringify(payload)).then(res => {
          doc.edit_loading = false;
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.editVisible = false;
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        }).catch(() => {
          doc.edit_loading = false;
        });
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
  },
}
</script>

<style scoped>
</style>
