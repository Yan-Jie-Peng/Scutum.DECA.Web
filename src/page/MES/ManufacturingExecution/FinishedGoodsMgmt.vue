<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.成品管理')" v-model:quickValue="activeQuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #title>
          <div class="view-switch" style="margin-left:12px;">
            <div @click="changeMgmtView('order')" :class="['view-switch__item', { 'is-active': mgmtView==='order' }]">
              {{ $t('UI.订单视图') }}
            </div>
            <div @click="changeMgmtView('cplt')" :class="['view-switch__item', { 'is-active': mgmtView==='cplt' }]">
              {{ $t('UI.完工视图') }}
            </div>
          </div>
        </template>
        <template #filters>
          <template v-if="mgmtView==='order'">
            <div style='margin-right:10px;display: flex;align-items: center;'>
              <el-checkbox-group v-model="CheckList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
                <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.创建') }}</el-checkbox>
                <el-checkbox label="200" class="checkItem-status checkItem-status-yellow">{{ $t('UI.下达') }}</el-checkbox>
                <el-checkbox label="210" class="checkItem-status checkItem-status-green">{{ $t('UI.进行') }}</el-checkbox>
                <el-checkbox label="300" class="checkItem-status checkItem-status-blue">{{ $t('UI.状态完工') }}</el-checkbox>
                <el-checkbox label="310" class="checkItem-status checkItem-status-teal">{{ $t('UI.入库') }}</el-checkbox>
                <el-checkbox label="400" class="checkItem-status checkItem-status-gray">{{ $t('UI.关闭') }}</el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="t-search-out1">
              <inventory-select v-model="searchData.ProductId" v-model:keyword="searchData.ProductCode" :filters="filters"></inventory-select>
            </div>
            <div class="t-search-out1" style="width:140px">
              <el-select v-model="searchData.MfgOrderTypeId" filterable clearable :placeholder="$t('UI.订单类型')">
                <el-option v-for="item in MfgOrderTypeList" :key="item.MfgOrderTypeId" :value="item.MfgOrderTypeId" :label="item.MfgOrderTypeName"> </el-option>
              </el-select>
            </div>
            <div class="t-search-out1">
              <el-input :placeholder="$t('UI.订单号')" v-model="searchData.MfgOrderNo" clearable />
            </div>
            <div class="t-search-out1">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')" @change="changeDate" />
            </div>
          </template>
          <template v-else>
            <div style="margin-right:10px;display:flex;align-items:center;">
              <el-checkbox-group v-model="cpltCheckList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
                <el-checkbox label="unreviewed" class="checkItem-status checkItem-status-orange">{{ $t('UI.未审核') }}</el-checkbox>
                <el-checkbox label="reviewed" class="checkItem-status checkItem-status-purple">{{ $t('UI.已审核') }}</el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="t-search-out1">
              <inventory-select v-model="cpltSearch.ProductId" v-model:keyword="cpltSearch.ProductCode" :filters="filters"></inventory-select>
            </div>
            <div class="t-search-out1">
              <el-input :placeholder="$t('UI.订单号')" v-model="cpltSearch.MfgOrderNo" clearable />
            </div>
            <div class="t-search-out1">
              <el-input :placeholder="$t('UI.ERP入库单号')" v-model="cpltSearch.ErpStockInOrderNo" clearable />
            </div>
            <div class="t-search-out1">
              <el-input :placeholder="$t('UI.ERP-FQC单号')" v-model="cpltSearch.ErpInspOrderNo" clearable />
            </div>
            <div class="t-search-out1">
              <el-date-picker style="width:300px" v-model="cpltSearch.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')" />
            </div>
          </template>
        </template>
        <template #actions>
          <template v-if="mgmtView==='order'">
            <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
            <el-button class="add-action-btn" @click="exportExcel" :disabled="DisabledBtn(suffixFinishedGoods+'Export')">{{ $t('UI.导出') }}</el-button>
          </template>
          <template v-else>
            <el-button
              class="add-action-btn"
              :disabled="DisabledBtn(suffixFinishedGoods+'Audit')"
              @click="openCpltBatchCheckIn"
            >{{ $t('UI.批量审核入库') }}</el-button>
            <el-button class="add-action-btn" @click="openCpltBatchPrint">{{ $t('UI.批量打印') }}</el-button>
          </template>
        </template>
      </SearchToolbar>
      <el-tabs v-model="activeAreaId" @tab-change="onAreaTabChange" v-if="AreaList.length > 0">
        <el-tab-pane v-for="area in AreaList" :key="area.AreaId" :label="area.AreaName" :name="String(area.AreaId)" />
      </el-tabs>
      <div v-show="mgmtView==='order'">
        <MfgOrderList
          :show-prod-cplt-expand="true"
          :show-wom-actions="true"
          :show-rework-action="false"
          :show-cplt-action="false"
          :highlight-empty-routing="false"
          :active-area-id="activeAreaId"
          :area-tab-offset="AreaList.length > 0 ? 54 : 0"
          :type="CheckList"
          :AreaList="AreaList"
          :DepartmentList="DepartmentList"
          :MfgOrderTypeList="MfgOrderTypeList"
          :columns="orderColumns"
          @handleEdit0="handleEdit"
          @show0="handleShow"
          @rework="openReworkDialog"
          @report="openCompleteDialog"
          @cplt="cpltMfgOrder"
          @close="closeMfgOrder"
          :searchData0="searchData"
          ref="list0"
        />
      </div>
      <div v-show="mgmtView==='cplt'">
        <ProdCpltOrderListView
          v-if="activeAreaId || AreaList.length === 0"
          ref="cpltList"
          :search-data="cpltSearch"
          :status-list="cpltCheckList"
          :table-max-height="cpltTableMaxHeight"
          :columns="cpltColumns"
          @page-change="onCpltPageChange"
          @changed="onCpltChanged"
        />
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" draggable :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.订单号')" prop="MfgOrderNo">
              <el-input v-model="formData.MfgOrderNo" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.订单类型')" prop="MfgOrderTypeId">
              <el-input class="input-with-select" v-if="canEdit">
                <template #prepend>
                  <el-select v-model="formData.MfgOrderTypeId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                    <el-option v-for="item in MfgOrderTypeList" :key="item.MfgOrderTypeId" :value="item.MfgOrderTypeId" :label="item.MfgOrderTypeName"> </el-option>
                  </el-select>
                </template>
                <template #append>
                  <el-button icon="el-icon-plus" @click="addMfgOrderType" v-if="canEdit"></el-button>
                </template>
              </el-input>
              <el-input v-else disabled v-model="formData.MfgOrderTypeName">

              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.订单日期')" prop="MfgOrderDate">
              <el-date-picker v-model="formData.MfgOrderDate" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.区域')" prop="AreaId">
               <!-- @change="changeArea" -->
              <el-select v-model="formData.AreaId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item, index) in AreaList" :key="index" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.部门')" prop="DeptId">
              <el-select v-model="formData.DeptId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item, index) in DepartmentList" :key="index" :value="item.DeptId" :label="item.DeptName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品')" prop="ProductId">
              <!-- <el-input :placeholder="$t('UI.请选择')" v-model="formData.ProductName" readonly :disabled="!canEdit">
                <template #append>
                  <el-button @click="showProduct" icon="el-icon-search"></el-button>
                </template>
              </el-input> -->
              <inventory-select :disabled="!canEdit" v-model="formData.ProductId" :name="formData.ProductName" :filters="filters" :placeholder="$t('UI.请选择')" @change="setInventory"></inventory-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="8">
            <el-form-item label="工艺" prop="RoutingId">
              <el-select v-model="formData.RoutingId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item, index) in RoutingList" :key="index" :value="item.RoutingId" :label="item.RoutingName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Bom" prop="BomId">
              <el-select v-model="formData.BomId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item, index) in BomList" :key="index" :value="item.BomId" :label="item.BomName"></el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item :label="$t('UI.数量')" prop="Qty">
              <el-input-number :min="0" :controls="false" v-model="formData.Qty" :disabled="!canEdit" :placeholder="$t('UI.输入数字')">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.开始日期')" prop="PlanStartAt">
              <el-date-picker v-model="formData.PlanStartAt" type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.结束日期')" prop="PlanEndAt">
              <el-date-picker v-model="formData.PlanEndAt" type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :placeholder="$t('UI.输入备注')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName" v-if="formData.MfgOrderPropItem&&formData.MfgOrderPropItem.length>0">
        <!-- 工单类型下的属性 -->
        <el-tab-pane :label="$t('UI.属性')" name="first">
          <el-table :data="formData.MfgOrderPropItem" :max-height="$store.state.maxTableHeight-400" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header" :loading="loadingTab1">
            <el-table-column prop="PropName" :label="$t('UI.属性名称')">
              <template #default="scope">
                <el-input v-model="scope.row.PropName" disabled></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="PropValue" :label="$t('UI.属性值')">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.PropValue" filterable clearable :placeholder="$t('UI.请选择')" v-if="scope.row.DataSrcType=='Enum'" style="width:100%">
                  <el-option v-for="item in scope.row.PropDict" :key="item.PropKey" :value="item.PropKey" :label="item.PropValue"></el-option>
                </el-select>
                <div v-else>
                  <!-- 布尔类型 -->
                  <el-checkbox :disabled="!canEdit" v-model="scope.row.PropValue" v-if="scope.row.ValueType==1210" :true-label="'1'" :false-label="'0'" />
                  <!-- Int,Int16,UInt,Word,Dword -->
                  <el-input-number v-model="scope.row.PropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1220||scope.row.ValueType==1221||scope.row.ValueType==1222||scope.row.ValueType==1223||scope.row.ValueType==1224" :precision="0"></el-input-number>
                  <!-- Float,Double -->
                  <el-input-number v-model="scope.row.PropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1230||scope.row.ValueType==1231"></el-input-number>
                  <!-- String 1290-->
                  <el-input v-model="scope.row.PropValue" :disabled="!canEdit" v-else></el-input>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <!-- <el-tab-pane label="报产记录" name="second" v-if="!canEdit">
          <el-table :data="formData.MfgCpltOrder" :max-height="$store.state.maxTableHeight-400" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
            <el-table-column prop="MfgCpltOrderDate" label="完工日期" :formatter="DateTimeFormat">
            </el-table-column>
            <el-table-column prop="ProductCode" label="产品编码">
            </el-table-column>
            <el-table-column prop="ProductName" label="产品名称">
            </el-table-column>
            <el-table-column prop="Qty" label="数量">
            </el-table-column>
          </el-table>
        </el-tab-pane> -->
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit('next')" :loading="edit_loading2" v-if="canEdit" class="dialog-footer-sure" :disabled="edit_loading">{{ $t('UI.保存并添加下一个') }}</el-button>
          <el-button type="info" @click="saveEdit" :loading="edit_loading" :disabled="edit_loading2" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 添加订单类型 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.订单类型')" v-model="editVisible1" :close-on-click-modal="false">
      <MfgOrderType @updateList="updateList" v-if="editVisible1"></MfgOrderType>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editVisible1 = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- <dialogInventory v-model:visible="visibleInventory" @setInventory="
    setInventory" :filters="filters"></dialogInventory> -->
    <syncMO v-model:visible="visibleSyncMo" @setData="
    setSyncMO" ref="syncMo"></syncMO>
    <!-- 返工 -->
    <WorkOrderScutum ref="reworkWorkOrder" form-only @rework-saved="onReworkSaved" />
    <!-- 完工报产 -->
    <el-dialog class="dialog-small" draggable :append-to-body="true" :title="$t('UI.完工报产')" v-model="completeVisible" :close-on-click-modal="false">
      <el-form ref="completeForm" :model="completeFormData" label-width="100px" :rules="completeRules">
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
              <el-date-picker v-model="completeFormData.ProdCpltOrderDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.数量')" prop="Qty">
              <el-input-number :min="0" :controls="false" v-model="completeFormData.Qty" :placeholder="$t('UI.输入数字')" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="completeFormData.Memo" :placeholder="$t('UI.输入备注')" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveComplete" :loading="complete_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="completeVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <UiColumnSettingDialog
      ref="colSettingOrder"
      :ui-table-code="ORDER_UI_TABLE_CODE"
      :default-columns="ORDER_DEFAULT_COLUMNS"
      :has-db-config="orderHasDbConfig"
      @saved="onOrderColumnSettingSaved"
    />
    <UiColumnSettingDialog
      ref="colSettingCplt"
      :ui-table-code="CPLT_UI_TABLE_CODE"
      :default-columns="CPLT_DEFAULT_COLUMNS"
      :has-db-config="cpltHasDbConfig"
      @saved="onCpltColumnSettingSaved"
    />
  </div>
</template>

<script>
import MfgOrderList from "./MfgOrderList";
import ProdCpltOrderListView from "./ProdCpltOrderListView.vue";
import MfgOrderType from "./MfgOrderType";
import WorkOrderScutum from "./WorkOrder/WorkOrderScutum.vue";
import syncMO from "@/components/common/syncMO";
import UiColumnSettingDialog from "@/components/common/UiColumnSettingDialog.vue";
import {
  UI_TABLE_CODE as ORDER_UI_TABLE_CODE,
  DEFAULT_COLUMNS as ORDER_DEFAULT_COLUMNS,
} from '@/config/uiTable/finishedGoodsMfgOrder'
import {
  UI_TABLE_CODE as CPLT_UI_TABLE_CODE,
  DEFAULT_COLUMNS as CPLT_DEFAULT_COLUMNS,
} from '@/config/uiTable/finishedGoodsProdCpltOrder'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'
import moment from 'moment'
let dataStart = moment().add(-1, "days").format("YYYY-MM-DD");
let dataEnd = moment().add(2, "days").format("YYYY-MM-DD");
const today = moment().format('YYYY-MM-DD');

export default {
  name: 'FinishedGoodsMgmt',
  data() {
    return {
      ORDER_UI_TABLE_CODE,
      ORDER_DEFAULT_COLUMNS,
      CPLT_UI_TABLE_CODE,
      CPLT_DEFAULT_COLUMNS,
      orderAllColumns: [],
      orderColumns: [],
      orderHasDbConfig: false,
      cpltAllColumns: [],
      cpltColumns: [],
      cpltHasDbConfig: false,
      loadingSync: false,
      visibleSyncMo: false,
      loadingTab1: false,
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      visibleInventory: false,
      suffix: 'APS.MfgOrder.',
      suffixFinishedGoods: 'WOM.FinishedGoodsMgmt.',
      activeName: "first",
      loadingInventory: true,
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      edit_loading2: false,
      dialogName: this.$t('UI.成品管理'),
      importVisible: false, //数据导入
      activeAreaId: '',
      mgmtView: 'cplt',
      cpltCheckList: ['unreviewed', 'reviewed'],
      cpltSearch: {
        QuickKeyword: '',
        PageIndex: 1,
        PageSize: 20,
        ProductId: '',
        ProductCode: '',
        MfgOrderNo: '',
        ErpStockInOrderNo: '',
        ErpInspOrderNo: '',
        DataRangeList: [today, today],
        AreaId: '',
      },
      currentOrder: {},
      maxReviewedQty: 0,
      completeVisible: false,
      complete_loading: false,
      completeFormData: {
        ProdCpltOrderDate: today,
        StorageZoneId: 0,
        Qty: undefined,
        Memo: '',
      },
      completeRules: {
        ProdCpltOrderDate: [{ required: true, message: this.$t('UI.请选择订单日期'), trigger: 'change' }],
        Qty: [{ required: true, message: this.$t('UI.请填写数量'), trigger: 'change' }],
      },
      searchData: {
        optionValue: "MfgOrderNo",
        PageIndex: 1,
        PageSize: 20,
        ProductId: "",
        ProductCode: "",
        DataRangeList: [],
        QuickKeyword: "",
      },
      DetailItems: [],
      tableData: [],
      ruleForm: {
        AreaId: [
          { required: true, message: this.$t('UI.请选择区域'), trigger: "change" }
        ],
        DeptId: [
          { required: true, message: this.$t('UI.请选择部门'), trigger: "change" }
        ],
        MfgOrderTypeId: [
          { required: true, message: this.$t('UI.请选择订单类型'), trigger: "change" }
        ],
        MfgOrderNo: [
          { required: true, message: this.$t('UI.请填写订单号'), trigger: "change" }
        ],
        MfgOrderDate: [
          { required: true, message: this.$t('UI.请选择订单日期'), trigger: "change" }
        ],
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        RoutingId: [
          { required: true, message: this.$t('UI.请选择工艺'), trigger: "change" }
        ],
        Qty: [
          { required: true, message: this.$t('UI.请填写数量'), trigger: "change" }
        ],
        PlanStartAt: [
          { required: true, message: this.$t('UI.请选择开始时间'), trigger: "change" }
        ],
        PlanEndAt: [
          { required: true, message: this.$t('UI.请选择结束时间'), trigger: "change" }
        ]
      },
      ruleForm1: {
      },
      editVisible: false,
      editVisible1: false,
      TotalCount: 0,
      formData: {
        ProductId: ""
      },
      formData1: {},
      ProductList: [],
      RoutingList: [],
      BomList: [],
      MfgOrderTypeList: [],
      CheckList: ["100", "200", "210", "300", "310"],
      filterMfgOrderTypeId: "",
      InventoryList: [],
      AreaList: [],
      DepartmentList: [],
    }
  },
  components: { MfgOrderList, ProdCpltOrderListView, MfgOrderType, syncMO, WorkOrderScutum, UiColumnSettingDialog },
  created() { },
  computed: {
    cpltTableMaxHeight() {
      const toolbarOffset = 40
      return this.AreaList.length > 0
        ? this.$store.state.maxTableHeight - 54 - toolbarOffset
        : this.$store.state.maxTableHeight - toolbarOffset
    },
    activeQuickKeyword: {
      get() {
        if (this.mgmtView === 'cplt') {
          return this.cpltSearch.QuickKeyword
        }
        return this.searchData.QuickKeyword
      },
      set(val) {
        if (this.mgmtView === 'cplt') {
          this.cpltSearch.QuickKeyword = val
        } else {
          this.searchData.QuickKeyword = val
        }
      },
    },
  },
  watch: {
  },
  async mounted() {
    // this.searchData.DataRangeList = [dataStart, dataEnd];
    await this.loadAllColumns()
    await this.InitAreaList()
    this.InitInventoryList()
      .then(res => {
        this.loadingInventory = false;
      })
      .catch(() => {
        this.loadingInventory = false;
      }); //产品
    this.getMfgOrderType()
    this.InitDepartmentList()
  },
  methods: {
    applyOrderColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(ORDER_DEFAULT_COLUMNS, this.$t.bind(this))
      this.orderAllColumns = mergeColumns(defaults, dbCols || [])
      this.orderColumns = sortForTable(this.orderAllColumns.filter(c => c.IsVisible !== false))
    },
    applyCpltColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(CPLT_DEFAULT_COLUMNS, this.$t.bind(this))
      this.cpltAllColumns = mergeColumns(defaults, dbCols || [])
      this.cpltColumns = sortForTable(this.cpltAllColumns.filter(c => c.IsVisible !== false))
    },
    async loadOrderColumns() {
      this.applyOrderColumnConfig([])
      this.orderHasDbConfig = false
      try {
        const res = await getUiTableColumns(ORDER_UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, ORDER_UI_TABLE_CODE)
          this.orderHasDbConfig = canReset
          this.applyOrderColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    async loadCpltColumns() {
      this.applyCpltColumnConfig([])
      this.cpltHasDbConfig = false
      try {
        const res = await getUiTableColumns(CPLT_UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, CPLT_UI_TABLE_CODE)
          this.cpltHasDbConfig = canReset
          this.applyCpltColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    async loadAllColumns() {
      await Promise.all([this.loadOrderColumns(), this.loadCpltColumns()])
    },
    openColumnSetting() {
      if (this.mgmtView === 'cplt') {
        this.$refs.colSettingCplt && this.$refs.colSettingCplt.open(this.cpltAllColumns)
      } else {
        this.$refs.colSettingOrder && this.$refs.colSettingOrder.open(this.orderAllColumns)
      }
    },
    async onOrderColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.orderHasDbConfig = false
        this.applyOrderColumnConfig([])
        return
      }
      await this.loadOrderColumns()
    },
    async onCpltColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.cpltHasDbConfig = false
        this.applyCpltColumnConfig([])
        return
      }
      await this.loadCpltColumns()
    },

    InitAreaList() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetAreaList";
        var sortFilter = {
          sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
        };
        var filters = [];
        filters.push({
          FieldName: "SiteId",
          FieldValues: [this.$store.state.defaultSiteId],
          Operator: "Equals"
        });
        filters.push({
          FieldName: "HasWorkCenter",
          FieldValues: [true],
          Operator: "Equals"
        });
        this.loadingTab1 = true
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.AreaList = res.data.Collection || [];
            if (doc.AreaList.length > 0) {
              doc.activeAreaId = String(doc.AreaList[0].AreaId);
              doc.cpltSearch.AreaId = doc.activeAreaId;
              doc.$nextTick(() => {
                if (doc.mgmtView === 'cplt') {
                  doc.refreshCpltList()
                } else {
                  doc.getData()
                }
              });
            }
            resolve()
          } else {
            resolve()
          }
        });
      })

    },
    onAreaTabChange() {
      this.cpltSearch.AreaId = this.activeAreaId
      this.cpltSearch.PageIndex = 1
      this.searchData.PageIndex = 1
      this.$nextTick(() => {
        if (this.mgmtView === 'cplt') {
          this.refreshCpltList()
        } else {
          this.getData();
        }
      });
    },
    changeMgmtView(type) {
      if (this.mgmtView === type) return
      this.mgmtView = type
      this.$nextTick(() => {
        if (type === 'cplt') {
          this.cpltSearch.AreaId = this.activeAreaId || ''
          this.refreshCpltList()
        } else {
          this.getData()
        }
      })
    },
    refreshCpltList() {
      if (this.$refs.cpltList) {
        this.$refs.cpltList.getData()
      }
    },
    onCpltPageChange({ PageIndex, PageSize }) {
      this.cpltSearch.PageIndex = PageIndex
      this.cpltSearch.PageSize = PageSize
    },
    onCpltChanged() {
      if (this.$refs.list0) {
        this.$refs.list0.getData()
      }
    },
    openCpltBatchCheckIn() {
      if (this.$refs.cpltList) {
        this.$refs.cpltList.openBatchCheckIn()
      }
    },
    openCpltBatchPrint() {
      if (this.$refs.cpltList) {
        this.$refs.cpltList.openBatchPrint()
      }
    },
    InitDepartmentList() {
      var doc = this;
      var url = "/api/MasterData/GetDepartmentList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.DepartmentList = res.data.Collection;
        }
      });
    },
    addMfgOrderType() {
      this.editVisible1 = true
    },
    updateList() {
      this.getMfgOrderType()
    },
    //工艺
    getRoutingList: function () {
      var doc = this;
      var url = "/api/ProcessMgmt/GetRoutingList";
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "ProductId",
        FieldValues: [this.formData.ProductId],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "RoutingStatus",
        FieldValues: ["300"],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.RoutingList = res.data.Collection;
        }
      });
    },
    getBomList() {
      var doc = this;
      var url = "/api/ProcessMgmt/GetBomList";
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "ProductId",
        FieldValues: [this.formData.ProductId],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "BomStatus",
        FieldValues: ["200"],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.BomList = res.data.Collection;
        }
      });

    },
    getRecipeProcedureList: function () {
      var doc = this;
      var url = "/api/ProcessMgmt/GetRecipeProcedureList";
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "ProductId",
        FieldValues: [this.formData.ProductId],
        Operator: "Equals"
      });
      // filters.push({
      //   FieldName: "RecipeProcedureStatus",
      //   FieldValues: ["300"],
      //   Operator: "Equals"
      // });
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.RecipeProcedureList = res.data.Collection;
        }
      });
    },
    //工单类型
    getMfgOrderType() {
      this.$http.post("/api/OrderMgmt/GetMfgOrderTypeList", "{}").then(res => {
        if (res.status == 200) {
          let result = res.data.Collection;
          this.MfgOrderTypeList = result;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    changeMfgOrderType() {
      if (this.filterMfgOrderTypeId != this.formData.MfgOrderTypeId) {
        this.formData.MfgOrderPropItem = []
      }
      let arr = this.MfgOrderTypeList.filter(a => { return a.MfgOrderTypeId == this.formData.MfgOrderTypeId })
      if (arr.length > 0) {
        let tmpl = arr[0].MfgOrderPropTmpl
        tmpl.forEach(item => {
          item.PropValue = ""
        })
        this.formData.MfgOrderPropItem = tmpl
      }
    },

    //设备属性
    getMfgOrderPropItem(filterMfgOrderTypeId) {
      return new Promise(resolve => {
        if (!filterMfgOrderTypeId) {
          resolve([])
          return
        }
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "MfgOrderTypeId",
          FieldValues: [filterMfgOrderTypeId],
          Operator: "Equals"
        });
        this.loadingTab1 = true
        sortFilter.filterConditions = filters;
        this.$http.post("/api/MfgOrderPropTmpl/GetMfgOrderProps?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          this.loadingTab1 = false
          if (res.status == 200) {
            let result = res.data.Collection;
            result.forEach(item => {
              item.DataSrcType = item.MfgOrderPropTemplate ? item.MfgOrderPropTemplate.DataSrcType : ""
              item.ValueType = item.MfgOrderPropTemplate ? item.MfgOrderPropTemplate.ValueType : ""
              item.IsKey = item.MfgOrderPropTemplate ? item.MfgOrderPropTemplate.IsKey : false
            })
            resolve(result)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },
    setInventory() {
      delete this.formData.RoutingId
      delete this.formData.BomId
      if (this.formData.ProductId) {
        // this.getRoutingList()
        this.getBomList()
      } else {
        this.RoutingList = []
      }
    },
    // showProduct() {
    //   this.visibleInventory = true
    // },
    //产品
    InitInventoryList: function () {
      this.loadingInventory = true;
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/MasterData/GetInventoryList";
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          this.loadingInventory = false;
          if (res.status == 200) {
            let result = res.data.Collection;
            doc.InventoryList = result
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //修改列表的查询时间
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      if (this.mgmtView === 'cplt') {
        this.cpltSearch.PageIndex = 1
        this.refreshCpltList()
        return
      }
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      if (this.mgmtView === 'cplt') {
        this.cpltSearch.QuickKeyword = ""
      } else {
        this.searchData.QuickKeyword = "";
      }
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      if (this.mgmtView === 'cplt') {
        this.cpltSearch.ProductId = ""
        this.cpltSearch.ProductCode = ""
        this.cpltSearch.MfgOrderNo = ""
        this.cpltSearch.ErpStockInOrderNo = ""
        this.cpltSearch.ErpInspOrderNo = ""
        this.cpltSearch.DataRangeList = []
        this.cpltSearch.AreaId = this.activeAreaId || ""
        this.cpltCheckList = []
        this.refreshSearch()
        return
      }
      this.searchData.ProductId = "";
      this.searchData.ProductCode = "";
      this.searchData.MfgOrderTypeId = "";
      this.searchData.MfgOrderNo = "";
      this.searchData.DataRangeList = [];
      this.CheckList = [];
      this.refreshSearch();
    },
    //重置
    resetSearch() {
      if (this.mgmtView === 'cplt') {
        const cpltToday = moment().format('YYYY-MM-DD')
        this.cpltSearch = {
          QuickKeyword: "",
          PageIndex: 1,
          PageSize: 20,
          ProductId: "",
          ProductCode: "",
          MfgOrderNo: "",
          ErpStockInOrderNo: "",
          ErpInspOrderNo: "",
          DataRangeList: [cpltToday, cpltToday],
          AreaId: this.activeAreaId || "",
        }
        this.cpltCheckList = ['unreviewed', 'reviewed']
        this.refreshSearch()
        return
      }
      this.searchData = {
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 20,
        ProductId: "",
        ProductCode: "",
        MfgOrderTypeId: "",
        MfgOrderNo: "",
        DataRangeList: [dataStart, dataEnd],
      };
      this.CheckList = ["100", "200", "210"];
      this.refreshSearch();
    },
    //查询所有状态下的列表数据
    getData() {
      if (!this.activeAreaId || !this.$refs["list0"]) return;
      this.$refs["list0"].searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs["list0"].getData();
    },
    getCurrentTabAreaId() {
      const area = this.AreaList.find(a => String(a.AreaId) === String(this.activeAreaId));
      return area ? area.AreaId : this.activeAreaId;
    },

    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading2 = false
      this.edit_loading = false
      this.activeName = "first"
      this.$forceUpdate();
      this.RoutingList = []
      this.RecipeProcedureList = []
      this.formData = {
        ProductName: "",
        ProductId: "",
        SiteId: this.$store.state.defaultSiteId,
        AreaId: this.getCurrentTabAreaId(),
        MfgOrderDate: this.$moment().format("YYYY-MM-DD"),
        Memo: "",
      };
      this.$nextTick(function () {
        this.$refs.form && this.$refs.form.clearValidate();
        this.formData.AreaId = this.getCurrentTabAreaId();
      });
      if (this.MfgOrderTypeList.length == 1) {
        this.formData.MfgOrderTypeId = this.MfgOrderTypeList[0].MfgOrderTypeId
        // this.changeMfgOrderType()
      }
      var url = "/api/SystemMgmt/GetOrderNo";
      this.$http.get(url, { orderType: 1010 }).then(res => {
        if (res.status == 200) {
          this.formData.MfgOrderNo = res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    exportExcel() {
      if (!this.activeAreaId) return;
      var doc = this;
      var url = "/api/OrderMgmt/GetMfgOrderList";
      var sortFilter = {
        sortConditions: [{ FieldName: "MfgOrderDate", Operator: "DESC" }]
      };
      var filters = [];
      filters.push({
        FieldName: "SiteId",
        FieldValues: [this.$store.state.defaultSiteId],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "AreaId",
        FieldValues: [this.activeAreaId],
        Operator: "Equals"
      });
      if (this.searchData.ProductId && this.searchData.ProductId != "") {
        filters.push({
          FieldName: "ProductId",
          FieldValues: [this.searchData.ProductId],
          Operator: "Equals"
        });
      } else if (this.searchData.ProductCode && this.searchData.ProductCode != "") {
        filters.push({
          FieldName: "ProductCode",
          FieldValues: [this.searchData.ProductCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.MfgOrderTypeId && this.searchData.MfgOrderTypeId != "") {
        filters.push({
          FieldName: "MfgOrderTypeId",
          FieldValues: [this.searchData.MfgOrderTypeId],
          Operator: "Equals"
        });
      }
      if (this.searchData.MfgOrderNo && this.searchData.MfgOrderNo != "") {
        filters.push({
          FieldName: "MfgOrderNo",
          FieldValues: [this.searchData.MfgOrderNo],
          Operator: "Contains"
        });
      }
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({
          FieldName: "MfgOrderDate",
          FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")],
          Operator: "IsGreaterThanOrEqaulTo"
        });
        filters.push({
          FieldName: "MfgOrderDate",
          FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, "day").format("YYYY-MM-DD")],
          Operator: "IsLessThan"
        });
      }
      if (this.CheckList && this.CheckList.length > 0) {
        filters.push({
          FieldName: "MfgOrderStatus",
          FieldValues: this.CheckList,
          Operator: "Or"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          var statusMap = {
            "100": this.$t("UI.创建"),
            "200": this.$t("UI.下达"),
            "210": this.$t("UI.进行"),
            "300": this.$t("UI.状态完工"),
            "310": this.$t("UI.入库"),
            "400": this.$t("UI.关闭")
          };
          var aoa = [
            [
              "ProdOrderNo", "MfgOrderNo", "MfgOrderStatus", "MfgOrderTypeName",
              "MfgOrderDate", "AreaName", "DeptName", "ProductCode", "ProductName",
              "ProductModelNo", "Qty", "ProductUnitName", "PlanStartAt", "PlanEndAt", "Memo"
            ],
            [
              this.$t("UI.销售订单号"), this.$t("UI.订单号"), this.$t("UI.订单状态"), this.$t("UI.订单类型"),
              this.$t("UI.订单日期"), this.$t("UI.区域"), this.$t("UI.部门"), this.$t("UI.产品编码"), this.$t("UI.产品名称"),
              this.$t("UI.规格型号"), this.$t("UI.数量"), this.$t("UI.单位"), this.$t("UI.计划开始时间"), this.$t("UI.计划结束时间"), this.$t("UI.备注")
            ]
          ];
          for (var i = 0; i < result.length; i++) {
            var row = result[i];
            var typeObj = doc.MfgOrderTypeList.find(function (a) {
              return a.MfgOrderTypeId == row.MfgOrderTypeId;
            });
            var MfgOrderTypeName = typeObj ? typeObj.MfgOrderTypeName : "";
            var statusText = statusMap[row.MfgOrderStatus] || row.MfgOrderStatus;
            var arr = [
              row.ProdOrderNo,
              row.MfgOrderNo,
              statusText,
              MfgOrderTypeName,
              row.MfgOrderDate,
              row.AreaName,
              row.DeptName,
              row.ProductCode,
              row.ProductName,
              row.ProductModelNo,
              row.Qty,
              row.ProductUnitName,
              row.PlanStartAt,
              row.PlanEndAt,
              row.Memo
            ];
            aoa.push(arr);
          }
          var sheet = doc.XLSX.utils.aoa_to_sheet(aoa);
          var excelName = doc.$t("UI.成品管理") + doc.$moment(Date.now()).format("YYYYMMDDHHmmss") + ".xlsx";
          doc.openDownloadDialog(doc.sheet2blob(sheet), excelName);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //查看
    handleShow(index, row) {
      this.canEdit = false;
      this.activeName = "first";
      this.getById(index, row, "show").then(() => {
        this.getMfgCpltOrder(row.MfgOrderId)
      });
    },
    getMfgCpltOrder(id) {
      return
      var sortFilter = {
        sortConditions: [{ FieldName: "MfgCpltOrderDate", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({ FieldName: "MfgOrderId", FieldValues: [id], Operator: "Equals" });

      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/MfgCpltOrder/GetList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = res.data;
            this.formData.MfgCpltOrder = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeName = "first"
      this.getById(index, row, "edit");
    },
    //获取详情
    getById(index, row, actionType) {
      return new Promise((resolve) => {
        this.edit_loading = false
        this.edit_loading2 = false
        this.editVisible = true;
        this.$nextTick(function () {
          this.$refs.form.resetFields();
          this.dialogLoading = true
        });
        var doc = this;
        var url = "/api/OrderMgmt/GetMfgOrderById";
        doc.$http.get(url, { id: row.MfgOrderId }).then(res => {
          this.dialogLoading = false
          if (res.status == 200) {
            let result = res.data
            doc.formData = result;
            // this.getRoutingList()
            this.getBomList()
            // this.getRecipeProcedureList()
            // let arr = this.MfgOrderTypeList.filter(a => { return a.MfgOrderTypeId == this.formData.MfgOrderTypeId })
            // if (arr.length > 0) {
            //   let tmpl = arr[0].MfgOrderPropTmpl
            //   tmpl.forEach(a => {
            //     a.PropId = parseInt(a.PropId)
            //     let obj = tmpl.find(b => {
            //       return a.PropId == b.PropId
            //     })
            //     if (obj) {
            //       a.IsKey = obj.IsKey
            //       a.DataSrcType = obj.DataSrcType
            //       a.ValueType = obj.ValueType
            //       a.PropDict = obj.PropDict
            //     }
            //   })
            //   doc.formData.MfgOrderPropItem.forEach(a => {
            //     a.PropId = parseInt(a.PropId)
            //     let obj = tmpl.find(b => {
            //       return a.PropId == b.PropId
            //     })
            //     if (obj) {
            //       a.IsKey = obj.IsKey
            //       a.DataSrcType = obj.DataSrcType
            //       a.ValueType = obj.ValueType
            //       a.PropDict = obj.PropDict
            //     }
            //   })
            // }
            resolve()
          } else {
            this.canEdit = false
            this.$refs.form.resetFields()
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    // 保存编辑
    saveEdit(type) {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (
            this.$moment(doc.formData.PlanStartAt).format("YYYY-MM-DD HH:mm:ss") >=
            this.$moment(doc.formData.PlanEndAt).format("YYYY-MM-DD HH:mm:ss")
          ) {
            doc.$message.warning(this.$t('UI.开始时间必须小于结束时间'));
            return false;
          }
          if (doc.formData.MfgOrderId && (doc.formData.ParentOrderId == doc.formData.MfgOrderId)) {
            doc.$message.warning(this.$t('UI.上级订单不能与当前订单相同'));
            return false;
          }
          donext(type)
        }
      });
      function donext(type) {
        doc.saveSure(type)
      }
    },
    async saveSure(type) {
      let doc = this
      if (type == 'next') {
        if (doc.edit_loading2) {
          return
        }
        doc.edit_loading2 = true
      } else {
        if (doc.edit_loading) {
          return
        }
        doc.edit_loading = true
      }
      if (!doc.formData.MfgOrderId) {
        doc.formData.CreatedBy = doc.$store.state.UserId
        doc.formData.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
        doc.formData.RcdTimeStamp = this.$moment().format("YYYY-MM-DD HH:mm:ss");
        doc.formData.RcdStatus = 100;
      }
      this.formData.ProdOrderNo = ""
      let formData = JSON.parse(JSON.stringify(this.formData))
      if (!formData.BomId) {
        delete formData.BomId
      }
      let url = !doc.formData.MfgOrderId ? "/api/OrderMgmt/CreateMfgOrder" : "/api/OrderMgmt/UpdateMfgOrder"
      doc.$http.post(url, JSON.stringify(formData)).then(res => {
        doc.edit_loading = false
        doc.edit_loading2 = false
        if (res.status == 200) {
          doc.$message.success(doc.$t("UI.保存成功"));
          this.$refs.list0.getData();
          this.$bus.$emit("refreshMfgOrder")
          if (type == 'next') {
            doc.handleAdd()
          } else {
            doc.editVisible = false;
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    //导入提交
    submitImport(excelData) {
      return
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {

        excelData[i].DAQTagServerId = this.DAQTagServerId
        excelData[i].DAQTagServerName = this.DAQTagServerName

        newExcelData.push(excelData[i]);
      }
      var url = "/api/DAQTagItem/CreateList";
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        if (res.success == true) {
          doc.$message.success(this.$t('UI.导入成功'));
          doc.importVisible = false;
          doc.InitData();
        } else {
          doc.$message.error(this.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    },
    //导入
    importExcel() {
      this.importVisible = true;
    },
    handleSync() {
      this.visibleSyncMo = true
    },
    setSyncMO(val) {
      console.log(val)
      if (val.length > 0) {
        this.$refs.syncMo.loadingSync = true
        this.$http.post("/api/kingdee/CreateKingdeeMoList", JSON.stringify(val)).then(res => {
          this.$refs.syncMo.loadingSync = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.同步数据成功'));
            this.visibleSyncMo = false;
            this.$refs.list0.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      } else {
        this.$message.warning(this.$t('UI.请选择同步的数据'));
      }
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
    onReworkSaved() {
      this.getData();
    },
    openCompleteDialog(row) {
      this.currentOrder = row;
      this.complete_loading = false;
      this.completeVisible = true;
      this.completeFormData = {
        ProdCpltOrderDate: today,
        StorageZoneId: 0,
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
          AreaId: this.currentOrder.AreaId || this.getCurrentTabAreaId(),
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
            if (this.$refs.list0) {
              this.$refs.list0.InitData(true);
            } else {
              this.getData();
            }
          } else {
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.complete_loading = false;
        });
      });
    },
    cpltMfgOrder(index, row) {
      this.$confirmCompleteMsg(() => {
        this.$http.get('/api/OrderMgmt/CpltMfgOrder', {
          id: row.MfgOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.完成成功'));
            this.getData();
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
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
  },
}
</script>

<style scoped lang="less">
</style>
