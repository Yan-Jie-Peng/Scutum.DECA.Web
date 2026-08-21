<template>
  <div v-dialogDrag>
    <el-dialog
      class="dialog-medium"
      :title="dialogTitle"
      v-model="visible"
      :close-on-click-modal="false"
      top="6vh"
      @closed="onClosed"
    >
    <div class="pending-sip-toolbar">
      <el-select v-model="query.AreaId" filterable clearable :placeholder="$t('UI.选择区域')" style="width:160px">
        <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
      </el-select>
      <el-select v-model="query.SipType" filterable clearable :placeholder="$t('UI.选择SIP类型')" style="width:160px" @change="onSipTypeChange">
        <el-option v-for="item in SipTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
      </el-select>
      <el-select v-model="query.InspType" filterable clearable :placeholder="$t('UI.选择检验类型')" style="width:160px">
        <el-option v-for="item in filteredInspTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
      </el-select>
      <el-select v-model="query.ReturnType" filterable clearable :placeholder="$t('UI.选择数据类型')" style="width:200px" @change="onReturnTypeChange">
        <el-option v-for="item in ReturnTypeList" :key="item.value" :value="item.value" :label="item.label"></el-option>
      </el-select>
      <el-button type="primary" @click="handleSearch" :loading="loading">{{ $t('UI.查询') }}</el-button>
      <el-button
        v-if="isUnpublishedMode"
        type="success"
        @click="handleBatchRelease"
        :loading="releasing"
        :disabled="DisabledBtn(suffix + 'Audit')"
      >{{ $t('UI.发布') }}</el-button>
    </div>

    <el-table
      ref="tableRef"
      :data="tableData"
      border
      header-cell-class-name="table-header"
      v-loading="loading"
      height="520"
      row-key="rowKey"
      @selection-change="onSelectionChange"
    >
      <el-table-column v-if="isUnpublishedMode" type="selection" width="50" align="center" header-align="center" />
      <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" min-width="140" show-overflow-tooltip align="center" header-align="center" />
      <el-table-column prop="ProductName" :label="$t('UI.产品名称')" min-width="180" show-overflow-tooltip align="center" header-align="center" />
      <el-table-column v-if="isUnpublishedMode" prop="SipVersion" :label="$t('UI.版本')" width="100" align="center" header-align="center" />
      <el-table-column v-if="isMissingMode" :label="$t('UI.操作')" width="100" fixed="right" align="center" header-align="center">
        <template #default="{ row }">
          <div class="table-set-btn">
            <el-button text class="table-btn" @click="handleCreate(row)" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.创建') }}</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
  </div>
</template>

<script>
import bus from '@/assets/js/bus'

const SIP_TYPE_IPQC = 2000
const SIP_TYPE_FQC = 3000
const INSP_TYPE_FIRST = 1000
const INSP_TYPE_PATROL = 1100
const INSP_TYPE_FULL = 1300
const INSP_TYPE_SAMPLING = 1400

export default {
  name: 'PendingSipProductDialog',
  data() {
    return {
      suffix: 'QCM.Sip.',
      visible: false,
      loading: false,
      releasing: false,
      AreaList: [],
      SipTypeList: [],
      InspTypeList: [],
      tableData: [],
      selectedRows: [],
      query: {
        AreaId: null,
        SipType: null,
        InspType: null,
        ReturnType: null
      }
    }
  },
  mounted() {
    bus.$on('refreshSip', this.onSipChanged)
  },
  beforeUnmount() {
    bus.$off('refreshSip', this.onSipChanged)
  },
  computed: {
    ReturnTypeList() {
      return [
        { value: 0, label: this.$t('UI.未创建SIP的产品清单') },
        { value: 1, label: this.$t('UI.未发布的SIP清单') }
      ]
    },
    isMissingMode() {
      return this.query.ReturnType === 0 || this.query.ReturnType === '0'
    },
    isUnpublishedMode() {
      return this.query.ReturnType === 1 || this.query.ReturnType === '1'
    },
    dialogTitle() {
      const item = this.ReturnTypeList.find((a) => a.value == this.query.ReturnType)
      return item ? item.label : this.$t('UI.查看缺少SIP的产品')
    },
    filteredInspTypeList() {
      const list = this.InspTypeList || []
      const sipType = this.query.SipType
      if (sipType == SIP_TYPE_IPQC || sipType == String(SIP_TYPE_IPQC)) {
        return list.filter((item) => {
          const name = item.DisplayName || ''
          const val = Number(item.EnumValue)
          return name === '首件检' || name === '巡检' || val === INSP_TYPE_FIRST || val === INSP_TYPE_PATROL
        })
      }
      if (sipType == SIP_TYPE_FQC || sipType == String(SIP_TYPE_FQC)) {
        return list.filter((item) => {
          const name = item.DisplayName || ''
          const val = Number(item.EnumValue)
          return name === '全检' || name === '抽样检' || val === INSP_TYPE_FULL || val === INSP_TYPE_SAMPLING
        })
      }
      return []
    }
  },
  methods: {
    onSipChanged() {
      if (this.visible && this.query.AreaId && this.query.SipType != null && this.query.SipType !== ''
        && this.query.InspType != null && this.query.InspType !== ''
        && (this.query.ReturnType === 0 || this.query.ReturnType === 1 || this.query.ReturnType === '0' || this.query.ReturnType === '1')) {
        this.handleSearch()
      }
    },
    open() {
      this.visible = true
      this.resetQuery()
      this.loadLookups()
    },
    resetQuery() {
      this.query = {
        AreaId: null,
        SipType: null,
        InspType: null,
        ReturnType: null
      }
      this.tableData = []
      this.selectedRows = []
    },
    onClosed() {
      this.tableData = []
      this.selectedRows = []
      this.releasing = false
      this.loading = false
    },
    loadLookups() {
      this.loadAreaList()
      this.$http.post('/api/QualityMgmt/GetSipTypeList', JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.SipTypeList = res.data || []
          this.autoSelectIfSingle('SipType', this.SipTypeList)
        }
      })
      this.$http.post('/api/QualityMgmt/GetInspTypeList', JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.InspTypeList = res.data || []
          this.autoSelectIfSingle('InspType', this.filteredInspTypeList)
        }
      })
    },
    loadAreaList() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'AreaCode', Operator: 'ASC' }],
        pageCondition: { PageIndex: 1, PageSize: 9999 },
        filterConditions: [
          {
            FieldName: 'SiteId',
            FieldValues: [this.$store.state.defaultSiteId],
            Operator: 'Equals'
          }
        ]
      }
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.AreaList = res.data.Collection || []
          if (this.AreaList.length === 1) {
            this.query.AreaId = this.AreaList[0].AreaId
          }
        }
      })
    },
    autoSelectIfSingle(field, list) {
      const options = list || []
      if (options.length !== 1) return
      if (this.query[field] !== '' && this.query[field] != null) return
      this.query[field] = options[0].EnumValue
    },
    onSipTypeChange() {
      const allowed = this.filteredInspTypeList || []
      const stillValid = allowed.some((item) => item.EnumValue == this.query.InspType)
      if (!stillValid) {
        this.query.InspType = null
      }
      this.autoSelectIfSingle('InspType', allowed)
      this.clearResult()
    },
    onReturnTypeChange() {
      this.clearResult()
    },
    clearResult() {
      this.tableData = []
      this.selectedRows = []
      this.$nextTick(() => {
        this.$refs.tableRef && this.$refs.tableRef.clearSelection()
      })
    },
    onSelectionChange(rows) {
      this.selectedRows = rows || []
    },
    validateQuery() {
      if (!this.query.AreaId) {
        this.$message.warning(this.$t('UI.请选择区域'))
        return false
      }
      if (this.query.SipType == null || this.query.SipType === '') {
        this.$message.warning(this.$t('UI.请选择SIP类型'))
        return false
      }
      if (this.query.InspType == null || this.query.InspType === '') {
        this.$message.warning(this.$t('UI.请选择检验类型'))
        return false
      }
      if (this.query.ReturnType !== 0 && this.query.ReturnType !== 1 && this.query.ReturnType !== '0' && this.query.ReturnType !== '1') {
        this.$message.warning(this.$t('UI.请选择数据类型'))
        return false
      }
      return true
    },
    handleSearch() {
      if (!this.validateQuery()) return
      this.loading = true
      this.selectedRows = []
      const payload = {
        AreaId: Number(this.query.AreaId),
        SipType: Number(this.query.SipType),
        InspType: Number(this.query.InspType),
        ReturnType: Number(this.query.ReturnType)
      }
      this.$http.post('/api/QualityMgmt/GetPendingSipProductList', JSON.stringify(payload)).then((res) => {
        this.loading = false
        if (res.status === 200) {
          const list = res.data || []
          this.tableData = list.map((item, index) => ({
            ...item,
            rowKey: `${item.ProductId || 0}-${item.SipId || 0}-${index}`
          }))
          this.$nextTick(() => {
            this.$refs.tableRef && this.$refs.tableRef.clearSelection()
          })
        } else {
          this.tableData = []
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
        this.tableData = []
      })
    },
    handleCreate(row) {
      if (!row || !row.ProductId) return
      bus.$emit('refreshPath', {
        path: '/SipSet',
        params: {
          name: this.$t('UI.新增'),
          inventoryId: row.ProductId,
          inventoryCode: row.ProductCode || '',
          inventoryName: row.ProductName || '',
          sipType: this.query.SipType,
          inspType: this.query.InspType
        }
      })
    },
    handleBatchRelease() {
      if (!this.selectedRows.length) {
        this.$message.warning(this.$t('UI.请选择要发布的SIP'))
        return
      }
      const doc = this
      doc.$confirm(doc.$t('UI.确定要发布吗？'), doc.$t('UI.提示'), {
        confirmButtonText: doc.$t('UI.确定'),
        cancelButtonText: doc.$t('UI.取消'),
        type: 'warning'
      }).then(() => {
        doc.releasing = true
        const jobs = doc.selectedRows.map((row) =>
          doc.$http.get('/api/QualityMgmt/ReleaseSip', { id: row.SipId, userId: doc.$store.state.UserId })
        )
        Promise.all(jobs).then((results) => {
          doc.releasing = false
          const failed = (results || []).find((res) => res.status !== 200)
          if (failed) {
            doc.$message.error(doc.resMessage(failed))
          } else {
            doc.$message.success(doc.$t('UI.发布成功'))
            bus.$emit('refreshSip')
            doc.handleSearch()
          }
        }).catch(() => {
          doc.releasing = false
        })
      }).catch(() => { })
    }
  }
}
</script>

<style scoped>
.pending-sip-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
</style>
