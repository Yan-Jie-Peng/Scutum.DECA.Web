<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.报工')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1" style="min-width:110px">
            <el-input v-model="searchData.WorkCenterName" :placeholder="$t('UI.生产中心')" clearable />
          </div>
          <div class="t-search-out1" style="width:120px">
            <inventory-select v-model="searchData.ProductId" :filters="filters"></inventory-select>
          </div>
          <div class="t-search-out1" style="min-width:110px">
            <el-input v-model="searchData.OperationName" :placeholder="$t('UI.工序')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:230px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')">
            </el-date-picker>
          </div>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')" width="160" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="WorkOrderNo" :label="$t('UI.工单号')" width="160" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="WorkOrderDate" width="120" :label="$t('UI.工单日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')" width="120" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" min-width="140" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="ProductName" :label="$t('UI.产品名称')" min-width="140" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="ProductModelNo" :label="$t('UI.产品规格')" min-width="120" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="OperationName" :label="$t('UI.工序')" width="100" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="Qty" :label="$t('UI.数量')" width="80">
          </el-table-column>
          <el-table-column prop="ReviewedCpltQty" :label="$t('UI.已确认完工')" width="100">
            <template #default="{row}">
              <span v-if="isCpltQtyClickable(row.ReviewedCpltQty)" class="cplt-qty-link" @click="openCpltList(row, '200')">{{ row.ReviewedCpltQty }}</span>
              <span v-else>{{ row.ReviewedCpltQty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="UnReviewedCpltQty" :label="$t('UI.待确认完工')" width="100">
            <template #default="{row}">
              <span v-if="isCpltQtyClickable(row.UnReviewedCpltQty)" class="cplt-qty-link" @click="openCpltList(row, '100')">{{ row.UnReviewedCpltQty }}</span>
              <span v-else>{{ row.UnReviewedCpltQty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="StartDateTime" :label="$t('UI.计划开始时间')" :formatter="DateTimeFormatHMS" width="150">
          </el-table-column>
          <el-table-column prop="EndDateTime" :label="$t('UI.计划结束时间')" :formatter="DateTimeFormatHMS" width="150">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="130" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleShow($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'View')">{{ $t('UI.查看') }}</el-button>
                <el-button text @click="openCpltOrder(row)" class="table-btn" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.报工') }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.查看')" v-model="viewVisible" :close-on-click-modal="false">
      <el-form :model="viewData" label-width="100px">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.工单号') + ':'">
              <el-input v-model="viewData.WorkOrderNo" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.订单号') + ':'">
              <el-input v-model="viewData.MfgOrderNo" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.工单日期') + ':'">
              <el-input v-model="viewData.WorkOrderDateText" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.生产中心') + ':'">
              <el-input v-model="viewData.WorkCenterName" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品编码') + ':'">
              <el-input v-model="viewData.ProductCode" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品名称') + ':'">
              <el-input v-model="viewData.ProductName" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品规格') + ':'">
              <el-input v-model="viewData.ProductModelNo" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.工序') + ':'">
              <el-input v-model="viewData.OperationName" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.数量') + ':'">
              <el-input v-model="viewData.Qty" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.已确认完工') + ':'">
              <el-input v-model="viewData.ReviewedCpltQty" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.待确认完工') + ':'">
              <el-input v-model="viewData.UnReviewedCpltQty" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.计划开始时间') + ':'">
              <el-input v-model="viewData.StartDateTimeText" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.计划结束时间') + ':'">
              <el-input v-model="viewData.EndDateTimeText" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="viewData.Memo" disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog class="dialog-small" :append-to-body="false" :title="formDataCpltOrder.WorkCpltOrderId ? $t('UI.编辑') : $t('UI.报工')" v-model="visibleCpltOrder" :close-on-click-modal="false">
      <el-form ref="formDataCpltOrder" :model="formDataCpltOrder" label-width="100px" :rules="ruleFormCpltOrder">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.工单号') + ':'" prop="WorkOrderNo">
              <el-input disabled v-model="formDataCpltOrder.WorkOrderNo"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.报工时间') + ':'" prop="WorkCpltOrderDate">
              <el-date-picker v-model="formDataCpltOrder.WorkCpltOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterName">
              <el-input v-model="formDataCpltOrder.WorkCenterName" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品编码') + ':'" prop="ProductCode">
              <el-input v-model="formDataCpltOrder.ProductCode" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品名称') + ':'" prop="ProductName">
              <el-input v-model="formDataCpltOrder.ProductName" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品规格') + ':'" prop="ProductModelNo">
              <el-input v-model="formDataCpltOrder.ProductModelNo" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.合格数') + ':'" prop="Qty">
              <el-input-number v-model="formDataCpltOrder.Qty" :min="0" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.不合格数') + ':'" prop="BadQty">
              <el-input-number v-model="formDataCpltOrder.BadQty" :min="0" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formDataCpltOrder.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveCpltOrder" :loading="edit_loading" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="visibleCpltOrder = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog class="dialog-large" :append-to-body="false" :title="cpltListTitle" v-model="cpltListVisible" :close-on-click-modal="false">
      <el-table :data="cpltListData" border header-cell-class-name="table-header" v-loading="cpltListLoading" max-height="400">
        <el-table-column :label="$t('UI.序号')">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="WorkCpltOrderDate" :label="$t('UI.报工时间')" :formatter="DateTimeFormatHM">
        </el-table-column>
        <!-- <el-table-column prop="WorkCpltOrderStatus" :label="$t('UI.状态')">
          <template #default="{row}">
            <div v-show="row.WorkCpltOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.未审核') }}</div>
            <div v-show="row.WorkCpltOrderStatus=='200'" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
          </template>
        </el-table-column> -->
        <el-table-column prop="Qty" :label="$t('UI.合格数量')">
        </el-table-column>
        <el-table-column prop="BadQty" :label="$t('UI.不合格数量')">
        </el-table-column>
        <el-table-column prop="CreatedByName" :label="$t('UI.操作人')">
        </el-table-column>
        <el-table-column prop="CreatedAt" :label="$t('UI.操作时间')" :formatter="DateTimeFormatHM" width="150">
        </el-table-column>
        <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')">
        </el-table-column>
        <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="150">
        </el-table-column>
        <el-table-column prop="Memo" :label="$t('UI.备注')" show-overflow-tooltip>
        </el-table-column>
        <el-table-column :label="$t('UI.操作')" fixed="right" width="60" align="center">
          <template #default="{row,$index}">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" v-show="editCpltVisiable(row)" @click="editCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                <el-button text class="main-operation-button" v-show="deleteCpltVisiable(row)" @click="deleteCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                <el-button text class="main-operation-button" v-show="checkCpltVisiable(row)" @click="checkCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                <el-button text class="main-operation-button" v-show="uncheckCpltVisiable(row)" @click="uncheckCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
              </template>
              <div class="table-set-btn">
                <el-button icon="el-icon-setting" text style="fontSize:16px;"></el-button>
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cpltListVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import moment from 'moment'

let dataStart = moment().format('YYYY-MM-DD')
let dataEnd = moment().format('YYYY-MM-DD')

export default {
  name: 'WorkCpltOrder',
  data() {
    return {
      suffix: 'WOM.WorkCpltOrder.',
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      loading: false,
      edit_loading: false,
      viewVisible: false,
      visibleCpltOrder: false,
      cpltListVisible: false,
      cpltListLoading: false,
      cpltListTitle: '',
      cpltListStatus: '',
      cpltListWorkOrder: null,
      cpltListData: [],
      viewData: {},
      formDataCpltOrder: {},
      searchData: {
        QuickKeyword: '',
        PageIndex: 1,
        PageSize: 20,
        ProductId: '',
        WorkCenterName: '',
        OperationName: '',
        DataRangeList: [dataStart, dataEnd],
      },
      tableData: [],
      TotalCount: 0,
      ruleFormCpltOrder: {
        WorkOrderNo: [
          { required: true, message: this.$t('UI.请选择工单'), trigger: 'change' }
        ],
        WorkCpltOrderDate: [
          { required: true, message: this.$t('UI.请填写报工时间'), trigger: 'change' }
        ],
        Qty: [
          { required: true, message: this.$t('UI.请填写合格数'), trigger: 'change' }
        ],
        BadQty: [
          { required: true, message: this.$t('UI.请填写不合格数'), trigger: 'change' }
        ],
      },
    }
  },
  mounted() {
    this.getData()
  },
  methods: {
    isCpltQtyClickable(qty) {
      return qty !== null && qty !== undefined && qty !== '' && Number(qty) > 0
    },
    openCpltList(row, status) {
      this.cpltListWorkOrder = row
      this.cpltListStatus = status
      this.cpltListTitle = status == '100'
        ? row.WorkOrderNo + ' - ' + this.$t('UI.待确认完工')
        : row.WorkOrderNo + ' - ' + this.$t('UI.已确认完工')
      this.cpltListVisible = true
      this.getCpltListData()
    },
    getCpltListData() {
      if (!this.cpltListWorkOrder) {
        return
      }
      var sortFilter = {
        sortConditions: [{ FieldName: 'WorkCpltOrderDate', Operator: 'DESC' }],
        filterConditions: [
          { FieldName: 'WorkOrderId', FieldValues: [this.cpltListWorkOrder.WorkOrderId], Operator: 'Equals' },
          // { FieldName: 'WorkCpltOrderStatus', FieldValues: [this.cpltListStatus], Operator: 'Equals' },
        ]
      }
      this.cpltListLoading = true
      this.$http.post('/api/OrderMgmt/GetWorkCpltOrderList', JSON.stringify(sortFilter)).then(res => {
        this.cpltListLoading = false
        if (res.status == 200) {
          var result = JSON.parse(res.data)
          this.cpltListData = result.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.cpltListLoading = false
      })
    },
    checkCpltVisiable(row) {
      return !row.ReviewedBy
    },
    uncheckCpltVisiable(row) {
      return row.ReviewedBy
    },
    editCpltVisiable(row) {
      return !row.ReviewedBy
    },
    deleteCpltVisiable(row) {
      return !row.ReviewedBy
    },
    editCpltOrder(index, row) {
      var wo = this.cpltListWorkOrder
      if (!wo) {
        return
      }
      this.visibleCpltOrder = true
      this.edit_loading = false
      this.$nextTick(() => {
        if (this.$refs.formDataCpltOrder) {
          this.$refs.formDataCpltOrder.resetFields()
        }
        this.formDataCpltOrder = {
          WorkCpltOrderId: row.WorkCpltOrderId,
          WorkCpltOrderDate: row.WorkCpltOrderDate ? this.$moment(row.WorkCpltOrderDate).format('YYYY-MM-DD') : '',
          WorkOrderNo: wo.WorkOrderNo,
          WorkOrderId: wo.WorkOrderId,
          ProductId: wo.ProductId,
          ProductName: wo.ProductName,
          ProductCode: wo.ProductCode,
          ProductModelNo: wo.ProductModelNo,
          WorkCenterId: wo.WorkCenterId,
          WorkCenterName: wo.WorkCenterName,
          Qty: row.Qty,
          BadQty: row.BadQty,
          Memo: row.Memo || '',
        }
      })
    },
    deleteCpltOrder(index, row) {
      var doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/OrderMgmt/DeleteWorkCpltOrderById', { id: row.WorkCpltOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.getCpltListData()
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    checkCpltOrder(index, row) {
      var doc = this
      doc.$confirmCheckMsg(function () {
        doc.$http.get('/api/OrderMgmt/CheckWorkCpltOrder', {
          id: row.WorkCpltOrderId,
          userId: doc.$store.state.UserId
        }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.审核成功'))
            doc.getCpltListData()
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    uncheckCpltOrder(index, row) {
      var doc = this
      doc.$confirmUnCheckMsg(function () {
        doc.$http.get('/api/OrderMgmt/UnCheckWorkCpltOrder', {
          id: row.WorkCpltOrderId,
          userId: doc.$store.state.UserId
        }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.撤销审核成功'))
            doc.getCpltListData()
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData = {
        QuickKeyword: '',
        PageIndex: 1,
        PageSize: 20,
        ProductId: '',
        WorkCenterName: '',
        OperationName: '',
        DataRangeList: [dataStart, dataEnd],
      }
      this.refreshSearch()
    },
    handleQuickBlurSearch() {
      this.searchData.ProductId = ''
      this.searchData.WorkCenterName = ''
      this.searchData.OperationName = ''
      this.searchData.DataRangeList = []
      this.refreshSearch()
    },
    getData() {
      var sortFilter = {
        sortConditions: [
          { FieldName: 'StartDateTime', Operator: 'ASC' },
          { FieldName: 'WorkCenterName', Operator: 'ASC' },
          { FieldName: 'WorkOrderDate', Operator: 'DESC' },
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      }
      var filters = [
        { FieldName: 'WorkOrderStatus', FieldValues: [210], Operator: 'Equals' }
      ]
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '') {
        filters.push({ FieldName: 'WorkOrderNo', FieldValues: [this.searchData.QuickKeyword], Operator: 'Contains' })
      } else {
        if (this.searchData.WorkCenterName && this.searchData.WorkCenterName !== '') {
          filters.push({ FieldName: 'WorkCenterName', FieldValues: [this.searchData.WorkCenterName], Operator: 'Contains' })
        }
        if (this.searchData.OperationName && this.searchData.OperationName !== '') {
          filters.push({ FieldName: 'OperationName', FieldValues: [this.searchData.OperationName], Operator: 'Contains' })
        }
        if (this.searchData.ProductId && this.searchData.ProductId !== '') {
          filters.push({ FieldName: 'ProductId', FieldValues: [this.searchData.ProductId], Operator: 'Equals' })
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'WorkOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format('YYYY-MM-DD')], Operator: 'IsGreaterThanOrEqaulTo' })
          filters.push({ FieldName: 'WorkOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format('YYYY-MM-DD')], Operator: 'IsLessThan' })
        }
      }
      sortFilter.filterConditions = filters
      this.loading = true
      this.$http.post('/api/OrderMgmt/GetWorkOrderList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          var result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount
          this.tableData = result.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
      })
    },
    handleShow(index, row) {
      this.$http.get('/api/OrderMgmt/GetWorkOrderById', { id: row.WorkOrderId }).then(res => {
        if (res.status == 200) {
          var data = JSON.parse(res.data)
          this.viewData = {
            WorkOrderNo: data.WorkOrderNo || '',
            MfgOrderNo: data.MfgOrderNo || '',
            WorkOrderDateText: data.WorkOrderDate ? this.$moment(data.WorkOrderDate).format('YYYY-MM-DD') : '',
            WorkCenterName: data.WorkCenterName || '',
            ProductCode: data.ProductCode || '',
            ProductName: data.ProductName || '',
            ProductModelNo: data.ProductModelNo || '',
            OperationName: data.OperationName || '',
            Qty: data.Qty,
            ReviewedCpltQty: data.ReviewedCpltQty,
            UnReviewedCpltQty: data.UnReviewedCpltQty,
            StartDateTimeText: data.StartDateTime ? this.$moment(data.StartDateTime).format('YYYY-MM-DD HH:mm:ss') : '',
            EndDateTimeText: data.EndDateTime ? this.$moment(data.EndDateTime).format('YYYY-MM-DD HH:mm:ss') : '',
            Memo: data.Memo || '',
          }
          this.viewVisible = true
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    openCpltOrder(row) {
      this.visibleCpltOrder = true
      this.edit_loading = false
      this.$nextTick(() => {
        if (this.$refs.formDataCpltOrder) {
          this.$refs.formDataCpltOrder.resetFields()
        }
        this.formDataCpltOrder = {
          WorkCpltOrderDate: this.$moment().format('YYYY-MM-DD'),
          WorkOrderNo: row.WorkOrderNo,
          WorkOrderId: row.WorkOrderId,
          ProductId: row.ProductId,
          ProductName: row.ProductName,
          ProductCode: row.ProductCode,
          ProductModelNo: row.ProductModelNo,
          WorkCenterId: row.WorkCenterId,
          WorkCenterName: row.WorkCenterName,
          Qty: 0,
          BadQty: 0,
          Memo: '',
        }
      })
    },
    saveCpltOrder() {
      this.$refs.formDataCpltOrder.validate(valid => {
        if (!valid) {
          return
        }
        if (this.edit_loading) {
          return
        }
        var doc = this
        doc.formDataCpltOrder.OpUserId = doc.$store.state.UserId
        doc.formDataCpltOrder.OpDateTime = doc.$moment().format('YYYY-MM-DD HH:mm:ss')
        doc.edit_loading = true
        var url = doc.formDataCpltOrder.WorkCpltOrderId
          ? '/api/OrderMgmt/UpdateWorkCpltOrder'
          : '/api/OrderMgmt/CreateWorkCpltOrder'
        doc.$http.post(url, JSON.stringify(doc.formDataCpltOrder)).then(res => {
          doc.edit_loading = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.保存成功'))
            doc.visibleCpltOrder = false
            if (doc.cpltListVisible) {
              doc.getCpltListData()
            }
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(() => {
          doc.edit_loading = false
        })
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

<style scoped>
.cplt-qty-link {
  color: var(--color-theme2, #445ff7);
  cursor: pointer;
  text-decoration: underline;
}
</style>
