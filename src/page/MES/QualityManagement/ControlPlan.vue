<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.控制计划')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.设计') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox>
              <el-checkbox label="300" class="checkItem-status checkItem-status-purple">{{ $t('UI.发布') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem-status checkItem-status-gray">{{ $t('UI.废止') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.ProductId" :filters="InventoryFilters" :placeholder="$t('UI.产品')"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.ControlPlanName" :placeholder="$t('UI.控制计划名称')" clearable />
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
                v-if="col.cellType === 'controlPlanStatus'"
                :class="getStatusTagClass(row.ControlPlanStatus)"
                class="tag-status"
              >{{ getEnumText(ControlPlanStatusList, row.ControlPlanStatus) }}</div>
              <span v-else-if="col.cellType === 'controlPlanType'">{{ getEnumText(ControlPlanTypeList, row.ControlPlanType) }}</span>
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
                  <el-button text class="main-operation-button" v-show="ReleaseVisiable(row)" @click="release($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnReleaseVisiable(row)" @click="unrelease($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤销发布') }}</el-button>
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
    <el-dialog class="dialog-large" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm" v-loading="loadingEdit">
        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item :label="$t('UI.产品')" prop="ProductId">
              <inventory-select :disabled="!canEdit" v-model="formData.ProductId" :filters="InventoryFilters" :name="formData.ProductCode" :placeholder="$t('UI.请选择')" @change="onProductChange"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.控制计划版本')" prop="ControlPlanVersion">
              <el-input v-model="formData.ControlPlanVersion" :disabled="!canEdit" maxlength="10" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.控制计划名称')" prop="ControlPlanName">
              <el-input v-model="formData.ControlPlanName" :disabled="!canEdit" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.控制计划类型')" prop="ControlPlanType">
              <el-select v-model="formData.ControlPlanType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in ControlPlanTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input v-model="formData.Memo" :disabled="!canEdit" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="stage-tabs-wrap">
        <el-button v-if="canEdit" class="add-action-btn stage-add-btn" @click="openAddItemDialog">{{ $t('UI.添加') }}</el-button>
        <el-tabs v-model="activeStageIndex" class="insp-level-tabs">
          <el-tab-pane v-for="(stage, index) in ControlPlanStageList" :key="stage.EnumValue" :name="String(index)">
            <template #label>
              <span class="insp-tab-label">
                {{ stage.EnumString || stage.DisplayName }}
                <span v-if="getStageItems(stage.EnumValue).length > 0" class="insp-tab-badge">{{ getStageItems(stage.EnumValue).length }}</span>
              </span>
            </template>
            <div class="cp-item-list" v-loading="loadingEdit">
              <div v-if="!getStageItems(stage.EnumValue).length" class="cp-item-empty">{{ $t('UI.暂无数据') }}</div>
              <div v-for="item in getStageItems(stage.EnumValue)" :key="item._rowKey" class="cp-item-card">
                <div class="cp-item-body">
                  <el-row :gutter="12">
                    <el-col v-if="isIpqcStage(stage.EnumValue)" :span="6">
                      <div class="cp-item-field">
                        <span class="label">{{ $t('UI.工序') }}：</span>{{ formatProcessDisplay(item) }}
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="cp-item-field">
                        <span class="label">{{ $t('UI.特性类型') }}：</span>{{ getEnumText(CharacteristicTypeList, item.CharacteristicType) || '-' }}
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="cp-item-field">
                        <span class="label">{{ $t('UI.特性名称') }}：</span>{{ item.CharacteristicName || '-' }}
                      </div>
                    </el-col>
                  </el-row>
                  <el-row :gutter="12">
                    <el-col :span="6">
                      <div class="cp-item-field">
                        <span class="label">{{ $t('UI.规格要求') }}：</span>{{ item.Specification || '-' }}
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="cp-item-field">
                        <span class="label">{{ $t('UI.测量设备') }}：</span>{{ item.MeasurementDevice || '-' }}
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="cp-item-field">
                        <span class="label">{{ $t('UI.抽样(类型/等级/间隔/数量)') }}：</span>{{ formatSamplingDisplay(item) }}
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="cp-item-field">
                        <span class="label">{{ $t('UI.控制方法') }}：</span>{{ item.ControlMethod || '-' }}
                      </div>
                    </el-col>
                  </el-row>
                  <el-row :gutter="12">
                    <el-col :span="24">
                      <div class="cp-item-field">
                        <span class="label">{{ $t('UI.反应计划') }}：</span>{{ item.ReactionPlan || '-' }}
                      </div>
                    </el-col>
                  </el-row>
                </div>
                <div class="cp-item-actions">
                  <el-button text class="main-operation-button" @click="openEditItemDialog(item)">{{ canEdit ? $t('UI.编辑') : $t('UI.查看') }}</el-button>
                  <el-button v-if="canEdit" text class="main-operation-button" @click="removeItemByKey(item._rowKey)">{{ $t('UI.删除') }}</el-button>
                </div>
              </div>
            </div>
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
    <el-dialog class="dialog-medium" :title="itemDialogTitle" v-model="itemDialogVisible" :close-on-click-modal="false" append-to-body top="8vh">
      <el-form ref="itemForm" :model="itemFormData" label-width="120px" :disabled="!canEdit">
        <el-row :gutter="10">
          <el-col :span="12" v-if="isIpqcStage(itemFormData.ControlPlanStage)">
            <el-form-item :label="$t('UI.工艺路线')" required>
              <el-select :disabled="!canEdit || !formData.ProductId" v-model="itemFormData.RoutingId" filterable clearable :placeholder="$t('UI.请选择')" @change="onItemRoutingChange(itemFormData)">
                <el-option v-for="r in RoutingList" :key="r.RoutingId" :value="r.RoutingId" :label="formatRoutingOption(r)"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="isIpqcStage(itemFormData.ControlPlanStage)">
            <el-form-item :label="$t('UI.工序')" required>
              <el-select :disabled="!canEdit || !itemFormData.RoutingId" v-model="itemFormData.OperationId" filterable clearable :placeholder="$t('UI.请选择')" @change="onItemOperationChange(itemFormData)">
                <el-option v-for="op in (itemFormData._operationList || [])" :key="op.OperationId" :value="op.OperationId" :label="op.OperationName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.特性类型')" required>
              <el-select :disabled="!canEdit" v-model="itemFormData.CharacteristicType" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in CharacteristicTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.特性名称')" required>
              <el-input :disabled="!canEdit" v-model="itemFormData.CharacteristicName" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.规格要求')" required>
              <el-input :disabled="!canEdit" v-model="itemFormData.Specification" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.测量设备')" required>
              <el-input :disabled="!canEdit" v-model="itemFormData.MeasurementDevice" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.控制方法')" required>
              <el-input :disabled="!canEdit" v-model="itemFormData.ControlMethod" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.抽样类型')" required>
              <el-select :disabled="!canEdit" v-model="itemFormData.SamplingType" filterable clearable :placeholder="$t('UI.请选择')" @change="onSamplingTypeChange(itemFormData)">
                <el-option v-for="item in SamplingTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.样本数量')">
              <el-input-number :disabled="!canEdit || isSamplingNone(itemFormData) || isSamplingByTime(itemFormData) || isSamplingAql(itemFormData)" v-model="itemFormData.SampleSize" :min="0" :controls="false" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.检验等级')" required>
              <el-select :disabled="!canEdit" v-model="itemFormData.InspLevel" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in InspLevelList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.AQL值')">
              <el-input-number :disabled="!canEdit || !isSamplingAql(itemFormData)" v-model="itemFormData.AqlValue" :min="0" :precision="3" :controls="false" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.抽检间隔')">
              <el-input-number :disabled="!canEdit || !isSamplingByTime(itemFormData)" v-model="itemFormData.SamplingInterval" :min="0" :controls="false" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.反应计划')" required>
              <el-input :disabled="!canEdit" v-model="itemFormData.ReactionPlan" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注')">
              <el-input :disabled="!canEdit" v-model="itemFormData.Memo" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="defect-block">
        <div class="defect-block-title">{{ $t('UI.缺陷档案') }}</div>
        <el-table :data="itemFormData.ControlPlanDefect || []" border size="small" header-cell-class-name="table-header" class="defect-table">
          <el-table-column prop="DefectId" :label="$t('UI.缺陷档案')" min-width="240">
            <template #default="scope">
              <el-select :disabled="!canEdit" v-model="scope.row.DefectId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="d in DefectList" :key="d.DefectId" :value="d.DefectId" :label="d.DefectName"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="DefectSeverity" :label="$t('UI.缺陷严重度')" min-width="200">
            <template #default="scope">
              <el-select :disabled="!canEdit" v-model="scope.row.DefectSeverity" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="d in DefectSeverityList" :key="d.EnumValue" :value="d.EnumValue" :label="d.DisplayName"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" align="center">
            <template #header>
              <el-tooltip :content="$t('UI.添加明细')" placement="top">
                <el-button circle icon="el-icon-plus" size="small" :disabled="!canEdit" @click="addDefectRow(itemFormData)"></el-button>
              </el-tooltip>
            </template>
            <template #default="scope">
              <el-button circle icon="el-icon-delete" size="small" :disabled="!canEdit" @click="removeDefectRow(itemFormData, scope.$index)"></el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveItemDialog" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="itemDialogVisible = false" class="dialog-footer-cancel">{{ canEdit ? $t("UI.取消") : $t("UI.关闭") }}</el-button>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/controlPlan'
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
const IPQC_STAGE = 2000;
const SAMPLING_NONE = 0;
const SAMPLING_BY_LOT = 1;
const SAMPLING_BY_TIME = 2;
const SAMPLING_AQL = 3;
export default {
  name: "ControlPlan",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: "QCM.ControlPlan.",
      IPQC_STAGE,
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      canEdit: false,
      loading: false,
      loadingEdit: false,
      edit_loading: false,
      dialogName: "",
      searchData: {
        QuickKeyword: "",
        ProductId: "",
        ControlPlanName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      formData: {},
      ruleForm: {
        ProductId: [{ required: true, message: this.$t("UI.请选择产品"), trigger: "change" }],
        ControlPlanType: [{ required: true, message: this.$t("UI.请选择控制计划类型"), trigger: "change" }],
        ControlPlanName: [{ required: true, message: this.$t("UI.请输入控制计划名称"), trigger: "change" }],
        ControlPlanVersion: [{ required: true, message: this.$t("UI.请填写控制计划版本"), trigger: "change" }]
      },
      editVisible: false,
      activeStageIndex: "0",
      itemDialogVisible: false,
      itemDialogTitle: "",
      itemFormData: {},
      itemEditingKey: null,
      CheckListList: ["100", "200", "300"],
      ControlPlanTypeList: [],
      ControlPlanStatusList: [],
      ControlPlanStageList: [],
      CharacteristicTypeList: [],
      SamplingTypeList: [],
      InspLevelList: [],
      DefectList: [],
      DefectSeverityList: [],
      RoutingList: [],
      StatusClassMap: {
        100: "tag-status-green",
        200: "tag-status-blue",
        300: "tag-status-purple",
        500: "tag-status-gray"
      }
    };
  },
  async mounted() {
    await this.loadColumns();
    this.getData();
    this.loadEnumLists();
    this.getDefectList();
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
    getEnumText(list, val) {
      const o = (list || []).find((a) => a.EnumValue == val);
      return o ? o.DisplayName : (val == null || val === "" ? "" : val);
    },
    getStatusTagClass(status) {
      return this.StatusClassMap[status] || this.StatusClassMap[String(status)] || "";
    },
    isStatus(row, status) {
      return row.ControlPlanStatus == status || row.ControlPlanStatus == String(status);
    },
    isIpqcStage(stage) {
      return stage == IPQC_STAGE || stage == String(IPQC_STAGE);
    },
    isSamplingNone(row) {
      return row.SamplingType == SAMPLING_NONE || row.SamplingType == String(SAMPLING_NONE);
    },
    isSamplingByLot(row) {
      return row.SamplingType == SAMPLING_BY_LOT || row.SamplingType == String(SAMPLING_BY_LOT);
    },
    isSamplingByTime(row) {
      return row.SamplingType == SAMPLING_BY_TIME || row.SamplingType == String(SAMPLING_BY_TIME);
    },
    isSamplingAql(row) {
      return row.SamplingType == SAMPLING_AQL || row.SamplingType == String(SAMPLING_AQL);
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
      return this.isStatus(row, 300);
    },
    getStageItems(stage) {
      return (this.formData.ControlPlanItem || []).filter(
        (item) => item.ControlPlanStage == stage || String(item.ControlPlanStage) === String(stage)
      );
    },
    formatRoutingOption(r) {
      if (!r) return "";
      const ver = r.RoutingVersion || "";
      const name = r.RoutingName || r.RoutingCode || "";
      return ver ? `${ver} - ${name}` : name;
    },
    formatProcessDisplay(item) {
      const routing = (this.RoutingList || []).find((r) => r.RoutingId == item.RoutingId);
      const ver = routing ? (routing.RoutingVersion || "") : "";
      let opName = item.OperationName || "";
      if (!opName && item.OperationId) {
        const op = (item._operationList || []).find((o) => o.OperationId == item.OperationId);
        opName = op ? op.OperationName : "";
      }
      if (!ver && !opName) return "-";
      return `${ver || "-"} - ${opName || "-"}`;
    },
    formatSamplingDisplay(item) {
      const type = this.getEnumText(this.SamplingTypeList, item.SamplingType) || "-";
      const level = this.getEnumText(this.InspLevelList, item.InspLevel) || "-";
      const interval = item.SamplingInterval === "" || item.SamplingInterval == null ? "-" : item.SamplingInterval;
      const size = item.SampleSize === "" || item.SampleSize == null ? "-" : item.SampleSize;
      return `${type}/${level}/${interval}/${size}`;
    },
    loadEnumLists() {
      const enumApis = [
        { url: "/api/QualityMgmt/GetControlPlanTypeList", key: "ControlPlanTypeList" },
        { url: "/api/QualityMgmt/GetControlPlanStatusList", key: "ControlPlanStatusList" },
        { url: "/api/QualityMgmt/GetControlPlanStageList", key: "ControlPlanStageList" },
        { url: "/api/QualityMgmt/GetCharacteristicTypeList", key: "CharacteristicTypeList" },
        { url: "/api/QualityMgmt/GetSamplingTypeList", key: "SamplingTypeList" },
        { url: "/api/QualityMgmt/GetInspLevelList", key: "InspLevelList" },
        { url: "/api/QualityMgmt/GetDefectSeverityList", key: "DefectSeverityList" }
      ];
      enumApis.forEach((item) => {
        this.$http.post(item.url, JSON.stringify({})).then((res) => {
          if (res.status === 200) {
            this[item.key] = res.data;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    getDefectList() {
      this.$http.post("/api/QualityMgmt/GetDefectList", JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.DefectList = res.data.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    calcNextControlPlanVersion(versions) {
      let max = null;
      (versions || []).forEach((v) => {
        if (v == null || v === "") return;
        const m = String(v).trim().match(/^(\d+)\.(\d+)$/);
        if (!m) return;
        const n = parseFloat(m[1] + "." + m[2]);
        if (Number.isNaN(n)) return;
        if (max === null || n > max) max = n;
      });
      if (max === null) return "1.0";
      return (Math.round((max + 0.1) * 10) / 10).toFixed(1);
    },
    fetchNextControlPlanVersion(productId) {
      return new Promise((resolve) => {
        if (!productId) {
          resolve("1.0");
          return;
        }
        const sortFilter = {
          filterConditions: [
            { FieldName: "ProductId", FieldValues: [productId], Operator: "Equals" }
          ]
        };
        this.$http.post("/api/QualityMgmt/GetControlPlanList", JSON.stringify(sortFilter)).then((res) => {
          if (res.status === 200) {
            const list = (res.data && res.data.Collection) ? res.data.Collection : [];
            resolve(this.calcNextControlPlanVersion(list.map((a) => a.ControlPlanVersion)));
          } else {
            resolve("1.0");
          }
        }).catch(() => resolve("1.0"));
      });
    },
    isValidControlPlanVersion(ver) {
      return /^\d+\.\d$/.test(String(ver == null ? "" : ver).trim());
    },
    onProductChange(val) {
      if (!val || !val.InventoryId) {
        this.formData.ProductId = "";
        this.formData.ProductName = "";
        this.formData.ProductCode = "";
        this.RoutingList = [];
        return;
      }
      this.formData.ProductId = val.InventoryId;
      this.formData.ProductName = val.InventoryName;
      this.formData.ProductCode = val.InventoryCode;
      (this.formData.ControlPlanItem || []).forEach((item) => {
        item.RoutingId = null;
        item.OperationId = null;
        item.OperationName = "";
        item._operationList = [];
      });
      this.loadRoutingList(this.formData.ProductId);
      if (this.canEdit) {
        this.fetchNextControlPlanVersion(val.InventoryId).then((ver) => {
          this.formData.ControlPlanVersion = ver;
          this.formData.ControlPlanName = (val.InventoryName || "") + "-" + ver;
        });
      }
    },
    loadRoutingList(productId) {
      if (!productId) {
        this.RoutingList = [];
        return Promise.resolve([]);
      }
      const sortFilter = {
        filterConditions: [
          { FieldName: "ProductId", FieldValues: [productId], Operator: "Equals" },
          { FieldName: "RoutingStatus", FieldValues: ["300"], Operator: "Equals" }
        ]
      };
      return this.$http.post("/api/ProcessMgmt/GetRoutingList", JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.RoutingList = res.data.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
          this.RoutingList = [];
        }
        return this.RoutingList;
      }).catch(() => {
        this.RoutingList = [];
        return [];
      });
    },
    flattenRoutingOperations(operations) {
      const result = [];
      const seen = new Set();
      const walk = (items) => {
        if (!items || !items.length) return;
        items.forEach((item) => {
          if (item.OperationId && !seen.has(item.OperationId)) {
            seen.add(item.OperationId);
            result.push({
              OperationId: item.OperationId,
              OperationName: item.OperationName
            });
          }
          if (item.nodeList && item.nodeList.length) {
            item.nodeList.forEach((batch) => walk(batch));
          }
        });
      };
      walk(operations);
      return result;
    },
    loadOperationListForRow(row) {
      if (!row.RoutingId) {
        row._operationList = [];
        return Promise.resolve([]);
      }
      return this.$http.get("/api/ProcessMgmt/GetRoutingById", { id: row.RoutingId }).then((res) => {
        if (res.status === 200) {
          const data = res.data;
          row._operationList = this.flattenRoutingOperations(data.RoutingOperation || []);
        } else {
          this.$message.error(this.resMessage(res));
          row._operationList = [];
        }
        return row._operationList;
      }).catch(() => {
        row._operationList = [];
        return [];
      });
    },
    onItemRoutingChange(row) {
      row.OperationId = null;
      row.OperationName = "";
      this.loadOperationListForRow(row);
    },
    onItemOperationChange(row) {
      const op = (row._operationList || []).find((o) => o.OperationId == row.OperationId);
      row.OperationName = op ? op.OperationName : "";
    },
    onSamplingTypeChange(row) {
      if (this.isSamplingNone(row)) {
        row.SampleSize = 0;
        row.AqlValue = 0;
        row.SamplingInterval = 0;
      } else if (this.isSamplingByLot(row)) {
        row.AqlValue = 0;
        row.SamplingInterval = 0;
      } else if (this.isSamplingByTime(row)) {
        row.SampleSize = 0;
        row.AqlValue = 0;
      } else if (this.isSamplingAql(row)) {
        row.SampleSize = 0;
        row.SamplingInterval = 0;
      }
    },
    createItemRowKey(item) {
      if (item && item._rowKey) return item._rowKey;
      if (item && item.ControlPlanItemId) {
        return `item-${item.ControlPlanItemId}`;
      }
      return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    },
    createEmptyItem(stage) {
      return {
        _rowKey: this.createItemRowKey(),
        ControlPlanStage: stage == null || stage === "" ? null : Number(stage),
        RoutingId: null,
        OperationId: null,
        OperationName: "",
        CharacteristicType: null,
        CharacteristicName: "",
        Specification: "",
        MeasurementDevice: "",
        ControlMethod: "",
        SamplingType: SAMPLING_NONE,
        SampleSize: 0,
        InspLevel: null,
        AqlValue: 0,
        SamplingInterval: 0,
        ReactionPlan: "",
        Memo: "",
        ControlPlanDefect: [],
        _operationList: []
      };
    },
    openAddItemDialog() {
      const stage = this.ControlPlanStageList[Number(this.activeStageIndex) || 0];
      this.itemEditingKey = null;
      this.itemFormData = this.createEmptyItem(stage ? stage.EnumValue : null);
      this.itemDialogTitle = this.$t("UI.添加明细");
      this.itemDialogVisible = true;
    },
    openEditItemDialog(item) {
      this.itemEditingKey = item._rowKey;
      this.itemFormData = JSON.parse(JSON.stringify(item));
      if (!this.itemFormData.ControlPlanDefect) {
        this.itemFormData.ControlPlanDefect = [];
      }
      if (!this.itemFormData._operationList) {
        this.itemFormData._operationList = item._operationList || [];
      }
      this.itemDialogTitle = this.canEdit ? this.$t("UI.编辑明细") : this.$t("UI.查看");
      this.itemDialogVisible = true;
      if (this.isIpqcStage(this.itemFormData.ControlPlanStage) && this.itemFormData.RoutingId) {
        this.loadOperationListForRow(this.itemFormData);
      }
    },
    removeItemByKey(rowKey) {
      const list = this.formData.ControlPlanItem || [];
      const idx = list.findIndex((item) => item._rowKey === rowKey);
      if (idx > -1) {
        list.splice(idx, 1);
      }
    },
    addDefectRow(item) {
      if (!item.ControlPlanDefect) {
        item.ControlPlanDefect = [];
      }
      item.ControlPlanDefect.push({});
    },
    removeDefectRow(item, index) {
      item.ControlPlanDefect.splice(index, 1);
    },
    normalizeItems(items) {
      (items || []).forEach((item) => {
        if (!item._rowKey) {
          item._rowKey = this.createItemRowKey(item);
        }
        if (!item.ControlPlanDefect) {
          item.ControlPlanDefect = [];
        }
        if (!item._operationList) {
          item._operationList = [];
        }
      });
    },
    prepareItemsAfterLoad() {
      this.normalizeItems(this.formData.ControlPlanItem);
      if (!this.formData.ProductId) return Promise.resolve();
      return this.loadRoutingList(this.formData.ProductId).then(() => {
        const tasks = (this.formData.ControlPlanItem || [])
          .filter((item) => item.RoutingId)
          .map((item) => this.loadOperationListForRow(item));
        return Promise.all(tasks);
      });
    },
    prepareFormDataForSave() {
      const data = JSON.parse(JSON.stringify(this.formData));
      (data.ControlPlanItem || []).forEach((item) => {
        delete item._operationList;
        delete item._rowKey;
        if (!this.isIpqcStage(item.ControlPlanStage)) {
          item.RoutingId = null;
          item.OperationId = null;
          item.OperationName = null;
        }
        if (item.SampleSize == null) item.SampleSize = 0;
        if (item.AqlValue == null) item.AqlValue = 0;
        if (item.SamplingInterval == null) item.SamplingInterval = 0;
      });
      return data;
    },
    validateSingleItem(row, rowNo) {
      if (row.ControlPlanStage === "" || row.ControlPlanStage == null) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行控制阶段不能为空"));
        return false;
      }
      if (this.isIpqcStage(row.ControlPlanStage)) {
        if (!row.RoutingId) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行IPQC工艺路线不能为空"));
          return false;
        }
        if (!row.OperationId) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行IPQC工序不能为空"));
          return false;
        }
      }
      if (row.CharacteristicType === "" || row.CharacteristicType == null) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行特性类型不能为空"));
        return false;
      }
      if (!row.CharacteristicName) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行特性名称不能为空"));
        return false;
      }
      if (!row.Specification) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行规格不能为空"));
        return false;
      }
      if (!row.MeasurementDevice) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行测量设备不能为空"));
        return false;
      }
      if (!row.ControlMethod) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行控制方法不能为空"));
        return false;
      }
      if (row.SamplingType === "" || row.SamplingType == null) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行抽样类型不能为空"));
        return false;
      }
      if (this.isSamplingByLot(row) && (row.SampleSize === "" || row.SampleSize == null || row.SampleSize <= 0)) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行样本量不能为空"));
        return false;
      }
      if (this.isSamplingByTime(row) && (row.SamplingInterval === "" || row.SamplingInterval == null || row.SamplingInterval <= 0)) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行抽检间隔不能为空"));
        return false;
      }
      if (row.InspLevel === "" || row.InspLevel == null) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行检验等级不能为空"));
        return false;
      }
      if (this.isSamplingAql(row) && (row.AqlValue === "" || row.AqlValue == null)) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行AQL值不能为空"));
        return false;
      }
      if (!row.ReactionPlan) {
        this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行反应计划不能为空"));
        return false;
      }
      const defects = row.ControlPlanDefect || [];
      const defectIds = new Set();
      for (let j = 0; j < defects.length; j++) {
        const defect = defects[j];
        if (!defect.DefectId) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行请选择缺陷"));
          return false;
        }
        if (defect.DefectSeverity === "" || defect.DefectSeverity == null) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行请选择缺陷严重度"));
          return false;
        }
        if (defectIds.has(defect.DefectId)) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行缺陷不能重复"));
          return false;
        }
        defectIds.add(defect.DefectId);
      }
      return true;
    },
    validateItemList() {
      const list = this.formData.ControlPlanItem || [];
      for (let i = 0; i < list.length; i++) {
        if (!this.validateSingleItem(list[i], i + 1)) return false;
      }
      return true;
    },
    saveItemDialog() {
      if (!this.canEdit) {
        this.itemDialogVisible = false;
        return;
      }
      if (!this.isIpqcStage(this.itemFormData.ControlPlanStage)) {
        this.itemFormData.RoutingId = null;
        this.itemFormData.OperationId = null;
        this.itemFormData.OperationName = "";
        this.itemFormData._operationList = [];
      }
      if (!this.validateSingleItem(this.itemFormData, 1)) return;
      if (!this.formData.ControlPlanItem) {
        this.formData.ControlPlanItem = [];
      }
      const payload = JSON.parse(JSON.stringify(this.itemFormData));
      if (this.itemEditingKey) {
        const idx = this.formData.ControlPlanItem.findIndex((item) => item._rowKey === this.itemEditingKey);
        if (idx > -1) {
          payload._rowKey = this.itemEditingKey;
          this.formData.ControlPlanItem.splice(idx, 1, payload);
        } else {
          this.formData.ControlPlanItem.push(payload);
        }
      } else {
        this.formData.ControlPlanItem.push(payload);
      }
      this.itemDialogVisible = false;
    },
    check(index, row) {
      const doc = this;
      doc.$confirmCheckMsg(function () {
        doc.$http.get("/api/QualityMgmt/ReviewControlPlan", { id: row.ControlPlanId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/UnReviewControlPlan", { id: row.ControlPlanId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/ReleaseControlPlan", { id: row.ControlPlanId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/UnReleaseControlPlan", { id: row.ControlPlanId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/ObsoleteControlPlan", { id: row.ControlPlanId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.废止") + doc.$t("UI.成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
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
      this.searchData.ProductId = "";
      this.searchData.ControlPlanName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.ProductId = "";
      this.searchData.ControlPlanName = "";
      this.refreshSearch();
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: "ControlPlanId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      const filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.ProductId) {
          filters.push({
            FieldName: "ProductId",
            FieldValues: [this.searchData.ProductId],
            Operator: "Equals"
          });
        }
        if (this.searchData.ControlPlanName) {
          filters.push({
            FieldName: "ControlPlanName",
            FieldValues: [this.searchData.ControlPlanName],
            Operator: "Contains"
          });
        }
        if (this.CheckListList.length > 0) {
          filters.push({
            FieldName: "ControlPlanStatus",
            FieldValues: this.CheckListList,
            Operator: "Or"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http.post("/api/QualityMgmt/GetControlPlanList", JSON.stringify(sortFilter)).then((res) => {
          this.loading = false;
          if (res.status === 200) {
            const result = res.data;
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection || [];
          } else {
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.loading = false;
        });
      }
    },
    show(index, row) {
      this.canEdit = false;
      this.dialogName = this.$t("UI.查看");
      this.editVisible = true;
      this.loadingEdit = true;
      this.itemDialogVisible = false;
      this.activeStageIndex = "0";
      this.getById(row);
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.loadingEdit = false;
      this.dialogName = this.$t("UI.新增");
      this.RoutingList = [];
      this.itemDialogVisible = false;
      this.activeStageIndex = "0";
      this.formData = {
        ProductId: "",
        ProductName: "",
        ProductCode: "",
        ControlPlanType: null,
        ControlPlanName: "",
        ControlPlanVersion: "",
        ControlPlanStatus: "100",
        Memo: "",
        ControlPlanItem: []
      };
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      this.loadingEdit = true;
      this.itemDialogVisible = false;
      this.activeStageIndex = "0";
      this.getById(row);
    },
    getById(row) {
      const doc = this;
      this.$http.get("/api/QualityMgmt/GetControlPlanById", { id: row.ControlPlanId }).then((res) => {
        if (res.status === 200) {
          doc.formData = res.data;
          if (!doc.formData.ControlPlanItem) {
            doc.formData.ControlPlanItem = [];
          }
          doc.prepareItemsAfterLoad().finally(() => {
            doc.loadingEdit = false;
          });
        } else {
          doc.loadingEdit = false;
          doc.$message.error(doc.resMessage(res));
        }
      }).catch(() => {
        doc.loadingEdit = false;
      });
    },
    saveEdit() {
      const doc = this;
      this.$refs.form.validate((valid) => {
        if (!valid) return;
        if (this.edit_loading) return;
        if (!doc.formData.ControlPlanVersion) {
          doc.$message.error(doc.$t("UI.请填写版本"));
          return;
        }
        if (!doc.isValidControlPlanVersion(doc.formData.ControlPlanVersion)) {
          doc.$message.error(doc.$t("UI.版本号格式不正确"));
          return;
        }
        if (!doc.validateItemList()) return;
        this.edit_loading = true;
        const payload = doc.prepareFormDataForSave();
        const url = payload.ControlPlanId
          ? "/api/QualityMgmt/UpdateControlPlan"
          : "/api/QualityMgmt/CreateControlPlan";
        payload.DesignedBy = this.$store.state.UserId
        payload.DesignedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss")
        doc.$http.post(url, JSON.stringify(payload)).then((res) => {
          doc.edit_loading = false;
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.editVisible = false;
            if (!payload.ControlPlanId) {
              doc.searchData.PageIndex = 1;
            }
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        }).catch(() => {
          doc.edit_loading = false;
        });
      });
    },
    deleteRow(index, row) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/QualityMgmt/DeleteControlPlanById", { id: row.ControlPlanId }).then((res) => {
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
.stage-tabs-wrap {
  position: relative;
}
.stage-add-btn {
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
.cp-item-list {
  max-height: 420px;
  overflow-y: auto;
  padding: 4px 0;
  min-height: 80px;
}
.cp-item-empty {
  text-align: center;
  color: #909399;
  padding: 24px 0;
}
.cp-item-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  background: transparent;
}
.cp-item-body {
  flex: 1;
  min-width: 0;
  background: #f5f7fa;
  padding: 10px 14px;
}
.cp-item-field {
  font-size: 14px;
  line-height: 1.9;
  color: #303133;
  word-break: break-all;
}
.cp-item-field .label {
  color: #303133;
}
.cp-item-actions {
  flex-shrink: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  background: transparent;
}
.cp-item-actions :deep(.main-operation-button) {
  display: inline-block;
  background-color: transparent !important;
}
.defect-block {
  margin-top: 8px;
}
.defect-block-title {
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}
</style>
