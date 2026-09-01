<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.在制品管理')"
        :showColumnSetting="true"
        @apply="handleFilterApply"
        @reset="handleFilterApply"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #filters>
          <div class="t-search-out1">
            <el-input
              v-model="searchData.ProductCode"
              :placeholder="$t('UI.产品编码')"
              clearable
              @keyup.enter="handleFilterApply"
            />
          </div>
          <div class="t-search-out1">
            <el-input
              v-model="searchData.ProductName"
              :placeholder="$t('UI.产品名称')"
              clearable
              @keyup.enter="handleFilterApply"
            />
          </div>
          <div class="t-search-out1">
            <el-input
              v-model="searchData.OperationName"
              :placeholder="$t('UI.工序')"
              clearable
              @keyup.enter="handleFilterApply"
            />
          </div>
        </template>
      </SearchToolbar>

      <el-tabs v-model="activeAreaId" @tab-change="onAreaTabChange" v-if="AreaList.length > 0">
        <el-tab-pane
          v-for="area in AreaList"
          :key="area.AreaId"
          :label="area.AreaName"
          :name="String(area.AreaId)"
        />
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight +58+ 'px' }">
        <el-table
          :height="tableHeight+58"
          :data="tableData"
          border
          row-key="WorkOrderId"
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
          >
            <template #default="{ row }">
              <template v-if="col.cellType === 'workOrderStatus'">
                <div v-show="row.WorkOrderStatus == '100'" class="tag-status tag-status-orange">{{ $t('UI.等待中') }}</div>
                <div v-show="row.WorkOrderStatus == '200'" class="tag-status tag-status-purple">{{ $t('UI.待生产') }}</div>
                <div v-show="row.WorkOrderStatus == '210'" class="tag-status tag-status-green">{{ $t('UI.进行中') }}</div>
                <div v-show="row.WorkOrderStatus == '220'" class="tag-status tag-status-yellow">{{ $t('UI.已挂起') }}</div>
                <div v-show="row.WorkOrderStatus == '400'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
              </template>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
        </el-table>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/workInProcessMgmt'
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
  name: 'WorkInProcessMgmt',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      activeAreaId: '',
      AreaList: [],
      sourceList: [],
      loading: false,
      searchData: {
        ProductCode: '',
        ProductName: '',
        OperationName: '',
      },
      appliedSearch: {
        ProductCode: '',
        ProductName: '',
        OperationName: '',
      },
    };
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0;
      return this.$store.state.maxTableHeight - offset;
    },
    tableData() {
      return this.filterWipList(this.sourceList);
    },
  },
  async mounted() {
    await this.loadColumns();
    this.getAreaList();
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
    formatDateTime(val) {
      if (!val) return '';
      return this.$moment(val).format('YYYY-MM-DD HH:mm:ss');
    },
    fuzzyMatch(fieldValue, keyword) {
      if (!keyword || !String(keyword).trim()) return true;
      return String(fieldValue || '')
        .toLowerCase()
        .includes(String(keyword).trim().toLowerCase());
    },
    filterWipList(list) {
      const { ProductCode, ProductName, OperationName } = this.appliedSearch;
      return (list || []).filter(row =>
        this.fuzzyMatch(row.ProductCode, ProductCode) &&
        this.fuzzyMatch(row.ProductName, ProductName) &&
        this.fuzzyMatch(row.OperationName, OperationName)
      );
    },
    getAreaList() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' },
          {
            FieldName: 'SiteId',
            FieldValues: [this.$store.state.defaultSiteId],
            Operator: 'Equals',
          },
        ],
      };
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.AreaList = res.data.Collection || [];
          if (this.AreaList.length > 0) {
            this.activeAreaId = String(this.AreaList[0].AreaId);
            this.getWipList();
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaTabChange() {
      this.$nextTick(() => {
        this.getWipList();
      });
    },
    handleFilterApply() {
      this.appliedSearch = {
        ProductCode: this.searchData.ProductCode,
        ProductName: this.searchData.ProductName,
        OperationName: this.searchData.OperationName,
      };
      this.getWipList();
    },
    resetSearch() {
      this.searchData = {
        ProductCode: '',
        ProductName: '',
        OperationName: '',
      };
      this.appliedSearch = {
        ProductCode: '',
        ProductName: '',
        OperationName: '',
      };
    },
    refreshSearch() {
      this.getWipList();
    },
    getWipList() {
      if (!this.activeAreaId) return;
      this.loading = true;
      this.$http.get('/api/WorkInProgressMgmt/GetProductionWipList', {
        areaId: this.activeAreaId,
      }).then(res => {
        this.loading = false;
        if (res.status == 200) {
          const result = res.data;
          this.sourceList = Array.isArray(result) ? result : (result.Collection || []);
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loading = false;
      });
    },
  },
};
</script>
