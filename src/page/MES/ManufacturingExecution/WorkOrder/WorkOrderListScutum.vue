<template>
  <div :style="embedMode ? {} : { height: '100%' }">
    <div class="table-main" :style="embedMode ? {} : { height: listTableHeight + 'px' }">
      <!-- :row-style="EquipStyle" -->
      <el-table class="el-table" :height="embedMode ? undefined : listTableHeight" :max-height="embedMode ? listTableHeight : undefined" :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" @selection-change="handleSelectionChange" :row-key="getRowKey">
        <!-- <el-table-column type="selection" :reserve-selection="true" fixed="left">
        </el-table-column> -->
        <el-table-column :label="$t('UI.序号')" width="55">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>

        <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo" width="180px" v-if="!embedMode">
          <!-- <template #header>
            <el-popover class="box-item" title="" content="" placement="bottom">
              <template #reference>
                <span :class="searchData2.ManufacturingOrderNO?'search-header search-header-1':'search-header'">
                  {{ $t('UI.订单号') }}
                  <span class="s-icon-shaixuan s-iconfont"></span>
                </span>
              </template>
              <el-input :placeholder="$t('UI.订单号')" v-model="searchData2.ManufacturingOrderNO" clearable style="width:200px"></el-input>
            </el-popover>
          </template> -->
        </el-table-column>
        <el-table-column prop="WorkOrderNo" :label="$t('UI.工单号')" width="180px">
          <!-- <template #default="{row,$index}">
            <el-popover placement="right" trigger="hover" :disabled="!row.ProItems">
              <template #reference>
                <span class="show-link" @click="show($index,row)">{{row.OrderNO}}</span>
              </template>
              <el-table v-if="row.ProItems" :data="row.ProItems" :max-height="$store.state.maxTableHeight-300" header-cell-class-name="table-header" style="width:400px">
                <el-table-column prop="WorkOrderPropName" :label="$t('UI.属性名称')" width="200">
                </el-table-column>
                <el-table-column prop="WorkOrderPropValue" :label="$t('UI.属性值')" width="200">
                </el-table-column>
              </el-table>
            </el-popover>
          </template> -->
        </el-table-column>
        <el-table-column prop="WorkOrderDate" width="130" :label="$t('UI.工单日期')" :formatter="DateTimeFormat">
        </el-table-column>
        <el-table-column prop="WorkOrderStatus" width="80" :label="$t('UI.状态')">
          <template #default="{row,$index}">
            <div v-show="row.WorkOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.等待中') }}</div>
            <div v-show="row.WorkOrderStatus=='200'" class="tag-status tag-status-purple">{{ $t('UI.待生产') }}</div>
            <div v-show="row.WorkOrderStatus=='210'" class="tag-status tag-status-green">{{ $t('UI.进行中') }}</div>
            <div v-show="row.WorkOrderStatus=='220'" class="tag-status tag-status-yellow">{{ $t('UI.已挂起') }}</div>
            <div v-show="row.WorkOrderStatus=='300'" class="tag-status tag-status-blue">{{ $t('UI.已完成') }}</div>
            <div v-show="row.WorkOrderStatus=='400'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.区域')" prop="AreaName" width="120px">
        </el-table-column>
        <el-table-column :label="$t('UI.生产中心')" prop="WorkCenterName" width="120px">
          <!-- <template #header>
            <el-popover class="box-item" title="" content="" placement="bottom">
              <template #reference>
                <span :class="searchData2.WorkCenterId?'search-header search-header-1':'search-header'">
                  {{ $t('UI.生产中心') }}
                  <span class="s-icon-shaixuan s-iconfont"></span>
                </span>
              </template>
              <div class="t-search-out1" style="width:130px">
                <newOption v-model="searchData2.WorkCenterId" :placeholder="$t('UI.生产中心')" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName"></newOption>
              </div>
            </el-popover>
          </template> -->
        </el-table-column>
        <el-table-column :label="$t('UI.产品编码')" prop="ProductCode" width="180px">
        </el-table-column>
        <el-table-column :label="$t('UI.产品名称')" prop="ProductName" min-width="180px">
        </el-table-column>
        <el-table-column :label="$t('UI.产品规格')" prop="ProductModelNo" min-width="180px">
        </el-table-column>
        <el-table-column :label="$t('UI.工序')" prop="OperationName">
        </el-table-column>
        <el-table-column :label="$t('UI.数量')" prop="Qty">
        </el-table-column>
        <el-table-column :label="$t('UI.已确认完工')" prop="ReviewedCpltQty" width="100">
          <template #default="{row}">
            <span v-if="isCpltQtyClickable(row.ReviewedCpltQty)" class="cplt-qty-link" @click="openCpltList(row, '200')">{{ row.ReviewedCpltQty }}</span>
            <span v-else>{{ row.ReviewedCpltQty }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.待确认完工')" prop="UnReviewedCpltQty" width="100">
          <template #default="{row}">
            <span v-if="isCpltQtyClickable(row.UnReviewedCpltQty)" class="cplt-qty-link" @click="openCpltList(row, '100')">{{ row.UnReviewedCpltQty }}</span>
            <span v-else>{{ row.UnReviewedCpltQty }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.计划开始时间')" prop="StartDateTime" :formatter="DateTimeFormatHMS" width="110px">
        </el-table-column>
        <el-table-column :label="$t('UI.计划结束时间')" prop="EndDateTime" :formatter="DateTimeFormatHMS" width="110px">
        </el-table-column>

        <el-table-column :label="$t('UI.工单类型')" prop="WorkOrderTypeName" width="120px">
          <template #default="{row}">
            {{getWorkOrderType(row)}}
          </template>
          <!-- <template #header>
            <el-popover class="box-item" title="" content="" placement="bottom">
              <template #reference>
                <span :class="searchData2.WorkOrderType?'search-header search-header-1':'search-header'">
                  {{ $t('UI.工单类型') }}
                  <span class="s-icon-shaixuan s-iconfont"></span>
                </span>
              </template>
              <div class="t-search-out1" style="width:130px">
                <newOption v-model="searchData2.WorkOrderType" :placeholder="$t('UI.工单类型')" :optionData="WorkOrderTypeList" value="EnumValue" label="DisplayName" @changeSelect="changeSelectWorkOrderType"></newOption>
              </div>
            </el-popover>
          </template> -->
        </el-table-column>
        <!-- <el-table-column prop="ProcessSegmentName" :label="$t('UI.工序')" width="80" v-if="$store.state.EnterpriseCode=='QianHong'">
        </el-table-column> -->

        <el-table-column prop="" :label="item.WorkOrderPropName" v-for="(item,index) in tableProps" :key="index" width="100px">
          <template #default="{row}">
            {{ getPropValue(row,item) }}
          </template>
        </el-table-column>

        <!-- <el-table-column prop="AuditUserName" :label="$t('UI.审核人')">
        </el-table-column>
        <el-table-column prop="AuditDateTime" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="140px">
        </el-table-column> -->
        <el-table-column :label="$t('UI.操作')" fixed="right" width="60" align="center">
          <template #default="{row,$index}">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" @click="show($index, row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.查看')}}</el-button>
                <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                  {{$t('UI.编辑')}}</el-button>
                <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                  {{$t('UI.删除')}}</el-button>
                <el-button text class="main-operation-button" v-show="SplitVisiable(row)" @click="handleSplit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.拆分') }}</el-button>
                <el-button text class="main-operation-button" v-show="checkVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                <el-button text class="main-operation-button" v-show="uncheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
                <el-button text class="main-operation-button" v-show="StartupVisiable(row)" @click="startup($index, row)" :disabled="DisabledBtn(suffix+'Exec')">{{ $t('UI.启动') }}</el-button>
                <!-- <el-button text class="main-operation-button" v-show="SuspendVisiable(row)" @click="suspend($index, row)" :disabled="DisabledBtn(suffix+'Exec')">
                  {{ $t('UI.暂停') }}</el-button> -->
                <!-- <el-button text class="main-operation-button" v-show="ResumeVisiable(row)" @click="resume($index, row)" :disabled="DisabledBtn(suffix+'Exec')">
                  {{ $t('UI.启动') }}</el-button> -->
                <el-button text class="main-operation-button" v-show="stopVisiable(row)" @click="toStop($index, row)" :disabled="DisabledBtn(suffix+'Exec')">{{ $t('UI.挂起') }}</el-button>
                <!-- <el-button text class="main-operation-button" v-show="continueVisiable(row)" @click="toContinue($index, row)" :disabled="DisabledBtn(suffix+'Exec')">
                  {{ $t('UI.恢复') }}</el-button> -->
                <el-button text class="main-operation-button" v-show="CompleteVisiable(row)" @click="Complete($index, row)" :disabled="DisabledBtn(suffix+'Exec')">{{ $t('UI.完成') }}</el-button>
                <el-button text class="main-operation-button" v-show="CancelVisiable(row)" @click="Cancel($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.关闭') }}</el-button>
                <el-button text class="main-operation-button" v-show="row.WorkOrderStatus == '210'" @click="addCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.报工') }}</el-button>
                <!-- <el-button text class="main-operation-button" v-show="BindEquipVisiable(row)" @click="BindEquip($index, row)"  :disabled="DisabledBtn(suffix+'Edit')">
                  {{ $t('UI.更换生产单元') }}</el-button>
                <el-button text class="main-operation-button" v-show="changeMoldVisiable(row)" @click="changeMoldRow($index, row)"  :disabled="DisabledBtn(suffix+'Edit')">
                  {{ $t('UI.更换模具') }}</el-button> -->
                <!-- <div class="main-operation-button" v-show="scheduleVisiable(row)" @click="schedule($index, row)"  :disabled="DisabledBtn(suffix+'Edit')">
                  {{ $t('UI.排产') }}</div> -->
              </template>
              <div class="table-set-btn">
                <el-button icon="el-icon-setting" text style="fontSize:16px;"></el-button>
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
    <dialogWorkOrder v-model:visible="visibleWorkOrder" @setWorkOrder="
    setWorkOrder" :dialogWorkOrders="dialogWorkOrders" :defaultWorkOrder="defaultWorkOrder"></dialogWorkOrder>

    <el-dialog class="dialog-large" :append-to-body="true" :title="cpltListTitle" v-model="cpltListVisible" :close-on-click-modal="false">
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
                <el-button text class="main-operation-button" v-show="editCpltVisiable(row)" @click="editCpltOrder($index, row)" :disabled="DisabledBtn('WOM.WorkCpltOrder.Edit')">{{ $t('UI.编辑') }}</el-button>
                <el-button text class="main-operation-button" v-show="deleteCpltVisiable(row)" @click="deleteCpltOrder($index, row)" :disabled="DisabledBtn('WOM.WorkCpltOrder.Delete')">{{ $t('UI.删除') }}</el-button>
                <el-button text class="main-operation-button" v-show="checkCpltVisiable(row)" @click="checkCpltOrder($index, row)" :disabled="DisabledBtn('WOM.WorkCpltOrder.Audit')">{{ $t('UI.审核') }}</el-button>
                <el-button text class="main-operation-button" v-show="uncheckCpltVisiable(row)" @click="uncheckCpltOrder($index, row)" :disabled="DisabledBtn('WOM.WorkCpltOrder.Audit')">{{ $t('UI.撤审') }}</el-button>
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

    <el-dialog class="dialog-small" :append-to-body="true" :title="formDataCpltOrder.WorkCpltOrderId ? $t('UI.编辑') : $t('UI.报工')" v-model="visibleCpltOrder" :close-on-click-modal="false">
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
          <el-button type="info" @click="saveCpltOrder" :loading="cpltEditLoading" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="visibleCpltOrder = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { h, reactive } from 'vue'
import { ElMessageBox, ElMessage, ElRadio, ElRadioGroup } from 'element-plus';
export default {
  name: '',
  data() {
    return {
      suffix: 'WOM.WorkOrder.',
      visibleWorkOrder: false,
      dialogWorkOrders: [],
      defaultWorkOrder: "",
      dialogfilters: "",
      ParameterSN: "",
      ParameterProcessSegmentId: "",
      EquipmentIDParameter: "",
      ProcessFlowParameterVisible: false,
      reasonMemo: "",
      MORequirements: "",
      dialogMORequirementVisible: false,
      BindEquipList: [],
      equipmentformData: {},
      EquipmentId: "",
      WorkOrderId: "",
      dialogBindEquipVisible: false,
      reason_tz: [{ value: this.$t('UI.插单') }, { value: this.$t('UI.临时停止生产') }, { value: this.$t('UI.交货期延长') }],
      EquipmentHaltDictionaryListChild: [],
      EquipmentHaltDictionaryList: [],
      reasontzMemo: "",
      dialogReasontzVisible: false,
      reasontz: "",
      dialogReasonVisible: false,
      reasonValue: "",
      reasonParent: "",
      reasonTitle: "",
      dialogReasonFinishVisible: false,
      reasonFinish: "",
      currentRow: "",
      multipleSelection: [],
      importVisible: false,

      InventoryId: "",
      SearchInvList: [],
      SearchParamsList: [],
      loading: true,
      searchData: {
        PageIndex: 1,
        PageSize: 50,
      },
      searchData2: {},
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InventoryClassList: [],
      dataList: [],
      classItems: [],
      ruleFormeEuipment: {
        EquipmentId: [{ required: true, message: this.$t('UI.请选择变更设备'), trigger: 'change' }]
      },
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      tableProps: [],
      cpltListVisible: false,
      cpltListLoading: false,
      cpltListTitle: '',
      cpltListStatus: '',
      cpltListWorkOrder: null,
      cpltListData: [],
      visibleCpltOrder: false,
      cpltEditLoading: false,
      formDataCpltOrder: {},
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
  props: {
    searchData0: {},
    inputSearch0: {},
    type: {},
    WorkCenterList: {},
    AreaList: {},
    WorkOrderTypeList: {},
    embedMode: {
      type: Boolean,
      default: false,
    },
    fixedMfgOrderId: {
      type: [Number, String],
      default: '',
    },
    tableMaxHeight: {
      type: Number,
      default: 0,
    },
  },
  created() { },
  computed: {
    listTableHeight() {
      if (this.tableMaxHeight) {
        return this.tableMaxHeight;
      }
      return this.$store.state.maxTableHeight;
    },
  },
  mounted() {
  },
  components: { ElRadioGroup, ElRadio },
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
      this.cpltEditLoading = false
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
            doc.InitData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    saveCpltOrder() {
      this.$refs.formDataCpltOrder.validate(valid => {
        if (!valid) {
          return
        }
        if (this.cpltEditLoading) {
          return
        }
        var doc = this
        doc.formDataCpltOrder.OpUserId = doc.$store.state.UserId
        doc.formDataCpltOrder.OpDateTime = doc.$moment().format('YYYY-MM-DD HH:mm:ss')
        doc.cpltEditLoading = true
        var url = doc.formDataCpltOrder.WorkCpltOrderId
          ? '/api/OrderMgmt/UpdateWorkCpltOrder'
          : '/api/OrderMgmt/CreateWorkCpltOrder'
        doc.$http.post(url, JSON.stringify(doc.formDataCpltOrder)).then(res => {
          doc.cpltEditLoading = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.保存成功'))
            doc.visibleCpltOrder = false
            doc.getCpltListData()
            doc.InitData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(() => {
          doc.cpltEditLoading = false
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
            doc.InitData()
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
            doc.InitData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    getWorkOrderType(row) {
      let obj = this.WorkOrderTypeList.find(a => {
        return a.EnumValue == row.WorkOrderType
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    changeSelectWorkOrderType(val, label) {
      if (!this.searchData2.WorkOrderType) {
        this.tableProps = []
      } else {
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "WorkOrderType",
          FieldValues: [this.searchData2.WorkOrderType],
          Operator: "Equals"
        });
        sortFilter.filterConditions = filters;
        this.$http.post("/api/WorkOrderPropTmpl/GetWorkOrderProps?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            result.forEach(item => {
              item.DataSourceType = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.DataSourceType : ""
              item.ValueType = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.ValueType : ""
              item.IsKey = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.IsKey : false
            })
            this.tableProps = result
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      }
    },
    getPropValue(row, item) {
      let arr = row.WorkOrderPropItem.filter(a => { return a.WorkOrderPropId == item.WorkOrderPropId })
      if (arr.length > 0) {
        return arr[0].WorkOrderPropValue
      }
    },
    checkList() {
      if (this.multipleSelection.length == 0) {
        this.$message.warning(this.$t('UI.请选择需要审核的订单'))
        return
      }
      for (let i = 0; i < this.multipleSelection.length; i++) {
        if (this.multipleSelection[i].WorkOrderStatus != '100') {
          this.$message.warning(this.$t('UI.请选择新建状态的订单'))
          return
        }
      }
      let arr = this.multipleSelection.filter(a => {
        return a.WorkOrderStatus == '100'
      })
      let ids = arr.map(a => {
        return a.WorkOrderId
      })
      let doc = this
      this.$confirm(this.$t('UI.确定批量审核吗？'), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        this.$http.post("/api/OrderMgmt/checkWorkOrders?userId=" + doc.$store.state.UserId, JSON.stringify(ids)).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.操作成功'));
            doc.multipleSelection = []
            doc.$refs.multipleTable.clearSelection()
            doc.$bus.$emit("refreshWorkOrder")
            doc.$emit("updateList", ["list0", "list1"])
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        })
      }).catch(() => {
      });
    },
    uncheckList() {
      if (this.multipleSelection.length == 0) {
        this.$message.warning(this.$t('UI.请选择需要撤审的订单'))
        return
      }
      for (let i = 0; i < this.multipleSelection.length; i++) {
        if (this.multipleSelection[i].WorkOrderStatus != '200') {
          this.$message.warning(this.$t('UI.请选择审核状态的订单'))
          return
        }
      }
      let arr = this.multipleSelection.filter(a => {
        return a.WorkOrderStatus == '200'
      })
      let ids = arr.map(a => {
        return a.WorkOrderId
      })
      let doc = this
      this.$confirm(this.$t('UI.确定批量撤审吗？'), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        this.$http.post("/api/OrderMgmt/uncheckWorkOrders?userId=" + doc.$store.state.UserId, JSON.stringify(ids)).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.操作成功'));
            doc.multipleSelection = []
            doc.$refs.multipleTable.clearSelection()
            doc.$bus.$emit("refreshWorkOrder")
            doc.$emit("updateList", ["list0", "list1"])
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        })
      }).catch(() => {
      });
    },
    getDetailData(row, label) {
      if (row.WorkOrderDetail && row.WorkOrderDetail[0]) {
        return row.WorkOrderDetail[0][label]
      }
    },
    EquipStyle({ row, rowIndex }) {
      if (row.EquipmentId != "" && row.EquipmentId && row.WorkOrderStatus == '100') {
        return "background:#b3e498";
      }
    },
    visibleChange(e, row) {
      if (e == true) {
        row.visible = true
      } else {
        row.visible = false
        row.showselect = false
      }
    },
    handleMouseLeave(row) {
      if (row.visible != true) {
        row.showselect = false
      }
    },
    changeStarter(index, row) {
      let doc = this
      if (row.SStarterId != "") {
        this.$confirm(this.$t('UI.确认指定该用户为启动人'), this.$t("UI.提示"), {
          confirmButtonText: this.$t("UI.确定"),
          cancelButtonText: this.$t("UI.取消"),
          type: 'warning'
        })
          .then(_ => {
            var url = '/api/OrderMgmt/DesignatedPerson';
            doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': row.SStarterId }).then(res => {
              if (res.status == 200) {
                row.showselect = false
                doc.$message.success(this.$t('UI.指定成功'))
                doc.$emit("updateList", ["list0"])
              }
              else {
                doc.$message.error(doc.resMessage(res));
              }
            });
          }).catch(() => {
          });
      }
    },
    BindStarter(index, row) {
      this.dataList.forEach((item, indexD) => {
        if (index == indexD) {
          if (row.showselect == true) {
            row.showselect = false
          } else {
            row.showselect = true
            row.SStarterId = row.StarterId == 0 ? '' : row.StarterId
            this.$nextTick(() => {
              if (this.$refs['Select' + index]) {
                this.$refs['Select' + index].focus()
              }
            })
          }
        } else {
          item.showselect = false
        }
      })
    },
    getRowKey(row) {
      return row.WorkOrderId
    },
    getProductionUnit(row) {
      if (row.WorkOrderEquipment && row.WorkOrderEquipment.length > 0) {
        return row.WorkOrderEquipment[0].EquipmentCode
      }
      if (row.WorkOrderProductionLine && row.WorkOrderProductionLine.length > 0) {
        return row.WorkOrderProductionLine[0].ProductionLineCode
      }
    },
    getMold(row) {
      if (row.WorkOrderMold && row.WorkOrderMold.length > 0) {
        return row.WorkOrderMold[0].MoldCode
      }
    },
    //启动
    startup(index, row) {
      var doc = this;
      this.$confirm(this.$t("UI.启动该单据，是否继续?"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      })
        .then(_ => {
          var url = '/api/OrderMgmt/StartWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.启动成功"))
              doc.$emit("updateList", ["list0", "list1"])
              doc.$bus.$emit("refreshWorkOrder")
            }
            else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }).catch(() => {
        });

    },
    // 审核
    check(index, row) {

      var doc = this;
      this.$confirm(this.$t("UI.审核该单据，是否继续?"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      })
        .then(_ => {
          // doc.getSameWork(row).then(res1 => {
          //   if (res1.length == 1) { //没有其他设备、模具、状态 相同的工单
          var url = '/api/OrderMgmt/checkWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"))
              doc.$refs.multipleTable.clearSelection()
              doc.$emit("updateList", ["list0", "list1"])
              doc.$bus.$emit("refreshWorkOrder")
            }
            else {
              doc.$message.error(doc.resMessage(res));
            }
          });
          //   } else if (res1.length > 1) {
          //     doc.visibleWorkOrder = true
          //     doc.dialogWorkOrders = res1
          //     doc.defaultWorkOrder = row

          //   }
          // })

        }).catch(() => {
        });
    },
    setWorkOrder(list) {

    },
    // 撤审
    uncheck(index, row) {

      var doc = this;
      this.$confirm(this.$t("UI.撤审该单据，是否继续?"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      })
        .then(_ => {
          var url = '/api/OrderMgmt/uncheckWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.撤销审核成功"))

              doc.$refs.multipleTable.clearSelection()
              doc.$emit("updateList", ["list0", "list1"])
              doc.$bus.$emit("refreshWorkOrder")
            }
            else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }).catch(() => {
        });
    },
    //关闭
    Cancel(index, row) {
      var doc = this;
      doc.$confirmCloseMsg(function () {
        var url = '/api/OrderMgmt/closeWorkOrder';
        doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.关闭成功"));
            doc.$emit("updateList", ["list0", "list1", "list2", "list4"])
            doc.$bus.$emit("refreshWorkOrder")
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    //完成
    Complete(index, row) {
      let doc = this
      this.$confirm(this.$t('UI.完成该工单，是否继续'), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        var url = '/api/OrderMgmt/cpltWorkOrder';
        doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.完成成功'));
            doc.$emit("updateList", ["list1", "list3"])
            doc.$bus.$emit("refreshWorkOrder")
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });

    },
    //删除
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = '/api/OrderMgmt/DeleteWorkOrderById';
        doc.$http.get(url, { 'id': row.WorkOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.$emit("updateList", ["list0"])
            doc.$bus.$emit("refreshWorkOrder")
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    //暂停工单
    suspend(index, row) {
      var doc = this;
      this.$confirm(this.$t("UI.暂停该工单，是否继续?"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      })
        .then(_ => {
          var url = '/api/OrderMgmt/SuspendWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.暂停成功'))
              doc.$emit("updateList", ["list1", "list2"])
              doc.$bus.$emit("refreshWorkOrder")
            }
            else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        })
        .catch(_ => { });
    },
    //恢复工单
    resume(index, row) {
      var doc = this;
      this.$confirm(this.$t("UI.继续该工单，是否继续?"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      })
        .then(_ => {
          var url = '/api/OrderMgmt/startWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'WorkOrder': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.恢复工单成功!'));
              doc.$emit("updateList", ["list2", "list1"])
              doc.$bus.$emit("refreshWorkOrder")
            }
            else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        })
        .catch(() => { });
    },
    // 挂起 是否释放生产资源？
    toStop(index, row) {
      let doc = this
      const state = reactive({
        value: 'yes'
      });
      this.$msgbox({
        title: this.$t('UI.提示'),
        message: () =>
          h('div', null, [
            h('p', { style: 'margin-bottom: 10px;' }, this.$t('UI.挂起工单,是否释放生产资源？')),
            h(
              // 渲染 el-radio-group
              ElRadioGroup,
              {
                modelValue: state.value,
                'onUpdate:modelValue': (val) => {
                  state.value = val;
                },
              },
              {
                default: () => [
                  h(ElRadio, { label: 'yes' }, { default: () => this.$t('UI.是') }),
                  h(ElRadio, { label: 'no' }, { default: () => this.$t('UI.否') }),
                ],
              }
            ),
          ]),
        showCancelButton: true,
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
      }).then(() => {
        let bool = state.value == 'yes' ? true : false
        var url = '/api/OrderMgmt/suspendWorkOrder?id=' + row.WorkOrderId + "&userId=" + doc.$store.state.UserId + "&isRelease=" + bool
        doc.$http.get(url).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.挂起工单成功!'));
            doc.$emit("updateList", ["list2", "list1"])
            doc.$bus.$emit("refreshWorkOrder")
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      })
    },
    // 恢复
    toContinue(index, row) {
      var doc = this;
      this.$confirm(this.$t("UI.恢复该工单，是否继续?"), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      })
        .then(_ => {
          var url = '/api/OrderMgmt/startWorkOrder';
          doc.$http.get(url, { 'id': row.WorkOrderId, 'userId': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.恢复工单成功!'));
              doc.$bus.$emit("refreshWorkOrder")
              doc.$emit("updateList", [])
            }
            else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        })
        .catch(() => { });
    },
    // 获取相同设备、模具和状态的工单
    // getSameWork(item) {
    //   return new Promise(resolve => {
    //     if (!item.MoldId || !item.EquipmentId) {
    //       resolve([item])
    //       return
    //     }
    //     var doc = this;
    //     var sortFilter = {};
    //     sortFilter.SortConditions = [{
    //       FieldName: 'EquipmentCode',
    //       Operator: 'DESC'
    //     }]
    //     var filters = [];
    //     filters.push({
    //       FieldName: 'WorkOrderStatus',
    //       FieldValues: [item.WorkOrderStatus],
    //       Operator: 'Equals'
    //     });
    //     filters.push({
    //       FieldName: 'EquipmentId',
    //       FieldValues: [item.EquipmentId],
    //       Operator: 'Equals'
    //     });
    //     filters.push({
    //       FieldName: 'MoldId',
    //       FieldValues: [item.MoldId],
    //       Operator: 'Equals'
    //     });
    //     sortFilter.FilterConditions = filters;
    //     this.$http
    //       .post('/Api/OrderMgmt/GetList', JSON.stringify(sortFilter))
    //       .then(res => {
    //         if (res.status == 200) {
    //           let result = JSON.parse(res.data).Collection
    //           resolve(result)
    //         } else {
    //           resolve([])
    //         }
    //       })
    //   })
    // },
    //报工
    addCpltOrder(index, row) {
      this.$emit("CpltOrder0", row)
    },
    //更换设备
    BindEquip(index, row) {
      this.$emit("BindEquip0", row)
    },
    //更换模具
    changeMoldRow(index, row) {
      this.$emit("changeMoldRow0", row)
    },
    BindEquipAndMold(index, row) {
      this.$emit("BindEquipAndMold0", row)
    },
    schedule() {
      return
    },
    handleSelectionChange(val, index) {
      this.multipleSelection = val;
    },
    EditVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },
    SplitVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },
    StartupVisiable(row) {
      if ((row.WorkOrderStatus == '200' || row.WorkOrderStatus == '220') && (row.WorkCenterId)) return true;
      else return false;
    },
    checkVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },
    uncheckVisiable(row) {
      if (row.WorkOrderStatus == '200') return true;
      else return false;
    },
    CancelVisiable(row) {
      if (row.WorkOrderStatus == '210' || row.WorkOrderStatus == '220') return true;
      else return false;
    },
    // SuspendVisiable(row) {
    //   if (row.WorkOrderStatus == '210') return true;
    //   else return false;
    // },
    // ResumeVisiable(row) {
    //   if (row.WorkOrderStatus == '220') return true;
    //   else return false;
    // },
    CompleteVisiable(row) {
      if (row.WorkOrderStatus == '210' || row.WorkOrderStatus == '220') return true;
      else return false;
    },
    stopVisiable(row) {
      if (row.WorkOrderStatus == '210') return true;
      else return false;
    },
    // continueVisiable(row) {
    //   if (row.WorkOrderStatus == '230') return true;
    //   else return false;
    // },
    BindEquipVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },
    changeMoldVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
    },
    scheduleVisiable(row) {
      if (row.WorkOrderStatus == '100') return true;
      else return false;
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
      this.$emit("handleEdit0", index, row, row.WorkOrderStatus)
    },
    //查看
    show(index, row) {
      this.$emit("show0", index, row, row.WorkOrderStatus)
    },
    handleSplit(index, row) {
      this.$emit("handleSplit0", index, row)
    },
    exportExcel() {
      //查询条件
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkOrderId", Operator: "DESC" }],
      }
      var filters = []

      if (this.searchData.OrderNO && this.searchData.OrderNO != '') {
        filters.push({ FieldName: 'OrderNO', FieldValues: [this.searchData.OrderNO], Operator: 'Contains' })
      }
      if (this.searchData.ProductName && this.searchData.ProductName != '') {
        filters.push({ FieldName: 'ProductName', FieldValues: [this.searchData.ProductName], Operator: 'Contains' })
      }
      if (this.searchData.ProductSpc && this.searchData.ProductSpc != '') {
        filters.push({ FieldName: 'ProductSpc', FieldValues: [this.searchData.ProductSpc], Operator: 'Contains' })
      }
      if (this.searchData2.ProcessName && this.searchData2.ProcessName != '') {
        filters.push({ FieldName: 'ProcessName', FieldValues: [this.searchData2.ProcessName], Operator: 'Contains' })
      }
      if (this.searchData2.MoldName && this.searchData2.MoldName != '') {
        filters.push({ FieldName: 'MoldName', FieldValues: [this.searchData2.MoldName], Operator: 'Contains' })
      }
      if (this.searchData2.EquipmentName && this.searchData2.EquipmentName != '') {
        filters.push({ FieldName: 'EquipmentName', FieldValues: [this.searchData2.EquipmentName], Operator: 'Contains' })
      }
      if (this.searchData2.ManufacturingOrderNO && this.searchData2.ManufacturingOrderNO != '') {
        filters.push({ FieldName: 'ManufacturingOrderNO', FieldValues: [this.searchData2.ManufacturingOrderNO], Operator: 'Contains' })
      }
      if (this.searchData2.WorkOrderType && this.searchData2.WorkOrderType != '') {
        filters.push({ FieldName: 'WorkOrderType', FieldValues: [this.searchData2.WorkOrderType], Operator: 'Equals' })
      }
      if (this.searchData2.WorkCenterId && this.searchData2.WorkCenterId != '') {
        filters.push({ FieldName: 'WorkCenterId', FieldValues: [this.searchData2.WorkCenterId], Operator: 'Equals' })
      }

      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'WorkOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'WorkOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }


      if (this.type.length > 0) {
        filters.push({ FieldName: 'WorkOrderStatus', FieldValues: this.type, Operator: 'Or' })
      }
      sortFilter.filterConditions = filters
      let URL;
      URL = "/api/OrderMgmt/GetWorkOrderList"
      return new Promise((resolve, reject) => {
        this.$http.post(URL, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            var aoa = [
              ['WorkCenterName', 'SalesOrderNO', 'ManufacturingOrderNO', 'OrderNO', 'WorkOrderDate', 'DeliveryDate', 'WorkOrderTypeName', 'ProductCode', 'ProductName', 'ProductSpc', 'ProcessName', 'EquipmentName', 'Quantity', 'StartDateTime', 'EndDateTime'],
              [
                this.$t('UI.生产中心'),
                this.$t('UI.销售订单号'),
                this.$t('UI.订单号'),
                this.$t('UI.工单号'),
                this.$t('UI.工单日期'),
                this.$t('UI.交货日期'),
                this.$t('UI.工单类型'),
                this.$t('UI.产品编码'),
                this.$t('UI.产品名称'),
                this.$t('UI.产品规格'),
                this.$t('UI.工序'),
                this.$t('UI.设备'),
                this.$t('UI.数量'),
                this.$t('UI.计划开始日期'),
                this.$t('UI.计划结束日期'),
              ],
            ];
            if (this.$store.state.SystemSettingArgs && this.$store.state.SystemSettingArgs.EnableMoldManagement == true) {
              aoa[0].push('MoldName')
              aoa[1].push(this.$t('UI.模具'))
            }
            this.tableProps.forEach((item, index) => {
              aoa[0].push('WorkOrderPropValue' + (index + 1))
              aoa[1].push(item.WorkOrderPropName)
            })
            aoa[0].push('Memo')
            aoa[1].push(this.$t('UI.备注'))
            for (var i = 0; i < result.length; i++) {
              let arr = [
                result[i].WorkCenterName,
                result[i].SalesOrderNO,
                result[i].ManufacturingOrderNO,
                result[i].OrderNO,
                this.$moment(result[i].WorkOrderDate).format("YYYY-MM-DD"),
                this.$moment(result[i].DeliveryDate).format("YYYY-MM-DD"),
                this.getWorkOrderType(result[i]),
                result[i].ProductCode,
                result[i].ProductName,
                result[i].ProductSpc,
                result[i].ProcessName,
                result[i].EquipmentName,
                result[i].Quantity,
                this.$moment(result[i].StartDateTime).format("YYYY-MM-DD"),
                this.$moment(result[i].EndDateTime).format("YYYY-MM-DD"),
              ];
              if (this.$store.state.SystemSettingArgs && this.$store.state.SystemSettingArgs.EnableMoldManagement == true) {
                arr.push(result[i].MoldName)
              }
              this.tableProps.forEach((item, index) => {
                let json = result[i].WorkOrderPropItem.filter(a => { return a.WorkOrderPropId == item.WorkOrderPropId })
                if (json.length > 0) {
                  arr.push(json[0].WorkOrderPropValue)
                }
              })
              arr.push(result[i].Memo)
              aoa.push(arr);
            }
            var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
            let excelNmae =
              this.$t('UI.生产工单') +
              this.$moment(Date.now()).format("YYYYMMDDHHmmss") +
              ".xlsx";
            this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
            resolve()
          } else {
            this.$message.error(this.resMessage(res));
            reject()
          }
        })
      })
    },
    getData() {
      this.InitData()
    },
    InitData: function () {
      //查询条件
      var sortFilter = {
        sortConditions: [{ FieldName: "StartDateTime", Operator: "ASC" }, { FieldName: "WorkCenterName", Operator: "ASC" }, { FieldName: "WorkOrderDate", Operator: "DESC" },],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      }
      var filters = []

      if (this.fixedMfgOrderId) {
        filters.push({ FieldName: 'MfgOrderId', FieldValues: [this.fixedMfgOrderId], Operator: 'Equals' })
      }

      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.AreaId && this.searchData.AreaId != '') {
          filters.push({ FieldName: 'AreaId', FieldValues: [this.searchData.AreaId], Operator: 'Equals' })
        } else {
          //let AreaIds = this.AreaList.map(a => {
          //  return a.AreaId
          // })
          // filters.push({ FieldName: 'AreaId', FieldValues: AreaIds, Operator: 'Equals' })
        }
        if (this.searchData.WorkCenterId && this.searchData.WorkCenterId != '') {
          filters.push({ FieldName: 'WorkCenterId', FieldValues: [this.searchData.WorkCenterId], Operator: 'Equals' })
        }
        if (this.searchData.WorkCenterName && this.searchData.WorkCenterName != '') {
          filters.push({ FieldName: 'WorkCenterName', FieldValues: [this.searchData.WorkCenterName], Operator: 'Contains' })
        }
        if (this.searchData.OperationName && this.searchData.OperationName != '') {
          filters.push({ FieldName: 'OperationName', FieldValues: [this.searchData.OperationName], Operator: 'Contains' })
        }
        if (this.searchData.OperationName && this.searchData.OperationName != '') {
          filters.push({ FieldName: 'OperationName', FieldValues: [this.searchData.OperationName], Operator: 'Contains' })
        }
        if (this.searchData.MfgOrderNo && this.searchData.MfgOrderNo != '') {
          filters.push({ FieldName: 'MfgOrderNo', FieldValues: [this.searchData.MfgOrderNo], Operator: 'Contains' })
        }
        if (this.searchData.WorkOrderNo && this.searchData.WorkOrderNo != '') {
          filters.push({ FieldName: 'WorkOrderNo', FieldValues: [this.searchData.WorkOrderNo], Operator: 'Contains' })
        }
        if (this.searchData.ProductId && this.searchData.ProductId != '') {
          filters.push({ FieldName: 'ProductId', FieldValues: [this.searchData.ProductId], Operator: 'Equals' })
        }
        if (this.searchData2.WorkOrderType && this.searchData2.WorkOrderType != '') {
          filters.push({ FieldName: 'WorkOrderType', FieldValues: [this.searchData2.WorkOrderType], Operator: 'Equals' })
        }

        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'WorkOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
          filters.push({ FieldName: 'WorkOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
        }

        if (this.type.length > 0) {
          filters.push({ FieldName: 'WorkOrderStatus', FieldValues: this.type, Operator: 'Or' })
        }
        sortFilter.filterConditions = filters
        this.loading = true
        let URL;
        URL = "/api/OrderMgmt/GetWorkOrderList"
        this.$http
          .post(URL, JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              this.TotalCount = result.TotalCount
              console.log(result.Collection)
              this.dataList = result.Collection
              this.dataList.forEach(item => {
                let ProItems = []
                if (item.WorkOrderPropItem) {
                  ProItems = item.WorkOrderPropItem.filter(a => {
                    return a.WorkOrderPropValue != ""
                  })
                }
                if (ProItems.length > 0) {
                  item.ProItems = ProItems
                }
                let WoOutputRecord = item.WoOutputRecord.filter(a => {
                  return a.ProductId == item.ProductId
                })
                let QualifiedQty = 0
                WoOutputRecord.forEach(a => {
                  QualifiedQty = QualifiedQty + a.QualifiedQty
                })
                item.QualifiedQty_ = parseFloat(QualifiedQty.toFixed(1))
              })
              // this.dataList = result.Collection.sort(function (a, b) {
              //   return a.EquipmentCode.localeCompare(b.EquipmentCode)
              // })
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

