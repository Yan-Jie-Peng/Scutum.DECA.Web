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
      >
        <el-table-column
          v-for="col in displayColumns"
          :key="col.ColumnCode"
          :prop="col.ColumnCode"
          :label="col.ColumnDisplayName"
          :min-width="widthToMinPx(col.ColumnWidth)"
          :align="alignToEl(col.AlignMode)"
          header-align="center"
          :fixed="freezeToEl(col.FreezeMode) || undefined"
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
                <el-button text class="main-operation-button" v-show="checkInVisiable(row)" @click="openCheckInDialog(row)" :disabled="DisabledBtn(suffixWorkOrder+'Audit')">
                  {{ $t('UI.审核入库') }}
                </el-button>
                <el-button text class="main-operation-button" v-show="uncheckProdCpltVisiable(row)" @click="uncheckProdCpltOrder(row)" :disabled="DisabledBtn(suffixWorkOrder+'Audit')">
                  {{ $t('UI.撤审') }}
                </el-button>
                <el-button text class="main-operation-button" v-show="printProdCpltVisiable(row)" @click="openPrintDialog(row)">
                  {{ $t('UI.打印') }}
                </el-button>
                <!-- <el-button text class="main-operation-button" v-show="deleteProdCpltVisiable(row)" @click="deleteProdCpltOrder(row)" :disabled="DisabledBtn(suffixWorkOrder+'Delete')">
                  {{ $t('UI.删除') }}
                </el-button> -->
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
        :page-sizes="[20, 30, 40, 50]"
        :page-size="localSearch.PageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="TotalCount"
      />
    </div>
    <ProdCpltOrderPrintDialog
      v-model="printVisible"
      :prod-cplt-order-id="printOrderId"
      :order-row="printOrderRow"
    />
    <el-dialog class="dialog-mini" :title="$t('UI.审核入库')" v-model="checkInVisible" :close-on-click-modal="false">
      <el-form ref="checkInForm" :model="storageFormData" label-width="100px" :rules="storageRules" v-loading="checkIn_loading">
        <el-form-item :label="$t('UI.ERP工单号')"><el-input :model-value="currentProdCpltOrder.MfgOrderNo" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.产品编码')"><el-input :model-value="currentProdCpltOrder.ProductCode" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.产品名称')"><el-input :model-value="currentProdCpltOrder.ProductName" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.数量')"><el-input :model-value="currentProdCpltOrder.Qty" disabled></el-input></el-form-item>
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
      </el-form>
      <template #footer>
        <el-button type="info" class="dialog-footer-sure" :loading="checkIn_loading" @click="saveCheckIn">{{ $t('UI.确定') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="checkInVisible = false">{{ $t('UI.取消') }}</el-button>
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
      suffixWorkOrder: 'WOM.WorkOrderMgmt.',
      loading: false,
      dataList: [],
      TotalCount: 0,
      localSearch: {
        PageIndex: 1,
        PageSize: 20,
      },
      checkInVisible: false,
      checkIn_loading: false,
      storageFormData: {
        StorageZoneId: null,
        StorageUnitId: null,
        StorageCellId: null,
      },
      storageRules: {
        StorageZoneId: [{ required: true, message: this.$t('UI.请选择仓库'), trigger: 'change' }],
      },
      StorageZoneList: [],
      StorageUnitList: [],
      StorageCellList: [],
      currentProdCpltOrder: {},
      printVisible: false,
      printOrderRow: null,
      printOrderId: 0,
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
      // 状态：按有无审核人区分
      if (this.statusList && this.statusList.length === 1) {
        if (this.statusList.includes('unreviewed')) {
          filters.push({ FieldName: 'ReviewedBy', FieldValues: [null], Operator: 'Equals' })
        } else if (this.statusList.includes('reviewed')) {
          filters.push({ FieldName: 'ReviewedBy', FieldValues: [null], Operator: 'DoesNotEqual' })
        }
      }

      const sortFilter = {
        sortConditions: [{ FieldName: 'OrderDate', Operator: 'DESC' }],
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
    openPrintDialog(row) {
      this.printOrderId = row && row.ProdCpltOrderId ? row.ProdCpltOrderId : 0
      this.printOrderRow = row || null
      if (!this.printOrderId) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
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
            StorageZoneId: defaultZoneId,
            StorageUnitId: null,
            StorageCellId: defaultCellId,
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
            StorageZoneId: this.storageFormData.StorageZoneId,
            StorageCellId: this.storageFormData.StorageCellId || null,
          }
          this.$http.post('/api/OrderMgmt/UpdateProdCpltOrder', JSON.stringify(payload)).then((res) => {
            if (res.status != 200) {
              this.checkIn_loading = false
              this.$message.error(this.resMessage(res))
              return
            }
            this.$http.get('/api/OrderMgmt/CheckProdCpltOrder', {
              id: this.currentProdCpltOrder.ProdCpltOrderId,
              userId: this.$store.state.UserId,
            }).then((checkRes) => {
              this.checkIn_loading = false
              if (checkRes.status == 200) {
                this.$message.success(this.$t('UI.审核成功'))
                this.checkInVisible = false
                this.InitData()
                this.$emit('changed')
              } else {
                this.$message.error(this.resMessage(checkRes))
              }
            }).catch(() => { this.checkIn_loading = false })
          }).catch(() => { this.checkIn_loading = false })
        }).catch(() => { this.checkIn_loading = false })
      })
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
