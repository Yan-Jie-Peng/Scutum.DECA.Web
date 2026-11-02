<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.维保规格书')" :showQuick="false" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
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
              <span v-else-if="col.cellType === 'maintCycleType'">{{ getMaintCycleTypeText(row.MaintCycleType) }}</span>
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
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">
                    {{$t('UI.撤审')}}</el-button>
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

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <div v-loading="dialogLoading">
        <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
          <el-row>

            <el-col :span="8">
              <el-form-item :label="$t('UI.设备分类')" prop="EqClassId">
                <el-select v-model="formData.EqClassId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="item in eqClassList" :key="item.EqClassId" :value="item.EqClassId" :label="item.EqClassName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.编码')" prop="EqMaintSpecCode">
                <el-input v-model="formData.EqMaintSpecCode" style="height: 30px; line-height: 30px;" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.名称')" prop="EqMaintSpecName">
                <el-input v-model="formData.EqMaintSpecName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
          
            <el-col :span="8">
              <el-form-item :label="$t('UI.版本')" prop="EqMaintSpecVersion">
                <el-input v-model="formData.EqMaintSpecVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.作业周期')" prop="MaintCycleType">
                <el-select v-model="formData.MaintCycleType" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="item in InspCycleTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.周期')" prop="CycleValue">
                <el-input-number v-model="formData.CycleValue" :min="0" :precision="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit" style="width:100%"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('UI.备注')">
                <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeName">
          <el-tab-pane :label="$t('UI.明细')" name="first">
            <el-table max-height="400" :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
              <el-table-column prop="EqMaintItemSn" :label="$t('UI.序号')">
                <template #default="scope">
                  <el-input-number v-model="scope.row.EqMaintItemSn" :placeholder="$t('UI.输入数字')" :controls="false" :min="0" :disabled="!canEdit"></el-input-number>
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

const MM = '/api/MaintMgmt'
const EQ_SPEC_STATUS = { DESIGN: 100, REVIEW: 200, RELEASE: 300, OBSOLETE: 500 }
const SPEC_STATUS_LABEL = { 100: 'UI.设计', 200: 'UI.审核', 300: 'UI.发布', 500: 'UI.废止' }

export default {
  name: "EquipmentMaintenanceSpecification",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      eqClassList: [],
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
        PageIndex: 1,
        PageSize: 20
      },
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
          { required: true, message: this.$t('UI.输入数字'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  async mounted() {
    await this.loadColumns();
    this.getData();
    this.initEqClassList();
    this.loadEqSpecStatusList();
    this.loadInspCycleTypeList();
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
        CycleValue: form.CycleValue || 0,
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
      const items = (dto.EqMaintItem || []).map(item => ({
        ...item,
        EqMaintItemName: item.EqMaintItemName,
        MaintStandard: item.MaintStandard || '',
        EstHours: item.EstHours || 0,
        ToolMaterialDesc: item.ToolMaterialDesc || '',
        Memo: item.Memo || '',
      }))
      return { ...dto, DetailItems: items }
    },
    loadEqSpecStatusList() {
      this.$http.post(`${MM}/GetEqSpecStatusList`).then(res => {
        if (res.status == 200) {
          this.EqSpecStatusList = res.data || []
        }
      })
    },
    initEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          this.eqClassList = res.data.Collection || []
          this.EquipmentGroupList = this.eqClassList.map(c => ({
            EqClassId: c.EqClassId,
            EqClassName: c.EqClassName,
          }))
        }
      })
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
    EditVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.DESIGN) },
    DeleteVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.DESIGN) },
    CheckVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.DESIGN) },
    UnCheckVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.REVIEW) },
    ReleaseVisiable(row) { return this.isSpecStatus(row, EQ_SPEC_STATUS.REVIEW) },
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
    review(row) {
      const id = row.EqMaintSpecId
      const userId = this.$store.state.UserId
      this.$confirmCheckMsg(() => {
        this.postMaintAction('ReviewEqMaintSpec', { id, userId }).then(res => {
          this._actionDone(res, this.$t('UI.审核成功'))
        })
      })
    },
    unReview(row) {
      const id = row.EqMaintSpecId
      const userId = this.$store.state.UserId
      this.$confirmUnCheckMsg(() => {
        this.postMaintAction('UnReviewEqMaintSpec', { id, userId }).then(res => {
          this._actionDone(res, this.$t('UI.撤销审核成功'))
        })
      })
    },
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
        EqMaintItemSn: 0,
        EqMaintItemName: '',
        MaintStandard: '',
        Memo: '',
      });
    },
    // 删除操作
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.DetailItems.splice(index, 1);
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
      this.refreshSearch();
    },

    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "EqMaintSpecId", Operator: "DESC" }],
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
        Memo: '',
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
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

    check(index, row) { this.review(row) },
    uncheck(index, row) { this.unReview(row) },
    loadById(row) {
      this.dialogLoading = true
      this.$http.get(`${MM}/GetEqMaintSpecById`, { id: row.EqMaintSpecId }).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          const mapped = this.parseMaintSpecDto(res.data)
          this.formData = mapped
          this.DetailItems = mapped.DetailItems || []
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
</style>
