<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.抽样方案')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.设计') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox>
              <!-- <el-checkbox label="300" class="checkItem-status checkItem-status-purple">{{ $t('UI.发布') }}</el-checkbox> -->
              <el-checkbox label="500" class="checkItem-status checkItem-status-gray">{{ $t('UI.废止') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SamplingPlanNo" :placeholder="$t('UI.抽样方案编号')" clearable />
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
              <div
                v-if="col.cellType === 'samplingPlanStatus'"
                :class="getStatusTagClass(row.SamplingPlanStatus)"
                class="tag-status"
              >{{ getSamplingPlanStatusText(row.SamplingPlanStatus) }}</div>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)"  >{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="ReleaseVisiable(row)" @click="release($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnReleaseVisiable(row)" @click="unrelease($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤销发布') }}</el-button> -->
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsolete($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.废止') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="font-size:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <el-dialog class="dialog-large" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="130px" :rules="ruleForm" v-loading="loadingEdit">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.抽样方案编号')" prop="SamplingPlanNo">
              <el-input v-model="formData.SamplingPlanNo" :disabled="!canEdit" autocomplete="off" maxlength="25" :placeholder="$t('UI.编号')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <div class="insp-level-tabs-wrap">
        <el-button v-if="canEdit" class="aql-add-tab-btn" @click="addAqlColumn(activeInspLevel)">{{ $t('UI.添加AQL列') }}</el-button>
        <el-tabs v-model="activeInspLevel" class="insp-level-tabs">
          <el-tab-pane v-for="item in InspLevelList" :key="item.EnumValue" :name="String(item.EnumValue)">
            <template #label>
              <span class="insp-tab-label">
                {{ item.DisplayName }}
                <span v-if="getLevelDetailCount(item.EnumValue) > 0" class="insp-tab-badge">{{ getLevelDetailCount(item.EnumValue) }}</span>
              </span>
            </template>

            <el-table v-loading="loadingEdit" :data="getMatrixRows(item.EnumValue)" border class="table matrix-table" header-cell-class-name="table-header" :max-height="400">
              <el-table-column :label="$t('UI.批量下限')" min-width="100" header-align="center" align="center">
                <template #default="{ row }">
                  <el-input-number :disabled="!canEdit" v-model="row.LotSizeMin" :min="0" :controls="false" style="width:100%"></el-input-number>
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.批量上限')" min-width="100" header-align="center" align="center">
                <template #default="{ row }">
                  <el-input-number :disabled="!canEdit" v-model="row.LotSizeMax" :min="0" :controls="false" style="width:100%"></el-input-number>
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.样本数量')" min-width="100" header-align="center" align="center">
                <template #default="{ row }">
                  <el-input-number :disabled="!canEdit" v-model="row.SampleSize" :min="0" :controls="false" style="width:100%"></el-input-number>
                </template>
              </el-table-column>

              <el-table-column v-for="(col, colIndex) in getMatrixAqlColumns(item.EnumValue)" :key="col.key" header-align="center" align="center" min-width="160">
                <template #header>
                  <div class="aql-header">
                    <el-input-number v-model="col.value" :disabled="!canEdit" :min="0" :controls="false" class="aql-header-input" :placeholder="$t('UI.AQL值')"></el-input-number>
                    <el-button v-if="canEdit" circle icon="el-icon-close" size="small" class="aql-header-btn" @click="removeAqlColumn(item.EnumValue, colIndex)"></el-button>
                  </div>
                </template>
                <el-table-column label="Ac" min-width="80" header-align="center" align="center">
                  <template #default="{ row }">
                    <el-input-number :disabled="!canEdit" v-model="row.cells[col.key].AcceptPoint" :min="0" :controls="false" style="width:100%"></el-input-number>
                  </template>
                </el-table-column>
                <el-table-column label="Re" min-width="80" header-align="center" align="center">
                  <template #default="{ row }">
                    <el-input-number :disabled="!canEdit" v-model="row.cells[col.key].RejectPoint" :min="0" :controls="false" style="width:100%"></el-input-number>
                  </template>
                </el-table-column>
              </el-table-column>

              <el-table-column width="55" align="center" fixed="right">
                <template #header>
                  <el-tooltip :content="$t('UI.添加明细')" placement="top">
                    <el-button circle icon="el-icon-plus" size="small" :disabled="!canEdit" @click="addMatrixRow(item.EnumValue)"></el-button>
                  </el-tooltip>
                </template>
                <template #default="{ $index }">
                  <el-button circle icon="el-icon-delete" size="small" :disabled="!canEdit" @click="removeMatrixRow(item.EnumValue, $index)"></el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>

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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/samplingPlan'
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
  name: "SamplingPlan",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: "QCM.SamplingPlan.",
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: "",
      searchData: {
        QuickKeyword: "",
        SamplingPlanNo: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      formData: {},
      ruleForm: {
        SamplingPlanNo: [{ required: true, message: this.$t('UI.请输入抽样方案编号'), trigger: "change" }]
      },
      editVisible: false,
      loadingEdit: false,
      InspLevelList: [],
      CheckListList: ["100", "200", "300"],
      SamplingPlanStatusMap: {
        100: "UI.设计",
        200: "UI.审核",
        300: "UI.发布",
        500: "UI.废止"
      },
      SamplingPlanStatusClassMap: {
        100: "tag-status-green",
        200: "tag-status-blue",
        300: "tag-status-purple",
        500: "tag-status-gray"
      },
      activeInspLevel: "",
      detailMatrix: {},
      aqlKeySeq: 1
    };
  },
  async mounted() {
    await this.loadColumns();
    this.getData();
    this.getInspLevelList();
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
    getSamplingPlanStatusText(status) {
      const key = this.SamplingPlanStatusMap[status] || this.SamplingPlanStatusMap[String(status)];
      return key ? this.$t(key) : "";
    },
    getStatusTagClass(status) {
      return this.SamplingPlanStatusClassMap[status] || this.SamplingPlanStatusClassMap[String(status)] || "";
    },
    isStatus(row, status) {
      return row.SamplingPlanStatus == status || row.SamplingPlanStatus == String(status);
    },
    EditVisiable(row) {
      return this.isStatus(row, 100);
    },
    DeleteVisiable(row) {
      return this.isStatus(row, 100);
    },
    CheckVisiable(row) {
      return this.isStatus(row, 100);
    },
    UnCheckVisiable(row) {
      return this.isStatus(row, 200);
    },
    ReleaseVisiable(row) {
      return this.isStatus(row, 200);
    },
    UnReleaseVisiable(row) {
      return this.isStatus(row, 300);
    },
    ObsoleteVisiable(row) {
      return this.isStatus(row, 200);
    },
    levelKey(level) {
      return String(level);
    },
    createEmptyMatrix() {
      return { aqlColumns: [], rows: [] };
    },
    nextAqlKey() {
      const key = `aql_${this.aqlKeySeq}`;
      this.aqlKeySeq += 1;
      return key;
    },
    createEmptyCell(detailId) {
      return {
        AcceptPoint: undefined,
        RejectPoint: undefined,
        SamplingPlanDetailId: detailId || 0
      };
    },
    ensureMatrix(level) {
      const key = this.levelKey(level);
      if (!this.detailMatrix[key]) {
        this.detailMatrix[key] = this.createEmptyMatrix();
      }
      return this.detailMatrix[key];
    },
    getMatrixRows(level) {
      return this.ensureMatrix(level).rows;
    },
    getMatrixAqlColumns(level) {
      return this.ensureMatrix(level).aqlColumns;
    },
    ensureCell(row, aqlKey) {
      if (!row.cells) {
        row.cells = {};
      }
      if (!row.cells[aqlKey]) {
        row.cells[aqlKey] = this.createEmptyCell();
      }
      return row.cells[aqlKey];
    },
    isCellFilled(cell) {
      if (!cell) return false;
      return cell.AcceptPoint !== "" && cell.AcceptPoint != null
        && cell.RejectPoint !== "" && cell.RejectPoint != null;
    },
    initDetailMatrix(details) {
      const matrix = {};
      (this.InspLevelList || []).forEach((item) => {
        matrix[this.levelKey(item.EnumValue)] = this.createEmptyMatrix();
      });

      const list = details || [];
      const levelAqlMap = {};

      list.forEach((item) => {
        const key = this.levelKey(item.InspLevel);
        if (!matrix[key]) {
          matrix[key] = this.createEmptyMatrix();
        }
        if (!levelAqlMap[key]) {
          levelAqlMap[key] = new Map();
        }
        const aqlNum = Number(item.AqlValue);
        const aqlKeyInMap = Number.isNaN(aqlNum) ? String(item.AqlValue) : aqlNum;
        if (!levelAqlMap[key].has(aqlKeyInMap)) {
          const colKey = this.nextAqlKey();
          levelAqlMap[key].set(aqlKeyInMap, colKey);
          matrix[key].aqlColumns.push({
            key: colKey,
            value: Number.isNaN(aqlNum) ? item.AqlValue : aqlNum
          });
        }
      });

      Object.keys(levelAqlMap).forEach((key) => {
        matrix[key].aqlColumns.sort((a, b) => Number(a.value) - Number(b.value));
      });

      const rowMap = {};
      list.forEach((item) => {
        const key = this.levelKey(item.InspLevel);
        const rowId = [item.LotSizeMin, item.LotSizeMax, item.SampleSize].join('|');
        const mapKey = `${key}__${rowId}`;
        if (!rowMap[mapKey]) {
          const cells = {};
          matrix[key].aqlColumns.forEach((col) => {
            cells[col.key] = this.createEmptyCell();
          });
          const row = {
            LotSizeMin: item.LotSizeMin,
            LotSizeMax: item.LotSizeMax,
            SampleSize: item.SampleSize,
            cells
          };
          rowMap[mapKey] = row;
          matrix[key].rows.push(row);
        }
        const aqlNum = Number(item.AqlValue);
        const aqlKeyInMap = Number.isNaN(aqlNum) ? String(item.AqlValue) : aqlNum;
        const colKey = levelAqlMap[key].get(aqlKeyInMap);
        if (colKey) {
          // 同等级同批量行同 AQL：后写覆盖（合并）
          rowMap[mapKey].cells[colKey] = {
            AcceptPoint: item.AcceptPoint,
            RejectPoint: item.RejectPoint,
            SamplingPlanDetailId: item.SamplingPlanDetailId || 0
          };
        }
      });

      Object.keys(matrix).forEach((key) => {
        matrix[key].rows.sort((a, b) => {
          const minDiff = Number(a.LotSizeMin) - Number(b.LotSizeMin);
          if (minDiff !== 0) return minDiff;
          return Number(a.LotSizeMax) - Number(b.LotSizeMax);
        });
      });

      this.detailMatrix = matrix;
      if (this.InspLevelList.length > 0) {
        this.activeInspLevel = this.levelKey(this.InspLevelList[0].EnumValue);
      }
    },
    assembleLevelDetails(level) {
      const matrix = this.detailMatrix[this.levelKey(level)];
      if (!matrix) return [];
      const result = [];
      const inspLevel = Number(level);
      matrix.rows.forEach((row) => {
        matrix.aqlColumns.forEach((col) => {
          const cell = row.cells && row.cells[col.key];
          if (!this.isCellFilled(cell)) return;
          if (col.value === "" || col.value == null) return;
          result.push({
            SamplingPlanDetailId: cell.SamplingPlanDetailId || 0,
            SamplingPlanId: this.formData.SamplingPlanId || 0,
            InspLevel: inspLevel,
            LotSizeMin: row.LotSizeMin,
            LotSizeMax: row.LotSizeMax,
            SampleSize: row.SampleSize,
            AqlValue: col.value,
            AcceptPoint: cell.AcceptPoint,
            RejectPoint: cell.RejectPoint
          });
        });
      });
      return result;
    },
    assembleDetails() {
      let list = [];
      (this.InspLevelList || []).forEach((item) => {
        list = list.concat(this.assembleLevelDetails(item.EnumValue));
      });
      // 兜底：若有未在枚举中的等级数据也一并带上
      Object.keys(this.detailMatrix || {}).forEach((key) => {
        if ((this.InspLevelList || []).some((item) => this.levelKey(item.EnumValue) === key)) return;
        list = list.concat(this.assembleLevelDetails(key));
      });
      return list;
    },
    getLevelDetailCount(level) {
      const matrix = this.detailMatrix[this.levelKey(level)];
      return matrix && matrix.rows ? matrix.rows.length : 0;
    },
    addAqlColumn(level) {
      const matrix = this.ensureMatrix(level);
      const key = this.nextAqlKey();
      matrix.aqlColumns.push({ key, value: undefined });
      matrix.rows.forEach((row) => {
        this.ensureCell(row, key);
      });
    },
    removeAqlColumn(level, colIndex) {
      const matrix = this.ensureMatrix(level);
      const col = matrix.aqlColumns[colIndex];
      if (!col) return;
      matrix.aqlColumns.splice(colIndex, 1);
      matrix.rows.forEach((row) => {
        if (row.cells) {
          delete row.cells[col.key];
        }
      });
    },
    addMatrixRow(level) {
      const matrix = this.ensureMatrix(level);
      const cells = {};
      matrix.aqlColumns.forEach((col) => {
        cells[col.key] = this.createEmptyCell();
      });
      matrix.rows.push({
        LotSizeMin: undefined,
        LotSizeMax: undefined,
        SampleSize: undefined,
        cells
      });
    },
    removeMatrixRow(level, rowIndex) {
      const matrix = this.ensureMatrix(level);
      matrix.rows.splice(rowIndex, 1);
    },
    check(index, row) {
      const doc = this;
      doc.$confirmCheckMsg(function () {
        const url = "/api/QualityMgmt/ReviewSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.审核成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    uncheck(index, row) {
      const doc = this;
      doc.$confirmUnCheckMsg(function () {
        const url = "/api/QualityMgmt/UnReviewSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.撤销审核成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    release(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.确定要发布吗？"), doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        const url = "/api/QualityMgmt/releaseSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.发布成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    unrelease(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.确定要撤销发布吗？"), doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        const url = "/api/QualityMgmt/UnreleaseSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.撤销发布成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    obsolete(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.废止") + "?", doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        const url = "/api/QualityMgmt/ObsoleteSamplingPlan";
        const user = doc.$store.state.UserId;
        doc.$http.get(url, { id: row.SamplingPlanId, userId: user }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.废止") + doc.$t("UI.成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    getInspLevelList() {
      this.$http.post("/api/QualityMgmt/GetInspLevelList").then((res) => {
        if (res.status === 200) {
          this.InspLevelList = res.data;
          if (!this.activeInspLevel && this.InspLevelList.length > 0) {
            this.activeInspLevel = this.levelKey(this.InspLevelList[0].EnumValue);
          }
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
      this.searchData.SamplingPlanNo = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.SamplingPlanNo = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SamplingPlanId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.SamplingPlanNo && this.searchData.SamplingPlanNo !== "") {
          filters.push({
            FieldName: "SamplingPlanNo",
            FieldValues: [this.searchData.SamplingPlanNo],
            Operator: "Contains"
          });
        }
        if (this.CheckListList.length > 0) {
          filters.push({
            FieldName: "SamplingPlanStatus",
            FieldValues: this.CheckListList,
            Operator: "Or"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/QualityMgmt/GetSamplingPlanList", JSON.stringify(sortFilter))
          .then((res) => {
            this.loading = false;
            if (res.status === 200) {
              const result = res.data;
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection || [];
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
          .catch(() => {
            this.loading = false;
          });
      }
    },
    show(index, row) {
      this.canEdit = false;
      this.dialogName = this.$t("UI.查看");
      this.editVisible = true;
      this.loadingEdit = true
      this.getById(row);
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.loadingEdit = false
      this.dialogName = this.$t("UI.新增");
      this.formData = {
        SamplingPlanNo: "",
        SamplingPlanStatus: "100",
        Memo: "",
        SamplingPlanDetail: []
      };
      this.initDetailMatrix([]);
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      this.loadingEdit = true
      this.getById(row);
    },
    getById(row) {
      const doc = this;
      this.$http.get("/api/QualityMgmt/GetSamplingPlanById", { id: row.SamplingPlanId }).then((res) => {
        this.loadingEdit = false
        if (res.status === 200) {
          const result = res.data;
          if (!result.SamplingPlanDetail) {
            result.SamplingPlanDetail = [];
          }
          doc.formData = result;
          doc.initDetailMatrix(result.SamplingPlanDetail);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getInspLevelName(level) {
      const item = (this.InspLevelList || []).find((a) => String(a.EnumValue) === String(level));
      return item ? item.DisplayName : level;
    },
    validateDetailList() {
      const levels = Object.keys(this.detailMatrix || {});
      for (let li = 0; li < levels.length; li++) {
        const level = levels[li];
        const matrix = this.detailMatrix[level];
        if (!matrix) continue;

        const aqlValues = matrix.aqlColumns.map((c) => c.value);
        const filledAql = aqlValues.filter((v) => v !== "" && v != null);
        const uniq = new Set(filledAql.map((v) => Number(v)));
        if (uniq.size !== filledAql.length) {
          this.$message.warning(this.$t('UI.检验等级') + ` ${this.getInspLevelName(level)} ` + this.$t('UI.存在重复AQL值'));
          return false;
        }

        for (let ri = 0; ri < matrix.rows.length; ri++) {
          const row = matrix.rows[ri];
          const hasFilledCell = matrix.aqlColumns.some((col) => this.isCellFilled(row.cells && row.cells[col.key]));
          const hasAnyInput = hasFilledCell
            || (row.LotSizeMin !== "" && row.LotSizeMin != null)
            || (row.LotSizeMax !== "" && row.LotSizeMax != null)
            || (row.SampleSize !== "" && row.SampleSize != null);

          if (!hasAnyInput) continue;

          if (row.LotSizeMin === "" || row.LotSizeMin == null) {
            this.$message.warning(this.$t('UI.检验等级') + ` ${this.getInspLevelName(level)} ` + this.$t('UI.明细第') + (ri + 1) + this.$t('UI.行批量下限不能为空'));
            return false;
          }
          if (row.LotSizeMax === "" || row.LotSizeMax == null) {
            this.$message.warning(this.$t('UI.检验等级') + ` ${this.getInspLevelName(level)} ` + this.$t('UI.明细第') + (ri + 1) + this.$t('UI.行批量上限不能为空'));
            return false;
          }
          if (Number(row.LotSizeMin) > Number(row.LotSizeMax)) {
            this.$message.warning(this.$t('UI.检验等级') + ` ${this.getInspLevelName(level)} ` + this.$t('UI.明细第') + (ri + 1) + this.$t('UI.行批量下限不能大于批量上限'));
            return false;
          }
          if (row.SampleSize === "" || row.SampleSize == null) {
            this.$message.warning(this.$t('UI.检验等级') + ` ${this.getInspLevelName(level)} ` + this.$t('UI.明细第') + (ri + 1) + this.$t('UI.行样本量不能为空'));
            return false;
          }

          for (let ci = 0; ci < matrix.aqlColumns.length; ci++) {
            const col = matrix.aqlColumns[ci];
            const cell = row.cells && row.cells[col.key];
            const acEmpty = !cell || cell.AcceptPoint === "" || cell.AcceptPoint == null;
            const reEmpty = !cell || cell.RejectPoint === "" || cell.RejectPoint == null;
            if (acEmpty && reEmpty) continue;
            if (col.value === "" || col.value == null) {
              this.$message.warning(this.$t('UI.检验等级') + ` ${this.getInspLevelName(level)} ` + this.$t('UI.AQL值不能为空'));
              return false;
            }
            if (acEmpty || reEmpty) {
              this.$message.warning(this.$t('UI.检验等级') + ` ${this.getInspLevelName(level)} ` + this.$t('UI.明细第') + (ri + 1) + this.$t('UI.行') + ` AQL ${col.value} ` + this.$t('UI.接受限与拒收限需同时填写'));
              return false;
            }
          }
        }
      }
      return true;
    },
    isAqlValueFilled(val) {
      return val !== "" && val != null;
    },
    isRowHasAnyInput(row, matrix) {
      if (!row || !matrix) return false;
      const hasFilledCell = (matrix.aqlColumns || []).some((col) => this.isCellFilled(row.cells && row.cells[col.key]));
      return hasFilledCell
        || (row.LotSizeMin !== "" && row.LotSizeMin != null)
        || (row.LotSizeMax !== "" && row.LotSizeMax != null)
        || (row.SampleSize !== "" && row.SampleSize != null);
    },
    countRowValidCells(row, matrix) {
      let validCount = 0;
      (matrix.aqlColumns || []).forEach((col) => {
        const cell = row.cells && row.cells[col.key];
        if (this.isCellFilled(cell) && this.isAqlValueFilled(col.value)) {
          validCount += 1;
        }
      });
      return validCount;
    },
    countColValidCells(col, matrix) {
      let validCount = 0;
      (matrix.rows || []).forEach((row) => {
        const cell = row.cells && row.cells[col.key];
        if (this.isCellFilled(cell) && this.isAqlValueFilled(col.value)) {
          validCount += 1;
        }
      });
      return validCount;
    },
    hasDetailShell() {
      const levels = Object.keys(this.detailMatrix || {});
      for (let i = 0; i < levels.length; i++) {
        const matrix = this.detailMatrix[levels[i]];
        if (!matrix) continue;
        if ((matrix.rows && matrix.rows.length > 0) || (matrix.aqlColumns && matrix.aqlColumns.length > 0)) {
          return true;
        }
      }
      return false;
    },
    // 空行壳：存在完全空白行，且同等级已有其它有输入的行（图3）
    hasEmptyShellRows() {
      const levels = Object.keys(this.detailMatrix || {});
      for (let li = 0; li < levels.length; li++) {
        const matrix = this.detailMatrix[levels[li]];
        if (!matrix || !matrix.rows || matrix.rows.length === 0) continue;
        let hasInputRow = false;
        let hasEmptyRow = false;
        matrix.rows.forEach((row) => {
          if (this.isRowHasAnyInput(row, matrix)) hasInputRow = true;
          else hasEmptyRow = true;
        });
        if (hasInputRow && hasEmptyRow) return true;
      }
      return false;
    },
    // 未完成 AQL 列：列未填 AQL 值，或已填 AQL 值但整列没有任何有效格（图2）；图1 稀疏填法不算
    hasIncompleteAqlColumns() {
      const levels = Object.keys(this.detailMatrix || {});
      for (let li = 0; li < levels.length; li++) {
        const matrix = this.detailMatrix[levels[li]];
        if (!matrix || !matrix.aqlColumns || matrix.aqlColumns.length === 0) continue;
        const hasAnyValidInLevel = (matrix.rows || []).some((row) => this.countRowValidCells(row, matrix) > 0);
        for (let ci = 0; ci < matrix.aqlColumns.length; ci++) {
          const col = matrix.aqlColumns[ci];
          // 加了列但未填 AQL 值
          if (!this.isAqlValueFilled(col.value)) return true;
          // 已填 AQL 值，但整列无有效格，且同等级已有其它有效数据
          if (hasAnyValidInLevel && this.countColValidCells(col, matrix) === 0) return true;
        }
      }
      return false;
    },
    // 残缺行：行有部分输入，但组不出任何有效明细（只填批量等）
    hasIncompleteDetailRows() {
      const levels = Object.keys(this.detailMatrix || {});
      for (let li = 0; li < levels.length; li++) {
        const matrix = this.detailMatrix[levels[li]];
        if (!matrix) continue;
        for (let ri = 0; ri < matrix.rows.length; ri++) {
          const row = matrix.rows[ri];
          if (!this.isRowHasAnyInput(row, matrix)) continue;
          if (this.countRowValidCells(row, matrix) === 0) return true;
        }
      }
      return false;
    },
    getEmptyDetailConfirmMsg(details) {
      const detailCount = (details && details.length) || 0;
      if (detailCount === 0) {
        if (this.hasDetailShell()) {
          return this.$t('UI.抽样方案空壳明细提示');
        }
        return this.$t('UI.抽样方案无有效明细提示');
      }
      // 图3：空行壳
      if (this.hasEmptyShellRows()) {
        return this.$t('UI.抽样方案存在空行提示');
      }
      // 图2：未完成 AQL 列
      if (this.hasIncompleteAqlColumns()) {
        return this.$t('UI.抽样方案存在未完成AQL列提示');
      }
      // 残缺行（有输入但无有效格）
      if (this.hasIncompleteDetailRows()) {
        return this.$t('UI.抽样方案存在残缺明细行提示');
      }
      // 图1：各行稀疏填不同 AQL 列 —— 不提示
      return "";
    },
    doSaveSamplingPlan(details) {
      const doc = this;
      doc.formData.SamplingPlanDetail = details;
      doc.edit_loading = true;
      const url = doc.formData.SamplingPlanId
        ? "/api/QualityMgmt/UpdateSamplingPlan"
        : "/api/QualityMgmt/CreateSamplingPlan";
      doc.formData.DesignedBy = this.$store.state.UserId;
      doc.formData.DesignedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
      doc.$http
        .post(url, JSON.stringify(doc.formData))
        .then((res) => {
          doc.edit_loading = false;
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.editVisible = false;
            if (!doc.formData.SamplingPlanId) {
              doc.searchData.PageIndex = 1;
            }
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        })
        .catch(() => {
          doc.edit_loading = false;
        });
    },
    saveEdit() {
      const doc = this;
      this.$refs.form.validate((valid) => {
        if (!valid) return;
        if (this.edit_loading) return;
        if (!doc.validateDetailList()) return;

        const details = doc.assembleDetails();
        const confirmMsg = doc.getEmptyDetailConfirmMsg(details);
        if (confirmMsg) {
          doc.$confirm(confirmMsg, doc.$t('UI.提示'), {
            confirmButtonText: doc.$t('UI.确定'),
            cancelButtonText: doc.$t('UI.取消'),
            type: 'warning'
          }).then(() => {
            doc.doSaveSamplingPlan(details);
          }).catch(() => {});
          return;
        }
        doc.doSaveSamplingPlan(details);
      });
    },
    deleteRow(index, row) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/QualityMgmt/DeleteSamplingPlanById", { id: row.SamplingPlanId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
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
.insp-level-tabs-wrap {
  position: relative;
}
.aql-add-tab-btn {
  position: absolute;
  right: 0;
  top: 5px;
  z-index: 2;
}
.insp-tab-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.insp-tab-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #f56c6c;
  color: #fff;
  font-size: 11px;
  line-height: 1;
}
.aql-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.aql-header-input {
  width: 90px;
}
.aql-header-btn {
  flex-shrink: 0;
}
.matrix-table :deep(.el-input-number .el-input__inner) {
  text-align: center;
}
.matrix-table :deep(.el-input-number .el-input__wrapper) {
  padding-left: 8px;
  padding-right: 8px;
}
</style>
