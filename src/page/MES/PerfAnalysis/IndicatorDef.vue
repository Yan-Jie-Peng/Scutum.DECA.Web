<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.指标定义')"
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
            <el-input v-model="searchData.IndicatorCode" :placeholder="$t('UI.指标编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.IndicatorName" :placeholder="$t('UI.指标名称')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.IndicatorVersion" :placeholder="$t('UI.版本')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">
            {{ $t("UI.添加") }}
          </el-button>
          <el-button class="add-action-btn" @click="exportExcel" :disabled="DisabledBtn(suffix + 'Export')">
            {{ $t("UI.导出") }}
          </el-button>
        </template>
      </SearchToolbar>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table
          :height="$store.state.maxTableHeight"
          :data="tableData"
          border
          ref="multipleTable"
          header-cell-class-name="table-header"
          v-loading="loading"
        >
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
              <div
                v-if="col.cellType === 'effectiveStatus'"
                class="tag-status"
                :class="getEffectiveStatusClass(row.EffectiveStatusCode)"
              >{{ row.EffectiveStatus || '-' }}</div>
              <span
                v-else-if="col.cellType === 'timeGranularityNames'"
                :title="formatTimeGranularityNames(row.TimeGranularityNames)"
              >{{ formatTimeGranularityNames(row.TimeGranularityNames) || '-' }}</span>
              <span
                v-else-if="col.cellType === 'areaScope'"
                :title="row.AreaNames || ''"
              >{{ formatAreaScope(row) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" header-align="center" width="150">
            <template #default="{ row, $index }">
              <div class="table-set-btn">
                <el-button
                  text
                  class="table-btn"
                  @click="handleEdit($index, row)"
                  :disabled="DisabledBtn(suffix + 'Edit')"
                >
                  {{ $t("UI.编辑") }}
                </el-button>
                <el-button
                  text
                  class="table-del table-btn"
                  @click="deleteRow($index, row)"
                  :disabled="DisabledBtn(suffix + 'Delete')"
                >
                  {{ $t("UI.删除") }}
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="searchData.PageIndex"
          :page-sizes="[20, 30, 40, 50]"
          :page-size="searchData.PageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="TotalCount"
        />
      </div>
    </div>

    <el-dialog
      class="dialog-medium"
      :append-to-body="false"
      :title="dialogName"
      v-model="editVisible"
      :close-on-click-modal="false"
    >
      <el-form ref="formData" :model="formData" label-width="110px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.指标') + ':'" prop="IndicatorId">
              <el-select
                v-model="formData.IndicatorId"
                :placeholder="$t('UI.请选择')"
                filterable
                clearable
                style="width: 100%"
                :disabled="!!formData.Id || !canEdit"
                @change="onIndicatorChange"
              >
                <el-option
                  v-for="item in indicatorOptions"
                  :key="item.IndicatorId"
                  :label="indicatorLabel(item)"
                  :value="item.IndicatorId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.版本') + ':'" prop="IndicatorVersion">
              <el-input
                v-model="formData.IndicatorVersion"
                :placeholder="$t('UI.输入文本')"
                :readonly="!canEdit"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.时间维度') + ':'">
              <div class="scope-hint">{{ $t('UI.指标级配置提示') }}</div>
              <el-checkbox-group
                v-model="formData.TimeGranularities"
                :disabled="!canEdit"
              >
                <el-checkbox
                  v-for="item in timeGranularityOptions"
                  :key="item.RawValue"
                  :label="item.RawValue"
                >
                  {{ timeGranularityLabel(item) }}
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.适用区域') + ':'">
              <el-select
                v-model="formData.AreaIds"
                multiple
                filterable
                clearable
                collapse-tags
                collapse-tags-tooltip
                :placeholder="$t('UI.请选择')"
                style="width: 100%"
                :disabled="!canEdit"
              >
                <el-option
                  v-for="item in areaOptions"
                  :key="item.AreaId"
                  :label="areaLabel(item)"
                  :value="item.AreaId"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.生效开始') + ':'" prop="EffectiveFrom">
              <el-date-picker
                v-model="formData.EffectiveFrom"
                type="datetime"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                :placeholder="$t('UI.输入日期')"
                style="width: 100%"
                :disabled="!canEdit"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.生效结束') + ':'" prop="EffectiveTo">
              <el-date-picker
                v-model="formData.EffectiveTo"
                type="datetime"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                :placeholder="$t('UI.输入日期')"
                style="width: 100%"
                :disabled="!canEdit"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.计算公式') + ':'" prop="IndicatorExpr">
              <el-input
                type="textarea"
                :rows="3"
                v-model="formData.IndicatorExpr"
                :placeholder="exprPlaceholder"
                :readonly="!canEdit"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10" v-if="canEdit">
          <el-col :span="24">
            <el-form-item :label="$t('UI.可用字段') + ':'">
              <div class="expr-fields">
                <el-tag
                  v-for="field in exprFields"
                  :key="field"
                  class="expr-field-tag"
                  effect="plain"
                  @click="insertExprField(field)"
                >
                  {{ field }}
                </el-tag>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.公式定义') + ':'" prop="Description">
              <el-input
                type="textarea"
                :rows="2"
                v-model="formData.Description"
                :placeholder="$t('UI.输入文本')"
                :readonly="!canEdit"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.统计口径') + ':'" prop="IndicatorCaliber">
              <el-input
                type="textarea"
                :rows="2"
                v-model="formData.IndicatorCaliber"
                :placeholder="$t('UI.输入文本')"
                :readonly="!canEdit"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.标准值') + ':'" prop="TargetValue">
              <el-input-number
                v-model="formData.TargetValue"
                :controls="false"
                style="width: 100%"
                :disabled="!canEdit"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.报警值') + ':'" prop="WarringValue">
              <el-input-number
                v-model="formData.WarringValue"
                :controls="false"
                style="width: 100%"
                :disabled="!canEdit"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.严重值') + ':'" prop="CriticalValue">
              <el-input-number
                v-model="formData.CriticalValue"
                :controls="false"
                style="width: 100%"
                :disabled="!canEdit"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.归一化规则') + ':'" prop="NormalizeRule">
              <el-input
                type="textarea"
                :rows="2"
                v-model="formData.NormalizeRule"
                :placeholder="$t('UI.输入文本')"
                :readonly="!canEdit"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'" prop="Memo">
              <el-input
                type="textarea"
                :rows="2"
                v-model="formData.Memo"
                :placeholder="$t('UI.输入备注')"
                :readonly="!canEdit"
                maxlength="500"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="info"
            @click="saveEdit"
            :loading="edit_loading"
            v-if="canEdit"
            class="dialog-footer-sure"
          >
            {{ $t("UI.确定") }}
          </el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">
            {{ $t("UI.取消") }}
          </el-button>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/indicatorDef'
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
  name: "IndicatorDef",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: "PRF.IndicatorDef.",
      canEdit: false,
      loading: false,
      edit_loading: false,
      editVisible: false,
      dialogName: "",
      TotalCount: 0,
      tableData: [],
      indicatorOptions: [],
      timeGranularityOptions: [],
      areaOptions: [],
      formData: {},
      searchData: {
        QuickKeyword: "",
        IndicatorCode: "",
        IndicatorName: "",
        IndicatorVersion: "",
        PageIndex: 1,
        PageSize: 20
      },
      exprPlaceholder: "如 FactEq.ProductiveHours / FactEq.TotalHours",
      exprFields: [
        "FactProd.PlanQty",
        "FactProd.StdQty",
        "FactProd.OutputQty",
        "FactProd.ReworkQty",
        "FactProd.ScrapQty",
        "FactProd.QualifiedQty",
        "FactProd.UnqualifiedQty",
        "FactProd.PlanHours",
        "FactProd.RunHours",
        "FactEq.ProductiveHours",
        "FactEq.StandbyHours",
        "FactEq.UnscheduledDowntimeHours",
        "FactEq.EngineeringHours",
        "FactEq.ScheduledDowntimeHours",
        "FactEq.NonScheduledTimeHours",
        "FactEq.TotalHours",
        "FactLabor.PlanHeadCount",
        "FactLabor.ActualHeadCount",
        "FactLabor.PlanManHours",
        "FactLabor.ActualManHours",
        "FactLabor.OvertimeHours",
        "FactQuality.FinalTotalQty",
        "FactQuality.FinalQualifiedQty",
        "FactQuality.FinalDefectQty",
        "FactQuality.FaiTotalCount",
        "FactQuality.FaiQualifiedCount",
        "FactQuality.ProcessTotalCount",
        "FactQuality.ProcessQualifiedCount",
      ],
      ruleForm: {
        IndicatorId: [{ required: true, message: this.$t("UI.请选择"), trigger: "change" }],
        IndicatorVersion: [{ required: true, message: this.$t("UI.请输入文本"), trigger: "blur" }],
        IndicatorExpr: [{ required: true, message: this.$t("UI.请输入文本"), trigger: "blur" }],
        EffectiveFrom: [{ required: true, message: this.$t("UI.请选择"), trigger: "change" }],
        EffectiveTo: [{ required: true, message: this.$t("UI.请选择"), trigger: "change" }]
      }
    };
  },
  async mounted() {
    await this.loadColumns()
    this.getTimeGranularityOptions();
    this.getAreaOptions();
    this.getIndicatorOptions();
    this.getData();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    timeGranularityLabel(item) {
      if (!item) return "";
      const map = {
        Year: this.$t("UI.年"),
        Month: this.$t("UI.月"),
        Week: this.$t("UI.周"),
        Day: this.$t("UI.日"),
        WorkShift: this.$t("UI.班次")
      };
      return map[item.DisplayName] || map[item.EnumValue] || item.DisplayName || String(item.RawValue);
    },
    formatTimeGranularityNames(names) {
      if (!names) return "";
      const map = {
        Year: this.$t("UI.年"),
        Month: this.$t("UI.月"),
        Week: this.$t("UI.周"),
        Day: this.$t("UI.日"),
        WorkShift: this.$t("UI.班次")
      };
      return String(names)
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
        .map(s => map[s] || s)
        .join(",");
    },
    formatAreaScope(row) {
      if (!row) return "-";
      const count = row.AreaCount || (row.AreaIds && row.AreaIds.length) || 0;
      if (!count) return "-";
      return `${count}${this.$t("UI.个区域")}`;
    },
    areaLabel(item) {
      if (!item) return "";
      return `${item.AreaCode || ""} - ${item.AreaName || ""}`;
    },
    applyIndicatorScope(indicatorId) {
      const ind = this.indicatorOptions.find(a => a.IndicatorId === indicatorId);
      this.formData.TimeGranularities = ind && Array.isArray(ind.TimeGranularities)
        ? [...ind.TimeGranularities]
        : [];
      this.formData.AreaIds = ind && Array.isArray(ind.AreaIds)
        ? [...ind.AreaIds]
        : [];
    },
    onIndicatorChange(val) {
      if (!this.formData.Id) {
        this.applyIndicatorScope(val);
      }
    },
    getTimeGranularityOptions() {
      this.$http
        .get("/api/PerfAnalysis/GetTimeGranularityList")
        .then(res => {
          if (res.status == 200) {
            this.timeGranularityOptions = res.data || [];
          }
        })
        .catch(() => { });
    },
    getAreaOptions() {
      const sortFilter = {
        sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
        pageCondition: { PageIndex: 1, PageSize: 2000 },
        filterConditions: []
      };
      this.$http
        .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            this.areaOptions = (res.data && res.data.Collection) || [];
          }
        })
        .catch(() => { });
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
    indicatorLabel(item) {
      if (!item) return "";
      return `${item.IndicatorCode || ""} - ${item.IndicatorName || ""}`;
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
      this.searchData.IndicatorCode = "";
      this.searchData.IndicatorName = "";
      this.searchData.IndicatorVersion = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.IndicatorCode = "";
      this.searchData.IndicatorName = "";
      this.searchData.IndicatorVersion = "";
      this.refreshSearch();
    },
    getIndicatorOptions() {
      const sortFilter = {
        sortConditions: [{ FieldName: "IndicatorCode", Operator: "ASC" }],
        pageCondition: { PageIndex: 1, PageSize: 1000 },
        filterConditions: []
      };
      this.$http
        .post("/api/PerfAnalysis/GetIndicatorList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            this.indicatorOptions = (res.data && res.data.Collection) || [];
          }
        })
        .catch(() => { });
    },
    buildListFilter() {
      const filterConditions = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        filterConditions.push({
          FieldName: "IndicatorCode",
          FieldValues: [this.searchData.QuickKeyword],
          Operator: "Contains"
        });
      } else {
        if (this.searchData.IndicatorCode) {
          filterConditions.push({
            FieldName: "IndicatorCode",
            FieldValues: [this.searchData.IndicatorCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.IndicatorName) {
          filterConditions.push({
            FieldName: "IndicatorName",
            FieldValues: [this.searchData.IndicatorName],
            Operator: "Contains"
          });
        }
        if (this.searchData.IndicatorVersion) {
          filterConditions.push({
            FieldName: "IndicatorVersion",
            FieldValues: [this.searchData.IndicatorVersion],
            Operator: "Contains"
          });
        }
      }
      return filterConditions;
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: "EffectiveFrom", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        },
        filterConditions: this.buildListFilter()
      };

      this.loading = true;
      this.$http
        .post("/api/PerfAnalysis/GetIndicatorDefList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            this.TotalCount = res.data.TotalCount;
            this.tableData = (res.data.Collection || []).map((row) => {
              const status = this.resolveEffectiveStatus(row);
              return {
                ...row,
                EffectiveStatusCode: status.code,
                EffectiveStatus: status.text
              };
            });
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
        .catch(() => {
          this.loading = false;
        });
    },
    exportExcel() {
      const sortFilter = {
        sortConditions: [{ FieldName: "EffectiveFrom", Operator: "DESC" }],
        filterConditions: this.buildListFilter()
      };
      this.$http
        .post("/api/PerfAnalysis/GetIndicatorDefList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status != 200) {
            this.$message.error(this.resMessage(res));
            return;
          }
          const rows = (res.data.Collection || []).map(row => {
            const status = this.resolveEffectiveStatus(row);
            return { ...row, EffectiveStatus: status.text };
          });
          const headers = [
            this.$t("UI.指标编码"),
            this.$t("UI.指标名称"),
            this.$t("UI.版本"),
            this.$t("UI.状态"),
            this.$t("UI.计算公式"),
            this.$t("UI.公式定义"),
            this.$t("UI.备注"),
            // this.$t("UI.统计口径"),
            // this.$t("UI.生效开始"),
            // this.$t("UI.生效结束"),
            this.$t("UI.目标值"),
            this.$t("UI.报警值"),
            this.$t("UI.严重值"),
            // this.$t("UI.创建人"),
            // this.$t("UI.创建时间")
          ];
          const aoa = [headers];
          rows.forEach(row => {
            aoa.push([
              row.IndicatorCode || "",
              row.IndicatorName || "",
              row.IndicatorVersion || "",
              row.EffectiveStatus || "",
              row.IndicatorExpr || "",
              row.Description || "",
              row.Memo || "",
              // row.IndicatorCaliber || "",
              // this.normalizeDateTime(row.EffectiveFrom) || "",
              // this.normalizeDateTime(row.EffectiveTo) || "",
              row.TargetValue,
              row.WarringValue,
              row.CriticalValue,
              // row.CreatedByName || "",
              // this.normalizeDateTime(row.CreatedAt) || ""
            ]);
          });
          const sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          const excelName = this.$t("UI.指标定义") + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + ".xlsx";
          this.openDownloadDialog(this.sheet2blob(sheet), excelName);
        })
        .catch(() => { });
    },
    /** 按生效区间判断：未生效 / 生效中 / 已失效（[EffectiveFrom, EffectiveTo)） */
    resolveEffectiveStatus(row) {
      if (!row) return { code: "", text: "" };
      const from = row.EffectiveFrom ? this.$moment(row.EffectiveFrom) : null;
      const to = row.EffectiveTo ? this.$moment(row.EffectiveTo) : null;
      if (!from || !from.isValid() || !to || !to.isValid()) return { code: "", text: "" };
      const now = this.$moment();
      if (now.isBefore(from)) return { code: "pending", text: this.$t("UI.未生效") };
      if (!now.isBefore(to)) return { code: "expired", text: this.$t("UI.已失效") };
      return { code: "active", text: this.$t("UI.生效中") };
    },
    getEffectiveStatusClass(code) {
      return (
        {
          pending: "tag-status-orange",
          active: "tag-status-green",
          expired: "tag-status-gray"
        }[code] || "tag-status-gray"
      );
    },
    normalizeDateTime(value) {
      if (!value) return value;
      return String(value).replace("T", " ").substring(0, 19);
    },
    insertExprField(field) {
      if (!this.canEdit) return;
      const current = this.formData.IndicatorExpr || "";
      this.formData.IndicatorExpr = current ? `${current}${field}` : field;
    },
    deleteRow(index, row) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/PerfAnalysis/DeleteIndicatorDefById", { id: row.Id }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      this.edit_loading = false;
      this.$nextTick(() => {
        this.formData = {
          ...JSON.parse(JSON.stringify(row)),
          EffectiveFrom: this.normalizeDateTime(row.EffectiveFrom),
          EffectiveTo: this.normalizeDateTime(row.EffectiveTo),
          TimeGranularities: Array.isArray(row.TimeGranularities) ? [...row.TimeGranularities] : [],
          AreaIds: Array.isArray(row.AreaIds) ? [...row.AreaIds] : []
        };
      });
    },
    handleAdd() {
      if (!this.indicatorOptions.length) {
        this.$message.warning(this.$t("UI.请先维护指标主数据"));
        this.getIndicatorOptions();
        return;
      }
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false;
      this.dialogName = this.$t("UI.新增");
      this.$nextTick(() => {
        this.formData = {
          Id: 0,
          IndicatorId: null,
          IndicatorVersion: "",
          IndicatorExpr: "",
          Description: "",
          IndicatorCaliber: "",
          EffectiveFrom: "",
          EffectiveTo: "",
          TargetValue: 0,
          WarringValue: 0,
          CriticalValue: 0,
          NormalizeRule: "",
          Memo: "",
          TimeGranularities: [],
          AreaIds: [],
          CreatedBy: this.$store.state.UserId
        };
        if (this.$refs.formData) {
          this.$refs.formData.resetFields();
        }
      });
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) return;
        if (this.edit_loading) return;

        const from = this.formData.EffectiveFrom;
        const to = this.formData.EffectiveTo;
        if (from && to && new Date(to) <= new Date(from)) {
          this.$message.error(this.$t("UI.生效结束时间必须大于开始时间"));
          return;
        }

        const payload = {
          ...this.formData,
          IndicatorExpr: (this.formData.IndicatorExpr || "").trim(),
          IndicatorVersion: (this.formData.IndicatorVersion || "").trim(),
          Description: this.formData.Description || "",
          IndicatorCaliber: this.formData.IndicatorCaliber || "",
          NormalizeRule: this.formData.NormalizeRule || "",
          Memo: this.formData.Memo || "",
          TargetValue: this.formData.TargetValue == null ? 0 : this.formData.TargetValue,
          WarringValue: this.formData.WarringValue == null ? 0 : this.formData.WarringValue,
          CriticalValue: this.formData.CriticalValue == null ? 0 : this.formData.CriticalValue,
          TimeGranularities: Array.isArray(this.formData.TimeGranularities)
            ? [...this.formData.TimeGranularities]
            : [],
          AreaIds: Array.isArray(this.formData.AreaIds) ? [...this.formData.AreaIds] : [],
          CreatedBy: this.formData.Id
            ? this.formData.CreatedBy
            : this.$store.state.UserId
        };

        const url = payload.Id
          ? "/api/PerfAnalysis/UpdateIndicatorDef"
          : "/api/PerfAnalysis/CreateIndicatorDef";

        this.edit_loading = true;
        this.$http.post(url, JSON.stringify(payload)).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t("UI.保存成功"));
            this.editVisible = false;
            if (!payload.Id) {
              this.searchData.PageIndex = 1;
            }
            this.getIndicatorOptions();
            this.getData();
          } else {
            this.edit_loading = false;
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.edit_loading = false;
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
    }
  }
};
</script>

<style scoped>
.expr-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 140px;
  overflow: auto;
  padding: 2px 0;
}
.expr-field-tag {
  cursor: pointer;
  margin: 0;
}
.expr-field-tag:hover {
  color: #409eff;
  border-color: #409eff;
}
.scope-hint {
  width: 100%;
  margin-bottom: 6px;
  color: #909399;
  font-size: 12px;
  line-height: 1.4;
}
</style>
