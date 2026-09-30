<template>
  <div v-dialogDrag>
    <div class="container output-stats-page">
      <SearchToolbar
        :title="$t('UI.产量统计')"
        :showQuick="false"
        :showQuery="false"
        @refresh="refreshSearch"
      >
        <template #actions>
          <el-date-picker
            style="width: 260px"
            v-model="searchData.DataRangeList"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :range-separator="$t('UI.至')"
            :start-placeholder="$t('UI.开始日期')"
            :end-placeholder="$t('UI.结束日期')"
            :clearable="false"
          />
          <el-select
            v-model="searchData.WorkShiftId"
            :placeholder="$t('UI.班次')"
            clearable
            filterable
            style="width: 140px"
          >
            <el-option
              v-for="item in WorkShiftList"
              :key="getWorkShiftId(item)"
              :value="getWorkShiftId(item)"
              :label="item.WorkShiftName"
            />
          </el-select>
          <el-input
            v-model="searchData.ErpOrderNo"
            :placeholder="$t('UI.ERP工单号')"
            clearable
            style="width: 160px"
          />
          <el-select
            v-model="searchData.ProductCode"
            :placeholder="$t('UI.产品')"
            clearable
            filterable
            style="width: 160px"
          >
            <el-option
              v-for="item in ProductOptions"
              :key="item"
              :value="item"
              :label="item"
            />
          </el-select>
          <el-button class="search-toolbar-query-btn" type="primary" plain @click="refreshSearch">
            {{ $t('UI.查询') }}
          </el-button>
        </template>
      </SearchToolbar>

      <el-tabs
        v-if="AreaList.length > 0"
        v-model="activeAreaId"
        @tab-change="onAreaTabChange"
      >
        <el-tab-pane
          v-for="area in AreaList"
          :key="getAreaId(area)"
          :label="area.AreaName"
          :name="String(getAreaId(area))"
        />
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table
          :height="tableHeight"
          :data="tableData"
          border
          header-cell-class-name="table-header"
          v-loading="loading"
        >
          <el-table-column
            prop="ReportDate"
            :label="$t('UI.日期')"
            min-width="110"
            align="center"
            header-align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="WorkShiftName"
            :label="$t('UI.班次')"
            min-width="90"
            align="center"
            header-align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="ErpOrderNo"
            :label="$t('UI.ERP工单号')"
            min-width="130"
            align="center"
            header-align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="ProductCode"
            :label="$t('UI.产品编码')"
            min-width="120"
            align="center"
            header-align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="OrderTotalQty"
            :label="$t('UI.工单总数(PCS)')"
            min-width="120"
            align="right"
            header-align="center"
          />
          <el-table-column
            prop="CumulativeQty"
            :label="$t('UI.累计完成(PCS)')"
            min-width="120"
            align="right"
            header-align="center"
          />
          <el-table-column
            prop="ProdHours"
            :label="$t('UI.生产工时(H)')"
            min-width="110"
            align="right"
            header-align="center"
          />
          <el-table-column
            prop="AvgSpeed"
            :label="$t('UI.平均速度(PCS/H)')"
            min-width="130"
            align="right"
            header-align="center"
          />
          <el-table-column
            prop="TheoryQty"
            :label="$t('UI.理论产量(PCS)')"
            min-width="120"
            align="right"
            header-align="center"
          />
          <el-table-column
            prop="ActualQty"
            :label="$t('UI.实际产量(PCS)')"
            min-width="120"
            align="right"
            header-align="center"
          />
          <el-table-column
            prop="Efficiency"
            :label="$t('UI.效率(%)')"
            min-width="90"
            align="right"
            header-align="center"
          >
            <template #default="{ row }">
              {{ formatEfficiency(row.Efficiency) }}
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('UI.不良原因及数量')"
            align="center"
            header-align="center"
          >
            <el-table-column
              prop="DefectReason1"
              :label="$t('UI.原因1')"
              min-width="140"
              align="center"
              header-align="center"
              show-overflow-tooltip
            />
            <el-table-column
              prop="DefectReason2"
              :label="$t('UI.原因2')"
              min-width="140"
              align="center"
              header-align="center"
              show-overflow-tooltip
            />
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProductionOutputStats',
  data() {
    return {
      loading: false,
      AreaList: [],
      activeAreaId: '',
      WorkShiftList: [],
      ProductOptions: ['P-1001', 'P-2002', 'P-3003', 'P-4004'],
      tableData: [],
      searchData: {
        DataRangeList: [
          this.$moment().add(-6, 'days').format('YYYY-MM-DD'),
          this.$moment().format('YYYY-MM-DD'),
        ],
        WorkShiftId: '',
        ErpOrderNo: '',
        ProductCode: '',
      },
    }
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0
      return this.$store.state.maxTableHeight - offset
    },
  },
  mounted() {
    this.getWorkShiftList().then(() => {
      this.getAreaList()
    })
  },
  methods: {
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId
    },
    getWorkShiftId(item) {
      return item.WorkShiftId != null ? item.WorkShiftId : item.Id
    },
    formatEfficiency(val) {
      if (val == null || val === '') return ''
      return Number(val).toFixed(1)
    },
    getWorkShiftList() {
      return this.$http
        .post('/api/MasterData/GetWorkShiftList', JSON.stringify({}))
        .then((res) => {
          if (res.status == 200) {
            this.WorkShiftList = res.data.Collection || res.data || []
          } else {
            this.WorkShiftList = []
          }
          return this.WorkShiftList
        })
        .catch(() => {
          this.WorkShiftList = []
          return this.WorkShiftList
        })
    },
    getAreaList() {
      this.$http
        .post(
          '/api/FactoryModel/GetAreaList',
          JSON.stringify({
            filterConditions: [
              { FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' },
            ],
            sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
          })
        )
        .then((res) => {
          if (res.status == 200) {
            this.AreaList = res.data.Collection || res.data || []
            if (this.AreaList.length > 0) {
              this.activeAreaId = String(this.getAreaId(this.AreaList[0]))
              this.getData()
            }
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
    },
    onAreaTabChange() {
      this.$nextTick(() => {
        this.getData()
      })
    },
    refreshSearch() {
      this.getData()
    },
    getData() {
      this.loading = true
      this.fetchOutputStatsList()
        .then((list) => {
          this.tableData = list || []
        })
        .catch(() => {
          this.tableData = []
        })
        .finally(() => {
          this.loading = false
        })
    },
    /**
     * 预留真实列表接口。后端就绪后在此发起请求即可；当前返回静态演示数据。
     * 全量查询：不传 pageCondition。
     */
    fetchOutputStatsList() {
      // TODO: 对接后端产量统计列表接口
      // return this.$http.post('/api/...', JSON.stringify({ filterConditions: [...] }))
      return Promise.resolve(this.buildMockList())
    },
    buildMockList() {
      const range = this.searchData.DataRangeList || []
      const start = this.$moment(range[0])
      const end = this.$moment(range[1])
      if (!range[0] || !range[1] || !start.isValid() || !end.isValid()) {
        return []
      }

      const shiftName = (() => {
        if (!this.searchData.WorkShiftId) return ''
        const hit = (this.WorkShiftList || []).find(
          (s) => String(this.getWorkShiftId(s)) === String(this.searchData.WorkShiftId)
        )
        return hit ? hit.WorkShiftName : ''
      })()

      const shiftFallback =
        (this.WorkShiftList[0] && this.WorkShiftList[0].WorkShiftName) || this.$t('UI.白班')
      const nightFallback =
        (this.WorkShiftList[1] && this.WorkShiftList[1].WorkShiftName) || this.$t('UI.夜班')

      const products = this.ProductOptions
      const erpSeed = ['ERP-20260301', 'ERP-20260302', 'ERP-20260303', 'ERP-20260304']
      const defectPairs = [
        ['尺寸超差/3', '外观压伤/1'],
        ['毛刺/2', ''],
        ['缺料/1', '变形/2'],
        ['色差/4', '裂纹/1'],
        ['', ''],
      ]

      const rows = []
      const days = Math.min(Math.max(1, end.diff(start, 'days') + 1), 31)
      for (let i = 0; i < days; i++) {
        const day = start.clone().add(i, 'days').format('YYYY-MM-DD')
        const shiftNames = shiftName ? [shiftName] : [shiftFallback, nightFallback]
        shiftNames.forEach((wsName, si) => {
          const pIdx = (i + si) % products.length
          const productCode = products[pIdx]
          if (this.searchData.ProductCode && this.searchData.ProductCode !== productCode) {
            return
          }
          const erpNo = erpSeed[pIdx]
          if (
            this.searchData.ErpOrderNo &&
            erpNo.toLowerCase().indexOf(String(this.searchData.ErpOrderNo).toLowerCase()) < 0
          ) {
            return
          }
          const orderTotal = 8000 + pIdx * 500 + i * 100
          const hours = 7.5 + (si === 1 ? 0.5 : 0)
          const avgSpeed = 900 + pIdx * 40 + (i % 3) * 20
          const theoryQty = Math.round(hours * avgSpeed)
          const efficiency = 88 + ((i + si + pIdx) % 10)
          const actualQty = Math.round((theoryQty * efficiency) / 100)
          const cumulative = Math.min(orderTotal, actualQty + i * 200)
          const defects = defectPairs[(i + si) % defectPairs.length]
          rows.push({
            ReportDate: day,
            WorkShiftName: wsName,
            ErpOrderNo: erpNo,
            ProductCode: productCode,
            OrderTotalQty: orderTotal,
            CumulativeQty: cumulative,
            ProdHours: hours,
            AvgSpeed: avgSpeed,
            TheoryQty: theoryQty,
            ActualQty: actualQty,
            Efficiency: efficiency,
            DefectReason1: defects[0],
            DefectReason2: defects[1],
            AreaId: this.activeAreaId,
          })
        })
      }
      return rows
    },
  },
}
</script>

<style scoped>
.output-stats-page :deep(.search-toolbar-actions) {
  gap: 8px;
  margin-left: 0;
}
.output-stats-page :deep(.search-toolbar-actions .el-button),
.output-stats-page :deep(.search-toolbar-actions .search-toolbar-query-btn) {
  margin-left: 0 !important;
}
</style>
