<template>
  <div>
    <div v-if="!formOnly" :class="embedMode ? 'embed-work-order-panel' : 'container'">
      <SearchToolbar v-if="!embedMode" :title="mgmtMode ? $t('UI.工单管理') : $t('UI.生产工单')" v-model:quickValue="activeQuickKeyword" :showColumnSetting="mgmtMode" style="overflow:auto" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template v-if="mgmtMode" #title>
          <div class="view-switch" style="margin-left:12px;">
            <div @click="changeMgmtView('workOrder')" :class="['view-switch__item', { 'is-active': mgmtView==='workOrder' }]">
              {{ $t('UI.工单视图') }}
            </div>
            <div @click="changeMgmtView('cplt')" :class="['view-switch__item', { 'is-active': mgmtView==='cplt' }]">
              {{ $t('UI.报工视图') }}
            </div>
          </div>
        </template>
        <template #filters>
          <template v-if="!mgmtMode || mgmtView==='workOrder'">
            <div style="margin-right:10px;display:flex;align-items:center;">
              <el-checkbox-group v-model="CheckList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
                <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.等待中') }}</el-checkbox>
                <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.待生产') }}</el-checkbox>
                <el-checkbox label="210" class="checkItem-status checkItem-status-green">{{ $t('UI.进行中') }}</el-checkbox>
                <el-checkbox label="220" class="checkItem-status checkItem-status-yellow">{{ $t('UI.已挂起') }}</el-checkbox>
                <el-checkbox label="300" class="checkItem-status checkItem-status-blue">{{ $t('UI.已完工') }}</el-checkbox>
                <el-checkbox label="400" class="checkItem-status checkItem-status-gray">{{ $t('UI.已关闭') }}</el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="t-search-out1" style="width:120px">
              <inventory-select v-model="searchData.ProductId" v-model:keyword="searchData.ProductCode" :filters="filters"></inventory-select>
            </div>
            <div class="t-search-out1" v-if="mgmtMode">
              <el-input v-model="searchData.MfgOrderNo" :placeholder="$t('UI.订单号')" clearable />
            </div>
            <template v-if="!mgmtMode">
              <div class="t-search-out1" style="min-width:110px">
                <el-input v-model="searchData.WorkCenterName" :placeholder="$t('UI.生产中心')" clearable />
              </div>
              <div class="t-search-out1" style="min-width:110px">
                <el-input v-model="searchData.OperationName" :placeholder="$t('UI.工序')" clearable />
              </div>
            </template>
            <div class="t-search-out1">
              <el-date-picker style="width:230px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')">
              </el-date-picker>
            </div>
          </template>
          <template v-else>
            <div style="margin-right:10px;display:flex;align-items:center;">
              <el-checkbox-group v-model="cpltCheckList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
                <el-checkbox label="unreviewed" class="checkItem-status checkItem-status-orange">{{ $t('UI.未审核') }}</el-checkbox>
                <el-checkbox label="reviewed" class="checkItem-status checkItem-status-purple">{{ $t('UI.已审核') }}</el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="t-search-out1" style="width:120px">
              <inventory-select v-model="cpltSearch.ProductId" v-model:keyword="cpltSearch.ProductCode" :filters="filters"></inventory-select>
            </div>
            <div class="t-search-out1">
              <el-input v-model="cpltSearch.MfgOrderNo" :placeholder="$t('UI.订单号')" clearable />
            </div>
            <div class="t-search-out1">
              <el-date-picker style="width:230px" v-model="cpltSearch.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')">
              </el-date-picker>
            </div>
          </template>
        </template>
        <template #actions>
          <template v-if="!mgmtMode">
            <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
            <el-button @click="handleCheckList" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
            <el-button @click="handleUncheckList" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button>
          </template>
          <el-button
            v-if="mgmtMode && mgmtView==='cplt'"
            @click="handleBatchCheckCplt"
            :loading="batchCheckLoading"
            :disabled="DisabledBtn(suffix+'Audit')"
          >{{ $t('UI.批量审核') }}</el-button>
        </template>
      </SearchToolbar>
      <div v-else class="embed-toolbar">
        <!-- <el-checkbox-group v-model="CheckList" class="chart-check" @change="refreshEmbedList">
          <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.等待中') }}</el-checkbox>
          <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.待生产') }}</el-checkbox>
          <el-checkbox label="210" class="checkItem-status checkItem-status-green">{{ $t('UI.进行中') }}</el-checkbox>
          <el-checkbox label="220" class="checkItem-status checkItem-status-yellow">{{ $t('UI.已挂起') }}</el-checkbox>
          <el-checkbox label="400" class="checkItem-status checkItem-status-gray">{{ $t('UI.已关闭') }}</el-checkbox>
        </el-checkbox-group> -->
        <!-- <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        <el-button @click="handleCheckList" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
        <el-button @click="handleUncheckList" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button> -->
      </div>
      <el-tabs v-if="mgmtMode && AreaList.length > 0" v-model="mgmtActiveAreaId" @tab-change="onMgmtAreaTabChange">
        <el-tab-pane v-for="area in AreaList" :key="area.AreaId" :label="area.AreaName" :name="String(area.AreaId)" />
      </el-tabs>
      <div v-show="!mgmtMode || mgmtView==='workOrder'">
        <WorkOrderList
          :WorkOrderTypeList="WorkOrderTypeList"
          :WorkCenterList="WorkCenterList"
          :AreaList="AreaList"
          :type="CheckList"
          :embed-mode="embedMode"
          :fixed-mfg-order-id="embedMode ? fixedMfgOrderId : ''"
          :table-max-height="listTableMaxHeight"
          :show-cplt-expand="mgmtMode"
          :columns="mgmtMode ? workOrderColumns : null"
          v-if="tabClicks.indexOf('0')>-1 && (!mgmtMode || mgmtActiveAreaId)"
          @handleEdit0="handleEdit"
          @handleSplit0="handleSplit"
          @show0="handleShow"
          :searchData0="searchData"
          :inputSearch0="inputSearch"
          ref="list0"
          @updateList="toUpdateList"
          @BindEquip0="BindEquip"
          @changeMoldRow0="changeMoldRow"
          @BindEquipAndMold0="BindEquipAndMold"
          @CpltOrder0="CpltOrder"
        />
      </div>
      <div v-show="mgmtMode && mgmtView==='cplt'">
        <WorkCpltOrderListView
          v-if="mgmtMode && (!AreaList.length || mgmtActiveAreaId)"
          ref="cpltList"
          :search-data="cpltSearch"
          :status-list="cpltCheckList"
          :table-max-height="listTableMaxHeight"
          :columns="cpltColumns"
          @page-change="onCpltPageChange"
          @changed="onCpltChanged"
        />
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" draggable :append-to-body="true" :title="handleType=='split'?$t('UI.拆分工单'):handleType=='rework'?$t('UI.返工'):$t('UI.生产工单')" v-model="editVisible" :close-on-click-modal="false" top="50px">
      <div :style="{maxHeight:$store.state.maxTableHeight+'px',overflow:'auto'}" v-loading="loadingEdit">
        <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
          <el-row>
            <el-col :span="12" v-if="handleType!='rework'">
              <el-form-item :label="$t('UI.工单类型')" prop="WorkOrderType">
                <el-select :disabled="!canEdit" v-model="formData.WorkOrderType" filterable clearable :placeholder="$t('UI.请选择')" @change="changeWorkOrderType">
                  <el-option v-for="item in WorkOrderTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.工单号')" prop="WorkOrderNo">
                <el-input v-model="formData.WorkOrderNo" maxlength="50" style="height:30px;line-height:30px;" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.工单日期')" prop="WorkOrderDate">
                <el-date-picker v-model="formData.WorkOrderDate" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.数量')" prop="Qty">
                <el-input-number :min="0" :max="handleType=='rework'?reworkMaxQty:handleType=='split'?formData.maxQuantity:999999999" :controls="false" v-model="formData.Qty" :disabled="!canEdit" :placeholder="$t('UI.输入数字')">
                </el-input-number>
              </el-form-item>
            </el-col>
            <!-- <el-col :span="12">
              <el-form-item :label="$t('UI.区域')" prop="AreaId">
                <el-select v-model="formData.AreaId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit" @change="changeArea">
                  <el-option v-for="(item, index) in AreaList" :key="index" :value="item.AreaId" :label="item.AreaName"></el-option>
                </el-select>
              </el-form-item>
            </el-col> -->
            <el-col :span="12">
              <el-form-item :label="$t('UI.生产订单')" prop="MfgOrderId">
                <!-- <el-input :placeholder="$t('UI.请选择')" v-model="formData.MfgOrderNO" readonly :disabled="!canEdit||handleType=='split'">
                  <template #append>
                    <el-button @click="showManufacturingOrder" icon="el-icon-search"></el-button>
                  </template>
                </el-input> -->
                <UnscheduledMfgOrderSelect :width="1100" @change="SelectMfgOrder" v-model="formData.MfgOrderId" :name='formData.MfgOrderNo' :disabled="!canEdit||handleType=='split'||handleType=='rework'||embedMode"></UnscheduledMfgOrderSelect>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.生产中心')">
                <el-select v-model="formData.WorkCenterId" filterable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="(item, index) in filterWorkCenter()" :key="index" :value="item.WorkCenterId" :label=" item.WorkCenterName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item :label="$t('UI.产品编码')">
                <el-input v-model="formData.ProductName" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.产品名称')">
                <el-input v-model="formData.ProductName" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.产品规格')">
                <el-input v-model="formData.ProductModelNo" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.工序')" prop="OperationId">
                <el-select v-model="formData.OperationId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="(item, index) in OperationList" :key="index" :value="item.OperationId" :label=" item.OperationName"></el-option>
                </el-select>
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
        <el-tabs v-model="activeNameDtl" v-if="formData.WorkOrderPropItem&&formData.WorkOrderPropItem.length>0">
          <!-- 工单类型下的属性 -->
          <el-tab-pane :label="$t('UI.属性')" name="first">
            <el-table :data="formData.WorkOrderPropItem" :max-height="$store.state.maxTableHeight-400" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header" :loading="loadingTab1">
              <el-table-column prop="WorkOrderPropId" :label="$t('UI.属性名称')">
                <template #default="scope">
                  <el-input v-model="scope.row.WorkOrderPropName" disabled></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="WorkOrderPropValue" :label="$t('UI.属性值')">
                <template #default="scope">
                  <el-select :disabled="!canEdit" v-model="scope.row.WorkOrderPropValue" filterable clearable :placeholder="$t('UI.请选择')" v-if="scope.row.DataSourceType=='SelectItem'" style="width:100%">
                    <el-option v-for="item in scope.row.WorkOrderPropDict" :key="item.WorkOrderPropDictValue" :value="item.WorkOrderPropDictValue" :label="item.WorkOrderPropDictValue"></el-option>
                  </el-select>
                  <div v-else>
                    <!-- 布尔类型 -->
                    <el-checkbox :disabled="!canEdit" v-model="scope.row.WorkOrderPropValue" v-if="scope.row.ValueType==1210" :true-label="'1'" :false-label="'0'" />
                    <!-- Int,Int16,UInt -->
                    <el-input-number v-model="scope.row.WorkOrderPropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1220||scope.row.ValueType==1221||scope.row.ValueType==1222" :precision="0"></el-input-number>
                    <!-- Float -->
                    <el-input-number v-model="scope.row.WorkOrderPropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1230"></el-input-number>
                    <!-- String 1290-->
                    <el-input v-model="scope.row.WorkOrderPropValue" :disabled="!canEdit" v-else></el-input>

                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit('next')" :loading="edit_loading2" v-if="canEdit&&!formData.WorkOrderId&&handleType!='split'&&handleType!='rework'&&!loadingEdit" class="dialog-footer-sure" :disabled="edit_loading">{{ $t('UI.保存并添加下一个') }}</el-button>
          <el-button type="info" @click="saveEdit" :loading="edit_loading" :disabled="edit_loading2" v-if="canEdit&&!loadingEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false;" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 完工报产 -->

    <el-dialog
      class="dialog-small"
      :append-to-body="false"
      :title="$t('UI.报工')"
      v-model="visibleCpltOrder"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formDataCpltOrder"
        :model="formDataCpltOrder"
        label-width="100px"
        :rules="ruleFormCpltOrder"
      >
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
              <el-input v-model="formDataCpltOrder.WorkCenterName" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品编码') + ':'" prop="ProductCode">
              <el-input v-model="formDataCpltOrder.ProductCode" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品名称') + ':'" prop="ProductName">
              <el-input v-model="formDataCpltOrder.ProductName" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品规格') + ':'" prop="ProductModelNo">
              <el-input v-model="formDataCpltOrder.ProductModelNo" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.合格数') + ':'" prop="Qty">
              <el-input-number v-model="formDataCpltOrder.Qty" :min="0">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.不合格数') + ':'" prop="BadQty">
              <el-input-number v-model="formDataCpltOrder.BadQty" :min="0">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.报工人') + ':'" prop="CreatedBy">
              <el-select
                v-model="formDataCpltOrder.CreatedBy"
                filterable
                clearable
                :placeholder="$t('UI.请选择')"
                style="width:100%"
                :loading="cpltReporterLoading"
              >
                <el-option
                  v-for="item in cpltReporterList"
                  :key="item.UserId"
                  :value="item.UserId"
                  :label="formatReporterLabel(item)"
                />
              </el-select>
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
          <el-button type="info" @click="saveEditCpltOrder" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="visibleCpltOrder = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <dialogImport ref="uploadExcel" :loading="uploadExcelLoading" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport>
    <UiColumnSettingDialog
      v-if="mgmtMode"
      ref="colSettingWork"
      :ui-table-code="WORK_ORDER_UI_TABLE_CODE"
      :default-columns="WORK_ORDER_DEFAULT_COLUMNS"
      :has-db-config="workOrderHasDbConfig"
      @saved="onWorkOrderColumnSettingSaved"
    />
    <UiColumnSettingDialog
      v-if="mgmtMode"
      ref="colSettingCplt"
      :ui-table-code="CPLT_UI_TABLE_CODE"
      :default-columns="CPLT_DEFAULT_COLUMNS"
      :has-db-config="cpltHasDbConfig"
      @saved="onCpltColumnSettingSaved"
    />
  </div>
</template>

<script>
import WorkOrderList from "./WorkOrderListScutum";
import WorkCpltOrderListView from "./WorkCpltOrderListView.vue";
import dialogImport from "@/components/common/dialogImport.vue";
import UiColumnSettingDialog from "@/components/common/UiColumnSettingDialog.vue";
import {
  UI_TABLE_CODE as WORK_ORDER_UI_TABLE_CODE,
  DEFAULT_COLUMNS as WORK_ORDER_DEFAULT_COLUMNS,
} from '@/config/uiTable/workOrder'
import {
  UI_TABLE_CODE as CPLT_UI_TABLE_CODE,
  DEFAULT_COLUMNS as CPLT_DEFAULT_COLUMNS,
} from '@/config/uiTable/workCpltOrder'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'
import bus from '@/assets/js/bus'
import moment from 'moment'
let dataStart = moment().add(-1, "days").format("YYYY-MM-DD");
let dataEnd = moment().add(2, "days").format("YYYY-MM-DD");
import { ElMessage } from 'element-plus';
export default {
  name: 'WorkOrder',
  props: {
    embedMode: {
      type: Boolean,
      default: false,
    },
    fixedMfgOrderId: {
      type: [Number, String],
      default: '',
    },
    fixedMfgOrderNo: {
      type: String,
      default: '',
    },
    embedTableMaxHeight: {
      type: Number,
      default: 400,
    },
    formOnly: {
      type: Boolean,
      default: false,
    },
    mgmtMode: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      WORK_ORDER_UI_TABLE_CODE,
      WORK_ORDER_DEFAULT_COLUMNS,
      CPLT_UI_TABLE_CODE,
      CPLT_DEFAULT_COLUMNS,
      workOrderAllColumns: [],
      workOrderColumns: [],
      workOrderHasDbConfig: false,
      cpltAllColumns: [],
      cpltColumns: [],
      cpltHasDbConfig: false,
      mgmtActiveAreaId: '',
      mgmtView: 'workOrder',
      batchCheckLoading: false,
      cpltCheckList: ['unreviewed'],
      cpltSearch: {
        QuickKeyword: '',
        PageIndex: 1,
        PageSize: 50,
        ProductId: '',
        ProductCode: '',
        MfgOrderNo: '',
        DataRangeList: [],
        AreaId: '',
      },
      activeNameSplit: false,
      exportExcelLoading: false,
      uploadExcelLoading: false,
      loadingTab1: false,
      WorkOrderTypeList: [],
      filterWorkOrderType: "",
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      visibleInventory: false,
      loadingERPSync: false,
      handleType: "",
      reworkMaxQty: 0,
      allHeight: 0,
      tabClicks: ["0"],
      fullChartVisible: false,
      firstLoad: true,

      activeName1: "first",
      WorkOrderList1: [],
      WorkOrderList2: [],
      editVisible1: false,
      loadingEditVisible1: false,
      StaffList: [],
      ChangeStaffVisible: false,
      loading_ChangeStaff: false,
      formChangeStaff: {},
      ruleFormChangeStaff: {
        StaffId: [
          { required: false, message: this.$t('UI.请选择人员'), trigger: "change" }
        ]
      },
      WorkShiftList: null,
      MfgOrderTypeList: [],
      WorkShiftListOption: [],
      StaffWorkScheduleList: [],
      edit_loading2: false,
      activeNameCard: "0",
      suffix: 'WOM.WorkOrderMgmt.',
      loadingEdit: false,
      OrderProcessingRecord: [],
      moLoading: false,
      ManufacturingOrderList: [],
      dialogMOVisible: false,
      activeNameDtl: "first",
      ProcessSegmentList: [],
      ManufacturingOrderSelection: "",
      loadingInventory: true,
      list: [], //搜索出来的产品列表
      InventoryLabel: [
        "InventoryCode",
        " [ ",
        "InventoryName",
        " ] "
      ],
      InventoryLabelList: ["InventoryCode", " [ ", "InventoryName", " ] ", " [ ", "InventoryProp", " ] "],
      InventoryInputList: ["InventoryCode", " [ ", "InventoryName", " ] ", " [ ", "InventoryProp", " ] "],
      SelectInventoryLabel: "",
      showType: "list", //chart 图表 。list 列表。
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.生产工单'),
      importVisible: false, //数据导入
      activeNameList: "0",
      OperationList: [],
      searchData: {
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 50,
        DataRangeList: [],
        ProductId: "",
        ProductCode: "",
        AreaId: "",
        WorkCenterId: "",
        OperationName: "",
        WorkOrderNo: "",
        MfgOrderNo: "",
      },
      searchDataChart: {
        PageIndex: 1,
        PageSize: 20,
        DataRangeChart: [dataStart, dataEnd],
        DataRangeChartDay: this.$moment().format("YYYY-MM-DD")
      },
      DataRangeChartStart: "",
      DataRangeChartEnd: "",
      DetailItems: [],
      tableData: [],
      TotalCount2: 0,
      dialogSearch2: {
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: []
      },
      ruleForm: {
        WorkOrderType: [
          { required: true, message: this.$t('UI.请选择工单类型'), trigger: "change" }
        ],
        MfgOrderId: [
          { required: true, message: this.$t('UI.请选择生产订单'), trigger: "change" }
        ],
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        Qty: [
          { required: true, message: this.$t('UI.请填写数量'), trigger: "change" }
        ],
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
        AreaId: [
          { required: true, message: this.$t('UI.请选择区域'), trigger: "change" }
        ],
        WorkOrderDate: [
          { required: true, message: this.$t('UI.请填写工单日期'), trigger: "change" }
        ],
        PlanStartAt: [
          { required: true, message: this.$t('UI.请选择开始时间'), trigger: "change" }
        ],
        PlanEndAt: [
          { required: true, message: this.$t('UI.请选择结束时间'), trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      OrderNO: "",
      ProductId: "",
      inputSearch: "",
      EquipmentList: [],
      AllEquipmentList: [],
      MoldList: [],
      AllMoldList: [],
      ProductionLineList: [],
      ProductionUnitList: [],
      WorkCenterList: [],
      AreaList: [],
      chartData: [],
      InitChartData: null,//用来保存初始的甘特图数据
      resultChartData: [],
      CheckList: ["210", "100", "200", "220", "300", "400"],
      activeNameWorkCenter: "0",
      loadingChart: true,
      newData: [],
      lineHeight: 28,//甘特图条的高度
      columns: [// 可通过此参数配置列。
        { label: this.$t('UI.设备'), prop: "EquipmentName", width: 150 },
        // { label: this.$t('UI.销售单号'), prop: "MOSalesOrderNO", width: 150 },
        // { label: this.$t('UI.产品编码'), prop: "ProductCode", width: 150 },
        // { label: this.$t('UI.产品名称'), prop: "ProductName", width: 150 },
      ],
      CheckPUSourceType: ['1', '2'],//1 设备 ，2 产线
      switchChangePlan: false,
      rightClickItem: {},
      mouseOverItem: {},
      isMouseDown: false,//鼠标点击在上面
      showMouseOverTop: 0,
      showouseOverLeft: 0,
      showMouseOver: false,
      loadingMouseOver: false,
      ListLoaded: false,
      bindEquipmentVisible: false,
      ChangeMoldVisible: false,
      EquipAndMoldVisible: false,
      currentRow: {},
      loading_ChangeEquipment: false,
      loading_ChangeMold: false,
      loading_EquipAndMold: false,
      IsMainBool: false,
      ProcessFlowList: [],
      indexInventory: "",
      visibleCpltOrder: false,
      formDataCpltOrder: {},
      cpltReporterList: [],
      cpltReporterLoading: false,
      ruleFormCpltOrder: {
        WorkOrderNo: [
          { required: true, message: this.$t('UI.请选择工单'), trigger: "change" }
        ],
        WorkCpltOrderDate: [
          { required: true, message: this.$t('UI.请填写报工时间'), trigger: "change" }
        ],
        Qty: [
          { required: true, message: this.$t('UI.请填写合格数'), trigger: "change" }
        ],
        BadQty: [
          { required: true, message: this.$t('UI.请填写不合格数'), trigger: "change" }
        ],
        CreatedBy: [
          { required: true, message: this.$t('UI.请选择报工人'), trigger: "change" }
        ],
      },
      splitFormData: {},
      splitVisible: false,
      oldFormData: {}
    }
  },
  components: { WorkOrderList, WorkCpltOrderListView, dialogImport, UiColumnSettingDialog },
  created() {
    this.$bus.$on("refreshWorkOrderPlanScheduling", this.updateMOList)
  },
  computed: {
    listTableMaxHeight() {
      if (this.embedMode) {
        return this.embedTableMaxHeight
      }
      if (this.mgmtMode && this.AreaList.length > 0) {
        return this.$store.state.maxTableHeight - 54
      }
      return 0
    },
    activeQuickKeyword: {
      get() {
        if (this.mgmtMode && this.mgmtView === 'cplt') {
          return this.cpltSearch.QuickKeyword
        }
        return this.searchData.QuickKeyword
      },
      set(val) {
        if (this.mgmtMode && this.mgmtView === 'cplt') {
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
    this.allHeight = document.documentElement.clientHeight
    this.InitWorkCenterList(); //生产中心
    this.getWorkOrderTypes()
    await this.InitAreaList()
    if (this.mgmtMode) {
      await this.loadAllColumns()
      if (this.AreaList.length > 0) {
        this.mgmtActiveAreaId = String(this.AreaList[0].AreaId)
        this.searchData.AreaId = this.mgmtActiveAreaId
        this.cpltSearch.AreaId = this.mgmtActiveAreaId
      }
      await this.$nextTick()
      if (this.mgmtActiveAreaId && this.$refs.list0) {
        const listRef = this.$refs["list0"];
        listRef.searchData = JSON.parse(JSON.stringify(this.searchData));
        this.$refs.list0.getData()
      }
    } else if (this.embedMode) {
      await this.$nextTick()
      const listRef = this.$refs["list0"];
      listRef.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.list0 && this.$refs.list0.getData();
    } else if (!this.formOnly) {
      const listRef = this.$refs["list0"];
      listRef.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs['list0'].getData();
    }

    this.ListLoaded = true
  },
  beforeUnmount() {
    this.$bus.$off("refreshWorkOrderPlanScheduling", this.updateMOList)
  },

  methods: {
    applyWorkOrderColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(WORK_ORDER_DEFAULT_COLUMNS, this.$t.bind(this))
      this.workOrderAllColumns = mergeColumns(defaults, dbCols || [])
      this.workOrderColumns = sortForTable(this.workOrderAllColumns.filter(c => c.IsVisible !== false))
    },
    applyCpltColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(CPLT_DEFAULT_COLUMNS, this.$t.bind(this))
      this.cpltAllColumns = mergeColumns(defaults, dbCols || [])
      this.cpltColumns = sortForTable(this.cpltAllColumns.filter(c => c.IsVisible !== false))
    },
    async loadWorkOrderColumns() {
      this.applyWorkOrderColumnConfig([])
      this.workOrderHasDbConfig = false
      try {
        const res = await getUiTableColumns(WORK_ORDER_UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, WORK_ORDER_UI_TABLE_CODE)
          this.workOrderHasDbConfig = canReset
          this.applyWorkOrderColumnConfig(columns)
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
      await Promise.all([this.loadWorkOrderColumns(), this.loadCpltColumns()])
    },
    openColumnSetting() {
      if (this.mgmtView === 'cplt') {
        this.$refs.colSettingCplt && this.$refs.colSettingCplt.open(this.cpltAllColumns)
      } else {
        this.$refs.colSettingWork && this.$refs.colSettingWork.open(this.workOrderAllColumns)
      }
    },
    async onWorkOrderColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.workOrderHasDbConfig = false
        this.applyWorkOrderColumnConfig([])
        return
      }
      await this.loadWorkOrderColumns()
    },
    async onCpltColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.cpltHasDbConfig = false
        this.applyCpltColumnConfig([])
        return
      }
      await this.loadCpltColumns()
    },
    refreshEmbedList() {
      if (this.embedMode && this.$refs.list0) {
        this.$refs.list0.getData();
      }
    },

    //工单类型
    getWorkOrderTypes() {
      this.$http.post("/api/OrderMgmt/GetWorkOrderTypeList", "{}").then(res => {
        if (res.status == 200) {
          this.WorkOrderTypeList = res.data;

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },

    changeWorkOrderType() {
      if (this.filterWorkOrderType != this.formData.WorkOrderType) {
        this.formData.WorkOrderPropItem = []
      }
      this.filterWorkOrderType = this.formData.WorkOrderType
      this.getWorkOrderPropItem(this.filterWorkOrderType).then(result => {
        result.forEach(item => {
          item.WorkOrderPropValue = ""
        })
        this.formData.WorkOrderPropItem = result
      })
    },
    SelectMfgOrder(val) {
      // this.formData.OperationId = val.OperationId
      // this.formData.OperationName = val.OperationName
      // this.formData.OperationSn = val.OperationSn
      this.formData.AreaId = val.AreaId
      this.formData.ProductId = val.ProductId
      this.formData.ProductName = val.ProductName
      this.formData.ProductCode = val.ProductCode
      this.formData.ProductModelNo = val.ProductModelNo
      if (!this.formData.Qty) {
        this.formData.Qty = val.UnscheduledQty
      }
      this.formData.MfgOrderNo = val.MfgOrderNo
      this.formData.RoutingId = val.RoutingId
      this.getOperationList()
    },
    flattenRoutingOperations(operations) {
      const result = []
      const seen = new Set()
      const walk = (items) => {
        if (!items || !items.length) {
          return
        }
        items.forEach(item => {
          if (item.OperationId && !seen.has(item.OperationId)) {
            seen.add(item.OperationId)
            result.push({
              OperationId: item.OperationId,
              OperationName: item.OperationName,
            })
          }
          if (item.nodeList && item.nodeList.length) {
            item.nodeList.forEach(batch => walk(batch))
          }
        })
      }
      walk(operations)
      return result
    },
    getOperationList() {
      const productId = this.formData.ProductId
      const routingId = this.formData.RoutingId
      if (!productId) {
        this.OperationList = []
        return Promise.resolve([])
      }
      if (!routingId) {
        this.OperationList = []
        return Promise.resolve([])
      }
      const sortFilter = {
        filterConditions: [
          { FieldName: 'ProductId', FieldValues: [productId], Operator: 'Equals' },
          { FieldName: 'RoutingStatus', FieldValues: ['300'], Operator: 'Equals' },
        ]
      }
      return this.$http.post('/api/ProcessMgmt/GetRoutingList', JSON.stringify(sortFilter)).then(res => {
        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          this.OperationList = []
          return []
        }
        const routingList = res.data.Collection || []
        const routing = routingList.find(a => a.RoutingId == routingId)
        if (!routing) {
          this.OperationList = []
          return []
        }
        return this.$http.get('/api/ProcessMgmt/GetRoutingById?id=' + routing.RoutingId).then(res2 => {
          if (res2.status == 200) {
            const data = res2.data
            this.OperationList = this.flattenRoutingOperations(data.RoutingOperation || [])
          } else {
            this.$message.error(this.resMessage(res2))
            this.OperationList = []
          }
          return this.OperationList
        })
      }).catch(() => {
        this.OperationList = []
        return []
      })
    },
    //设备属性
    getWorkOrderPropItem(filterWorkOrderType) {
      return new Promise(resolve => {
        resolve([])//////
        return//////
        if (!filterWorkOrderType) {
          resolve([])
          return
        }
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "WorkOrderType",
          FieldValues: [filterWorkOrderType],
          Operator: "Equals"
        });
        this.loadingTab1 = true
        sortFilter.filterConditions = filters;
        this.$http.post("/api/WorkOrderPropTmpl/GetWorkOrderProps?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          this.loadingTab1 = false
          if (res.status == 200) {
            let result = res.data.Collection;
            result.forEach(item => {
              item.DataSourceType = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.DataSourceType : ""
              item.ValueType = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.ValueType : ""
              item.IsKey = item.WorkOrderPropTemplate ? item.WorkOrderPropTemplate.IsKey : false
            })
            resolve(result)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },

    clickTab() {
      this.$nextTick(function () {
        if (this.tabClicks.indexOf(this.activeNameList) == -1) {
          this.tabClicks.push(this.activeNameList)
        }
      })
    },
    changeArea() {
      this.formData.WorkCenterId = ""
    },
    getDetailData(row, label) {
      if (row.WorkOrderDetail && row.WorkOrderDetail[0]) {
        return row.WorkOrderDetail[0][label]
      }
    },


    changeEquipmentSure() {
      let doc = this
      this.$refs.formEquipmentChange.validate(valid => {
        if (valid) {
          let type
          let puid
          // if (doc.formDataEquipment.ProductionUnit == 1) {
          type = 1
          puid = doc.formDataEquipment.ProductionUnitId
          // }
          // else if (doc.formDataEquipment.ProductionUnit == 2) {
          //   type = 2
          //   puid = doc.formDataEquipment.ProductionUnitId
          // }
          // else {
          //   if (doc.formDataEquipment.ProductionUnits && this.formDataEquipment.ProductionUnits.length > 0) {
          //     if (this.formDataEquipment.ProductionUnits[0] == 1) {
          //       type = 1
          //       puid = this.formDataEquipment.ProductionUnits[this.formDataEquipment.ProductionUnits.length - 1]
          //     }
          //     if (this.formDataEquipment.ProductionUnits[0] == 2) {
          //       type = 2
          //       puid = this.formDataEquipment.ProductionUnits[this.formDataEquipment.ProductionUnits.length - 1]
          //     }
          //   }
          // }
          this.loading_ChangeEquipment = true
          this.$http.get("/api/OrderMgmt/BoundProductionUnit?id=" + this.currentRow.WorkOrderId + "&type=" + type + "&productionUnitId=" + puid).then(res => {
            this.loading_ChangeEquipment = false
            if (res.status == 200) {
              this.$message.success(this.$t('UI.变更设备成功'))
              this.bindEquipmentVisible = false
              this.toUpdateList()
            } else {
              this.$message.error(this.resMessage(res))
            }
          })
        }
      })
    },
    saveChangeMold() {
      this.$refs["formChangeMold"].validate(valid => {
        if (valid) {
          this.loading_ChangeMold = true
          this.$http.get("/api/OrderMgmt/BindMold?id=" + this.currentRow.WorkOrderId + "&moldId=" + this.formDataChangeMold.MoldId + "&operatorId=" + this.$store.state.UserId).then(res => {
            this.loading_ChangeMold = false
            if (res.status == 200) {
              this.ChangeMoldVisible = false
              this.$message.success(this.$t('UI.绑定模具成功'))
              this.toUpdateList()
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
        }
      })
    },
    saveEquipAndMold() {
      this.$refs["formEquipAndMold"].validate(valid => {
        if (valid) {
          this.loading_EquipAndMold = true
          let url = "/api/OrderMgmt/BindEquipment?id=" + this.formDataEquipAndMold.WorkOrderId + "&equipmentId=" + this.formDataEquipAndMold.EquipmentId + "&operatorId=" + this.$store.state.UserId
          this.$http.get(url).then(res => {
            if (res.status == 200) {
              this.loading_EquipAndMold = false
              this.EquipAndMoldVisible = false
              this.$message.success(this.$t('UI.绑定设备成功'))
              this.toUpdateList()
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
          // if (!this.formDataEquipAndMold.MoldId || this.formDataEquipAndMold.MoldId == "") {
          //   this.formDataEquipAndMold.MoldId = 0
          // }
          // this.$http.get("/api/OrderMgmt/BoundEquipmentAndMold?id=" + this.currentRow.WorkOrderId + "&equipmentId=" + this.formDataEquipAndMold.EquipmentId + "&moldId=" + this.formDataEquipAndMold.MoldId).then(res => {
          //   this.loading_EquipAndMold = false
          //   if (res.status == 200) {
          //     this.EquipAndMoldVisible = false
          //     this.$message.success(this.$t('UI.绑定设备成功'))
          //     this.toUpdateList()
          //   } else {
          //     this.$message.error(this.resMessage(res));
          //   }
          // })
        }
      })
    },
    BindEquip(row) {
      // let doc = this
      // this.currentRow = row
      // this.bindEquipmentVisible = true
      // this.formDataEquipment = {}
      // this.$nextTick(function () {
      //   this.$refs.formEquipmentChange.resetFields();
      // });
      // var url = "/api/OrderMgmt/GetById";
      // doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
      //   if (res.status == 200) {
      //     this.dialogLoading = false
      //     let result = res.data
      //     doc.formDataEquipment = result;
      //     if (doc.formDataEquipment.WorkOrderEquipment.length > 0) {
      //       doc.formDataEquipment.EquipmentId = doc.formDataEquipment.WorkOrderEquipment[0].EquipmentId
      //     }

      //     doc.$http.get("/api/ProcessSegment/GetById", { id: this.formDataEquipment.ProcessSegmentId }).then((res) => {
      //       if (res.status == 200) {
      //         let result = res.data;
      //         if (result.ProcessSegmentProductionEquipment.length > 0) {
      //           doc.EquipmentList = result.ProcessSegmentProductionEquipment
      //         } else {
      //           doc.EquipmentList = doc.AllEquipmentList
      //         }

      //       }
      //     });
      //   } else {
      //     this.$message.error(this.resMessage(res))
      //   }
      // });
    },
    changeMoldRow(row) {
      let doc = this
      this.currentRow = row
      this.ChangeMoldVisible = true
      this.$nextTick(function () {
        this.$refs.formChangeMold.resetFields();
        this.formDataChangeMold = {
          MoldId: row.MoldId ? row.MoldId : "",
        }
      });
      var url = "/api/Process/GetProcessById";
      if (!row.ProcessId) {
        this.MoldList = this.AllMoldList
      } else {
        doc.$http.get(url, { id: row.ProcessId }).then((res) => {
          if (res.status == 200) {
            let result = res.data;
            if (result.ProcessMold.length > 0) {
              this.MoldList = result.ProcessMold
            } else {
              this.MoldList = this.AllMoldList
            }
          }
        });
      }
      // var url = "/api/OrderMgmt/GetById";
      // doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
      //   if (res.status == 200) {
      //     this.dialogLoading = false
      //     let result = res.data
      //     doc.formDataChangeMold = result;
      //     if (doc.formDataChangeMold.WorkOrderMold.length > 0) {
      //       doc.formDataChangeMold.MoldId = doc.formDataChangeMold.WorkOrderMold[0].MoldId
      //     }
      //     doc.$http.get("/api/ProcessSegment/GetById", { id: this.formDataChangeMold.ProcessSegmentId }).then((res) => {
      //       if (res.status == 200) {
      //         let result = res.data;
      //         if (result.ProcessSegmentProductionMold.length > 0) {
      //           doc.MoldList = result.ProcessSegmentProductionMold
      //         } else {
      //           doc.MoldList = doc.AllMoldList
      //         }
      //       }
      //     });
      //   } else {
      //     this.$message.error(this.resMessage(res))
      //   }
      // });
    },
    CpltOrder(row) {
      this.cpltReporterList = []
      this.visibleCpltOrder = true
      const currentUserId = this.$store.state.UserId
      const initData = {
        WorkCpltOrderDate: this.$moment().format("YYYY-MM-DD"),
        WorkOrderNo: row.WorkOrderNo,
        WorkOrderId: row.WorkOrderId,
        ProductId: row.ProductId,
        ProductName: row.ProductName,
        ProductCode: row.ProductCode,
        ProductModelNo: row.ProductModelNo,
        WorkCenterId: row.WorkCenterId,
        WorkCenterName: row.WorkCenterName,
        DeptId: row.DeptId || null,
        CreatedBy: null,
        Qty: undefined,
        BadQty: undefined,
        Memo: ""
      }
      this.formDataCpltOrder = { ...initData }
      this.$nextTick(() => {
        const form = this.$refs.formDataCpltOrder
        if (form && form.resetFields) form.resetFields()
        Object.assign(this.formDataCpltOrder, initData)
        if (form && form.clearValidate) form.clearValidate()
        this.resolveWorkOrderDeptId(row.WorkOrderId, row.DeptId).then((deptId) => {
          this.formDataCpltOrder.DeptId = deptId
          this.loadCpltReporterList(deptId, currentUserId)
        })
      })
    },
    formatReporterLabel(item) {
      if (!item) return ''
      return item.UserName || ''
    },
    resolveWorkOrderDeptId(workOrderId, knownDeptId) {
      if (knownDeptId) return Promise.resolve(knownDeptId)
      if (!workOrderId) return Promise.resolve(null)
      return this.$http.get('/api/OrderMgmt/GetWorkOrderById', { id: workOrderId }).then((res) => {
        if (res.status == 200 && res.data) {
          return res.data.DeptId || null
        }
        return null
      }).catch(() => null)
    },
    loadCpltReporterList(deptId, preferredUserId) {
      this.cpltReporterList = []
      if (!deptId) {
        this.$message.warning(this.$t('UI.该工单未设置部门'))
        this.$nextTick(() => {
          this.$refs.formDataCpltOrder && this.$refs.formDataCpltOrder.clearValidate()
        })
        return
      }
      this.cpltReporterLoading = true
      const sortFilter = {
        filterConditions: [
          { FieldName: 'IsDelete', FieldValues: [false], Operator: 'Equals' },
          { FieldName: 'IsEnable', FieldValues: [true], Operator: 'Equals' },
          { FieldName: 'DeptId', FieldValues: [deptId], Operator: 'Equals' },
        ],
      }
      this.$http.post('/api/SystemMgmt/GetUserList', JSON.stringify(sortFilter)).then((res) => {
        this.cpltReporterLoading = false
        if (res.status !== 200) {
          this.$message.error(this.resMessage(res))
          this.$nextTick(() => {
            this.$refs.formDataCpltOrder && this.$refs.formDataCpltOrder.clearValidate()
          })
          return
        }
        const list = (res.data && res.data.Collection) || []
        this.cpltReporterList = list
        const preferred = preferredUserId || this.$store.state.UserId
        const matched = list.find((u) => String(u.UserId) === String(preferred))
        if (matched) {
          this.formDataCpltOrder.CreatedBy = matched.UserId
        } else if (list.length === 1) {
          this.formDataCpltOrder.CreatedBy = list[0].UserId
        } else {
          this.formDataCpltOrder.CreatedBy = null
        }
        // load 完成后再清校验；此处不能 resetFields，否则会清掉刚赋的 CreatedBy
        this.$nextTick(() => {
          this.$refs.formDataCpltOrder && this.$refs.formDataCpltOrder.clearValidate()
        })
      }).catch(() => {
        this.cpltReporterLoading = false
        this.cpltReporterList = []
        this.$nextTick(() => {
          this.$refs.formDataCpltOrder && this.$refs.formDataCpltOrder.clearValidate()
        })
      })
    },
    saveEditCpltOrder() {
      this.$refs["formDataCpltOrder"].validate(valid => {
        if (valid) {
          let doc = this;
          if (!this.formDataCpltOrder.CreatedBy) {
            this.$message.warning(this.$t('UI.请选择报工人'))
            return
          }
          this.formDataCpltOrder.CreatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss")

          let url1 = "/api/OrderMgmt/CreateWorkCpltOrder"
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(this.formDataCpltOrder)).then(res => {
            if (res.status == 200) {
              this.edit_loading = false
              this.$message.success(doc.$t("UI.保存成功"));
              this.visibleCpltOrder = false;
              const workOrderId = this.formDataCpltOrder.WorkOrderId
              this.getData()
              this.$nextTick(() => {
                const list = this.$refs.list0
                if (list && list.refreshExpandedCplt) {
                  list.refreshExpandedCplt(workOrderId)
                }
              })
              this.$bus.$emit("refreshWorkCpltOrder")
            } else {
              this.edit_loading = false
              this.$message.error(this.resMessage(res));
            }
          }).catch(() => {
            doc.edit_loading = false
          });


        }
      });
    },
    BindEquipAndMold(row) {
      let doc = this
      this.currentRow = row
      this.EquipAndMoldVisible = true

      this.$nextTick(function () {
        this.$refs.formEquipAndMold.resetFields();
        this.formDataEquipAndMold = {
          EquipmentId: row.EquipmentId ? row.EquipmentId : "",
          WorkOrderId: row.WorkOrderId
        }
      });
      if (row.WorkCenterId && (!this.$store.state.SystemSettingArgs || this.$store.state.SystemSettingArgs.EnableProcessManagement == false)) {
        this.EquipmentList = this.AllEquipmentList.filter(a => {
          return a.WorkCenterId == row.WorkCenterId
        })
      } else if (this.$store.state.SystemSettingArgs && this.$store.state.SystemSettingArgs.EnableProcessManagement == true && row.ProcessId) {
        var url = "/api/Process/GetProcessById";
        doc.$http.get(url, { id: row.ProcessId }).then((res) => {
          if (res.status == 200) {
            let result = res.data;
            if (result.ProcessEquipment.length > 0) {
              this.EquipmentList = result.ProcessEquipment
            } else {
              this.EquipmentList = this.AllEquipmentList
            }
            // if (result.ProcessMold.length > 0) {
            //   this.MoldList = result.ProcessMold
            // } else {
            //   this.MoldList = this.AllMoldList
            // }
          }
        });
      } else {
        this.EquipmentList = this.AllEquipmentList
      }

      // var url = "/api/OrderMgmt/GetById";
      // doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
      //   if (res.status == 200) {
      //     this.dialogLoading = false
      //     let result = res.data
      //     doc.formDataEquipAndMold = result;
      //     if (doc.formDataEquipAndMold.WorkOrderEquipment.length > 0) {
      //       doc.formDataEquipAndMold.EquipmentId = doc.formDataEquipAndMold.WorkOrderEquipment[0].EquipmentId
      //     }
      //     if (doc.formDataEquipAndMold.WorkOrderMold.length > 0) {
      //       doc.formDataEquipAndMold.MoldId = doc.formDataEquipAndMold.WorkOrderMold[0].MoldId
      //     }
      //     doc.$http.get("/api/ProcessSegment/GetById", { id: this.formDataEquipAndMold.ProcessSegmentId }).then((res) => {
      //       if (res.status == 200) {
      //         let result = res.data;
      //         if (result.ProcessSegmentProductionMold.length > 0) {
      //           doc.MoldList = result.ProcessSegmentProductionMold
      //         } else {
      //           doc.MoldList = doc.AllMoldList
      //         }
      //         if (result.ProcessSegmentProductionEquipment.length > 0) {
      //           doc.EquipmentList = result.ProcessSegmentProductionEquipment
      //         } else {
      //           doc.EquipmentList = doc.AllEquipmentList
      //         }
      //       }
      //     });
      //   } else {
      //     this.$message.error(this.resMessage(res))
      //   }
      // });
    },
    //刷新新建的工单
    updateMOList() {
      this.toUpdateList(["list0"])
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      if (this.mgmtMode && this.mgmtView === 'cplt') {
        this.cpltSearch.PageIndex = 1
        this.refreshCpltList()
        return
      }
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      if (this.mgmtMode && this.mgmtView === 'cplt') {
        this.cpltSearch.QuickKeyword = ""
      } else {
        this.searchData.QuickKeyword = "";
      }
      this.refreshSearch();
    },
    onMgmtAreaTabChange() {
      this.searchData.AreaId = this.mgmtActiveAreaId
      this.cpltSearch.AreaId = this.mgmtActiveAreaId
      this.searchData.PageIndex = 1
      this.cpltSearch.PageIndex = 1
      if (this.mgmtView === 'cplt') {
        this.refreshCpltList()
      } else {
        this.refreshSearch()
      }
    },
    handleQuickBlurSearch() {
      if (this.mgmtMode && this.mgmtView === 'cplt') {
        this.cpltSearch.ProductId = ""
        this.cpltSearch.ProductCode = ""
        this.cpltSearch.MfgOrderNo = ""
        this.cpltSearch.DataRangeList = []
        this.cpltSearch.AreaId = this.mgmtActiveAreaId || ""
        this.cpltCheckList = []
        this.refreshSearch()
        return
      }
      this.searchData.ProductId = "";
      this.searchData.ProductCode = "";
      this.searchData.WorkCenterId = "";
      this.searchData.WorkCenterName = "";
      this.searchData.OperationName = "";
      this.searchData.WorkOrderNo = "";
      this.searchData.MfgOrderNo = "";
      this.searchData.DataRangeList = [];
      if (this.mgmtMode) {
        this.searchData.AreaId = this.mgmtActiveAreaId || "";
      } else {
        this.searchData.AreaId = "";
      }
      this.CheckList = [];
      this.refreshSearch();
    },
    //重置
    resetSearch() {
      if (this.mgmtMode && this.mgmtView === 'cplt') {
        this.cpltSearch = {
          QuickKeyword: "",
          PageIndex: 1,
          PageSize: 50,
          ProductId: "",
          ProductCode: "",
          MfgOrderNo: "",
          DataRangeList: [],
          AreaId: this.mgmtActiveAreaId || "",
        }
        this.cpltCheckList = ['unreviewed']
        this.refreshSearch()
        return
      }
      this.searchData = {
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 50,
        ProductId: "",
        ProductCode: "",
        AreaId: this.mgmtMode ? (this.mgmtActiveAreaId || "") : "",
        WorkCenterId: "",
        WorkCenterName: "",
        OperationName: "",
        WorkOrderNo: "",
        MfgOrderNo: "",
        // DataRangeList: [dataStart, dataEnd],
        DataRangeList: [],
      };
      this.CheckList = ["210", "100", "200", "220", "300", "400"];
      this.refreshSearch();
    },
    changeMgmtView(type) {
      if (this.mgmtView === type) return
      this.mgmtView = type
      this.$nextTick(() => {
        if (type === 'cplt') {
          this.cpltSearch.AreaId = this.mgmtActiveAreaId || ""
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
    async submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      let type = []
      for (var i = 1; i < excelData.length; i++) {
        if (!type.includes(excelData[i].WorkOrderTypeName)) {
          type.push(excelData[i].WorkOrderTypeName)
        }
      }
      let WorkOrderProps = []
      if (type.length > 1) {

      } else {
        let arr = this.WorkOrderTypeList.filter(a => { return a.DisplayName == excelData[1].WorkOrderTypeName })
        if (arr.length > 0) {
          await this.getWorkOrderPropItem(arr[0].EnumValue).then(res => {
            WorkOrderProps = res
          })
        }
      }
      for (var i = 1; i < excelData.length; i++) {
        if (excelData[i].WorkOrderDate && typeof excelData[i].WorkOrderDate == "number") {
          excelData[i].WorkOrderDate = this.$moment(
            new Date(Math.round((excelData[i].WorkOrderDate - 25569) * 86400 * 1000))
          ).format("YYYY-MM-DD");
        }
        if (excelData[i].PlanStartAt && typeof excelData[i].PlanStartAt == "number") {
          excelData[i].PlanStartAt = this.$moment(
            new Date(Math.round((excelData[i].PlanStartAt - 25569) * 86400 * 1000))
          ).format("YYYY-MM-DD");
        }
        if (excelData[i].PlanEndAt && typeof excelData[i].PlanEndAt == "number") {
          excelData[i].PlanEndAt = this.$moment(
            new Date(Math.round((excelData[i].PlanEndAt - 25569) * 86400 * 1000))
          ).format("YYYY-MM-DD");
        }
        if (type.length > 1) {
          excelData[i].WorkOrderPropItem = []
        } else {
          excelData[i].WorkOrderPropItem = JSON.parse(JSON.stringify(WorkOrderProps))
          excelData[i].WorkOrderPropItem.forEach((item, index) => {
            item.WorkOrderPropValue = excelData[i]['WorkOrderPropValue' + (index + 1)]
          })
        }
        excelData[i].HandleUserId = this.$store.state.UserId
        newExcelData.push(excelData[i]);
      }
      this.uploadExcelLoading = true
      var url = "/api/OrderMgmt/CreateList";
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        this.uploadExcelLoading = false
        if (res.status == 200) {
          doc.$message.success(this.$t('UI.导入成功'));
          doc.importVisible = false;
          doc.getData();
        } else {
          let str = this.resMessage(res)
          ElMessage({
            message: str,
            type: 'error',
            dangerouslyUseHTMLString: true,
          })
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    },
    //导入
    importExcel() {
      this.uploadExcelLoading = false
      this.importVisible = true;
    },
    exportExcel() {
      this.$refs.list0.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.exportExcelLoading = true
      this.$refs.list0.exportExcel().then(() => {
        this.exportExcelLoading = false
      }).catch(() => {
        this.exportExcelLoading = false
      });
    },
    //查询所有状态下的列表数据
    getData() {
      if (this.formOnly) return;
      const listRef = this.$refs["list" + this.activeNameList];
      if (!listRef) return;
      if (this.activeNameList == "0")
        listRef.searchData = JSON.parse(JSON.stringify(this.searchData));
      listRef.getData();
    },
    toUpdateList(arr) {
      if (this.formOnly || !this.$refs.list0) return;
      this.$refs.list0.getData();
    },

    handleCheckList() {
      this.$refs.list0.checkList()

    },
    handleUncheckList() {
      this.$refs.list0.uncheckList()
    },
    handleBatchCheckCplt() {
      const list = this.$refs.cpltList
      if (!list || !list.batchCheck) return
      this.batchCheckLoading = true
      Promise.resolve(list.batchCheck()).finally(() => {
        this.batchCheckLoading = false
      })
    },
    openRework(mfgOrder, maxReviewedQty) {
      this.handleType = 'rework'
      this.reworkMaxQty = maxReviewedQty || 0
      this.canEdit = true
      this.editVisible = true
      this.edit_loading2 = false
      this.edit_loading = false
      this.activeNameDtl = 'first'
      this.$forceUpdate()
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields()
      })
      this.formData = {
        WorkOrderType: 200,
        WorkOrderDate: this.$moment().format('YYYY-MM-DD'),
        MfgOrderId: mfgOrder.MfgOrderId,
        MfgOrderNo: mfgOrder.MfgOrderNo,
        ProductId: mfgOrder.ProductId,
        ProductName: mfgOrder.ProductName,
        ProductCode: mfgOrder.ProductCode,
        ProductModelNo: mfgOrder.ProductModelNo,
        AreaId: mfgOrder.AreaId,
        RoutingId: mfgOrder.RoutingId,
        PlanStartAt: mfgOrder.PlanStartAt
          ? this.$moment(mfgOrder.PlanStartAt).format('YYYY-MM-DD HH:mm:ss')
          : '',
        PlanEndAt: mfgOrder.PlanEndAt
          ? this.$moment(mfgOrder.PlanEndAt).format('YYYY-MM-DD HH:mm:ss')
          : '',
        Memo: '',
      }
      this.filterWorkOrderType = 200
      this.changeWorkOrderType()
      this.getOperationList()
      this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: 1020 }).then(res => {
        if (res.status == 200) {
          this.formData.WorkOrderNo = res.data
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    //添加
    handleAdd() {
      this.handleType = "add"
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading2 = false
      this.edit_loading = false
      this.activeNameDtl = "first"
      this.$forceUpdate();
      this.$nextTick(function () {
        this.$refs.form.resetFields();
      });
      this.formData = {
        WorkOrderDate: this.$moment().format("YYYY-MM-DD"),
        MfgOrderNo: this.embedMode ? (this.fixedMfgOrderNo || "") : "",
        MfgOrderId: this.embedMode ? this.fixedMfgOrderId : "",
        Memo: "",
      };
      this.OperationList = []
      if (this.WorkOrderTypeList.length == 1) {
        this.formData.WorkOrderType = this.WorkOrderTypeList[0].EnumValue
        this.changeWorkOrderType()
      }
      var url = "/api/SystemMgmt/GetOrderNo";
      this.$http.get(url, { orderType: 1020 }).then(res => {
        if (res.status == 200) {
          this.formData.WorkOrderNo = res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    //拆分
    handleSplit(index, row) {
      this.handleType = "split"
      this.canEdit = true;
      this.editVisible = true;
      this.loadingEdit = true
      this.edit_loading2 = false
      this.edit_loading = false
      this.activeNameDtl = "first"
      this.$forceUpdate();
      this.$nextTick(function () {
        this.$refs.form.resetFields();
      });

      this.getById(index, row, "split").then(res => {
        this.oldFormData = JSON.parse(JSON.stringify(res))
        this.formData.Qty = this.formData.Qty - this.formData.ReviewedCpltQty >= 0 ? this.formData.Qty - this.formData.ReviewedCpltQty : 0
        this.formData.maxQuantity = this.formData.Qty
        this.formData.WorkOrderDate = this.$moment().format("YYYY-MM-DD")
        // 拆分保持原工单开始/结束时间
        var url = "/api/SystemMgmt/GetOrderNo"
        this.$http.get(url, { orderType: 1020 }).then(res1 => {
          if (res1.status == 200) {
            let OrderNO = res1.data;
            this.formData.WorkOrderNo = OrderNO
          } else {
            this.$message.error(this.resMessage(res1));
          }
        })
      })

    },
    //查看
    handleShow(index, row) {
      this.canEdit = false;
      this.IsSplit = false
      this.loadingEdit = true
      // this.activeNameDtl = "orderProcessing";
      // this.GetOrderProcessingRecord(row.WorkOrderId);
      this.getById(index, row, "show");
    },
    GetOrderProcessingRecord(WorkOrderId) {
      var doc = this;
      var url = "/api/OrderProcessingRecord/GetList";
      var sortFilter = {};
      sortFilter.sortConditions = [{ FieldName: "OperateDateTime", Operator: "DESC" }]
      var filters = [];
      filters.push({
        FieldName: "OrderId",
        FieldValues: [WorkOrderId],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "OrderType",
        FieldValues: ["WorkOrder"],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.OrderProcessingRecord = res.data.Collection;
        }
      });
    },
    // // 编辑操作
    handleEdit(index, row) {
      this.loadingEdit = true
      this.handleType = "edit"
      this.formData.WorkOrderId = row.WorkOrderId
      this.canEdit = true;
      this.activeNameDtl = "first"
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
        var url = "/api/OrderMgmt/GetWorkOrderById";

        // this.MoldList = this.AllMoldList
        doc.$http.get(url, { id: row.WorkOrderId }).then(res => {
          this.loadingEdit = false
          if (res.status == 200) {
            this.dialogLoading = false
            let data = res.data
            doc.formData = data;
            this.getOperationList()
            if (!doc.formData.AreaId) {
              delete doc.formData.AreaId
            }
            if (!doc.formData.WorkCenterId) {
              delete doc.formData.WorkCenterId
            }
            this.filterWorkOrderType = doc.formData.WorkOrderType
            this.getWorkOrderPropItem(this.filterWorkOrderType).then(result => {
              if (!doc.formData.WorkOrderPropItem) {
                return
              }
              doc.formData.WorkOrderPropItem.forEach(a => {
                a.WorkOrderPropId = parseInt(a.WorkOrderPropId)
                let obj = result.find(b => {
                  return a.WorkOrderPropId == b.WorkOrderPropId
                })
                if (obj) {
                  a.IsKey = obj.IsKey
                  a.DataSourceType = obj.DataSourceType
                  a.ValueType = obj.ValueType
                  a.WorkOrderPropDict = obj.WorkOrderPropDict
                }
              })

            })

            doc.formData.PlanStartAt = doc
              .$moment(doc.formData.PlanStartAt)
              .format("YYYY-MM-DD HH:mm:ss");
            doc.formData.PlanEndAt = doc
              .$moment(doc.formData.PlanEndAt)
              .format("YYYY-MM-DD HH:mm:ss");
            resolve(res.data)
          } else {
            this.canEdit = false
            this.$refs.form.resetFields()
            this.dialogLoading = false
            this.OrderProcessingRecord = []
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    guid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
        c
      ) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },
    // 保存编辑
    saveEdit(type) {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (doc.handleType == 'rework') {
            if (doc.reworkMaxQty <= 0) {
              doc.$message.warning(doc.$t('UI.该订单暂无已确认完工数量'))
              return false
            }
            if (doc.formData.Qty > doc.reworkMaxQty) {
              doc.$message.warning(doc.$t('UI.数量不能超过已确认完工数量'))
              return false
            }
          }
          if (
            this.$moment(doc.formData.PlanStartAt).format(
              "YYYY-MM-DD HH:mm:ss"
            ) >=
            this.$moment(doc.formData.PlanEndAt).format("YYYY-MM-DD HH:mm:ss")
          ) {
            doc.$message.warning(this.$t('UI.开始日期必须小于结束日期'));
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

      doc.formData.CreatedBy = doc.$store.state.UserId;
      doc.formData.CreatedAt = this.$moment().format(
        "YYYY-MM-DD HH:mm:ss"
      );
      // doc.formData.WorkOrderStatus = 100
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
      let saveData;
      let url;
      if (this.handleType == "split") {
        url = "/api/OrderMgmt/splitWorkOrder"
        delete this.formData.WorkOrderId
        let newQty = this.oldFormData.Qty - this.formData.Qty
        this.oldFormData.Qty = newQty <= 0 ? 0 : newQty
        this.oldFormData.AreaId = this.oldFormData.AreaId ? this.oldFormData.AreaId : 0
        this.oldFormData.WorkCenterId = this.oldFormData.WorkCenterId ? this.oldFormData.WorkCenterId : 0
        saveData = JSON.parse(JSON.stringify(this.formData))
        saveData.AreaId = saveData.AreaId ? saveData.AreaId : 0
        saveData.WorkCenterId = saveData.WorkCenterId ? saveData.WorkCenterId : 0
        saveData = [this.oldFormData, saveData]
        console.log(this.oldFormData)
      } else {
        saveData = JSON.parse(JSON.stringify(this.formData))
        saveData.AreaId = saveData.AreaId ? saveData.AreaId : 0
        saveData.WorkCenterId = saveData.WorkCenterId ? saveData.WorkCenterId : 0
        url = !doc.formData.WorkOrderId ? "/api/OrderMgmt/CreateWorkOrder" : "/api/OrderMgmt/UpdateWorkOrder"
      }
      // let saveData = this.handleType == "split" ? [this.formData] : this.formData

      // this.formData.BindingGuid = this.handleType == "split" ? this.guid() : this.formData.BindingGuid ? this.formData.BindingGuid : this.guid()//拆分的時候，重新生成guid

      doc.$http.post(url, JSON.stringify(saveData)).then(res => {
        doc.edit_loading = false
        doc.edit_loading2 = false
        if (res.status == 200) {
          this.$bus.$emit("refreshWorkOrder")
          doc.$message.success(doc.$t("UI.保存成功"));
          if (doc.formOnly && (doc.handleType == 'rework' || doc.handleType == 'split')) {
            doc.editVisible = false
            if (doc.handleType == 'rework') doc.$emit('rework-saved', doc.formData.MfgOrderId)
            else doc.$emit('split-saved')
            return
          }
          if (doc.$refs.list0) {
            doc.$refs.list0.InitData();
          }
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

    //删除
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.WorkOrderDetail.splice(index, 1);
      });
    },
    addDetail() {
      let d = {
        ProductId: "",
        Quantity: null,
        CavityCount: "",
        ProductMaterial: '',
        ProductRequirement: '',
        Memo: "",
        OrderNO: this.formData.OrderNO + "-" + (this.formData.WorkOrderDetail.length + 1)
      }
      this.formData.WorkOrderDetail.push(d)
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
            resolve()
          } else {
            resolve()
          }
        }).catch(() => resolve());
      })

    },
    //生产中心
    InitWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = res.data.Collection;

        }
      });
    },
    filterWorkCenter() {
      if (this.formData.AreaId) {
        let arr = this.WorkCenterList.filter(a => {
          return a.AreaId == this.formData.AreaId
        })
        return arr
      } else {
        return this.WorkCenterList
      }
    },
    filterWorkCenterSearch() {
      if (this.searchData.AreaId) {
        let arr = this.WorkCenterList.filter(a => {
          return a.AreaId == this.searchData.AreaId
        })
        return arr
      } else {
        return []
      }

    }

  },
}
</script>

<style scoped>
.embed-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
.embed-work-order-panel {
  padding: 0 8px 8px;
  max-height: 520px;
  overflow: hidden;
}
</style>
