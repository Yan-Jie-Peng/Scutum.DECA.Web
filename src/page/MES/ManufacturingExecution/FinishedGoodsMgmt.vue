<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.成品管理')"
        :show-query="false"
        @refresh="refreshSearch"
      >
        <template #actions>
          <div class="toolbar-filters">
            <div class="t-search-out1" style="width:200px">
              <inventory-select
                v-model="searchData.ProductId"
                :filters="filters"
                @change="onFilterChange"
              />
            </div>
            <div class="t-search-out1">
              <el-date-picker
                style="width:300px"
                v-model="searchData.DataRangeList"
                type="daterange"
                value-format="YYYY-MM-DD"
                format="YYYY-MM-DD"
                :range-separator="$t('UI.至')"
                :start-placeholder="$t('UI.开始时间')"
                :end-placeholder="$t('UI.结束时间')"
                :clearable="false"
                @change="onFilterChange"
              />
            </div>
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

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table
          :height="tableHeight"
          :data="tableData"
          border
          row-key="ProdCpltOrderId"
          header-cell-class-name="table-header"
          v-loading="loading"
        >
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{ $index }">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')" width="160" show-overflow-tooltip />
          <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" min-width="140" />
          <el-table-column prop="ProductName" :label="$t('UI.产品名称')" min-width="160" />
          <el-table-column prop="AreaName" :label="$t('UI.区域')" width="100" show-overflow-tooltip />
          <el-table-column prop="StorageZoneName" :label="$t('UI.存储区')" width="120" show-overflow-tooltip />
          <el-table-column prop="ProdCpltOrderDate" :label="$t('UI.完工日期')" width="110" :formatter="DateTimeFormat" />
          <el-table-column prop="Qty" :label="$t('UI.数量')" width="80" />
          <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" width="150">
            <template #default="{ row }">{{ formatDateTime(row.ReviewedAt) }}</template>
          </el-table-column>
          <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" show-overflow-tooltip />
          <el-table-column prop="Memo" :label="$t('UI.备注')" min-width="120" show-overflow-tooltip />
          <el-table-column :label="$t('UI.操作')" fixed="right" width="180" align="center">
            <template #default="{ row }">
              <div class="table-set-btn">
                <el-button text class="table-btn" @click="openMaterialDialog(row)">{{ $t('UI.物料明细') }}</el-button>
                <el-button text class="table-btn" @click="openWorkOrderDialog(row)">{{ $t('UI.关联工单') }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 物料明细 -->
    <el-dialog
      class="dialog-medium"
      draggable
      :append-to-body="true"
      :title="materialDialogTitle"
      v-model="materialVisible"
      :close-on-click-modal="false"
    >
      <el-table
        :data="materialList"
        border
        header-cell-class-name="table-header"
        v-loading="materialLoading"
        :max-height="$store.state.maxTableHeight - 100"
      >
        <el-table-column :label="$t('UI.序号')" width="55">
          <template #default="{ $index }">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="FlowTypeName" :label="$t('UI.类型')" width="80" show-overflow-tooltip />
        <el-table-column prop="InventoryCode" :label="$t('UI.产品编码')" min-width="120"  />
        <el-table-column prop="InventoryName" :label="$t('UI.产品名称')" min-width="140"  />
        <el-table-column prop="BatchNo" :label="$t('UI.批次')" width="120" show-overflow-tooltip />
        <el-table-column prop="Qty" :label="$t('UI.数量')" width="80" />
        <el-table-column prop="OpDateTime" :label="$t('UI.操作时间')" width="150">
          <template #default="{ row }">{{ formatDateTime(row.OpDateTime) }}</template>
        </el-table-column>
        <el-table-column prop="OpUserName" :label="$t('UI.操作人')" width="100" show-overflow-tooltip />
        <el-table-column prop="Memo" :label="$t('UI.备注')" min-width="120" show-overflow-tooltip />
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="materialVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 关联工单 -->
    <el-dialog
      class="dialog-medium"
      draggable
      :append-to-body="true"
      :title="workOrderDialogTitle"
      v-model="workOrderVisible"
      :close-on-click-modal="false"
    >
      <el-table
        :data="workOrderList"
        border
        header-cell-class-name="table-header"
        v-loading="workOrderLoading"
        :max-height="$store.state.maxTableHeight - 100"
        row-key="WorkOrderId"
      >
        <el-table-column :label="$t('UI.序号')" width="55">
          <template #default="{ $index }">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="WorkOrderNo" :label="$t('UI.工单号')" width="140" show-overflow-tooltip />
        <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')" width="120" show-overflow-tooltip />
        <el-table-column prop="OperationName" :label="$t('UI.工序')" width="100" show-overflow-tooltip />
        <el-table-column prop="WorkOrderStatus" :label="$t('UI.工单状态')" width="90">
          <template #default="{ row }">
            <div v-show="row.WorkOrderStatus == '100'" class="tag-status tag-status-orange">{{ $t('UI.等待中') }}</div>
            <div v-show="row.WorkOrderStatus == '200'" class="tag-status tag-status-purple">{{ $t('UI.待生产') }}</div>
            <div v-show="row.WorkOrderStatus == '210'" class="tag-status tag-status-green">{{ $t('UI.进行中') }}</div>
            <div v-show="row.WorkOrderStatus == '220'" class="tag-status tag-status-yellow">{{ $t('UI.已挂起') }}</div>
            <div v-show="row.WorkOrderStatus == '300'" class="tag-status tag-status-blue">{{ $t('UI.已完成') }}</div>
            <div v-show="row.WorkOrderStatus == '400'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="PlanQty" :label="$t('UI.计划数量')"  />
        <el-table-column prop="ReportedQty" :label="$t('UI.报工数量')" />
        <el-table-column prop="BadQty" :label="$t('UI.不良数量')" />
        <el-table-column prop="PlanStartAt" :label="$t('UI.计划开始时间')" width="150">
          <template #default="{ row }">{{ formatDateTime(row.PlanStartAt) }}</template>
        </el-table-column>
        <el-table-column prop="PlanEndAt" :label="$t('UI.计划结束时间')" width="150">
          <template #default="{ row }">{{ formatDateTime(row.PlanEndAt) }}</template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="workOrderVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import moment from 'moment';

const today = moment().format('YYYY-MM-DD');
const defaultBeginDate = moment().subtract(1, 'month').format('YYYY-MM-DD');
const defaultDateRange = [defaultBeginDate, today];

export default {
  name: 'FinishedGoodsMgmt',
  data() {
    return {
      activeAreaId: '',
      AreaList: [],
      tableData: [],
      loading: false,
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      searchData: {
        DataRangeList: [...defaultDateRange],
        ProductId: '',
      },
      materialVisible: false,
      materialLoading: false,
      materialDialogTitle: '',
      materialList: [],
      workOrderVisible: false,
      workOrderLoading: false,
      workOrderDialogTitle: '',
      workOrderList: [],
    };
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0;
      return this.$store.state.maxTableHeight - offset;
    },
  },
  mounted() {
    this.getAreaList();
  },
  methods: {
    formatDateTime(val) {
      if (!val) return '';
      return this.$moment(val).format('YYYY-MM-DD HH:mm:ss');
    },
    getAreaList() {
      const sortFilter = {
        filterConditions: [{
          FieldName: 'SiteId',
          FieldValues: [this.$store.state.defaultSiteId],
          Operator: 'Equals',
        }],
      };
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.AreaList = JSON.parse(res.data).Collection || [];
          if (this.AreaList.length > 0) {
            this.activeAreaId = String(this.AreaList[0].AreaId);
            this.getFinishedGoodsList();
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaTabChange() {
      this.getFinishedGoodsList();
    },
    onFilterChange() {
      this.getFinishedGoodsList();
    },
    refreshSearch() {
      this.getFinishedGoodsList();
    },
    getFinishedGoodsList() {
      if (!this.activeAreaId) return;
      const [beginDate, endDate] = this.searchData.DataRangeList || [];
      this.loading = true;
      this.$http.get('/api/FinishedGoodsMgmt/GetFinishedGoodsOutputList', {
        areaId: this.activeAreaId,
        beginDateTime: beginDate || '',
        endDateTime: endDate || '',
        productId: this.searchData.ProductId || '',
      }).then(res => {
        this.loading = false;
        if (res.status == 200) {
          const result = JSON.parse(res.data);
          this.tableData = Array.isArray(result) ? result : (result.Collection || []);
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loading = false;
      });
    },
    openMaterialDialog(row) {
      this.materialDialogTitle = `${row.MfgOrderNo} - ${this.$t('UI.物料明细')}`;
      this.materialVisible = true;
      this.getMaterialList(row.MfgOrderId);
    },
    openWorkOrderDialog(row) {
      this.workOrderDialogTitle = `${row.MfgOrderNo} - ${this.$t('UI.关联工单')}`;
      this.workOrderVisible = true;
      this.getWorkOrderList(row.MfgOrderId);
    },
    getMaterialList(mfgOrderId) {
      if (!mfgOrderId) return;
      this.materialLoading = true;
      this.$http.get('/api/FinishedGoodsMgmt/GetMfgOrderMaterialUsage', {
        mfgOrderId,
      }).then(res => {
        this.materialLoading = false;
        if (res.status == 200) {
          const result = JSON.parse(res.data);
          this.materialList = result.FlowItems || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.materialLoading = false;
      });
    },
    getWorkOrderList(mfgOrderId) {
      if (!mfgOrderId) return;
      this.workOrderLoading = true;
      this.$http.get('/api/FinishedGoodsMgmt/GetWorkOrderListByMfgOrderId', {
        mfgOrderId,
      }).then(res => {
        this.workOrderLoading = false;
        if (res.status == 200) {
          const result = JSON.parse(res.data);
          this.workOrderList = Array.isArray(result) ? result : (result.Collection || []);
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.workOrderLoading = false;
      });
    },
  },
};
</script>

<style scoped>
.toolbar-filters {
  display: flex;
  align-items: center;
}
</style>
