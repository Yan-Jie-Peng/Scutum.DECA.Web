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
              <inventory-select :disabled="!canEdit" v-model="formData.ProductId" :filters="InventoryFilters" :name="formData.ProductName" :placeholder="$t('UI.请选择')" @change="onProductChange"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.控制计划类型')" prop="ControlPlanType">
              <el-select v-model="formData.ControlPlanType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in ControlPlanTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.控制计划名称')" prop="ControlPlanName">
              <el-input v-model="formData.ControlPlanName" :disabled="!canEdit" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.控制计划版本')" prop="ControlPlanVersion">
              <el-input v-model="formData.ControlPlanVersion" :disabled="!canEdit" maxlength="10" :placeholder="$t('UI.输入文本')"></el-input>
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
        <el-tab-pane :label="$t('UI.控制计划明细')">
          <el-table v-loading="loadingEdit" :data="formData.ControlPlanItem" border class="table" header-cell-class-name="table-header" :max-height="420" row-key="_rowKey" :expand-row-keys="expandedItemKeys" @expand-change="onItemExpandChange">
            <el-table-column type="expand" width="40">
              <template #default="{ row }">
                <div class="defect-expand" @click.stop>
                  <el-table :data="row.ControlPlanDefect" border size="small" header-cell-class-name="table-header" class="defect-table">
                    <el-table-column prop="DefectId" :label="$t('UI.缺陷档案')" width="240">
                      <template #default="scope">
                        <el-select :disabled="!canEdit" v-model="scope.row.DefectId" filterable clearable :placeholder="$t('UI.请选择')">
                          <el-option v-for="item in DefectList" :key="item.DefectId" :value="item.DefectId" :label="item.DefectName"></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column prop="DefectSeverity" :label="$t('UI.缺陷严重度')" width="240">
                      <template #default="scope">
                        <el-select :disabled="!canEdit" v-model="scope.row.DefectSeverity" filterable clearable :placeholder="$t('UI.请选择')">
                          <el-option v-for="item in DefectSeverityList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.操作')" width="80" align="center">
                      <template #header>
                        <el-tooltip :content="$t('UI.添加明细')" placement="top">
                          <el-button circle icon="el-icon-plus" size="small" :disabled="!canEdit" @click.stop="addDefectRow(row)"></el-button>
                        </el-tooltip>
                      </template>
                      <template #default="scope">
                        <el-button circle icon="el-icon-delete" size="small" :disabled="!canEdit" @click.stop="removeDefectRow(row, scope.$index)"></el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="ControlPlanStage" :label="$t('UI.控制阶段')" min-width="110">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.ControlPlanStage" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in ControlPlanStageList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="RoutingId" :label="$t('UI.工艺路线')" min-width="120">
              <template #default="scope">
                <el-select :disabled="!canEdit || !formData.ProductId" v-model="scope.row.RoutingId" filterable clearable :placeholder="$t('UI.请选择')" @change="onItemRoutingChange(scope.row)">
                  <el-option v-for="item in RoutingList" :key="item.RoutingId" :value="item.RoutingId" :label="item.RoutingName || item.RoutingCode"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="OperationId" :label="$t('UI.工序')" min-width="110">
              <template #default="scope">
                <el-select :disabled="!canEdit || !scope.row.RoutingId" v-model="scope.row.OperationId" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in (scope.row._operationList || [])" :key="item.OperationId" :value="item.OperationId" :label="item.OperationName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="CharacteristicType" :label="$t('UI.特性类型')" min-width="110">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.CharacteristicType" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in CharacteristicTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="CharacteristicName" :label="$t('UI.特性名称')" min-width="110">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.CharacteristicName" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="Specification" :label="$t('UI.规格')" min-width="120">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.Specification" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="MeasurementDevice" :label="$t('UI.测量设备')" min-width="110">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.MeasurementDevice" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="ControlMethod" :label="$t('UI.控制方法')" min-width="110">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.ControlMethod" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="SamplingType" :label="$t('UI.抽样类型')" min-width="110">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.SamplingType" filterable clearable :placeholder="$t('UI.请选择')" @change="onSamplingTypeChange(scope.row)">
                  <el-option v-for="item in SamplingTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="SampleSize" :label="$t('UI.样本数量')" min-width="100">
              <template #default="scope">
                <el-input-number :disabled="!canEdit " v-model="scope.row.SampleSize" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="InspLevel" :label="$t('UI.检验等级')" min-width="110">
              <template #default="scope">
                <el-select :disabled="!canEdit " v-model="scope.row.InspLevel" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in InspLevelList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="AqlValue" :label="$t('UI.AQL值')" min-width="100">
              <template #default="scope">
                <el-input-number :disabled="!canEdit" v-model="scope.row.AqlValue" :min="0" :precision="3" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="SamplingInterval" :label="$t('UI.抽检间隔')" min-width="100">
              <template #default="scope">
                <el-input-number :disabled="!canEdit " v-model="scope.row.SamplingInterval" :min="0" :controls="false"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="ReactionPlan" :label="$t('UI.反应计划')" min-width="110">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.ReactionPlan" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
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
                  <el-button circle icon="el-icon-plus" size="small" :disabled="!canEdit" @click="addItemRow"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-button circle icon="el-icon-delete" size="small" :disabled="!canEdit" @click="removeItemRow(scope.$index)"></el-button>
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
      expandedItemKeys: [],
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
    // 根据枚举列表获取显示文本
    getEnumText(list, val) {
      const o = (list || []).find((a) => a.EnumValue == val);
      return o ? o.DisplayName : val;
    },
    // 获取状态标签样式类名
    getStatusTagClass(status) {
      return this.StatusClassMap[status] || this.StatusClassMap[String(status)] || "";
    },
    // 判断记录是否为指定状态
    isStatus(row, status) {
      return row.ControlPlanStatus == status || row.ControlPlanStatus == String(status);
    },
    // 判断是否为IPQC控制阶段
    isIpqcStage(stage) {
      return stage == IPQC_STAGE || stage == String(IPQC_STAGE);
    },
    // 判断抽样类型是否为「无」
    isSamplingNone(row) {
      return row.SamplingType == SAMPLING_NONE || row.SamplingType == String(SAMPLING_NONE);
    },
    // 判断抽样类型是否为「按批」
    isSamplingByLot(row) {
      return row.SamplingType == SAMPLING_BY_LOT || row.SamplingType == String(SAMPLING_BY_LOT);
    },
    // 判断抽样类型是否为「定时」
    isSamplingByTime(row) {
      return row.SamplingType == SAMPLING_BY_TIME || row.SamplingType == String(SAMPLING_BY_TIME);
    },
    // 判断抽样类型是否为「AQL」
    isSamplingAql(row) {
      return row.SamplingType == SAMPLING_AQL || row.SamplingType == String(SAMPLING_AQL);
    },
    // 设计状态可编辑
    EditVisiable(row) {
      return this.isStatus(row, 100);
    },
    // 设计状态可删除
    DeleteVisiable(row) {
      return this.isStatus(row, 100);
    },
    // 设计状态可审核
    CheckVisiable(row) {
      return this.isStatus(row, 100);
    },
    // 审核状态可撤审
    UnCheckVisiable(row) {
      return this.isStatus(row, 200);
    },
    // 审核状态可发布
    ReleaseVisiable(row) {
      return this.isStatus(row, 200);
    },
    // 发布状态可撤销发布
    UnReleaseVisiable(row) {
      return this.isStatus(row, 300);
    },
    // 发布状态可废止
    ObsoleteVisiable(row) {
      return this.isStatus(row, 300);
    },
    // 加载页面下拉枚举数据源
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
    // 加载缺陷档案下拉数据
    getDefectList() {
      this.$http.post("/api/QualityMgmt/GetDefectList", JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.DefectList = res.data.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    // 产品变更时清空明细工艺路线并重新加载
    onProductChange(val) {
      this.formData.ProductName = val ? val.InventoryName : "";
      (this.formData.ControlPlanItem || []).forEach((item) => {
        item.RoutingId = null;
        item.OperationId = null;
        item._operationList = [];
      });
      this.loadRoutingList(this.formData.ProductId);
    },
    // 根据产品加载已发布工艺路线列表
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
    // 递归扁平化工艺路线工序树并去重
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
    // 根据明细行工艺路线加载工序下拉数据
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
    // 明细行工艺路线变更时重置工序并重新加载
    onItemRoutingChange(row) {
      row.OperationId = null;
      this.loadOperationListForRow(row);
    },
    // 抽样类型变更时重置不相关的抽样字段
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
    // 生成明细行唯一键，用于表格展开行定位
    createItemRowKey(item) {
      if (item && item._rowKey) return item._rowKey;
      if (item && item.ControlPlanItemId) {
        return `item-${item.ControlPlanItemId}`;
      }
      return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    },
    // 明细表格展开行变更时同步展开键
    onItemExpandChange(row, expandedRows) {
      this.expandedItemKeys = (expandedRows || []).map((item) => item._rowKey);
    },
    // 创建空白控制计划明细行
    createEmptyItem() {
      return {
        _rowKey: this.createItemRowKey(),
        ControlPlanStage: null,
        RoutingId: null,
        OperationId: null,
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
    // 添加控制计划明细行
    addItemRow() {
      if (!this.formData.ControlPlanItem) {
        this.formData.ControlPlanItem = [];
      }
      this.formData.ControlPlanItem.push(this.createEmptyItem());
    },
    // 删除控制计划明细行
    removeItemRow(index) {
      const row = this.formData.ControlPlanItem[index];
      if (row && row._rowKey) {
        this.expandedItemKeys = this.expandedItemKeys.filter((key) => key !== row._rowKey);
      }
      this.formData.ControlPlanItem.splice(index, 1);
    },
    // 添加缺陷档案子表行
    addDefectRow(item) {
      if (!item.ControlPlanDefect) {
        item.ControlPlanDefect = [];
      }
      const rowKey = item._rowKey;
      item.ControlPlanDefect.push({});
      if (rowKey && !this.expandedItemKeys.includes(rowKey)) {
        this.expandedItemKeys = [...this.expandedItemKeys, rowKey];
      }
    },
    // 删除缺陷档案子表行
    removeDefectRow(item, index) {
      item.ControlPlanDefect.splice(index, 1);
    },
    // 规范化明细行前端辅助字段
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
    // 详情加载后补全工艺路线和工序下拉数据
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
    // 保存前清理前端辅助字段并补全默认值
    prepareFormDataForSave() {
      const data = JSON.parse(JSON.stringify(this.formData));
      (data.ControlPlanItem || []).forEach((item) => {
        delete item._operationList;
        delete item._rowKey;
        if (item.SampleSize == null) item.SampleSize = 0;
        if (item.AqlValue == null) item.AqlValue = 0;
        if (item.SamplingInterval == null) item.SamplingInterval = 0;
      });
      return data;
    },
    // 校验控制计划明细及缺陷子表
    validateItemList() {
      const list = this.formData.ControlPlanItem || [];
      for (let i = 0; i < list.length; i++) {
        const row = list[i];
        const rowNo = i + 1;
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
        } else if (row.RoutingId && !row.OperationId) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行工序不能为空"));
          return false;
        } else if (!row.RoutingId && row.OperationId) {
          this.$message.warning(this.$t("UI.明细第") + rowNo + this.$t("UI.行工艺路线不能为空"));
          return false;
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
      }
      return true;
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
            console.log(result)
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
      this.getById(row);
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.loadingEdit = false;
      this.dialogName = this.$t("UI.新增");
      this.RoutingList = [];
      this.expandedItemKeys = [];
      this.formData = {
        ProductId: "",
        ProductName: "",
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
      this.getById(row);
    },
    getById(row) {
      const doc = this;
      this.$http.get("/api/QualityMgmt/GetControlPlanById", { id: row.ControlPlanId }).then((res) => {
        if (res.status === 200) {
          doc.formData = res.data;
          console.log(res.data)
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
.defect-expand {
  padding: 10px 20px 10px 50px;
}
.defect-expand-toolbar {
  margin-bottom: 8px;
}
</style>
