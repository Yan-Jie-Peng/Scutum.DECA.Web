<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading0">
      <SearchToolbar :title="$t('UI.工单管理')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="1" class="checkItem-status checkItem-status-orange">{{ $t('UI.等待中') }}</el-checkbox>
              <el-checkbox label="2" class="checkItem-status checkItem-status-purple">{{ $t('UI.已下达') }}</el-checkbox>
              <el-checkbox label="3" class="checkItem-status checkItem-status-cyan">{{ $t('UI.备料') }}</el-checkbox>
              <el-checkbox label="5" class="checkItem-status checkItem-status-green">{{ $t('UI.进行中') }}</el-checkbox>
              <el-checkbox label="6" class="checkItem-status checkItem-status-blue">{{ $t('UI.已完工') }}</el-checkbox>
              <el-checkbox label="7" class="checkItem-status checkItem-status-teal">{{ $t('UI.入库') }}</el-checkbox>
              <el-checkbox label="8" class="checkItem-status checkItem-status-gray">{{ $t('UI.已关闭') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.ProductId" :filters="filters"></inventory-select>
          </div>
          <div class="t-search-out1" style="width:140px">
            <el-select v-model="searchData.MfgOrderTypeId" filterable clearable :placeholder="$t('UI.订单类型')">
              <el-option v-for="item in MfgOrderTypeList" :key="item.MfgOrderTypeId" :value="item.MfgOrderTypeId" :label="item.MfgOrderTypeName" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-input :placeholder="$t('UI.订单号')" v-model="searchData.MfgOrderNo" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')" />
          </div>
        </template>
      </SearchToolbar>

      <el-tabs v-model="activeAreaId" @tab-change="onAreaTabChange" v-if="AreaList.length > 0">
        <el-tab-pane v-for="area in AreaList" :key="area.AreaId" :label="area.AreaName" :name="String(area.AreaId)" />
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table :height="tableHeight" :data="orderList" border row-key="MfgOrderId" :expand-row-keys="expandRowKeys" ref="orderTable" header-cell-class-name="table-header" v-loading="loading" @expand-change="onExpandChange">
          <el-table-column type="expand">
            <template #default="{ row }">
              <div class="expand-panel" v-if="expandState.mfgOrderId === row.MfgOrderId">
                <WorkOrderEmbed ref="workOrderEmbed" :mfg-order-id="row.MfgOrderId" :mfg-order-no="row.MfgOrderNo" :table-max-height="400" />
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo" width="165" />
          <el-table-column :label="$t('UI.订单状态')" prop="MfgOrderStatus" width="80">
            <template #default="{row}">
              <div v-show="row.MfgOrderStatus=='1'" class="tag-status tag-status-orange">{{ $t('UI.等待中') }}</div>
              <div v-show="row.MfgOrderStatus=='2'" class="tag-status tag-status-purple">{{ $t('UI.已下达') }}</div>
              <div v-show="row.MfgOrderStatus=='3'" class="tag-status tag-status-cyan">{{ $t('UI.备料') }}</div>
              <div v-show="row.MfgOrderStatus=='5'" class="tag-status tag-status-green">{{ $t('UI.进行中') }}</div>
              <div v-show="row.MfgOrderStatus=='6'" class="tag-status tag-status-blue">{{ $t('UI.已完工') }}</div>
              <div v-show="row.MfgOrderStatus=='7'" class="tag-status tag-status-teal">{{ $t('UI.入库') }}</div>
              <div v-show="row.MfgOrderStatus=='8'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.订单类型')" prop="MfgOrderTypeId" width="135">
            <template #default="{row}">{{ getMfgOrderTypeName(row) }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.订单日期')" prop="MfgOrderDate" :formatter="DateTimeFormat" width="100" />
          <el-table-column :label="$t('UI.产品编码')" prop="ProductCode" min-width="150px" />
          <el-table-column :label="$t('UI.产品名称')" prop="ProductName" min-width="300px" />
          <el-table-column :label="$t('UI.规格型号')" prop="ProductModelNo" />
          <el-table-column :label="$t('UI.数量')" prop="Qty" width="80" />
          <el-table-column :label="$t('UI.单位')" prop="ProductUnitName" width="80" />
          <el-table-column :label="$t('UI.工艺路线')" prop="RoutingVersion"  />
          <el-table-column :label="$t('UI.完工数量')" prop="CpltQty" width="90">
            <template #default="{row}">
              <span v-if="isProdCpltQtyClickable(row.CpltQty)" class="prod-cplt-qty-link" @click="openProdCpltList(row)">{{ row.CpltQty }}</span>
              <span v-else>{{ row.CpltQty }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.计划开始时间')" prop="PlanStartAt" :formatter="DateTimeFormat" width="120" />
          <el-table-column :label="$t('UI.计划结束时间')" prop="PlanEndAt" :formatter="DateTimeFormat" width="120" />
          <el-table-column prop="CreatedByName" :label="$t('UI.制单人')" width="100" show-overflow-tooltip />
          <el-table-column prop="CreatedAt" :label="$t('UI.制单时间')" width="160">
            <template #default="{row}">{{ formatDateTime(row.CreatedAt) }}</template>
          </el-table-column>
          <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" show-overflow-tooltip />
          <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" width="160">
            <template #default="{row}">{{ formatDateTime(row.ReviewedAt) }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
            <template #default="{row, $index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" v-show="reworkVisiable(row)" @click="openReworkDialog(row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.返工') }}</el-button>
                  <el-button text class="main-operation-button" v-show="reportVisiable(row)" @click="openCompleteDialog(row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.完工报产') }}</el-button>
                  <el-button text class="main-operation-button" v-show="cpltMfgOrderVisiable(row)" @click="cpltMfgOrder($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.完工') }}</el-button>
                  <el-button text class="main-operation-button" v-show="closeMfgOrderVisiable(row)" @click="closeMfgOrder($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.关闭') }}</el-button>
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
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount" />
      </div>
    </div>

    <!-- 返工：复用工单编辑表单 -->
    <WorkOrderScutum ref="reworkWorkOrder" form-only @rework-saved="onReworkSaved" />

    <!-- 创建/查看报工 -->
    <el-dialog class="dialog-small" draggable :append-to-body="true" :title="completeReadonly ? $t('UI.查看') : $t('UI.完工报产')" v-model="completeVisible" :close-on-click-modal="false">
      <el-form ref="completeForm" :model="completeFormData" label-width="100px" :rules="completeReadonly ? {} : completeRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.订单号')">
              <el-input :model-value="currentOrder.MfgOrderNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.产品名称')">
              <el-input :model-value="currentOrder.ProductName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.完工日期')" prop="ProdCpltOrderDate">
              <el-date-picker v-model="completeFormData.ProdCpltOrderDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" style="width:100%" :disabled="completeReadonly" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储区')" prop="StorageZoneId">
              <el-select v-if="!completeReadonly" v-model="completeFormData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
                <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :value="item.StorageZoneId" :label="item.StorageZoneName" />
              </el-select>
              <el-input v-else :model-value="completeFormData.StorageZoneName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.数量')" prop="Qty">
              <el-input-number :min="0" :controls="false" v-model="completeFormData.Qty" :placeholder="$t('UI.输入数字')" :disabled="completeReadonly" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="completeFormData.Memo" :placeholder="$t('UI.输入备注')" :disabled="completeReadonly" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button v-if="!completeReadonly" type="info" @click="saveComplete" :loading="complete_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="completeVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 完工记录列表 -->
    <el-dialog class="dialog-large" draggable :append-to-body="true" :title="prodCpltListTitle" v-model="prodCpltListVisible" :close-on-click-modal="false">
      <el-table :data="prodCpltListData" border header-cell-class-name="table-header" v-loading="prodCpltListLoading" max-height="400">
        <el-table-column :label="$t('UI.序号')" width="55">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="ProdCpltOrderDate" :label="$t('UI.完工日期')" :formatter="DateTimeFormat" width="110" />
        <el-table-column prop="Qty" :label="$t('UI.数量')" width="80" />
        <el-table-column prop="StorageZoneName" :label="$t('UI.存储区')" min-width="120" show-overflow-tooltip />
        <!-- <el-table-column prop="ProdCpltOrderStatus" :label="$t('UI.状态')" width="80">
          <template #default="{row}">
            <div v-show="row.ProdCpltOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.未审核') }}</div>
            <div v-show="row.ProdCpltOrderStatus=='200'" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
          </template>
        </el-table-column> -->
        <el-table-column prop="CreatedByName" :label="$t('UI.创建人')" width="100" show-overflow-tooltip />
        <el-table-column prop="CreatedAt" :label="$t('UI.创建时间')" width="160">
          <template #default="{row}">{{ formatDateTime(row.CreatedAt) }}</template>
        </el-table-column>
        <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" show-overflow-tooltip />
        <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" width="160">
          <template #default="{row}">{{ formatDateTime(row.ReviewedAt) }}</template>
        </el-table-column>
        <el-table-column prop="Memo" :label="$t('UI.备注')" show-overflow-tooltip />
        <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
          <template #default="{row, $index}">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" @click="showProdCpltOrder($index, row)"  >{{ $t('UI.查看') }}</el-button>
                <el-button text class="main-operation-button" v-show="deleteProdCpltVisiable(row)" @click="deleteProdCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                <el-button text class="main-operation-button" v-show="checkProdCpltVisiable(row)" @click="checkProdCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                <el-button text class="main-operation-button" v-show="uncheckProdCpltVisiable(row)" @click="uncheckProdCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
              </template>
              <div class="table-set-btn">
                <el-button icon="el-icon-setting" type="text" style="font-size:16px;"></el-button>
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="prodCpltListVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import WorkOrderEmbed from './WorkOrder/WorkOrderEmbed.vue';
import WorkOrderScutum from './WorkOrder/WorkOrderScutum.vue';
import moment from 'moment';

const today = moment().format('YYYY-MM-DD');

export default {
  name: 'WorkOrderMgmt',
  components: { WorkOrderEmbed, WorkOrderScutum },
  data() {
    return {
      suffix: 'WOM.WorkOrderMgmt.',
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      activeAreaId: '',
      AreaList: [],
      loading0:true,
      MfgOrderTypeList: [],
      StorageZoneList: [],
      CheckList: ['1','2','5'],
      loading: false,
      orderList: [],
      TotalCount: 0,
      searchData: {
        QuickKeyword: '',
        PageIndex: 1,
        PageSize: 20,
        ProductId: '',
        MfgOrderTypeId: '',
        MfgOrderNo: '',
        DataRangeList: null,
      },
      expandRowKeys: [],
      expandState: {
        mfgOrderId: null,
      },
      currentOrder: {},
      maxReviewedQty: 0,
      completeVisible: false,
      completeReadonly: false,
      complete_loading: false,
      completeFormData: {
        ProdCpltOrderDate: today,
        StorageZoneId: '',
        StorageZoneName: '',
        Qty: undefined,
        Memo: '',
      },
      completeRules: {
        ProdCpltOrderDate: [{ required: true, message: this.$t('UI.请选择订单日期'), trigger: 'change' }],
        StorageZoneId: [{ required: true, message: this.$t('UI.请选择'), trigger: 'change' }],
        Qty: [{ required: true, message: this.$t('UI.请填写数量'), trigger: 'change' }],
      },
      prodCpltListVisible: false,
      prodCpltListLoading: false,
      prodCpltListTitle: '',
      prodCpltListData: [],
      prodCpltListOrder: null,
    };
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0;
      return this.$store.state.maxTableHeight - offset;
    },
  },
  mounted() {
    this.getMfgOrderTypeList();
    this.getAreaList();
  },
  methods: {
    formatDateTime(val) {
      if (!val) return '';
      return this.$moment(val).format('YYYY-MM-DD HH:mm:ss');
    },
    isProdCpltQtyClickable(qty) {
      return qty !== null && qty !== undefined && qty !== '' && Number(qty) > 0;
    },
    getMfgOrderTypeName(row) {
      const item = this.MfgOrderTypeList.find(a => a.MfgOrderTypeId == row.MfgOrderTypeId);
      return item ? item.MfgOrderTypeName : '';
    },
    getMfgOrderTypeList() {
      this.$http.post('/api/OrderMgmt/GetMfgOrderTypeList', '{}').then(res => {
        if (res.status == 200) {
          this.MfgOrderTypeList = res.data.Collection || [];
        }
      });
    },
    getStorageZoneList(areaId) {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'AreaId', FieldValues: [areaId], Operator: 'Equals' },
        ],
      };
      this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const result = res.data;
          this.StorageZoneList = result.Collection || result || [];
        }
      });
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
        this.loading0 = false;
        if (res.status == 200) {
          this.AreaList = res.data.Collection || [];
          if (this.AreaList.length > 0) {
            this.activeAreaId = String(this.AreaList[0].AreaId);
            this.getOrderList();
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaTabChange() {
      this.collapseExpand();
      this.searchData.PageIndex = 1;
      this.getOrderList();
    },
    collapseExpand() {
      this.expandState.mfgOrderId = null;
      this.expandRowKeys = [];
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.collapseExpand();
      this.getOrderList();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = '';
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData = {
        QuickKeyword: '',
        PageIndex: 1,
        PageSize: 20,
        ProductId: '',
        MfgOrderTypeId: '',
        MfgOrderNo: '',
        DataRangeList: null,
      };
      this.CheckList = ['2'];
      this.refreshSearch();
    },
    getOrderList() {
      if (!this.activeAreaId) return;
      const sortFilter = {
        sortConditions: [{ FieldName: 'MfgOrderDate', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
      };
      const filters = [
        { FieldName: 'SiteId', FieldValues: [this.$store.state.defaultSiteId], Operator: 'Equals' },
        { FieldName: 'AreaId', FieldValues: [this.activeAreaId], Operator: 'Equals' },
      ];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '') {
        filters.push({ FieldName: 'MfgOrderNo', FieldValues: [this.searchData.QuickKeyword], Operator: 'Contains' });
      } else {
        if (this.searchData.ProductId) {
          filters.push({ FieldName: 'ProductId', FieldValues: [this.searchData.ProductId], Operator: 'Equals' });
        }
        if (this.searchData.MfgOrderTypeId) {
          filters.push({ FieldName: 'MfgOrderTypeId', FieldValues: [this.searchData.MfgOrderTypeId], Operator: 'Equals' });
        }
        if (this.searchData.MfgOrderNo) {
          filters.push({ FieldName: 'MfgOrderNo', FieldValues: [this.searchData.MfgOrderNo], Operator: 'Contains' });
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format('YYYY-MM-DD')], Operator: 'IsGreaterThanOrEqaulTo' });
          filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format('YYYY-MM-DD')], Operator: 'IsLessThan' });
        }
        if (this.CheckList.length > 0) {
          filters.push({ FieldName: 'MfgOrderStatus', FieldValues: this.CheckList, Operator: 'Or' });
        }
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http.post('/api/OrderMgmt/GetMfgOrderList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false;
        if (res.status == 200) {
          const result = res.data;
          this.TotalCount = result.TotalCount;
          this.orderList = result.Collection || [];
          this.enrichProdCpltQtyForOrders();
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loading = false;
      });
    },
    enrichProdCpltQtyForOrders() {
      this.orderList.forEach(order => {
        order.ProdCpltQty = order.ProdCpltQty ?? '';
      });
      // const tasks = this.orderList.map(order => {
      //   return this.fetchProdCpltQtySum(order.MfgOrderId).then(sum => {
      //     order.ProdCpltQty = sum;
      //   });
      // });
      // Promise.all(tasks);
    },
    // fetchProdCpltQtySum(mfgOrderId) {
    //   const sortFilter = {
    //     sortConditions: [{ FieldName: 'ProdCpltOrderDate', Operator: 'DESC' }],
    //     pageCondition: { PageIndex: 1, PageSize: 500 },
    //     filterConditions: [
    //       { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' },
    //     ],
    //   };
    //   return this.$http.post('/api/OrderMgmt/GetProdCpltOrderList', JSON.stringify(sortFilter)).then(res => {
    //     if (res.status == 200) {
    //       const list = res.data.Collection || [];
    //       return list.reduce((sum, item) => sum + (Number(item.Qty) || 0), 0);
    //     }
    //     return 0;
    //   }).catch(() => 0);
    // },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getOrderList();
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getOrderList();
    },
    onExpandChange(row, expandedRows) {
      if (!expandedRows.length) {
        this.expandState.mfgOrderId = null;
        this.expandRowKeys = [];
        return;
      }
      this.expandRowKeys = [row.MfgOrderId];
      this.expandState.mfgOrderId = row.MfgOrderId;
    },
    fetchReviewedCpltQty(mfgOrderId) {
      const sortFilter = {
        sortConditions: [{ FieldName: 'WorkOrderDate', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 500 },
        filterConditions: [
          { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' },
        ],
      };
      return this.$http.post('/api/OrderMgmt/GetWorkOrderList', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const result = res.data;
          const list = result.Collection || [];
          return list.reduce((sum, item) => sum + (Number(item.ReviewedCpltQty) || 0), 0);
        }
        this.$message.error(this.resMessage(res));
        return 0;
      }).catch(() => 0);
    },
    validateQtyLimit(qty) {
      if (this.maxReviewedQty <= 0) {
        this.$message.warning(this.$t('UI.该订单暂无已确认完工数量'));
        return false;
      }
      if (qty > this.maxReviewedQty) {
        this.$message.warning(this.$t('UI.数量不能超过已确认完工数量'));
        return false;
      }
      return true;
    },
    openReworkDialog(row) {
      this.currentOrder = row;
      this.fetchReviewedCpltQty(row.MfgOrderId).then(qty => {
        this.maxReviewedQty = qty;
        if (qty <= 0) {
          this.$message.warning(this.$t('UI.该订单暂无已确认完工数量'));
          return;
        }
        this.$refs.reworkWorkOrder.openRework(row, qty);
      });
    },
    onReworkSaved(mfgOrderId) {
      this.getOrderList();
      if (this.expandState.mfgOrderId != null && String(this.expandState.mfgOrderId) === String(mfgOrderId)) {
        this.$refs.workOrderEmbed?.refresh();
      }
    },
    reworkVisiable(row) {
      return row.MfgOrderStatus == '5';
    },
    reportVisiable(row) {
      return row.MfgOrderStatus == '5';
    },
    cpltMfgOrderVisiable(row) {
      return row.MfgOrderStatus == '5';
    },
    closeMfgOrderVisiable(row) {
      return ['2', '3', '5', '6', '7'].includes(String(row.MfgOrderStatus));
    },
    cpltMfgOrder(index, row) {
      this.$confirmCompleteMsg(() => {
        this.$http.get('/api/OrderMgmt/CpltMfgOrder', {
          id: row.MfgOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.完成成功'));
            this.getOrderList();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    closeMfgOrder(index, row) {
      this.$confirmCloseMsg(() => {
        this.$http.get('/api/OrderMgmt/CloseMfgOrder', {
          id: row.MfgOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.关闭成功'));
            this.getOrderList();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    openCompleteDialog(row) {
      this.completeReadonly = false;
      this.currentOrder = row;
      this.complete_loading = false;
      this.completeVisible = true;
      this.getStorageZoneList(row.AreaId || this.activeAreaId);
      this.completeFormData = {
        ProdCpltOrderDate: today,
        StorageZoneId: '',
        StorageZoneName: '',
        Qty: undefined,
        Memo: '',
      };
      this.$nextTick(() => {
        this.$refs.completeForm && this.$refs.completeForm.resetFields();
        this.completeFormData.ProdCpltOrderDate = today;
      });
      this.fetchReviewedCpltQty(row.MfgOrderId).then(qty => {
        this.maxReviewedQty = qty;
      });
    },
    saveComplete() {
      this.$refs.completeForm.validate(valid => {
        if (!valid || this.complete_loading) return;
        if (!this.validateQtyLimit(this.completeFormData.Qty)) return;
        this.complete_loading = true;
        const payload = {
          MfgOrderId: this.currentOrder.MfgOrderId,
          ProductId: this.currentOrder.ProductId,
          AreaId: this.currentOrder.AreaId || Number(this.activeAreaId),
          StorageZoneId: this.completeFormData.StorageZoneId,
          ProdCpltOrderDate: this.completeFormData.ProdCpltOrderDate,
          Qty: this.completeFormData.Qty,
          Memo: this.completeFormData.Memo,
          CreatedBy: this.$store.state.UserId,
          CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        };
        this.$http.post('/api/OrderMgmt/CreateProdCpltOrder', JSON.stringify(payload)).then(res => {
          this.complete_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'));
            this.completeVisible = false;
            this.getOrderList();
          } else {
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.complete_loading = false;
        });
      });
    },
    openProdCpltList(row) {
      this.prodCpltListOrder = row;
      this.prodCpltListTitle = row.MfgOrderNo + ' - ' + this.$t('UI.完工记录');
      this.prodCpltListVisible = true;
      this.getProdCpltListData();
    },
    getProdCpltListData() {
      if (!this.prodCpltListOrder) return;
      const sortFilter = {
        sortConditions: [{ FieldName: 'ProdCpltOrderDate', Operator: 'DESC' }],
        filterConditions: [
          { FieldName: 'MfgOrderId', FieldValues: [this.prodCpltListOrder.MfgOrderId], Operator: 'Equals' },
        ],
      };
      this.prodCpltListLoading = true;
      this.$http.post('/api/OrderMgmt/GetProdCpltOrderList', JSON.stringify(sortFilter)).then(res => {
        this.prodCpltListLoading = false;
        if (res.status == 200) {
          const result = res.data;
          this.prodCpltListData = result.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.prodCpltListLoading = false;
      });
    },
    checkProdCpltVisiable(row) {
      return !row.ReviewedBy;
    },
    uncheckProdCpltVisiable(row) {
      return row.ReviewedBy;
    },
    deleteProdCpltVisiable(row) {
      return !row.ReviewedBy;
    },
    showProdCpltOrder(index, row) {
      this.$http.get('/api/OrderMgmt/GetProdCpltOrderById', { id: row.ProdCpltOrderId }).then(res => {
        if (res.status == 200) {
          const data = res.data;
          this.completeReadonly = true;
          this.complete_loading = false;
          this.currentOrder = {
            MfgOrderNo: data.MfgOrderNo || '',
            ProductName: data.ProductName || '',
          };
          this.completeFormData = {
            ProdCpltOrderDate: data.ProdCpltOrderDate ? this.$moment(data.ProdCpltOrderDate).format('YYYY-MM-DD') : '',
            StorageZoneId: data.StorageZoneId,
            StorageZoneName: data.StorageZoneName || '',
            Qty: data.Qty,
            Memo: data.Memo || '',
          };
          this.completeVisible = true;
          this.$nextTick(() => {
            this.$refs.completeForm && this.$refs.completeForm.clearValidate();
          });
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    deleteProdCpltOrder(index, row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/OrderMgmt/DeleteProdCpltOrderById', { id: row.ProdCpltOrderId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'));
            this.getProdCpltListData();
            this.getOrderList();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    checkProdCpltOrder(index, row) {
      this.$confirmCheckMsg(() => {
        this.$http.get('/api/OrderMgmt/CheckProdCpltOrder', {
          id: row.ProdCpltOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.审核成功'));
            this.getProdCpltListData();
            this.getOrderList();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    uncheckProdCpltOrder(index, row) {
      this.$confirmUnCheckMsg(() => {
        this.$http.get('/api/OrderMgmt/UnCheckProdCpltOrder', {
          id: row.ProdCpltOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.撤销审核成功'));
            this.getProdCpltListData();
            this.getOrderList();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
  },
};
</script>

<style scoped>
.expand-panel {
  padding: 0 16px 16px;
  max-height: 520px;
  overflow: hidden;
}
.prod-cplt-qty-link {
  color: var(--color-theme2, #445ff7);
  cursor: pointer;
  text-decoration: underline;
}
</style>
