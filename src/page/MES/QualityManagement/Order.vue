<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="title" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="enableColumnSetting" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.创建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox>
              <!-- <el-checkbox label="300" class="checkItem-status checkItem-status-purple">{{ $t('UI.发布') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem-status checkItem-status-gray">{{ $t('UI.废止') }}</el-checkbox> -->
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.InventoryId" v-model:keyword="searchData.InventoryCode" :filters="InventoryFilters" :placeholder="$t('UI.产品')"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspOrderNo" :placeholder="$t('UI.单据号')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate"></el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border header-cell-class-name="table-header" v-loading="loading">
          <template v-if="enableColumnSetting">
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
                  v-if="col.cellType === 'inspOrderStatus'"
                  :class="getStatusTagClass(row.InspOrderStatus)"
                  class="tag-status"
                >{{ getSipStatusText(row.InspOrderStatus) }}</div>
                <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
              </template>
            </el-table-column>
          </template>
          <template v-else>
            <el-table-column prop="InspOrderNo" :label="$t('UI.单据号')" min-width="130" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InspOrderDate" :label="$t('UI.质检日期')" width="110" :formatter="DateTimeFormat"></el-table-column>
            <el-table-column prop="InspOrderStatus" :label="$t('UI.状态')" width="90">
              <template #default="{row}">
                <div :class="getStatusTagClass(row.InspOrderStatus)" class="tag-status">{{ getSipStatusText(row.InspOrderStatus) }}</div>
              </template>
            </el-table-column>
            <el-table-column v-if="showSourceField" prop="SourceNo" :label="$t('UI.生产订单')" min-width="130" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InventoryName" :label="$t('UI.产品')" min-width="120" show-overflow-tooltip></el-table-column>
            <el-table-column prop="BatchNo" :label="$t('UI.产品批次')" min-width="100" show-overflow-tooltip></el-table-column>
            <el-table-column prop="Qty" :label="$t('UI.检测数量')" width="100"></el-table-column>
            <el-table-column prop="QualifiedQty" :label="$t('UI.合格数量')" width="110"></el-table-column>
            <el-table-column prop="SipName" :label="$t('UI.SIP名称')" min-width="120" show-overflow-tooltip></el-table-column>
          </template>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)"  >{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="ReleaseVisiable(row)" @click="release($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnReleaseVisiable(row)" @click="unrelease($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤销发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsolete($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.废止') }}</el-button> -->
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
            <el-form-item :label="$t('UI.单据号')" prop="InspOrderNo">
              <el-input v-model="formData.InspOrderNo" :disabled="!canEdit" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.质检日期')" prop="InspOrderDate">
              <el-date-picker v-model="formData.InspOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" :disabled="!canEdit" style="width:100%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="showSourceField">
            <el-form-item :label="$t('UI.生产订单')" prop="SourceId">
              <WorkOrderSelect
                v-if="isIpqc"
                v-model="formData.SourceId"
                :name="formData.SourceNo"
                :disabled="!canEdit"
                :width="1100"
                :placeholder="$t('UI.请选择')"
                label-field="MfgOrderNo"
                :filter-items="workOrderFilterItems"
                @change="onWorkOrderChange"
              ></WorkOrderSelect>
              <ProdCpltOrderSelect
                v-else
                v-model="formData.SourceId"
                :name="formData.SourceNo"
                :disabled="!canEdit"
                :width="1100"
                :placeholder="$t('UI.请选择')"
                :filter-items="prodCpltOrderFilterItems"
                @change="onProdCpltOrderChange"
              ></ProdCpltOrderSelect>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.产品')" prop="InventoryId">
              <inventory-select v-model="formData.InventoryId" :name="formData.InventoryCode" :disabled="!canEdit || sourceLocksInventory" :filters="InventoryFilters" :placeholder="$t('UI.请选择')" @change="onInventoryChange"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.产品批次')">
              <el-input v-model="formData.BatchNo" :disabled="!canEdit" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.SIP名称')">
              <el-select v-model="formData.SipId" :disabled="!canEdit || !formData.InventoryId" filterable clearable :placeholder="$t('UI.请选择')" @change="onSipChange" style="width:100%">
                <el-option v-for="item in SipList" :key="item.SipId" :value="item.SipId" :label="formatSipOption(item)"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.检测数量')" prop="Qty">
              <el-input-number v-model="formData.Qty" :min="0" :controls="false" :disabled="!canEdit" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.合格数量')" prop="QualifiedQty">
              <el-input-number v-model="formData.QualifiedQty" :min="0" :controls="false" :disabled="!canEdit" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <el-tabs>
        <el-tab-pane :label="$t('UI.检验明细')">
          <el-table :data="formData.InspOrderDetail" border header-cell-class-name="table-header" :max-height="400" v-loading="loadingEdit">
            <el-table-column prop="InspSn" :label="$t('UI.检测序号')" width="90">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.InspSn" :min="1" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="_InspItemName" :label="$t('UI.检验项目')" min-width="120" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_NominalValue" :label="$t('UI.标准值')" min-width="90" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_LslValue" :label="$t('UI.下限LSL')" min-width="90" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_UslValue" :label="$t('UI.上限USL')" min-width="90" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_UnitSymbol" :label="$t('UI.单位')" min-width="70" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_Specification" :label="$t('UI.规格要求')" min-width="110" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_MeasurementDevice" :label="$t('UI.测量设备')" min-width="110" show-overflow-tooltip></el-table-column>
            <el-table-column prop="_InspMethodDesc" :label="$t('UI.控制方法')" min-width="110" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InspItemValue" :label="$t('UI.检验值')" min-width="110">
              <template #default="scope">
                <span v-if="isBooleanType(scope.row._ValueType)"></span>
                <el-input-number v-else-if="isNumericType(scope.row._ValueType)" :disabled="!canEdit" v-model="scope.row.InspItemValue" :precision="scope.row._ValuePrecision || 0" :controls="false" @change="onInspItemValueChange(scope.row)"></el-input-number>
                <el-input v-else :disabled="!canEdit" v-model="scope.row.InspItemValue" :placeholder="$t('UI.输入文本')" @change="onInspItemValueChange(scope.row)"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="InspResult" :label="$t('UI.检验结果')" width="150">
              <template #default="scope">
                <el-radio-group v-model="scope.row.InspResult" size="small" class="insp-result-group" v-if="canEdit">
                  <el-radio class="insp-result-pass" :label="1" @click.stop="toggleInspResult(scope.row, 1)"><span style="color:green">{{ isBooleanType(scope.row._ValueType) ? 'OK' : $t('UI.合格') }}</span></el-radio>
                  <el-radio class="insp-result-fail" :label="-1" @click.stop="toggleInspResult(scope.row, -1)"><span style="color:red">{{ isBooleanType(scope.row._ValueType) ? 'NG' : $t('UI.不合格') }}</span></el-radio>
                </el-radio-group>
                <span v-else :style="{ color: scope.row.InspResult == 1 ? 'green' : scope.row.InspResult == -1 ? 'red' : '#000' }">{{ getInspResultText(scope.row) }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
    <UiColumnSettingDialog
      v-if="enableColumnSetting"
      ref="colSetting"
      :ui-table-code="uiTableCode"
      :default-columns="defaultColumns"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>

<script>
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import ProdCpltOrderSelect from '@/components/common/ProdCpltOrderSelect.vue'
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

const STAGE_IPQC = 2000;
const STAGE_FQC = 3000;
const VALUE_BOOLEAN = 1000;
const VALUE_NUMERIC = 2000;
const VALUE_STRING = 3000;

export default {
  name: "InspOrderPage",
  components: { UiColumnSettingDialog, ProdCpltOrderSelect },
  props: {
    controlPlanStage: {
      type: [Number, String],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    suffix: {
      type: String,
      default: "QCM.InspOrder."
    },
    uiTableCode: {
      type: String,
      default: ""
    },
    defaultColumns: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      canEdit: false,
      loading: false,
      loadingEdit: false,
      edit_loading: false,
      dialogName: "",
      editVisible: false,
      searchData: {
        QuickKeyword: "",
        InspOrderNo: "",
        InventoryId: "",
        InventoryCode: "",
        DataRange: null,
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      formData: {},
      SipList: [],
      SipTypeList: [],
      InspTypeList: [],
      workOrderFilterItems: ["AreaId", "WorkOrderType", "WorkOrderNo", "ProductCode", "ProductName"],
      prodCpltOrderFilterItems: ["AreaId", "MfgOrderNo", "ProductCode", "ProductName"],
      CheckListList: ["100", "200"],
      ruleForm: {
        InspOrderNo: [{ required: true, message: this.$t("UI.请输入单据号"), trigger: "change" }],
        InspOrderDate: [{ required: true, message: this.$t("UI.请填写质检日期"), trigger: "change" }],
        InventoryId: [{ required: true, message: this.$t("UI.请选择产品"), trigger: "change" }],
        Qty: [{ required: true, message: this.$t("UI.请填写检测数量"), trigger: "change" }],
        QualifiedQty: [{ required: true, message: this.$t("UI.请填写合格数量"), trigger: "change" }]
      },

      SipStatusMap: {
        100: "UI.创建",
        200: "UI.审核",
        // 300: "UI.发布",
        // 500: "UI.废止"
      },
      StatusClassMap: {
        100: "tag-status-green",
        200: "tag-status-blue",
        // 300: "tag-status-purple",
        // 500: "tag-status-gray"
      },
    };
  },
  computed: {
    enableColumnSetting() {
      return !!this.uiTableCode && (this.defaultColumns || []).length > 0;
    },
    showSourceField() {
      const stage = Number(this.controlPlanStage);
      return stage === STAGE_IPQC || stage === STAGE_FQC;
    },
    isIpqc() {
      return Number(this.controlPlanStage) === STAGE_IPQC;
    },
    isFqc() {
      return Number(this.controlPlanStage) === STAGE_FQC;
    },
    sourceLocksInventory() {
      return this.showSourceField && !!this.formData.SourceId;
    }
  },
  async mounted() {
    this.updateSourceRules();
    this.loadSipEnums();
    if (this.enableColumnSetting) {
      await this.loadColumns();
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
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(this.defaultColumns, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      if (!this.enableColumnSetting) return
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(this.uiTableCode)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, this.uiTableCode)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      if (!this.enableColumnSetting) return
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
    getSipStatusText(status) {
      const key = this.SipStatusMap[status] || this.SipStatusMap[String(status)];
      return key ? this.$t(key) : "";
    },
    getStatusTagClass(status) {
      return this.StatusClassMap[status] || this.StatusClassMap[String(status)] || "";
    },
    updateSourceRules() {
      if (this.showSourceField) {
        this.ruleForm.SourceId = [{
          required: true,
          validator: (rule, value, callback) => {
            if (value === "" || value == null || value === 0) {
              callback(new Error(this.$t("UI.请选择生产订单")));
            } else {
              callback();
            }
          },
          trigger: "change"
        }];
      } else {
        delete this.ruleForm.SourceId;
      }
    },
    validateSourceField() {
      if (!this.showSourceField || !this.$refs.form) return;
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.validateField("SourceId");
      });
    },
    toInt(val) {
      if (val === null || val === undefined) return val;
      const n = typeof val === "string" ? parseInt(val, 10) : val;
      return Number.isNaN(n) ? val : n;
    },
    getInspResultText(row) {
      const v = this.toInt(typeof row === "object" ? row.InspResult : row);
      if (typeof row === "object" && this.isBooleanType(row._ValueType)) {
        if (v === 1) return "OK";
        if (v === -1) return "NG";
        return "-";
      }
      if (v === 1) return this.$t("UI.合格");
      if (v === -1) return this.$t("UI.不合格");
      if (v === 0) return this.$t("UI.未检");
      return "-";
    },
    isBooleanType(val) {
      return val == VALUE_BOOLEAN || val == String(VALUE_BOOLEAN);
    },
    isNumericType(val) {
      return val == VALUE_NUMERIC || val == String(VALUE_NUMERIC);
    },
    isStringType(val) {
      return val == VALUE_STRING || val == String(VALUE_STRING);
    },
    hasNumericLimit(val) {
      if (val === "" || val == null) return false;
      const n = typeof val === "number" ? val : parseFloat(val);
      return !Number.isNaN(n);
    },
    toNumericLimit(val) {
      return typeof val === "number" ? val : parseFloat(val);
    },
    formatDateValue(val) {
      if (!val) return "";
      const m = this.$moment(val);
      return m.isValid() ? m.format("YYYYMMDD") : "";
    },
    getEnumText(list, val) {
      const o = (list || []).find((a) => a.EnumValue == val);
      return o ? o.DisplayName : "";
    },
    formatSipOption(item) {
      const typeName = this.getEnumText(this.SipTypeList, item.SipType);
      const inspName = this.getEnumText(this.InspTypeList, item.InspType);
      return [typeName, inspName, item.SipName].filter(Boolean).join("-");
    },
    loadSipEnums() {
      this.$http.post("/api/QualityMgmt/GetSipTypeList", JSON.stringify({})).then((res) => {
        if (res.status === 200) this.SipTypeList = res.data || [];
      });
      this.$http.post("/api/QualityMgmt/GetInspTypeList", JSON.stringify({})).then((res) => {
        if (res.status === 200) this.InspTypeList = res.data || [];
      });
    },
    currentSourceType() {
      if (this.isIpqc) return "WorkOrder";
      if (this.isFqc) return "ProdCpltOrder";
      return "";
    },
    applySourceProduct(row) {
      this.formData.InventoryId = row.ProductId || row.InventoryId || "";
      this.formData.InventoryCode = row.ProductCode || row.InventoryCode || "";
      this.formData.InventoryName = row.ProductName || row.InventoryName || "";
      this.formData.SipId = null;
      this.formData.SipName = "";
      this.formData.InspOrderDetail = [];
      this.getSipList();
    },
    onWorkOrderChange(row) {
      if (row && row.WorkOrderId) {
        this.formData.SourceId = row.WorkOrderId;
        this.formData.SourceNo = row.MfgOrderNo || "";
        this.formData.BatchNo = this.formatDateValue(row.WorkOrderDate);
        this.applySourceProduct(row);
      } else {
        this.formData.SourceId = "";
        this.formData.SourceNo = "";
      }
      this.validateSourceField();
    },
    onProdCpltOrderChange(row) {
      if (row && row.ProdCpltOrderId) {
        this.formData.SourceId = row.ProdCpltOrderId;
        this.formData.SourceNo = row.MfgOrderNo || "";
        this.formData.BatchNo = this.formatDateValue(row.ProdCpltOrderDate);
        this.applySourceProduct(row);
      } else {
        this.formData.SourceId = "";
        this.formData.SourceNo = "";
      }
      this.validateSourceField();
    },
    onMfgOrderChange(row) {
      if (row && row.MfgOrderId) {
        this.formData.SourceId = row.MfgOrderId;
        this.formData.SourceNo = row.MfgOrderNo;
        this.applySourceProduct(row);
      } else {
        this.formData.SourceId = "";
        this.formData.SourceNo = "";
      }
    },
    toggleInspResult(row, val) {
      const cur = this.toInt(row.InspResult);
      if (cur === val) {
        setTimeout(() => {
          row.InspResult = 0;
        }, 0);
      } else {
        row.InspResult = val;
      }
    },
    onInspItemValueChange(row) {
      if (this.isStringType(row._ValueType) || this.isBooleanType(row._ValueType)) return;
      if (!this.isNumericType(row._ValueType)) return;
      const val = parseFloat(row.InspItemValue);
      if (row.InspItemValue === "" || row.InspItemValue == null || Number.isNaN(val)) {
        row.InspResult = 0;
        return;
      }
      const hasLsl = this.hasNumericLimit(row._LslValue);
      const hasUsl = this.hasNumericLimit(row._UslValue);
      let pass = true;
      if (hasLsl && val < this.toNumericLimit(row._LslValue)) pass = false;
      if (hasUsl && val > this.toNumericLimit(row._UslValue)) pass = false;
      if (!hasLsl && !hasUsl && this.hasNumericLimit(row._NominalValue) && val !== this.toNumericLimit(row._NominalValue)) {
        pass = false;
      }
      row.InspResult = pass ? 1 : -1;
    },
    onInventoryChange(val) {
      if (val && val.InventoryId) {
        this.formData.InventoryName = val.InventoryName;
      }
      this.formData.SipId = null;
      this.formData.InspOrderDetail = [];
      this.getSipList();
    },
    getSipList() {
      if (!this.formData.InventoryId) {
        this.SipList = [];
        return Promise.resolve([]);
      }
      const sortFilter = {
        filterConditions: [
          { FieldName: "SipStatus", FieldValues: ["300"], Operator: "Equals" },
          { FieldName: "InventoryId", FieldValues: [this.formData.InventoryId], Operator: "Equals" }
        ]
      };
      if (this.isIpqc || this.isFqc) {
        sortFilter.filterConditions.push({
          FieldName: "SipType",
          FieldValues: [Number(this.controlPlanStage)],
          Operator: "Equals"
        });
      }
      return this.$http.post("/api/QualityMgmt/GetSipList", JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.SipList = res.data.Collection || [];
          if (this.SipList.length === 1 && this.canEdit && !this.formData.SipId) {
            this.formData.SipId = this.SipList[0].SipId;
            this.onSipChange(this.formData.SipId);
          }
        } else {
          this.SipList = [];
        }
        return this.SipList;
      }).catch(() => {
        this.SipList = [];
        return [];
      });
    },
    onSipChange(sipId) {
      if (!sipId) {
        this.formData.InspOrderDetail = [];
        return;
      }
      this.$http.get("/api/QualityMgmt/GetSipById", { id: sipId }).then((res) => {
        if (res.status === 200) {
          const sip = res.data;
          this.formData.SipName = sip.SipName;
          if (sip.SampleSize != null || sip.SamplingSize != null) {
            this.formData.Qty = sip.SampleSize != null ? sip.SampleSize : sip.SamplingSize;
          }
          this.formData.InspOrderDetail = this.buildDetailFromSip(sip);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    isTruthyDefault(val) {
      return val === true || val === 1 || val === "1" || String(val).toUpperCase() === "OK";
    },
    isFalsyDefault(val) {
      return val === false || val === 0 || val === "0" || String(val).toUpperCase() === "NG";
    },
    applyDefaultAndJudge(row, item) {
      const def = item.ValueDefault;
      if (this.isBooleanType(item.ValueType)) {
        row.InspItemValue = "";
        if (def !== "" && def != null) {
          if (this.isTruthyDefault(def)) row.InspResult = 1;
          else if (this.isFalsyDefault(def)) row.InspResult = -1;
        }
        return;
      }
      if (def === "" || def == null) return;
      if (this.isNumericType(item.ValueType)) {
        row.InspItemValue = Number(def);
        this.onInspItemValueChange(row);
        return;
      }
      row.InspItemValue = String(def);
    },
    buildDetailFromSip(sip) {
      const items = (sip.SipInspItem || []).slice().sort((a, b) => a.InspItemSn - b.InspItemSn);
      return items.map((item) => {
        const row = {
          InspSn: item.InspItemSn,
          SipInspItemId: item.SipInspItemId,
          InspItemValue: this.isNumericType(item.ValueType) ? null : "",
          InspResult: 0,
          _InspItemName: item.InspItemName,
          _InspItemType: item.InspItemType,
          _ValueType: item.ValueType,
          _ValuePrecision: item.ValuePrecision,
          _NominalValue: item.NominalValue,
          _LslValue: item.LslValue,
          _UslValue: item.UslValue,
          _UnitSymbol: item.UnitSymbol,
          _Specification: item.Specification,
          _MeasurementDevice: item.MeasurementDevice,
          _InspMethodDesc: item.InspMethodDesc,
          _IsSpcItem: item.IsSpcItem
        };
        this.applyDefaultAndJudge(row, item);
        return row;
      });
    },
    enrichDetailFromSip(sip, details) {
      const map = {};
      (sip.SipInspItem || []).forEach((item) => {
        map[item.SipInspItemId] = item;
      });
      return (details || []).map((row) => {
        const item = map[row.SipInspItemId] || {};
        return {
          ...row,
          InspResult: this.toInt(row.InspResult),
          InspItemValue: row.InspItemValue == null ? (this.isNumericType(item.ValueType) ? null : "") : row.InspItemValue,
          _InspItemName: item.InspItemName || row._InspItemName,
          _InspItemType: item.InspItemType,
          _ValueType: item.ValueType,
          _ValuePrecision: item.ValuePrecision,
          _NominalValue: item.NominalValue,
          _LslValue: item.LslValue,
          _UslValue: item.UslValue,
          _UnitSymbol: item.UnitSymbol || row._UnitSymbol,
          _Specification: item.Specification,
          _MeasurementDevice: item.MeasurementDevice,
          _InspMethodDesc: item.InspMethodDesc,
          _IsSpcItem: item.IsSpcItem
        };
      }).sort((a, b) => a.InspSn - b.InspSn);
    },
    prepareFormDataForSave() {
      const data = JSON.parse(JSON.stringify(this.formData));
      data.ControlPlanStage = Number(this.controlPlanStage);
      if (this.showSourceField) {
        data.SourceType = this.currentSourceType();
      } else {
        data.SourceType = "";
        data.SourceId = 0;
      }
      delete data.SourceNo;
      data.SipId = data.SipId || 0;
      (data.InspOrderDetail || []).forEach((item) => {
        if (this.isBooleanType(item._ValueType)) {
          const result = this.toInt(item.InspResult);
          if (result === 1) item.InspItemValue = "OK";
          else if (result === -1) item.InspItemValue = "NG";
          else item.InspItemValue = "";
        }
        Object.keys(item).forEach((key) => {
          if (key.startsWith("_")) delete item[key];
        });
        if (item.InspItemValue == null) item.InspItemValue = "";
        item.InspResult = this.toInt(item.InspResult) || 0;
      });
      return data;
    },
    EditVisiable(row) {
      return row.InspOrderStatus == "100" || row.InspOrderStatus == "200";
    },
    StartVisiable(row) {
      return row.InspOrderStatus == "100";
    },
    DeleteVisiable(row) {
      return row.InspOrderStatus == "100";
    },

    isStatus(row, status) {
      const val = row && row.InspOrderStatus != null ? row.InspOrderStatus : row;
      return val == status || val == String(status);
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
      this.searchData.InspOrderNo = "";
      this.searchData.InventoryId = "";
      this.searchData.InventoryCode = "";
      this.searchData.DataRange = null;
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.InspOrderNo = "";
      this.searchData.InventoryId = "";
      this.searchData.InventoryCode = "";
      this.searchData.DataRange = null;
      this.refreshSearch();
    },
    getData() {
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") return;
      const sortFilter = {
        sortConditions: [{ FieldName: "InspOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      const filters = [
        { FieldName: "ControlPlanStage", FieldValues: [String(this.controlPlanStage)], Operator: "Equals" }
      ];
      if (this.searchData.InventoryId) {
        filters.push({ FieldName: "InventoryId", FieldValues: [this.searchData.InventoryId], Operator: "Equals" });
      } else if (this.searchData.InventoryCode) {
        filters.push({ FieldName: "InventoryCode", FieldValues: [this.searchData.InventoryCode], Operator: "Contains" });
      }
      if (this.searchData.InspOrderNo) {
        filters.push({ FieldName: "InspOrderNo", FieldValues: [this.searchData.InspOrderNo], Operator: "Contains" });
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({
          FieldName: "InspOrderDate",
          FieldValues: [this.$moment(this.searchData.DataRange[0]).format("YYYY-MM-DD")],
          Operator: "IsGreaterThanOrEqaulTo"
        });
        filters.push({
          FieldName: "InspOrderDate",
          FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, "day").format("YYYY-MM-DD")],
          Operator: "IsLessThan"
        });
      }
      if (this.CheckListList.length > 0) {
        filters.push({ FieldName: "InspOrderStatus", FieldValues: this.CheckListList, Operator: "Or" });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http.post("/api/QualityMgmt/GetInspOrderList", JSON.stringify(sortFilter)).then((res) => {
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
    },
    handleAdd() {
      this.canEdit = true;
      this.dialogName = this.$t("UI.新增");
      this.editVisible = true;
      this.loadingEdit = false;
      this.SipList = [];
      this.formData = {
        InspOrderDate: this.$moment().format("YYYY-MM-DD"),
        ControlPlanStage: Number(this.controlPlanStage),
        SourceType: this.currentSourceType(),
        SourceId: this.showSourceField ? "" : 0,
        SourceNo: "",
        InventoryId: "",
        InventoryName: "",
        BatchNo: "",
        SipId: null,
        SipName: "",
        Qty: 0,
        QualifiedQty: 0,
        Memo: "",
        InspOrderDetail: []
      };
      this.$http.get("/api/SystemMgmt/GetOrderNo", { orderType: 1040 }).then((res) => {
        if (res.status === 200) {
          this.formData.InspOrderNo = res.data;
        }
      });
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      this.getById(row);
    },
    show(index, row) {
      this.canEdit = false;
      this.dialogName = this.$t("UI.查看");
      this.editVisible = true;
      this.getById(row);
    },
    getById(row) {
      this.loadingEdit = true;
      this.formData = {}
      this.$http.get("/api/QualityMgmt/GetInspOrderById", { id: row.InspOrderId }).then((res) => {
        if (res.status === 200) {
          const data = res.data;
          if (!data.InspOrderDetail) data.InspOrderDetail = [];
          this.formData = data;
          if (this.showSourceField && data.SourceId) {
            this.formData.SourceNo = data.SourceNo || data.MfgOrderNo || "";
          }
          this.getSipList().then(() => {
            if (data.SipId) {
              this.$http.get("/api/QualityMgmt/GetSipById", { id: data.SipId }).then((sipRes) => {
                if (sipRes.status === 200) {
                  const sip = sipRes.data;
                  this.formData.InspOrderDetail = this.enrichDetailFromSip(sip, data.InspOrderDetail);
                }
                this.loadingEdit = false;
              }).catch(() => {
                this.loadingEdit = false;
              });
            } else {
              this.loadingEdit = false;
            }
          });
        } else {
          this.loadingEdit = false;
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loadingEdit = false;
      });
    },
    saveEdit() {
      this.$refs.form.validate((valid) => {
        if (!valid) return;
        if (this.edit_loading) return;
        if (this.showSourceField && !this.formData.SourceId) {
          this.$message.warning(this.$t("UI.请选择生产订单"));
          return;
        }
        if (this.formData.Qty <= 0) {
          this.$message.warning(this.$t("UI.总量不能为零"));
          return;
        }
        const payload = this.prepareFormDataForSave();
        const url = payload.InspOrderId ? "/api/QualityMgmt/UpdateInspOrder" : "/api/QualityMgmt/CreateInspOrder";
        this.edit_loading = true;
        if (!payload.InspOrderId) {
          payload.CreatedBy = this.$store.state.UserId
          payload.GeneratedBy = this.$store.state.UserId
          payload.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss")
          payload.GeneratedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss")
        }
        this.$http.post(url, JSON.stringify(payload)).then((res) => {
          this.edit_loading = false;
          if (res.status === 200) {
            this.$message.success(this.$t("UI.保存成功"));
            this.editVisible = false;
            if (!payload.InspOrderId) this.searchData.PageIndex = 1;
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.edit_loading = false;
        });
      });
    },
    check(index, row) {
      const doc = this;
      doc.$confirmCheckMsg(function () {
        doc.$http.get("/api/QualityMgmt/ReviewInspOrder", { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/UnReviewInspOrder", { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/ReleaseInspOrder", { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/UnReleaseInspOrder", { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/ObsoleteInspOrder", { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.废止") + doc.$t("UI.成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    deleteRow(index, row) {
      this.$confirmMsg(() => {
        this.$http.get("/api/QualityMgmt/DeleteInspOrderById", { id: row.InspOrderId }).then((res) => {
          if (res.status === 200) {
            this.$message.success(this.$t("UI.删除成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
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
.insp-result-group {
  display: flex;
  align-items: center;
}
:deep(.insp-result-pass) {
  display: flex;
  flex-flow: row;
  align-items: center;
  width: 50%;
  margin-right: 0;
}
:deep(.insp-result-fail) {
  display: flex;
  flex-flow: row;
  align-items: center;
  width: 50%;
  margin-right: 0;
}
:deep(.insp-result-group .el-radio__label) {
  padding-left: 6px;
}
:deep(.insp-result-group .el-radio.el-radio--small) {
  height: 30px;
}
</style>
