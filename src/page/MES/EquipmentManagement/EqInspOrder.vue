<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.点检单')" :showQuick="false" :popoverWidth="520" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:10px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.新建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.执行') }}</el-checkbox>
              <el-checkbox label="300" class="checkItem-status checkItem-status-blue">{{ $t('UI.已完成') }}</el-checkbox>
              <el-checkbox label="400" class="checkItem-status checkItem-status-gray">{{ $t('UI.已关闭') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <newOption v-model="searchData.EqId" filterable :placeholder="$t('UI.设备')" :optionData="searchEqList" value="EqId" :labelArray="['EqCode', ' ', 'EqName']"></newOption>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.OrderNO" :placeholder="$t('UI.单据号')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" style="width:100%" @change="changeDate" />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="OrderNO" :label="$t('UI.单据号')" />
          <el-table-column prop="PlanDate" :label="$t('UI.单据日期')" :formatter="DateTimeFormat" />
          <el-table-column prop="EqInspOrderStatus" :label="$t('UI.状态')" width="90">
            <template #default="{row}">
              <div v-show="String(row.EqInspOrderStatus)=='100'" class="tag-status tag-status-orange">{{ $t('UI.新建') }}</div>
              <div v-show="String(row.EqInspOrderStatus)=='200'" class="tag-status tag-status-purple">{{ $t('UI.执行') }}</div>
              <div v-show="String(row.EqInspOrderStatus)=='300'" class="tag-status tag-status-blue">{{ $t('UI.已完成') }}</div>
              <div v-show="String(row.EqInspOrderStatus)=='400'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="EqCode" :label="$t('UI.设备编码')" />
          <el-table-column prop="EqName" :label="$t('UI.设备名称')" />
          <el-table-column prop="EqInspSpecName" :label="$t('UI.点检规格书')" />
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)" :disabled="DisabledBtn(suffix+'View')">{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="start($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.启动') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CompleteVisiable(row)" @click="complete($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.完成') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="close($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.关闭') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" text style="font-size:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount" />
      </div>
    </div>

    <el-dialog class="dialog-medium" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.单据号') + ':'" prop="OrderNO">
              <el-input v-model="formData.OrderNO" :disabled="!canEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.单据日期') + ':'" prop="PlanDate">
              <el-date-picker v-model="formData.PlanDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" :disabled="!canEdit" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="canEdit">
            <el-form-item :label="$t('UI.设备分类') + ':'" prop="EqClassId">
              <el-select v-model="formData.EqClassId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeEqClass">
                <el-option v-for="item in eqClassList" :key="item.EqClassId" :value="item.EqClassId" :label="item.EqClassName" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.设备') + ':'" prop="EqId">
              <el-select v-if="canEdit" v-model="formData.EqId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
                <el-option v-for="item in equipmentList" :key="item.EqId" :value="item.EqId" :label="item.EqCode + ' ' + item.EqName" />
              </el-select>
              <el-input v-else :model-value="(formData.EqCode || '') + ' ' + (formData.EqName || '')" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.点检规格书') + ':'" prop="EqInspSpecId">
              <el-input :class="canEdit ? 'input-with-select' : 'input-with-select input-with-select-disabled'" v-if="canEdit">
                <template #prepend>
                  <el-select v-if="loadingEqInspSpec" v-model="formData.EqInspSpecId" filterable clearable :placeholder="$t('UI.请选择规格书')" @change="selectEqInspSpec(formData.EqInspSpecId)">
                    <el-option v-for="item in eqInspSpecList" :key="item.EqInspSpecId" :value="item.EqInspSpecId" :label="item.EqInspSpecName" />
                  </el-select>
                  <span v-else>{{ $t('UI.加载中...') }}</span>
                </template>
                <template #append>
                  <el-button icon="el-icon-refresh" @click="getEqInspSpecList" />
                </template>
              </el-input>
              <el-input v-else v-model="formData.EqInspSpecName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :disabled="!canEdit" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs>
        <el-tab-pane :label="$t('UI.点检项目')">
          <el-table :data="formData.EqInspDetail" class="table" ref="eqInspDetailTable" header-cell-class-name="table-header" :max-height="350" border>
            <el-table-column prop="EqInspItemSn" :label="$t('UI.序号')" width="70" />
            <el-table-column prop="EqInspItemName" :label="$t('UI.检验项目')" min-width="120" />
            <el-table-column prop="NominalValue" :label="$t('UI.目标值')" min-width="90" />
            <el-table-column prop="LslValue" :label="$t('UI.下限LSL')" min-width="90" />
            <el-table-column prop="UslValue" :label="$t('UI.上限USL')" min-width="90" />
            <el-table-column prop="InspMethodDesc" :label="$t('UI.检验方法描述')" min-width="140" show-overflow-tooltip />
            <el-table-column prop="EqInspValue" :label="$t('UI.点检结果值')" min-width="120">
              <template #default="scope">
                <el-input v-model="scope.row.EqInspValue" :disabled="!canEdit" />
              </template>
            </el-table-column>
            <el-table-column prop="EqInspResult" :label="$t('UI.点检结果')" width="150">
              <template #default="scope">
                <el-radio-group v-model="scope.row.EqInspResult" size="small" v-if="canEdit">
                  <el-radio :label="1" @click.stop="toggleInspResultByRadio(scope.row, 1)"><span style="color:green">{{ $t('UI.合格') }}</span></el-radio>
                  <el-radio :label="-1" @click.stop="toggleInspResultByRadio(scope.row, -1)"><span style="color:red">{{ $t('UI.不合格') }}</span></el-radio>
                </el-radio-group>
                <span v-else :style="{ color: scope.row.EqInspResult == 1 ? 'green' : scope.row.EqInspResult == -1 ? 'red' : '#000' }">{{ getInspResultText(scope.row.EqInspResult) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="Remark" :label="$t('UI.备注')" min-width="120">
              <template #default="scope">
                <el-input v-model="scope.row.Remark" :disabled="!canEdit" />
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
  </div>
</template>

<script>
import { getEqClassList } from '@/api/equipment/eqClass'
import { getEqList } from '@/api/equipment/eq'

export default {
  name: 'EqInspOrder',
  data() {
    return {
      suffix: 'EQP.EquipmentInspectionOrder.',
      eqClassList: [],
      searchEqList: [],
      equipmentList: [],
      eqInspSpecList: [],
      ValueTypeList: [],
      loadingEqInspSpec: true,
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: '',
      searchData: {
        EqId: '',
        OrderNO: '',
        DataRange: null,
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        OrderNO: [{ required: true, message: this.$t('UI.请填写点检单号'), trigger: 'change' }],
        PlanDate: [{ required: true, message: this.$t('UI.请选择点检日期'), trigger: 'change' }],
        EqId: [{ required: true, message: this.$t('UI.请选择设备'), trigger: 'change' }],
        EqInspSpecId: [{ required: true, message: this.$t('UI.请选择点检规格书'), trigger: 'change' }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      CheckListList: ['100', '200', '300'],
    }
  },
  computed: {
    canEditHeader() {
      return this.canEdit && String(this.formData.EqInspOrderStatus || '100') === '100'
    },
  },
  mounted() {
    this.searchData.DataRange = this.getDefaultDateRange()
    this.loadValueTypeList()
    this.initEqClassList()
    this.loadSearchEqList()
    this.getData()
  },
  methods: {
    getDefaultDateRange() {
      return [
        this.$moment().add(-15, 'days').format('YYYY-MM-DD'),
        this.$moment().add(15, 'days').format('YYYY-MM-DD'),
      ]
    },
    loadValueTypeList() {
      this.$http.post('/api/SystemMgmt/GetValueTypeList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.ValueTypeList = JSON.parse(res.data) || []
        }
      })
    },
    getValueTypeEnum(...labels) {
      const names = labels.map(l => (String(l).startsWith('UI.') ? this.$t(l) : l))
      const item = (this.ValueTypeList || []).find(a => names.includes(a.DisplayName))
      return item ? item.EnumValue : null
    },
    isValueTypeOf(vt, ...labels) {
      const ev = this.getValueTypeEnum(...labels)
      return ev != null && (vt == ev || vt == String(ev))
    },
    isBoolValueType(vt) {
      return this.isValueTypeOf(vt, 'UI.布尔', '布尔')
    },
    isNumericValueType(vt) {
      return this.isValueTypeOf(vt, 'UI.数值', '数值')
    },
    isRangeValueType(vt) {
      return this.isValueTypeOf(vt, 'UI.范围', '范围')
    },
    toInt(val) {
      if (val === null || val === undefined) return val
      const n = typeof val === 'string' ? parseInt(val, 10) : val
      return Number.isNaN(n) ? val : n
    },
    getInspResultText(val) {
      const v = this.toInt(val)
      if (v === 1) return this.$t('UI.合格')
      if (v === -1) return this.$t('UI.不合格')
      return '-'
    },
    toggleInspResultByRadio(row, val) {
      const cur = this.toInt(row.EqInspResult)
      if (cur === val) {
        setTimeout(() => { row.EqInspResult = 0 }, 0)
      } else {
        row.EqInspResult = val
      }
    },
    changeEqInspItemValue(item) {
      let bool = true
      const val = parseFloat(item.EqInspValue)
      if (item.LslValue && !Number.isNaN(val) && val < parseFloat(item.LslValue)) bool = false
      if (item.UslValue && !Number.isNaN(val) && val > parseFloat(item.UslValue)) bool = false
      if (!item.LslValue && !item.UslValue && item.NominalValue && !Number.isNaN(val)) {
        if (parseFloat(item.NominalValue) != val) bool = false
      }
      item.EqInspResult = bool ? 1 : -1
    },
    initEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          this.eqClassList = JSON.parse(res.data).Collection || []
        }
      })
    },
    loadSearchEqList() {
      getEqList({}).then(res => {
        if (res.status == 200) {
          this.searchEqList = JSON.parse(res.data).Collection || []
        }
      })
    },
    loadEquipmentList(eqClassId) {
      if (!eqClassId) {
        this.equipmentList = []
        return Promise.resolve()
      }
      return getEqList({
        filterConditions: [{ FieldName: 'EqClassId', FieldValues: [eqClassId], Operator: 'Equals' }],
      }).then(res => {
        if (res.status == 200) {
          this.equipmentList = JSON.parse(res.data).Collection || []
        }
      })
    },
    changeEqClass(eqClassId) {
      this.formData.EqId = ''
      this.formData.EqInspSpecId = ''
      this.eqInspSpecList = []
      this.formData.EqInspDetail = []
      if (eqClassId) {
        this.loadEquipmentList(eqClassId)
        this.getEqInspSpecList()
      } else {
        this.equipmentList = []
      }
    },
    getEqInspSpecList() {
      return new Promise(resolve => {
        if (!this.formData.EqClassId) {
          this.loadingEqInspSpec = true
          this.eqInspSpecList = []
          resolve()
          return
        }
        this.loadingEqInspSpec = false
        const sortFilter = {
          filterConditions: [
            { FieldName: 'EqInspSpecStatus', FieldValues: [300], Operator: 'Equals' },
            { FieldName: 'EqClassId', FieldValues: [this.formData.EqClassId], Operator: 'Equals' },
          ],
        }
        this.$http.post('/api/MaintMgmt/GetEqInspSpecList', JSON.stringify(sortFilter)).then(res => {
          this.loadingEqInspSpec = true
          if (res.status == 200) {
            this.eqInspSpecList = JSON.parse(res.data).Collection || []
          }
          resolve()
        }).catch(() => {
          this.loadingEqInspSpec = true
          resolve()
        })
      })
    },
    selectEqInspSpec(specId) {
      if (!specId) {
        this.formData.EqInspDetail = []
        return
      }
      this.$http.get('/api/MaintMgmt/GetEqInspSpecById', { id: specId }).then(res => {
        if (res.status == 200) {
          const spec = JSON.parse(res.data)
          this.formData.EqInspSpecName = spec.EqInspSpecName
          this.formData.EqInspDetail = (spec.EqInspItem || []).map(item => {
            const row = {
              EqInspDetailId: 0,
              EqInspOrderId: 0,
              EqInspItemId: item.EqInspItemId,
              EqInspValue: this.isBoolValueType(item.ValueType) ? '1' : '',
              EqInspResult: 0,
              Remark: '',
              EqInspItemSn: item.EqInspItemSn,
              EqInspItemName: item.EqInspItemName,
              ValueType: item.ValueType,
              ValuePrecision: item.ValuePrecision,
              NominalValue: item.NominalValue,
              LslValue: item.LslValue,
              UslValue: item.UslValue,
              InspMethodDesc: item.InspMethodDesc,
            }
            if (this.isNumericValueType(item.ValueType)) {
              row.EqInspValue = null
            }
            return row
          })
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    mergeSpecFieldsToDetail(specItems) {
      const list = Array.isArray(this.formData.EqInspDetail) ? this.formData.EqInspDetail : []
      list.forEach(detail => {
        const spec = (specItems || []).find(s => s.EqInspItemId == detail.EqInspItemId)
        if (!spec) return
        detail.EqInspItemSn = spec.EqInspItemSn
        detail.EqInspItemName = spec.EqInspItemName
        detail.ValueType = spec.ValueType
        detail.ValuePrecision = spec.ValuePrecision
        detail.NominalValue = spec.NominalValue
        detail.LslValue = spec.LslValue
        detail.UslValue = spec.UslValue
        detail.InspMethodDesc = spec.InspMethodDesc
        if (this.isNumericValueType(spec.ValueType) && detail.EqInspValue === '') {
          detail.EqInspValue = null
        }
        detail.EqInspResult = this.toInt(detail.EqInspResult)
      })
    },
    EditVisiable(row) {
      return row.EqInspOrderStatus == '100' || row.EqInspOrderStatus == '200' || row.EqInspOrderStatus == 100 || row.EqInspOrderStatus == 200
    },
    StartVisiable(row) {
      return row.EqInspOrderStatus == '100' || row.EqInspOrderStatus == 100
    },
    DeleteVisiable(row) {
      return row.EqInspOrderStatus == '100' || row.EqInspOrderStatus == 100
    },
    CompleteVisiable(row) {
      return row.EqInspOrderStatus == '200' || row.EqInspOrderStatus == 200
    },
    CloseVisiable(row) {
      return row.EqInspOrderStatus == '300' || row.EqInspOrderStatus == 300
    },
    changeDate() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.EqId = ''
      this.searchData.OrderNO = ''
      this.searchData.DataRange = this.getDefaultDateRange()
      this.refreshSearch()
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'EqInspOrderId', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
      }
      const filters = []
      if (this.searchData.EqId) {
        filters.push({ FieldName: 'EqId', FieldValues: [this.searchData.EqId], Operator: 'Equals' })
      }
      if (this.searchData.OrderNO) {
        filters.push({ FieldName: 'OrderNO', FieldValues: [this.searchData.OrderNO], Operator: 'Contains' })
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({
          FieldName: 'PlanDate',
          FieldValues: [this.$moment(this.searchData.DataRange[0]).format('YYYY-MM-DD')],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
        filters.push({
          FieldName: 'PlanDate',
          FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        })
      }
      if (this.CheckListList.length > 0) {
        filters.push({ FieldName: 'EqInspOrderStatus', FieldValues: this.CheckListList, Operator: 'Or' })
      }
      sortFilter.filterConditions = filters
      this.loading = true
      this.$http.post('/api/MaintMgmt/GetEqInspOrderList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount
          this.tableData = result.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.loading = false })
    },
    handleAdd() {
      this.canEdit = true
      this.editVisible = true
      this.dialogName = this.$t('UI.新增')
      this.$nextTick(() => {
        this.formData = {
          Memo: '',
          EqInspDetail: [],
          PlanDate: this.$moment().format('YYYY-MM-DD'),
          EqInspOrderStatus: '100',
          EqClassId: '',
        }
        this.equipmentList = []
        this.eqInspSpecList = []
        this.$http.get('/api/SystemMgmt/GetOrderNo', { businessType: 'EquipmentInspectionOrder' }).then(res => {
          if (res.status == 200) {
            this.formData.OrderNO = JSON.parse(res.data)
          }
        })
        this.$refs.formData.resetFields()
      })
    },
    show(index, row) {
      this.canEdit = false
      this.dialogName = this.$t('UI.查看')
      this.getById(row)
    },
    handleEdit(index, row) {
      this.canEdit = true
      this.dialogName = this.$t('UI.编辑')
      this.getById(row)
    },
    getById(row) {
      this.$http.get('/api/MaintMgmt/GetEqInspOrderById', { id: row.EqInspOrderId }).then(async res => {
        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        this.formData = JSON.parse(res.data)
        if (!Array.isArray(this.formData.EqInspDetail)) {
          this.formData.EqInspDetail = []
        }
        if (!this.formData.EqClassId && this.formData.EqId) {
          const eq = this.searchEqList.find(e => e.EqId == this.formData.EqId)
          if (eq) this.formData.EqClassId = eq.EqClassId
        }
        if (this.formData.EqClassId) {
          await this.loadEquipmentList(this.formData.EqClassId)
          await this.getEqInspSpecList()
        }
        if (this.formData.EqInspSpecId) {
          const specRes = await this.$http.get('/api/MaintMgmt/GetEqInspSpecById', { id: this.formData.EqInspSpecId })
          if (specRes.status == 200) {
            this.mergeSpecFieldsToDetail(JSON.parse(specRes.data).EqInspItem)
          }
        }
        this.editVisible = true
      })
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        const status = String(this.formData.EqInspOrderStatus || '100')
        if (status === '200') {
          for (let i = 0; i < (this.formData.EqInspDetail || []).length; i++) {
            const row = this.formData.EqInspDetail[i]
            row.EqInspValue = row.EqInspValue == null ? '' : row.EqInspValue
            if (!row.EqInspValue && row.EqInspValue !== '0') {
              this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，点检结果值不能为空'))
              return
            }
            if (!row.EqInspResult) {
              this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，点检结果未填写'))
              return
            }
          }
        }
        const isCreate = !this.formData.EqInspOrderId
        if (isCreate) {
          this.formData.CreatedBy = this.$store.state.UserId
          this.formData.CreatedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss')
          this.formData.EqInspOrderStatus = 100
        }
        const url = isCreate ? '/api/MaintMgmt/CreateEqInspOrder' : '/api/MaintMgmt/UpdateEqInspOrder'
        this.edit_loading = true
        this.$http.post(url, JSON.stringify(this.formData)).then(res => {
          this.edit_loading = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.editVisible = false
            if (isCreate) this.searchData.PageIndex = 1
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch(() => { this.edit_loading = false })
      })
    },
    start(index, row) {
      this.$confirm(this.$t('UI.确定启动点检吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        const userId = this.$store.state.UserId
        this.$http.post('/api/MaintMgmt/StartEqInspOrder?id=' + row.EqInspOrderId + '&userId=' + userId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    complete(index, row) {
      this.$confirm(this.$t('UI.确定完成点检吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        const userId = this.$store.state.UserId
        this.$http.post('/api/MaintMgmt/CompleteEqInspOrder?id=' + row.EqInspOrderId + '&userId=' + userId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    close(index, row) {
      this.$confirm(this.$t('UI.确定关闭点检吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        const userId = this.$store.state.UserId
        this.$http.post('/api/MaintMgmt/CloseEqInspOrder?id=' + row.EqInspOrderId + '&userId=' + userId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    deleteRow(index, row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/MaintMgmt/DeleteEqInspOrderById', { id: row.EqInspOrderId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.getData()
    },
  },
}
</script>

<style scoped>
.el-radio-group {
  display: flex;
  justify-content: space-between;
}
.el-radio {
  display: flex;
  flex-flow: row;
  margin-right: 0;
}
:deep(.el-radio__label) {
  padding-left: 10px;
}
:deep(.el-radio.el-radio--small) {
  height: 30px;
}
</style>
