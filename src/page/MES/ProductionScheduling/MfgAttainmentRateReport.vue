<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.生产达成率')" :show-quick="false" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch">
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
            <inventory-select v-model="searchData.ProductId"></inventory-select>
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
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.制造订单')">
            <template #default="{ row }">{{ pickRow(row, 'MfgOrderNo', 'mfgOrderNo') }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.区域')">
            <template #default="{ row }">{{ pickRow(row, 'AreaName', 'areaName') }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.产品编码')">
            <template #default="{ row }">{{ pickRow(row, 'ProductCode', 'productCode') }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.产品名称')">
            <template #default="{ row }">{{ pickRow(row, 'ProductName', 'productName') }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.计划数量')" align="right">
            <template #default="{ row }">{{ pickRow(row, 'PlanQty', 'planQty') }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.实际产量')" align="right">
            <template #default="{ row }">{{ pickRow(row, 'ActualQty', 'actualQty') }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.达成率')" align="right" width="100">
            <template #default="{ row }">{{ formatRate(pickRow(row, 'AttainmentRate', 'attainmentRate')) }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.开始日期')" width="170">
            <template #default="{ row }">{{ formatDateTime(pickRow(row, 'PlanStartTime', 'planStartTime')) }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.结束日期')" width="170">
            <template #default="{ row }">{{ formatDateTime(pickRow(row, 'PlanEndTime', 'planEndTime')) }}</template>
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
  </div>
</template>

<script>
export default {
  name: 'MfgAttainmentRateReport',
  data() {
    return {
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
  mounted() {
    this.initDefaultDateRange();
    this.getAreaList();
  },
  methods: {
    pickRow(row, pascalKey, camelKey) {
      if (!row) return '';
      if (row[pascalKey] !== undefined && row[pascalKey] !== null) {
        return row[pascalKey];
      }
      return row[camelKey];
    },
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId;
    },
    formatDateTime(val) {
      if (!val) return '';
      return this.$moment(val).format('YYYY-MM-DD HH:mm:ss');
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
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({})).then(res => {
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
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.MfgOrderNo = '';
      this.searchData.ProductId = '';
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
