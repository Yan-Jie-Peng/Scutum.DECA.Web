<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.打印历史')" :popoverWidth="640" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" style="width: 100%" />
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.OrderType" :placeholder="$t('UI.单据类型')" filterable clearable style="width: 100%">
              <el-option v-for="item in orderTypeList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.KeywordField" :placeholder="$t('UI.查询字段')" style="width: 100%">
              <el-option v-for="item in keywordFields" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.Keyword" :placeholder="$t('UI.请输入文本')" clearable />
          </div>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border header-cell-class-name="table-header" v-loading="loading">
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
              <span>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/printHistory'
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
  name: 'PrintHistory',
  components: { UiColumnSettingDialog },
  data() {
    return {
      suffix: 'REP.PrintHistory.',
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      loading: false,
      tableData: [],
      TotalCount: 0,
      searchData: {
        DataRange: [],
        OrderType: '',
        KeywordField: 'OrderNo',
        Keyword: '',
        PageIndex: 1,
        PageSize: 20,
      },
      orderTypeList: [
        { value: 0, label: this.$t('UI.不关联') },
        { value: 1010, label: this.$t('UI.生产订单') },
        { value: 1011, label: this.$t('UI.完工单') },
        { value: 1020, label: this.$t('UI.生产工单') },
        { value: 1040, label: this.$t('UI.过程检') },
        { value: 1048, label: this.$t('UI.最终检') },
        { value: 1051, label: this.$t('UI.设备点检单') },
        { value: 1052, label: this.$t('UI.设备保养单') },
        { value: 1053, label: this.$t('UI.设备维修申请单') },
        { value: 1054, label: this.$t('UI.设备维修单') },
      ],
      keywordFields: [
        { value: 'OrderNo', label: this.$t('UI.单据编号') },
        { value: 'PrintTemplateName', label: this.$t('UI.模板名称') },
        { value: 'PrintedByName', label: this.$t('UI.打印人') },
        { value: 'MfgOrderNo', label: this.$t('UI.制造订单号') },
        { value: 'ProductCode', label: this.$t('UI.产品编码') },
      ],
    }
  },
  async mounted() {
    this.searchData.DataRange = this.getDefaultDateRange()
    await this.loadColumns()
    this.getData()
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
    getDefaultDateRange() {
      const today = this.$moment().format('YYYY-MM-DD')
      return [today, today]
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.DataRange = this.getDefaultDateRange()
      this.searchData.OrderType = ''
      this.searchData.KeywordField = 'OrderNo'
      this.searchData.Keyword = ''
      this.refreshSearch()
    },
    getData() {
      const filters = []
      if (this.searchData.DataRange && this.searchData.DataRange.length > 1) {
        filters.push({
          FieldName: 'PrintedAt',
          FieldValues: [this.$moment(this.searchData.DataRange[0]).format('YYYY-MM-DD')],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
        filters.push({
          FieldName: 'PrintedAt',
          FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        })
      }
      if (this.searchData.OrderType !== '' && this.searchData.OrderType !== null && this.searchData.OrderType !== undefined) {
        filters.push({ FieldName: 'OrderType', FieldValues: [String(this.searchData.OrderType)], Operator: 'Equals' })
      }
      if (this.searchData.Keyword && this.searchData.KeywordField) {
        filters.push({ FieldName: this.searchData.KeywordField, FieldValues: [this.searchData.Keyword], Operator: 'Contains' })
      }
      const sortFilter = {
        sortConditions: [{ FieldName: 'PrintedAt', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: filters,
      }
      this.loading = true
      this.$http.post('/api/Reporting/GetPrintHistoryList', JSON.stringify(sortFilter)).then((res) => {
        this.loading = false
        if (res.status == 200) {
          this.TotalCount = res.data.TotalCount
          this.tableData = res.data.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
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
