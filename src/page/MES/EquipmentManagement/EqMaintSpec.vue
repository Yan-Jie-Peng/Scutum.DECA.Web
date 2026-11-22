<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar :title="$t('UI.设备分类列表')" :show-quick="false" :show-query="false" :show-refresh="false" />
          <el-tree
            class="custom-tree"
            ref="eqClassTree"
            :indent="0"
            :data="classItems"
            default-expand-all
            :expand-on-click-node="false"
            :highlight-current="true"
            v-loading="treeLoading"
            :style="{ width: '250px', height: $store.state.maxTableHeight + 48 + 'px', 'box-sizing': 'border-box', overflow: 'auto', 'margin-top': '10px' }"
            node-key="EqClassId"
            :current-node-key="currentNodeKey"
            @node-click="clickClassNode"
          >
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span class="label-con">
                  <i
                    :class="{
                      'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0),
                      'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0),
                      'tree-node-icon': true
                    }"
                    @click.stop="clickTreeIcon(node)"
                  />
                  <span>{{ node.data.EqClassName }}</span>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="right-panel">
      <SearchToolbar :title="$t('UI.维保规格书')" :showQuick="false" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:10px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.设计') }}</el-checkbox>
              <!-- <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox> -->
              <el-checkbox label="300" class="checkItem-status checkItem-status-purple">{{ $t('UI.发布') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem-status checkItem-status-gray">{{ $t('UI.废止') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.EqMaintSpecCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.EqMaintSpecName" :placeholder="$t('UI.名称')" clearable />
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
                v-if="col.cellType === 'eqMaintSpecStatus'"
                :class="getSpecStatusTagClass(row.EqMaintSpecStatus)"
                class="tag-status"
              >{{ getSpecStatusText(row.EqMaintSpecStatus) }}</div>
              <div
                v-else-if="col.cellType === 'maintCycleType'"
                :class="getCycleTypeTagClass(row.MaintCycleType)"
                class="tag-status"
              >{{ getMaintCycleTypeText(row.MaintCycleType) }}</div>
              <el-tooltip
                v-else-if="col.cellType === 'maintCycleValue'"
                :content="formatCycleValueFull(row.CycleValue, row.MaintCycleType)"
                placement="top"
                :disabled="!formatCycleValueFull(row.CycleValue, row.MaintCycleType)"
              >
                <span class="cycle-value-cell">{{ formatCycleValueShort(row.CycleValue, row.MaintCycleType) }}</span>
              </el-tooltip>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)"  >{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">
                    {{$t('UI.撤审')}}</el-button> -->
                  <el-button text class="main-operation-button" v-show="ReleaseVisiable(row)" @click="releaseSpec($index, row)" :disabled="DisabledBtn(suffix+'Release')">
                    {{$t('UI.发布')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnReleaseVisiable(row)" @click="unReleaseSpec($index, row)" :disabled="DisabledBtn(suffix+'UnRelease')">
                    {{$t('UI.撤销发布')}}</el-button>
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsoleteSpec($index, row)" :disabled="DisabledBtn(suffix+'Obsolete')">
                    {{$t('UI.废止')}}</el-button>

                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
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
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <div v-loading="dialogLoading">
        <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item :label="$t('UI.设备分类')" prop="EqClassId">
                <el-cascader
                  v-model="formData.EqClassId"
                  :options="eqClassTree"
                  :props="eqClassTreeProps"
                  filterable
                  clearable
                  :placeholder="$t('UI.请选择')"
                  :disabled="!canEdit"
                  style="width:100%"
                />
              </el-form-item>
              <el-form-item :label="$t('UI.编码')" prop="EqMaintSpecCode">
                <el-input v-model="formData.EqMaintSpecCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" />
              </el-form-item>
              <el-form-item :label="$t('UI.名称')" prop="EqMaintSpecName">
                <el-input v-model="formData.EqMaintSpecName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" />
              </el-form-item>
              <el-form-item :label="$t('UI.版本')" prop="EqMaintSpecVersion">
                <el-input v-model="formData.EqMaintSpecVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" />
              </el-form-item>
              <el-form-item :label="$t('UI.备注')">
                <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :placeholder="$t('UI.输入备注')" :disabled="!canEdit" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.作业周期')" prop="MaintCycleType">
                <el-select
                  v-model="formData.MaintCycleType"
                  filterable
                  clearable
                  :placeholder="$t('UI.请选择')"
                  :disabled="!canEdit"
                  style="width:100%"
                  @change="onMaintCycleTypeChange"
                >
                  <el-option v-for="item in InspCycleTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName" />
                </el-select>
              </el-form-item>
              <el-form-item v-if="formCycleKind !== 'none'" label="时间设定" prop="CycleValue">
                <EqCycleValueEditor
                  ref="cycleEditor"
                  v-model="formData.CycleValue"
                  :cycle-kind="formCycleKind"
                  :disabled="!canEdit"
                  @inputting="clearCycleValueValidate"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeName">
          <el-tab-pane :label="$t('UI.明细')" name="first">
            <el-table max-height="400" :data="DetailItems" border class="table detail-drag-table" ref="detailTable" header-cell-class-name="table-header" row-key="_rowKey" v-if="editVisible">
              <el-table-column v-if="canEdit" width="40" align="center" class-name="drag-col">
                <template #default>
                  <i class="s-iconfont s-icon-gengduo3 drag-handle"></i>
                </template>
              </el-table-column>
              <el-table-column prop="EqMaintItemSn" :label="$t('UI.序号')" width="70" align="center">
                <template #default="scope">
                  <span>{{ scope.row.EqMaintItemSn }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="EqMaintItemName" :label="$t('UI.参数名称')">
                <template #default="scope">
                  <el-input v-model="scope.row.EqMaintItemName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="MaintStandard" :label="$t('UI.维护标准')">
                <template #default="scope">
                  <el-input :disabled="!canEdit" v-model="scope.row.MaintStandard" :placeholder="$t('UI.输入文本')"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="EstHours" :label="$t('UI.预估时间')" width="90">
                <template #default="scope">
                  <el-input-number v-model="scope.row.EstHours" :placeholder="$t('UI.输入数字')" :controls="false" :min="0" :disabled="!canEdit">
                  </el-input-number>
                </template>
              </el-table-column>
              <el-table-column prop="ToolMaterialDesc" :label="$t('UI.工具物料描述')">
                <template #default="scope">
                  <el-input :disabled="!canEdit" v-model="scope.row.ToolMaterialDesc" :placeholder="$t('UI.输入文本')"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="Memo" :label="$t('UI.备注')">
                <template #default="scope">
                  <el-input :disabled="!canEdit" v-model="scope.row.Memo" :placeholder="$t('UI.输入备注')"></el-input>
                </template>
              </el-table-column>
              <el-table-column align="center" width="60" v-if="canEdit">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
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
import { getEqClassList } from '@/api/equipment/eqClass'
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import EqCycleValueEditor from '@/components/common/EqCycleValueEditor.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/eqMaintSpec'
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
import {
  CYCLE_KIND,
  resolveCycleKind,
  formatCycleValueDisplay,
  parseCycleValue,
  validateCycleRows,
} from '@/utils/eqCycleValue'
import { buildEqClassTree, collectEqClassIdsWithDescendants, EQ_CLASS_TREE_PROPS } from '@/utils/eqClassTree'
import Sortable from 'sortablejs'

const MM = '/api/MaintMgmt'
const EQ_SPEC_STATUS = { DESIGN: 100, REVIEW: 200, RELEASE: 300, OBSOLETE: 500 }
const SPEC_STATUS_LABEL = { 100: 'UI.设计', 200: 'UI.审核', 300: 'UI.发布', 500: 'UI.废止' }

export default {
  name: "EquipmentMaintenanceSpecification",
  components: { UiColumnSettingDialog, EqCycleValueEditor },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      eqClassList: [],
      eqClassTree: [],
      eqClassTreeProps: EQ_CLASS_TREE_PROPS,
      classItems: [],
      currentNodeKey: 0,
      treeLoading: false,
      EQ_CLASS_TREE_ALL_ID: 0,
      EqSpecStatusList: [],
      SpecStatusClassMap: {
        100: 'tag-status-green',
        200: 'tag-status-blue',
        300: 'tag-status-purple',
        500: 'tag-status-gray',
      },
      suffix: 'EQP.EqMaintSpec.',
      InspCycleTypeList: [],
      dialogLoading: false,
      OrderProcessingRecord: [],
      DetailItems: [],
      EquipmentGroupList: [],
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.维保规格书'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        EqMaintSpecCode: "",
        EqMaintSpecName: "",
        EqClassId: null,
        PageIndex: 1,
        PageSize: 20
      },
      CheckListList: ['100', '300'],
      tableData: [],
      ruleForm: {
        EqClassId: [
          { required: true, message: this.$t('UI.请选择设备分类'), trigger: "change" }
        ],
        EqMaintSpecCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        EqMaintSpecName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        EqMaintSpecVersion: [
          { required: true, message: this.$t('UI.请输入版本'), trigger: "change" }
        ],
        MaintCycleType: [
          { required: true, message: this.$t('UI.请选择周期'), trigger: "change" }
        ],
        CycleValue: [
          // 仅保存时校验，避免选星期/日期过程中误报
          { validator: this.validateCycleValue, trigger: 'blur' }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  computed: {
    formCycleKind() {
      return resolveCycleKind(this.getMaintCycleTypeText(this.formData && this.formData.MaintCycleType))
    },
  },
  created() { },
  async mounted() {
    await this.loadColumns();
    this.getData();
    this.initEqClassList();
    this.loadEqSpecStatusList();
    this.loadInspCycleTypeList();
  },
  beforeUnmount() {
    this.destroyDetailSortable()
  },
  watch: {
    editVisible(val) {
      if (val) this.$nextTick(() => this.initDetailSortable())
      else this.destroyDetailSortable()
    },
    canEdit() {
      if (this.editVisible) this.$nextTick(() => this.initDetailSortable())
    },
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
    getMaintCycleTypeText(type) {
      const item = (this.InspCycleTypeList || []).find(a => a.EnumValue == type)
      return item ? item.DisplayName : ''
    },
    getCycleTypeTagClass(val) {
      const text = String(this.getMaintCycleTypeText(val) || '')
      // 按语义配色，拉开对比（避开相近的青/蓝绿）
      if (/班/.test(text)) return 'tag-status-red'
      if (/天|日/.test(text)) return 'tag-status-orange'
      if (/周/.test(text)) return 'tag-status-green'
      if (/月/.test(text)) return 'tag-status-blue'
      if (/季/.test(text)) return 'tag-status-purple'
      if (/年/.test(text)) return 'tag-status-gray'
      if (/次|临时/.test(text)) return 'tag-status-mint'
      return 'tag-status-cyan'
    },
    formatCycleValueFull(raw, cycleType) {
      const kind = resolveCycleKind(this.getMaintCycleTypeText(cycleType))
      const text = formatCycleValueDisplay(raw, kind)
      if (text) return text
      if (raw === 0 || raw === '0') return ''
      return raw != null && String(raw).trim() !== '' ? String(raw) : ''
    },
    formatCycleValueShort(raw, cycleType) {
      const full = this.formatCycleValueFull(raw, cycleType)
      if (!full) return ''
      return full.length > 36 ? `${full.slice(0, 36)}…` : full
    },
    onMaintCycleTypeChange() {
      this.formData.CycleValue = ''
      this.clearCycleValueValidate()
    },
    clearCycleValueValidate() {
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate && this.$refs.form.clearValidate('CycleValue')
      })
    },
    validateCycleValue(rule, value, callback) {
      const kind = this.formCycleKind
      if (kind === CYCLE_KIND.NONE) return callback()
      const rows = this.$refs.cycleEditor
        ? this.$refs.cycleEditor.getRows()
        : parseCycleValue(value, kind)
      const check = validateCycleRows(rows, kind)
      if (!check.ok) {
        if (check.reason === 'time') {
          return callback(new Error(this.$t('UI.请选择') + (this.$t('UI.时间') !== 'UI.时间' ? this.$t('UI.时间') : '时间')))
        }
        if (check.reason === 'weekday') {
          return callback(new Error(this.$t('UI.请选择') + '星期'))
        }
        if (check.reason === 'day' || check.reason === 'month' || check.reason === 'part') {
          return callback(new Error(this.$t('UI.请选择') + this.$t('UI.周期')))
        }
        return callback(new Error(this.$t('UI.请选择') + this.$t('UI.周期')))
      }
      return callback()
    },
    loadInspCycleTypeList() {
      this.$http.post(`${MM}/GetEqMaintCycleTypeList`, JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.InspCycleTypeList = res.data || []
        }
      })
    },
    postMaintAction(action, params) {
      const qs = Object.keys(params)
        .map(k => `${k}=${encodeURIComponent(params[k])}`)
        .join('&')
      return this.$http.post(`${MM}/${action}?${qs}`)
    },
    buildMaintSpecDto(form, items, userId) {
      const mapItem = (item) => ({
        EqMaintItemId: item.EqMaintItemId || item.EquipmentMaintenanceParameterId || 0,
        EqMaintItemSn: item.EqMaintItemSn ?? item.SN ?? 0,
        EqMaintItemName: item.EqMaintItemName,
        MaintMethod: item.MaintMethod || '',
        MaintStandard: item.MaintStandard || '',
        EstHours: item.EstHours || 0,
        ToolMaterialDesc: item.ToolMaterialDesc || '',
        Memo: item.Memo || '',
      })
      return {
        EqMaintSpecId: form.EqMaintSpecId || form.EquipmentMaintenanceSpecificationId || 0,
        EqClassId: form.EqClassId || 0,
        EqMaintSpecCode: form.EqMaintSpecCode || form.MaintenanceSpcCode || '',
        EqMaintSpecName: form.EqMaintSpecName || form.MaintenanceSpcName || '',
        EqMaintSpecVersion: form.EqMaintSpecVersion || form.MaintenanceSpcVersion || '',
        EqMaintSpecStatus: form.EqMaintSpecStatus || EQ_SPEC_STATUS.DESIGN,
        MaintCycleType: form.MaintCycleType || 0,
        CycleValue: form.CycleValue == null ? '' : String(form.CycleValue),
        Memo: form.Memo || '',
        DesignedBy: form.DesignedBy || userId || 0,
        DesignedAt: form.DesignedAt || new Date().toISOString(),
        OpUserId: userId || 0,
        OpDateTime: new Date().toISOString(),
        EqMaintItem: (items || []).map(mapItem),
      }
    },
    parseMaintSpecDto(dto) {
      if (!dto) return { DetailItems: [] }
      const rawItems = [...(dto.EqMaintItem || [])].sort((a, b) => (a.EqMaintItemSn || 0) - (b.EqMaintItemSn || 0))
      const items = rawItems.map((item, idx) => ({
        ...item,
        _rowKey: item.EqMaintItemId ? `id-${item.EqMaintItemId}` : `new-${idx}-${Date.now()}`,
        EqMaintItemName: item.EqMaintItemName,
        MaintStandard: item.MaintStandard || '',
        EstHours: item.EstHours || 0,
        ToolMaterialDesc: item.ToolMaterialDesc || '',
        Memo: item.Memo || '',
      }))
      const cycleValue = dto.CycleValue == null || dto.CycleValue === 0 ? '' : String(dto.CycleValue)
      return { ...dto, CycleValue: cycleValue, DetailItems: items }
    },
    loadEqSpecStatusList() {
      this.$http.post(`${MM}/GetEqSpecStatusList`).then(res => {
        if (res.status == 200) {
          this.EqSpecStatusList = res.data || []
        }
      })
    },
    rebuildClassTreeItems() {
      const tree = buildEqClassTree(this.eqClassList)
      this.classItems = [{
        EqClassId: this.EQ_CLASS_TREE_ALL_ID,
        EqClassName: this.$t('UI.全部'),
        children: tree,
        hasChildren: tree.length > 0,
      }]
      this.eqClassTree = tree
    },
    syncClassTreeCurrentKey() {
      this.$nextTick(() => {
        const tree = this.$refs.eqClassTree
        if (tree && this.currentNodeKey !== '' && this.currentNodeKey != null) {
          tree.setCurrentKey(this.currentNodeKey)
        }
      })
    },
    clickTreeIcon(node) {
      node.expanded = !node.expanded
    },
    clickClassNode(data) {
      const isAll = data.EqClassId === this.EQ_CLASS_TREE_ALL_ID || data.EqClassId === '0'
      this.currentNodeKey = data.EqClassId
      this.searchData.EqClassId = isAll ? null : data.EqClassId
      this.refreshSearch()
    },
    initEqClassList() {
      this.treeLoading = true
      getEqClassList({}).then(res => {
        this.treeLoading = false
        if (res.status == 200) {
          const list = res.data.Collection || []
          this.eqClassList = list
          this.rebuildClassTreeItems()
          this.EquipmentGroupList = list.map(c => ({
            EqClassId: c.EqClassId,
            EqClassName: c.EqClassName,
          }))
          if (this.currentNodeKey === '' || this.currentNodeKey == null) {
            this.currentNodeKey = this.EQ_CLASS_TREE_ALL_ID
          }
          this.syncClassTreeCurrentKey()
        }
      }).catch(() => { this.treeLoading = false })
    },
    isSpecStatus(row, status) {
      return row.EqMaintSpecStatus == status || row.EqMaintSpecStatus == String(status)
    },
    getSpecStatusTagClass(status) {
      return this.SpecStatusClassMap[status] || this.SpecStatusClassMap[String(status)] || ''
    },
    getSpecStatusText(status) {
      const o = (this.EqSpecStatusList || []).find(a => a.EnumValue == status)
      if (o) return o.DisplayName
      const key = SPEC_STATUS_LABEL[Number(status)]
      return key ? this.$t(key) : String(status)
    },
    nextDetailRowKey() {
      return `new-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    },
    renumberDetailSn() {
      ;(this.DetailItems || []).forEach((row, i) => {
        row.EqMaintItemSn = i + 1
      })
    },
    destroyDetailSortable() {
      if (this._detailSortable) {
        this._detailSortable.destroy()
        this._detailSortable = null
      }
    },
    initDetailSortable() {
      this.destroyDetailSortable()
      if (!this.canEdit || !this.editVisible) return
      const table = this.$refs.detailTable
      const el = table && (table.$el || table)
      const tbody = el && el.querySelector && el.querySelector('.el-table__body-wrapper tbody')
      if (!tbody) return
      this._detailSortable = Sortable.create(tbody, {
        handle: '.drag-handle',
        animation: 150,
        onEnd: ({ oldIndex, newIndex }) => {
          if (oldIndex == null || newIndex == null || oldIndex === newIndex) return
          const list = this.DetailItems
          const moved = list.splice(oldIndex, 1)[0]
          list.splice(newIndex, 0, moved)
          this.renumberDetailSn()
        },
      })
    },
    EditVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.DESIGN) },
    DeleteVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.DESIGN) },
    // CheckVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.DESIGN) },
    // UnCheckVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.REVIEW) },
    ReleaseVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.DESIGN) },
    UnReleaseVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.RELEASE) },
    ObsoleteVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.RELEASE) },
    _actionDone(res, successMsg) {
      if (res.status == 200) {
        this.$message.success(successMsg)
        this.getData()
      } else {
        this.$message.error(this.resMessage(res))
      }
    },
    // review(row) {
    //   const id = row.EqMaintSpecId
    //   const userId = this.$store.state.UserId
    //   this.$confirmCheckMsg(() => {
    //     this.postMaintAction('ReviewEqMaintSpec', { id, userId }).then(res => {
    //       this._actionDone(res, this.$t('UI.审核成功'))
    //     })
    //   })
    // },
    // unReview(row) {
    //   const id = row.EqMaintSpecId
    //   const userId = this.$store.state.UserId
    //   this.$confirmUnCheckMsg(() => {
    //     this.postMaintAction('UnReviewEqMaintSpec', { id, userId }).then(res => {
    //       this._actionDone(res, this.$t('UI.撤销审核成功'))
    //     })
    //   })
    // },
    releaseSpec(i, row) {
      const id = row.EqMaintSpecId
      const userId = this.$store.state.UserId
      this.$confirm(this.$t('UI.确定要发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.postMaintAction('ReleaseEqMaintSpec', { id, userId }).then(res => {
          this._actionDone(res, this.$t('UI.发布成功'))
        })
      }).catch(() => { })
    },
    unReleaseSpec(i, row) {
      const id = row.EqMaintSpecId
      const userId = this.$store.state.UserId
      this.$confirm(this.$t('UI.确定要撤销发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.postMaintAction('UnReleaseEqMaintSpec', { id, userId }).then(res => {
          this._actionDone(res, this.$t('UI.撤销发布成功'))
        })
      }).catch(() => { })
    },
    obsoleteSpec(i, row) {
      const id = row.EqMaintSpecId
      const userId = this.$store.state.UserId
      this.$confirm(this.$t('UI.废止') + '?', this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.postMaintAction('ObsoleteEqMaintSpec', { id, userId }).then(res => {
          this._actionDone(res, this.$t('UI.废止') + this.$t('UI.成功'))
        })
      }).catch(() => { })
    },
    addDetail() {
      this.DetailItems.push({
        EqMaintItemId: 0,
        _rowKey: this.nextDetailRowKey(),
        EqMaintItemSn: this.DetailItems.length + 1,
        EqMaintItemName: '',
        MaintStandard: '',
        EstHours: 0,
        ToolMaterialDesc: '',
        Memo: '',
      });
      this.renumberDetailSn()
      this.$nextTick(() => this.initDetailSortable())
    },
    // 删除操作
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.DetailItems.splice(index, 1);
        doc.renumberDetailSn();
        doc.$nextTick(() => doc.initDetailSortable());
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.EqMaintSpecCode = "";
      this.searchData.EqMaintSpecName = "";
      this.searchData.EqClassId = null;
      this.currentNodeKey = this.EQ_CLASS_TREE_ALL_ID;
      this.syncClassTreeCurrentKey();
      this.CheckListList = ['100', '300'];
      this.refreshSearch();
    },

    getData() {
      var sortFilter = {
        sortConditions: [
          { FieldName: 'EqClassParentId', Operator: 'ASC' },
          { FieldName: 'EqClassId', Operator: 'ASC' },
          { FieldName: 'MaintCycleType', Operator: 'ASC' },
          { FieldName: 'EqMaintSpecName', Operator: 'ASC' },
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.EqMaintSpecName) {
        filters.push({ FieldName: "EqMaintSpecName", FieldValues: [this.searchData.EqMaintSpecName], Operator: "Contains" });
      }
      if (this.searchData.EqMaintSpecCode) {
        filters.push({ FieldName: "EqMaintSpecCode", FieldValues: [this.searchData.EqMaintSpecCode], Operator: "Contains" });
      }
      if (this.searchData.EqClassId) {
        const classIds = collectEqClassIdsWithDescendants(this.eqClassList, this.searchData.EqClassId)
        filters.push({
          FieldName: 'EqClassId',
          FieldValues: classIds.length ? classIds : [this.searchData.EqClassId],
          Operator: classIds.length > 1 ? 'Or' : 'Equals',
        })
      }
      if (this.CheckListList && this.CheckListList.length > 0) {
        filters.push({ FieldName: 'EqMaintSpecStatus', FieldValues: this.CheckListList, Operator: 'Or' })
      }

      sortFilter.filterConditions = filters;
      this.fetchList(sortFilter);
    },
    fetchList(sortFilter) {
      this.loading = true
      this.$http.post(`${MM}/GetEqMaintSpecList`, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data
          this.TotalCount = result.TotalCount
          this.tableData = result.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.loading = false })
    },
    deleteRow(index, row) {
      this.$confirmMsg(() => {
        this.$http.get(`${MM}/DeleteEqMaintSpecById`, { id: row.EqMaintSpecId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },

    saveEdit() {
      this.renumberDetailSn()
      this.$refs['form'].validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        this.edit_loading = true
        const form = { ...this.formData }
        if (!form.EqMaintSpecStatus) {
          form.EqMaintSpecStatus = EQ_SPEC_STATUS.DESIGN
        }
        form.DesignedBy = this.$store.state.UserId
        form.DesignedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss')
        const dto = this.buildMaintSpecDto(form, this.DetailItems, this.$store.state.UserId)
        const url = dto.EqMaintSpecId ? `${MM}/UpdateEqMaintSpec` : `${MM}/CreateEqMaintSpec`
        this.$http.post(url, JSON.stringify(dto)).then(res => {
          this.edit_loading = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.editVisible = false
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch(() => { this.edit_loading = false })
      })
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.$forceUpdate();
      this.DetailItems = []
      this.formData = {
        EqMaintSpecStatus: EQ_SPEC_STATUS.DESIGN,
        MaintCycleType: '',
        CycleValue: '',
        Memo: '',
      };
      if (this.searchData.EqClassId) {
        this.formData.EqClassId = this.searchData.EqClassId
      }

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
        if (this.searchData.EqClassId) {
          this.formData.EqClassId = this.searchData.EqClassId
        }
      });
    },

    //详情展示
    show(index, row) {
      this.canEdit = false;
      this.getById(row)

    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.DetailItems = []
      this.getById(row)

    },

    // check(index, row) { this.review(row) },
    // uncheck(index, row) { this.unReview(row) },
    loadById(row) {
      this.dialogLoading = true
      this.$http.get(`${MM}/GetEqMaintSpecById`, { id: row.EqMaintSpecId }).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          const mapped = this.parseMaintSpecDto(res.data)
          this.formData = mapped
          this.DetailItems = mapped.DetailItems || []
          this.renumberDetailSn()
          this.$nextTick(() => this.initDetailSortable())
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    getById(row) {
      this.editVisible = true;
      this.edit_loading = false;
      this.DetailItems = [];
      this.loadById(row);
    },
  }
};
</script>
<style scoped>
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
.cycle-value-cell {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
.drag-handle {
  cursor: move;
  color: #666;
}
.detail-drag-table :deep(.drag-col .cell) {
  padding: 0;
}
</style>
