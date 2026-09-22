<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.设备运行时长统计')"
        :showQuick="false"
        :showQuery="false"
        :showColumnSetting="true"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #actions>
          <el-date-picker
            style="width: 280px"
            v-model="searchData.DataRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :range-separator="$t('UI.至')"
            :start-placeholder="$t('UI.开始日期')"
            :end-placeholder="$t('UI.结束日期')"
            :clearable="false"
          />
          <el-button class="search-toolbar-query-btn" type="primary" plain @click="refreshSearch">
            {{ $t('UI.查询') }}
          </el-button>
        </template>
      </SearchToolbar>

      <el-tabs
        v-if="AreaList.length > 0"
        v-model="activeAreaTab"
        class="area-tabs"
        @tab-change="onAreaTabChange"
      >
        <el-tab-pane
          v-for="item in AreaList"
          :key="item.AreaId"
          :label="item.AreaName"
          :name="String(item.AreaId)"
        />
      </el-tabs>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight - 54 + 'px' }">
        <el-table
          :height="$store.state.maxTableHeight - 54"
          :data="tableData"
          border
          header-cell-class-name="table-header"
          v-loading="loading"
        >
          <el-table-column
            v-for="col in columns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span v-if="col.cellType === 'statsDate'">{{ formatStatsDate(row[col.ColumnCode]) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="searchData.PageIndex"
          :page-sizes="[20, 30, 40, 50]"
          :page-size="searchData.PageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="TotalCount"
        />
      </div>
    </div>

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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/eqRuntimeStats'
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

export default {
  name: 'EqRuntimeStats',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      loading: false,
      AreaList: [],
      activeAreaTab: '',
      tableData: [],
      TotalCount: 0,
      searchData: {
        DataRange: [],
        PageIndex: 1,
        PageSize: 20,
      },
    }
  },
  async mounted() {
    this.searchData.DataRange = [
      this.$moment().add(-6, 'days').format('YYYY-MM-DD'),
      this.$moment().format('YYYY-MM-DD'),
    ]
    await this.loadColumns()
    this.loadAreaList()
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
      this.columns = sortForTable(this.allColumns.filter((c) => c.IsVisible !== false))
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
      } catch (_e) {
        // 接口失败时使用前端默认列
      }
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
    formatStatsDate(val) {
      if (val == null || val === '') return '-'
      const s = String(val)
      if (s.length === 8) {
        return s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8)
      }
      return s
    },
    loadAreaList() {
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
      })).then((res) => {
        if (res.status == 200) {
          this.AreaList = (res.data && res.data.Collection) || []
          if (this.AreaList.length > 0) {
            this.activeAreaTab = String(this.AreaList[0].AreaId)
            this.getData()
          } else {
            this.activeAreaTab = ''
            this.tableData = []
            this.TotalCount = 0
          }
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    onAreaTabChange() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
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
    getData() {
      if (!this.activeAreaTab) {
        this.tableData = []
        this.TotalCount = 0
        return
      }
      var filters = [
        { FieldName: 'AreaId', FieldValues: [Number(this.activeAreaTab)], Operator: 'Equals' },
      ]
      if (this.searchData.DataRange && this.searchData.DataRange.length === 2) {
        filters.push({
          FieldName: 'StatsDate',
          FieldValues: [Number(this.$moment(this.searchData.DataRange[0]).format('YYYYMMDD'))],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
        filters.push({
          FieldName: 'StatsDate',
          FieldValues: [Number(this.$moment(this.searchData.DataRange[1]).format('YYYYMMDD'))],
          Operator: 'IsLessThanOrEqaulTo',
        })
      }
      var sortFilter = {
        filterConditions: filters,
        sortConditions: [
          { FieldName: 'StatsDate', Operator: 'DESC' },
          { FieldName: 'EqName', Operator: 'ASC' },
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
      }
      this.loading = true
      this.$http.post('/api/PerfAnalysis/GetFactEqList', JSON.stringify(sortFilter)).then((res) => {
        this.loading = false
        if (res.status == 200) {
          this.tableData = (res.data && res.data.Collection) || []
          this.TotalCount = (res.data && res.data.TotalCount) || 0
        } else {
          this.tableData = []
          this.TotalCount = 0
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
        this.tableData = []
        this.TotalCount = 0
      })
    },
  },
}
</script>

<style scoped>
</style>
