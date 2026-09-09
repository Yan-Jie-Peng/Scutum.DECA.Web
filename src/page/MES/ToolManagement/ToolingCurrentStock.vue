<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.工具现存量')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.AreaId" :placeholder="$t('UI.区域')" clearable filterable @change="changeArea">
              <el-option v-for="item in AreaList" :key="item.AreaId" :label="item.AreaName" :value="item.AreaId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageZoneId" :placeholder="$t('UI.存储区')" clearable filterable @change="changeSStorageZone">
              <el-option v-for="item in filteredStorageZoneList" :key="item.StorageZoneId" :label="item.StorageZoneName" :value="item.StorageZoneId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageUnitId" :placeholder="$t('UI.存储单元')" clearable filterable @change="changeSStorageUnit">
              <el-option v-for="item in SStorageUnitList" :key="item.StorageUnitId" :label="item.StorageUnitName" :value="item.StorageUnitId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageCellId" :placeholder="$t('UI.存储单元格')" clearable filterable>
              <el-option v-for="item in SStorageCellList" :key="item.StorageCellId" :label="item.StorageCellName" :value="item.StorageCellId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <tooling-select v-model="searchData.ToolingId" :filters="filters"></tooling-select>
          </div>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/toolingCurrentStock'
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
  name: 'ToolingCurrentStock',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'TLM.ToolingCurrentStock.',
      activeName: 'first',
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: this.$t('UI.现存量'),
      importVisible: false,
      searchData: {
        QuickKeyword: '',
        AreaId: '',
        StorageZoneId: '',
        StorageUnitId: '',
        StorageCellId: '',
        ToolingId: '',
        PageIndex: 1,
        PageSize: 20,
      },
      DetailItems: [],
      tableData: [],
      ruleForm: {},
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dialogMOVisible: false,
      moLoading: false,
      ToolingList: [],
      filters: [],
      AreaList: [],
      StorageZoneList: [],
      SStorageUnitList: [],
      SStorageCellList: [],
    }
  },
  created() { },
  computed: {
    filteredStorageZoneList() {
      if (!this.searchData.AreaId) return this.StorageZoneList
      return this.StorageZoneList.filter((z) => z.AreaId == this.searchData.AreaId)
    },
  },
  watch: {
  },
  async mounted() {
    await this.loadColumns()
    this.getAreaList()
    this.getData()
    this.getToolingList()
    this.getStorageZoneList()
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
    getAreaList() {
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.AreaList = (res.data && res.data.Collection) || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    changeArea() {
      this.searchData.StorageZoneId = ''
      this.searchData.StorageUnitId = ''
      this.searchData.StorageCellId = ''
      this.SStorageUnitList = []
      this.SStorageCellList = []
    },
    changeSStorageZone() {
      this.searchData.StorageUnitId = ''
      this.searchData.StorageCellId = ''
      this.SStorageCellList = []
      if (this.searchData.StorageZoneId) {
        this.getStorageUnitList(this.searchData.StorageZoneId).then(res => {
          this.SStorageUnitList = res
        })
      } else {
        this.SStorageUnitList = []
      }
    },
    changeSStorageUnit() {
      this.searchData.StorageCellId = ''
      this.SStorageCellList = []
      let arr = this.SStorageUnitList.filter(a => { return a.StorageUnitId == this.searchData.StorageUnitId })
      if (arr.length > 0) {
        this.SStorageCellList = arr[0].StorageCell
      }
    },
    getStorageUnitList(StorageZoneId) {
      var doc = this;
      var url = '/api/FactoryModel/GetStorageUnitList';
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: 'StorageZoneId', FieldValues: [StorageZoneId], Operator: 'Equals' })
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            var result = res.data.Collection;
            resolve(result)
          } else {
            doc.$message.error(doc.resMessage(res));
            reject()
          }
        });
      })
    },
    getStorageZoneList() {
      var doc = this;
      var url = '/api/FactoryModel/GetStorageZoneList';
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.StorageZoneList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getToolingList() {
      var doc = this;
      var url = '/api/ToolingMgmt/GetToolingList';
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.ToolingList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = '';
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.AreaId = '';
      this.searchData.StorageZoneId = '';
      this.searchData.StorageUnitId = '';
      this.searchData.StorageCellId = '';
      this.searchData.ToolingId = '';
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.AreaId = '';
      this.searchData.StorageZoneId = '';
      this.searchData.StorageUnitId = '';
      this.searchData.StorageCellId = '';
      this.searchData.ToolingId = '';
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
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
      var sortFilter = {
        sortConditions: [{ FieldName: 'ToolingCurrentStockId', Operator: 'ASC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '') {
      } else {
        if (this.searchData.AreaId && this.searchData.AreaId != '') {
          filters.push({
            FieldName: 'AreaId',
            FieldValues: [this.searchData.AreaId],
            Operator: 'Equals'
          });
        }
        if (
          this.searchData.StorageZoneId &&
          this.searchData.StorageZoneId != ''
        ) {
          filters.push({
            FieldName: 'StorageZoneId',
            FieldValues: [this.searchData.StorageZoneId],
            Operator: 'Equals'
          });
        }
        if (
          this.searchData.StorageUnitId &&
          this.searchData.StorageUnitId != ''
        ) {
          filters.push({
            FieldName: 'StorageUnitId',
            FieldValues: [this.searchData.StorageUnitId],
            Operator: 'Equals'
          });
        }
        if (
          this.searchData.StorageCellId &&
          this.searchData.StorageCellId != ''
        ) {
          filters.push({
            FieldName: 'StorageCellId',
            FieldValues: [this.searchData.StorageCellId],
            Operator: 'Equals'
          });
        }
        if (
          this.searchData.ToolingId &&
          this.searchData.ToolingId != ''
        ) {
          filters.push({
            FieldName: 'ToolingId',
            FieldValues: [this.searchData.ToolingId],
            Operator: 'Equals'
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post('/api/ToolingMgmt/GetToolingCurrentStock', JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
            this.loading = false;
          });
      }
    },
  },
}
</script>

<style scoped>
</style>
