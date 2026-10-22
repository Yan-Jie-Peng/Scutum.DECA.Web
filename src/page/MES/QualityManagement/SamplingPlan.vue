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
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="ReleaseVisiable(row)" @click="release($index, row)" :disabled="DisabledBtn(suffix+'Release')">{{ $t('UI.发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnReleaseVisiable(row)" @click="unrelease($index, row)" :disabled="DisabledBtn(suffix+'UnRelease')">{{ $t('UI.撤销发布') }}</el-button> -->
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsolete($index, row)" :disabled="DisabledBtn(suffix+'Obsolete')">{{ $t('UI.废止') }}</el-button>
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

    <el-dialog class="dialog-large" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="10vh">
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
        <div class="matrix-toolbar" v-if="canEdit">
          <el-button @click="addAqlColumn">{{ $t('UI.添加AQL列') }}</el-button>
        </div>
        <el-tabs v-model="activeInspLevel" class="insp-level-tabs">
          <el-tab-pane v-for="item in InspLevelList" :key="item.EnumValue" :name="String(item.EnumValue)">
            <template #label>
              <span class="insp-tab-label">
                {{ item.DisplayName }}
                <span v-if="getLevelDetailCount(item.EnumValue) > 0" class="insp-tab-badge">{{ getLevelDetailCount(item.EnumValue) }}</span>
              </span>
            </template>
          </el-tab-pane>
        </el-tabs>

        <el-table
          v-loading="loadingEdit"
          :data="lotRows"
          border
          class="table matrix-table"
          header-cell-class-name="table-header"
          height="560"
          style="width: 100%"
        >
          <el-table-column
            :label="$t('UI.批量下限')"
            min-width="120"
            :fixed="hasAqlColumns ? 'left' : false"
            header-align="center"
            align="center"
          >
            <template #default="{ row }">
              <el-input-number :disabled="!canEdit" v-model="row.LotSizeMin" :min="0" :controls="false" style="width:100%"></el-input-number>
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('UI.批量上限')"
            min-width="120"
            :fixed="hasAqlColumns ? 'left' : false"
            header-align="center"
            align="center"
          >
            <template #default="{ row }">
              <el-input-number :disabled="!canEdit" v-model="row.LotSizeMax" :min="0" :controls="false" style="width:100%"></el-input-number>
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('UI.样本数量')"
            min-width="150"
            :fixed="hasAqlColumns ? 'left' : false"
            header-align="center"
            align="center"
          >
            <template #default="{ row }">
              <div class="sample-size-cell">
                <el-input-number
                  :disabled="!canEdit"
                  v-model="ensureLevelData(row, activeInspLevel).SampleSize"
                  :min="0"
                  :controls="false"
                  class="sample-size-input"
                ></el-input-number>
                <el-button
                  v-if="canEdit"
                  circle
                  size="small"
                  icon="el-icon-document-copy"
                  :title="$t('UI.从同样本量行复制AcRe')"
                  @click="copyAcReBySameSampleSize(row)"
                ></el-button>
              </div>
            </template>
          </el-table-column>

          <el-table-column v-for="(col, colIndex) in aqlColumns" :key="col.key" header-align="center" align="center" min-width="160">
            <template #header>
              <div class="aql-header">
                <el-input-number v-model="col.value" :disabled="!canEdit" :min="0" :controls="false" class="aql-header-input" :placeholder="$t('UI.AQL值')"></el-input-number>
                <el-button v-if="canEdit" circle icon="el-icon-close" size="small" class="aql-header-btn" @click="removeAqlColumn(colIndex)"></el-button>
              </div>
            </template>
            <el-table-column label="Ac" min-width="80" header-align="center" align="center">
              <template #default="{ row }">
                <el-input-number
                  :disabled="!canEdit"
                  v-model="ensureLevelCell(row, activeInspLevel, col.key).AcceptPoint"
                  :min="0"
                  :controls="false"
                  style="width:100%"
                ></el-input-number>
              </template>
            </el-table-column>
            <el-table-column label="Re" min-width="80" header-align="center" align="center">
              <template #default="{ row }">
                <el-input-number
                  :disabled="!canEdit"
                  v-model="ensureLevelCell(row, activeInspLevel, col.key).RejectPoint"
                  :min="0"
                  :controls="false"
                  style="width:100%"
                ></el-input-number>
              </template>
            </el-table-column>
          </el-table-column>

          <el-table-column width="55" align="center" fixed="right">
            <template #header>
              <el-tooltip :content="$t('UI.添加明细')" placement="top">
                <el-button circle icon="el-icon-plus" size="small" :disabled="!canEdit" @click="addMatrixRow"></el-button>
              </el-tooltip>
            </template>
            <template #default="{ $index }">
              <el-button circle icon="el-icon-delete" size="small" :disabled="!canEdit" @click="removeMatrixRow($index)"></el-button>
            </template>
          </el-table-column>
        </el-table>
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
      aqlColumns: [],
      lotRows: [],
      aqlKeySeq: 1,
      rowKeySeq: 1
    };
  },
  computed: {
    hasAqlColumns() {
      return (this.aqlColumns || []).length > 0;
    }
  },
  watch: {
    activeInspLevel(val) {
      if (!val) return;
      (this.lotRows || []).forEach((row) => {
        this.ensureLevelData(row, val);
      });
    }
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
    nextAqlKey() {
      const key = `aql_${this.aqlKeySeq}`;
      this.aqlKeySeq += 1;
      return key;
    },
    nextRowKey() {
      const key = `row_${this.rowKeySeq}`;
      this.rowKeySeq += 1;
      return key;
    },
    createEmptyCell(detailId) {
      return {
        AcceptPoint: undefined,
        RejectPoint: undefined,
        SamplingPlanDetailId: detailId || 0
      };
    },
    createEmptyLevelData() {
      const cells = {};
      (this.aqlColumns || []).forEach((col) => {
        cells[col.key] = this.createEmptyCell();
      });
      return {
        SampleSize: undefined,
        cells
      };
    },
    ensureLevelData(row, level) {
      const key = this.levelKey(level);
      if (!row.byLevel) {
        row.byLevel = {};
      }
      if (!row.byLevel[key]) {
        row.byLevel[key] = this.createEmptyLevelData();
      }
      if (!row.byLevel[key].cells) {
        row.byLevel[key].cells = {};
      }
      (this.aqlColumns || []).forEach((col) => {
        if (!row.byLevel[key].cells[col.key]) {
          row.byLevel[key].cells[col.key] = this.createEmptyCell();
        }
      });
      return row.byLevel[key];
    },
    ensureLevelCell(row, level, aqlKey) {
      const levelData = this.ensureLevelData(row, level);
      if (!levelData.cells[aqlKey]) {
        levelData.cells[aqlKey] = this.createEmptyCell();
      }
      return levelData.cells[aqlKey];
    },
    isCellFilled(cell) {
      if (!cell) return false;
      return cell.AcceptPoint !== "" && cell.AcceptPoint != null
        && cell.RejectPoint !== "" && cell.RejectPoint != null;
    },
    isLotRangeFilled(row) {
      return (row.LotSizeMin !== "" && row.LotSizeMin != null)
        || (row.LotSizeMax !== "" && row.LotSizeMax != null);
    },
    isLevelRowHasInput(row, level) {
      const ld = row.byLevel && row.byLevel[this.levelKey(level)];
      if (!ld) return false;
      const hasFilledCell = (this.aqlColumns || []).some((col) => this.isCellFilled(ld.cells && ld.cells[col.key]));
      return hasFilledCell || (ld.SampleSize !== "" && ld.SampleSize != null);
    },
    isLotRowHasAnyInput(row) {
      if (this.isLotRangeFilled(row)) return true;
      return (this.InspLevelList || []).some((item) => this.isLevelRowHasInput(row, item.EnumValue));
    },
    lotRangeKey(min, max) {
      return `${min}|${max}`;
    },
    initDetailMatrix(details) {
      this.aqlKeySeq = 1;
      this.rowKeySeq = 1;
      this.aqlColumns = [];
      this.lotRows = [];

      const list = details || [];
      const aqlMap = new Map();
      list.forEach((item) => {
        const aqlNum = Number(item.AqlValue);
        const aqlKeyInMap = Number.isNaN(aqlNum) ? String(item.AqlValue) : aqlNum;
        if (!aqlMap.has(aqlKeyInMap)) {
          const colKey = this.nextAqlKey();
          aqlMap.set(aqlKeyInMap, colKey);
          this.aqlColumns.push({
            key: colKey,
            value: Number.isNaN(aqlNum) ? item.AqlValue : aqlNum
          });
        }
      });
      this.aqlColumns.sort((a, b) => Number(a.value) - Number(b.value));

      const rowMap = new Map();
      list.forEach((item) => {
        const rangeKey = this.lotRangeKey(item.LotSizeMin, item.LotSizeMax);
        if (!rowMap.has(rangeKey)) {
          const row = {
            rowKey: this.nextRowKey(),
            LotSizeMin: item.LotSizeMin,
            LotSizeMax: item.LotSizeMax,
            byLevel: {}
          };
          rowMap.set(rangeKey, row);
          this.lotRows.push(row);
        }
        const row = rowMap.get(rangeKey);
        const levelData = this.ensureLevelData(row, item.InspLevel);
        if (item.SampleSize !== "" && item.SampleSize != null) {
          levelData.SampleSize = item.SampleSize;
        }
        const aqlNum = Number(item.AqlValue);
        const aqlKeyInMap = Number.isNaN(aqlNum) ? String(item.AqlValue) : aqlNum;
        const colKey = aqlMap.get(aqlKeyInMap);
        if (colKey) {
          levelData.cells[colKey] = {
            AcceptPoint: item.AcceptPoint,
            RejectPoint: item.RejectPoint,
            SamplingPlanDetailId: item.SamplingPlanDetailId || 0
          };
        }
      });

      this.lotRows.sort((a, b) => {
        const minDiff = Number(a.LotSizeMin) - Number(b.LotSizeMin);
        if (minDiff !== 0) return minDiff;
        return Number(a.LotSizeMax) - Number(b.LotSizeMax);
      });

      if (this.InspLevelList.length > 0) {
        this.activeInspLevel = this.levelKey(this.InspLevelList[0].EnumValue);
      }
    },
    assembleLevelDetails(level) {
      const result = [];
      const inspLevel = Number(level);
      (this.lotRows || []).forEach((row) => {
        const levelData = row.byLevel && row.byLevel[this.levelKey(level)];
        if (!levelData) return;
        (this.aqlColumns || []).forEach((col) => {
          const cell = levelData.cells && levelData.cells[col.key];
          if (!this.isCellFilled(cell)) return;
          if (col.value === "" || col.value == null) return;
          result.push({
            SamplingPlanDetailId: cell.SamplingPlanDetailId || 0,
            SamplingPlanId: this.formData.SamplingPlanId || 0,
            InspLevel: inspLevel,
            LotSizeMin: row.LotSizeMin,
            LotSizeMax: row.LotSizeMax,
            SampleSize: levelData.SampleSize,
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
      const levelSet = new Set();
      (this.InspLevelList || []).forEach((item) => {
        levelSet.add(this.levelKey(item.EnumValue));
        list = list.concat(this.assembleLevelDetails(item.EnumValue));
      });
      // 兜底：明细里可能有未在枚举中的等级
      (this.lotRows || []).forEach((row) => {
        Object.keys(row.byLevel || {}).forEach((key) => {
          if (levelSet.has(key)) return;
          levelSet.add(key);
          list = list.concat(this.assembleLevelDetails(key));
        });
      });
      return list;
    },
    getLevelDetailCount(level) {
      return (this.lotRows || []).filter((row) => this.isLevelRowHasInput(row, level)).length;
    },
    addAqlColumn() {
      const key = this.nextAqlKey();
      this.aqlColumns.push({ key, value: undefined });
      (this.lotRows || []).forEach((row) => {
        Object.keys(row.byLevel || {}).forEach((levelKey) => {
          this.ensureLevelCell(row, levelKey, key);
        });
      });
    },
    removeAqlColumn(colIndex) {
      const col = this.aqlColumns[colIndex];
      if (!col) return;
      this.aqlColumns.splice(colIndex, 1);
      (this.lotRows || []).forEach((row) => {
        Object.keys(row.byLevel || {}).forEach((levelKey) => {
          const ld = row.byLevel[levelKey];
          if (ld && ld.cells) {
            delete ld.cells[col.key];
          }
        });
      });
    },
    addMatrixRow() {
      const row = {
        rowKey: this.nextRowKey(),
        LotSizeMin: undefined,
        LotSizeMax: undefined,
        byLevel: {}
      };
      (this.InspLevelList || []).forEach((item) => {
        this.ensureLevelData(row, item.EnumValue);
      });
      this.lotRows.push(row);
    },
    removeMatrixRow(rowIndex) {
      this.lotRows.splice(rowIndex, 1);
    },
    copyAcReBySameSampleSize(row) {
      const level = this.activeInspLevel;
      if (!row || !level) return;
      const dst = this.ensureLevelData(row, level);
      if (dst.SampleSize === "" || dst.SampleSize == null) {
        this.$message.warning(this.$t("UI.请先填写样本量"));
        return;
      }
      const sample = Number(dst.SampleSize);
      const targetLevelKey = this.levelKey(level);
      let sourceLevelData = null;

      const tryUseLevelData = (r, levelKey) => {
        if (r === row && levelKey === targetLevelKey) return false;
        const ld = r.byLevel && r.byLevel[levelKey];
        if (!ld) return false;
        if (ld.SampleSize === "" || ld.SampleSize == null) return false;
        if (Number(ld.SampleSize) !== sample) return false;
        if (!(this.aqlColumns || []).some((col) => this.isCellFilled(ld.cells && ld.cells[col.key]))) {
          return false;
        }
        sourceLevelData = ld;
        return true;
      };

      // 先找其他等级同样本量且已填 Ac/Re 的行，再找当前等级其他行
      const levels = (this.InspLevelList || []).map((item) => this.levelKey(item.EnumValue));
      const otherLevels = levels.filter((k) => k !== targetLevelKey);
      const orderedLevels = otherLevels.concat([targetLevelKey]);

      outer: for (let li = 0; li < orderedLevels.length; li++) {
        const levelKey = orderedLevels[li];
        for (let ri = 0; ri < (this.lotRows || []).length; ri++) {
          if (tryUseLevelData(this.lotRows[ri], levelKey)) break outer;
        }
      }

      if (!sourceLevelData) {
        this.$message.warning(this.$t("UI.未找到同样本量且已填AcRe的行"));
        return;
      }
      (this.aqlColumns || []).forEach((col) => {
        const sc = (sourceLevelData.cells && sourceLevelData.cells[col.key]) || this.createEmptyCell();
        dst.cells[col.key] = {
          AcceptPoint: sc.AcceptPoint,
          RejectPoint: sc.RejectPoint,
          SamplingPlanDetailId: 0
        };
      });
      this.$message.success(this.$t("UI.复制成功"));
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
      const aqlValues = (this.aqlColumns || []).map((c) => c.value);
      const filledAql = aqlValues.filter((v) => v !== "" && v != null);
      const uniq = new Set(filledAql.map((v) => Number(v)));
      if (uniq.size !== filledAql.length) {
        this.$message.warning(this.$t("UI.存在重复AQL值"));
        return false;
      }

      for (let ri = 0; ri < (this.lotRows || []).length; ri++) {
        const row = this.lotRows[ri];
        const hasAnyLevelInput = (this.InspLevelList || []).some((item) => this.isLevelRowHasInput(row, item.EnumValue));
        const hasLotInput = this.isLotRangeFilled(row);
        if (!hasAnyLevelInput && !hasLotInput) continue;

        if (row.LotSizeMin === "" || row.LotSizeMin == null) {
          this.$message.warning(this.$t("UI.明细第") + (ri + 1) + this.$t("UI.行批量下限不能为空"));
          return false;
        }
        if (row.LotSizeMax === "" || row.LotSizeMax == null) {
          this.$message.warning(this.$t("UI.明细第") + (ri + 1) + this.$t("UI.行批量上限不能为空"));
          return false;
        }
        if (Number(row.LotSizeMin) > Number(row.LotSizeMax)) {
          this.$message.warning(this.$t("UI.明细第") + (ri + 1) + this.$t("UI.行批量下限不能大于批量上限"));
          return false;
        }

        for (let li = 0; li < (this.InspLevelList || []).length; li++) {
          const levelItem = this.InspLevelList[li];
          if (!this.isLevelRowHasInput(row, levelItem.EnumValue)) continue;
          const levelData = this.ensureLevelData(row, levelItem.EnumValue);
          if (levelData.SampleSize === "" || levelData.SampleSize == null) {
            this.$message.warning(
              this.$t("UI.检验等级") + ` ${levelItem.DisplayName} ` + this.$t("UI.明细第") + (ri + 1) + this.$t("UI.行样本量不能为空")
            );
            return false;
          }
          for (let ci = 0; ci < (this.aqlColumns || []).length; ci++) {
            const col = this.aqlColumns[ci];
            const cell = levelData.cells && levelData.cells[col.key];
            const acEmpty = !cell || cell.AcceptPoint === "" || cell.AcceptPoint == null;
            const reEmpty = !cell || cell.RejectPoint === "" || cell.RejectPoint == null;
            if (acEmpty && reEmpty) continue;
            if (col.value === "" || col.value == null) {
              this.$message.warning(this.$t("UI.AQL值不能为空"));
              return false;
            }
            if (acEmpty || reEmpty) {
              this.$message.warning(
                this.$t("UI.检验等级") + ` ${levelItem.DisplayName} ` + this.$t("UI.明细第") + (ri + 1) + this.$t("UI.行")
                  + ` AQL ${col.value} ` + this.$t("UI.接受限与拒收限需同时填写")
              );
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
    countLevelRowValidCells(row, level) {
      const ld = row.byLevel && row.byLevel[this.levelKey(level)];
      if (!ld) return 0;
      let validCount = 0;
      (this.aqlColumns || []).forEach((col) => {
        const cell = ld.cells && ld.cells[col.key];
        if (this.isCellFilled(cell) && this.isAqlValueFilled(col.value)) {
          validCount += 1;
        }
      });
      return validCount;
    },
    countColValidCells(col) {
      let validCount = 0;
      (this.lotRows || []).forEach((row) => {
        (this.InspLevelList || []).forEach((item) => {
          const ld = row.byLevel && row.byLevel[this.levelKey(item.EnumValue)];
          const cell = ld && ld.cells && ld.cells[col.key];
          if (this.isCellFilled(cell) && this.isAqlValueFilled(col.value)) {
            validCount += 1;
          }
        });
      });
      return validCount;
    },
    hasDetailShell() {
      return (this.lotRows || []).length > 0 || (this.aqlColumns || []).length > 0;
    },
    hasEmptyShellRows() {
      let hasInputRow = false;
      let hasEmptyRow = false;
      (this.lotRows || []).forEach((row) => {
        if (this.isLotRowHasAnyInput(row)) hasInputRow = true;
        else hasEmptyRow = true;
      });
      return hasInputRow && hasEmptyRow;
    },
    hasIncompleteAqlColumns() {
      if (!this.aqlColumns || this.aqlColumns.length === 0) return false;
      const hasAnyValid = (this.lotRows || []).some((row) =>
        (this.InspLevelList || []).some((item) => this.countLevelRowValidCells(row, item.EnumValue) > 0)
      );
      for (let ci = 0; ci < this.aqlColumns.length; ci++) {
        const col = this.aqlColumns[ci];
        if (!this.isAqlValueFilled(col.value)) return true;
        if (hasAnyValid && this.countColValidCells(col) === 0) return true;
      }
      return false;
    },
    hasIncompleteDetailRows() {
      for (let ri = 0; ri < (this.lotRows || []).length; ri++) {
        const row = this.lotRows[ri];
        for (let li = 0; li < (this.InspLevelList || []).length; li++) {
          const level = this.InspLevelList[li].EnumValue;
          if (!this.isLevelRowHasInput(row, level)) continue;
          if (this.countLevelRowValidCells(row, level) === 0) return true;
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
          }).catch(() => { });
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
.insp-level-tabs :deep(.el-tabs__content) {
  display: none;
}
.insp-level-tabs :deep(.el-tabs__header) {
  margin-bottom: 8px;
}
.matrix-toolbar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 8px;
}
.copy-source-select {
  width: 160px;
}
.sample-size-cell {
  display: flex;
  align-items: center;
  gap: 4px;
}
.sample-size-input {
  flex: 1;
  min-width: 0;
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
.matrix-table {
  width: 100%;
}
.matrix-table :deep(.el-table__header-wrapper th.el-table-fixed-column--left),
.matrix-table :deep(.el-table__body-wrapper td.el-table-fixed-column--left),
.matrix-table :deep(.el-table__header-wrapper th.el-table-fixed-column--right),
.matrix-table :deep(.el-table__body-wrapper td.el-table-fixed-column--right) {
  background-color: #fff;
}
.matrix-table :deep(.el-table__header-wrapper th.el-table-fixed-column--left.table-header),
.matrix-table :deep(.el-table__header-wrapper th.table-header) {
  background-color: var(--el-table-header-bg-color, #f5f7fa);
}
.matrix-table :deep(.el-input-number .el-input__inner) {
  text-align: center;
}
.matrix-table :deep(.el-input-number .el-input__wrapper) {
  padding-left: 8px;
  padding-right: 8px;
}
</style>
