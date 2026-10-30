<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.生产达成率')"
        :show-quick="false"
        :showColumnSetting="true"
        @apply="handleFilterApply"
        @reset="resetSearch"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #filters>
          <div class="t-search-out1">
            <el-date-picker
              v-model="searchData.DataRangeList"
              type="daterange"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              :range-separator="$t('UI.至')"
              :start-placeholder="$t('UI.开始时间')"
              :end-placeholder="$t('UI.结束时间')"
              style="width: 100%"
            />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.MfgOrderNo" :placeholder="$t('UI.制造订单')" clearable />
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.ProductId" v-model:keyword="searchData.ProductCode"></inventory-select>
          </div>
        </template>
      </SearchToolbar>

      <el-tabs v-model="activeAreaId" @tab-change="onAreaTabChange" v-if="AreaList.length > 0">
        <el-tab-pane
          v-for="area in AreaList"
          :key="getAreaId(area)"
          :label="area.AreaName"
          :name="String(getAreaId(area))"
        />
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table :height="tableHeight" :data="tableData" border header-cell-class-name="table-header" v-loading="loading">

          <el-table-column
            v-for="col in columns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
          >
            <template #default="{ row }">
              <template v-if="col.cellType === 'mfgOrderStatus'">
                <div v-show="row.MfgOrderStatus=='100' || row.MfgOrderStatus==100" class="tag-status tag-status-orange">{{ $t('UI.创建') }}</div>
                <div v-show="row.MfgOrderStatus=='200' || row.MfgOrderStatus==200" class="tag-status tag-status-yellow">{{ $t('UI.下达') }}</div>
                <div v-show="row.MfgOrderStatus=='210' || row.MfgOrderStatus==210" class="tag-status tag-status-green">{{ $t('UI.进行') }}</div>
                <div v-show="row.MfgOrderStatus=='300' || row.MfgOrderStatus==300" class="tag-status tag-status-blue">{{ $t('UI.状态完工') }}</div>
                <div v-show="row.MfgOrderStatus=='310' || row.MfgOrderStatus==310" class="tag-status tag-status-teal">{{ $t('UI.入库') }}</div>
                <div v-show="row.MfgOrderStatus=='400' || row.MfgOrderStatus==400" class="tag-status tag-status-gray">{{ $t('UI.关闭') }}</div>
              </template>
              <span v-else-if="col.cellType === 'percentRate'">{{ formatRate(row[col.ColumnCode]) }}</span>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/mfgAttainmentRateReport'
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
  name: 'MfgAttainmentRateReport',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'APS.MfgAttainmentRate.',
      loading: false,
      AreaList: [],
      activeAreaId: '',
      tableData: [],
      TotalCount: 0,
      searchData: {
        DataRangeList: [],
        MfgOrderNo: '',
        ProductId: '',
        ProductCode: '',
        PageIndex: 1,
        PageSize: 20,
      },
    };
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0;
      return this.$store.state.maxTableHeight - offset;
    },
  },
  async mounted() {
    this.initDefaultDateRange();
    await this.loadColumns();
    this.getAreaList();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment);
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this));
      this.allColumns = mergeColumns(defaults, dbCols || []);
      const labelByCode = {
        PlanStartTime: this.$t('UI.工单实际开始日期'),
        PlanEndTime: this.$t('UI.工单实际结束日期'),
      };
      this.allColumns.forEach(col => {
        if (labelByCode[col.ColumnCode]) col.ColumnDisplayName = labelByCode[col.ColumnCode];
      });
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false));
    },
    async loadColumns() {
      this.applyColumnConfig([]);
      this.hasDbConfig = false;
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE);
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE);
          this.hasDbConfig = canReset;
          this.applyColumnConfig(columns);
        }
      } catch (_e) {
        // 接口失败时使用前端默认列
      }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns);
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false;
        this.applyColumnConfig([]);
        return;
      }
      await this.loadColumns();
    },
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId;
    },
    formatRate(val) {
      if (val === '' || val == null) return '';
      const num = Number(val);
      if (Number.isNaN(num)) return '';
      const percent = num <= 1 && num >= 0 ? num * 100 : num;
      return percent.toFixed(2) + '%';
    },
    initDefaultDateRange() {
      const start = this.$moment().startOf('month').format('YYYY-MM-DD');
      const end = this.$moment().format('YYYY-MM-DD');
      this.searchData.DataRangeList = [start, end];
    },
    getAreaList() {
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
        sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
      })).then(res => {
        if (res.status == 200) {
          this.AreaList = res.data.Collection || res.data || [];
          if (this.AreaList.length > 0) {
            this.activeAreaId = String(this.getAreaId(this.AreaList[0]));
            this.getData();
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaTabChange() {
      this.$nextTick(() => {
        this.searchData.PageIndex = 1;
        this.getData();
      });
    },
    handleFilterApply() {
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.MfgOrderNo = '';
      this.searchData.ProductId = '';
      this.searchData.ProductCode = '';
      this.initDefaultDateRange();
      this.refreshSearch();
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    buildFilters() {
      const filters = [];
      if (this.activeAreaId) {
        filters.push({
          FieldName: 'AreaId',
          FieldValues: [parseInt(this.activeAreaId, 10)],
          Operator: 'Equals',
        });
      }
      filters.push({
        FieldName: 'MfgOrderStatus',
        FieldValues: [200, 210],
        Operator: 'Or',
      });
      if (this.searchData.MfgOrderNo) {
        filters.push({
          FieldName: 'MfgOrderNo',
          FieldValues: [this.searchData.MfgOrderNo],
          Operator: 'Contains',
        });
      }
      if (this.searchData.ProductId) {
        filters.push({
          FieldName: 'ProductId',
          FieldValues: [this.searchData.ProductId],
          Operator: 'Equals',
        });
      } else if (this.searchData.ProductCode) {
        filters.push({
          FieldName: 'ProductCode',
          FieldValues: [this.searchData.ProductCode],
          Operator: 'Contains',
        });
      }
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length === 2) {
        filters.push({
          FieldName: 'PlanStartTime',
          FieldValues: [this.searchData.DataRangeList[0]],
          Operator: 'IsGreaterThanOrEqaulTo',
        });
        filters.push({
          FieldName: 'PlanStartTime',
          FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        });
      }
      return filters;
    },
    getData() {
      if (!this.activeAreaId) {
        return;
      }
      const sortFilter = {
        sortConditions: [{ FieldName: 'MfgOrderNo', Operator: 'ASC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: this.buildFilters(),
      };
      this.loading = true;
      this.$http.post('/api/OrderMgmt/GetMfgAttainmentRateReport', JSON.stringify(sortFilter)).then(res => {
        this.loading = false;
        if (res.status == 200) {
          const result = res.data || {};
          this.TotalCount = result.TotalCount || 0;
          this.tableData = result.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loading = false;
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
  },
};
</script>
