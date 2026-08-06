<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.标准检验规程')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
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
            <inventory-select v-model="searchData.InventoryId" :filters="InventoryFilters" :placeholder="$t('UI.产品')"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SipName" :placeholder="$t('UI.SIP名称')" clearable />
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
                v-if="col.cellType === 'sipStatus'"
                :class="getStatusTagClass(row.SipStatus)"
                class="tag-status"
              >{{ getSipStatusText(row.SipStatus) }}</div>
              <span v-else-if="col.cellType === 'sipType'">{{ getEnumText(SipTypeList, row.SipType) }}</span>
              <span v-else-if="col.cellType === 'inspType'">{{ getEnumText(InspTypeList, row.InspType) }}</span>
              <span v-else-if="col.cellType === 'samplingType'">{{ getEnumText(SamplingTypeList, row.SamplingType) }}</span>
              <span v-else-if="col.cellType === 'inspLevel'">{{ getEnumText(InspLevelList, row.InspLevel) }}</span>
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
                  <el-button text class="main-operation-button" @click="copyRow($index, row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.复制') }}</el-button>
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
            <el-form-item :label="$t('UI.类型')" prop="SipType">
              <el-select v-model="formData.SipType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in SipTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.检验类型')" prop="InspType">
              <el-select v-model="formData.InspType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in InspTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.SIP名称')" prop="SipName">
              <el-input v-model="formData.SipName" :disabled="!canEdit" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.版本')" prop="SipVersion">
              <el-input v-model="formData.SipVersion" :disabled="!canEdit" maxlength="10" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.产品')" prop="InventoryId">
              <inventory-select v-model="formData.InventoryId" :name="formData.InventoryName" :disabled="!canEdit" :filters="InventoryFilters" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.检验方案')" prop="SamplingPlanNo">
              <el-select v-model="formData.SamplingPlanNo" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择检验方案')">
                <el-option v-for="item in PublishedSamplingPlanList" :key="item.SamplingPlanId" :value="item.SamplingPlanNo" :label="item.SamplingPlanNo"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.抽样类型')" prop="SamplingType">
              <el-select v-model="formData.SamplingType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')" @change="onMainSamplingTypeChange">
                <el-option v-for="item in SamplingTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.样本数量')" prop="SampleSize">
              <el-input-number :disabled="!canEdit" v-model="formData.SampleSize" :min="0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.检验等级')" prop="InspLevel">
              <el-select v-model="formData.InspLevel" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in InspLevelList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.AQL值')" prop="AqlValue">
              <el-input-number :disabled="!canEdit" v-model="formData.AqlValue" :min="0" :precision="3" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.抽检间隔')" prop="SamplingInterval">
              <el-input-number :disabled="!canEdit" v-model="formData.SamplingInterval" :min="0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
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
        <el-tab-pane :label="$t('UI.检验项目')">
          <el-table :data="formData.SipInspItem" border header-cell-class-name="table-header" :max-height="420" v-loading="loadingEdit">
            <el-table-column prop="InspItemSn" :label="$t('UI.序号')" width="80" fixed="left">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.InspItemSn" :min="1" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="InspItemType" :label="$t('UI.项目类型')" min-width="120">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.InspItemType" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in InspItemTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="InspItemName" :label="$t('UI.名称')" min-width="120">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.InspItemName" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="ValueType" :label="$t('UI.值类型')" min-width="110">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.ValueType" filterable clearable :placeholder="$t('UI.请选择')" @change="onRowValueTypeChange(scope.row)">
                  <el-option v-for="item in ValueTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="ValuePrecision" :label="$t('UI.值精度')" width="100">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.ValuePrecision" :min="0" :max="10" :precision="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="ValueDefault" :label="$t('UI.默认值')" min-width="110">
              <template #default="scope">
                <el-checkbox v-if="scope.row.ValueType == 1000 || scope.row.ValueType == '1000'" :disabled="!canEdit" v-model="scope.row.ValueDefault" :true-label="'1'" :false-label="'0'" />
                <el-input v-else :disabled="!canEdit" v-model="scope.row.ValueDefault" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="NominalValue" :label="$t('UI.目标值')" min-width="110">
              <template #default="scope">
                <el-checkbox v-if="scope.row.ValueType == 1000 || scope.row.ValueType == '1000'" :disabled="!canEdit" v-model="scope.row.NominalValue" :true-label="'1'" :false-label="'0'" />
                <el-input-number v-else-if="scope.row.ValueType == 2000 || scope.row.ValueType == '2000'" :disabled="!canEdit" v-model="scope.row.NominalValue" :precision="scope.row.ValuePrecision || 0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                <el-input v-else :disabled="!canEdit" v-model="scope.row.NominalValue" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="LslValue" :label="$t('UI.下限LSL')" min-width="100">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.LslValue" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="UslValue" :label="$t('UI.上限USL')" min-width="100">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.UslValue" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="Specification" :label="$t('UI.规格要求')" min-width="120">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.Specification" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="MeasurementDevice" :label="$t('UI.测量设备')" min-width="110">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.MeasurementDevice" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="InspMethodDesc" :label="$t('UI.检验方法描述')" min-width="120">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.InspMethodDesc" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="AqlValue" :label="$t('UI.AQL值')" min-width="100">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.AqlValue" :min="0" :precision="3" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="AcceptPoint" :label="$t('UI.接受限')" min-width="90">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.AcceptPoint" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="RejectPoint" :label="$t('UI.拒收限')" min-width="90">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.RejectPoint" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="IsSpcItem" :label="$t('UI.是否过程控制项目')" width="150">
              <template #default="scope">
                <el-checkbox :disabled="!canEdit" v-model="scope.row.IsSpcItem"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="Memo" :label="$t('UI.备注')" min-width="100">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.Memo" maxlength="500" :placeholder="$t('UI.输入备注')"></el-input>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.操作')" width="80" align="center" fixed="right">
              <template #header>
                <el-tooltip :content="$t('UI.添加明细')" placement="top">
                  <el-button circle icon="el-icon-plus" size="small" :disabled="!canEdit" @click="addSipInspItem"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-button circle icon="el-icon-delete" size="small" :disabled="!canEdit" @click="deleteSipInspItem(scope.$index)"></el-button>
              </template>
            </el-table-column>
          </el-table>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/sip'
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

const SAMPLING_NONE = 0;
const SAMPLING_BY_LOT = 1;
const SAMPLING_BY_TIME = 2;
const SAMPLING_AQL = 3;

export default {
  name: "Sip",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: "QCM.Sip.",
      SAMPLING_NONE,
      SAMPLING_BY_LOT,
      SAMPLING_BY_TIME,
      SAMPLING_AQL,
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      canEdit: false,
      loading: false,
      loadingEdit: false,
      edit_loading: false,
      dialogName: "",
      editVisible: false,
      CopySipId: 0,
      searchData: {
        QuickKeyword: "",
        InventoryId: "",
        SipName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      formData: {},
      CheckListList: ["100", "200", "300"],
      SipTypeList: [],
      InspTypeList: [],
      SamplingTypeList: [],
      InspLevelList: [],
      InspItemTypeList: [],
      ValueTypeList: [],
      PublishedSamplingPlanList: [],
      SipStatusMap: {
        100: "UI.设计",
        200: "UI.审核",
        300: "UI.发布",
        500: "UI.废止"
      },
      StatusClassMap: {
        100: "tag-status-green",
        200: "tag-status-blue",
        300: "tag-status-purple",
        500: "tag-status-gray"
      },
      ruleForm: {
        InventoryId: [{ required: true, message: this.$t("UI.请选择产品"), trigger: "change" }],
        SipType: [{ required: true, message: this.$t("UI.请选择类型"), trigger: "change" }],
        InspType: [{ required: true, message: this.$t("UI.请选择检验类型"), trigger: "change" }],
        SipName: [{ required: true, message: this.$t("UI.请填写SIP名称"), trigger: "change" }],
        SipVersion: [{ required: true, message: this.$t("UI.请填写版本"), trigger: "change" }],
        SamplingType: [{ required: true, message: this.$t("UI.行抽样类型不能为空"), trigger: "change" }],
        InspLevel: [{ required: true, message: this.$t("UI.请选择检验等级"), trigger: "change" }]
      }
    };
  },
  async mounted() {
    await this.loadColumns();
    this.getData();
    this.loadEnumLists();
    this.getPublishedSamplingPlanList();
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
      return o ? o.DisplayName : val;
    },
    getSipStatusText(status) {
      const key = this.SipStatusMap[status] || this.SipStatusMap[String(status)];
      return key ? this.$t(key) : "";
    },
    getStatusTagClass(status) {
      return this.StatusClassMap[status] || this.StatusClassMap[String(status)] || "";
    },
    isStatus(row, status) {
      const val = row && row.SipStatus != null ? row.SipStatus : row;
      return val == status || val == String(status);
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
      return this.isStatus(row, 300)
    },
    loadEnumLists() {
      const enumApis = [
        { url: "/api/QualityMgmt/GetSipTypeList", key: "SipTypeList" },
        { url: "/api/QualityMgmt/GetInspTypeList", key: "InspTypeList" },
        { url: "/api/QualityMgmt/GetSamplingTypeList", key: "SamplingTypeList" },
        { url: "/api/QualityMgmt/GetInspLevelList", key: "InspLevelList" },
        { url: "/api/QualityMgmt/getInspItemTypeList", key: "InspItemTypeList" }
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
      this.$http.post("/api/SystemMgmt/GetValueTypeList", JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.ValueTypeList = res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getPublishedSamplingPlanList() {
      const sortFilter = {
        filterConditions: [
          { FieldName: "SamplingPlanStatus", FieldValues: ["200"], Operator: "Equals" }
        ],
        pageCondition: { PageIndex: 1, PageSize: 9999 }
      };
      this.$http.post("/api/QualityMgmt/GetSamplingPlanList", JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.PublishedSamplingPlanList = res.data.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onMainSamplingTypeChange() {
      if (this.isSamplingNone(this.formData)) {
        this.formData.SampleSize = 0;
        this.formData.AqlValue = 0;
        this.formData.SamplingInterval = 0;
      } else if (this.isSamplingByLot(this.formData)) {
        this.formData.AqlValue = 0;
        this.formData.SamplingInterval = 0;
      } else if (this.isSamplingByTime(this.formData)) {
        this.formData.SampleSize = 0;
        this.formData.AqlValue = 0;
      } else if (this.isSamplingAql(this.formData)) {
        this.formData.SampleSize = 0;
        this.formData.SamplingInterval = 0;
      }
    },
    onRowValueTypeChange(row) {
      if (row.ValueType != 2000 && row.ValueType != "2000") {
        row.ValuePrecision = 0;
      }
      if (row.ValueType == 1000 || row.ValueType == "1000") {
        row.ValueDefault = "0";
        row.NominalValue = "0";
      } else {
        row.ValueDefault = "";
        row.NominalValue = "";
      }
    },
    createEmptySipInspItem() {
      const items = this.formData.SipInspItem || [];
      const lastSn = items.length > 0 ? (parseInt(items[items.length - 1].InspItemSn, 10) || items.length) : 0;
      return {
        InspItemSn: lastSn + 1,
        InspItemType: null,
        InspItemName: "",
        ValueType: null,
        ValuePrecision: 0,
        ValueDefault: "",
        NominalValue: "",
        LslValue: "",
        UslValue: "",
        Specification: "",
        MeasurementDevice: "",
        InspMethodDesc: "",
        InspLevel: null,
        AqlValue: 0,
        AcceptPoint: 0,
        RejectPoint: 0,
        IsSpcItem: false,
        Memo: ""
      };
    },
    addSipInspItem() {
      if (!this.formData.SipInspItem) {
        this.formData.SipInspItem = [];
      }
      this.formData.SipInspItem.push(this.createEmptySipInspItem());
    },
    deleteSipInspItem(index) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.formData.SipInspItem.splice(index, 1);
        doc.formData.SipInspItem.forEach((item, i) => {
          item.InspItemSn = i + 1;
        });
      });
    },
    normalizeFormDataOnLoad(data) {
      if (data.SampleSize == null && data.SamplingSize != null) {
        data.SampleSize = data.SamplingSize;
      }
      if (data.SamplingType == null && data.SamplingIntervalType != null) {
        data.SamplingType = data.SamplingIntervalType;
      }
      if (data.SampleSize == null) data.SampleSize = 0;
      if (data.AqlValue == null) data.AqlValue = 0;
      if (data.SamplingInterval == null) data.SamplingInterval = 0;
      (data.SipInspItem || []).forEach((item) => {
        if (item.AqlValue == null) item.AqlValue = 0;
        if (item.AcceptPoint == null) item.AcceptPoint = 0;
        if (item.RejectPoint == null) item.RejectPoint = 0;
      });
      data.SipInspItem = (data.SipInspItem || []).sort((a, b) => a.InspItemSn - b.InspItemSn);
      return data;
    },
    prepareFormDataForSave() {
      const data = JSON.parse(JSON.stringify(this.formData));
      (data.SipInspItem || []).forEach((item) => {
        delete item.InspItemId;
        if (item.AqlValue == null) item.AqlValue = 0;
        if (item.AcceptPoint == null) item.AcceptPoint = 0;
        if (item.RejectPoint == null) item.RejectPoint = 0;
      });
      return data;
    },
    validateMainSampling() {
      if (this.formData.InspLevel === "" || this.formData.InspLevel == null) {
        this.$message.warning(this.$t("UI.请选择检验等级"));
        return false;
      }
      if (this.isSamplingByLot(this.formData) && (!this.formData.SampleSize || this.formData.SampleSize <= 0)) {
        this.$message.warning(this.$t("UI.请填写样本数量"));
        return false;
      }
      if (this.isSamplingByTime(this.formData) && (!this.formData.SamplingInterval || this.formData.SamplingInterval <= 0)) {
        this.$message.warning(this.$t("UI.请填写抽检间隔"));
        return false;
      }
      if (this.isSamplingAql(this.formData)) {
        if (this.formData.AqlValue === "" || this.formData.AqlValue == null) {
          this.$message.warning(this.$t("UI.行AQL值不能为空"));
          return false;
        }
      }
      return true;
    },
    validateSipInspItemList() {
      const list = this.formData.SipInspItem || [];
      const nameKeys = new Set();
      const snList = [];
      for (let i = 0; i < list.length; i++) {
        const row = list[i];
        const rowNo = i + 1;
        snList.push(row.InspItemSn);
        if (row.InspItemType === "" || row.InspItemType == null) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行项目类型不能为空"));
          return false;
        }
        if (!row.InspItemName) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行检验项目名称不能为空"));
          return false;
        }
        if (row.ValueType === "" || row.ValueType == null) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.请选择值类型"));
          return false;
        }
        const dupKey = `${row.InspItemType}_${row.InspItemName}`;
        if (nameKeys.has(dupKey)) {
          this.$message.warning(this.$t("UI.不能添加重复的检验项目"));
          return false;
        }
        nameKeys.add(dupKey);
        if ((row.ValueType == 2000 || row.ValueType == "2000") && row.LslValue && !this.$isStrictNumber(row.LslValue)) {
          this.$message.warning(this.$t("UI.第") + rowNo + this.$t("UI.行，下限LSL只能填数字类型"));
          return false;
        }
        if ((row.ValueType == 2000 || row.ValueType == "2000") && row.UslValue && !this.$isStrictNumber(row.UslValue)) {
          this.$message.warning(this.$t("UI.第") + rowNo + this.$t("UI.行，上限USL只能填数字类型"));
          return false;
        }
      }
      const sorted = [...snList].sort((a, b) => a - b);
      for (let j = 0; j < sorted.length; j++) {
        if (parseInt(sorted[j], 10) === parseInt(sorted[j + 1], 10)) {
          this.$message.error(this.$t("UI.重复序号") + sorted[j]);
          return false;
        }
        if (parseInt(sorted[j], 10) !== j + 1) {
          this.$message.warning(this.$t("UI.缺少序号") + (j + 1));
          return false;
        }
      }
      return true;
    },
    handleAdd() {
      this.canEdit = true;
      this.dialogName = this.$t("UI.新增");
      this.editVisible = true;
      this.loadingEdit = false;
      this.formData = {
        InventoryId: "",
        InventoryName: "",
        SipType: null,
        InspType: null,
        SipName: "",
        SipVersion: "",
        SamplingPlanNo: "",
        SamplingType: SAMPLING_NONE,
        SampleSize: 0,
        InspLevel: null,
        AqlValue: 0,
        SamplingInterval: 0,
        SipStatus: "100",
        Memo: "",
        SipInspItem: []
      };
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
        if (this.CopySipId) {
          this.loadCopyData(this.CopySipId);
        }
      });
    },
    loadCopyData(copyId) {
      const doc = this;
      doc.loadingEdit = true;
      this.$http.get("/api/QualityMgmt/GetSipById", { id: copyId }).then((res) => {
        doc.loadingEdit = false;
        if (res.status === 200) {
          doc.CopySipId = 0;
          const data = doc.normalizeFormDataOnLoad(res.data);
          delete data.SipId;
          data.SipName = (data.SipName || "") + "-COPY";
          data.SipStatus = "100";
          doc.formData = data;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      }).catch(() => {
        doc.loadingEdit = false;
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t("UI.编辑");
      this.editVisible = true;
      this.loadingEdit = true;
      this.getById(row);
    },
    show(index, row) {
      this.canEdit = false;
      this.dialogName = this.$t("UI.查看");
      this.editVisible = true;
      this.loadingEdit = true;
      this.getById(row);
    },
    getById(row) {
      const doc = this;
      doc.formData = {}
      this.$http.get("/api/QualityMgmt/GetSipById", { id: row.SipId }).then((res) => {
        if (res.status === 200) {
          doc.formData = doc.normalizeFormDataOnLoad(res.data);
          doc.loadingEdit = false;
          doc.$nextTick(() => {
            doc.$refs.form && doc.$refs.form.clearValidate();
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
        if (!doc.validateMainSampling()) return;
        if (!doc.validateSipInspItemList()) return;
        if (doc.edit_loading) return;

        doc.edit_loading = true;
        const payload = doc.prepareFormDataForSave();
        const url = payload.SipId ? "/api/QualityMgmt/UpdateSip" : "/api/QualityMgmt/CreateSip";
        payload.DesignedBy = this.$store.state.UserId
        payload.DesignedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss")
        doc.$http.post(url, JSON.stringify(payload)).then((res) => {
          doc.edit_loading = false;
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.editVisible = false;
            if (!payload.SipId) {
              doc.searchData.PageIndex = 1;
            }
            doc.getData();
            doc.CopySipId = 0;
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        }).catch(() => {
          doc.edit_loading = false;
        });
      });
    },
    check(index, row) {
      const doc = this;
      doc.$confirmCheckMsg(function () {
        doc.$http.get("/api/QualityMgmt/ReviewSip", { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/UnReviewSip", { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/ReleaseSip", { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/UnReleaseSip", { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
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
        doc.$http.get("/api/QualityMgmt/ObsoleteSip", { id: row.SipId, UserId: doc.$store.state.UserId }).then((res) => {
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
      const doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/QualityMgmt/DeleteSipById", { id: row.SipId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    copyRow(index, row) {
      this.CopySipId = row.SipId;
      this.$message.success(this.$t("UI.复制成功"));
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
      this.searchData.InventoryId = "";
      this.searchData.SipName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.InventoryId = "";
      this.searchData.SipName = "";
      this.refreshSearch();
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: "SipId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      const filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        return;
      }
      if (this.searchData.InventoryId) {
        filters.push({
          FieldName: "InventoryId",
          FieldValues: [this.searchData.InventoryId],
          Operator: "Equals"
        });
      }
      if (this.searchData.SipName) {
        filters.push({
          FieldName: "SipName",
          FieldValues: [this.searchData.SipName],
          Operator: "Contains"
        });
      }
      if (this.CheckListList.length > 0) {
        filters.push({
          FieldName: "SipStatus",
          FieldValues: this.CheckListList,
          Operator: "Or"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http.post("/api/QualityMgmt/GetSipList", JSON.stringify(sortFilter)).then((res) => {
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
</style>
