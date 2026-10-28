<template>
  <div v-dialogDrag :class="{ 'insp-order-embed': embedMode }">
    <div v-if="!embedMode" class="container">
      <SearchToolbar :title="title" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="enableColumnSetting" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #title>
          <div v-if="InspOrderStatusList.length" class="view-switch" style="margin-left:12px;">
            <div
              :class="['view-switch__item', { 'is-active': isStatusFilterActive(STATUS_FILTER_ALL) }]"
              @click="toggleStatusFilter(STATUS_FILTER_ALL)"
            >
              {{ $t('UI.全部') }}
              <span v-if="getStatusTabCount(STATUS_FILTER_ALL) > 0" class="insp-status-tab-badge">{{ getStatusTabCount(STATUS_FILTER_ALL) }}</span>
            </div>
            <div
              v-for="item in InspOrderStatusList"
              :key="item.EnumValue"
              :class="['view-switch__item', { 'is-active': isStatusFilterActive(item.EnumValue) }]"
              @click="toggleStatusFilter(item.EnumValue)"
            >
              {{ item.DisplayName }}
              <span v-if="getStatusTabCount(item.EnumValue) > 0" class="insp-status-tab-badge">{{ getStatusTabCount(item.EnumValue) }}</span>
            </div>
          </div>
        </template>
        <template #filters>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.InventoryId" v-model:keyword="searchData.InventoryCode" :filters="InventoryFilters" :placeholder="$t('UI.产品')"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspOrderNo" :placeholder="$t('UI.单据号')" clearable />
          </div>
          <div v-if="isIpqcWorkOrderMode || isFqc" class="t-search-out1">
            <el-input v-model="searchData.MfgOrderNo" :placeholder="$t('UI.订单号')" clearable />
          </div>
          <div v-if="isIpqcWorkOrderMode || isFqc" class="t-search-out1">
            <el-input v-model="searchData.BatchNo" :placeholder="$t('UI.批次')" clearable />
          </div>
          <div v-if="isIpqcWorkOrderMode || isFqc" class="t-search-out1">
            <el-select v-model="searchData.InspResult" clearable filterable :placeholder="$t('UI.检测结果')" style="width:140px">
              <el-option
                v-for="item in InspOrderResultOptions"
                :key="item.EnumValue"
                :label="item.DisplayName"
                :value="item.EnumValue"
              />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate"></el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
          <el-button
            v-if="isPatrolMode"
            class="add-action-btn"
            :disabled="DisabledBtn(suffix+'Export')"
            @click="handleExport"
          >{{ $t('UI.导出') }}</el-button>
          <el-button
            v-if="isFirstArticleMode"
            :disabled="DisabledBtn(suffix+'Edit')"
            @click="openWhiteSetting"
          >{{ $t('UI.免检设置') }}</el-button>
          <el-button
            v-if="isIpqcWorkOrderMode"
            :loading="batchCheckLoading"
            :disabled="DisabledBtn(suffix+'Audit')"
            @click="batchCheck"
          >{{ $t('UI.批量审核') }}</el-button>
        </template>
      </SearchToolbar>

      <el-tabs v-if="AreaList.length > 0" v-model="activeAreaTab" class="area-tabs" @tab-change="onAreaTabChange">
        <el-tab-pane
          v-for="item in AreaList"
          :key="item.AreaId"
          :label="item.AreaName"
          :name="String(item.AreaId)"
        ></el-tab-pane>
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table
          ref="multipleTable"
          :height="tableHeight"
          :data="tableData"
          border
          header-cell-class-name="table-header"
          v-loading="loading"
          :row-class-name="getInspRowClassName"
          :row-key="isIpqcWorkOrderMode ? 'InspOrderId' : undefined"
          @selection-change="handleSelectionChange"
        >
          <el-table-column
            v-if="isIpqcWorkOrderMode"
            type="selection"
            width="45"
            align="center"
            :selectable="(row) => CheckVisiable(row)"
          />
          <template v-if="enableColumnSetting">
            <el-table-column v-for="col in columns" :key="col.ColumnCode" :prop="col.ColumnCode" :label="col.ColumnDisplayName" :min-width="widthToMinPx(col.ColumnWidth)" :align="alignToEl(col.AlignMode)" header-align="center" :fixed="freezeToEl(col.FreezeMode) || undefined">
              <template #default="{ row }">
                <div v-if="col.cellType === 'inspOrderStatus'" :class="getStatusTagClass(row.InspOrderStatus)" class="tag-status">{{ getInspOrderStatusText(row.InspOrderStatus) }}</div>
                <template v-else-if="col.cellType === 'inspOrderResult'">
                  <template v-if="isFqc">
                    <span v-if="isFqcBeforeJudge(row)" class="tag-status tag-status-gray">{{ getInspOrderResultText(0) }}</span>
                    <div v-else :class="['tag-status', getFqcResultClass(row.InspResult)]">{{ getInspOrderResultText(row.InspResult) }}</div>
                  </template>
                  <div v-else-if="getInspOrderResultText(row.InspResult)" :class="['tag-status', getInspOrderResultClass(row.InspResult)]">{{ getInspOrderResultText(row.InspResult) }}</div>
                </template>
                <template v-else-if="col.cellType === 'sipVersion'">
                  <span v-if="shouldShowSipVersion(row)">{{ row.SipVersion || '-' }}</span>
                  <span v-else-if="hasSip(row)" class="sip-action-link" @click="onSipVersionAction(row)">{{ $t('UI.发布') }}</span>
                  <span v-else class="sip-action-link" @click="onSipVersionAction(row)">{{ $t('UI.创建SIP') }}</span>
                </template>
                <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
              </template>
            </el-table-column>
          </template>
          <template v-else>
            <el-table-column prop="InspOrderNo" :label="$t('UI.单据号')" min-width="130" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InspOrderDate" :label="$t('UI.质检日期')" width="110" :formatter="DateTimeFormat"></el-table-column>
            <el-table-column prop="InspOrderStatus" :label="$t('UI.状态')" width="90">
              <template #default="{row}">
                <div :class="getStatusTagClass(row.InspOrderStatus)" class="tag-status">{{ getInspOrderStatusText(row.InspOrderStatus) }}</div>
              </template>
            </el-table-column>
            <el-table-column v-if="showSourceField" prop="SourceOrderNo" :label="$t('UI.生产订单')" min-width="130" show-overflow-tooltip></el-table-column>
            <el-table-column v-if="isIpqcWorkOrderMode || isFqc" prop="MfgOrderNo" :label="$t('UI.订单号')" min-width="130" show-overflow-tooltip></el-table-column>
            <el-table-column v-if="isIpqcWorkOrderMode || isFqc" prop="AreaName" :label="$t('UI.区域')" min-width="100" show-overflow-tooltip></el-table-column>
            <el-table-column v-if="isIpqcWorkOrderMode" prop="MachineNo" :label="$t('UI.机台号')" min-width="100" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InventoryCode" :label="$t('UI.产品编码')" min-width="120" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InventoryName" :label="$t('UI.产品名称')" min-width="120" show-overflow-tooltip></el-table-column>
            <el-table-column prop="BatchNo" :label="$t('UI.批次')" min-width="100" show-overflow-tooltip></el-table-column>
            <el-table-column prop="Qty" :label="$t('UI.数量')" width="100"></el-table-column>
            <el-table-column prop="QualifiedQty" :label="$t('UI.合格数量')" width="100"></el-table-column>
            <el-table-column prop="SipName" :label="$t('UI.SIP名称')" min-width="120" show-overflow-tooltip></el-table-column>
            <el-table-column v-if="isIpqcWorkOrderMode" :label="$t('UI.SIP版本')" width="100" align="center" header-align="center">
              <template #default="{ row }">
                <span v-if="shouldShowSipVersion(row)">{{ row.SipVersion || '-' }}</span>
                <span v-else-if="hasSip(row)" class="sip-action-link" @click="onSipVersionAction(row)">{{ $t('UI.发布') }}</span>
                <span v-else class="sip-action-link" @click="onSipVersionAction(row)">{{ $t('UI.创建SIP') }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="InspResult" :label="$t('UI.检测结果')" width="90" align="center">
              <template #default="{row}">
                <div v-if="getInspOrderResultText(row.InspResult)" :class="['tag-status', getInspOrderResultClass(row.InspResult)]">{{ getInspOrderResultText(row.InspResult) }}</div>
              </template>
            </el-table-column>
          </template>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)">{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CreateVisiable(row)" @click="handleCreate($index, row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.创建') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ReferenceVisiable(row)" @click="handleReference($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.引用') }}</el-button>
                  <el-button text class="main-operation-button" v-show="JudgeUnqualifiedVisiable(row)" @click="handleJudgeUnqualified($index, row)" :disabled="DisabledBtn(suffix+'Judge')">{{ $t('UI.判定不合格') }}</el-button>
                  <el-button text class="main-operation-button" v-show="InspectVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.检验') }}</el-button>
                  <el-button text class="main-operation-button" v-show="JudgeVisiable(row)" @click="handleJudge($index, row)" :disabled="DisabledBtn(suffix+'Judge')">{{ $t('UI.判定') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnJudgeVisiable(row)" @click="handleUnJudge($index, row)" :disabled="DisabledBtn(suffix+'UnJudge')">{{ $t('UI.取消判定') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                  <el-button text class="main-operation-button" v-show="FirstArticleExportVisiable(row)" @click="handleFirstArticleExport($index, row)" :disabled="DisabledBtn(suffix+'Export')">{{ $t('UI.导出') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="font-size:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-if="isIpqcWorkOrderMode || isFqc" class="list-footer-bar">
        <div class="list-summary">
          <span>{{ $t('UI.合格笔数') }}：{{ listSummary.qualifiedCount }}</span>
          <span>{{ $t('UI.不合格笔数') }}：{{ listSummary.unqualifiedCount }}</span>
          <span>{{ $t('UI.合格率') }}：{{ listSummary.passRateText }}</span>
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

    <!-- 新增 Step1 -->
    <el-dialog :class="isFqc ? 'dialog-small insp-order-step-dialog' : 'dialog-mini insp-order-step-dialog'" :title="isCreateFromWait ? $t('UI.创建') : $t('UI.新增')" v-model="step1Visible" :close-on-click-modal="false" top="5vh">
      <el-form ref="step1Form" :model="addForm" label-width="110px" :rules="isFqc ? fqcStep1Rules : step1Rules">
        <el-row v-if="isFqc">
          <el-col :span="12">
            <el-form-item :label="$t('UI.单据号')" prop="InspOrderNo">
              <el-input v-model="addForm.InspOrderNo" disabled :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.单据日期')" prop="InspOrderDate">
              <el-date-picker v-model="addForm.InspOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" style="width:100%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.选择订单')" prop="SourceId">
              <MfgOrderSelect
                ref="mfgOrderSelect"
                v-model="addForm.SourceId"
                :name="addForm.ErpMfgOrderNo"
                :width="1100"
                :placeholder="$t('UI.请选择')"
                :filter-items="mfgOrderFilterItems"
                :filters="fqcMfgOrderFilters"
                :default-area-id="lockWorkOrderArea ? Number(activeAreaTab) : null"
                :area-disabled="lockWorkOrderArea"
                @change="onMfgOrderChange"
              ></MfgOrderSelect>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品编码')" prop="InventoryId">
              <inventory-select v-model="addForm.InventoryId" :name="addForm.InventoryCode" :disabled="!!addForm.SourceId" :filters="InventoryFilters" :placeholder="$t('UI.请选择')" @change="onInventoryChange"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.批次')">
              <el-input v-model="addForm.BatchNo" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.ERP剩余量')">
              <el-input
                :model-value="erpRemainDisplay"
                disabled
                :class="{ 'erp-qty-error': erpQtyFailed }"
              ></el-input>
            </el-form-item>
            <!-- <el-form-item :label="$t('UI.产品名称')">
              <el-input :model-value="addForm.InventoryName" disabled :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item> -->
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.合格数量')" prop="FqcQualifiedQty">
              <el-input-number v-model="addForm.FqcQualifiedQty" :min="0" :controls="false" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.不合格数量')" prop="FqcUnqualifiedQty">
              <el-input-number v-model="addForm.FqcUnqualifiedQty" :min="0" :controls="false" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input v-model="addForm.Memo" type="textarea" :rows="2" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <template v-else>
        <el-form-item :label="$t('UI.单据号')" prop="InspOrderNo">
          <el-input v-model="addForm.InspOrderNo" disabled :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.单据日期')" prop="InspOrderDate">
          <el-date-picker v-model="addForm.InspOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" style="width:100%"></el-date-picker>
        </el-form-item>
        <el-form-item v-if="showSourceField" :label="$t('UI.选择工单')" prop="SourceId">
          <WorkOrderSelect
            v-if="isIpqc"
            ref="workOrderSelect"
            v-model="addForm.SourceId"
            :name="addForm.WorkOrderNo"
            :width="1100"
            :placeholder="$t('UI.请选择')"
            label-field="WorkOrderNo"
            :filter-items="workOrderFilterItems"
            :default-area-id="lockWorkOrderArea ? Number(activeAreaTab) : null"
            :area-disabled="lockWorkOrderArea"
            @change="onWorkOrderChange"
          ></WorkOrderSelect>
          <ProdCpltOrderSelect v-else v-model="addForm.SourceId" :name="addForm.WorkOrderNo" :width="1100" :placeholder="$t('UI.请选择')" :filter-items="prodCpltOrderFilterItems" @change="onProdCpltOrderChange"></ProdCpltOrderSelect>
        </el-form-item>
        <el-form-item :label="$t('UI.订单号')">
          <el-input v-model="addForm.ErpMfgOrderNo" disabled :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.产品')" prop="InventoryId">
          <inventory-select v-model="addForm.InventoryId" :name="addForm.InventoryCode" :disabled="!!addForm.SourceId" :filters="InventoryFilters" :placeholder="$t('UI.请选择')" @change="onInventoryChange"></inventory-select>
        </el-form-item>
          <el-form-item :label="$t('UI.检验类型')">
            <el-input :model-value="inspTypeDisplay" disabled></el-input>
          </el-form-item>
          <el-form-item :label="$t('UI.SIP规程')" prop="SipId">
            <el-select v-model="addForm.SipId" filterable clearable :disabled="!addForm.InventoryId" :placeholder="$t('UI.请选择')" style="width:100%" @change="onSipChange">
              <el-option v-for="item in SipList" :key="item.SipId" :value="item.SipId" :label="formatSipOption(item)"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="isIpqcWorkOrderMode" :label="$t('UI.机台号')">
            <el-input v-model="addForm.MachineNo" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
          </el-form-item>
          <el-form-item v-if="isIpqcWorkOrderMode" :label="$t('UI.技术员')">
            <el-select v-model="addForm.Technician" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
              <el-option v-for="item in TechnicianList" :key="item.code" :value="item.code" :label="item.name"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="isIpqcWorkOrderMode" :label="$t('UI.工单数量')">
            <el-input :model-value="addForm.WorkOrderQty" disabled></el-input>
          </el-form-item>
          <el-form-item :label="$t('UI.样本数量')" prop="Qty">
            <el-input-number v-model="addForm.Qty" :min="1" :controls="false" style="width:100%"></el-input-number>
          </el-form-item>
        <el-form-item :label="$t('UI.批次')">
          <el-input v-model="addForm.BatchNo" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
          <el-form-item :label="$t('UI.送样员')">
            <UserSelect v-model="addForm.GeneratedBy" :name="addForm.GeneratedByName" :placeholder="$t('UI.请选择')" @change="onGeneratedByChange"></UserSelect>
          </el-form-item>
          <el-form-item :label="$t('UI.送样时间')">
            <el-date-picker v-model="addForm.GeneratedAt" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" style="width:100%"></el-date-picker>
          </el-form-item>
        <el-form-item :label="$t('UI.备注')">
          <el-input v-model="addForm.Memo" type="textarea" :rows="2" maxlength="200" :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        </template>
      </el-form>
      <el-tabs v-if="isFqc && fqcAddUnqualifiedQty > 0" v-model="fqcDefectTabActive">
        <el-tab-pane :label="$t('UI.不良原因及数量')" name="defect">
          <el-table :data="fqcDefectRows" border class="table" header-cell-class-name="table-header">
            <el-table-column type="index" :label="$t('UI.序号')" width="80" align="center"></el-table-column>
            <el-table-column :label="$t('UI.不良原因')" min-width="240">
              <template #default="scope">
                <el-select v-model="scope.row.DefectId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%" @change="onFqcDefectChange(scope.row, $event)">
                  <el-option v-for="d in DefectList" :key="d.DefectId" :value="d.DefectId" :label="formatDefectOption(d)"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.数量')" width="140">
              <template #default="scope">
                <el-input-number v-model="scope.row.Quantity" :min="1" :controls="false" :placeholder="$t('UI.输入数字')" style="width:100%"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column align="center" width="60">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addFqcDefectRow"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.删除')" placement="right">
                  <el-button circle class="ItemBtn" icon="el-icon-delete" @click="removeFqcDefectRow(scope.$index)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button v-if="isFqc" type="info" class="dialog-footer-sure" :loading="fqcSaving" @click="saveFqcOrder">{{ $t('UI.确定') }}</el-button>
          <el-button v-else type="info" class="dialog-footer-sure" @click="goStep2">{{ $t('UI.下一步') }}</el-button>
          <el-button class="dialog-footer-cancel" @click="step1Visible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新增 Step2 -->
    <el-dialog class="dialog-small insp-order-step-dialog" :title="$t('UI.质检明细')" v-model="step2Visible" :close-on-click-modal="false" top="5vh">
      <el-form label-width="110px">
        <el-form-item :label="$t('UI.选择项目')">
          <el-table
            v-if="remainingSipItems.length"
            ref="itemSelectTable"
            :data="remainingSipItems"
            max-height="600"
            border
            size="small"
            class="item-select-table"
            @selection-change="onItemSelectionChange"
          >
            <el-table-column type="selection" width="42" align="center" />
            <el-table-column prop="InspItemName" :label="$t('UI.项目')" min-width="100" show-overflow-tooltip>
              <template #default="{ row }">
                <span>{{ row.InspItemName }}</span>
                <span v-if="!isRiskItem(row)" class="optional-insp-tag">（{{ $t('UI.非必检') }}）</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.值类型')" width="90" show-overflow-tooltip>
              <template #default="{ row }">{{ getValueTypeText(row.ValueType) }}</template>
            </el-table-column>
            <el-table-column :label="$t('UI.标准值')" width="80" align="center">
              <template #default="{ row }">{{ formatItemLimit(row, 'NominalValue') }}</template>
            </el-table-column>
            <el-table-column label="USL" width="80" align="center">
              <template #default="{ row }">{{ formatItemLimit(row, 'UslValue') }}</template>
            </el-table-column>
            <el-table-column label="LSL" width="80" align="center">
              <template #default="{ row }">{{ formatItemLimit(row, 'LslValue') }}</template>
            </el-table-column>
          </el-table>
          <div v-if="!remainingSipItems.length" class="item-empty">{{ allItemsStaged ? $t('UI.已选择全部项目') : $t('UI.暂无数据') }}</div>
        </el-form-item>
        <el-form-item :label="$t('UI.检测数量')">
          <el-input-number v-model="batchQty" :min="1" :controls="false" style="width:100%"></el-input-number>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button v-if="showContinueBtn" type="info" class="dialog-footer-sure" :loading="edit_loading" @click="stageCurrentBatch">{{ $t('UI.继续') }}</el-button>
          <el-button v-if="showSaveBtn" type="info" class="dialog-footer-sure" :loading="edit_loading" @click="finishAndSave">{{ $t('UI.保存') }}</el-button>
          <el-button class="dialog-footer-cancel" @click="step2Visible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 首件检待检：引用已判定/已审核明细 -->
    <el-dialog v-if="isFirstArticleMode" class="dialog-large" :title="$t('UI.引用')" v-model="referenceVisible" :close-on-click-modal="false" top="8vh">
      <div class="reference-filters">
        <div class="reference-filter-item is-date">
          <el-date-picker v-model="referenceDateRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" clearable></el-date-picker>
        </div>
        <div class="reference-filter-item is-product">
          <inventory-select
            v-model="referenceInventoryId"
            v-model:keyword="referenceInventoryCode"
            :filters="InventoryFilters"
            :placeholder="$t('UI.产品')"
          />
        </div>
        <div class="reference-filter-item is-machine">
          <el-select v-model="referenceMachineNo" clearable filterable :placeholder="$t('UI.机台号')">
            <el-option
              v-for="item in referenceMachineOptions"
              :key="item.WorkCenterCode"
              :label="item.WorkCenterCode"
              :value="item.WorkCenterCode"
            ></el-option>
          </el-select>
        </div>
        <el-button @click="searchReferenceList">{{ $t('UI.查询') }}</el-button>
      </div>
      <el-table
        :data="referenceRows"
        border
        height="420"
        highlight-current-row
        header-cell-class-name="table-header"
        v-loading="referenceLoading || referenceApplying"
        @current-change="onReferenceCurrentChange"
        @row-dblclick="onReferenceRowDblclick"
      >
        <el-table-column width="48" align="center">
          <template #default="{ row }">
            <el-radio class="reference-radio" v-model="referenceSelectedId" :label="row.InspOrderId"></el-radio>
          </template>
        </el-table-column>
        <el-table-column prop="InspOrderNo" :label="$t('UI.单据号')" min-width="130" show-overflow-tooltip></el-table-column>
        <el-table-column prop="InspOrderDate" :label="$t('UI.质检日期')" width="110" :formatter="DateTimeFormat"></el-table-column>
        <el-table-column prop="InspOrderStatus" :label="$t('UI.状态')" width="90">
          <template #default="{ row }">
            <div :class="getStatusTagClass(row.InspOrderStatus)" class="tag-status">{{ getInspOrderStatusText(row.InspOrderStatus) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="MachineNo" :label="$t('UI.机台号')" min-width="100" show-overflow-tooltip></el-table-column>
        <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')" min-width="120" show-overflow-tooltip></el-table-column>
        <el-table-column prop="InventoryCode" :label="$t('UI.产品编码')" min-width="120" show-overflow-tooltip></el-table-column>
        <el-table-column prop="InventoryName" :label="$t('UI.产品名称')" min-width="120" show-overflow-tooltip></el-table-column>
        <el-table-column prop="SipVersion" :label="$t('UI.SIP版本')" width="90" show-overflow-tooltip></el-table-column>
        <el-table-column prop="InspResult" :label="$t('UI.检测结果')" width="90" align="center">
          <template #default="{ row }">
            <div v-if="getInspOrderResultText(row.InspResult)" :class="['tag-status', getInspOrderResultClass(row.InspResult)]">{{ getInspOrderResultText(row.InspResult) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="Qty" :label="$t('UI.样本数量')" width="90"></el-table-column>
      </el-table>
      <div class="pagination" style="margin-top:10px;">
        <el-pagination
          @size-change="handleReferenceSizeChange"
          @current-change="handleReferenceCurrentChange"
          :current-page="referencePageIndex"
          :page-sizes="[20, 30, 40, 50]"
          :page-size="referencePageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="referenceTotalCount"
        />
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" class="dialog-footer-sure" :loading="referenceApplying" @click="confirmReferencePick">{{ $t('UI.下一步') }}</el-button>
          <el-button class="dialog-footer-cancel" @click="referenceVisible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑 / 查看 -->
    
    <el-dialog
      :class="isFqc ? 'dialog-small insp-order-step-dialog' : 'dialog-large'"
      :title="dialogName"
      v-model="editVisible"
      :append-to-body="embedMode"
      :close-on-click-modal="false"
      top="5vh"
      @closed="onEditDialogClosed"
    >
      <el-alert v-if="isReferenceMode && referenceHintText" class="reference-hint" type="warning" :closable="false" show-icon :title="referenceHintText" />
      <div class="edit-layout" :class="{ 'fqc-edit-layout': isFqc }" v-loading="loadingEdit">
        <div class="edit-left" :class="{ 'edit-left-full': isFqc }">
          <el-form label-width="100px">
            <el-row v-if="isFqc">
              <el-col :span="12">
                <el-form-item :label="$t('UI.单据号')"><el-input :model-value="formData.InspOrderNo" disabled></el-input></el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.单据日期')"><el-input :model-value="formData.InspOrderDate" disabled></el-input></el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.选择订单')"><el-input :model-value="formData.MfgOrderNo || formData.ErpMfgOrderNo" disabled></el-input></el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.产品编码')"><el-input :model-value="productDisplay" disabled></el-input></el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.批次')"><el-input :model-value="formData.BatchNo" disabled></el-input></el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.产品名称')"><el-input :model-value="formData.InventoryName" disabled></el-input></el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.合格数量')">
                  <el-input-number v-if="canEdit" v-model="formData._qualifiedQty" :min="0" :controls="false" style="width:100%"></el-input-number>
                  <el-input v-else :model-value="formData.QualifiedQty" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.不合格数量')">
                  <el-input-number v-if="canEdit" v-model="formData._unqualifiedQty" :min="0" :controls="false" style="width:100%"></el-input-number>
                  <el-input v-else :model-value="fqcEditUnqualifiedQty" disabled></el-input>
                </el-form-item>
              </el-col>
              <template v-if="canEdit">
                <el-col :span="12">
                  <el-form-item :label="$t('UI.检验员')">
                    <UserSelect v-model="formData.CreatedBy" :name="formData.CreatedByName" :placeholder="$t('UI.请选择')" @change="onCreatedByChange"></UserSelect>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.检验时间')">
                    <el-date-picker v-model="formData.CreatedAt" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.输入日期')" style="width:100%"></el-date-picker>
                  </el-form-item>
                </el-col>
              </template>
              <template v-else>
                <template v-for="field in detailPersonnelFields" :key="field.key">
                  <el-col :span="12">
                    <el-form-item :label="$t(field.labelKey)"><el-input :model-value="field.name" disabled></el-input></el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t(field.timeLabelKey)"><el-input :model-value="formatDateTime(field.time)" disabled></el-input></el-form-item>
                  </el-col>
                </template>
              </template>
              <el-col :span="24">
                <el-form-item :label="$t('UI.备注')">
                  <el-input v-model="formData.Memo" type="textarea" :rows="2" maxlength="200" :disabled="!canEdit" :placeholder="$t('UI.输入文本')"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <template v-else>
              <el-form-item :label="$t('UI.单据号')"><el-input :model-value="formData.InspOrderNo" disabled></el-input></el-form-item>
              <el-form-item :label="$t('UI.单据日期')"><el-input :model-value="formData.InspOrderDate" disabled></el-input></el-form-item>
              <el-form-item :label="$t('UI.选择工单')">
                <el-input :model-value="formData.WorkOrderNo || formData.SourceOrderNo || formData.SourceNo" disabled></el-input>
              </el-form-item>
              <el-form-item :label="$t('UI.订单号')"><el-input :model-value="formData.MfgOrderNo || formData.ErpMfgOrderNo" disabled></el-input></el-form-item>
              <el-form-item :label="$t('UI.产品')"><el-input :model-value="productDisplay" disabled></el-input></el-form-item>
              <el-form-item :label="$t('UI.检验类型')"><el-input :model-value="editInspTypeDisplay" disabled></el-input></el-form-item>
              <el-form-item :label="$t('UI.SIP规程')">
                <div class="sip-field-row">
                  <el-input :model-value="editSipDisplay" disabled></el-input>
                  <el-button
                    v-if="canEditSipInInspect && !isSipEditMode"
                    type="primary"
                    plain
                    class="sip-edit-btn"
                    @click="enterSipEditMode"
                  >{{ $t('UI.编辑') }}</el-button>
                </div>
              </el-form-item>
              <el-form-item v-if="isIpqcWorkOrderMode" :label="$t('UI.机台号')"><el-input :model-value="formData.MachineNo" disabled></el-input></el-form-item>
              <el-form-item v-if="isIpqcWorkOrderMode" :label="$t('UI.技术员')">
                <el-select
                  v-if="canEdit"
                  v-model="formData.Technician"
                  filterable
                  clearable
                  :placeholder="$t('UI.请选择')"
                  style="width:100%"
                >
                  <el-option v-for="item in TechnicianList" :key="item.code" :value="item.code" :label="item.name"></el-option>
                </el-select>
                <el-input v-else :model-value="technicianDisplayName" disabled></el-input>
              </el-form-item>
              <el-form-item v-if="isIpqcWorkOrderMode" :label="$t('UI.工单数量')"><el-input :model-value="formData.WorkOrderQty" disabled></el-input></el-form-item>
              <el-form-item :label="$t('UI.样本数量')"><el-input :model-value="formData.Qty" disabled></el-input></el-form-item>
              <el-form-item :label="$t('UI.批次')">
                <el-input
                  v-if="canEdit"
                  v-model="formData.BatchNo"
                  maxlength="50"
                  :placeholder="$t('UI.输入文本')"
                ></el-input>
                <el-input v-else :model-value="formData.BatchNo" disabled></el-input>
              </el-form-item>
            </template>
          </el-form>
          <el-tabs v-if="isFqc && (canEdit ? (Number(formData._unqualifiedQty) || 0) > 0 : fqcEditUnqualifiedQty > 0)" v-model="fqcDefectTabActive">
            <el-tab-pane :label="$t('UI.不良原因及数量')" name="defect">
              <el-table :data="fqcEditDefectRows" border class="table" header-cell-class-name="table-header">
                <el-table-column type="index" :label="$t('UI.序号')" width="80" align="center"></el-table-column>
                <el-table-column :label="$t('UI.不良原因')" min-width="240">
                  <template #default="scope">
                    <el-select v-if="canEdit" v-model="scope.row.DefectId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%" @change="onFqcDefectChange(scope.row, $event)">
                      <el-option v-for="d in DefectList" :key="d.DefectId" :value="d.DefectId" :label="formatDefectOption(d)"></el-option>
                    </el-select>
                    <span v-else>{{ getDefectDisplayLabel(scope.row.DefectId) }}</span>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('UI.数量')" width="140">
                  <template #default="scope">
                    <el-input-number v-if="canEdit" v-model="scope.row.Quantity" :min="1" :controls="false" :placeholder="$t('UI.输入数字')" style="width:100%"></el-input-number>
                    <span v-else>{{ scope.row.Quantity }}</span>
                  </template>
                </el-table-column>
                <el-table-column v-if="canEdit" align="center" width="60">
                  <template #header>
                    <el-tooltip :content="$t('UI.添加')" placement="right">
                      <el-button circle icon="el-icon-plus" @click="addFqcEditDefectRow"></el-button>
                    </el-tooltip>
                  </template>
                  <template #default="scope">
                    <el-tooltip :content="$t('UI.删除')" placement="right">
                      <el-button circle class="ItemBtn" icon="el-icon-delete" @click="removeFqcEditDefectRow(scope.$index)"></el-button>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
          </el-tabs>
          <el-form v-if="!isFqc" label-width="100px">
            <template v-for="field in detailPersonnelFields" :key="field.key">
              <el-form-item :label="$t(field.labelKey)"><el-input :model-value="field.name" disabled></el-input></el-form-item>
              <el-form-item :label="$t(field.timeLabelKey)"><el-input :model-value="formatDateTime(field.time)" disabled></el-input></el-form-item>
            </template>
            <el-form-item :label="$t('UI.备注')">
              <el-input v-model="formData.Memo" type="textarea" :rows="2" maxlength="200" :disabled="!canEdit" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
            <el-form-item v-if="isPatrolMode" :label="$t('UI.图片')" class="insp-order-image-item">
              <UploadCardList :disabled="!canEdit" v-model:fileList="formData.InspOrderImage" />
            </el-form-item>
          </el-form>
        </div>
        <div v-if="!isFqc" class="edit-right">
          <template v-if="isSipEditMode">
            <div class="sip-edit-panel">
              <div class="sip-edit-title">{{ $t('UI.规程明细') }}</div>
              <el-table
                :data="sipEditItems"
                border
                stripe
                height="100%"
                header-cell-class-name="table-header"
                v-loading="sipEditLoading"
              >
                <el-table-column type="index" :label="$t('UI.序号')" width="60" align="center" />
                <el-table-column :label="$t('UI.项目')" min-width="120">
                  <template #default="{ row }">
                    <el-input v-model="row.InspItemName" :placeholder="$t('UI.输入文本')" />
                  </template>
                </el-table-column>
                <el-table-column :label="$t('UI.值类型')" width="100" align="center">
                  <template #default="{ row }">{{ getValueTypeText(row.ValueType) || '-' }}</template>
                </el-table-column>
                <el-table-column :label="$t('UI.值精度')" width="90" align="center">
                  <template #default="{ row }">
                    <el-input-number
                      v-if="isNumericType(row.ValueType)"
                      v-model="row.ValuePrecision"
                      :min="0"
                      :max="10"
                      :precision="0"
                      :controls="false"
                      :placeholder="$t('UI.输入数字')"
                      style="width: 100%"
                    />
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('UI.标准值')" width="110">
                  <template #default="{ row }">
                    <el-input v-model="row.NominalValue" :placeholder="$t('UI.输入文本')" />
                  </template>
                </el-table-column>
                <el-table-column label="LSL" width="100">
                  <template #default="{ row }">
                    <el-input v-model="row.LslValue" :disabled="!isNumericType(row.ValueType)" :placeholder="$t('UI.输入数字')" />
                  </template>
                </el-table-column>
                <el-table-column label="USL" width="100">
                  <template #default="{ row }">
                    <el-input v-model="row.UslValue" :disabled="!isNumericType(row.ValueType)" :placeholder="$t('UI.输入数字')" />
                  </template>
                </el-table-column>
                <el-table-column :label="$t('UI.单位')" width="90">
                  <template #default="{ row }">
                    <el-input v-model="row.UnitSymbol" :placeholder="$t('UI.输入文本')" />
                  </template>
                </el-table-column>
                <el-table-column :label="$t('UI.测量设备')" min-width="120">
                  <template #default="{ row }">
                    <el-input v-model="row.MeasurementDevice" :placeholder="$t('UI.输入文本')" />
                  </template>
                </el-table-column>
                <el-table-column :label="$t('UI.是否必检')" width="90" align="center">
                  <template #default="{ row }">
                    <el-switch v-model="row.IsKey" />
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </template>
          <template v-else>
          <div v-for="group in countGroups" :key="'cnt-' + group.rowCount + '-' + group.typeKey" class="count-box">
            <div v-for="section in group.typeBlocks" :key="'cnt-' + group.rowCount + '-' + section.key" class="type-block" :class="'type-' + section.key">
              <div v-for="(chunk, ci) in section.chunks" :key="'cnt-' + group.rowCount + '-' + section.key + '-' + ci" class="type-chunk">
                <div class="matrix-header-wrap">
                  <div class="matrix-header-row">
                    <template v-if="section.key === 'numeric'">
                      <div class="meta-label-col">
                        <div class="meta-label">{{ $t('UI.项目') }}</div>
                        <div class="meta-label">{{ $t('UI.标准值') }}</div>
                        <div class="meta-label">LSL</div>
                        <div class="meta-label">USL</div>
                        <div class="meta-label">{{ $t('UI.单位') }}</div>
                        <div class="meta-label">{{ $t('UI.测量设备') }}</div>
                      </div>
                      <div class="col-grid" :style="chunkGridStyle(section.key)">
                        <div v-for="col in chunk.columns" :key="'h-' + col.SipInspItemId" class="col-header">
                          <div class="meta-val meta-val-name">
                            {{ col.InspItemName || '-' }}
                            <span v-if="!isRiskItem(col)" class="optional-insp-tag">（{{ $t('UI.非必检') }}）</span>
                          </div>
                          <div class="meta-val">{{ displayLimit(col.NominalValue) }}</div>
                          <div class="meta-val">{{ displayLimit(col.LslValue) }}</div>
                          <div class="meta-val">{{ displayLimit(col.UslValue) }}</div>
                          <div class="meta-val">{{ col.UnitSymbol || '-' }}</div>
                          <div class="meta-val">{{ col.MeasurementDevice || '-' }}</div>
                        </div>
                      </div>
                    </template>
                    <template v-else>
                      <span class="sn-spacer"></span>
                      <div class="col-grid" :class="{ 'col-grid-string': section.key === 'string' }" :style="chunkGridStyle(section.key)">
                        <div v-for="col in chunk.columns" :key="'h-' + col.SipInspItemId" class="col-header">
                          <div class="item-name">
                            {{ col.InspItemName }}
                            <span v-if="!isRiskItem(col)" class="optional-insp-tag">（{{ $t('UI.非必检') }}）</span>
                          </div>
                        </div>
                      </div>
                    </template>
                  </div>
                  <div class="section-divider"></div>
                </div>
                <div v-for="sn in group.sns" :key="'cnt-' + group.rowCount + '-' + section.key + '-' + ci + '-' + sn" class="matrix-data-row">
                  <span class="sn-badge">{{ sn }}</span>
                  <div class="col-grid" :class="{ 'col-grid-string': section.key === 'string' }" :style="chunkGridStyle(section.key)">
                    <div v-for="col in chunk.columns" :key="'c-' + col.SipInspItemId + '-' + sn" class="col-cell" :data-cell="col.SipInspItemId + '-' + sn" @keydown.capture="onCellKeydown($event)">
                      <template v-if="cellOf(col.SipInspItemId, sn)">
                        <el-input-number
                          v-if="section.key === 'numeric'"
                          v-model="cellOf(col.SipInspItemId, sn).InspItemValue"
                          :precision="col.ValuePrecision || 0"
                          :controls="false"
                          :disabled="!canEdit"
                          :class="['cell-input', { 'cell-input-ng': isNumericOutOfRange(col, sn) }]"
                          @change="onNumericChange(cellOf(col.SipInspItemId, sn), col)"
                        ></el-input-number>
                        <el-radio-group
                          v-else-if="section.key === 'boolean'"
                          v-model="cellOf(col.SipInspItemId, sn).InspResult"
                          :class="['bool-group', { 'is-picked': isResultPicked(cellOf(col.SipInspItemId, sn)) }]"
                          :disabled="!canEdit"
                        >
                          <el-radio :label="-1" @click.stop="toggleInspResult(cellOf(col.SipInspItemId, sn), -1)"><span class="ng-text">NG</span></el-radio>
                          <el-radio :label="1" @click.stop="toggleInspResult(cellOf(col.SipInspItemId, sn), 1)"><span class="ok-text">OK</span></el-radio>
                        </el-radio-group>
                        <div v-else class="string-cell">
                          <el-input v-model="cellOf(col.SipInspItemId, sn).InspItemValue" :disabled="!canEdit" :placeholder="$t('UI.输入文本')" class="cell-input"></el-input>
                          <el-radio-group v-model="cellOf(col.SipInspItemId, sn).InspResult" :disabled="!canEdit" class="string-result">
                            <el-radio :label="1" @click.stop="toggleInspResult(cellOf(col.SipInspItemId, sn), 1)"><span class="ok-text">{{ $t('UI.合格') }}</span></el-radio>
                            <el-radio :label="-1" @click.stop="toggleInspResult(cellOf(col.SipInspItemId, sn), -1)"><span class="ng-text">{{ $t('UI.不合格') }}</span></el-radio>
                          </el-radio-group>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="!countGroups.length" class="nodata">{{ $t('UI.暂无数据') }}</div>
          </template>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer judge-footer">
          <template v-if="isSipEditMode">
            <el-button @click="cancelSipEditMode">{{ $t('UI.取消') }}</el-button>
            <el-button type="warning" :loading="sipEditSaving" @click="saveSipEdit">{{ $t('UI.保存') }}</el-button>
          </template>
          <template v-else-if="isJudgeMode">
            <span class="judge-result-label">{{ $t('UI.判定结果') }}</span>
            <el-select v-model="judgeResult" :placeholder="$t('UI.请选择')" class="judge-result-select">
              <el-option v-for="item in InspOrderResultOptions" :key="item.EnumValue" :label="item.DisplayName" :value="Number(item.EnumValue)"></el-option>
            </el-select>
            <el-button type="warning" :loading="judgeLoading" @click="submitJudge">{{ $t('UI.确定') }}</el-button>
            <el-button class="dialog-footer-cancel" @click="closeEditDialog">{{ $t('UI.取消') }}</el-button>
          </template>
          <template v-else-if="isReferenceMode">
            <el-button @click="backToReferencePick">{{ $t('UI.返回重选') }}</el-button>
            <el-button @click="resetReferenceDetails">{{ $t('UI.重置') }}</el-button>
            <el-button type="warning" :loading="edit_loading" @click="saveReference">{{ $t('UI.保存') }}</el-button>
            <el-button class="dialog-footer-cancel" @click="closeEditDialog">{{ $t('UI.取消') }}</el-button>
          </template>
          <template v-else>
            <el-button v-if="canEdit && !isFqc" @click="resetDetails">{{ $t('UI.重置') }}</el-button>
            <el-button v-if="canEdit" type="warning" :loading="edit_loading" @click="saveDetails">{{ $t('UI.保存') }}</el-button>
            <!-- <el-button v-if="canEdit" type="success" @click="onReleaseClick">{{ $t('UI.放行') }}</el-button> -->
            <el-button class="dialog-footer-cancel" @click="closeEditDialog">{{ $t('UI.取消') }}</el-button>
          </template>
        </span>
      </template>
    </el-dialog>

    <UiColumnSettingDialog v-if="enableColumnSetting" ref="colSetting" :ui-table-code="uiTableCode" :default-columns="defaultColumns" :has-db-config="hasDbConfig" @saved="onColumnSettingSaved" />
    <InspWhiteSettingDialog v-if="isFirstArticleMode" ref="whiteSetting" :suffix="suffix" />
    <IpqcPatrolDailyPrintDialog v-if="isPatrolMode" ref="patrolDailyPrint" />
    <IpqcFirstArticlePrintDialog v-if="isFirstArticleMode" ref="firstArticlePrint" />
  </div>
</template>

<script>
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import InspWhiteSettingDialog from '@/components/common/InspWhiteSettingDialog.vue'
import IpqcPatrolDailyPrintDialog from '@/components/common/IpqcPatrolDailyPrintDialog.vue'
import IpqcFirstArticlePrintDialog from '@/components/common/IpqcFirstArticlePrintDialog.vue'
import ProdCpltOrderSelect from '@/components/common/ProdCpltOrderSelect.vue'
import MfgOrderSelect from '@/components/common/MfgOrderSelect.vue'
import bus from '@/assets/js/bus'
import {
  mergeColumns, sortForTable, resolveDefaultColumns, alignToEl, freezeToEl, widthToMinPx, formatCellValue
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'
import { calcQualifiedQty as calcQualifiedQtyFromDetails, isRiskInspItem } from '@/utils/inspQualifiedQty'
import { buildReferenceDetailRows, groupDetailColumns } from '@/utils/inspOrderReference'
import { loadAreaTechnicianDict, resolveTechnicianName } from '@/utils/technicianDict'

const STAGE_IPQC = 2000
const STAGE_FQC = 3000
const INSP_TYPE_FULL = 1300
const SIP_STATUS_DESIGN = 100
const SIP_STATUS_RELEASE = 300
const SIP_STATUS_OBSOLETE = 500
const INSP_LEVEL_GENERAL2 = 2000
const VALUE_BOOLEAN = 1000
const VALUE_NUMERIC = 2000
const STATUS_FILTER_ALL = 'all'
const ORDER_TYPE_PROD_CPLT = 1011
/** 首件检 / 巡检单据号规则 */
const ORDER_TYPE_IPQC_INSP = 1040
/** FQC 单据号规则 */
const ORDER_TYPE_FQC_INSP = 1048

export default {
  name: 'InspOrderPage',
  components: {
    UiColumnSettingDialog,
    InspWhiteSettingDialog,
    IpqcPatrolDailyPrintDialog,
    IpqcFirstArticlePrintDialog,
    ProdCpltOrderSelect,
    MfgOrderSelect,
  },
  props: {
    controlPlanStage: { type: [Number, String], required: true },
    title: { type: String, required: true },
    suffix: { type: String, default: 'QCM.InspOrder.' },
    uiTableCode: { type: String, default: '' },
    defaultColumns: { type: Array, default: () => [] },
    /** 限定检验类型（如 IPQC 首件检/巡检）；不传则不过滤 */
    inspType: { type: [Number, String], default: null },
    /** 仅嵌入详情弹窗（如良率分析穿透），不渲染列表 */
    embedMode: { type: Boolean, default: false }
  },
  data() {
    return {
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      InventoryFilters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      workOrderFilterItems: ['AreaId', 'MfgOrderNo', 'WorkOrderType', 'WorkOrderNo', 'ProductCode', 'ProductName'],
      prodCpltOrderFilterItems: ['AreaId', 'MfgOrderNo', 'ProductCode', 'ProductName'],
      mfgOrderFilterItems: ['AreaId', 'MfgOrderNo', 'ProductCode', 'ProductName'],
      fqcMfgOrderFilters: [{ FieldName: 'MfgOrderStatus', FieldValues: [400], Operator: 'DoesNotEqual' }],
      DefectList: [],
      fqcDefectRows: [],
      fqcEditDefectRows: [],
      fqcMfgOrderRow: null,
      fqcDefectTabActive: 'defect',
      fqcSaving: false,
      erpQtyLoading: false,
      erpQtyFailed: false,
      fqcSnapshot: null,
      loading: false,
      loadingEdit: false,
      edit_loading: false,
      canEdit: false,
      dialogName: '',
      editVisible: false,
      step1Visible: false,
      step2Visible: false,
      searchData: {
        QuickKeyword: '', InspOrderNo: '', InventoryId: '', InventoryCode: '', MfgOrderNo: '', BatchNo: '', InspResult: '', DataRange: null, PageIndex: 1, PageSize: 20
      },
      tableData: [],
      multipleSelection: [],
      batchCheckLoading: false,
      TotalCount: 0,
      pageSummary: null,
      CheckListList: [STATUS_FILTER_ALL],
      InspOrderStatusList: [],
      statusCountMap: {},
      AreaList: [],
      activeAreaTab: '',
      StatusClassMap: {
        0: 'tag-status-orange',
        100: 'tag-status-green',
        110: 'tag-status-purple',
        200: 'tag-status-blue'
      },
      // 对齐后台 InspOrderResult：待检/合格/不合格/批退/返工
      ResultClassMap: {
        0: 'tag-status-gray',
        1: 'tag-status-green',
        '-1': 'tag-status-red',
        2: 'tag-status-purple',
        3: 'tag-status-yellow'
      },
      SipList: [],
      SipTypeList: [],
      InspTypeList: [],
      /** 技术员下拉：本区域对应的 *_Technician 字典分类下的人名（value=DictionaryCode） */
      TechnicianList: [],
      /** 本区域技术员字典（DictionaryIndexCode → Dictionary 明细） */
      technicianDict: { options: [], nameMap: {}, indexCode: '', indexName: '' },
      sipDetail: null,
      stagedBatches: [],
      selectedItemIds: [],
      batchQty: 1,
      addForm: {},
      isCreateFromWait: false,
      createOrderId: null,
      judgeVisible: false,
      isJudgeMode: false,
      isSipEditMode: false,
      sipEditLoading: false,
      sipEditSaving: false,
      sipEditItems: [],
      sipEditSnapshot: null,
      judgeLoading: false,
      judgeResult: null,
      judgeOrderId: null,
      referenceVisible: false,
      referenceLoading: false,
      referenceApplying: false,
      referenceList: [],
      referenceSelectedId: null,
      referenceDateRange: null,
      referenceInventoryId: '',
      referenceInventoryCode: '',
      referenceMachineNo: '',
      referenceMachineOptions: [],
      referenceTarget: null,
      referencePageIndex: 1,
      referencePageSize: 20,
      referenceTotalCount: 0,
      isReferenceMode: false,
      referenceSourceNo: '',
      referenceUnmatchedCurrent: [],
      referenceUnmatchedSource: [],
      InspOrderResultList: [],
      InspItemTypeList: [],
      ValueTypeList: [],
      syncingItemSelection: false,
      formData: {},
      snapshotDetails: [],
      step1Rules: {
        InspOrderNo: [{ required: true, message: this.$t('UI.请输入单据号'), trigger: 'change' }],
        InspOrderDate: [{ required: true, message: this.$t('UI.请填写质检日期'), trigger: 'change' }],
        InventoryId: [{ required: true, message: this.$t('UI.请选择产品'), trigger: 'change' }],
        SipId: [{ required: true, message: this.$t('UI.请选择SIP'), trigger: 'change' }],
        Qty: [{ required: true, message: this.$t('UI.请填写检测数量'), trigger: 'change' }, {
          validator: (rule, value, callback) => {
            if (!value || Number(value) <= 0) callback(new Error(this.$t('UI.样本数量必须大于0')))
            else callback()
          },
          trigger: 'change'
        }],
        SourceId: [{
          required: true,
          validator: (rule, value, callback) => {
            if (!this.showSourceField) return callback()
            if (value === '' || value == null || value === 0) callback(new Error(this.$t('UI.请选择生产订单')))
            else callback()
          },
          trigger: 'change'
        }]
      }
    }
  },
  computed: {
    STATUS_FILTER_ALL() {
      return STATUS_FILTER_ALL
    },
    enableColumnSetting() {
      return !!this.uiTableCode && (this.defaultColumns || []).length > 0
    },
    showSourceField() {
      const stage = Number(this.controlPlanStage)
      return stage === STAGE_IPQC || stage === STAGE_FQC
    },
    isIpqc() { return Number(this.controlPlanStage) === STAGE_IPQC },
    isFqc() { return Number(this.controlPlanStage) === STAGE_FQC },
    fixedInspType() {
      if (this.inspType === '' || this.inspType == null) return null
      const n = Number(this.inspType)
      return Number.isNaN(n) ? null : n
    },
    /** 后台已改为首件检专用查询接口 */
    isFirstArticleMode() { return this.fixedInspType === 1000 },
    /** 巡检：与首件检同一套工单检验逻辑 */
    isPatrolMode() { return this.fixedInspType === 1100 },
    /** 首件检 / 巡检（均选工单、同一套列表与检验流程） */
    isIpqcWorkOrderMode() { return this.isFirstArticleMode || this.isPatrolMode },
    /** 列表查询用检验类型：首件 1000 / 巡检 1100 / FQC 1300 */
    listInspType() {
      if (this.fixedInspType != null) return this.fixedInspType
      if (this.isFqc) return 1300
      return null
    },
    InspOrderResultOptions() {
      const list = (this.InspOrderResultList || []).filter((x) => Number(x.EnumValue) !== 0)
      if (this.isIpqcWorkOrderMode) {
        return list.filter((x) => Number(x.EnumValue) === 1 || Number(x.EnumValue) === -1)
      }
      return list
    },
    listSummary() {
      const s = this.pageSummary || {}
      const qualified = (Number(s.JudgedQualifiedCount) || 0) + (Number(s.ReviewedQualifiedCount) || 0)
      const unqualified = (Number(s.JudgedUnqualifiedCount) || 0) + (Number(s.ReviewedUnqualifiedCount) || 0)
      const total = qualified + unqualified
      return {
        qualifiedCount: qualified,
        unqualifiedCount: unqualified,
        passRateText: total > 0 ? `${((qualified / total) * 100).toFixed(2)}%` : '-'
      }
    },
    inspTypeDisplay() {
      if (!this.sipDetail) return ''
      return [this.getEnumText(this.SipTypeList, this.sipDetail.SipType), this.getEnumText(this.InspTypeList, this.sipDetail.InspType)].filter(Boolean).join('-')
    },
    editInspTypeDisplay() {
      return [this.getEnumText(this.SipTypeList, this.formData._SipType || this.formData.ControlPlanStage), this.getEnumText(this.InspTypeList, this.formData.InspType)].filter(Boolean).join('-')
    },
    productDisplay() {
      return this.formData.InventoryCode || ''
    },
    editSipDisplay() {
      return this.formData.SipVersion || this.formData._SipVersion || '-'
    },
    /** 只读态：技术员编码换成名称，未配置字典时显示原编码 */
    technicianDisplayName() {
      return resolveTechnicianName(this.formData.Technician, this.technicianDict)
    },
    referenceRows() {
      const machine = String(this.referenceMachineNo || '').trim()
      const list = this.referenceList || []
      if (!machine) return list
      return list.filter((row) => String(row.MachineNo || '').trim() === machine)
    },
    referenceSelectedRow() {
      return (this.referenceRows || []).find((row) => row.InspOrderId == this.referenceSelectedId) || null
    },
    referenceHintText() {
      if (!this.isReferenceMode) return ''
      const parts = []
      if (this.referenceSourceNo) parts.push(this.$t('UI.引用来源') + '：' + this.referenceSourceNo)
      if ((this.referenceUnmatchedCurrent || []).length) {
        parts.push(this.$t('UI.以下项目在来源单中没有对应记录，已留空') + '：' + this.referenceUnmatchedCurrent.join('、'))
      }
      if ((this.referenceUnmatchedSource || []).length) {
        parts.push(this.$t('UI.以下来源项目在当前规程中没有对应项，未写入') + '：' + this.referenceUnmatchedSource.join('、'))
      }
      return parts.join('；')
    },
    /** 首件/巡检 · 检验中：可编辑 SIP 规程 */
    canEditSipInInspect() {
      return this.isIpqcWorkOrderMode
        && this.canEdit
        && !this.isJudgeMode
        && Number(this.formData.InspOrderStatus) === 100
        && !!this.formData.SipId
    },
    tableHeight() {
      const base = Number(this.$store.state.maxTableHeight) || 500
      const areaOffset = this.AreaList.length > 0 ? 54 : 0
      // IPQC/FQC：底部汇总 + 分页
      return Math.max(base - areaOffset, 200)
    },
    /** 首件检/FQC 且存在区域 Tab 时，工单/订单选择区域与 Tab 保持一致 */
    lockWorkOrderArea() {
      return (this.isIpqcWorkOrderMode || this.isFqc) && !!this.activeAreaTab
    },
    detailPersonnelFields() {
      const status = Number(this.formData.InspOrderStatus)
      const fields = [
        { key: 'generated', labelKey: 'UI.送样员', name: this.formData.GeneratedByName || '', timeLabelKey: 'UI.送样时间', time: this.formData.GeneratedAt }
      ]
      if (status >= 100) {
        fields.push({ key: 'created', labelKey: 'UI.检验员', name: this.formData.CreatedByName || '', timeLabelKey: 'UI.检验时间', time: this.formData.CreatedAt })
      }
      if (status >= 110) {
        fields.push({ key: 'judged', labelKey: 'UI.判定员', name: this.formData.JudgedByName || '', timeLabelKey: 'UI.判定时间', time: this.formData.JudgedAt })
      }
      if (status >= 200) {
        fields.push({ key: 'reviewed', labelKey: 'UI.审核人', name: this.formData.ReviewedByName || '', timeLabelKey: 'UI.审核时间', time: this.formData.ReviewedAt })
      }
      return fields
    },
    stagedItemIdSet() {
      const set = new Set()
      this.stagedBatches.forEach((b) => (b.itemIds || []).forEach((id) => set.add(id)))
      return set
    },
    remainingSipItems() {
      return ((this.sipDetail && this.sipDetail.SipInspItem) || [])
        .slice()
        .sort((a, b) => (a.InspItemSn || 0) - (b.InspItemSn || 0))
        .filter((item) => !this.stagedItemIdSet.has(item.SipInspItemId))
    },
    allItemsStaged() {
      const total = ((this.sipDetail && this.sipDetail.SipInspItem) || []).length
      return total > 0 && this.remainingSipItems.length === 0
    },
    isSelectingAllRemaining() {
      return this.remainingSipItems.length > 0 && this.selectedItemIds.length === this.remainingSipItems.length
    },
    showContinueBtn() {
      return this.remainingSipItems.length > 0 && !this.isSelectingAllRemaining
    },
    showSaveBtn() {
      return this.allItemsStaged || this.isSelectingAllRemaining
    },
    fqcStep1Rules() {
      return {
        InspOrderNo: [{ required: true, message: this.$t('UI.请输入单据号'), trigger: 'change' }],
        InspOrderDate: [{ required: true, message: this.$t('UI.请填写质检日期'), trigger: 'change' }],
        InventoryId: [{ required: true, message: this.$t('UI.请选择产品'), trigger: 'change' }],
        SourceId: [{
          required: true,
          validator: (rule, value, callback) => {
            if (value === '' || value == null || value === 0) callback(new Error(this.$t('UI.选择订单')))
            else callback()
          },
          trigger: 'change'
        }],
        FqcQualifiedQty: [{
          validator: (rule, value, callback) => {
            const qualified = Number(value) || 0
            const unqualified = Number(this.addForm.FqcUnqualifiedQty) || 0
            if (qualified + unqualified <= 0) {
              callback(new Error(this.$t('UI.请填写合格数量')))
              return
            }
            // 剩余量获取失败时跳过上限校验
            if (this.erpQtyFailed || !this.hasValidErpRemainQty) {
              callback()
              return
            }
            if (qualified > Number(this.addForm.ErpQty)) {
              callback(new Error(this.$t('UI.合格数量不能大于ERP剩余量')))
              return
            }
            callback()
          },
          trigger: 'change'
        }],
        FqcUnqualifiedQty: [{
          validator: (rule, value, callback) => {
            const qualified = Number(this.addForm.FqcQualifiedQty) || 0
            const unqualified = Number(value) || 0
            if (qualified + unqualified <= 0) callback(new Error(this.$t('UI.请填写检测数量')))
            else callback()
          },
          trigger: 'change'
        }]
      }
    },
    fqcAddTotalQty() {
      return (Number(this.addForm.FqcQualifiedQty) || 0) + (Number(this.addForm.FqcUnqualifiedQty) || 0)
    },
    erpRemainDisplay() {
      if (this.erpQtyLoading) return this.$t('UI.加载中')
      if (this.erpQtyFailed) return this.$t('UI.数据获取失败')
      if (this.addForm.ErpQty === '' || this.addForm.ErpQty == null) return ''
      return this.addForm.ErpQty
    },
    hasValidErpRemainQty() {
      const remain = this.addForm.ErpQty
      return remain !== '' && remain != null && !Number.isNaN(Number(remain))
    },
    fqcAddUnqualifiedQty() {
      return Number(this.addForm.FqcUnqualifiedQty) || 0
    },
    fqcEditTotalQty() {
      if (this.canEdit) {
        return (Number(this.formData._qualifiedQty) || 0) + (Number(this.formData._unqualifiedQty) || 0)
      }
      return Number(this.formData.Qty) || 0
    },
    fqcEditUnqualifiedQty() {
      const qty = Number(this.formData.Qty) || 0
      const qualified = Number(this.formData.QualifiedQty) || 0
      return Math.max(qty - qualified, 0)
    },
    countGroups() {
      const details = this.formData.InspOrderDetail || []
      if (!details.length) return []
      const byItem = {}
      details.forEach((d) => {
        const id = d.SipInspItemId
        if (!byItem[id]) {
          byItem[id] = {
            SipInspItemId: id,
            InspItemName: d.InspItemName || d._InspItemName || '',
            ValueType: d.ValueType != null ? d.ValueType : d._ValueType,
            ValuePrecision: d._ValuePrecision || d.ValuePrecision || 0,
            UnitSymbol: d._UnitSymbol || d.UnitSymbol || '',
            NominalValue: d._NominalValue != null ? d._NominalValue : d.NominalValue,
            LslValue: d._LslValue != null ? d._LslValue : d.LslValue,
            UslValue: d._UslValue != null ? d._UslValue : d.UslValue,
            MeasurementDevice: d._MeasurementDevice || d.MeasurementDevice || '',
            InspItemSn: d.InspItemSn != null ? d.InspItemSn : (d._InspItemSn || 0),
            IsKey: d.IsKey != null ? d.IsKey : d._IsKey,
            rows: []
          }
        }
        byItem[id].rows.push(d)
      })
      Object.values(byItem).forEach((col) => {
        col.rows.sort((a, b) => (a.InspSn || 0) - (b.InspSn || 0))
        col.rowCount = col.rows.length
      })

      const chunkItems = (items, chunkSize) => {
        const cols = items.slice().sort((a, b) => (a.InspItemSn || 0) - (b.InspItemSn || 0))
        const chunks = []
        for (let i = 0; i < cols.length; i += chunkSize) {
          chunks.push({ columns: cols.slice(i, i + chunkSize) })
        }
        return chunks
      }

      const typeDefs = [
        { key: 'numeric', chunkSize: 8, match: (c) => this.isNumericType(c.ValueType) },
        { key: 'boolean', chunkSize: 8, match: (c) => this.isBooleanType(c.ValueType) },
        { key: 'string', chunkSize: 2, match: (c) => !this.isNumericType(c.ValueType) && !this.isBooleanType(c.ValueType) }
      ]
      const typeOrder = { numeric: 0, boolean: 1, string: 2 }

      // 按「条数 + 值类型」分组：同一检测数量且同一值类型的项目放一组
      const byCountAndType = {}
      Object.values(byItem).forEach((col) => {
        const tdef = typeDefs.find((t) => t.match(col))
        if (!tdef) return
        const key = `${col.rowCount}_${tdef.key}`
        if (!byCountAndType[key]) {
          byCountAndType[key] = {
            rowCount: col.rowCount,
            typeKey: tdef.key,
            chunkSize: tdef.chunkSize,
            items: []
          }
        }
        byCountAndType[key].items.push(col)
      })

      return Object.values(byCountAndType)
        .sort((a, b) => {
          if (b.rowCount !== a.rowCount) return b.rowCount - a.rowCount
          return (typeOrder[a.typeKey] || 0) - (typeOrder[b.typeKey] || 0)
        })
        .map((g) => ({
          rowCount: g.rowCount,
          typeKey: g.typeKey,
          sns: Array.from({ length: g.rowCount }, (_, i) => i + 1),
          typeBlocks: [{ key: g.typeKey, chunks: chunkItems(g.items, g.chunkSize) }]
        }))
        .filter((g) => g.typeBlocks[0].chunks.length)
    }
  },
  async mounted() {
    this.loadSipEnums()
    this.loadInspItemTypeList()
    this.loadValueTypeList()
    this.loadInspOrderResultList()
    if (this.embedMode) return
    this.ensureDefaultDateRange()
    this.loadAreaList()
    if (this.enableColumnSetting) await this.loadColumns()
    await this.loadInspOrderStatusList()
    this.getData()
    if (this.isIpqcWorkOrderMode) {
      bus.$on('refreshSip', this.onSipChangedFromSipPage)
    }
  },
  beforeUnmount() {
    if (this.embedMode) return
    if (this.isIpqcWorkOrderMode) {
      bus.$off('refreshSip', this.onSipChangedFromSipPage)
    }
  },
  methods: {
    alignToEl, freezeToEl, widthToMinPx,
    formatCell(val, col) { return formatCellValue(val, col, this.$moment) },
    /** 技术员下拉：按区域对应的 DictionaryIndexCode 去 Dictionary 表取人名，value 存 DictionaryCode */
    loadTechnicianList(area) {
      const info = area || this.resolveAreaInfo()
      return loadAreaTechnicianDict(this.$http, info).then((dict) => {
        this.technicianDict = dict || { options: [], nameMap: {}, indexCode: '', indexName: '' }
        this.TechnicianList = (dict && dict.options) || []
      })
    },
    /** 当前区域页签的 AreaCode / AreaName */
    resolveAreaInfo() {
      const tab = this.activeAreaTab
      const area = (this.AreaList || []).find((a) => String(a.AreaId) === String(tab))
      return {
        areaCode: area && area.AreaCode != null ? String(area.AreaCode).trim() : '',
        areaName: area && area.AreaName != null ? String(area.AreaName).trim() : '',
      }
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(this.defaultColumns, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter((c) => c.IsVisible !== false))
    },
    async loadColumns() {
      if (!this.enableColumnSetting) return
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(this.uiTableCode)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, this.uiTableCode)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    openWhiteSetting() {
      this.$refs.whiteSetting && this.$refs.whiteSetting.open()
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    getInspOrderStatusText(status) {
      const item = (this.InspOrderStatusList || []).find((a) => a.EnumValue == status)
      return item ? item.DisplayName : ''
    },
    getInspOrderResultText(result) {
      const item = (this.InspOrderResultList || []).find((a) => a.EnumValue == result)
      return item ? item.DisplayName : ''
    },
    getInspOrderResultClass(result) {
      if (result === '' || result == null) return 'tag-status-gray'
      const map = this.ResultClassMap || {}
      return map[result] || map[String(result)] || map[Number(result)] || 'tag-status-gray'
    },
    isFqcBeforeJudge(row) {
      return Number(row.InspOrderStatus) < 110
    },
    getFqcResultClass(result) {
      return Number(result) === 1 ? 'tag-status-green' : 'tag-status-red'
    },
    hasSip(row) {
      return !!(row && row.SipId)
    },
    isSipReleased(row) {
      return this.hasSip(row) && Number(row.SipStatus) === SIP_STATUS_RELEASE
    },
    /** 已发布或已废止：直接显示版本号 */
    shouldShowSipVersion(row) {
      if (!this.hasSip(row)) return false
      const status = Number(row.SipStatus)
      return status === SIP_STATUS_RELEASE || status === SIP_STATUS_OBSOLETE
    },
    getInspRowClassName({ row }) {
      if (!this.isIpqcWorkOrderMode) return ''
      if (!this.hasSip(row) && this.isStatus(row, 0)) return 'row-sip-missing'
      if (!this.shouldShowSipVersion(row) && this.hasSip(row)) return 'row-sip-unpublished'
      return ''
    },
    onSipVersionAction(row) {
      if (!row) return
      if (!this.hasSip(row)) {
        this.createSipFromIpqcOrder(row)
        return
      }
      if (!this.isSipReleased(row) && Number(row.SipStatus) !== SIP_STATUS_OBSOLETE) {
        this.releaseSipFromIpqcOrder(row)
      }
    },
    createSipFromIpqcOrder(row) {
      if (this.DisabledBtn('QCM.Sip.Add')) {
        this.$message.warning(this.$t('UI.尚未开通创建SIP权限'))
        return
      }
      bus.$emit('refreshPath', {
        path: '/SipSet',
        params: {
          name: this.$t('UI.新增'),
          inventoryId: row.InventoryId,
          inventoryCode: row.InventoryCode || '',
          inventoryName: row.InventoryName || '',
          sipType: STAGE_IPQC,
          inspType: this.fixedInspType != null ? this.fixedInspType : 1000
        }
      })
    },
    releaseSipFromIpqcOrder(row) {
      if (this.DisabledBtn('QCM.Sip.Release')) {
        this.$message.warning(this.$t('UI.尚未开通发布SIP权限'))
        return
      }
      if (!row.SipId) return
      const doc = this
      doc.$confirm(doc.$t('UI.确定要发布吗？'), doc.$t('UI.提示'), {
        confirmButtonText: doc.$t('UI.确定'),
        cancelButtonText: doc.$t('UI.取消'),
        type: 'warning'
      }).then(() => {
        doc.$http.get('/api/QualityMgmt/ReleaseSip', { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t('UI.发布成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    onSipChangedFromSipPage() {
      this.getData()
    },
    isStatusFilterActive(status) {
      return String(this.CheckListList[0] || '') === String(status)
    },
    isStatusFilterAll() {
      return this.isStatusFilterActive(STATUS_FILTER_ALL)
    },
    getStatusTabCount(status) {
      const key = String(status)
      if (key === STATUS_FILTER_ALL) {
        return Object.keys(this.statusCountMap || {}).reduce((sum, k) => sum + (Number(this.statusCountMap[k]) || 0), 0)
      }
      return Number(this.statusCountMap[key]) || 0
    },
    applyPageSummary(summary) {
      const s = summary || {}
      this.pageSummary = s
      this.statusCountMap = {
        '0': Number(s.WaitCount) || 0,
        '100': Number(s.InspectingCount) || 0,
        '110': Number(s.JudgedCount) || 0,
        '200': Number(s.ReviewedCount) || 0
      }
    },
    toggleStatusFilter(status) {
      const key = String(status)
      if (String(this.CheckListList[0] || '') === key) return
      this.CheckListList = [key]
      this.refreshSearch()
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
    getStatusTagClass(status) {
      return this.StatusClassMap[status] || this.StatusClassMap[String(status)] || ''
    },
    isStatus(row, status) {
      const val = row && row.InspOrderStatus != null ? row.InspOrderStatus : row
      return val == status || val == String(status)
    },
    CreateVisiable(row) { return !this.isFqc && this.isStatus(row, 0) },
    JudgeUnqualifiedVisiable(row) { return this.isFirstArticleMode && this.isStatus(row, 0) },
    InspectVisiable(row) { return this.isStatus(row, 100) },
    JudgeVisiable(row) { return this.isStatus(row, 100) },
    UnJudgeVisiable(row) { return this.isStatus(row, 110) },
    CheckVisiable(row) { return this.isStatus(row, 110) },
    UnCheckVisiable(row) { return this.isStatus(row, 200) },
    DeleteVisiable(row) { return this.isStatus(row, 0) || this.isStatus(row, 100) },
    PrintVisiable(row) { return this.isStatus(row, 200) },
    ReferenceVisiable(row) { return this.isFirstArticleMode && this.isStatus(row, 0) },
    FirstArticleExportVisiable(row) {
      // 已判定(110)、已审核(200)均可导出
      return this.isFirstArticleMode && (this.isStatus(row, 110) || this.isStatus(row, 200))
    },
    changeDate() { },
    getEnumText(list, val) {
      const o = (list || []).find((a) => a.EnumValue == val)
      return o ? o.DisplayName : ''
    },
    formatSipOption(item) {
      return [this.getEnumText(this.SipTypeList, item.SipType), this.getEnumText(this.InspTypeList, item.InspType), item.SipName, item.SipVersion].filter(Boolean).join('-')
    },
    formatDateValue(val) {
      if (!val) return ''
      const m = this.$moment(val)
      return m.isValid() ? m.format('YYYYMMDD') : ''
    },
    formatDateTime(val) {
      if (!val) return ''
      const m = this.$moment(val)
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : val
    },
    displayLimit(val) { return val === '' || val == null ? '-' : val },
    isBooleanType(val) { return val == VALUE_BOOLEAN || val == String(VALUE_BOOLEAN) },
    isNumericType(val) { return val == VALUE_NUMERIC || val == String(VALUE_NUMERIC) },
    hasNumericLimit(val) {
      if (val === '' || val == null) return false
      const n = typeof val === 'number' ? val : parseFloat(val)
      return !Number.isNaN(n)
    },
    toNumericLimit(val) { return typeof val === 'number' ? val : parseFloat(val) },
    toInt(val) {
      if (val === null || val === undefined) return val
      const n = typeof val === 'string' ? parseInt(val, 10) : val
      return Number.isNaN(n) ? val : n
    },
    loadSipEnums() {
      this.$http.post('/api/QualityMgmt/GetSipTypeList', JSON.stringify({})).then((res) => {
        if (res.status === 200) this.SipTypeList = res.data || []
      })
      this.$http.post('/api/QualityMgmt/GetInspTypeList', JSON.stringify({})).then((res) => {
        if (res.status === 200) this.InspTypeList = res.data || []
      })
    },
    loadInspOrderResultList() {
      this.$http.post('/api/QualityMgmt/GetInspOrderResultList', JSON.stringify({})).then((res) => {
        if (res.status === 200) this.InspOrderResultList = res.data || []
      })
    },
    loadInspItemTypeList() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'InspItemTypeName', Operator: 'ASC' }],
      }
      this.$http.post('/api/QualityMgmt/GetInspItemTypeList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          const data = res.data
          this.InspItemTypeList = Array.isArray(data) ? data : ((data && data.Collection) || [])
        }
      })
    },
    loadValueTypeList() {
      this.$http.post('/api/QualityMgmt/GetInspValueTypeList').then((res) => {
        if (res.status === 200) this.ValueTypeList = res.data || []
      })
    },
    getValueTypeText(val) {
      return this.getEnumText(this.ValueTypeList, val)
    },
    formatItemLimit(item, field) {
      if (!this.isNumericType(item.ValueType)) return ''
      const v = item[field]
      return v === '' || v == null ? '' : v
    },
    onItemSelectionChange(rows) {
      if (this.syncingItemSelection) return
      this.selectedItemIds = (rows || []).map((r) => r.SipInspItemId)
    },
    syncItemTableSelection() {
      const table = this.$refs.itemSelectTable
      if (!table) return
      const ids = this.selectedItemIds.slice()
      this.syncingItemSelection = true
      table.clearSelection()
      this.remainingSipItems.forEach((row) => {
        if (ids.includes(row.SipInspItemId)) {
          table.toggleRowSelection(row, true)
        }
      })
      this.selectedItemIds = ids
      this.syncingItemSelection = false
    },
    clearItemTableSelection() {
      this.selectedItemIds = []
      this.$nextTick(() => {
        this.$refs.itemSelectTable && this.$refs.itemSelectTable.clearSelection()
      })
    },
    onGeneratedByChange(row) {
      if (row && row.UserId) {
        this.addForm.GeneratedBy = row.UserId
        this.addForm.GeneratedByName = row.UserName || ''
      } else {
        this.addForm.GeneratedBy = ''
        this.addForm.GeneratedByName = ''
      }
    },
    onCreatedByChange(row) {
      if (row && row.UserId) {
        this.formData.CreatedBy = row.UserId
        this.formData.CreatedByName = row.UserName || ''
      } else {
        this.formData.CreatedBy = ''
        this.formData.CreatedByName = ''
      }
    },
    loadInspOrderStatusList() {
      return this.$http.post('/api/QualityMgmt/GetInspOrderStatusList', JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          let list = res.data || []
          if (this.isFqc) {
            list = list.filter((item) => Number(item.EnumValue) !== 0)
          }
          this.InspOrderStatusList = list
          if (!this.CheckListList.length) {
            this.CheckListList = [STATUS_FILTER_ALL]
          }
        }
      })
    },
    ensureDefaultDateRange() {
      if (this.searchData.DataRange && this.searchData.DataRange.length === 2) return
      const end = this.$moment()
      // 首件检/巡检：默认近 7 天（含当天）；FQC：默认当天
      const start = this.isIpqcWorkOrderMode ? this.$moment().add(-6, 'days') : this.$moment()
      this.searchData.DataRange = [start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')]
    },
    onAreaTabChange() {
      this.refreshSearch()
      // 技术员字典按区域分开，切区域后重新取本区域的人名
      if (this.isIpqcWorkOrderMode) this.loadTechnicianList()
    },
    loadAreaList() {
      const sortFilter = {
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
      }
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.AreaList = (res.data && res.data.Collection) || []
          if (this.AreaList.length > 0) {
            this.activeAreaTab = String(this.AreaList[0].AreaId)
          } else {
            this.activeAreaTab = ''
          }
          if (this.isIpqcWorkOrderMode) this.loadTechnicianList()
        }
      })
    },
    handleAdd() {
      this.isCreateFromWait = false
      this.createOrderId = null
      this.SipList = []
      this.sipDetail = null
      this.stagedBatches = []
      this.selectedItemIds = []
      this.batchQty = 1
      this.fqcMfgOrderRow = null
      this.fqcDefectRows = []
      this.erpQtyFailed = false
      this.erpQtyLoading = false
      if (this.isFqc) this.loadFqcDefectMeta()
      this.step1Visible = true
      this.$nextTick(() => {
        this.addForm = {
          // FQC：批次默认在选订单后用 ERP 工单号；其它阶段仍用当日日期
          BatchNo: this.isFqc ? '' : this.$moment().format('YYYYMMDD'),
          Qty: 1,
          WorkOrderQty: null,
          MachineNo: '',
          Technician: '',
          ErpQty: null,
          FqcQualifiedQty: null,
          FqcUnqualifiedQty: null,
          Memo: '',
          InspOrderDate: this.$moment().format('YYYY-MM-DD'),
          GeneratedBy: this.$store.state.UserId,
          GeneratedByName: this.$store.state.UserName || '',
          GeneratedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        }
        this.$http.get('/api/SystemMgmt/GetOrderNo', {
          orderType: this.isFqc ? ORDER_TYPE_FQC_INSP : ORDER_TYPE_IPQC_INSP
        }).then((res) => {
          if (res.status === 200) this.addForm.InspOrderNo = res.data
        })
        this.$refs.step1Form && this.$refs.step1Form.resetFields()
        this.$refs.workOrderSelect && this.$refs.workOrderSelect.resetSearch()
      })
    },
    loadDefectList() {
      return this.$http.post('/api/QualityMgmt/GetDefectList', JSON.stringify({})).then((res) => {
        if (res.status === 200) {
          this.DefectList = res.data.Collection || []
        }
      }).catch(() => { this.DefectList = [] })
    },
    loadFqcDefectMeta() {
      return this.loadDefectList()
    },
    formatDefectOption(d) {
      if (!d) return ''
      return [d.DefectClass, d.DefectCode, d.DefectName].filter(Boolean).join(' / ')
    },
    onFqcDefectChange(row, defectId) {
      if (!row) return
      row.DefectId = defectId || null
      const defect = (this.DefectList || []).find((d) => d.DefectId == defectId)
      row.DefectClass = defect ? defect.DefectClass : null
    },
    enrichFqcDefectRows(rows) {
      return (rows || []).map((row) => {
        const defect = (this.DefectList || []).find((d) => d.DefectId == row.DefectId)
        return {
          ...row,
          DefectClass: row.DefectClass || (defect ? defect.DefectClass : null)
        }
      })
    },
    getDefectDisplayLabel(defectId) {
      const item = (this.DefectList || []).find((d) => d.DefectId == defectId)
      return item ? this.formatDefectOption(item) : ''
    },
    addFqcDefectRow() {
      this.fqcDefectRows.push({ DefectClass: null, DefectId: null, Quantity: null })
    },
    removeFqcDefectRow(index) {
      this.fqcDefectRows.splice(index, 1)
    },
    addFqcEditDefectRow() {
      this.fqcEditDefectRows.push({ DefectClass: null, DefectId: null, Quantity: null })
    },
    removeFqcEditDefectRow(index) {
      this.fqcEditDefectRows.splice(index, 1)
    },
    onMfgOrderChange(row) {
      if (row && row.MfgOrderId) {
        this.fqcMfgOrderRow = row
        this.addForm.SourceId = row.MfgOrderId
        this.addForm.ErpMfgOrderNo = row.MfgOrderNo || ''
        this.addForm.BatchNo = row.MfgOrderNo || ''
        this.addForm.InventoryId = row.ProductId || row.InventoryId || ''
        this.addForm.InventoryCode = row.ProductCode || row.InventoryCode || ''
        this.addForm.InventoryName = row.ProductName || row.InventoryName || ''
        this.loadErpRemainQty(row.MfgOrderNo || '')
      } else {
        this.fqcMfgOrderRow = null
        this.addForm.SourceId = ''
        this.addForm.ErpMfgOrderNo = ''
        this.addForm.BatchNo = ''
        this.addForm.ErpQty = null
        this.erpQtyFailed = false
      }
    },
    /**
     * 按 ERP 工单号拉取剩余量。
     */
    loadErpRemainQty(erpMfgOrderNo) {
      const orderNo = (erpMfgOrderNo || '').trim()
      this.addForm.ErpQty = null
      this.erpQtyFailed = false
      if (!orderNo) return
      this.erpQtyLoading = true
      this.$http
        .post('/api/QualityMgmt/GetErpAvailableQty?mfgOrderNo=' + orderNo)
        .then((res) => {
          if (res.status === 200) {
            const qty = this.parseErpRemainQty(res.data)
            if (qty == null) {
              this.addForm.ErpQty = null
              this.erpQtyFailed = true
            } else {
              this.addForm.ErpQty = qty
              this.erpQtyFailed = false
            }
          } else {
            this.addForm.ErpQty = null
            this.erpQtyFailed = true
          }
        })
        .catch(() => {
          this.addForm.ErpQty = null
          this.erpQtyFailed = true
        })
        .finally(() => {
          this.erpQtyLoading = false
          // 仅在已填写合格数量时再校验上限，避免选订单后立刻报红
          const q = this.addForm.FqcQualifiedQty
          if (q !== '' && q != null) {
            this.$refs.step1Form && this.$refs.step1Form.validateField('FqcQualifiedQty')
          }
        })
    },
    parseErpRemainQty(data) {
      if (data == null || data === '') return null
      if (typeof data === 'number' && !Number.isNaN(data)) return data
      if (typeof data === 'string' && data !== '' && !Number.isNaN(Number(data))) return Number(data)
      if (typeof data === 'object') {
        const v = data.RemainQty ?? data.ErpRemainQty ?? data.ErpQty ?? data.RemainingQty ?? data.Qty ?? data.AvailableQty
        if (v != null && v !== '' && !Number.isNaN(Number(v))) return Number(v)
      }
      return null
    },
    /** 合格数量不可超过 ERP 剩余量；获取失败时跳过校验 */
    validateQualifiedAgainstErpRemain(qualified) {
      if (this.erpQtyFailed || !this.hasValidErpRemainQty) return true
      if (Number(qualified) > Number(this.addForm.ErpQty)) {
        this.$message.warning(this.$t('UI.合格数量不能大于ERP剩余量'))
        return false
      }
      return true
    },
    validateFqcQtyAndDefects(qualified, unqualified, defectRows) {
      const q = Number(qualified) || 0
      const u = Number(unqualified) || 0
      if (q + u <= 0) {
        this.$message.warning(this.$t('UI.请填写检测数量'))
        return false
      }
      const allRows = defectRows || []
      if (allRows.some((d) => !d.DefectId)) {
        this.$message.warning(this.$t('UI.请选择不良原因'))
        return false
      }
      for (let i = 0; i < allRows.length; i++) {
        const qty = Number(allRows[i].Quantity)
        if (!qty || qty <= 0) {
          this.$message.warning(`${i + 1}${this.$t('UI.行，缺陷数量不能为空或为0')}`)
          return false
        }
        if (qty > u) {
          this.$message.warning(`${i + 1}${this.$t('UI.行，缺陷数量不能大于不合格数量')}`)
          return false
        }
      }
      return true
    },
    buildFqcDefectPayload(rows) {
      return (rows || [])
        .filter((d) => d.DefectId)
        .map((d) => ({
          InspOrderDefectDetailId: d.InspOrderDefectDetailId || 0,
          DefectId: d.DefectId,
          Quantity: Number(d.Quantity) || 0
        }))
    },
    async getFirstPublishedSamplingPlanNo() {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'SamplingPlanStatus', FieldValues: ['200'], Operator: 'Equals' }
        ],
        pageCondition: { PageIndex: 1, PageSize: 1 }
      }
      const res = await this.$http.post('/api/QualityMgmt/GetSamplingPlanList', JSON.stringify(sortFilter))
      if (res.status === 200) {
        const list = (res.data && res.data.Collection) || []
        if (list.length) return list[0].SamplingPlanNo
      }
      throw new Error(this.$t('UI.暂无数据'))
    },
    async resolveFqcSip(inventoryId, inventoryCode) {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'InventoryId', FieldValues: [inventoryId], Operator: 'Equals' },
          { FieldName: 'SipType', FieldValues: [STAGE_FQC], Operator: 'Equals' },
          { FieldName: 'InspType', FieldValues: [INSP_TYPE_FULL], Operator: 'Equals' }
        ],
        sortConditions: [{ FieldName: 'SipId', Operator: 'DESC' }]
      }
      const res = await this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter))
      if (res.status !== 200) throw new Error(this.resMessage(res))
      const list = (res.data && res.data.Collection) || []
      let sip = list.find((s) => Number(s.SipStatus) === SIP_STATUS_RELEASE)
      if (sip) return sip.SipId
      sip = list.find((s) => Number(s.SipStatus) === SIP_STATUS_DESIGN)
      if (sip) {
        const releaseRes = await this.$http.get('/api/QualityMgmt/ReleaseSip', { id: sip.SipId, userId: this.$store.state.UserId })
        if (releaseRes.status !== 200) throw new Error(this.resMessage(releaseRes))
        return sip.SipId
      }
      const planNo = await this.getFirstPublishedSamplingPlanNo()
      const createPayload = {
        SipType: STAGE_FQC,
        InspType: INSP_TYPE_FULL,
        InventoryId: inventoryId,
        SipName: `${inventoryCode || this.$t('UI.产品')}-FQC`,
        SipVersion: '1.0',
        SamplingPlanNo: planNo,
        InspLevel: INSP_LEVEL_GENERAL2,
        DesignedBy: this.$store.state.UserId,
        SampleSize: 0,
        SipInspItem: []
      }
      const createRes = await this.$http.post('/api/QualityMgmt/CreateSip', JSON.stringify(createPayload))
      if (createRes.status !== 200) throw new Error(this.resMessage(createRes))
      const sipId = createRes.data
      const releaseRes = await this.$http.get('/api/QualityMgmt/ReleaseSip', { id: sipId, userId: this.$store.state.UserId })
      if (releaseRes.status !== 200) throw new Error(this.resMessage(releaseRes))
      return sipId
    },
    saveFqcOrder() {
      this.$refs.step1Form.validate(async (valid) => {
        if (!valid) return
        const qualified = Number(this.addForm.FqcQualifiedQty) || 0
        const unqualified = Number(this.addForm.FqcUnqualifiedQty) || 0
        if (!this.validateFqcQtyAndDefects(qualified, unqualified, this.fqcDefectRows)) return
        if (this.erpQtyLoading) {
          this.$message.warning(this.$t('UI.加载中'))
          return
        }
        if (!this.validateQualifiedAgainstErpRemain(qualified)) return
        if (!this.fqcMfgOrderRow || !this.fqcMfgOrderRow.MfgOrderId) {
          this.$message.warning(this.$t('UI.选择订单'))
          return
        }
        this.fqcSaving = true
        try {
          const areaId = this.fqcMfgOrderRow.AreaId || (this.activeAreaTab ? Number(this.activeAreaTab) : 0)
          if (!areaId) {
            this.$message.warning(this.$t('UI.请选择区域'))
            this.fqcSaving = false
            return
          }
          const [sipId, orderNo] = await Promise.all([
            this.resolveFqcSip(this.addForm.InventoryId, this.addForm.InventoryCode),
            this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: ORDER_TYPE_PROD_CPLT }).then((res) => {
              if (res.status !== 200) throw new Error(this.resMessage(res))
              return res.data
            })
          ])
          const prodCpltPayload = {
            MfgOrderId: this.fqcMfgOrderRow.MfgOrderId,
            ProductId: this.addForm.InventoryId,
            AreaId: areaId,
            StorageZoneId: null,
            OrderNo: orderNo,
            OrderDate: this.addForm.InspOrderDate || this.$moment().format('YYYY-MM-DD'),
            Qty: qualified,
            BatchNo: this.addForm.BatchNo || '',
            Memo: '',
            CreatedBy: this.$store.state.UserId,
            CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss')
          }
          const cpltRes = await this.$http.post('/api/OrderMgmt/CreateProdCpltOrder', JSON.stringify(prodCpltPayload))
          if (cpltRes.status !== 200) {
            this.$message.error(this.resMessage(cpltRes))
            return
          }
          const prodCpltOrderId = cpltRes.data
          if (!prodCpltOrderId) {
            this.$message.error(this.$t('UI.保存失败'))
            return
          }
          const inspPayload = {
            InspOrderDate: this.addForm.InspOrderDate,
            InspOrderNo: this.addForm.InspOrderNo,
            SourceType: 'ProdCpltOrder',
            SourceId: prodCpltOrderId,
            ControlPlanStage: STAGE_FQC,
            InspType: INSP_TYPE_FULL,
            InventoryId: this.addForm.InventoryId,
            BatchNo: this.addForm.BatchNo || '',
            SipId: sipId,
            Qty: qualified + unqualified,
            QualifiedQty: qualified,
            Memo: this.addForm.Memo || '',
            CreatedBy: this.$store.state.UserId,
            CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
            GeneratedBy: this.addForm.GeneratedBy || this.$store.state.UserId,
            GeneratedAt: this.addForm.GeneratedAt || this.$moment().format('YYYY-MM-DD HH:mm:ss'),
            InspOrderDetail: [],
            InspOrderDefectDetail: this.buildFqcDefectPayload(this.fqcDefectRows)
          }
          const inspRes = await this.$http.post('/api/QualityMgmt/CreateInspOrder', JSON.stringify(inspPayload))
          if (inspRes.status === 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.step1Visible = false
            this.searchData.PageIndex = 1
            this.getData()
          } else {
            this.$message.error(this.resMessage(inspRes))
          }
        } catch (e) {
          this.$message.error((e && e.message) || this.$t('UI.保存失败'))
        } finally {
          this.fqcSaving = false
        }
      })
    },
    onWorkOrderChange(row) {
      if (row && row.WorkOrderId) {
        this.addForm.SourceId = row.WorkOrderId
        this.addForm.WorkOrderNo = row.WorkOrderNo || ''
        this.addForm.ErpMfgOrderNo = row.MfgOrderNo || ''
        this.addForm.WorkOrderQty = row.Qty != null ? row.Qty : null
        this.addForm.MachineNo = row.WorkCenterCode || row.MachineNo || ''
        this.addForm.InventoryId = row.ProductId || row.InventoryId || ''
        this.addForm.InventoryCode = row.ProductCode || row.InventoryCode || ''
        this.addForm.InventoryName = row.ProductName || row.InventoryName || ''
        this.addForm.SipId = null
        this.addForm.SipName = ''
        this.sipDetail = null
        this.getSipList()
      } else {
        this.addForm.SourceId = ''
        this.addForm.WorkOrderNo = ''
        this.addForm.ErpMfgOrderNo = ''
        this.addForm.WorkOrderQty = null
        this.addForm.MachineNo = ''
      }
    },
    onProdCpltOrderChange(row) {
      if (row && row.ProdCpltOrderId) {
        this.addForm.SourceId = row.ProdCpltOrderId
        this.addForm.WorkOrderNo = row.ProdCpltOrderNo || row.MfgOrderNo || ''
        this.addForm.ErpMfgOrderNo = row.MfgOrderNo || ''
        this.addForm.InventoryId = row.ProductId || row.InventoryId || ''
        this.addForm.InventoryCode = row.ProductCode || row.InventoryCode || ''
        this.addForm.InventoryName = row.ProductName || row.InventoryName || ''
        this.addForm.SipId = null
        this.addForm.SipName = ''
        this.sipDetail = null
        this.getSipList()
      } else {
        this.addForm.SourceId = ''
        this.addForm.WorkOrderNo = ''
        this.addForm.ErpMfgOrderNo = ''
      }
    },
    onInventoryChange(val) {
      if (val && val.InventoryId) {
        this.addForm.InventoryName = val.InventoryName
        this.addForm.InventoryCode = val.InventoryCode || this.addForm.InventoryCode
      }
      this.addForm.SipId = null
      this.addForm.SipName = ''
      this.sipDetail = null
      this.getSipList()
    },
    getSipList() {
      if (!this.addForm.InventoryId) {
        this.SipList = []
        return
      }
      const sortFilter = {
        filterConditions: [
          { FieldName: 'SipStatus', FieldValues: ['300'], Operator: 'Equals' },
          { FieldName: 'InventoryId', FieldValues: [this.addForm.InventoryId], Operator: 'Equals' },
          { FieldName: 'SipType', FieldValues: [Number(this.controlPlanStage)], Operator: 'Equals' }
        ]
      }
      if (this.fixedInspType != null) {
        sortFilter.filterConditions.push({
          FieldName: 'InspType',
          FieldValues: [this.fixedInspType],
          Operator: 'Equals'
        })
      }
      this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.SipList = res.data.Collection || []
          if (this.SipList.length === 1 && !this.addForm.SipId) {
            this.addForm.SipId = this.SipList[0].SipId
            this.onSipChange(this.addForm.SipId)
          }
        } else this.SipList = []
      }).catch(() => { this.SipList = [] })
    },
    onSipChange(sipId) {
      if (!sipId) {
        this.sipDetail = null
        this.addForm.SipName = ''
        return
      }
      this.$http.get('/api/QualityMgmt/GetSipById', { id: sipId }).then((res) => {
        if (res.status === 200) {
          this.sipDetail = res.data
          this.addForm.SipName = res.data.SipName
          if (res.data.SampleSize != null || res.data.SamplingSize != null) {
            this.addForm.Qty = res.data.SampleSize != null ? res.data.SampleSize : res.data.SamplingSize
          }
        } else this.$message.error(this.resMessage(res))
      })
    },
    goStep2() {
      this.$refs.step1Form.validate((valid) => {
        if (!valid) return
        if (this.showSourceField && !this.addForm.SourceId) {
          this.$message.warning(this.$t('UI.请选择生产订单'))
          return
        }
        if (!this.sipDetail || !(this.sipDetail.SipInspItem || []).length) {
          this.$message.warning(this.$t('UI.暂无数据'))
          return
        }
        if (!this.addForm.Qty || Number(this.addForm.Qty) <= 0) {
          this.$message.warning(this.$t('UI.样本数量必须大于0'))
          return
        }
        this.stagedBatches = []
        this.selectedItemIds = []
        this.batchQty = this.addForm.Qty > 0 ? Number(this.addForm.Qty) : 1
        this.step1Visible = false
        this.step2Visible = true
        this.clearItemTableSelection()
      })
    },
    rollbackLastStage(stagedInThisSave) {
      if (!stagedInThisSave || !this.stagedBatches.length) return
      const last = this.stagedBatches.pop()
      this.selectedItemIds = (last && last.itemIds) ? last.itemIds.slice() : []
      this.$nextTick(() => this.syncItemTableSelection())
    },
    stageCurrentBatch() {
      if (!this.selectedItemIds.length) {
        this.$message.warning(this.$t('UI.请选择项目'))
        return false
      }
      if (!this.batchQty || this.batchQty < 1) {
        this.$message.warning(this.$t('UI.请填写检测数量'))
        return false
      }
      this.stagedBatches.push({
        itemIds: this.selectedItemIds.slice(),
        qty: Number(this.batchQty)
      })
      this.clearItemTableSelection()
      this.batchQty = this.addForm.Qty > 0 ? Number(this.addForm.Qty) : 1
      return true
    },
    finishAndSave() {
      let stagedInThisSave = false
      if (!this.allItemsStaged) {
        if (!this.stageCurrentBatch()) return
        stagedInThisSave = true
      }
      this.saveSkeleton(stagedInThisSave)
    },
    buildDetailSkeleton() {
      const itemMap = {}
        ; ((this.sipDetail && this.sipDetail.SipInspItem) || []).forEach((item) => { itemMap[item.SipInspItemId] = item })
      const details = []
      this.stagedBatches.forEach((batch) => {
        ; (batch.itemIds || []).forEach((itemId) => {
          const sipItem = itemMap[itemId]
          if (!sipItem) return
          const { InspItemValue, InspResult } = this.resolveDefaultInspValue(sipItem)
          for (let sn = 1; sn <= batch.qty; sn++) {
            details.push({
              InspSn: sn,
              InventorySn: String(sn),
              SipInspItemId: itemId,
              InspItemValue,
              InspResult,
              // 与 SIP 一致：未配时默认必检
              IsKey: sipItem.IsKey == null
                ? true
                : (sipItem.IsKey === true || sipItem.IsKey === 1 || sipItem.IsKey === '1'),
            })
          }
        })
      })
      return details
    },
    /** 建单骨架：按 SIP 项 ValueDefault 预填检验值/结果 */
    resolveDefaultInspValue(sipItem) {
      const def = sipItem.ValueDefault
      const empty = def === '' || def == null
      if (this.isBooleanType(sipItem.ValueType)) {
        if (empty) return { InspItemValue: '', InspResult: 0 }
        const ok = def === '1' || def === 1 || def === true || def === 'OK'
        const ng = def === '0' || def === 0 || def === false || def === 'NG'
        if (ok) return { InspItemValue: 'OK', InspResult: 1 }
        if (ng) return { InspItemValue: 'NG', InspResult: -1 }
        return { InspItemValue: '', InspResult: 0 }
      }
      if (this.isNumericType(sipItem.ValueType)) {
        if (empty) return { InspItemValue: '', InspResult: 0 }
        const val = typeof def === 'number' ? def : parseFloat(def)
        if (Number.isNaN(val)) return { InspItemValue: '', InspResult: 0 }
        let pass = true
        if (this.hasNumericLimit(sipItem.LslValue) && val < this.toNumericLimit(sipItem.LslValue)) pass = false
        if (this.hasNumericLimit(sipItem.UslValue) && val > this.toNumericLimit(sipItem.UslValue)) pass = false
        return { InspItemValue: String(val), InspResult: pass ? 1 : -1 }
      }
      // 字符型：只预填值，结果仍需手选
      if (empty) return { InspItemValue: '', InspResult: 0 }
      return { InspItemValue: String(def), InspResult: 0 }
    },
    saveSkeleton(stagedInThisSave = false) {
      if (!this.allItemsStaged) {
        this.$message.warning(this.$t('UI.请选择全部检验项目'))
        return
      }
      const details = this.buildDetailSkeleton()
      if (!details.length) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      const maxQty = Math.max(...this.stagedBatches.map((b) => b.qty), 0)
      const inspType = this.fixedInspType != null
        ? this.fixedInspType
        : (this.sipDetail && this.sipDetail.InspType != null ? Number(this.sipDetail.InspType) : 0)
      const payload = {
        InspOrderDate: this.addForm.InspOrderDate,
        InspOrderNo: this.addForm.InspOrderNo,
        SourceType: this.isIpqc ? 'WorkOrder' : (this.isFqc ? 'ProdCpltOrder' : ''),
        SourceId: this.addForm.SourceId || 0,
        ControlPlanStage: Number(this.controlPlanStage),
        InspType: inspType,
        InventoryId: this.addForm.InventoryId,
        BatchNo: this.addForm.BatchNo || '',
        SipId: this.addForm.SipId,
        Qty: maxQty,
        // 与检验保存一致：按样本全合格数写入，避免未走检验保存时合格数为 0
        QualifiedQty: this.calcQualifiedQty(details),
        Memo: this.addForm.Memo || '',
        CreatedBy: this.$store.state.UserId,
        GeneratedBy: this.addForm.GeneratedBy || this.$store.state.UserId,
        CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        GeneratedAt: this.addForm.GeneratedAt || this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        InspOrderDetail: details
      }
      if (this.isIpqcWorkOrderMode) {
        payload.MachineNo = this.addForm.MachineNo || ''
        payload.Technician = this.addForm.Technician || ''
      }
      if (this.isCreateFromWait && this.createOrderId) {
        payload.InspOrderId = this.createOrderId
      }
      this.edit_loading = true
      this.$http.post((this.isCreateFromWait && this.createOrderId) ? '/api/QualityMgmt/UpdateInspOrder' : '/api/QualityMgmt/CreateInspOrder', JSON.stringify(payload)).then((res) => {
        this.edit_loading = false
        if (res.status === 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.step2Visible = false
          this.isCreateFromWait = false
          this.createOrderId = null
          this.searchData.PageIndex = 1
          this.getData()
        } else {
          this.rollbackLastStage(stagedInThisSave)
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.edit_loading = false
        this.rollbackLastStage(stagedInThisSave)
      })
    },
    handleEdit(index, row) { this.openEdit(row.InspOrderId, true) },
    show(index, row) { this.openEdit(row.InspOrderId, false) },
    closeEditDialog() {
      this.editVisible = false
      this.clearEditDialogState()
    },
    onEditDialogClosed() {
      if (this.editVisible) return
      this.clearEditDialogState()
    },
    clearEditDialogState() {
      this.isJudgeMode = false
      this.isSipEditMode = false
      this.sipEditItems = []
      this.sipEditSnapshot = null
      this.judgeResult = null
      this.judgeOrderId = null
      this.isReferenceMode = false
      this.referenceSourceNo = ''
      this.referenceUnmatchedCurrent = []
      this.referenceUnmatchedSource = []
    },
    openEdit(id, canEdit, mode) {
      this.isReferenceMode = false
      this.referenceSourceNo = ''
      this.referenceUnmatchedCurrent = []
      this.referenceUnmatchedSource = []
      this.isJudgeMode = mode === 'judge'
      this.isSipEditMode = false
      this.sipEditItems = []
      this.sipEditSnapshot = null
      this.canEdit = !!canEdit && !this.isJudgeMode
      this.dialogName = this.isJudgeMode ? this.$t('UI.判定') : (canEdit ? this.$t('UI.检验') : this.$t('UI.查看'))
      if (!this.isJudgeMode) this.judgeResult = null
      this.editVisible = true
      this.loadingEdit = true
      if (this.isFqc) {
        this.loadFqcDefectMeta().finally(() => {
          this.loadFqcEditById(id, canEdit, mode)
        })
        return
      }
      this.loadIpqcWorkOrderEditById(id, canEdit, mode)
    },
    enterSipEditMode() {
      if (!this.canEditSipInInspect || !this.formData.SipId) return
      this.sipEditLoading = true
      this.isSipEditMode = true
      this.$http.get('/api/QualityMgmt/GetSipById', { id: this.formData.SipId }).then((res) => {
        this.sipEditLoading = false
        if (res.status !== 200) {
          this.isSipEditMode = false
          this.$message.error(this.resMessage(res))
          return
        }
        const sip = res.data || {}
        const items = JSON.parse(JSON.stringify(sip.SipInspItem || []))
        this.sipEditItems = items
        this.sipEditSnapshot = JSON.parse(JSON.stringify(items))
      }).catch(() => {
        this.sipEditLoading = false
        this.isSipEditMode = false
      })
    },
    cancelSipEditMode() {
      this.isSipEditMode = false
      this.sipEditItems = []
      this.sipEditSnapshot = null
    },
    buildSipEditPayload() {
      const toStr = (v) => (v == null ? '' : String(v))
      return {
        SipId: this.formData.SipId,
        SipInspItem: (this.sipEditItems || []).map((row, i) => {
          const item = { ...row }
          delete item._rowKey
          delete item.InspItemId
          item.InspItemSn = item.InspItemSn || (i + 1)
          // 对齐 SipSet.prepareFormDataForSave：库字段 NOT NULL 字符串，null 改为空串
          item.NominalValue = toStr(item.NominalValue)
          item.LslValue = toStr(item.LslValue)
          item.UslValue = toStr(item.UslValue)
          item.ValueDefault = toStr(item.ValueDefault)
          item.Specification = toStr(item.Specification)
          item.UnitSymbol = toStr(item.UnitSymbol)
          item.MeasurementDevice = toStr(item.MeasurementDevice)
          item.InspMethodDesc = toStr(item.InspMethodDesc)
          item.Memo = toStr(item.Memo)
          if (item.AqlValue == null || item.AqlValue === '') item.AqlValue = 0
          if (item.AcceptPoint == null) item.AcceptPoint = 0
          if (item.RejectPoint == null) item.RejectPoint = 0
          if (item.ValuePrecision == null) item.ValuePrecision = 0
          item.IsKey = item.IsKey === true || item.IsKey === 1 || item.IsKey === '1'
          item.IsSpcItem = item.IsSpcItem === true || item.IsSpcItem === 1 || item.IsSpcItem === '1'
          // 非数值型清空上下限（与 SipSet 一致）
          if (!this.isNumericType(item.ValueType)) {
            item.LslValue = ''
            item.UslValue = ''
          }
          return item
        }),
      }
    },
    /** POST /api/QualityMgmt/UpdateSipDetail */
    saveSipEditApi(payload) {
      return this.$http.post('/api/QualityMgmt/UpdateSipDetail', JSON.stringify(payload))
    },
    saveSipEdit() {
      if (!this.sipEditItems.length) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      // 数值型上下限校验（对齐 SipSet）
      for (let i = 0; i < this.sipEditItems.length; i++) {
        const row = this.sipEditItems[i]
        if (!this.isNumericType(row.ValueType)) continue
        const hasLsl = row.LslValue !== '' && row.LslValue != null
        const hasUsl = row.UslValue !== '' && row.UslValue != null
        if (hasLsl && !(this.$isStrictNumber ? this.$isStrictNumber(row.LslValue) : /^-?\d+(\.\d+)?$/.test(String(row.LslValue)))) {
          this.$message.warning(this.$t('UI.行，下限LSL只能填数字类型'))
          return
        }
        if (hasUsl && !(this.$isStrictNumber ? this.$isStrictNumber(row.UslValue) : /^-?\d+(\.\d+)?$/.test(String(row.UslValue)))) {
          this.$message.warning(this.$t('UI.行，上限USL只能填数字类型'))
          return
        }
        if (hasLsl && hasUsl && Number(row.LslValue) > Number(row.UslValue)) {
          this.$message.warning(this.$t('UI.下限不能大于上限'))
          return
        }
      }
      this.sipEditSaving = true
      const payload = this.buildSipEditPayload()
      this.saveSipEditApi(payload).then((res) => {
        this.sipEditSaving = false
        if (!res || res.status !== 200) {
          this.$message.error(this.resMessage(res) || this.$t('UI.保存失败'))
          return
        }
        this.$message.success(this.$t('UI.保存成功'))
        this.isSipEditMode = false
        this.sipEditItems = []
        this.sipEditSnapshot = null
        this.reloadInspectAfterSipSave()
      }).catch(() => {
        this.sipEditSaving = false
      })
    },
    /** 规程保存后回到检验矩阵并刷新右侧数据 */
    reloadInspectAfterSipSave() {
      const id = this.formData.InspOrderId
      if (!id) return
      this.loadingEdit = true
      this.loadIpqcWorkOrderEditById(id, true)
    },
    loadFqcEditById(id, canEdit, mode) {
      this.$http.get('/api/QualityMgmt/GetFinalInspOrderById', { id }).then((res) => {
        if (res.status !== 200) {
          this.loadingEdit = false
          this.$message.error(this.resMessage(res))
          return
        }
        this.applyFqcFormData(res.data || {})
        this.loadingEdit = false
      }).catch(() => { this.loadingEdit = false })
    },
    loadIpqcWorkOrderEditById(id, canEdit, mode) {
      this.$http.get(this.ipqcWorkOrderDetailApi(), { id }).then((res) => {
        if (res.status !== 200) {
          this.loadingEdit = false
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data || {}
        if (!data.InspOrderDetail) data.InspOrderDetail = []
        data.InspOrderImage = Array.isArray(data.InspOrderImage) ? data.InspOrderImage : []
        data.WorkOrderNo = data.SourceOrderNo || data.SourceNo || ''
        data.ErpMfgOrderNo = data.MfgOrderNo || data.SourceOrderNo || data.SourceNo || ''
        data.MfgOrderNo = data.MfgOrderNo || ''
        data.SourceOrderNo = data.SourceOrderNo || data.SourceNo || ''
        data.WorkOrderQty = data.WorkOrderQty != null && data.WorkOrderQty !== '' ? data.WorkOrderQty : null
        const fillWorkOrderQty = () => {
          // 后端 decimal 默认 0，不能当作已有工单数量；有 SourceId 时一律再查工单
          if (!this.isIpqcWorkOrderMode || !data.SourceId) {
            return Promise.resolve()
          }
          return this.$http.get('/api/OrderMgmt/GetWorkOrderById', { id: data.SourceId }).then((woRes) => {
            if (woRes.status === 200 && woRes.data) {
              data.WorkOrderQty = woRes.data.Qty != null ? woRes.data.Qty : null
            }
          }).catch(() => { })
        }
        fillWorkOrderQty().then(() => {
          if (!data.SipId) {
            this.loadingEdit = false
            this.formData = data
            this.snapshotDetails = JSON.parse(JSON.stringify(data.InspOrderDetail || []))
            this.applyPatrolJudgeDefaultFromDetails(data.InspOrderDetail)
            return
          }
          this.$http.get('/api/QualityMgmt/GetSipById', { id: data.SipId }).then((sipRes) => {
            this.loadingEdit = false
            if (sipRes.status === 200) {
              const sip = sipRes.data
              data._SipType = sip.SipType
              data.InspType = sip.InspType
              data.SipName = data.SipName || sip.SipName
              data.SipVersion = data.SipVersion || sip.SipVersion
              data._SipVersion = sip.SipVersion
              data.InspOrderDetail = this.enrichDetails(sip, data.InspOrderDetail)
            }
            this.formData = data
            this.snapshotDetails = JSON.parse(JSON.stringify(data.InspOrderDetail || []))
            this.applyPatrolJudgeDefaultFromDetails(data.InspOrderDetail)
          }).catch(() => {
            this.loadingEdit = false
            this.formData = data
            this.snapshotDetails = JSON.parse(JSON.stringify(data.InspOrderDetail || []))
            this.applyPatrolJudgeDefaultFromDetails(data.InspOrderDetail)
          })
        })
      }).catch(() => { this.loadingEdit = false })
    },
    /** 巡检判定：存在不合格明细项时，判定结果默认不合格 */
    applyPatrolJudgeDefaultFromDetails(details) {
      if (!this.isJudgeMode || !this.isPatrolMode) return
      const hasNg = (details || []).some((d) => Number(d.InspResult) === -1)
      if (hasNg) this.judgeResult = -1
    },
    applyFqcFormData(data) {
      const qty = Number(data.Qty) || 0
      const qualified = Number(data.QualifiedQty) || 0
      data._qualifiedQty = qualified
      data._unqualifiedQty = Math.max(qty - qualified, 0)
      data.ErpMfgOrderNo = data.MfgOrderNo || ''
      data.InspOrderDetail = []
      if (!data.CreatedBy) {
        data.CreatedBy = this.$store.state.UserId
        data.CreatedByName = this.$store.state.UserName || ''
      }
      if (!data.CreatedAt) {
        data.CreatedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss')
      } else {
        data.CreatedAt = this.$moment(data.CreatedAt).format('YYYY-MM-DD HH:mm:ss')
      }
      this.formData = data
      this.fqcEditDefectRows = this.enrichFqcDefectRows(JSON.parse(JSON.stringify(data.InspOrderDefectDetail || [])))
      this.fqcSnapshot = {
        _qualifiedQty: data._qualifiedQty,
        _unqualifiedQty: data._unqualifiedQty,
        Memo: data.Memo || '',
        CreatedBy: data.CreatedBy,
        CreatedByName: data.CreatedByName || '',
        CreatedAt: data.CreatedAt,
        defects: JSON.parse(JSON.stringify(this.fqcEditDefectRows))
      }
    },
    resetFqcDetails() {
      if (!this.fqcSnapshot) return
      this.formData._qualifiedQty = this.fqcSnapshot._qualifiedQty
      this.formData._unqualifiedQty = this.fqcSnapshot._unqualifiedQty
      this.formData.Memo = this.fqcSnapshot.Memo
      this.formData.CreatedBy = this.fqcSnapshot.CreatedBy
      this.formData.CreatedByName = this.fqcSnapshot.CreatedByName
      this.formData.CreatedAt = this.fqcSnapshot.CreatedAt
      this.fqcEditDefectRows = JSON.parse(JSON.stringify(this.fqcSnapshot.defects || []))
    },
    enrichDetails(sip, details) {
      const map = {}
        ; (sip.SipInspItem || []).forEach((item) => { map[item.SipInspItemId] = item })
      return (details || []).map((row) => {
        const item = map[row.SipInspItemId] || {}
        const valueType = row.ValueType != null ? row.ValueType : item.ValueType
        let inspItemValue = row.InspItemValue
        if (this.isNumericType(valueType)) {
          if (inspItemValue === '' || inspItemValue == null) {
            inspItemValue = null
          } else {
            const n = Number(inspItemValue)
            inspItemValue = Number.isNaN(n) ? null : n
          }
        } else if (inspItemValue == null) {
          inspItemValue = ''
        }
        return {
          ...row,
          InspResult: this.toInt(row.InspResult) || 0,
          InspItemValue: inspItemValue,
          InspItemName: row.InspItemName || item.InspItemName,
          ValueType: valueType,
          _InspItemName: item.InspItemName || row.InspItemName,
          _ValueType: valueType,
          _ValuePrecision: item.ValuePrecision || 0,
          _LslValue: item.LslValue,
          _UslValue: item.UslValue,
          _UnitSymbol: item.UnitSymbol || '',
          _NominalValue: item.NominalValue,
          _MeasurementDevice: item.MeasurementDevice || '',
          _InspItemSn: item.InspItemSn || 0,
          _IsKey: item.IsKey,
          UnitSymbol: item.UnitSymbol || '',
          NominalValue: item.NominalValue,
          MeasurementDevice: item.MeasurementDevice || '',
          LslValue: item.LslValue,
          UslValue: item.UslValue,
          ValuePrecision: item.ValuePrecision || 0,
          InspItemSn: item.InspItemSn || 0,
          IsKey: row.IsKey != null ? row.IsKey : item.IsKey
        }
      })
    },
    cellOf(sipInspItemId, sn) {
      return (this.formData.InspOrderDetail || []).find((d) => d.SipInspItemId == sipInspItemId && Number(d.InspSn) === Number(sn))
    },
    /** 定位检测项所属分组及扁平列索引，供方向键导航使用 */
    getCellNav(itemId) {
      for (const g of this.countGroups) {
        const flatColumns = []
        for (const block of (g.typeBlocks || [])) {
          for (const chunk of (block.chunks || [])) {
            for (const col of (chunk.columns || [])) flatColumns.push(col)
          }
        }
        const flatIndex = flatColumns.findIndex((c) => c.SipInspItemId == itemId)
        if (flatIndex >= 0) {
          return { group: g, flatColumns, flatIndex }
        }
      }
      return null
    },
    onCellKeydown(e) {
      if (!this.canEdit) return
      const key = e.key
      const isNav = key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight'
      const isEnter = key === 'Enter'
      const isSpace = key === ' '
      if (!isNav && !isEnter && !isSpace) return
      const cellEl = e.target && e.target.closest ? e.target.closest('[data-cell]') : null
      if (!cellEl) return
      const parts = String(cellEl.getAttribute('data-cell')).split('-')
      const itemId = Number(parts[0])
      const sn = Number(parts[1])
      const cell = this.cellOf(itemId, sn)
      const valueType = cell ? (cell.ValueType != null ? cell.ValueType : cell._ValueType) : null

      // 空格：布尔单元格用于切换 NG/OK；文本框内空格正常输入，不拦截
      if (isSpace) {
        if (!this.isBooleanType(valueType)) return
        e.preventDefault()
        e.stopPropagation()
        this.toggleCellResult(itemId, sn)
        return
      }
      // 回车：布尔/字符单元格用于切换合格/不合格（NG/OK）；数字框回车保持原生
      if (isEnter) {
        if (this.isNumericType(valueType)) return
        e.preventDefault()
        e.stopPropagation()
        this.toggleCellResult(itemId, sn)
        return
      }

      // 方向键：单元格导航，并阻止内部组件的默认处理
      e.preventDefault()
      e.stopPropagation()
      const nav = this.getCellNav(itemId)
      if (!nav) return
      const { group, flatColumns, flatIndex } = nav
      let targetItemId = itemId
      let targetSn = sn
      if (key === 'ArrowUp' || key === 'ArrowDown') {
        const nextSn = sn + (key === 'ArrowUp' ? -1 : 1)
        if (nextSn < 1 || nextSn > group.rowCount) return
        targetSn = nextSn
      } else {
        const nextIndex = flatIndex + (key === 'ArrowLeft' ? -1 : 1)
        if (nextIndex < 0 || nextIndex >= flatColumns.length) return
        targetItemId = flatColumns[nextIndex].SipInspItemId
      }
      this.focusCell(targetItemId, targetSn)
    },
    /** 回车/空格在布尔、字符单元格上循环切换：合格 → 不合格 → 未选 */
    toggleCellResult(itemId, sn) {
      const cell = this.cellOf(itemId, sn)
      if (!cell) return
      const valueType = cell.ValueType != null ? cell.ValueType : cell._ValueType
      if (this.isNumericType(valueType)) return
      const cur = this.toInt(cell.InspResult)
      let next
      if (cur === 1) next = -1
      else if (cur === -1) next = 0
      else next = 1
      cell.InspResult = next
      this.onBooleanChange(cell)
    },
    clearCellFocus() {
      const prev = document.querySelector('.cell-focused')
      if (prev) prev.classList.remove('cell-focused')
    },
    focusCell(itemId, sn) {
      const el = document.querySelector(`[data-cell="${itemId}-${sn}"]`)
      if (!el) return
      // 优先聚焦文本框/数字框；纯布尔单元格则聚焦其 radio
      let input = el.querySelector('input[type="text"], input[type="number"], input[type="search"]')
      if (!input) input = el.querySelector('input[type="radio"]')
      if (!input) return
      input.focus()
      const t = input.type
      if (t === 'text' || t === 'number' || t === 'search') {
        try { input.select && input.select() } catch (_err) { /* noop */ }
      }
    },
    chunkGridStyle(typeKey) {
      if (typeKey === 'string') return { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }
      return { gridTemplateColumns: 'repeat(8, minmax(0, 1fr))' }
    },
    onNumericChange(cell, col) {
      if (!cell) return
      const val = parseFloat(cell.InspItemValue)
      if (cell.InspItemValue === '' || cell.InspItemValue == null || Number.isNaN(val)) {
        cell.InspResult = 0
        return
      }
      let pass = true
      if (this.hasNumericLimit(col.LslValue) && val < this.toNumericLimit(col.LslValue)) pass = false
      if (this.hasNumericLimit(col.UslValue) && val > this.toNumericLimit(col.UslValue)) pass = false
      cell.InspResult = pass ? 1 : -1
    },
    /** 数值超出规格上下限时返回 true，用于颜色标识 */
    isNumericOutOfRange(col, sn) {
      if (!col) return false
      const cell = this.cellOf(col.SipInspItemId, sn)
      if (!cell) return false
      const val = parseFloat(cell.InspItemValue)
      if (cell.InspItemValue === '' || cell.InspItemValue == null || Number.isNaN(val)) return false
      if (this.hasNumericLimit(col.LslValue) && val < this.toNumericLimit(col.LslValue)) return true
      if (this.hasNumericLimit(col.UslValue) && val > this.toNumericLimit(col.UslValue)) return true
      return false
    },
    isResultPicked(cell) {
      if (!cell) return false
      const r = this.toInt(cell.InspResult)
      return r === 1 || r === -1
    },
    toggleInspResult(cell, val) {
      if (!cell || !this.canEdit) return
      const cur = this.toInt(cell.InspResult)
      if (cur === val) {
        setTimeout(() => {
          cell.InspResult = 0
          this.onBooleanChange(cell)
        }, 0)
      } else {
        cell.InspResult = val
        this.onBooleanChange(cell)
      }
    },
    onBooleanChange(cell) {
      if (!cell) return
      const result = this.toInt(cell.InspResult)
      if (result === 1) cell.InspItemValue = this.isBooleanType(cell.ValueType || cell._ValueType) ? 'OK' : cell.InspItemValue
      else if (result === -1) cell.InspItemValue = this.isBooleanType(cell.ValueType || cell._ValueType) ? 'NG' : cell.InspItemValue
      else if (this.isBooleanType(cell.ValueType || cell._ValueType)) cell.InspItemValue = ''
    },
    resetDetails() {
      (this.formData.InspOrderDetail || []).forEach((row) => {
        const valueType = row.ValueType != null ? row.ValueType : row._ValueType
        if (this.isNumericType(valueType)) {
          row.InspItemValue = null
        } else if (this.isBooleanType(valueType)) {
          row.InspItemValue = ''
        } else {
          row.InspItemValue = ''
        }
        row.InspResult = 0
      })
    },
    isRiskItem(item) {
      return isRiskInspItem(item)
    },
    prepareDetailsForSave() {
      return (this.formData.InspOrderDetail || []).map((row) => {
        const item = { ...row }
        if (this.isBooleanType(item.ValueType || item._ValueType)) {
          const result = this.toInt(item.InspResult)
          if (result === 1) item.InspItemValue = 'OK'
          else if (result === -1) item.InspItemValue = 'NG'
          else item.InspItemValue = ''
        }
        Object.keys(item).forEach((key) => { if (key.startsWith('_')) delete item[key] })
        if (item.InspItemValue == null) item.InspItemValue = ''
        else item.InspItemValue = String(item.InspItemValue)
        item.InspResult = this.toInt(item.InspResult) || 0
        return item
      })
    },
    calcQualifiedQty(details) {
      return calcQualifiedQtyFromDetails(details)
    },
    /** 对齐后台 Attachment：UpdateInspOrder 按 InspOrderImage 整单替换 */
    prepareInspOrderImages() {
      return (this.formData.InspOrderImage || [])
        .filter((f) => f && f.ServerPath)
        .map((f) => ({
          AttachmentId: f.AttachmentId || 0,
          SourceType: 'InspOrder',
          SourceId: this.formData.InspOrderId || 0,
          ServerPath: f.ServerPath,
          FileName: f.FileName || '',
          FileType: f.FileType || '',
          ServerFileName: f.ServerFileName || '',
          Memo: f.Memo || ''
        }))
    },
    saveDetails() {
      if (this.edit_loading) return
      if (this.isFqc) {
        this.saveFqcDetails()
        return
      }
      this.edit_loading = true
      const details = this.prepareDetailsForSave()
      const payload = {
        ...this.formData,
        InspOrderDetail: details,
        QualifiedQty: this.calcQualifiedQty(details),
        CreatedBy: this.$store.state.UserId,
        CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss')
      }
      if (this.isPatrolMode) {
        payload.InspOrderImage = this.prepareInspOrderImages()
      }
      Object.keys(payload).forEach((key) => { if (key.startsWith('_')) delete payload[key] })
      this.$http.post('/api/QualityMgmt/UpdateInspOrder', JSON.stringify(payload)).then((res) => {
        this.edit_loading = false
        if (res.status === 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.formData.QualifiedQty = payload.QualifiedQty
          this.snapshotDetails = JSON.parse(JSON.stringify(this.formData.InspOrderDetail || []))
          this.editVisible = false
          this.getData()
        } else this.$message.error(this.resMessage(res))
      }).catch(() => { this.edit_loading = false })
    },
    saveFqcDetails() {
      if (this.edit_loading) return
      const qualified = Number(this.formData._qualifiedQty) || 0
      const unqualified = Number(this.formData._unqualifiedQty) || 0
      if (!this.validateFqcQtyAndDefects(qualified, unqualified, this.fqcEditDefectRows)) return
      if (!this.formData.CreatedBy) {
        this.$message.warning(this.$t('UI.请选择检验员'))
        return
      }
      if (!this.formData.CreatedAt) {
        this.$message.warning(this.$t('UI.请填写检验时间'))
        return
      }
      this.edit_loading = true
      const payload = {
        ...this.formData,
        Qty: qualified + unqualified,
        QualifiedQty: qualified,
        InspOrderDetail: [],
        InspOrderDefectDetail: this.buildFqcDefectPayload(this.fqcEditDefectRows),
        CreatedBy: this.formData.CreatedBy,
        CreatedAt: this.formData.CreatedAt
      }
      Object.keys(payload).forEach((key) => {
        if (key.startsWith('_')) delete payload[key]
      })
      this.$http.post('/api/QualityMgmt/UpdateInspOrder', JSON.stringify(payload)).then((res) => {
        if (res.status !== 200) {
          this.edit_loading = false
          this.$message.error(this.resMessage(res))
          return
        }
        this.syncProdCpltOrderQty(qualified).then(() => {
          this.edit_loading = false
          this.$message.success(this.$t('UI.保存成功'))
          this.editVisible = false
          this.getData()
        }).catch(() => {
          this.edit_loading = false
          this.$message.warning(this.$t('UI.质检单已保存，但完工单数量同步失败'))
          this.editVisible = false
          this.getData()
        })
      }).catch(() => { this.edit_loading = false })
    },
    syncProdCpltOrderQty(qualified) {
      const sourceId = Number(this.formData.SourceId) || 0
      if (this.formData.SourceType !== 'ProdCpltOrder' || !sourceId) return Promise.resolve()
      return this.$http.get('/api/OrderMgmt/GetProdCpltOrderById', { id: sourceId }).then((res) => {
        if (res.status !== 200) throw new Error(this.resMessage(res))
        const cplt = res.data || {}
        const payload = { ...cplt, Qty: qualified }
        return this.$http.post('/api/OrderMgmt/UpdateProdCpltOrder', JSON.stringify(payload)).then((r2) => {
          if (r2.status !== 200) throw new Error(this.resMessage(r2))
        })
      })
    },
    onReleaseClick() { },
    refreshSearch() { this.searchData.PageIndex = 1; this.getData() },
    handleFilterApply() { this.searchData.QuickKeyword = ''; this.refreshSearch() },
    handleQuickBlurSearch() {
      this.searchData.InventoryId = ''
      this.searchData.InventoryCode = ''
      this.searchData.InspOrderNo = ''
      this.searchData.MfgOrderNo = ''
      this.searchData.BatchNo = ''
      this.searchData.InspResult = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.InventoryId = ''
      this.searchData.InventoryCode = ''
      this.searchData.InspOrderNo = ''
      this.searchData.MfgOrderNo = ''
      this.searchData.BatchNo = ''
      this.searchData.InspResult = ''
      this.searchData.DataRange = null
      this.ensureDefaultDateRange()
      this.refreshSearch()
    },
    getData() {
      if (this.isIpqcWorkOrderMode) {
        this.multipleSelection = []
        this.getInspOrderPageData()
        return
      }
      if (this.isFqc) {
        this.getInspOrderPageData()
        return
      }
      this.tableData = []
      this.TotalCount = 0
      this.pageSummary = null
      this.statusCountMap = {}
    },
    /** 首件检 / 巡检详情接口 */
    ipqcWorkOrderDetailApi() {
      return this.isPatrolMode
        ? '/api/QualityMgmt/GetPatrolInspOrderById'
        : '/api/QualityMgmt/GetFirstArticleInspOrderById'
    },
    buildInspOrderPageQuery() {
      const inspType = this.listInspType
      if (inspType == null) return null
      const query = {
        InspType: inspType,
        PageIndex: this.searchData.PageIndex || 1,
        PageSize: this.searchData.PageSize || 20
      }
      if (!this.isStatusFilterAll() && this.CheckListList[0] !== '' && this.CheckListList[0] != null) {
        // 后台 OrderStatus 为逗号分隔字符串，例如 "110" 或 "110,200"
        query.OrderStatus = String(Number(this.CheckListList[0]))
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length === 2) {
        query.StartDate = this.searchData.DataRange[0]
        query.EndDate = this.searchData.DataRange[1]
      }
      if (this.activeAreaTab) query.AreaId = Number(this.activeAreaTab)
      if (this.searchData.InspOrderNo) query.InspOrderNo = this.searchData.InspOrderNo
      if (this.searchData.MfgOrderNo) query.MfgOrderNo = this.searchData.MfgOrderNo
      if (this.searchData.InventoryId) query.InventoryId = this.searchData.InventoryId
      if (this.searchData.InventoryCode) query.InventoryCode = this.searchData.InventoryCode
      if (this.searchData.BatchNo) query.BatchNo = this.searchData.BatchNo
      if (this.searchData.InspResult !== '' && this.searchData.InspResult != null) {
        query.InspResult = Number(this.searchData.InspResult)
      }
      return query
    },
    getInspOrderPageData() {
      const query = this.buildInspOrderPageQuery()
      if (!query) {
        this.tableData = []
        this.TotalCount = 0
        this.pageSummary = null
        this.statusCountMap = {}
        return
      }
      this.loading = true
      this.$http.post('/api/QualityMgmt/GetInspOrderPage', JSON.stringify(query)).then((res) => {
        if (res.status === 200) {
          const data = res.data || {}
          this.tableData = data.Collection || []
          this.TotalCount = data.TotalCount || 0
          this.applyPageSummary(data.Summary)
        } else {
          this.tableData = []
          this.TotalCount = 0
          this.pageSummary = null
          this.statusCountMap = {}
          this.$message.error(this.resMessage(res))
        }
      }).catch((res) => {
        this.tableData = []
        this.TotalCount = 0
        this.pageSummary = null
        this.statusCountMap = {}
        if (res) this.$message.error(this.resMessage(res))
      }).finally(() => { this.loading = false })
    },
    handleReference(index, row) {
      if (!this.isFirstArticleMode || !row) return
      this.referenceTarget = row
      this.referenceMachineNo = row.MachineNo || ''
      this.referenceSelectedId = null
      this.referenceList = []
      this.referenceDateRange = null
      this.referenceInventoryId = row.InventoryId || ''
      this.referenceInventoryCode = row.InventoryCode || ''
      this.referencePageIndex = 1
      this.referenceTotalCount = 0
      this.referenceVisible = true
      this.loadReferenceMachineOptions()
      this.loadReferenceList()
    },
    ensureReferenceMachineOption(code) {
      const machine = String(code || '').trim()
      if (!machine) return
      if ((this.referenceMachineOptions || []).some((x) => String(x.WorkCenterCode) === machine)) return
      this.referenceMachineOptions = [{ WorkCenterCode: machine }, ...(this.referenceMachineOptions || [])]
    },
    loadReferenceMachineOptions() {
      const areaId = this.activeAreaTab ? Number(this.activeAreaTab) : null
      if (!areaId) {
        this.referenceMachineOptions = []
        this.ensureReferenceMachineOption(this.referenceMachineNo)
        return Promise.resolve()
      }
      const sortFilter = {
        filterConditions: [{ FieldName: 'AreaId', FieldValues: [areaId], Operator: 'Equals' }],
        sortConditions: [{ FieldName: 'WorkCenterCode', Operator: 'ASC' }]
      }
      return this.$http.post('/api/FactoryModel/GetWorkCenterList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          const list = Array.isArray(res.data) ? res.data : ((res.data && res.data.Collection) || [])
          this.referenceMachineOptions = list.filter((x) => x && x.WorkCenterCode)
        } else {
          this.referenceMachineOptions = []
        }
        this.ensureReferenceMachineOption(this.referenceMachineNo)
      }).catch(() => {
        this.referenceMachineOptions = []
        this.ensureReferenceMachineOption(this.referenceMachineNo)
      })
    },
    searchReferenceList() {
      this.referencePageIndex = 1
      this.loadReferenceList()
    },
    handleReferenceSizeChange(val) {
      this.referencePageSize = val
      this.referencePageIndex = 1
      this.loadReferenceList()
    },
    handleReferenceCurrentChange(val) {
      this.referencePageIndex = val
      this.loadReferenceList()
    },
    buildReferencePageQuery() {
      const query = {
        InspType: 1000,
        // 引用仅查已判定 / 已审核（逗号分隔）
        OrderStatus: '110,200',
        PageIndex: this.referencePageIndex || 1,
        PageSize: this.referencePageSize || 20
      }
      if (this.referenceDateRange && this.referenceDateRange.length === 2) {
        query.StartDate = this.referenceDateRange[0]
        query.EndDate = this.referenceDateRange[1]
      }
      if (this.referenceInventoryId) query.InventoryId = this.referenceInventoryId
      if (this.referenceInventoryCode) query.InventoryCode = this.referenceInventoryCode
      if (this.activeAreaTab) query.AreaId = Number(this.activeAreaTab)
      return query
    },
    loadReferenceList() {
      const targetId = this.referenceTarget && this.referenceTarget.InspOrderId
      const query = this.buildReferencePageQuery()
      this.referenceLoading = true
      this.$http.post('/api/QualityMgmt/GetInspOrderPage', JSON.stringify(query)).then((res) => {
        if (res.status !== 200) {
          this.referenceList = []
          this.referenceTotalCount = 0
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data || {}
        const list = (data.Collection || []).filter((row) => {
          if (!row || row.InspOrderId == null) return false
          if (targetId != null && String(row.InspOrderId) === String(targetId)) return false
          return true
        })
        this.referenceList = list
        this.referenceTotalCount = data.TotalCount || 0
        if (this.referenceSelectedId != null && !list.some((row) => row.InspOrderId == this.referenceSelectedId)) {
          this.referenceSelectedId = null
        }
      }).catch((res) => {
        this.referenceList = []
        this.referenceTotalCount = 0
        if (res) this.$message.error(this.resMessage(res))
      }).finally(() => { this.referenceLoading = false })
    },
    onReferenceCurrentChange(row) {
      this.referenceSelectedId = row ? row.InspOrderId : null
    },
    onReferenceRowDblclick(row) {
      if (!row || row.InspOrderId == null) return
      this.referenceSelectedId = row.InspOrderId
      this.confirmReferencePick()
    },
    confirmReferencePick() {
      const selected = this.referenceSelectedRow
      if (!selected) {
        this.$message.warning(this.$t('UI.请选择要引用的质检单'))
        return
      }
      this.applyReferenceSelection(selected)
    },
    fetchInspOrderDetail(id) {
      return this.$http.get(this.ipqcWorkOrderDetailApi(), { id }).then((res) => {
        if (res.status !== 200) return Promise.reject(res)
        return res.data || {}
      })
    },
    fetchSipById(id) {
      if (!id) return Promise.resolve(null)
      return this.$http.get('/api/QualityMgmt/GetSipById', { id }).then((res) => {
        if (res.status === 200) return res.data || null
        return null
      }).catch(() => null)
    },
    applyReferenceSelection(sourceRow) {
      const target = this.referenceTarget
      if (!target || !target.InspOrderId || !sourceRow || !sourceRow.InspOrderId || this.referenceApplying) return
      this.referenceApplying = true
      Promise.all([
        this.fetchInspOrderDetail(target.InspOrderId),
        this.fetchInspOrderDetail(sourceRow.InspOrderId)
      ]).then(([current, source]) => {
        const sipIds = []
          ;[current.SipId, source.SipId].forEach((id) => {
            if (id && !sipIds.some((exist) => String(exist) === String(id))) sipIds.push(id)
          })
        return Promise.all(sipIds.map((id) => this.fetchSipById(id).then((sip) => [id, sip]))).then((pairs) => {
          const sipMap = {}
          pairs.forEach(([id, sip]) => { sipMap[id] = sip })
          this.openReferencePreview(current, sipMap[current.SipId] || null, source, sipMap[source.SipId] || null)
        })
      }).catch((res) => {
        if (res) this.$message.error(this.resMessage(res))
      }).finally(() => { this.referenceApplying = false })
    },
    resolveReferenceTargetItems(currentSip, sourceSip, sourceColumns) {
      const currentItems = (currentSip && currentSip.SipInspItem) || []
      if (currentItems.length) return { items: currentItems, sip: currentSip, adoptSourceSip: false }
      const sourceItems = (sourceSip && sourceSip.SipInspItem) || []
      if (sourceItems.length) return { items: sourceItems, sip: sourceSip, adoptSourceSip: true }
      if ((sourceColumns || []).length) {
        return {
          items: sourceColumns.map((col) => {
            const sample = (col.rows && col.rows[0]) || {}
            return {
              SipInspItemId: col.SipInspItemId,
              InspItemName: col.InspItemName,
              InspItemSn: col.InspItemSn,
              ValueType: sample.ValueType != null ? sample.ValueType : sample._ValueType,
              IsKey: sample.IsKey != null ? sample.IsKey : sample._IsKey,
              LslValue: sample.LslValue != null ? sample.LslValue : sample._LslValue,
              UslValue: sample.UslValue != null ? sample.UslValue : sample._UslValue,
              NominalValue: sample.NominalValue != null ? sample.NominalValue : sample._NominalValue,
              UnitSymbol: sample.UnitSymbol || sample._UnitSymbol || '',
              MeasurementDevice: sample.MeasurementDevice || sample._MeasurementDevice || '',
              ValuePrecision: sample.ValuePrecision || sample._ValuePrecision || 0
            }
          }),
          sip: sourceSip,
          adoptSourceSip: true
        }
      }
      return { items: [], sip: null, adoptSourceSip: false }
    },
    refreshReferencedNumericResults(details) {
      ; (details || []).forEach((row) => {
        const valueType = row.ValueType != null ? row.ValueType : row._ValueType
        if (!this.isNumericType(valueType)) return
        this.onNumericChange(row, {
          LslValue: row._LslValue != null ? row._LslValue : row.LslValue,
          UslValue: row._UslValue != null ? row._UslValue : row.UslValue
        })
      })
    },
    openReferencePreview(current, currentSip, source, sourceSip) {
      const enrichedSource = this.enrichDetails(sourceSip || { SipInspItem: [] }, JSON.parse(JSON.stringify(source.InspOrderDetail || [])))
      const sourceColumns = groupDetailColumns(enrichedSource)
      if (!sourceColumns.length) {
        this.$message.warning(this.$t('UI.来源单没有检验记录'))
        return
      }
      const targetMeta = this.resolveReferenceTargetItems(currentSip, sourceSip, sourceColumns)
      if (!targetMeta.items.length) {
        this.$message.warning(this.$t('UI.当前单没有可用的SIP规程'))
        return
      }
      const sipId = targetMeta.adoptSourceSip ? source.SipId : current.SipId
      if (!sipId) {
        this.$message.warning(this.$t('UI.当前单没有可用的SIP规程'))
        return
      }
      const built = buildReferenceDetailRows(targetMeta.items, sourceColumns)
      if (!built.sns.length || !built.details.length) {
        this.$message.warning(this.$t('UI.来源单没有检验记录'))
        return
      }
      const sipForEnrich = (targetMeta.sip && targetMeta.sip.SipInspItem && targetMeta.sip.SipInspItem.length)
        ? targetMeta.sip
        : { SipInspItem: targetMeta.items }
      const details = this.enrichDetails(sipForEnrich, built.details)
      this.refreshReferencedNumericResults(details)
      const data = JSON.parse(JSON.stringify(current || {}))
      data.WorkOrderNo = data.SourceOrderNo || data.SourceNo || data.WorkOrderNo || ''
      data.ErpMfgOrderNo = data.MfgOrderNo || data.SourceOrderNo || data.SourceNo || ''
      data.MfgOrderNo = data.MfgOrderNo || ''
      data.SourceOrderNo = data.SourceOrderNo || data.SourceNo || ''
      if (data.InspOrderDate) {
        const orderDate = this.$moment(data.InspOrderDate)
        if (orderDate.isValid()) data.InspOrderDate = orderDate.format('YYYY-MM-DD')
      }
      data.InspOrderDetail = details
      data.Qty = built.sns.length
      data.SipId = sipId
      const sip = targetMeta.sip || {}
      if (targetMeta.adoptSourceSip) {
        data.SipName = sip.SipName || source.SipName || data.SipName
        data.SipVersion = sip.SipVersion || source.SipVersion || ''
        data._SipVersion = data.SipVersion
        if (sip.SipType != null) data._SipType = sip.SipType
        if (sip.InspType != null) data.InspType = sip.InspType
      } else {
        if (sip.SipType != null) data._SipType = sip.SipType
        if (sip.InspType != null) data.InspType = sip.InspType
        data.SipName = data.SipName || sip.SipName
        data.SipVersion = data.SipVersion || sip.SipVersion
        data._SipVersion = sip.SipVersion || data.SipVersion
      }
      this.formData = data
      this.snapshotDetails = JSON.parse(JSON.stringify(details))
      this.referenceSourceNo = source.InspOrderNo || ''
      this.referenceUnmatchedCurrent = built.unmatchedCurrent || []
      this.referenceUnmatchedSource = built.unmatchedSource || []
      this.isJudgeMode = false
      this.isSipEditMode = false
      this.canEdit = true
      this.dialogName = this.$t('UI.引用')
      this.isReferenceMode = true
      this.loadingEdit = false
      this.referenceVisible = false
      this.editVisible = true
      this.fillReferenceWorkOrderQty()
    },
    fillReferenceWorkOrderQty() {
      const data = this.formData
      if (!this.isReferenceMode || !data || !data.SourceId) return
      if (data.WorkOrderQty != null && Number(data.WorkOrderQty) !== 0) return
      this.$http.get('/api/OrderMgmt/GetWorkOrderById', { id: data.SourceId }).then((res) => {
        if (res.status === 200 && res.data && this.isReferenceMode && this.formData) {
          this.formData.WorkOrderQty = res.data.Qty != null ? res.data.Qty : null
          if (!this.formData.MachineNo) this.formData.MachineNo = res.data.WorkCenterCode || ''
        }
      }).catch(() => { })
    },
    backToReferencePick() {
      this.editVisible = false
      this.clearEditDialogState()
      this.referenceVisible = true
    },
    resetReferenceDetails() {
      this.formData.InspOrderDetail = JSON.parse(JSON.stringify(this.snapshotDetails || []))
    },
    referenceSampleQty(details) {
      const sns = new Set()
        ; (details || []).forEach((row) => {
          const sn = Number(row.InspSn)
          if (Number.isFinite(sn) && sn >= 1) sns.add(sn)
        })
      return sns.size || Number(this.formData.Qty) || 0
    },
    collectUnfilledRequiredNames(details) {
      const names = []
        ; (details || []).forEach((row) => {
          if (!isRiskInspItem(row)) return
          const result = this.toInt(row.InspResult)
          if (result === 1 || result === -1) return
          const name = row.InspItemName || row._InspItemName || ''
          if (name && !names.includes(name)) names.push(name)
        })
      return names
    },
    saveReference() {
      if (this.edit_loading || !this.isReferenceMode) return
      this.refreshReferencedNumericResults(this.formData.InspOrderDetail)
      const missing = this.collectUnfilledRequiredNames(this.formData.InspOrderDetail)
      if (missing.length) {
        this.$message.warning(this.$t('UI.请完成必检项目') + '：' + missing.join('、'))
        return
      }
      const details = this.prepareDetailsForSave()
      const judged = details.some((row) => {
        const result = this.toInt(row.InspResult)
        return result === 1 || result === -1
      })
      if (!judged) {
        this.$message.warning(this.$t('UI.请填写检验结果'))
        return
      }
      const judgeResult = details.some((row) => this.toInt(row.InspResult) === -1) ? -1 : 1
      this.edit_loading = true
      const payload = {
        ...this.formData,
        InspOrderDetail: details,
        Qty: this.referenceSampleQty(details),
        QualifiedQty: this.calcQualifiedQty(details),
        CreatedBy: this.$store.state.UserId,
        CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss')
      }
      Object.keys(payload).forEach((key) => { if (key.startsWith('_')) delete payload[key] })
      delete payload.InspOrderStatus
      delete payload.JudgedBy
      delete payload.JudgedByName
      delete payload.JudgedAt
      delete payload.ReviewedBy
      delete payload.ReviewedByName
      delete payload.ReviewedAt
      const finishJudgeError = (message) => {
        this.edit_loading = false
        this.$message.error(message || this.$t('UI.明细已保存，但判定未完成'))
        this.closeEditDialog()
        this.referenceVisible = false
        this.getData()
      }
      this.$http.post('/api/QualityMgmt/UpdateInspOrder', JSON.stringify(payload)).then((res) => {
        if (res.status !== 200) {
          this.edit_loading = false
          this.$message.error(this.resMessage(res))
          return
        }
        this.$http.get('/api/QualityMgmt/JudgeInspOrder', {
          id: payload.InspOrderId,
          userId: this.$store.state.UserId,
          result: judgeResult
        }).then((judgeRes) => {
          this.edit_loading = false
          if (judgeRes.status === 200) {
            this.$message.success(this.$t('UI.判定成功'))
            this.closeEditDialog()
            this.referenceVisible = false
            this.getData()
          } else {
            finishJudgeError(this.$t('UI.明细已保存，但判定未完成'))
          }
        }).catch(() => { finishJudgeError() })
      }).catch(() => { this.edit_loading = false })
    },
    handleCreate(index, row) {
      this.isCreateFromWait = true
      this.createOrderId = row.InspOrderId
      this.SipList = []
      this.sipDetail = null
      this.stagedBatches = []
      this.selectedItemIds = []
      this.batchQty = 1
      this.loading = true
      this.$http.get(this.ipqcWorkOrderDetailApi(), { id: row.InspOrderId }).then((res) => {
        this.loading = false
        if (res.status !== 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data || {}
        this.step1Visible = true
        // 技术员下拉按单据所属区域取；订单没带区域时用当前页签区域
        var dictArea = this.resolveAreaInfo()
        if (data.AreaCode) dictArea = { areaCode: data.AreaCode, areaName: data.AreaName }
        this.loadTechnicianList(dictArea)
        this.$nextTick(() => {
          this.addForm = {
            InspOrderId: data.InspOrderId,
            InspOrderNo: data.InspOrderNo,
            InspOrderDate: data.InspOrderDate ? this.$moment(data.InspOrderDate).format('YYYY-MM-DD') : this.$moment().format('YYYY-MM-DD'),
            SourceId: data.SourceId || '',
            WorkOrderNo: data.SourceOrderNo || data.WorkOrderNo || '',
            ErpMfgOrderNo: data.MfgOrderNo || '',
            WorkOrderQty: data.WorkOrderQty != null && Number(data.WorkOrderQty) !== 0 ? data.WorkOrderQty : null,
            MachineNo: data.MachineNo || '',
            Technician: data.Technician || '',
            InventoryId: data.InventoryId || '',
            InventoryCode: data.InventoryCode || '',
            InventoryName: data.InventoryName || '',
            BatchNo: data.BatchNo || '',
            SipId: data.SipId || null,
            SipName: data.SipName || '',
            Qty: data.Qty || 1,
            Memo: data.Memo || '',
            GeneratedBy: data.GeneratedBy || this.$store.state.UserId,
            GeneratedByName: data.GeneratedByName || this.$store.state.UserName || '',
            GeneratedAt: data.GeneratedAt ? this.formatDateTime(data.GeneratedAt) : this.$moment().format('YYYY-MM-DD HH:mm:ss'),
          }
          this.$refs.workOrderSelect && this.$refs.workOrderSelect.resetSearch()
          if (this.addForm.InventoryId) this.getSipList()
          if (this.addForm.SipId) this.onSipChange(this.addForm.SipId)
          if (this.isIpqcWorkOrderMode && this.addForm.SourceId && (
            this.addForm.WorkOrderQty == null || Number(this.addForm.WorkOrderQty) === 0 || !this.addForm.MachineNo
          )) {
            this.$http.get('/api/OrderMgmt/GetWorkOrderById', { id: this.addForm.SourceId }).then((woRes) => {
              if (woRes.status === 200 && woRes.data) {
                if (this.addForm.WorkOrderQty == null || Number(this.addForm.WorkOrderQty) === 0) {
                  this.addForm.WorkOrderQty = woRes.data.Qty != null ? woRes.data.Qty : null
                }
                if (!this.addForm.MachineNo) {
                  this.addForm.MachineNo = woRes.data.WorkCenterCode || ''
                }
              }
            }).catch(() => { })
          }
        })
      }).catch(() => { this.loading = false })
    },
    handleJudge(index, row) {
      this.judgeOrderId = row.InspOrderId
      const existing = row.InspResult
      if (this.isFqc) {
        this.judgeResult = (existing != null && existing !== '' && Number(existing) !== 0) ? Number(existing) : 1
      } else {
        this.judgeResult = null
      }
      if (!(this.InspOrderResultList || []).length) this.loadInspOrderResultList()
      this.openEdit(row.InspOrderId, false, 'judge')
    },
    handleJudgeUnqualified(index, row) {
      const doc = this
      doc.$confirmWithMemoMsg(doc.$t('UI.确定判定不合格吗？'), (memo) => {
        doc.$http.get('/api/QualityMgmt/JudgeUnQualified', {
          id: row.InspOrderId,
          userId: doc.$store.state.UserId,
          memo: memo || '',
        }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t('UI.判定成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    submitJudge() {
      if (this.judgeResult == null || Number(this.judgeResult) === 0) {
        this.$message.warning(this.$t('UI.请选择判定结果'))
        return
      }
      this.judgeLoading = true
      this.$http.get('/api/QualityMgmt/JudgeInspOrder', {
        id: this.judgeOrderId || (this.formData && this.formData.InspOrderId),
        userId: this.$store.state.UserId,
        result: Number(this.judgeResult)
      }).then((res) => {
        this.judgeLoading = false
        if (res.status === 200) {
          this.$message.success(this.$t('UI.判定成功'))
          this.editVisible = false
          this.isJudgeMode = false
          this.getData()
        } else this.$message.error(this.resMessage(res))
      }).catch(() => { this.judgeLoading = false })
    },
    handleUnJudge(index, row) {
      const doc = this
      doc.$confirm(doc.$t('UI.确定取消判定吗？'), doc.$t('UI.提示'), { type: 'warning' }).then(() => {
        doc.$http.get('/api/QualityMgmt/UnJudgeInspOrder', { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) { doc.$message.success(doc.$t('UI.取消判定成功')); doc.getData() }
          else doc.$message.error(doc.resMessage(res))
        })
      }).catch(() => { })
    },
    resolveActiveAreaCode() {
      const tab = this.activeAreaTab
      if (tab == null || tab === '') return null
      const list = this.AreaList || []
      const area = list.find((a) => String(a.AreaId) === String(tab))
      const code = area && area.AreaCode != null ? String(area.AreaCode).trim() : ''
      return code || null
    },
    handleExport() {
      if (!this.isPatrolMode) return
      if (this.$refs.patrolDailyPrint) {
        const areaId = this.activeAreaTab ? Number(this.activeAreaTab) : null
        this.$refs.patrolDailyPrint.open({ areaId, areaCode: this.resolveActiveAreaCode() })
      }
    },
    handleFirstArticleExport(index, row) {
      if (!this.isFirstArticleMode || !row) return
      if (this.$refs.firstArticlePrint) {
        this.$refs.firstArticlePrint.open(row, { areaCode: this.resolveActiveAreaCode() })
      }
    },
    check(index, row) {
      const doc = this
      doc.$confirmCheckMsg(function () {
        doc.$http.get('/api/QualityMgmt/ReviewInspOrder', { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) { doc.$message.success(doc.$t('UI.审核成功')); doc.getData() }
          else doc.$message.error(doc.resMessage(res))
        })
      })
    },
    handleSelectionChange(val) {
      this.multipleSelection = val || []
    },
    clearTableSelection() {
      this.multipleSelection = []
      if (this.$refs.multipleTable) {
        this.$refs.multipleTable.clearSelection()
      }
    },
    batchCheck() {
      if (!this.isIpqcWorkOrderMode) return Promise.resolve()
      const targets = (this.multipleSelection || []).filter((r) => this.CheckVisiable(r))
      if (!targets.length) {
        this.$message.warning(this.$t('UI.请选择需要审核的订单'))
        return Promise.resolve()
      }
      return this.$confirm(
        this.$t('UI.确定批量审核吗？'),
        this.$t('UI.提示'),
        {
          confirmButtonText: this.$t('UI.继续'),
          cancelButtonText: this.$t('UI.取消'),
          type: 'warning',
        }
      ).then(async () => {
        this.batchCheckLoading = true
        let ok = 0
        let fail = 0
        try {
          for (const row of targets) {
            try {
              const res = await this.$http.get('/api/QualityMgmt/ReviewInspOrder', {
                id: row.InspOrderId,
                userId: this.$store.state.UserId,
              })
              if (res.status === 200) {
                ok++
              } else {
                fail++
                this.$message.error(this.resMessage(res))
              }
            } catch (e) {
              fail++
            }
          }
          if (ok) {
            this.$message.success(this.$t('UI.审核成功') + '：' + ok + (fail ? '，失败：' + fail : ''))
          } else if (fail) {
            this.$message.error(this.$t('UI.操作失败'))
          }
          this.clearTableSelection()
          this.getData()
        } finally {
          this.batchCheckLoading = false
        }
      }).catch(() => { })
    },
    uncheck(index, row) {
      const doc = this
      doc.$confirmUnCheckMsg(function () {
        doc.$http.get('/api/QualityMgmt/UnReviewInspOrder', { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) { doc.$message.success(doc.$t('UI.撤销审核成功')); doc.getData() }
          else doc.$message.error(doc.resMessage(res))
        })
      })
    },
    deleteRow(index, row) {
      const doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/QualityMgmt/DeleteInspOrderById', { id: row.InspOrderId }).then((res) => {
          if (res.status === 200) { doc.$message.success(doc.$t('UI.删除成功')); doc.getData() }
          else doc.$message.error(doc.resMessage(res))
        })
      })
    },
  }
}
</script>

<style scoped>
.erp-qty-error :deep(.el-input__inner),
.erp-qty-error :deep(.el-input__wrapper input),
.erp-qty-error :deep(input) {
  color: #f56c6c !important;
  -webkit-text-fill-color: #f56c6c !important;
}
.view-switch__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.insp-status-tab-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #f56c6c;
  color: #fff;
  font-size: 11px;
  line-height: 1;
}
.sip-action-link {
  color: #409eff;
  text-decoration: underline;
  cursor: pointer;
}
:deep(.el-table .row-sip-unpublished > td.el-table__cell) {
  background-color: #ffcd86 !important;
}
:deep(.el-table .row-sip-missing > td.el-table__cell) {
  background-color: #f56c6c !important;
}
:deep(.el-table .row-sip-missing .sip-action-link) {
  color: #fff;
}
.area-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}
.area-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}
.item-select-table {
  width: 100%;
}
.insp-result-ok {
  color: #67c23a;
}
.insp-result-ng {
  color: #f56c6c;
}
.item-check-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
  width: 100%;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 8px 10px;
  box-sizing: border-box;
}
.item-check { margin-right: 0; height: auto; }
.item-empty { color: #909399; font-size: 13px; padding: 8px 0; }
.fqc-edit-layout {
  min-height: auto;
  max-height: calc(90vh - 160px);
}
.fqc-edit-layout .edit-left.edit-left-full {
  width: 100%;
  flex: 1;
  max-width: 100%;
  border-right: none;
  padding-right: 0;
}
.edit-layout {
  display: flex;
  gap: 16px;
  max-height: calc(90vh - 160px);
  overflow: hidden;
}
.edit-left {
  width: 280px;
  flex-shrink: 0;
  overflow-y: auto;
  border-right: 1px solid #ebeef5;
  padding-right: 10px;
}
.insp-order-image-item :deep(.el-form-item__content) {
  line-height: normal;
}
.insp-order-image-item :deep(.el-upload--picture-card),
.insp-order-image-item :deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 72px;
  height: 72px;
}
.edit-right {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  font-size: 14px;
  color: #606266;
  display: flex;
  flex-direction: column;
}
.sip-field-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}
.sip-field-row .el-input {
  flex: 1;
  min-width: 0;
}
.sip-edit-btn {
  flex-shrink: 0;
}
.sip-edit-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sip-edit-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  flex-shrink: 0;
}
.sip-edit-panel .el-table {
  flex: 1;
}
.count-box {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 12px;
  margin-bottom: 14px;
}
.count-box:last-child {
  margin-bottom: 0;
}
.type-block {
  margin-bottom: 14px;
}
.type-block:last-child {
  margin-bottom: 0;
}
.type-chunk {
  margin-bottom: 12px;
}
.type-chunk:last-child {
  margin-bottom: 0;
}
.matrix-header-wrap {
  position: sticky;
  top: 0;
  z-index: 2;
  background: #fff;
}
.type-block + .type-block {
  padding-top: 12px;
  border-top: 1px dashed #e4e7ed;
}
.matrix-header-row,
.matrix-data-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.matrix-data-row {
  margin-top: 10px;
  align-items: center;
}
.meta-label-col,
.sn-spacer {
  flex-shrink: 0;
  width: 72px;
}
.meta-label-col {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 0;
  padding-top: 0;
}
.meta-label,
.meta-val {
  min-height: 22px;
  line-height: 22px;
  font-size: 13px;
  color: #606266;
  box-sizing: border-box;
}
.meta-label {
  text-align: right;
  padding-right: 4px;
  white-space: nowrap;
}
.meta-val {
  text-align: center;
  word-break: break-all;
  font-variant-numeric: tabular-nums;
}
.optional-insp-tag { color: #f56c6c; font-weight: normal; }
.meta-val-name {
  font-weight: 600;
  color: #303133;
}
.sn-badge {
  flex-shrink: 0;
  width: 72px;
  height: 28px;
  line-height: 26px;
  text-align: center;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  color: #606266;
  font-size: 14px;
  box-sizing: border-box;
}
.col-grid {
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 10px;
  max-width: 100%;
}
.col-grid-string {
  max-width: none;
  width: 100%;
}
.col-header {
  text-align: center;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.item-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  line-height: 1.4;
  word-break: break-all;
}
.section-divider {
  margin: 10px 0 0 82px;
  border-top: 1px solid #dcdfe6;
}
.col-cell {
  min-width: 0;
  display: flex;
  justify-content: center;
}
.col-grid-string .col-cell {
  width: 100%;
  justify-content: stretch;
}
.col-grid-string .col-header {
  text-align: center;
}
.cell-input {
  width: 100%;
}
.cell-input.cell-input-ng :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset;
  background-color: #fef0f0;
}
.cell-input.cell-input-ng :deep(.el-input__inner) {
  color: #f56c6c !important;
  -webkit-text-fill-color: #f56c6c !important;
}
.bool-group {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  width: 100%;
}
.bool-group.is-picked :deep(.el-radio) {
  opacity: 0.35;
  transition: opacity 0.15s;
}
.bool-group.is-picked :deep(.el-radio.is-checked) {
  opacity: 1;
}
.ng-text { color: #f56c6c; }
.ok-text { color: #67c23a; }
.string-cell {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.string-cell .cell-input {
  flex: 1;
  min-width: 0;
}
.string-result {
  flex-shrink: 0;
  white-space: nowrap;
}
.nodata {
  text-align: center;
  color: #909399;
  padding: 40px 0;
}

.judge-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
}
.judge-result-label {
  color: #606266;
  font-size: 14px;
  margin-right: 4px;
}
.judge-result-select {
  width: 200px;
  margin-right: 8px;
}
.reference-hint {
  margin-bottom: 10px;
}
.reference-hint :deep(.el-alert__description),
.reference-hint :deep(.el-alert__title) {
  white-space: normal;
  line-height: 1.5;
}
.reference-filters {
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}
.reference-filter-item {
  flex: 0 0 auto;
  min-width: 0;
}
.reference-filter-item.is-date {
  width: 300px;
}
.reference-filter-item.is-product {
  width: 260px;
  height: 28px;
}
.reference-filter-item.is-machine {
  width: 200px;
}
.list-footer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.list-summary {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #606266;
  font-size: 13px;
  white-space: nowrap;
}
.reference-filter-item :deep(.el-date-editor),
.reference-filter-item :deep(.el-input),
.reference-filter-item :deep(.el-select) {
  width: 100% !important;
}
.reference-filter-item :deep(.el-date-editor.el-input__wrapper),
.reference-filter-item :deep(.el-range-editor.el-input__wrapper) {
  width: 100% !important;
  max-width: 100%;
}
.reference-radio :deep(.el-radio__label) {
  display: none;
  padding-left: 0;
}
.insp-order-embed {
  display: contents;
}
</style>
