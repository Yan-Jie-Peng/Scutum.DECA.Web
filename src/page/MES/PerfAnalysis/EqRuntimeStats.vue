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
          <el-select
            v-model="searchData.WorkShiftId"
            :placeholder="$t('UI.请选择班次')"
            filterable
            clearable
            style="width: 160px; margin-left: 8px"
          >
            <el-option
              v-for="item in WorkShiftList"
              :key="getWorkShiftId(item)"
              :label="item.WorkShiftName"
              :value="getWorkShiftId(item)"
            />
          </el-select>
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
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center" header-align="center">
            <template #default="{ row }">
              <div class="table-set-btn">
                <el-button text  class="table-btn" @click="handleViewStatus(row)">{{ $t('UI.查看') }}</el-button>
              </div>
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

    <el-dialog
      v-dialogDrag
      class="dialog-small"
      :title="statusDialogTitle"
      v-model="statusDialogVisible"
      :close-on-click-modal="false"
      width="900px"
      top="8vh"
    >
      <el-table
        :data="statusList"
        border
        height="460"
        header-cell-class-name="table-header"
        v-loading="statusLoading"
        empty-text=""
      >
        <el-table-column prop="PeriodBeginDt" :label="$t('UI.开始时间')" min-width="160" align="center">
          <template #default="{ row }">{{ formatDateTime(row.PeriodBeginDt) }}</template>
        </el-table-column>
        <el-table-column prop="PeriodEndDt" :label="$t('UI.结束时间')" min-width="160" align="center">
          <template #default="{ row }">{{ formatDateTime(row.PeriodEndDt) }}</template>
        </el-table-column>
        <el-table-column :label="$t('UI.运行状态')" min-width="120" align="center">
          <template #default="{ row }">
            <div class="tag-status" :class="getEqStatusTagClass(row.EqStatus)">
              {{ getEqStatusText(row.EqStatus) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.时长')" min-width="180" align="center">
          <template #default="{ row }">{{ formatStatusDuration(row) }}</template>
        </el-table-column>
      </el-table>
      <div v-if="!statusLoading && !statusList.length" class="status-empty">{{ $t('UI.暂无数据') }}</div>
      <template #footer>
        <el-button class="dialog-footer-cancel" @click="statusDialogVisible = false">{{ $t('UI.取消') }}</el-button>
      </template>
    </el-dialog>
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

/** 与后端 EqStatus 枚举一致 */
const EQ_STATUS_MAP = {
  3010: { labelKey: 'UI.空闲', tag: 'tag-status-gray' },
  3020: { labelKey: 'UI.生产', tag: 'tag-status-green' },
  3030: { labelKey: 'UI.故障', tag: 'tag-status-red' },
  3040: { labelKey: 'UI.计划外停机', tag: 'tag-status-orange' },
  3050: { labelKey: 'UI.调试', tag: 'tag-status-purple' },
  3060: { labelKey: 'UI.计划内停机', tag: 'tag-status-blue' },
}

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
      WorkShiftList: [],
      activeAreaTab: '',
      tableData: [],
      TotalCount: 0,
      searchData: {
        DataRange: [],
        WorkShiftId: '',
        PageIndex: 1,
        PageSize: 20,
      },
      statusDialogVisible: false,
      statusLoading: false,
      statusList: [],
      statusDialogRow: null,
    }
  },
  computed: {
    statusDialogTitle() {
      const row = this.statusDialogRow
      if (!row) return this.$t('UI.设备状态明细')
      const parts = [
        row.EqName,
        this.formatStatsDate(row.StatsDate),
        row.WorkShiftName,
        this.$t('UI.设备状态明细'),
      ].filter(Boolean)
      return parts.join(' · ')
    },
  },
  async mounted() {
    this.searchData.DataRange = [
      this.$moment().add(-6, 'days').format('YYYY-MM-DD'),
      this.$moment().format('YYYY-MM-DD'),
    ]
    await this.loadColumns()
    this.loadWorkShiftList()
    this.loadAreaList()
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    getWorkShiftId(item) {
      return item && (item.WorkShiftId != null ? item.WorkShiftId : item.Id)
    },
    loadWorkShiftList() {
      this.$http.post('/api/MasterData/GetWorkShiftList', JSON.stringify({})).then((res) => {
        if (res.status == 200) {
          this.WorkShiftList = (res.data && res.data.Collection) || res.data || []
        } else {
          this.WorkShiftList = []
        }
      }).catch(() => {
        this.WorkShiftList = []
      })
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
    formatDateTime(val) {
      if (!val) return '-'
      const m = this.$moment(val)
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : String(val)
    },
    formatStatusDuration(row) {
      if (!row || !row.PeriodBeginDt || !row.PeriodEndDt) return '-'
      const begin = this.$moment(row.PeriodBeginDt)
      const end = this.$moment(row.PeriodEndDt)
      if (!begin.isValid() || !end.isValid() || !end.isAfter(begin)) {
        return `0${this.$t('UI.秒')}`
      }
      let sec = end.diff(begin, 'seconds')
      const days = Math.floor(sec / 86400)
      sec %= 86400
      const hours = Math.floor(sec / 3600)
      sec %= 3600
      const minutes = Math.floor(sec / 60)
      const seconds = sec % 60
      const parts = []
      if (days > 0) parts.push(`${days}${this.$t('UI.天')}`)
      if (days > 0 || hours > 0) parts.push(`${hours}${this.$t('UI.小时')}`)
      if (days > 0 || hours > 0 || minutes > 0) parts.push(`${minutes}${this.$t('UI.分')}`)
      parts.push(`${seconds}${this.$t('UI.秒')}`)
      return parts.join('')
    },
    getEqStatusText(status) {
      const item = EQ_STATUS_MAP[Number(status)] || EQ_STATUS_MAP[String(status)]
      return item ? this.$t(item.labelKey) : String(status == null ? '-' : status)
    },
    getEqStatusTagClass(status) {
      const item = EQ_STATUS_MAP[Number(status)] || EQ_STATUS_MAP[String(status)]
      return (item && item.tag) || 'tag-status-gray'
    },
    parseShiftTime(timeVal) {
      if (timeVal == null || timeVal === '') return null
      if (typeof timeVal === 'string') {
        const m = timeVal.match(/(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/)
        if (!m) return null
        return { h: Number(m[1]), m: Number(m[2]), s: Number(m[3] || 0) }
      }
      if (typeof timeVal === 'object') {
        const h = timeVal.Hour != null ? timeVal.Hour : timeVal.hour
        const m = timeVal.Minute != null ? timeVal.Minute : timeVal.minute
        const s = timeVal.Second != null ? timeVal.Second : (timeVal.second || 0)
        if (h == null || m == null) return null
        return { h: Number(h), m: Number(m), s: Number(s) || 0 }
      }
      return null
    },
    /** 按统计日 + 班次起止算查询窗口（与后台 GetShiftWindowLocal 一致） */
    buildShiftWindow(row) {
      const dayStr = this.formatStatsDate(row && row.StatsDate)
      if (!dayStr || dayStr === '-') return null
      const shift = (this.WorkShiftList || []).find(
        (item) => String(this.getWorkShiftId(item)) === String(row.WorkShiftId)
      )
      if (!shift) return null
      const start = this.parseShiftTime(shift.StartTime)
      const end = this.parseShiftTime(shift.EndTime)
      if (!start || !end) return null
      const day = this.$moment(dayStr, 'YYYY-MM-DD')
      if (!day.isValid()) return null
      const begin = day.clone().hour(start.h).minute(start.m).second(start.s).millisecond(0)
      let endDt
      const cross = Number(shift.IsCrossDay) === 1 || (
        end.h < start.h
        || (end.h === start.h && end.m < start.m)
        || (end.h === start.h && end.m === start.m && end.s <= start.s)
      )
      if (cross) {
        endDt = day.clone().add(1, 'day').hour(end.h).minute(end.m).second(end.s).millisecond(0)
      } else {
        endDt = day.clone().hour(end.h).minute(end.m).second(end.s).millisecond(0)
      }
      if (!endDt.isAfter(begin)) return null
      return { begin, end: endDt }
    },
    handleViewStatus(row) {
      if (!row || !row.EqId) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      const window = this.buildShiftWindow(row)
      if (!window) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      this.statusDialogRow = row
      this.statusDialogVisible = true
      this.statusLoading = true
      this.statusList = []
      this.$http.get('/api/PerfAnalysis/GetEqStatusConcatList', {
        eqId: row.EqId,
        beginDateTime: window.begin.format('YYYY-MM-DDTHH:mm:ss'),
        endDateTime: window.end.format('YYYY-MM-DDTHH:mm:ss'),
      }).then((res) => {
        this.statusLoading = false
        if (res.status == 200) {
          this.statusList = Array.isArray(res.data) ? res.data : []
        } else {
          this.statusList = []
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.statusLoading = false
        this.statusList = []
      })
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
      if (this.searchData.WorkShiftId !== '' && this.searchData.WorkShiftId != null) {
        filters.push({
          FieldName: 'WorkShiftId',
          FieldValues: [this.searchData.WorkShiftId],
          Operator: 'Equals',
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
.area-tabs :deep(.el-tabs__header) {
  margin-bottom: 10px;
}
.area-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}
.status-empty {
  padding: 16px 0;
  text-align: center;
  color: #909399;
}
</style>
