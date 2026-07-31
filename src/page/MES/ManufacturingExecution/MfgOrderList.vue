<template>
  <div style="height:100%">
    <div class="table-main" :style="{height: tableHeight +'px'}">
      <el-table :height="tableHeight" row-key="MfgOrderId" :data="dataList" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" :row-class-name="routingEmptyRowClass" v-loading="loading" :expand-row-keys="expandRowKeys" @expand-change="onExpandChange">
        <el-table-column v-if="showProdCpltExpand" type="expand" width="40">
          <template #default="{ row }">
            <div class="expand-panel" v-loading="getExpandLoading(row.MfgOrderId)">
              <el-table
                :data="getExpandList(row.MfgOrderId)"
                border
                size="small"
                max-height="280"
                style="width: 1300px"
                header-cell-class-name="table-header"
                row-key="ProdCpltOrderId"
              >
                <el-table-column :label="$t('UI.序号')" width="55">
                  <template #default="{ $index }">{{ $index + 1 }}</template>
                </el-table-column>
                <el-table-column prop="ProdCpltOrderDate" :label="$t('UI.完工日期')" :formatter="DateTimeFormat" width="110" />
                <el-table-column :label="$t('UI.状态')" width="80">
                  <template #default="{ row: item }">
                    <div v-if="item.ReviewedBy" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
                    <div v-else class="tag-status tag-status-orange">{{ $t('UI.未审核') }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="Qty" :label="$t('UI.数量')" width="80" />
                <el-table-column prop="StorageZoneName" :label="$t('UI.存储区')"  />
                <el-table-column prop="CreatedByName" :label="$t('UI.创建人')" width="100" show-overflow-tooltip />
                <el-table-column prop="CreatedAt" :label="$t('UI.创建时间')" :formatter="DateTimeFormatHM" width="150" />
                <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" show-overflow-tooltip />
                <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="150" />
                <el-table-column prop="Memo" :label="$t('UI.备注')"  />
                <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
                  <template #default="{ row: item, $index }">
                    <el-tooltip placement="left" effect="light">
                      <template #content>
                        <el-button text class="main-operation-button" v-show="checkProdCpltVisiable(item)" @click="checkProdCpltOrder(item)" :disabled="DisabledBtn(suffixWorkOrder+'Audit')">
                          {{ $t('UI.审核') }}
                        </el-button>
                        <el-button text class="main-operation-button" v-show="uncheckProdCpltVisiable(item)" @click="uncheckProdCpltOrder(item)" :disabled="DisabledBtn(suffixWorkOrder+'Audit')">
                          {{ $t('UI.撤审') }}
                        </el-button>
                        <el-button text class="main-operation-button" v-show="deleteProdCpltVisiable(item)" @click="deleteProdCpltOrder(item)" :disabled="DisabledBtn(suffixWorkOrder+'Delete')">
                          {{ $t('UI.删除') }}
                        </el-button>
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
        <el-table-column :label="$t('UI.序号')" width="55">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="ProdOrderNo" width="160" :label="$t('UI.销售订单号')">
        </el-table-column>
        <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo" width="165"> </el-table-column>
        <el-table-column :label="$t('UI.ERP状态')" prop="ErpStatus" width="100">
          <template #default="{ row }">
            <el-tag v-if="getErpStatusText(row.ErpStatus)" type="info" disable-transitions class="erp-status-tag">
              {{ getErpStatusText(row.ErpStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.订单类型')" prop="MfgOrderTypeId" width="135">
          <template #default="{row}">
            {{getMfgOrderType(row)}}
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.订单日期')" prop="MfgOrderDate" :formatter="DateTimeFormat" width="100"> </el-table-column>
        <el-table-column :label="$t('UI.订单状态')" prop="MfgOrderStatus" width="80">
          <template #default="{row}">
            <div v-show="row.MfgOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.创建') }}</div>
            <div v-show="row.MfgOrderStatus=='200'" class="tag-status tag-status-yellow">{{ $t('UI.下达') }}</div>
            <div v-show="row.MfgOrderStatus=='210'" class="tag-status tag-status-green">{{ $t('UI.进行') }}</div>
            <div v-show="row.MfgOrderStatus=='300'" class="tag-status tag-status-blue">{{ $t('UI.状态完工') }}</div>
            <div v-show="row.MfgOrderStatus=='310'" class="tag-status tag-status-teal">{{ $t('UI.入库') }}</div>
            <div v-show="row.MfgOrderStatus=='400'" class="tag-status tag-status-gray">{{ $t('UI.关闭') }}</div>
          </template>
        </el-table-column>
        <!-- <el-table-column :label="$t('UI.区域')" prop="AreaName" width="120px"> </el-table-column> -->
        <el-table-column :label="$t('UI.部门')" prop="DeptName" width="120px"> </el-table-column>
        <el-table-column :label="$t('UI.产品编码')" prop="ProductCode" min-width="220"> </el-table-column>
        <el-table-column :label="$t('UI.产品名称')" prop="ProductName" min-width="220"> </el-table-column>
        <el-table-column :label="$t('UI.规格型号')" prop="ProductModelNo"> </el-table-column>
        <el-table-column :label="$t('UI.工艺路线')" prop="RoutingVersion" > </el-table-column>
        <el-table-column v-if="showUnscheduledTasks" :label="$t('UI.未排任务')" width="80" align="center">
          <template #default="{ row }">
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
        </el-table-column>
        <el-table-column :label="$t('UI.计划开始时间')" prop="PlanStartAt" :formatter="DateTimeFormat" width="120"> </el-table-column>
        <el-table-column :label="$t('UI.计划结束时间')" prop="PlanEndAt" :formatter="DateTimeFormat" width="120"> </el-table-column>
        <el-table-column :label="$t('UI.数量')" prop="Qty" width="80"> </el-table-column>
        <el-table-column :label="$t('UI.报产进度')" width="160">
          <template #default="{ row }">
            <div class="cplt-progress">
              <el-progress :percentage="getCpltPercent(row)" :stroke-width="10" :color="getCpltProgressColor(row)" :show-text="false" />
              <span class="cplt-progress-text">{{ displayCpltQty(row) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.单位')" prop="ProductUnitName" width="80"> </el-table-column>
        <el-table-column prop="CreatedByName" :label="$t('UI.制单人')" width="100" show-overflow-tooltip />
        <el-table-column prop="CreatedAt" :label="$t('UI.制单时间')" :formatter="DateTimeFormatHM" width="150" />
        <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" show-overflow-tooltip />
        <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="150" />
        <el-table-column :label="$t('UI.备注')" prop="Memo" width="220" show-overflow-tooltip />
        <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
          <template #default="{row,$index}">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" @click="show($index, row)"  >{{$t('UI.查看')}}</el-button>
                <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                  {{$t('UI.编辑')}}</el-button>
                <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                  {{$t('UI.审核')}}</el-button>
                <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                  {{$t('UI.撤审')}}</el-button>
                <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                  {{$t('UI.删除')}}</el-button>
                <el-button text class="main-operation-button" v-show="routingIdIsNull(row)" @click="autoCloneRouting(row)" :disabled="DisabledBtn(suffix+'Edit')">
                  {{ $t('UI.工艺拷贝') }}</el-button>
                <template v-if="showWomActions">
                  <el-button text class="main-operation-button" v-show="reworkVisiable(row)" @click="$emit('rework', row)" :disabled="DisabledBtn(suffix+'Add')">
                    {{ $t('UI.返工') }}</el-button>
                  <el-button text class="main-operation-button" v-show="reportVisiable(row)" @click="$emit('report', row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{ $t('UI.完工报产') }}</el-button>
                  <el-button text class="main-operation-button" v-show="cpltMfgOrderVisiable(row)" @click="$emit('cplt', $index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{ $t('UI.完工') }}</el-button>
                  <el-button text class="main-operation-button" v-show="closeMfgOrderVisiable(row)" @click="$emit('close', $index, row)" :disabled="DisabledBtn(suffix+'Edit')">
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
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      suffix: 'APS.MfgOrder.',
      suffixWorkOrder: 'WOM.WorkOrderMgmt.',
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
    highlightEmptyRouting: { type: Boolean, default: true },
    activeAreaId: { type: [String, Number], default: '' },
    areaTabOffset: { type: Number, default: 0 },
  },
  created() { },
  computed: {
    tableHeight() {
      return this.$store.state.maxTableHeight - this.areaTabOffset
    },
  },
  mounted() {
    this.getErpOrderStatusList()
  },
  watch: {
  },
  components: {},
  methods: {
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
      }).catch(() => {});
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
        sortConditions: [{ FieldName: 'ProdCpltOrderDate', Operator: 'DESC' }],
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
    checkProdCpltVisiable(row) {
      return !row.ReviewedBy
    },
    uncheckProdCpltVisiable(row) {
      return !!row.ReviewedBy
    },
    deleteProdCpltVisiable(row) {
      return !row.ReviewedBy
    },
    checkProdCpltOrder(row) {
      this.$confirmCheckMsg(() => {
        this.$http.get('/api/OrderMgmt/CheckProdCpltOrder', {
          id: row.ProdCpltOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.审核成功'))
            this.afterProdCpltChanged()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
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

