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
        <el-table-column :label="$t('UI.序号')" width="55" header-align="center">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')" width="165" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" min-width="140" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="ProductName" :label="$t('UI.产品名称')" min-width="200" header-align="center" align="left" />
        <el-table-column prop="ProdCpltOrderDate" :label="$t('UI.完工日期')" :formatter="DateTimeFormat" width="110" header-align="center" align="left" />
        <el-table-column :label="$t('UI.状态')" width="90" header-align="center" align="left">
          <template #default="{ row }">
            <div v-if="row.ReviewedBy" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
            <div v-else class="tag-status tag-status-orange">{{ $t('UI.未审核') }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="Qty" :label="$t('UI.数量')" width="80" header-align="center" align="right" />
        <el-table-column prop="StorageZoneName" :label="$t('UI.存储区')" min-width="120" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="CreatedByName" :label="$t('UI.创建人')" width="100" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="CreatedAt" :label="$t('UI.创建时间')" :formatter="DateTimeFormatHM" width="150" header-align="center" align="left" />
        <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="150" header-align="center" align="left" />
        <el-table-column prop="Memo" :label="$t('UI.备注')" min-width="120" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column :label="$t('UI.操作')" fixed="right" width="80" header-align="center" align="center">
          <template #default="{ row }">
            <el-tooltip placement="left" effect="light">
              <template #content>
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
  </div>
</template>

<script>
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
    }
  },
  computed: {
    listTableHeight() {
      if (this.tableMaxHeight) {
        return this.tableMaxHeight
      }
      return this.$store.state.maxTableHeight
    },
  },
  methods: {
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
        }
        if (sd.MfgOrderNo) {
          filters.push({ FieldName: 'MfgOrderNo', FieldValues: [sd.MfgOrderNo], Operator: 'Contains' })
        }
        if (sd.DataRangeList && sd.DataRangeList.length > 0) {
          filters.push({
            FieldName: 'ProdCpltOrderDate',
            FieldValues: [this.$moment(sd.DataRangeList[0]).format('YYYY-MM-DD')],
            Operator: 'IsGreaterThanOrEqaulTo',
          })
          filters.push({
            FieldName: 'ProdCpltOrderDate',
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
        sortConditions: [{ FieldName: 'ProdCpltOrderDate', Operator: 'DESC' }],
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
