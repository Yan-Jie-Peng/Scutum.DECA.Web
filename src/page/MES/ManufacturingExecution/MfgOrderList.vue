<template>
  <div>
    <div class="table-main" :style="{height: tableHeight +'px'}">
      <el-table :height="tableHeight" row-key="MfgOrderId" :data="dataList" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" :row-class-name="routingEmptyRowClass" v-loading="loading" :expand-row-keys="expandRowKeys" @expand-change="onExpandChange">
        <el-table-column v-if="showProdCpltExpand" type="expand" width="40" fixed="left">
          <template #default="{ row }">
            <div class="expand-panel" v-loading="getExpandLoading(row.MfgOrderId)">
              <el-table
                :data="getExpandList(row.MfgOrderId)"
                border
                size="small"
                max-height="280"
                header-cell-class-name="table-header"
                row-key="ProdCpltOrderId"
              >

                <el-table-column prop="OrderDate" :label="$t('UI.完工日期')" :formatter="DateTimeFormat" width="110" />
                <el-table-column :label="$t('UI.状态')" width="80">
                  <template #default="{ row: item }">
                    <div v-if="item.ReviewedBy" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
                    <div v-else class="tag-status tag-status-orange">{{ $t('UI.未审核') }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="Qty" :label="$t('UI.数量')" width="80" />
                <el-table-column prop="BatchNo" :label="$t('UI.批次')" width="120" show-overflow-tooltip />
                <el-table-column prop="StorageZoneName" :label="$t('UI.仓库')" width="140" show-overflow-tooltip />
                <el-table-column prop="StorageCellName" :label="$t('UI.货位')" width="120" show-overflow-tooltip />
                <el-table-column prop="CreatedByName" :label="$t('UI.创建人')" width="100" show-overflow-tooltip />
                <el-table-column prop="CreatedAt" :label="$t('UI.创建时间')" :formatter="DateTimeFormatHM" width="150" />
                <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" show-overflow-tooltip />
                <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="150" />
                <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
                  <template #default="{ row: item }">
                    <el-tooltip placement="left" effect="light">
                      <template #content>
                        <el-button text class="main-operation-button" v-show="checkInVisiable(item)" @click="openCheckInDialog(item, row.MfgOrderId)" :disabled="DisabledBtn(suffixFinishedGoods+'Audit')">
                          {{ $t('UI.审核入库') }}
                        </el-button>
                        <el-button text class="main-operation-button" v-show="uncheckProdCpltVisiable(item)" @click="uncheckProdCpltOrder(item)" :disabled="DisabledBtn(suffixFinishedGoods+'UnAudit')">
                          {{ $t('UI.撤审') }}
                        </el-button>
                        <!-- <el-button text class="main-operation-button" v-show="deleteProdCpltVisiable(item)" @click="deleteProdCpltOrder(item)" :disabled="DisabledBtn(suffixWorkOrder+'Delete')">
                          {{ $t('UI.删除') }}
                        </el-button> -->
                      </template>
                      <div class="table-set-btn">
                        <el-button icon="el-icon-setting" type="text" style="font-size:16px;"></el-button>
                      </div>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          v-for="col in displayColumns"
          :key="col.ColumnCode"
          :prop="col.ColumnCode"
          :label="col.ColumnDisplayName"
          :min-width="widthToMinPx(col.ColumnWidth)"
          :align="alignToEl(col.AlignMode)"
          header-align="center"
          :fixed="freezeToEl(col.FreezeMode) || undefined"
        >
          <template #default="{ row }">
            <el-tag
              v-if="col.cellType === 'erpStatus'"
              v-show="getErpStatusText(row.ErpStatus)"
              type="info"
              disable-transitions
              class="erp-status-tag"
            >
              {{ getErpStatusText(row.ErpStatus) }}
            </el-tag>
            <span v-else-if="col.cellType === 'mfgOrderType'">{{ getMfgOrderType(row) }}</span>
            <template v-else-if="col.cellType === 'mfgOrderStatus'">
              <div v-show="row.MfgOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.创建') }}</div>
              <div v-show="row.MfgOrderStatus=='200'" class="tag-status tag-status-yellow">{{ $t('UI.下达') }}</div>
              <div v-show="row.MfgOrderStatus=='210'" class="tag-status tag-status-green">{{ $t('UI.进行') }}</div>
              <div v-show="row.MfgOrderStatus=='300'" class="tag-status tag-status-blue">{{ $t('UI.状态完工') }}</div>
              <div v-show="row.MfgOrderStatus=='310'" class="tag-status tag-status-teal">{{ $t('UI.入库') }}</div>
              <div v-show="row.MfgOrderStatus=='400'" class="tag-status tag-status-gray">{{ $t('UI.关闭') }}</div>
            </template>
            <template v-else-if="col.cellType === 'unscheduled'">
              <el-tooltip
                v-if="getUnscheduledCount(row) > 0"
                placement="top"
                effect="light"
              >
                <template #content>
                  <div class="unscheduled-tooltip">
                    <div class="unscheduled-tooltip-title">{{ $t('UI.未排任务') }}</div>
                    <div
                      v-for="(item, index) in getUnscheduledList(row)"
                      :key="index"
                      class="unscheduled-tooltip-line"
                    >
                      {{ item.OperationName || '-' }}：{{ item.UnscheduledQty ?? 0 }}
                    </div>
                  </div>
                </template>
                <span class="unscheduled-count-badge">{{ getUnscheduledCount(row) }}</span>
              </el-tooltip>
            </template>
            <div v-else-if="col.cellType === 'cpltProgress'" class="cplt-progress">
              <el-progress :percentage="getCpltPercent(row)" :stroke-width="10" :color="getCpltProgressColor(row)" :show-text="false" />
              <span class="cplt-progress-text">{{ displayCpltQty(row) }}</span>
            </div>
            <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center" header-align="center">
          <template #default="{row,$index}">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" @click="show($index, row)"  >{{$t('UI.查看')}}</el-button>
                <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                  {{$t('UI.编辑')}}</el-button>
                <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                  {{$t('UI.审核')}}</el-button>
                <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">
                  {{$t('UI.撤审')}}</el-button>
                <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                  {{$t('UI.删除')}}</el-button>
                <el-button text class="main-operation-button" v-show="routingIdIsNull(row)" @click="autoCloneRouting(row)" :disabled="DisabledBtn(suffix+'Edit')">
                  {{ $t('UI.工艺拷贝') }}</el-button>
                <template v-if="showWomActions">
                  <el-button text class="main-operation-button" v-show="showReworkAction && reworkVisiable(row)" @click="$emit('rework', row)" :disabled="DisabledBtn(suffix+'Add')">
                    {{ $t('UI.返工') }}</el-button>
                  <el-button text class="main-operation-button" v-show="reportVisiable(row)" @click="$emit('report', row)" :disabled="DisabledBtn(suffix+'Report')">
                    {{ $t('UI.完工报产') }}</el-button>
                  <el-button text class="main-operation-button" v-show="showCpltAction && cpltMfgOrderVisiable(row)" @click="$emit('cplt', $index, row)" :disabled="DisabledBtn(suffix+'Complete')">
                    {{ $t('UI.完工') }}</el-button>
                  <el-button text class="main-operation-button" v-show="closeMfgOrderVisiable(row)" @click="$emit('close', $index, row)" :disabled="DisabledBtn(suffix+'Close')">
                    {{ $t('UI.关闭') }}</el-button>
                </template>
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
      <el-pagination @size-change=" handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount">
      </el-pagination>
    </div>
    <el-dialog class="dialog-mini" :title="$t('UI.审核入库')" v-model="checkInVisible" :close-on-click-modal="false">
      <el-form ref="checkInForm" :model="storageFormData" label-width="100px" :rules="storageRules" v-loading="checkIn_loading">
        <el-form-item :label="$t('UI.ERP工单号')"><el-input :model-value="currentProdCpltOrder.MfgOrderNo" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.产品编码')"><el-input :model-value="currentProdCpltOrder.ProductCode" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.产品名称')"><el-input :model-value="currentProdCpltOrder.ProductName" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.数量')"><el-input :model-value="currentProdCpltOrder.Qty" disabled></el-input></el-form-item>
        <el-form-item :label="$t('UI.批次')" prop="BatchNo">
          <el-input v-model="storageFormData.BatchNo" maxlength="50" clearable :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.仓库')" prop="StorageZoneId">
          <el-select v-model="storageFormData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择仓库')" style="width:100%" @change="onStorageZoneChange">
            <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :value="item.StorageZoneId" :label="formatStorageZoneLabel(item)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="selectedStorageZoneHasUnit" :label="$t('UI.库区')">
          <el-select v-model="storageFormData.StorageUnitId" filterable clearable :disabled="!storageFormData.StorageZoneId" :placeholder="$t('UI.请选择')" style="width:100%" @change="onStorageUnitChange">
            <el-option v-for="item in StorageUnitList" :key="item.StorageUnitId" :value="item.StorageUnitId" :label="item.StorageUnitName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="selectedStorageZoneHasUnit" :label="$t('UI.货位')">
          <el-select v-model="storageFormData.StorageCellId" filterable clearable :disabled="!storageFormData.StorageUnitId" :placeholder="$t('UI.请选择')" style="width:100%">
            <el-option v-for="item in StorageCellList" :key="item.StorageCellId" :value="item.StorageCellId" :label="item.StorageCellName"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="info" class="dialog-footer-sure" :loading="checkIn_loading" @click="saveCheckIn">{{ $t('UI.确定') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="checkInVisible = false">{{ $t('UI.取消') }}</el-button>
      </template>
    </el-dialog>
    <ProdCpltOrderPrintDialog
      v-model="printVisible"
      :prod-cplt-order-id="printOrderId"
      :order-row="printOrderRow"
    />
    <el-dialog
      class="dialog-mini"
      :title="$t('UI.提示')"
      v-model="checkSuccessVisible"
      :close-on-click-modal="false"
      width="480px"
    >
      <div>{{ $t('UI.审核入库成功') }}【{{ checkSuccessErpNo || '' }}】</div>
      <template #footer>
        <el-button @click="copyCheckSuccessErpNo">{{ $t('UI.复制ERP入库单号') }}</el-button>
        <el-button type="info" class="dialog-footer-sure" @click="confirmCheckSuccessPrint">{{ $t('UI.确定') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="checkSuccessVisible = false">{{ $t('UI.取消') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { DEFAULT_COLUMNS } from '@/config/uiTable/mfgOrder'
import {
  resolveDefaultColumns,
  sortForTable,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import ProdCpltOrderPrintDialog from '@/components/common/ProdCpltOrderPrintDialog.vue'

export default {
  name: '',
  components: { ProdCpltOrderPrintDialog },
  data() {
    return {
      suffix: 'APS.MfgOrder.',
      suffixFinishedGoods: 'WOM.FinishedGoodsMgmt.',
      MORequirements: "",
      dialogMORequirementVisible: false,
      MfgOrderId: "",
      InventoryId: "",
      SearchInvList: [],
      SearchParamsList: [],
      loading: true,
      searchData: {
        PageIndex: 1,
        PageSize: 20,
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dataList: [],
      classItems: [],
      expandRowKeys: [],
      expandCache: {},
      ErpOrderStatusList: [],
      fallbackColumns: [],
      checkInVisible: false,
      checkIn_loading: false,
      storageFormData: {
        BatchNo: '',
        StorageZoneId: null,
        StorageUnitId: null,
        StorageCellId: null,
      },
      storageRules: {
        StorageZoneId: [{ required: true, message: this.$t('UI.请选择仓库'), trigger: 'change' }],
      },
      StorageZoneList: [],
      StorageUnitList: [],
      StorageCellList: [],
      currentProdCpltOrder: {},
      currentStorageMfgOrderId: null,
      printVisible: false,
      printOrderId: 0,
      printOrderRow: null,
      checkSuccessVisible: false,
      checkSuccessErpNo: '',
      checkSuccessPrintRow: null,
    }
  },
  props: {
    searchData0: { type: Object, default: () => ({}) },
    MfgOrderTypeList: { type: Array, default: () => [] },
    type: { type: Array, default: () => [] },
    AreaList: { type: Array, default: () => [] },
    DepartmentList: { type: Array, default: () => [] },
    showProdCpltExpand: { type: Boolean, default: false },
    showUnscheduledTasks: { type: Boolean, default: false },
    showWomActions: { type: Boolean, default: false },
    showReworkAction: { type: Boolean, default: true },
    showCpltAction: { type: Boolean, default: true },
    highlightEmptyRouting: { type: Boolean, default: true },
    activeAreaId: { type: [String, Number], default: '' },
    areaTabOffset: { type: Number, default: 0 },
    /** 父页字段配置后的可见列；为空时用前端默认列 */
    columns: { type: Array, default: null },
  },
  created() {
    this.fallbackColumns = sortForTable(
      resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this)).filter(c => c.IsVisible !== false)
    )
  },
  computed: {
    tableHeight() {
      return this.$store.state.maxTableHeight - this.areaTabOffset
    },
    displayColumns() {
      const list = (this.columns && this.columns.length) ? this.columns : this.fallbackColumns
      return list.filter(c => {
        if (c.ColumnCode === 'UnscheduledTasks' && !this.showUnscheduledTasks) return false
        return true
      })
    },
    selectedStorageZoneHasUnit() {
      if (!this.storageFormData.StorageZoneId) return false
      const zone = this.StorageZoneList.find(z => z.StorageZoneId === this.storageFormData.StorageZoneId)
      return !!(zone && zone.HasStorageUnit)
    },
  },
  mounted() {
    this.getErpOrderStatusList()
  },
  watch: {
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    getErpOrderStatusList() {
      this.$http.post('/api/OrderMgmt/GetErpOrderStatusList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.ErpOrderStatusList = res.data || []
        }
      })
    },
    getErpStatusText(status) {
      const o = (this.ErpOrderStatusList || []).find(a => a.EnumValue == status)
      return o ? o.DisplayName : (status ?? '')
    },
    getMfgOrderType(row) {
      let obj = this.MfgOrderTypeList.find(a => {
        return a.MfgOrderTypeId == row.MfgOrderTypeId
      })
      if (obj) {
        return obj.MfgOrderTypeName
      }
    },
    getCpltPercent(row) {
      const qty = Number(row.Qty) || 0
      const cplt = Number(row.CpltQty) || 0
      if (qty <= 0) return 0
      return Math.min(100, Math.round((cplt / qty) * 100))
    },
    getCpltProgressColor(row) {
      return this.getCpltPercent(row) >= 100 ? 'var(--color-status-red)' : 'var(--color-status-green)'
    },
    displayCpltQty(row) {
      if (row.CpltQty == null || row.CpltQty === '') return 0
      return row.CpltQty
    },
    getUnscheduledList(row) {
      const list = row.WorkOrderUnscheduledList || []
      return list.filter(a => Number(a.UnscheduledQty) > 0)
    },
    getUnscheduledCount(row) {
      return this.getUnscheduledList(row).length
    },
    reworkVisiable(row) {
      return row.MfgOrderStatus == '210'
    },
    reportVisiable(row) {
      return row.MfgOrderStatus == '210'
    },
    cpltMfgOrderVisiable(row) {
      return row.MfgOrderStatus == '210'
    },
    closeMfgOrderVisiable(row) {
      return ['200', '210', '300', '310'].includes(String(row.MfgOrderStatus))
    },
    //审核
    check: function (index, row) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = '/api/OrderMgmt/CheckMfgOrder';
        doc.$http.get(url, { 'id': row.MfgOrderId, 'userId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.审核成功"));
            doc.$bus.$emit("refreshMfgOrder")
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    //撤审
    uncheck: function (index, row) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        var url = '/api/OrderMgmt/UnCheckMfgOrder';
        doc.$http.get(url, { 'id': row.MfgOrderId, 'userId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.撤销审核成功"));
            doc.$bus.$emit("refreshMfgOrder")
            doc.getData()
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    //删除
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = '/api/OrderMgmt/DeleteMfgOrderById';
        doc.$http.get(url, { 'id': row.MfgOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.$bus.$emit("refreshMfgOrder")
            doc.getData()
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    autoCloneRouting(row) {
      var doc = this;
      doc.$confirm(doc.$t('UI.确认拷贝工艺路线吗？'), doc.$t('UI.提示'), {
        confirmButtonText: doc.$t('UI.确定'),
        cancelButtonText: doc.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        doc.$http.post('/api/OrderMgmt/AutoCloneRoutingForMfgOrder?id=' + row.MfgOrderId + '&userId=' + doc.$store.state.UserId).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.拷贝成功'));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    EditVisiable(row) {
      if (row.MfgOrderStatus == '100') return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.MfgOrderStatus == '100') return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.MfgOrderStatus == '200') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.MfgOrderStatus == '100') return true;
      else return false;
    },
    routingIdIsNull(row) {
      return row.RoutingId === null;
    },
    hasRoutingVersion(row) {
      return row.RoutingVersion != null && String(row.RoutingVersion).trim() !== '';
    },
    routingEmptyRowClass({ row }) {
      if (this.highlightEmptyRouting && !this.hasRoutingVersion(row)) {
        return 'routing-version-empty-row';
      }
      return '';
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.InitData()
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.InitData()
    },

    //编辑
    handleEdit(index, row) {
      this.$emit("handleEdit0", index, row)
    },
    //查看
    show(index, row) {
      this.$emit("show0", index, row)
    },

    getData() {
      this.searchData = JSON.parse(JSON.stringify(this.searchData0))
      this.InitData(false)
    },
    InitData: function (preserveExpand) {
      if (!this.activeAreaId) return
      //查询条件
      var sortFilter = {
        sortConditions: [{ FieldName: "MfgOrderDate", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = []
      filters.push({ FieldName: 'SiteId', FieldValues: [this.$store.state.defaultSiteId], Operator: 'Equals' })
      filters.push({ FieldName: 'AreaId', FieldValues: [this.activeAreaId], Operator: 'Equals' })
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.ProductId && this.searchData.ProductId != '') {
          filters.push({ FieldName: 'ProductId', FieldValues: [this.searchData.ProductId], Operator: 'Equals' })
        } else if (this.searchData.ProductCode && this.searchData.ProductCode != '') {
          filters.push({ FieldName: 'ProductCode', FieldValues: [this.searchData.ProductCode], Operator: 'Contains' })
        }
        if (this.searchData.MfgOrderTypeId && this.searchData.MfgOrderTypeId != '') {
          filters.push({ FieldName: 'MfgOrderTypeId', FieldValues: [this.searchData.MfgOrderTypeId], Operator: 'Equals' })
        }
        if (this.searchData.MfgOrderNo && this.searchData.MfgOrderNo != '') {
          filters.push({ FieldName: 'MfgOrderNo', FieldValues: [this.searchData.MfgOrderNo], Operator: 'Contains' })
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
          filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
        }
        if (this.type && this.type.length > 0) {
          filters.push({ FieldName: 'MfgOrderStatus', FieldValues: this.type, Operator: 'Or' })
        }
        sortFilter.filterConditions = filters
        this.loading = true
        let URL;
        URL = "/api/OrderMgmt/GetMfgOrderList"
        this.$http
          .post(URL, JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false
            if (res.status == 200) {
              let result = res.data
              this.TotalCount = result.TotalCount
              this.dataList = result.Collection
              if (preserveExpand) {
                const keys = [...this.expandRowKeys]
                keys.forEach(id => this.loadProdCpltByMfgOrderId(id))
              } else {
                this.clearExpandCache()
              }
            } else {
              let str = this.resMessage(res)
              this.$message.error(str)
            }
          })
          .catch(e => {
            this.loading = false
          })
      }
    },
    clearExpandCache() {
      this.expandCache = {}
      this.expandRowKeys = []
    },
    onExpandChange(row, expandedRows) {
      if (!this.showProdCpltExpand) return
      this.expandRowKeys = expandedRows.map(r => r.MfgOrderId)
      const opened = expandedRows.some(r => r.MfgOrderId === row.MfgOrderId)
      if (opened) {
        this.loadProdCpltByMfgOrderId(row.MfgOrderId)
      }
    },
    ensureExpandCache(mfgOrderId) {
      if (!this.expandCache[mfgOrderId]) {
        this.expandCache = {
          ...this.expandCache,
          [mfgOrderId]: { list: [], loading: false },
        }
      }
      return this.expandCache[mfgOrderId]
    },
    setExpandCache(mfgOrderId, patch) {
      const prev = this.ensureExpandCache(mfgOrderId)
      this.expandCache = {
        ...this.expandCache,
        [mfgOrderId]: { ...prev, ...patch },
      }
    },
    getExpandList(mfgOrderId) {
      return (this.expandCache[mfgOrderId] && this.expandCache[mfgOrderId].list) || []
    },
    getExpandLoading(mfgOrderId) {
      return !!(this.expandCache[mfgOrderId] && this.expandCache[mfgOrderId].loading)
    },
    loadProdCpltByMfgOrderId(mfgOrderId) {
      if (!mfgOrderId) return
      this.setExpandCache(mfgOrderId, { loading: true })
      const sortFilter = {
        sortConditions: [{ FieldName: 'OrderDate', Operator: 'DESC' }],
        filterConditions: [
          { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' },
        ],
      }
      this.$http.post('/api/OrderMgmt/GetProdCpltOrderList', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const result = res.data
          this.setExpandCache(mfgOrderId, {
            loading: false,
            list: (result && result.Collection) || [],
          })
        } else {
          this.setExpandCache(mfgOrderId, { loading: false })
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.setExpandCache(mfgOrderId, { loading: false })
      })
    },
    checkInVisiable(row) {
      return !row.ReviewedBy && Number(row.FqcOrderStatus) === 200 && Number(row.FqcOrderResult) === 1
    },
    uncheckProdCpltVisiable(row) {
      return !!row.ReviewedBy
    },
    deleteProdCpltVisiable(row) {
      return !row.ReviewedBy
    },
    getStorageZoneList() {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'StorageType', FieldValues: [1], Operator: 'Equals' },
        ],
      }
      return this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          const list = (res.data && res.data.Collection) || res.data || []
          this.StorageZoneList = (list || []).filter((z) => Number(z.StorageType) === 1)
        }
        return this.StorageZoneList
      })
    },
    formatStorageZoneLabel(item) {
      if (!item) return ''
      return [item.StorageZoneCode, item.StorageZoneName].filter(Boolean).join(' - ')
    },
    getStorageUnitList(StorageZoneId) {
      const sortFilter = {
        filterConditions: [{ FieldName: 'StorageZoneId', FieldValues: [StorageZoneId], Operator: 'Equals' }],
      }
      return this.$http.post('/api/FactoryModel/GetStorageUnitList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          return (res.data && res.data.Collection) || []
        }
        this.$message.error(this.resMessage(res))
        return []
      })
    },
    onStorageZoneChange() {
      this.storageFormData.StorageUnitId = null
      this.storageFormData.StorageCellId = null
      this.StorageUnitList = []
      this.StorageCellList = []
      if (!this.storageFormData.StorageZoneId || !this.selectedStorageZoneHasUnit) return
      this.getStorageUnitList(this.storageFormData.StorageZoneId).then(list => {
        this.StorageUnitList = list
      })
    },
    onStorageUnitChange() {
      this.storageFormData.StorageCellId = null
      this.StorageCellList = []
      const unit = this.StorageUnitList.find(x => x.StorageUnitId === this.storageFormData.StorageUnitId)
      if (unit) {
        this.StorageCellList = unit.StorageCell || []
      }
    },
    findStorageUnitIdByCellId(units, cellId) {
      if (!cellId) return null
      const unit = (units || []).find(u => (u.StorageCell || []).some(c => c.StorageCellId === cellId))
      return unit ? unit.StorageUnitId : null
    },
    restoreStorageUnitSelection(storageZoneId, storageCellId) {
      if (!storageZoneId || !this.selectedStorageZoneHasUnit) return
      this.getStorageUnitList(storageZoneId).then(units => {
        this.StorageUnitList = units
        const unitId = this.findStorageUnitIdByCellId(units, storageCellId)
        if (unitId) {
          this.storageFormData.StorageUnitId = unitId
          const unit = units.find(x => x.StorageUnitId === unitId)
          this.StorageCellList = (unit && unit.StorageCell) || []
        }
      })
    },
    getLatestInboundRecord(productId) {
      if (!productId) return Promise.resolve(null)
      const sortFilter = {
        sortConditions: [{ FieldName: 'ProdCpltOrderId', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 1 },
        filterConditions: [
          { FieldName: 'ProductId', FieldValues: [productId], Operator: 'Equals' },
          { FieldName: 'ReviewedBy', FieldValues: [null], Operator: 'DoesNotEqual' },
        ],
      }
      return this.$http.post('/api/OrderMgmt/GetProdCpltOrderList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          const result = res.data || {}
          const list = result.Collection || []
          return list[0] || null
        }
        return null
      }).catch(() => null)
    },
    openCheckInDialog(row, mfgOrderId) {
      this.currentProdCpltOrder = row || {}
      this.currentStorageMfgOrderId = mfgOrderId
      this.checkInVisible = true
      const zonePromise = this.StorageZoneList.length ? Promise.resolve() : this.getStorageZoneList()
      this.checkIn_loading = true
      zonePromise.then(() => {
        return this.$http.get('/api/OrderMgmt/GetProdCpltOrderById', { id: row.ProdCpltOrderId })
      }).then((res) => {
        if (res.status !== 200) {
          this.checkIn_loading = false
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data || {}
        this.currentProdCpltOrder = data
        this.getLatestInboundRecord(data.ProductId).then((latest) => {
          const latestZoneId = latest && latest.StorageZoneId ? latest.StorageZoneId : null
          const latestCellId = latest && latest.StorageCellId ? latest.StorageCellId : null
          const defaultZoneId = latestZoneId || data.StorageZoneId || null
          const defaultCellId = latestZoneId ? latestCellId : (data.StorageCellId || null)
          this.storageFormData = {
            BatchNo: data.BatchNo || '',
            StorageZoneId: defaultZoneId,
            StorageUnitId: null,
            StorageCellId: defaultCellId,
          }
          this.StorageUnitList = []
          this.StorageCellList = []
          if (this.selectedStorageZoneHasUnit) {
            this.restoreStorageUnitSelection(defaultZoneId, this.storageFormData.StorageCellId)
          } else {
            this.storageFormData.StorageUnitId = null
            this.storageFormData.StorageCellId = null
          }
          this.checkIn_loading = false
          this.$nextTick(() => {
            this.$refs.checkInForm && this.$refs.checkInForm.clearValidate()
          })
        }).catch(() => { this.checkIn_loading = false })
      }).catch(() => { this.checkIn_loading = false })
    },
    saveCheckIn() {
      this.$refs.checkInForm.validate((valid) => {
        if (!valid || this.checkIn_loading || !this.currentProdCpltOrder.ProdCpltOrderId) return
        this.checkIn_loading = true
        this.$http.get('/api/OrderMgmt/VerifyFQCPassed', {
          id: this.currentProdCpltOrder.ProdCpltOrderId,
        }).then((verifyRes) => {
          if (verifyRes.status != 200) {
            this.checkIn_loading = false
            this.$message.error(this.resMessage(verifyRes))
            return
          }
          const payload = {
            ...this.currentProdCpltOrder,
            BatchNo: this.storageFormData.BatchNo || '',
            StorageZoneId: this.storageFormData.StorageZoneId,
            StorageCellId: this.storageFormData.StorageCellId || null,
          }
          this.$http.post('/api/OrderMgmt/UpdateProdCpltOrder', JSON.stringify(payload)).then((res) => {
            if (res.status != 200) {
              this.checkIn_loading = false
              this.$message.error(this.resMessage(res))
              return
            }
            this.$http.post(
              `/api/OrderMgmt/CheckProdCpltOrder?userId=${this.$store.state.UserId}`,
              JSON.stringify([this.currentProdCpltOrder.ProdCpltOrderId])
            ).then((checkRes) => {
              this.checkIn_loading = false
              if (checkRes.status == 200) {
                const erpNo = typeof checkRes.data === 'string' ? checkRes.data : (checkRes.data || '')
                this.checkInVisible = false
                this.afterProdCpltChanged()
                this.checkSuccessErpNo = erpNo
                this.checkSuccessPrintRow = {
                  ...this.currentProdCpltOrder,
                  ErpStockInOrderNo: erpNo,
                }
                this.checkSuccessVisible = true
              } else {
                this.$message.error(this.resMessage(checkRes))
              }
            }).catch(() => { this.checkIn_loading = false })
          }).catch(() => { this.checkIn_loading = false })
        }).catch(() => { this.checkIn_loading = false })
      })
    },
    copyCheckSuccessErpNo() {
      const text = this.checkSuccessErpNo || ''
      if (!text) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          this.$message.success(this.$t('UI.复制成功'))
        }).catch(() => {
          this.$message.error(this.$t('UI.复制失败'))
        })
        return
      }
      const input = document.createElement('input')
      input.value = text
      document.body.appendChild(input)
      input.select()
      try {
        document.execCommand('copy')
        this.$message.success(this.$t('UI.复制成功'))
      } catch (e) {
        this.$message.error(this.$t('UI.复制失败'))
      }
      document.body.removeChild(input)
    },
    confirmCheckSuccessPrint() {
      const row = this.checkSuccessPrintRow
      this.checkSuccessVisible = false
      if (!row || !row.ProdCpltOrderId) return
      this.printOrderId = row.ProdCpltOrderId
      this.printOrderRow = row
      this.printVisible = true
    },
    uncheckProdCpltOrder(row) {
      this.$confirmUnCheckMsg(() => {
        this.$http.get('/api/OrderMgmt/UnCheckProdCpltOrder', {
          id: row.ProdCpltOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.撤销审核成功'))
            this.afterProdCpltChanged()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    deleteProdCpltOrder(row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/OrderMgmt/DeleteProdCpltOrderById', {
          id: row.ProdCpltOrderId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.afterProdCpltChanged()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    afterProdCpltChanged() {
      this.InitData(true)
      this.expandRowKeys.forEach(mfgOrderId => {
        this.loadProdCpltByMfgOrderId(mfgOrderId)
      })
    },

  },
}
</script>
<style scoped>
.erp-status-tag {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 24px;
  color: #000 !important;
}
.expand-panel {
  padding: 8px 12px 12px;
}
.cplt-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}
.cplt-progress :deep(.el-progress) {
  flex: 1;
  min-width: 0;
}
.cplt-progress :deep(.el-progress-bar__outer),
.cplt-progress :deep(.el-progress-bar__inner) {
  border-radius: 5px;
}
.cplt-progress-text {
  display: inline-block;
  flex-shrink: 0;
  min-width:50px;
  text-align: left;
  font-size: 12px;
}
.unscheduled-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 50%;
  background: var(--color-status-orange);
  color: #fff;
  font-size: 12px;
  line-height: 1;
  cursor: default;
  box-sizing: border-box;
}
.unscheduled-tooltip-title {
  font-weight: 600;
  margin-bottom: 6px;
}
.unscheduled-tooltip-line + .unscheduled-tooltip-line {
  margin-top: 2px;
}
:deep(.routing-version-empty-row) {
  --el-table-tr-bg-color: #fd9b9b;
}
:deep(.routing-version-empty-row td.el-table__cell) {
  background-color: #fd9b9b !important;
}
:deep(.el-table__body tr.routing-version-empty-row.current-row > td.el-table__cell) {
  background-color: #fd9b9b !important;
}
</style>

