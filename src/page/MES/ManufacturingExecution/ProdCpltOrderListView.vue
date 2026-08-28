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
            <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.操作')" fixed="right" width="80" header-align="center" align="center">
          <template #default="{ row }">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" v-show="storageZoneVisiable(row)" @click="openStorageDialog(row)" :disabled="DisabledBtn(suffixWorkOrder+'Edit')">
                  {{ $t('UI.指定存储位置') }}
                </el-button>
                <el-button text class="main-operation-button" v-show="checkProdCpltVisiable(row)" @click="checkProdCpltOrder(row)" :disabled="DisabledBtn(suffixWorkOrder+'Audit')">
                  {{ $t('UI.审核') }}
                </el-button>
                <el-button text class="main-operation-button" v-show="uncheckProdCpltVisiable(row)" @click="uncheckProdCpltOrder(row)" :disabled="DisabledBtn(suffixWorkOrder+'Audit')">
                  {{ $t('UI.撤审') }}
                </el-button>
                <el-button text class="main-operation-button" v-show="deleteProdCpltVisiable(row)" @click="deleteProdCpltOrder(row)" :disabled="DisabledBtn(suffixWorkOrder+'Delete')">
                  {{ $t('UI.删除') }}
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
        :page-sizes="[20, 30, 40, 50]"
        :page-size="localSearch.PageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="TotalCount"
      />
    </div>
    <el-dialog class="dialog-mini" :title="$t('UI.指定存储位置')" v-model="storageVisible" :close-on-click-modal="false">
      <el-form ref="storageForm" :model="storageFormData" label-width="100px" :rules="storageRules">
        <el-form-item :label="$t('UI.存储区')" prop="StorageZoneId">
          <el-select v-model="storageFormData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%" @change="onStorageZoneChange">
            <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :value="item.StorageZoneId" :label="item.StorageZoneName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.存储单元')" prop="StorageUnitId">
          <el-select v-model="storageFormData.StorageUnitId" filterable clearable :disabled="!storageFormData.StorageZoneId" :placeholder="$t('UI.请选择')" style="width:100%" @change="onStorageUnitChange">
            <el-option v-for="item in StorageUnitList" :key="item.StorageUnitId" :value="item.StorageUnitId" :label="item.StorageUnitName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.存储单元格')" prop="StorageCellId">
          <el-select v-model="storageFormData.StorageCellId" filterable clearable :disabled="!storageFormData.StorageUnitId" :placeholder="$t('UI.请选择')" style="width:100%">
            <el-option v-for="item in StorageCellList" :key="item.StorageCellId" :value="item.StorageCellId" :label="item.StorageCellName"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="info" class="dialog-footer-sure" :loading="storage_loading" @click="saveStorageZone">{{ $t('UI.确定') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="storageVisible = false">{{ $t('UI.取消') }}</el-button>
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

export default {
  name: 'ProdCpltOrderListView',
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
      storageVisible: false,
      storage_loading: false,
      storageFormData: {
        StorageZoneId: null,
        StorageUnitId: null,
        StorageCellId: null,
      },
      storageRules: {
        StorageZoneId: [{ required: true, message: this.$t('UI.请选择'), trigger: 'change' }],
        StorageUnitId: [{ required: true, message: this.$t('UI.请选择存储单元'), trigger: 'change' }],
        StorageCellId: [{ required: true, message: this.$t('UI.请选择存储单元格'), trigger: 'change' }],
      },
      StorageZoneList: [],
      StorageUnitList: [],
      StorageCellList: [],
      currentProdCpltOrder: null,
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
    checkProdCpltVisiable(row) {
      return !row.ReviewedBy
    },
    uncheckProdCpltVisiable(row) {
      return !!row.ReviewedBy
    },
    deleteProdCpltVisiable(row) {
      return !row.ReviewedBy
    },
    storageZoneVisiable(row) {
      return !row.ReviewedBy
    },
    getStorageZoneList() {
      this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({})).then((res) => {
        if (res.status == 200) {
          this.StorageZoneList = (res.data && res.data.Collection) || res.data || []
        }
      })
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
      if (this.storageFormData.StorageZoneId) {
        this.getStorageUnitList(this.storageFormData.StorageZoneId).then(list => {
          this.StorageUnitList = list
        })
      }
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
    openStorageDialog(row) {
      this.currentProdCpltOrder = row
      this.storageVisible = true
      if (!this.StorageZoneList.length) this.getStorageZoneList()
      this.storage_loading = true
      this.$http.get('/api/OrderMgmt/GetProdCpltOrderById', { id: row.ProdCpltOrderId }).then((res) => {
        this.storage_loading = false
        if (res.status !== 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data || {}
        this.currentProdCpltOrder = data
        this.storageFormData = {
          StorageZoneId: data.StorageZoneId || null,
          StorageUnitId: null,
          StorageCellId: data.StorageCellId || null,
        }
        this.StorageUnitList = []
        this.StorageCellList = []
        if (data.StorageZoneId) {
          this.getStorageUnitList(data.StorageZoneId).then(units => {
            this.StorageUnitList = units
            const unitId = this.findStorageUnitIdByCellId(units, data.StorageCellId)
            if (unitId) {
              this.storageFormData.StorageUnitId = unitId
              const unit = units.find(x => x.StorageUnitId === unitId)
              this.StorageCellList = (unit && unit.StorageCell) || []
            }
          })
        }
        this.$nextTick(() => {
          this.$refs.storageForm && this.$refs.storageForm.clearValidate()
        })
      }).catch(() => { this.storage_loading = false })
    },
    saveStorageZone() {
      this.$refs.storageForm.validate((valid) => {
        if (!valid || this.storage_loading || !this.currentProdCpltOrder) return
        this.storage_loading = true
        const payload = {
          ...this.currentProdCpltOrder,
          StorageZoneId: this.storageFormData.StorageZoneId,
          StorageCellId: this.storageFormData.StorageCellId,
        }
        this.$http.post('/api/OrderMgmt/UpdateProdCpltOrder', JSON.stringify(payload)).then((res) => {
          this.storage_loading = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.storageVisible = false
            this.InitData()
            this.$emit('changed')
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch(() => { this.storage_loading = false })
      })
    },
    checkProdCpltOrder(row) {
      this.$confirmCheckMsg(() => {
        this.$http.get('/api/OrderMgmt/CheckProdCpltOrder', {
          id: row.ProdCpltOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.审核成功'))
            this.InitData()
            this.$emit('changed')
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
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
