<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.原料管理')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.ProductId" v-model:keyword="searchData.ProductCode" :placeholder="$t('UI.产品')"></inventory-select>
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
        <el-tab-pane v-for="area in AreaList" :key="getAreaId(area)" :label="area.AreaName" :name="String(getAreaId(area))" />
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table :height="tableHeight" :data="orderList" border row-key="MfgOrderId" :expand-row-keys="expandRowKeys" ref="orderTable" header-cell-class-name="table-header" v-loading="loading" @expand-change="onExpandChange">
          <el-table-column type="expand" fixed="left">
            <template #default="{ row }">
              <div class="expand-panel" v-if="expandState.mfgOrderId === row.MfgOrderId">
                <el-tabs v-model="expandState.activeTab" @tab-change="onDetailTabChange">
                  <el-tab-pane :label="$t('UI.备料')" name="call">
                    <!-- <div class="detail-toolbar">
                      <el-button class="add-action-btn" @click="handleAddCall(row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
                    </div> -->
                    <el-table :data="detailData.call.list" border size="small" v-loading="detailData.call.loading" max-height="320">
                      <el-table-column prop="InventoryCode" :label="$t('UI.物料编码')" />
                      <el-table-column prop="InventoryName" :label="$t('UI.物料名称')" />
                      <el-table-column prop="BatchNo" :label="$t('UI.批次号')" show-overflow-tooltip />
                      <el-table-column prop="RequestQty" :label="$t('UI.数量')" width="80" />
                      <el-table-column prop="InventoryUnitName" :label="$t('UI.单位')" width="70" />
                      <el-table-column prop="RequestByUserName" :label="$t('UI.操作人')" width="100" />
                      <el-table-column prop="RequestAt" :label="$t('UI.操作时间')" width="180">
                        <template #default="{row: item}">{{ formatDateTime(item.RequestAt) }}</template>
                      </el-table-column>
                      <el-table-column prop="Memo" :label="$t('UI.备注')" show-overflow-tooltip />
                      <el-table-column :label="$t('UI.是否收料')" width="90" align="center">
                        <template #default="{ row: item }">
                          <el-tag :type="item.IsRecived ? 'success' : 'info'" disable-transitions>{{ item.IsRecived ? $t('UI.是') : $t('UI.否') }}</el-tag>
                        </template>
                      </el-table-column>
                      <el-table-column :label="$t('UI.操作')" width="120" align="center" fixed="right">
                        <template #default="{row: item, $index}">
                          <div class="table-set-btn">
                            <el-button text class="table-btn" @click="handleEditCall($index, item)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                            <!-- <el-button text class="table-del table-btn" @click="deleteCall($index, item)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button> -->
                          </div>
                        </template>
                      </el-table-column>
                    </el-table>
                    <div class="pagination detail-pagination">
                      <el-pagination small @size-change="(v) => onDetailSizeChange('call', v)" @current-change="(v) => onDetailPageChange('call', v)" :current-page="detailData.call.pageIndex" :page-sizes="[10, 20, 50]" :page-size="detailData.call.pageSize" layout="total, sizes, prev, pager, next" :total="detailData.call.total" />
                    </div>
                  </el-tab-pane>
                  <el-tab-pane :label="$t('UI.收料')" name="receive">
                    <!-- <div class="detail-toolbar">
                      <el-button class="add-action-btn" @click="handleAddReceive(row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
                    </div> -->
                    <el-table :data="detailData.receive.list" border size="small" v-loading="detailData.receive.loading" max-height="320">

                      <el-table-column prop="InventoryCode" :label="$t('UI.物料编码')" />
                      <el-table-column prop="InventoryName" :label="$t('UI.物料名称')" />
                      <el-table-column prop="BatchNo" :label="$t('UI.批次号')" show-overflow-tooltip />
                      <el-table-column prop="ReceivedQty" :label="$t('UI.数量')" width="80" />
                      <el-table-column prop="InventoryUnitName" :label="$t('UI.单位')" width="70" />
                      <el-table-column prop="ReceivedByUserName" :label="$t('UI.操作人')" width="100" />
                      <el-table-column prop="ReceivedAt" :label="$t('UI.操作时间')" width="180">
                        <template #default="{row: item}">{{ formatDateTime(item.ReceivedAt) }}</template>
                      </el-table-column>
                      <el-table-column prop="Memo" :label="$t('UI.备注')" show-overflow-tooltip />
                      <el-table-column :label="$t('UI.操作')" width="120" align="center" fixed="right">
                        <template #default="{row: item, $index}">
                          <div class="table-set-btn">
                            <!-- <el-button text class="table-btn" @click="handleEditReceive($index, item)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button> -->
                            <el-button text class="table-del table-btn" @click="deleteReceive($index, item)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                          </div>
                        </template>
                      </el-table-column>
                    </el-table>
                    <div class="pagination detail-pagination">
                      <el-pagination small @size-change="(v) => onDetailSizeChange('receive', v)" @current-change="(v) => onDetailPageChange('receive', v)" :current-page="detailData.receive.pageIndex" :page-sizes="[10, 20, 50]" :page-size="detailData.receive.pageSize" layout="total, sizes, prev, pager, next" :total="detailData.receive.total" />
                    </div>
                  </el-tab-pane>
                  <el-tab-pane :label="$t('UI.耗料')" name="consume">
                    <div class="detail-toolbar">
                      <el-button class="add-action-btn" @click="handleAddConsume(row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
                    </div>
                    <el-table :data="detailData.consume.list" border size="small" v-loading="detailData.consume.loading" max-height="320">

                      <el-table-column prop="InventoryCode" :label="$t('UI.物料编码')" />
                      <el-table-column prop="InventoryName" :label="$t('UI.物料名称')" />
                      <el-table-column prop="BatchNo" :label="$t('UI.批次号')" show-overflow-tooltip />
                      <el-table-column prop="ConsumedQty" :label="$t('UI.数量')" width="80" />
                      <el-table-column prop="ConsumptionMode" :label="$t('UI.耗料方式')" width="100">
                        <template #default="{row: item}">{{ getConsumptionModeText(item.ConsumptionMode) }}</template>
                      </el-table-column>
                      <el-table-column prop="ConsumedByUserName" :label="$t('UI.操作人')" width="100" />
                      <el-table-column prop="ConsumedAt" :label="$t('UI.操作时间')" width="180">
                        <template #default="{row: item}">{{ formatDateTime(item.ConsumedAt) }}</template>
                      </el-table-column>
                      <el-table-column prop="Memo" :label="$t('UI.备注')" show-overflow-tooltip />
                      <el-table-column :label="$t('UI.操作')" width="120" align="center" fixed="right">
                        <template #default="{row: item, $index}">
                          <div class="table-set-btn">
                            <el-button text class="table-btn" @click="handleEditConsume($index, item)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                            <el-button text class="table-del table-btn" @click="deleteConsume($index, item)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                          </div>
                        </template>
                      </el-table-column>
                    </el-table>
                    <div class="pagination detail-pagination">
                      <el-pagination small @size-change="(v) => onDetailSizeChange('consume', v)" @current-change="(v) => onDetailPageChange('consume', v)" :current-page="detailData.consume.pageIndex" :page-sizes="[10, 20, 50]" :page-size="detailData.consume.pageSize" layout="total, sizes, prev, pager, next" :total="detailData.consume.total" />
                    </div>
                  </el-tab-pane>
                  <el-tab-pane :label="$t('UI.退料')" name="return">
                    <div class="detail-toolbar">
                      <el-button class="add-action-btn" @click="handleAddReturn(row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
                    </div>
                    <el-table :data="detailData.return.list" border size="small" v-loading="detailData.return.loading" max-height="320">

                      <el-table-column prop="InventoryCode" :label="$t('UI.物料编码')" />
                      <el-table-column prop="InventoryName" :label="$t('UI.物料名称')" />
                      <el-table-column prop="BatchNo" :label="$t('UI.批次号')" show-overflow-tooltip />
                      <el-table-column prop="ReturnQty" :label="$t('UI.数量')" width="80" />
                      <el-table-column prop="ReturnReason" :label="$t('UI.退料原因')" show-overflow-tooltip />
                      <el-table-column prop="ReturnByUserName" :label="$t('UI.操作人')" width="100" />
                      <el-table-column prop="ReturnAt" :label="$t('UI.操作时间')" width="180">
                        <template #default="{row: item}">{{ formatDateTime(item.ReturnAt) }}</template>
                      </el-table-column>
                      <el-table-column :label="$t('UI.操作')" width="120" align="center" fixed="right">
                        <template #default="{row: item, $index}">
                          <div class="table-set-btn">
                            <el-button text class="table-btn" @click="handleEditReturn($index, item)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                            <el-button text class="table-del table-btn" @click="deleteReturn($index, item)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                          </div>
                        </template>
                      </el-table-column>
                    </el-table>
                    <div class="pagination detail-pagination">
                      <el-pagination small @size-change="(v) => onDetailSizeChange('return', v)" @current-change="(v) => onDetailPageChange('return', v)" :current-page="detailData.return.pageIndex" :page-sizes="[10, 20, 50]" :page-size="detailData.return.pageSize" layout="total, sizes, prev, pager, next" :total="detailData.return.total" />
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </div>
            </template>
          </el-table-column>

          <el-table-column
            v-for="col in columns"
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
              <template v-else-if="col.cellType === 'mfgOrderStatus'">
                <div v-show="row.MfgOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.创建') }}</div>
                <div v-show="row.MfgOrderStatus=='200'" class="tag-status tag-status-yellow">{{ $t('UI.下达') }}</div>
                <div v-show="row.MfgOrderStatus=='210'" class="tag-status tag-status-green">{{ $t('UI.进行') }}</div>
                <div v-show="row.MfgOrderStatus=='300'" class="tag-status tag-status-blue">{{ $t('UI.状态完工') }}</div>
                <div v-show="row.MfgOrderStatus=='310'" class="tag-status tag-status-teal">{{ $t('UI.入库') }}</div>
                <div v-show="row.MfgOrderStatus=='400'" class="tag-status tag-status-gray">{{ $t('UI.关闭') }}</div>
              </template>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount" />
      </div>
    </div>

    <!-- 备料 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="callDialogName" v-model="callVisible" :close-on-click-modal="false">
      <el-form ref="callForm" :model="callFormData" label-width="100px" :rules="callRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.制造订单')">
              <el-input :model-value="currentOrder.MfgOrderNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料') + ':'" prop="InventoryId">
              <inventory-select v-model="callFormData.InventoryId" :name="callFormData.InventoryName" :disabled="isCallEdit" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.批次号') + ':'" prop="BatchNo">
              <el-input v-model="callFormData.BatchNo" :disabled="isCallEdit" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.数量') + ':'" prop="RequestQty">
              <el-input-number :min="0" :controls="false" :disabled="isCallEdit" v-model="callFormData.RequestQty" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize :disabled="isCallEdit" v-model="callFormData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col v-if="isCallEdit" :span="24">
            <el-form-item :label="$t('UI.是否收料') + ':'">
              <el-switch v-model="callFormData.IsRecived"></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveCall" :loading="call_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="callVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 收料 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="receiveDialogName" v-model="receiveVisible" :close-on-click-modal="false">
      <el-form ref="receiveForm" :model="receiveFormData" label-width="100px" :rules="receiveRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.制造订单')">
              <el-input :model-value="currentOrder.MfgOrderNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料') + ':'" prop="InventoryId">
              <inventory-select v-model="receiveFormData.InventoryId" :name="receiveFormData.InventoryName" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.批次号') + ':'" prop="BatchNo">
              <el-input v-model="receiveFormData.BatchNo" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.数量') + ':'" prop="ReceivedQty">
              <el-input-number :min="0" :controls="false" v-model="receiveFormData.ReceivedQty" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="receiveFormData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveReceive" :loading="receive_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="receiveVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 耗料 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="consumeDialogName" v-model="consumeVisible" :close-on-click-modal="false">
      <el-form ref="consumeForm" :model="consumeFormData" label-width="100px" :rules="consumeRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.制造订单')">
              <el-input :model-value="currentOrder.MfgOrderNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料') + ':'" prop="InventoryId">
              <inventory-select v-model="consumeFormData.InventoryId" :name="consumeFormData.InventoryName" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.批次号') + ':'" prop="BatchNo">
              <el-input v-model="consumeFormData.BatchNo" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.数量') + ':'" prop="ConsumedQty">
              <el-input-number :min="0" :controls="false" v-model="consumeFormData.ConsumedQty" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.耗料方式') + ':'" prop="ConsumptionMode">
              <el-select v-model="consumeFormData.ConsumptionMode" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in ConsumptionModeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="consumeFormData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveConsume" :loading="consume_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="consumeVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 退料 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="returnDialogName" v-model="returnVisible" :close-on-click-modal="false">
      <el-form ref="returnForm" :model="returnFormData" label-width="100px" :rules="returnRules">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.制造订单')">
              <el-input :model-value="currentOrder.MfgOrderNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.物料') + ':'" prop="InventoryId">
              <inventory-select v-model="returnFormData.InventoryId" :name="returnFormData.InventoryName" :placeholder="$t('UI.请选择')"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.批次号') + ':'" prop="BatchNo">
              <el-input v-model="returnFormData.BatchNo" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.数量') + ':'" prop="ReturnQty">
              <el-input-number :min="0" :controls="false" v-model="returnFormData.ReturnQty" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.退料原因') + ':'">
              <el-input type="textarea" autosize v-model="returnFormData.ReturnReason" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveReturn" :loading="return_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="returnVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>

<script>
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/materialMgmt'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

export default {
  name: 'MaterialMgmt',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'WOM.MaterialMgmt.',
      activeAreaId: '',
      ErpOrderStatusList: [],
      loading: false,
      AreaList: [],
      orderList: [],
      TotalCount: 0,
      searchData: {
        QuickKeyword: '',
        ProductId: '',
        ProductCode: '',
        MfgOrderNo: '',
        DataRangeList: [],
        PageIndex: 1,
        PageSize: 20,
      },
      expandRowKeys: [],
      expandState: {
        mfgOrderId: null,
        activeTab: 'call',
      },
      detailData: {
        call: { list: [], total: 0, pageIndex: 1, pageSize: 20, loading: false },
        receive: { list: [], total: 0, pageIndex: 1, pageSize: 20, loading: false },
        consume: { list: [], total: 0, pageIndex: 1, pageSize: 20, loading: false },
        return: { list: [], total: 0, pageIndex: 1, pageSize: 20, loading: false },
      },
      currentOrder: {},
      ConsumptionModeList: [],
      callVisible: false,
      receiveVisible: false,
      consumeVisible: false,
      returnVisible: false,
      call_loading: false,
      receive_loading: false,
      consume_loading: false,
      return_loading: false,
      callDialogName: this.$t('UI.备料'),
      receiveDialogName: this.$t('UI.收料'),
      consumeDialogName: this.$t('UI.耗料'),
      returnDialogName: this.$t('UI.退料'),
      callFormData: {},
      receiveFormData: {},
      consumeFormData: {},
      returnFormData: {},
      callRules: {
        InventoryId: [{ required: true, message: this.$t('UI.请选择物料'), trigger: 'change' }],
        RequestQty: [{ required: true, message: this.$t('UI.请填写数量'), trigger: 'change' }],
      },
      receiveRules: {
        InventoryId: [{ required: true, message: this.$t('UI.请选择物料'), trigger: 'change' }],
        BatchNo: [{ required: true, message: this.$t('UI.请输入批次号'), trigger: 'change' }],
        ReceivedQty: [{ required: true, message: this.$t('UI.请填写数量'), trigger: 'change' }],
      },
      consumeRules: {
        InventoryId: [{ required: true, message: this.$t('UI.请选择物料'), trigger: 'change' }],
        BatchNo: [{ required: true, message: this.$t('UI.请输入批次号'), trigger: 'change' }],
        ConsumedQty: [{ required: true, message: this.$t('UI.请填写数量'), trigger: 'change' }],
        ConsumptionMode: [{ required: true, message: this.$t('UI.请选择耗料方式'), trigger: 'change' }],
      },
      returnRules: {
        InventoryId: [{ required: true, message: this.$t('UI.请选择物料'), trigger: 'change' }],
        BatchNo: [{ required: true, message: this.$t('UI.请输入批次号'), trigger: 'change' }],
        ReturnQty: [{ required: true, message: this.$t('UI.请填写数量'), trigger: 'change' }],
      },
    }
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0;
      return this.$store.state.maxTableHeight - offset;
    },
    isCallEdit() {
      return !!this.callFormData.Id;
    },
  },
  async mounted() {
    await this.loadColumns();
    this.getErpOrderStatusList();
    this.getConsumptionModeList();
    this.getAreaList();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    getErpOrderStatusList() {
      this.$http.post('/api/OrderMgmt/GetErpOrderStatusList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.ErpOrderStatusList = res.data || [];
        }
      });
    },
    getErpStatusText(status) {
      const o = (this.ErpOrderStatusList || []).find(a => a.EnumValue == status);
      return o ? o.DisplayName : (status ?? '');
    },
    getAreaId(item) {
      return item.AreaId != null ? item.AreaId : item.Id;
    },
    formatDateTime(val) {
      if (!val) return '';
      return this.$moment(val).format('YYYY-MM-DD HH:mm:ss');
    },
    getConsumptionModeText(mode) {
      const item = this.ConsumptionModeList.find(a => a.EnumValue == mode);
      return item ? item.DisplayName : '';
    },
    getConsumptionModeList() {
      this.$http.post('/api/RawMaterialMgmt/GetConsumptionModeList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.ConsumptionModeList = res.data;
        }
      });
    },
    getAreaList() {
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
        sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
      })).then(res => {
        if (res.status == 200) {
          this.AreaList = res.data.Collection || res.data;
          if (this.AreaList.length > 0) {
            this.activeAreaId = String(this.getAreaId(this.AreaList[0]));
            this.getOrderList();
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    onAreaTabChange() {
      this.$nextTick(() => {
        this.collapseExpand();
        this.searchData.PageIndex = 1;
        this.getOrderList();
      });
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
      this.searchData.ProductId = '';
      this.searchData.ProductCode = '';
      this.searchData.MfgOrderNo = '';
      this.searchData.DataRangeList = [];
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
        if (this.searchData.MfgOrderNo) {
          filters.push({ FieldName: 'MfgOrderNo', FieldValues: [this.searchData.MfgOrderNo], Operator: 'Contains' });
        }
        if (this.searchData.ProductId) {
          filters.push({ FieldName: 'ProductId', FieldValues: [this.searchData.ProductId], Operator: 'Equals' });
        } else if (this.searchData.ProductCode) {
          filters.push({ FieldName: 'ProductCode', FieldValues: [this.searchData.ProductCode], Operator: 'Contains' });
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format('YYYY-MM-DD')], Operator: 'IsGreaterThanOrEqaulTo' });
          filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format('YYYY-MM-DD')], Operator: 'IsLessThan' });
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
      this.expandState.activeTab = 'call';
      this.loadDetailTab('call');
    },
    onDetailTabChange(tabName) {
      this.loadDetailTab(tabName);
    },
    loadDetailTab(tabName) {
      if (!this.expandState.mfgOrderId) return;
      const cfg = this.detailData[tabName];
      if (!cfg) return;
      cfg.loading = true;
      const apiMap = {
        call: '/api/RawMaterialMgmt/GetMaterialRequirementList',
        receive: '/api/RawMaterialMgmt/GetMaterialReciveList',
        consume: '/api/RawMaterialMgmt/GetMaterialConsumptionList',
        return: '/api/RawMaterialMgmt/GetMaterialReturnList',
      };
      const sortFilter = {
        sortConditions: [{ FieldName: 'Id', Operator: 'ASC' }],
        pageCondition: { PageIndex: cfg.pageIndex, PageSize: cfg.pageSize },
        filterConditions: [
          { FieldName: 'MfgOrderId', FieldValues: [this.expandState.mfgOrderId], Operator: 'Equals' },
        ],
      };
      this.$http.post(apiMap[tabName], JSON.stringify(sortFilter)).then(res => {
        cfg.loading = false;
        if (res.status == 200) {
          const result = res.data;
          cfg.total = result.TotalCount;
          cfg.list = result.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        cfg.loading = false;
      });
    },
    onDetailSizeChange(tabName, val) {
      const cfg = this.detailData[tabName];
      cfg.pageSize = val;
      cfg.pageIndex = 1;
      this.loadDetailTab(tabName);
    },
    onDetailPageChange(tabName, val) {
      this.detailData[tabName].pageIndex = val;
      this.loadDetailTab(tabName);
    },
    reloadCurrentDetailTab() {
      if (this.expandState.activeTab) {
        this.loadDetailTab(this.expandState.activeTab);
      }
    },
    setCurrentOrder(row) {
      this.currentOrder = {
        MfgOrderId: row.MfgOrderId,
        MfgOrderNo: row.MfgOrderNo,
      };
    },
    handleAddCall(row) {
      this.setCurrentOrder(row);
      this.call_loading = false;
      this.callDialogName = this.$t('UI.备料');
      this.callVisible = true;
      this.$nextTick(() => {
        this.callFormData = {
          MfgOrderId: row.MfgOrderId,
          MfgOrderNo: row.MfgOrderNo,
        };
        this.$refs.callForm && this.$refs.callForm.resetFields();
        this.callFormData.MfgOrderId = row.MfgOrderId;
        this.callFormData.MfgOrderNo = row.MfgOrderNo;
      });
    },
    handleEditCall(index, row) {
      this.call_loading = false;
      this.callDialogName = this.$t('UI.编辑');
      this.currentOrder = { MfgOrderId: row.MfgOrderId, MfgOrderNo: row.MfgOrderNo };
      this.$http.get('/api/RawMaterialMgmt/GetMaterialRequirementById', { id: row.Id }).then(res => {
        if (res.status == 200) {
          this.callFormData = res.data;
          this.callVisible = true;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    saveCall() {
      this.$refs.callForm.validate(valid => {
        if (!valid || this.call_loading) return;
        this.call_loading = true;
        if (!this.callFormData.Id) {
          this.callFormData.RequestByUserID = this.$store.state.UserId;
          this.callFormData.RequestAt = this.$moment().format('YYYY-MM-DD HH:mm:ss');
        }
        const url = !this.callFormData.Id
          ? '/api/RawMaterialMgmt/CreateMaterialRequirement'
          : '/api/RawMaterialMgmt/UpdateMaterialRequirement';
        this.$http.post(url, JSON.stringify(this.callFormData)).then(res => {
          this.call_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'));
            this.callVisible = false;
            this.reloadCurrentDetailTab();
          } else {
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.call_loading = false;
        });
      });
    },
    deleteCall(index, row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/RawMaterialMgmt/DeleteMaterialRequirementById', { id: row.Id }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'));
            this.reloadCurrentDetailTab();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    handleAddReceive(row) {
      this.setCurrentOrder(row);
      this.receive_loading = false;
      this.receiveDialogName = this.$t('UI.收料');
      this.receiveVisible = true;
      this.$nextTick(() => {
        this.receiveFormData = {
          MfgOrderId: row.MfgOrderId,
          MfgOrderNo: row.MfgOrderNo,
        };
        this.$refs.receiveForm && this.$refs.receiveForm.resetFields();
        this.receiveFormData.MfgOrderId = row.MfgOrderId;
        this.receiveFormData.MfgOrderNo = row.MfgOrderNo;
      });
    },
    handleEditReceive(index, row) {
      this.receive_loading = false;
      this.receiveDialogName = this.$t('UI.编辑');
      this.currentOrder = { MfgOrderId: row.MfgOrderId, MfgOrderNo: row.MfgOrderNo };
      this.$http.get('/api/RawMaterialMgmt/GetMaterialReciveById', { id: row.Id }).then(res => {
        if (res.status == 200) {
          this.receiveFormData = res.data;
          this.receiveVisible = true;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    saveReceive() {
      this.$refs.receiveForm.validate(valid => {
        if (!valid || this.receive_loading) return;
        this.receive_loading = true;
        this.receiveFormData.ReceivedByUserID = this.$store.state.UserId;
        this.receiveFormData.ReceivedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss');
        const url = !this.receiveFormData.Id ? '/api/RawMaterialMgmt/CreateMaterialRecive' : '/api/RawMaterialMgmt/UpdateMaterialRecive';
        this.$http.post(url, JSON.stringify(this.receiveFormData)).then(res => {
          this.receive_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'));
            this.receiveVisible = false;
            this.reloadCurrentDetailTab();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    deleteReceive(index, row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/RawMaterialMgmt/DeleteMaterialReciveById', { id: row.Id }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'));
            this.reloadCurrentDetailTab();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    handleAddConsume(row) {
      this.setCurrentOrder(row);
      this.consume_loading = false;
      this.consumeDialogName = this.$t('UI.耗料');
      this.consumeVisible = true;
      this.$nextTick(() => {
        this.consumeFormData = {
          MfgOrderId: row.MfgOrderId,
          MfgOrderNo: row.MfgOrderNo,
        };
        this.$refs.consumeForm && this.$refs.consumeForm.resetFields();
        this.consumeFormData.MfgOrderId = row.MfgOrderId;
        this.consumeFormData.MfgOrderNo = row.MfgOrderNo;
      });
    },
    handleEditConsume(index, row) {
      this.consume_loading = false;
      this.consumeDialogName = this.$t('UI.编辑');
      this.currentOrder = { MfgOrderId: row.MfgOrderId, MfgOrderNo: row.MfgOrderNo };
      this.$http.get('/api/RawMaterialMgmt/GetMaterialConsumptionById', { id: row.Id }).then(res => {
        if (res.status == 200) {
          this.consumeFormData = res.data;
          this.consumeVisible = true;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    saveConsume() {
      this.$refs.consumeForm.validate(valid => {
        if (!valid || this.consume_loading) return;
        this.consume_loading = true;
        this.consumeFormData.ConsumedByUserID = this.$store.state.UserId;
        this.consumeFormData.ConsumedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss');
        const url = !this.consumeFormData.Id ? '/api/RawMaterialMgmt/CreateMaterialConsumption' : '/api/RawMaterialMgmt/UpdateMaterialConsumption';
        this.$http.post(url, JSON.stringify(this.consumeFormData)).then(res => {
          this.consume_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'));
            this.consumeVisible = false;
            this.reloadCurrentDetailTab();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    deleteConsume(index, row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/RawMaterialMgmt/DeleteMaterialConsumptionById', { id: row.Id }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'));
            this.reloadCurrentDetailTab();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    handleAddReturn(row) {
      this.setCurrentOrder(row);
      this.return_loading = false;
      this.returnDialogName = this.$t('UI.退料');
      this.returnVisible = true;
      this.$nextTick(() => {
        this.returnFormData = {
          MfgOrderId: row.MfgOrderId,
          MfgOrderNo: row.MfgOrderNo,
        };
        this.$refs.returnForm && this.$refs.returnForm.resetFields();
        this.returnFormData.MfgOrderId = row.MfgOrderId;
        this.returnFormData.MfgOrderNo = row.MfgOrderNo;
      });
    },
    handleEditReturn(index, row) {
      this.return_loading = false;
      this.returnDialogName = this.$t('UI.编辑');
      this.currentOrder = { MfgOrderId: row.MfgOrderId, MfgOrderNo: row.MfgOrderNo };
      this.$http.get('/api/RawMaterialMgmt/GetMaterialReturnById', { id: row.Id }).then(res => {
        if (res.status == 200) {
          this.returnFormData = res.data;
          this.returnVisible = true;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    saveReturn() {
      this.$refs.returnForm.validate(valid => {
        if (!valid || this.return_loading) return;
        this.return_loading = true;
        this.returnFormData.ReturnByUserID = this.$store.state.UserId;
        this.returnFormData.ReturnAt = this.$moment().format('YYYY-MM-DD HH:mm:ss');
        const url = !this.returnFormData.Id ? '/api/RawMaterialMgmt/CreateMaterialReturn' : '/api/RawMaterialMgmt/UpdateMaterialReturn';
        this.$http.post(url, JSON.stringify(this.returnFormData)).then(res => {
          this.return_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'));
            this.returnVisible = false;
            this.reloadCurrentDetailTab();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    deleteReturn(index, row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/RawMaterialMgmt/DeleteMaterialReturnById', { id: row.Id }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'));
            this.reloadCurrentDetailTab();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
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
  padding: 0 16px 16px;
}
.detail-toolbar {
  margin-bottom: 10px;
}
.detail-pagination {
  margin-top: 10px;
  text-align: right;
}
</style>
