<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.工具上下机')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.WorkCenterId" :placeholder="$t('UI.生产中心')" clearable filterable>
              <el-option v-for="item in areaWorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.ToolingSetupType" :placeholder="$t('UI.装卸类型')" clearable filterable>
              <el-option v-for="item in ToolingSetupTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <tooling-select v-model="searchData.ToolingId" need-setup-only></tooling-select>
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
      <el-tabs v-if="AreaList.length > 0" v-model="activeAreaId" @tab-change="onAreaTabChange">
        <el-tab-pane v-for="area in AreaList" :key="area.AreaId" :label="area.AreaName" :name="String(area.AreaId)" />
      </el-tabs>
      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table :height="tableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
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
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" header-align="center" width="200">
            <template #default="{row}">
              <div class="table-set-btn">
                <el-button text @click="handleView(row)" class="table-btn">{{ $t("UI.查看") }}</el-button>
                <el-button text @click="handleEnd(row)" class="table-btn" v-if="canEnd(row)" :disabled="DisabledBtn(suffix+'Add')">{{ getEndButtonText(row) }}</el-button>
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
      <el-form ref="form" :model="formData" label-width="110px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.装卸类型') + ':'" prop="ToolingSetupType">
              <el-select v-model="formData.ToolingSetupType" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="item in ToolingSetupTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterId">
              <el-select v-if="canEdit" v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.请选择')" @change="onFormWorkCenterChange">
                <el-option v-for="item in areaWorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
              <el-input v-else :model-value="formData.WorkCenterName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.生产单元') + ':'" prop="WorkUnitId">
              <el-select v-if="canEdit" v-model="formData.WorkUnitId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
              </el-select>
              <el-input v-else :model-value="formData.WorkUnitName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.模具编码') + ':'" prop="ToolingId">
              <tooling-select v-if="canEdit" v-model="formData.ToolingId" :name="formData.ToolingCode" need-setup-only :placeholder="$t('UI.请选择')"></tooling-select>
              <el-input v-else :model-value="formData.ToolingCode" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="!canEdit">
            <el-form-item :label="$t('UI.开始操作员') + ':'">
              <el-input :model-value="formData.BeginByName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="!canEdit">
            <el-form-item :label="$t('UI.开始时间') + ':'">
              <el-input :model-value="formatDateTime(formData.BeginAt)" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="!canEdit">
            <el-form-item :label="$t('UI.结束操作员') + ':'">
              <el-input :model-value="formData.EndByName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="!canEdit">
            <el-form-item :label="$t('UI.结束时间') + ':'">
              <el-input :model-value="formatDateTime(formData.EndAt)" disabled />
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
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ canEdit ? $t("UI.取消") : $t("UI.关闭") }}</el-button>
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
      activeAreaId: "",
      searchData: {
        QuickKeyword: "",
        WorkCenterId: "",
        ToolingSetupType: "",
        ToolingId: "",
        DataRangeList: null,
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        ToolingSetupType: [
          { required: true, message: this.$t('UI.请选择装卸类型'), trigger: "change" }
        ],
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
        WorkUnitId: [
          { required: true, message: this.$t('UI.请选择生产单元'), trigger: "change" }
        ],
        ToolingId: [
          { required: true, message: this.$t('UI.请选择工具'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      ToolingSetupTypeList: [],
      AreaList: [],
      WorkCenterList: [],
      WorkUnitList: [],
    }
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0;
      return this.$store.state.maxTableHeight - offset;
    },
    setupTypeValue() {
      const item = this.ToolingSetupTypeList.find(t => t.EnumString === 'Setup');
      return item ? item.EnumValue : 1;
    },
    teardownTypeValue() {
      const item = this.ToolingSetupTypeList.find(t => t.EnumString === 'Teardown');
      return item ? item.EnumValue : 2;
    },
    areaWorkCenterList() {
      if (!this.activeAreaId) return [];
      return (this.WorkCenterList || []).filter(
        a => String(a.AreaId) === String(this.activeAreaId)
      );
    },
  },
  async mounted() {
    await this.loadColumns();
    this.getToolingSetupTypeList();
    await Promise.all([this.initAreaList(), this.initWorkCenterList()]);
    if (this.AreaList.length > 0 && !this.activeAreaId) {
      this.activeAreaId = String(this.AreaList[0].AreaId);
    }
    this.getData();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    formatDateTime(val) {
      if (!val) return "";
      const m = this.$moment(val);
      return m.isValid() ? m.format("YYYY-MM-DD HH:mm:ss") : val;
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
    initAreaList() {
      return new Promise((resolve) => {
        const sortFilter = {
          sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
          filterConditions: [
          { FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' },
            {
              FieldName: "SiteId",
              FieldValues: [this.$store.state.defaultSiteId],
              Operator: "Equals",
            },
          ],
        };
        this.$http.post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.AreaList = res.data.Collection || [];
            if (this.AreaList.length > 0) {
              this.activeAreaId = String(this.AreaList[0].AreaId);
            }
          }
          resolve();
        }).catch(() => resolve());
      });
    },
    initWorkCenterList() {
      return new Promise((resolve) => {
        this.$http.post("/api/FactoryModel/GetWorkCenterList", JSON.stringify({
          sortConditions: [{ FieldName: "WorkCenterCode", Operator: "ASC" }],
        })).then(res => {
          if (res.status == 200) {
            this.WorkCenterList = res.data.Collection || [];
          }
          resolve();
        }).catch(() => resolve());
      });
    },
    loadWorkUnitList(workCenterId) {
      this.WorkUnitList = [];
      if (!workCenterId) return;
      this.$http.post("/api/FactoryModel/GetWorkUnitList", JSON.stringify({
        sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
        filterConditions: [
          { FieldName: "WorkCenterId", FieldValues: [workCenterId], Operator: "Equals" }
        ]
      })).then(res => {
        if (res.status == 200) {
          this.WorkUnitList = res.data.Collection || [];
          if (this.WorkUnitList.length === 1) {
            this.formData.WorkUnitId = this.WorkUnitList[0].WorkUnitId;
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onFormWorkCenterChange(val) {
      this.formData.WorkUnitId = "";
      this.loadWorkUnitList(val);
    },
    canEnd(row) {
      return !row.EndAt;
    },
    getEndButtonText(row) {
      if (row.ToolingSetupType == this.teardownTypeValue) {
        return this.$t('UI.结束下模');
      }
      return this.$t('UI.结束上模');
    },
    fetchLatestSetupRecord({ toolingId, workCenterId } = {}) {
      const filterConditions = [];
      if (toolingId) {
        filterConditions.push({ FieldName: "ToolingId", FieldValues: [toolingId], Operator: "Equals" });
      }
      if (workCenterId) {
        filterConditions.push({ FieldName: "WorkCenterId", FieldValues: [workCenterId], Operator: "Equals" });
      }
      const sortFilter = {
        sortConditions: [
          { FieldName: "BeginAt", Operator: "DESC" },
          { FieldName: "ToolingOpRecordId", Operator: "DESC" }
        ],
        pageCondition: { PageIndex: 1, PageSize: 1 },
        filterConditions
      };
      return this.$http.post("/api/ToolingMgmt/GetToolingSetupRecordList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const collection = res.data.Collection || [];
          return collection.length > 0 ? collection[0] : null;
        }
        return null;
      });
    },
    async validateBeforeSave(formData) {
      // 中心最近一条 / 模具最近一条 / 该模具在该中心最近一条
      const [latestOnCenter, latestOfTool, latestToolOnCenter] = await Promise.all([
        this.fetchLatestSetupRecord({ workCenterId: formData.WorkCenterId }),
        this.fetchLatestSetupRecord({ toolingId: formData.ToolingId }),
        this.fetchLatestSetupRecord({
          toolingId: formData.ToolingId,
          workCenterId: formData.WorkCenterId,
        }),
      ]);
      if (latestOnCenter && !latestOnCenter.EndAt) {
        return this.$t('UI.该生产中心有未结束的记录，请先结束');
      }
      if (latestOfTool && !latestOfTool.EndAt && String(latestOfTool.WorkCenterId) !== String(formData.WorkCenterId)) {
        return this.$t('UI.该模具有未结束的记录，请先结束');
      }
      if (formData.ToolingSetupType == this.setupTypeValue) {
        if (latestOnCenter && latestOnCenter.ToolingSetupType == this.setupTypeValue) {
          return this.$t('UI.该生产中心已有模具上模，请先下模');
        }
        if (latestOfTool && latestOfTool.ToolingSetupType == this.setupTypeValue) {
          return this.$t('UI.该模具已上模，请先下模');
        }
      }
      if (formData.ToolingSetupType == this.teardownTypeValue) {
        // 按「该模具在该中心」最近一条判断，避免被同中心其它模具后续记录挡住
        if (!latestToolOnCenter || latestToolOnCenter.ToolingSetupType != this.setupTypeValue) {
          return this.$t('UI.该模具未在该生产中心上模，无法下模');
        }
        if (!latestToolOnCenter.EndAt) {
          return this.$t('UI.该生产中心有未结束的记录，请先结束');
        }
      }
      return null;
    },
    onAreaTabChange() {
      this.searchData.WorkCenterId = "";
      this.searchData.PageIndex = 1;
      this.getData();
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
      this.searchData.WorkCenterId = "";
      this.searchData.ToolingSetupType = "";
      this.searchData.ToolingId = "";
      this.searchData.DataRangeList = null;
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.WorkCenterId = "";
      this.searchData.ToolingSetupType = "";
      this.searchData.ToolingId = "";
      this.searchData.DataRangeList = null;
      this.refreshSearch();
    },
    getData() {
      if (!this.activeAreaId) {
        this.tableData = [];
        this.TotalCount = 0;
        return;
      }
      const sortFilter = {
        sortConditions: [{ FieldName: "BeginAt", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      const filters = [
        {
          FieldName: "AreaId",
          FieldValues: [Number(this.activeAreaId)],
          Operator: "Equals"
        }
      ];
      if (!this.searchData.QuickKeyword || this.searchData.QuickKeyword === "") {
        if (this.searchData.WorkCenterId) {
          filters.push({
            FieldName: "WorkCenterId",
            FieldValues: [this.searchData.WorkCenterId],
            Operator: "Equals"
          });
        }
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
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({
            FieldName: "BeginAt",
            FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")],
            Operator: "IsGreaterThanOrEqaulTo"
          });
          filters.push({
            FieldName: "BeginAt",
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
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loading = false;
      });
    },
    handleAdd() {
      if (!this.activeAreaId) {
        this.$message.warning(this.$t('UI.请选择区域'));
        return;
      }
      if (!this.areaWorkCenterList.length) {
        this.$message.warning(this.$t('UI.没有生产中心'));
        return;
      }
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false;
      this.dialogName = this.$t('UI.新增');
      const onlyCenter = this.areaWorkCenterList.length === 1 ? this.areaWorkCenterList[0].WorkCenterId : "";
      this.WorkUnitList = [];
      this.$nextTick(() => {
        this.formData = {
          ToolingSetupType: this.setupTypeValue,
          WorkCenterId: onlyCenter,
          WorkUnitId: "",
          ToolingId: "",
          Memo: "",
        };
        if (onlyCenter) {
          this.loadWorkUnitList(onlyCenter);
        }
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    handleEnd(row) {
      const doc = this;
      this.$confirm(this.$t("UI.确定结束该记录，是否继续?"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        doc.$http.post("/api/ToolingMgmt/EndToolingSetup?id=" + row.ToolingOpRecordId + "&userId=" + doc.$store.state.UserId).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    handleView(row) {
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
          WorkUnitId: doc.formData.WorkUnitId,
          BeginBy: doc.$store.state.UserId,
          Memo: doc.formData.Memo || "",
        };
        doc.$http.post("/api/ToolingMgmt/StartToolingSetup", JSON.stringify(payload)).then(res => {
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
