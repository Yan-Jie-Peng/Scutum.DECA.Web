<template>
  <div>
    <div class="table-main" :style="{ height: listTableHeight + 'px' }">
      <el-table
        class="el-table"
        :height="listTableHeight"
        :data="dataList"
        border
        ref="multipleTable"
        header-cell-class-name="table-header"
        v-loading="loading"
        row-key="ProdCpltOrderId"
        @selection-change="onSelectionChange"
        @sort-change="onSortChange"
      >
        <el-table-column type="selection" width="45" align="center" fixed="left" />
        <el-table-column
          v-for="col in displayColumns"
          :key="col.ColumnCode"
          :prop="col.ColumnCode"
          :label="col.ColumnDisplayName"
          :min-width="widthToMinPx(col.ColumnWidth)"
          :align="alignToEl(col.AlignMode)"
          header-align="center"
          :fixed="freezeToEl(col.FreezeMode) || undefined"
          :sortable="col.ColumnCode === 'ProductCode' ? 'custom' : false"
        >
          <template #default="{ row }">
            <template v-if="col.cellType === 'reviewStatus'">
              <div v-if="row.ReviewedBy" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
              <div v-else class="tag-status tag-status-orange">{{ $t('UI.未审核') }}</div>
            </template>
            <div v-else-if="col.cellType === 'fqcStatus'" :class="['tag-status', getFqcStatusClass(row)]">{{ getFqcStatusText(row) }}</div>
            <span v-else-if="col.ColumnCode === 'StorageZoneName'">{{ formatStorageZone(row) }}</span>
            <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.操作')" fixed="right" width="100" header-align="center" align="center">
          <template #default="{ row }">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" v-show="checkInVisiable(row)" @click="openCheckInDialog(row)" :disabled="DisabledBtn(suffix+'Audit')">
                  {{ $t('UI.审核入库') }}
                </el-button>
                <el-button text class="main-operation-button" v-show="uncheckProdCpltVisiable(row)" @click="uncheckProdCpltOrder(row)" :disabled="DisabledBtn(suffix+'UnAudit')">
                  {{ $t('UI.撤审') }}
                </el-button>
                <el-button text class="main-operation-button" v-show="printProdCpltVisiable(row)" @click="openPrintDialog(row)">
                  {{ $t('UI.打印') }}
                </el-button>
                <el-button text class="main-operation-button" v-show="defectRegisterVisible(row)" @click="openDefectDialog(row)" :disabled="DisabledBtn(suffix+'DefectRegister')">
                  {{ $t('UI.不良品登记') }}
                </el-button>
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
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="localSearch.PageIndex"
        :page-sizes="[20, 30, 40, 50, 100]"
        :page-size="localSearch.PageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="TotalCount"
      />
    </div>
    <ProdCpltOrderPrintDialog
      v-model="printVisible"
      :prod-cplt-order-id="printOrderId"
      :order-row="printOrderRow"
      :order-rows="printOrderRows"
    />
    <el-dialog class="dialog-mini" :title="$t('UI.审核入库')" v-model="checkInVisible" :close-on-click-modal="false">
      <el-form ref="checkInForm" :model="storageFormData" label-width="100px" :rules="storageRules" v-loading="checkIn_loading">
        <el-form-item :label="$t('UI.ERP工单号')"><el-input :model-value="currentProdCpltOrder.MfgOrderNo" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.产品编码')"><el-input :model-value="currentProdCpltOrder.ProductCode" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.产品名称')"><el-input :model-value="currentProdCpltOrder.ProductName" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.数量')"><el-input :model-value="currentProdCpltOrder.Qty" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.批次')" prop="BatchNo">
          <el-input v-model="storageFormData.BatchNo" maxlength="50" clearable :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.仓库')" prop="StorageZoneId">
          <el-select v-model="storageFormData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择仓库')" style="width:100%" @change="onStorageZoneChange">
            <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :value="item.StorageZoneId" :label="formatStorageZoneLabel(item)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="selectedStorageZoneHasUnit" :label="$t('UI.库区')">
          <el-select v-model="storageFormData.StorageUnitId" filterable clearable :disabled="!storageFormData.StorageZoneId" :placeholder="$t('UI.请选择')" style="width:100%" @change="onStorageUnitChange">
            <el-option v-for="item in StorageUnitList" :key="item.StorageUnitId" :value="item.StorageUnitId" :label="item.StorageUnitName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="selectedStorageZoneHasUnit" :label="$t('UI.货位')">
          <el-select v-model="storageFormData.StorageCellId" filterable clearable :disabled="!storageFormData.StorageUnitId" :placeholder="$t('UI.请选择')" style="width:100%">
            <el-option v-for="item in StorageCellList" :key="item.StorageCellId" :value="item.StorageCellId" :label="item.StorageCellName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.备注')">
          <el-input
            type="textarea"
            :rows="2"
            v-model="storageFormData.Memo"
            maxlength="200"
            clearable
            :placeholder="$t('UI.输入文本')"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="info" class="dialog-footer-sure" :loading="checkIn_loading" @click="saveCheckIn">{{ $t('UI.确定') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="checkInVisible = false">{{ $t('UI.取消') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog class="dialog-small" :title="$t('UI.不良品登记')" v-model="defectVisible" :close-on-click-modal="false">
      <el-form label-width="100px" v-loading="defect_loading">
        <el-form-item :label="$t('UI.ERP工单号')"><el-input :model-value="defectOrder.MfgOrderNo" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.产品编码')"><el-input :model-value="defectOrder.ProductCode" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.产品名称')"><el-input :model-value="defectOrder.ProductName" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.合格数量')"><el-input :model-value="defectQualifiedQty" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.不合格数量')">
          <el-input-number v-model="defectUnQualifiedQty" :min="0" :controls="false" style="width:100%" :placeholder="$t('UI.输入数字')"></el-input-number>
        </el-form-item>
      </el-form>
      <el-table :data="defectRows" border class="table" header-cell-class-name="table-header" max-height="320">
        <el-table-column type="index" :label="$t('UI.序号')" width="70" align="center"></el-table-column>
        <el-table-column :label="$t('UI.不良原因')" min-width="240">
          <template #default="scope">
            <el-select v-model="scope.row.DefectId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
              <el-option v-for="d in DefectList" :key="d.DefectId" :value="d.DefectId" :label="formatDefectOption(d)"></el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.数量')" width="140">
          <template #default="scope">
            <el-input-number v-model="scope.row.Quantity" :min="1" :controls="false" :placeholder="$t('UI.输入数字')" style="width:100%"></el-input-number>
          </template>
        </el-table-column>
        <el-table-column align="center" width="60">
          <template #header>
            <el-tooltip :content="$t('UI.添加')" placement="right">
              <el-button circle icon="el-icon-plus" @click="addDefectRow"></el-button>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-tooltip :content="$t('UI.删除')" placement="right">
              <el-button circle class="ItemBtn" icon="el-icon-delete" @click="removeDefectRow(scope.$index)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="info" class="dialog-footer-sure" :loading="defect_loading" @click="saveDefects">{{ $t('UI.确定') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="defectVisible = false">{{ $t('UI.取消') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog
      class="dialog-large"
      :title="$t('UI.批量审核入库')"
      v-model="batchCheckVisible"
      :close-on-click-modal="false"
      width="1100px"
    >
      <el-table :data="batchCheckRows" border v-loading="batchCheck_loading" max-height="480" row-key="ProdCpltOrderId">
        <el-table-column prop="MfgOrderNo" :label="$t('UI.ERP工单号')" min-width="120" show-overflow-tooltip />
        <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" min-width="110" show-overflow-tooltip />
        <el-table-column prop="ProductName" :label="$t('UI.产品名称')" min-width="140" show-overflow-tooltip />
        <el-table-column prop="Qty" :label="$t('UI.数量')" width="80" align="right" />
        <el-table-column :label="$t('UI.批次')" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.BatchNo" maxlength="50" clearable :placeholder="$t('UI.输入文本')" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.仓库')" min-width="160">
          <template #default="{ row }">
            <el-select v-model="row.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择仓库')" style="width:100%" @change="onBatchZoneChange(row)">
              <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :value="item.StorageZoneId" :label="formatStorageZoneLabel(item)" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.库区')" min-width="120">
          <template #default="{ row }">
            <el-select
              v-model="row.StorageUnitId"
              filterable
              clearable
              :disabled="!rowHasUnit(row)"
              :placeholder="$t('UI.请选择')"
              style="width:100%"
              @change="onBatchUnitChange(row)"
            >
              <el-option v-for="item in (row.StorageUnitList || [])" :key="item.StorageUnitId" :value="item.StorageUnitId" :label="item.StorageUnitName" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.货位')" min-width="120">
          <template #default="{ row }">
            <el-select
              v-model="row.StorageCellId"
              filterable
              clearable
              :disabled="!rowHasUnit(row) || !row.StorageUnitId"
              :placeholder="$t('UI.请选择')"
              style="width:100%"
            >
              <el-option v-for="item in (row.StorageCellList || [])" :key="item.StorageCellId" :value="item.StorageCellId" :label="item.StorageCellName" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.备注')" min-width="140">
          <template #default="{ row }">
            <el-input v-model="row.Memo" maxlength="200" clearable :placeholder="$t('UI.输入文本')" />
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="info" class="dialog-footer-sure" :loading="batchCheck_loading" @click="saveBatchCheckIn">{{ $t('UI.确定') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="batchCheckVisible = false">{{ $t('UI.取消') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog
      class="dialog-mini"
      :title="$t('UI.提示')"
      v-model="checkSuccessVisible"
      :close-on-click-modal="false"
      width="480px"
    >
      <div>{{ $t('UI.审核入库成功') }}【{{ checkSuccessErpNo || '' }}】</div>
      <template #footer>
        <el-button @click="copyCheckSuccessErpNo">{{ $t('UI.复制ERP入库单号') }}</el-button>
        <el-button type="info" class="dialog-footer-sure" @click="confirmCheckSuccessPrint">{{ $t('UI.确定') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="checkSuccessVisible = false">{{ $t('UI.取消') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { DEFAULT_COLUMNS } from '@/config/uiTable/finishedGoodsProdCpltOrder'
import {
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import ProdCpltOrderPrintDialog from '@/components/common/ProdCpltOrderPrintDialog.vue'

export default {
  name: 'ProdCpltOrderListView',
  components: { ProdCpltOrderPrintDialog },
  props: {
    searchData: {
      type: Object,
      default: () => ({}),
    },
    statusList: {
      type: Array,
      default: () => ['unreviewed', 'reviewed'],
    },
    tableMaxHeight: {
      type: Number,
      default: 0,
    },
    columns: {
      type: Array,
      default: null,
    },
  },
  data() {
    return {
      suffix: 'WOM.FinishedGoodsMgmt.',
      loading: false,
      dataList: [],
      TotalCount: 0,
      localSearch: {
        PageIndex: 1,
        PageSize: 20,
      },
      sortConditions: [
        { FieldName: 'ReviewedBy', Operator: 'DESC' },
        { FieldName: 'OrderDate', Operator: 'DESC' },
      ],
      selectedRows: [],
      checkInVisible: false,
      checkIn_loading: false,
      storageFormData: {
        BatchNo: '',
        StorageZoneId: null,
        StorageUnitId: null,
        StorageCellId: null,
        Memo: '',
      },
      storageRules: {
        StorageZoneId: [{ required: true, message: this.$t('UI.请选择仓库'), trigger: 'change' }],
      },
      StorageZoneList: [],
      StorageUnitList: [],
      StorageCellList: [],
      currentProdCpltOrder: {},
      batchCheckVisible: false,
      batchCheck_loading: false,
      batchCheckRows: [],
      printVisible: false,
      printOrderRow: null,
      printOrderId: 0,
      printOrderRows: null,
      checkSuccessVisible: false,
      checkSuccessErpNo: '',
      checkSuccessPrintRows: [],
      // 不良品登记
      defectVisible: false,
      defect_loading: false,
      defectOrder: {},
      defectQualifiedQty: 0,
      defectUnQualifiedQty: 0,
      defectRows: [],
      DefectList: [],
    }
  },
  computed: {
    listTableHeight() {
      if (this.tableMaxHeight) {
        return this.tableMaxHeight
      }
      return this.$store.state.maxTableHeight
    },
    displayColumns() {
      if (this.columns && this.columns.length) {
        return this.columns
      }
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      return sortForTable(defaults.filter(c => c.IsVisible !== false))
    },
    selectedStorageZoneHasUnit() {
      if (!this.storageFormData.StorageZoneId) return false
      const zone = this.StorageZoneList.find(z => z.StorageZoneId === this.storageFormData.StorageZoneId)
      return !!(zone && zone.HasStorageUnit)
    },
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    onSelectionChange(rows) {
      this.selectedRows = rows || []
    },
    onSortChange({ prop, order }) {
      if (prop === 'ProductCode' && order) {
        this.sortConditions = [
          { FieldName: 'ReviewedBy', Operator: 'DESC' },
          {
            FieldName: 'ProductCode',
            Operator: order === 'ascending' ? 'ASC' : 'DESC',
          },
        ]
      } else {
        this.sortConditions = [
          { FieldName: 'ReviewedBy', Operator: 'DESC' },
          { FieldName: 'OrderDate', Operator: 'DESC' },
        ]
      }
      this.localSearch.PageIndex = 1
      this.$emit('page-change', { PageIndex: 1, PageSize: this.localSearch.PageSize })
      this.InitData()
    },
    getData() {
      const sd = this.searchData || {}
      if (sd.PageIndex) this.localSearch.PageIndex = sd.PageIndex
      if (sd.PageSize) this.localSearch.PageSize = sd.PageSize
      this.InitData()
    },
    InitData() {
      const sd = this.searchData || {}
      const filters = []
      if (sd.QuickKeyword && sd.QuickKeyword !== '') {
        filters.push({ FieldName: 'MfgOrderNo', FieldValues: [sd.QuickKeyword], Operator: 'Contains' })
      } else {
        if (sd.AreaId) {
          filters.push({ FieldName: 'AreaId', FieldValues: [sd.AreaId], Operator: 'Equals' })
        }
        if (sd.ProductId) {
          filters.push({ FieldName: 'ProductId', FieldValues: [sd.ProductId], Operator: 'Equals' })
        } else if (sd.ProductCode) {
          filters.push({ FieldName: 'ProductCode', FieldValues: [sd.ProductCode], Operator: 'Contains' })
        }
        if (sd.MfgOrderNo) {
          filters.push({ FieldName: 'MfgOrderNo', FieldValues: [sd.MfgOrderNo], Operator: 'Contains' })
        }
        if (sd.ErpStockInOrderNo) {
          filters.push({ FieldName: 'ErpStockInOrderNo', FieldValues: [sd.ErpStockInOrderNo], Operator: 'Contains' })
        }
        if (sd.ErpInspOrderNo) {
          filters.push({ FieldName: 'ErpInspOrderNo', FieldValues: [sd.ErpInspOrderNo], Operator: 'Contains' })
        }
        if (sd.DataRangeList && sd.DataRangeList.length > 0) {
          filters.push({
            FieldName: 'OrderDate',
            FieldValues: [this.$moment(sd.DataRangeList[0]).format('YYYY-MM-DD')],
            Operator: 'IsGreaterThanOrEqaulTo',
          })
          filters.push({
            FieldName: 'OrderDate',
            FieldValues: [this.$moment(sd.DataRangeList[1]).add(1, 'day').format('YYYY-MM-DD')],
            Operator: 'IsLessThan',
          })
        }
      }
      if (this.statusList && this.statusList.length === 1) {
        if (this.statusList.includes('unreviewed')) {
          filters.push({ FieldName: 'ReviewedBy', FieldValues: [null], Operator: 'Equals' })
        } else if (this.statusList.includes('reviewed')) {
          filters.push({ FieldName: 'ReviewedBy', FieldValues: [null], Operator: 'DoesNotEqual' })
        }
      }

      const sortFilter = {
        sortConditions: this.sortConditions && this.sortConditions.length
          ? this.sortConditions
          : [
            { FieldName: 'ReviewedBy', Operator: 'DESC' },
            { FieldName: 'OrderDate', Operator: 'DESC' },
          ],
        pageCondition: {
          PageIndex: this.localSearch.PageIndex,
          PageSize: this.localSearch.PageSize,
        },
        filterConditions: filters,
      }
      this.loading = true
      this.$http.post('/api/OrderMgmt/GetProdCpltOrderList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data || {}
          this.TotalCount = result.TotalCount || 0
          this.dataList = result.Collection || []
          this.selectedRows = []
          this.$nextTick(() => {
            this.$refs.multipleTable && this.$refs.multipleTable.clearSelection()
          })
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
      })
    },
    handleSizeChange(val) {
      this.localSearch.PageSize = val
      this.localSearch.PageIndex = 1
      this.$emit('page-change', { PageIndex: 1, PageSize: val })
      this.InitData()
    },
    handleCurrentChange(val) {
      this.localSearch.PageIndex = val
      this.$emit('page-change', { PageIndex: val, PageSize: this.localSearch.PageSize })
      this.InitData()
    },
    checkInVisiable(row) {
      return !row.ReviewedBy && Number(row.FqcOrderStatus) === 200 && Number(row.FqcOrderResult) === 1
    },
    uncheckProdCpltVisiable(row) {
      return !!row.ReviewedBy
    },
    printProdCpltVisiable(row) {
      return !!row.ReviewedBy
    },
    /** 不良品登记：FQC 单已生成即可登记 */
    defectRegisterVisible(row) {
      return !!row.FqcOrderId
    },
    openPrintDialog(row) {
      this.printOrderId = row && row.ProdCpltOrderId ? row.ProdCpltOrderId : 0
      this.printOrderRow = row || null
      this.printOrderRows = null
      if (!this.printOrderId) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      this.printVisible = true
    },
    openBatchPrint() {
      if (!this.selectedRows.length) {
        this.$message.warning(this.$t('UI.请至少选择一条记录'))
        return
      }
      const reviewed = this.selectedRows.filter((r) => !!r.ReviewedBy)
      if (reviewed.length !== this.selectedRows.length) {
        this.$message.warning(this.$t('UI.请选择已审核的单据'))
        return
      }
      const nos = reviewed.map((r) => (r.ErpStockInOrderNo || '').trim()).filter(Boolean)
      if (nos.length !== reviewed.length) {
        this.$message.warning(this.$t('UI.所选单据入库单号不一致'))
        return
      }
      const first = nos[0]
      if (nos.some((n) => n !== first)) {
        this.$message.warning(this.$t('UI.所选单据入库单号不一致'))
        return
      }
      this.printOrderId = 0
      this.printOrderRow = null
      this.printOrderRows = reviewed.slice()
      this.printVisible = true
    },
    deleteProdCpltVisiable(row) {
      return !row.ReviewedBy
    },
    getStorageZoneList() {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'StorageType', FieldValues: [1], Operator: 'Equals' },
        ],
      }
      return this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          const list = (res.data && res.data.Collection) || res.data || []
          this.StorageZoneList = (list || []).filter((z) => Number(z.StorageType) === 1)
        }
        return this.StorageZoneList
      })
    },
    formatStorageZoneLabel(item) {
      if (!item) return ''
      return [item.StorageZoneCode, item.StorageZoneName].filter(Boolean).join(' - ')
    },
    formatStorageZone(row) {
      if (!row) return ''
      return [row.StorageZoneCode, row.StorageZoneName].filter(Boolean).join(' - ')
    },
    getFqcStatusText(row) {
      if (Number(row.FqcOrderStatus) !== 200) return this.$t('UI.检验中')
      const result = Number(row.FqcOrderResult)
      switch (result) {
        case 1: return this.$t('UI.合格')
        case -1: return this.$t('UI.不合格')
        case 2: return this.$t('UI.批退')
        case 3: return this.$t('UI.返工')
        default: return ''
      }
    },
    getFqcStatusClass(row) {
      if (Number(row.FqcOrderStatus) !== 200) return 'tag-status-orange'
      return Number(row.FqcOrderResult) === 1 ? 'tag-status-green' : 'tag-status-red'
    },
    getStorageUnitList(StorageZoneId) {
      const sortFilter = {
        filterConditions: [{ FieldName: 'StorageZoneId', FieldValues: [StorageZoneId], Operator: 'Equals' }],
      }
      return this.$http.post('/api/FactoryModel/GetStorageUnitList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          return (res.data && res.data.Collection) || []
        }
        this.$message.error(this.resMessage(res))
        return []
      })
    },
    onStorageZoneChange() {
      this.storageFormData.StorageUnitId = null
      this.storageFormData.StorageCellId = null
      this.StorageUnitList = []
      this.StorageCellList = []
      if (!this.storageFormData.StorageZoneId || !this.selectedStorageZoneHasUnit) return
      this.getStorageUnitList(this.storageFormData.StorageZoneId).then(list => {
        this.StorageUnitList = list
      })
    },
    onStorageUnitChange() {
      this.storageFormData.StorageCellId = null
      this.StorageCellList = []
      const unit = this.StorageUnitList.find(x => x.StorageUnitId === this.storageFormData.StorageUnitId)
      if (unit) {
        this.StorageCellList = unit.StorageCell || []
      }
    },
    findStorageUnitIdByCellId(units, cellId) {
      if (!cellId) return null
      const unit = (units || []).find(u => (u.StorageCell || []).some(c => c.StorageCellId === cellId))
      return unit ? unit.StorageUnitId : null
    },
    restoreStorageUnitSelection(storageZoneId, storageCellId) {
      if (!storageZoneId || !this.selectedStorageZoneHasUnit) return
      this.getStorageUnitList(storageZoneId).then(units => {
        this.StorageUnitList = units
        const unitId = this.findStorageUnitIdByCellId(units, storageCellId)
        if (unitId) {
          this.storageFormData.StorageUnitId = unitId
          const unit = units.find(x => x.StorageUnitId === unitId)
          this.StorageCellList = (unit && unit.StorageCell) || []
        }
      })
    },
    rowHasUnit(row) {
      if (!row || !row.StorageZoneId) return false
      const zone = this.StorageZoneList.find(z => z.StorageZoneId === row.StorageZoneId)
      return !!(zone && zone.HasStorageUnit)
    },
    onBatchZoneChange(row) {
      row.StorageUnitId = null
      row.StorageCellId = null
      row.StorageUnitList = []
      row.StorageCellList = []
      if (!row.StorageZoneId || !this.rowHasUnit(row)) return
      this.getStorageUnitList(row.StorageZoneId).then((list) => {
        row.StorageUnitList = list
      })
    },
    onBatchUnitChange(row) {
      row.StorageCellId = null
      row.StorageCellList = []
      const unit = (row.StorageUnitList || []).find(x => x.StorageUnitId === row.StorageUnitId)
      if (unit) {
        row.StorageCellList = unit.StorageCell || []
      }
    },
    restoreBatchRowStorage(row, storageZoneId, storageCellId) {
      if (!storageZoneId || !this.rowHasUnit(row)) {
        row.StorageUnitId = null
        row.StorageCellId = null
        return Promise.resolve()
      }
      return this.getStorageUnitList(storageZoneId).then((units) => {
        row.StorageUnitList = units
        const unitId = this.findStorageUnitIdByCellId(units, storageCellId)
        if (unitId) {
          row.StorageUnitId = unitId
          const unit = units.find(x => x.StorageUnitId === unitId)
          row.StorageCellList = (unit && unit.StorageCell) || []
          row.StorageCellId = storageCellId
        }
      })
    },
    getLatestInboundRecord(productId) {
      if (!productId) return Promise.resolve(null)
      const sortFilter = {
        sortConditions: [{ FieldName: 'ProdCpltOrderId', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 1 },
        filterConditions: [
          { FieldName: 'ProductId', FieldValues: [productId], Operator: 'Equals' },
          { FieldName: 'ReviewedBy', FieldValues: [null], Operator: 'DoesNotEqual' },
        ],
      }
      return this.$http.post('/api/OrderMgmt/GetProdCpltOrderList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          const result = res.data || {}
          const list = result.Collection || []
          return list[0] || null
        }
        return null
      }).catch(() => null)
    },
    postCheckProdCpltOrder(ids) {
      return this.$http.post(
        `/api/OrderMgmt/CheckProdCpltOrder?userId=${this.$store.state.UserId}`,
        JSON.stringify(ids)
      )
    },
    openCheckSuccessDialog(erpNo, printRows) {
      this.checkSuccessErpNo = erpNo || ''
      this.checkSuccessPrintRows = printRows || []
      this.checkSuccessVisible = true
    },
    copyCheckSuccessErpNo() {
      const text = this.checkSuccessErpNo || ''
      if (!text) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          this.$message.success(this.$t('UI.复制成功'))
        }).catch(() => {
          this.$message.error(this.$t('UI.复制失败'))
        })
        return
      }
      const input = document.createElement('input')
      input.value = text
      document.body.appendChild(input)
      input.select()
      try {
        document.execCommand('copy')
        this.$message.success(this.$t('UI.复制成功'))
      } catch (e) {
        this.$message.error(this.$t('UI.复制失败'))
      }
      document.body.removeChild(input)
    },
    confirmCheckSuccessPrint() {
      const rows = this.checkSuccessPrintRows || []
      this.checkSuccessVisible = false
      if (!rows.length) return
      if (rows.length === 1) {
        this.openPrintDialog(rows[0])
        return
      }
      this.printOrderId = 0
      this.printOrderRow = null
      this.printOrderRows = rows.slice()
      this.printVisible = true
    },
    /** 不良原因档案（与 FQC 填不良品一致） */
    loadDefectList() {
      return this.$http.post('/api/QualityMgmt/GetDefectList', JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.DefectList = res.data.Collection || []
        }
      }).catch(() => { this.DefectList = [] })
    },
    formatDefectOption(d) {
      if (!d) return ''
      return [d.DefectClass, d.DefectCode, d.DefectName].filter(Boolean).join(' / ')
    },
    openDefectDialog(row) {
      if (!row || !row.FqcOrderId) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      this.defectOrder = row
      this.defectQualifiedQty = Number(row.Qty) || 0
      this.defectUnQualifiedQty = Number(row.FqcUnQualifiedQty) || 0
      this.defectRows = []
      this.defectVisible = true
      this.defect_loading = true
      this.loadDefectList().then(() => {
        return this.$http.get('/api/QualityMgmt/GetFinalInspOrderById', { id: row.FqcOrderId })
      }).then((res) => {
        this.defect_loading = false
        if (res.status !== 200 || !res.data) return
        const data = res.data
        this.defectQualifiedQty = Number(data.QualifiedQty) || 0
        this.defectUnQualifiedQty = Math.max((Number(data.Qty) || 0) - this.defectQualifiedQty, 0)
        this.defectRows = (data.InspOrderDefectDetail || []).map((d) => ({
          InspOrderDefectDetailId: d.InspOrderDefectDetailId || 0,
          DefectId: d.DefectId,
          Quantity: Number(d.Quantity) || 0,
        }))
        if (!this.defectRows.length && this.defectUnQualifiedQty > 0) {
          this.addDefectRow()
        }
      }).catch(() => { this.defect_loading = false })
    },
    addDefectRow() {
      this.defectRows.push({ InspOrderDefectDetailId: 0, DefectId: null, Quantity: null })
    },
    removeDefectRow(index) {
      this.defectRows.splice(index, 1)
    },
    /** 与 FQC 填不良品一致的校验：必选不良原因、每行数量 >0 且不大于不合格数量 */
    validateDefects(unqualified, defectRows) {
      const rows = defectRows || []
      for (let i = 0; i < rows.length; i++) {
        if (!rows[i].DefectId) {
          this.$message.warning(this.$t('UI.请选择不良原因'))
          return false
        }
        const qty = Number(rows[i].Quantity)
        if (!qty || qty <= 0) {
          this.$message.warning(`${i + 1}${this.$t('UI.行，缺陷数量不能为空或为0')}`)
          return false
        }
        if (qty > unqualified) {
          this.$message.warning(`${i + 1}${this.$t('UI.行，缺陷数量不能大于不合格数量')}`)
          return false
        }
      }
      return true
    },
    saveDefects() {
      if (this.defect_loading || !this.defectOrder.FqcOrderId) return
      const unqualified = Number(this.defectUnQualifiedQty) || 0
      if (!this.validateDefects(unqualified, this.defectRows)) return
      const payload = this.defectRows
        .filter((r) => r.DefectId)
        .map((r) => ({
          InspOrderDefectDetailId: 0,
          InspOrderId: this.defectOrder.FqcOrderId,
          DefectId: r.DefectId,
          Quantity: Number(r.Quantity) || 0,
        }))
      this.defect_loading = true
      const url = `/api/QualityMgmt/SaveInspOrderDefect?inspOrderId=${this.defectOrder.FqcOrderId}&UnQualifiedQty=${unqualified}`
      this.$http.post(url, JSON.stringify(payload)).then((res) => {
        this.defect_loading = false
        if (res.status === 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.defectVisible = false
          this.InitData()
          this.$emit('changed')
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.defect_loading = false })
    },
    openCheckInDialog(row) {
      this.currentProdCpltOrder = row || {}
      this.checkInVisible = true
      const zonePromise = this.StorageZoneList.length ? Promise.resolve() : this.getStorageZoneList()
      this.checkIn_loading = true
      zonePromise.then(() => {
        return this.$http.get('/api/OrderMgmt/GetProdCpltOrderById', { id: row.ProdCpltOrderId })
      }).then((res) => {
        if (res.status !== 200) {
          this.checkIn_loading = false
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data || {}
        this.currentProdCpltOrder = data
        this.getLatestInboundRecord(data.ProductId).then((latest) => {
          const latestZoneId = latest && latest.StorageZoneId ? latest.StorageZoneId : null
          const latestCellId = latest && latest.StorageCellId ? latest.StorageCellId : null
          const defaultZoneId = latestZoneId || data.StorageZoneId || null
          const defaultCellId = latestZoneId ? latestCellId : (data.StorageCellId || null)
          this.storageFormData = {
            BatchNo: data.BatchNo || '',
            StorageZoneId: defaultZoneId,
            StorageUnitId: null,
            StorageCellId: defaultCellId,
            Memo: data.Memo || '',
          }
          this.StorageUnitList = []
          this.StorageCellList = []
          if (this.selectedStorageZoneHasUnit) {
            this.restoreStorageUnitSelection(defaultZoneId, this.storageFormData.StorageCellId)
          } else {
            this.storageFormData.StorageUnitId = null
            this.storageFormData.StorageCellId = null
          }
          this.checkIn_loading = false
          this.$nextTick(() => {
            this.$refs.checkInForm && this.$refs.checkInForm.clearValidate()
          })
        }).catch(() => { this.checkIn_loading = false })
      }).catch(() => { this.checkIn_loading = false })
    },
    saveCheckIn() {
      this.$refs.checkInForm.validate((valid) => {
        if (!valid || this.checkIn_loading || !this.currentProdCpltOrder.ProdCpltOrderId) return
        this.checkIn_loading = true
        this.$http.get('/api/OrderMgmt/VerifyFQCPassed', {
          id: this.currentProdCpltOrder.ProdCpltOrderId,
        }).then((verifyRes) => {
          if (verifyRes.status != 200) {
            this.checkIn_loading = false
            this.$message.error(this.resMessage(verifyRes))
            return
          }
          const payload = {
            ...this.currentProdCpltOrder,
            BatchNo: this.storageFormData.BatchNo || '',
            StorageZoneId: this.storageFormData.StorageZoneId,
            StorageCellId: this.storageFormData.StorageCellId || null,
            Memo: this.storageFormData.Memo || '',
          }
          this.$http.post('/api/OrderMgmt/UpdateProdCpltOrder', JSON.stringify(payload)).then((res) => {
            if (res.status != 200) {
              this.checkIn_loading = false
              this.$message.error(this.resMessage(res))
              return
            }
            this.postCheckProdCpltOrder([this.currentProdCpltOrder.ProdCpltOrderId]).then((checkRes) => {
              this.checkIn_loading = false
              if (checkRes.status == 200) {
                const erpNo = typeof checkRes.data === 'string' ? checkRes.data : (checkRes.data || '')
                this.checkInVisible = false
                this.InitData()
                this.$emit('changed')
                this.openCheckSuccessDialog(erpNo, [{
                  ...this.currentProdCpltOrder,
                  ErpStockInOrderNo: erpNo,
                  Memo: this.storageFormData.Memo || '',
                }])
              } else {
                this.$message.error(this.resMessage(checkRes))
              }
            }).catch(() => { this.checkIn_loading = false })
          }).catch(() => { this.checkIn_loading = false })
        }).catch(() => { this.checkIn_loading = false })
      })
    },
    openBatchCheckIn() {
      if (!this.selectedRows.length) {
        this.$message.warning(this.$t('UI.请至少选择一条记录'))
        return
      }
      const eligible = this.selectedRows.filter((r) => this.checkInVisiable(r))
      if (!eligible.length || eligible.length !== this.selectedRows.length) {
        this.$message.warning(this.$t('UI.请选择未审核且FQC合格的单据'))
        return
      }
      this.batchCheck_loading = true
      this.batchCheckVisible = true
      const zonePromise = this.StorageZoneList.length ? Promise.resolve() : this.getStorageZoneList()
      zonePromise.then(() => {
        return Promise.all(eligible.map((row) => {
          return this.$http.get('/api/OrderMgmt/GetProdCpltOrderById', { id: row.ProdCpltOrderId }).then((res) => {
            if (res.status != 200 || !res.data) {
              throw new Error(this.resMessage(res) || 'load failed')
            }
            return res.data
          }).then((data) => {
            return this.getLatestInboundRecord(data.ProductId).then((latest) => {
              const latestZoneId = latest && latest.StorageZoneId ? latest.StorageZoneId : null
              const latestCellId = latest && latest.StorageCellId ? latest.StorageCellId : null
              const defaultZoneId = latestZoneId || data.StorageZoneId || null
              const defaultCellId = latestZoneId ? latestCellId : (data.StorageCellId || null)
              const item = {
                ...data,
                BatchNo: data.BatchNo || '',
                Memo: data.Memo || '',
                StorageZoneId: defaultZoneId,
                StorageUnitId: null,
                StorageCellId: defaultCellId,
                StorageUnitList: [],
                StorageCellList: [],
              }
              return this.restoreBatchRowStorage(item, defaultZoneId, defaultCellId).then(() => item)
            })
          })
        }))
      }).then((rows) => {
        this.batchCheckRows = rows
        this.batchCheck_loading = false
      }).catch((err) => {
        this.batchCheck_loading = false
        this.batchCheckVisible = false
        this.$message.error((err && err.message) || this.$t('UI.操作失败'))
      })
    },
    hasMixedProductsInBatch() {
      const keys = new Set(
        this.batchCheckRows.map((r) => String(r.ProductId || r.ProductCode || ''))
      )
      keys.delete('')
      return keys.size > 1
    },
    saveBatchCheckIn() {
      if (this.batchCheck_loading || !this.batchCheckRows.length) return
      const missing = this.batchCheckRows.find((r) => !r.StorageZoneId)
      if (missing) {
        this.$message.warning(this.$t('UI.请选择仓库'))
        return
      }
      const doSave = () => {
        this.batchCheck_loading = true
        const run = async () => {
          for (const row of this.batchCheckRows) {
            const verifyRes = await this.$http.get('/api/OrderMgmt/VerifyFQCPassed', { id: row.ProdCpltOrderId })
            if (verifyRes.status != 200) {
              this.$message.error(this.$t('UI.中途报错，请重试'))
              return
            }
            const payload = {
              ...row,
              BatchNo: row.BatchNo || '',
              StorageZoneId: row.StorageZoneId,
              StorageCellId: row.StorageCellId || null,
              Memo: row.Memo || '',
            }
            delete payload.StorageUnitList
            delete payload.StorageCellList
            delete payload.StorageUnitId
            const updateRes = await this.$http.post('/api/OrderMgmt/UpdateProdCpltOrder', JSON.stringify(payload))
            if (updateRes.status != 200) {
              this.$message.error(this.$t('UI.中途报错，请重试'))
              return
            }
          }
          const ids = this.batchCheckRows.map((r) => r.ProdCpltOrderId)
          const checkRes = await this.postCheckProdCpltOrder(ids)
          if (checkRes.status != 200) {
            this.$message.error(this.resMessage(checkRes))
            return
          }
          const erpNo = typeof checkRes.data === 'string' ? checkRes.data : (checkRes.data || '')
          const printRows = this.batchCheckRows.map((r) => ({
            ...r,
            ErpStockInOrderNo: erpNo,
          }))
          this.batchCheckVisible = false
          this.InitData()
          this.$emit('changed')
          this.openCheckSuccessDialog(erpNo, printRows)
        }
        run().catch(() => {
          this.$message.error(this.$t('UI.中途报错，请重试'))
        }).finally(() => {
          this.batchCheck_loading = false
        })
      }
      if (this.hasMixedProductsInBatch()) {
        this.$confirm(
          this.$t('UI.当前批量入库明细中存在不同产品，是否继续？'),
          this.$t('UI.提示'),
          { type: 'warning' }
        ).then(doSave).catch(() => { })
        return
      }
      doSave()
    },
    uncheckProdCpltOrder(row) {
      this.$confirmUnCheckMsg(() => {
        this.$http.get('/api/OrderMgmt/UnCheckProdCpltOrder', {
          id: row.ProdCpltOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.撤销审核成功'))
            this.InitData()
            this.$emit('changed')
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    deleteProdCpltOrder(row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/OrderMgmt/DeleteProdCpltOrderById', {
          id: row.ProdCpltOrderId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.InitData()
            this.$emit('changed')
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
  },
}
</script>

<style scoped>
</style>

