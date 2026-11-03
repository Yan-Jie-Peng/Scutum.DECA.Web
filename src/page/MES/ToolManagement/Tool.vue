<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="pageTitle" :show-quick="false" :show-query="false" :show-refresh="false"></SearchToolbar>
      <el-tabs
        v-model="activeName"
        @tab-click="clickTab"
        type="card"
        :class="{ 'hide-tool-tabs': mode === 'mold' }"
      >
        <el-tab-pane :label="item.ToolingTypeName" :name="item.ToolingTypeId+''" v-for="item in ToolingTypeList" :key="item.ToolingTypeId">
          <template #label>
            {{ item.ToolingTypeName }}
            <!-- 类型开关改到「工具类型」页；齿轮保留注释便于回滚
            <span v-show="item.ToolingTypeId+''==activeName" class="scutum-renyuanguanli scutumfont tab-set" @click="showDialogType(item)"></span>
            -->
          </template>
          <div v-if="tabClicks.indexOf(item.ToolingTypeId+'')>-1">
            <SearchToolbar title="" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
              <template #filters>
                <div class="t-search-out1">
                  <el-input v-model="searchData.ToolingCode" :placeholder="$t('UI.编码')" clearable />
                </div>
                <div class="t-search-out1">
                  <el-input v-model="searchData.ToolingName" :placeholder="$t('UI.名称')" clearable />
                </div>
              </template>
              <template #actions>
                <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
                <el-dropdown>
                  <el-button class="add-action-btn" :disabled="DisabledBtn(suffix+'Add')">
                    Excel
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="importExcel" :disabled="DisabledBtn(suffix+'Import')">{{ $t('UI.导入') }}</el-dropdown-item>
                      <el-dropdown-item @click="exportExcel" :disabled="DisabledBtn(suffix+'Export')">{{ $t('UI.导出') }}</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </SearchToolbar>
            <div class="table-main" :style="{ height: listTableHeight + 'px' }">
              <el-table :height="listTableHeight" :data="tableData" border ref="multipleTableMain" header-cell-class-name="table-header" v-loading="loading">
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
                    <span>{{ formatCell(row[col.ColumnCode], col) }}</span>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('UI.操作')" width="120" align="center" header-align="center" fixed="right">
                  <template #default="{row,$index}">
                    <div class="table-set-btn">
                      <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                      <el-button text class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div class="pagination">
              <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
            </div>
          </div>
        </el-tab-pane>
        <div style="font-size:14px;color:#909399;text-align:center;margin-top:50px" v-if="ToolingTypeList.length==0&&!loadingType">{{ $t('UI.暂无数据') }}</div>
      </el-tabs>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <el-form ref="formData" :model="formData" label-width="130px" :rules="formRules">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.工具类型') + ':'" prop="ToolingTypeId">
              <el-select v-model="formData.ToolingTypeId" filterable clearable :placeholder="$t('UI.请选择')" @change="onToolingTypeChange">
                <el-option v-for="(item, index) in ToolingTypeList" :key="index" :value="item.ToolingTypeId" :label="item.ToolingTypeName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.工具编码') + ':'" prop="ToolingCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.ToolingCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.工具名称') + ':'" prop="ToolingName">
              <el-input v-model="formData.ToolingName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.制造商') + ':'" prop="Manufacturer">
              <el-input v-model="formData.Manufacturer" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.生产日期')" prop="MfgDate">
              <el-date-picker v-model="formData.MfgDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" autocomplete="off" style="width: 100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <template v-if="isInjectionMoldType">
            <el-col :span="12">
              <el-form-item :label="$t('UI.长') + '(mm)'">
                <el-input-number v-model="formData.Depth" :disabled="!canEdit" :min="0" :controls="false" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.宽') + '(mm)'">
                <el-input-number v-model="formData.Width" :disabled="!canEdit" :min="0" :controls="false" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.高') + '(mm)'">
                <el-input-number v-model="formData.Height" :disabled="!canEdit" :min="0" :controls="false" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.重量') + '(Kg)'">
                <el-input-number v-model="formData.Weight" :disabled="!canEdit" :min="0" :controls="false" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.模具类型') + ':'" prop="InjectionMoldType">
                <el-select v-model="formData.InjectionMoldType" :disabled="!canEdit" filterable clearable style="width: 100%" :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in InjectionMoldTypeList" :key="item.EnumValue" :label="item.DisplayName" :value="item.EnumValue"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.按产品管理穴数') + ':'">
                <el-switch v-model="formData.IsCavityMgtByProduct" :disabled="!canEdit" @change="onCavityMgtModeChange"></el-switch>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.标准工作次数')">
                <el-input-number v-model="formData.StandardWorkTimes" :disabled="!canEdit" :min="0" :precision="0" :controls="false" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
              </el-form-item>
            </el-col>
            <template v-if="!formData.IsCavityMgtByProduct">
              <el-col :span="12">
                <el-form-item :label="$t('UI.穴数')" prop="CavityCount">
                  <el-input-number v-model="formData.CavityCount" :disabled="!canEdit" :min="0"  :controls="false" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="$t('UI.有用穴数')" prop="UsefulCavityCount">
                  <el-input-number v-model="formData.UsefulCavityCount" :disabled="!canEdit" :min="0"  :controls="false" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                </el-form-item>
              </el-col>
            </template>
            <el-col :span="24" v-else>
              <el-form-item :label="$t('UI.产品列表') + ':'">
                <el-button v-if="canEdit" class="add-action-btn" @click="addCavityDetail">{{ $t('UI.添加') }}</el-button>
                <el-table :data="formData.CavityDetails" border style="margin-top: 8px" :max-height="$store.state.maxTableHeight - 390">
                  <el-table-column :label="$t('UI.产品')" min-width="180">
                    <template #default="scope">
                      <inventory-select
                        v-model="scope.row.InventoryId"
                        :name="scope.row.InventoryCode"
                        :filters="InventoryFilters"
                        :disabled="!canEdit"
                        :placeholder="$t('UI.请选择')"
                        @change="val => onCavityProductChange(scope.row, val)"
                      ></inventory-select>
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.产品名称')" prop="InventoryName" min-width="140"></el-table-column>
                  <el-table-column :label="$t('UI.穴数')" width="120">
                    <template #default="scope">
                      <el-input-number v-model="scope.row.CavityQty" :disabled="!canEdit" :min="1" :precision="0" :controls="false"></el-input-number>
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.有用穴数')" width="120">
                    <template #default="scope">
                      <el-input-number v-model="scope.row.UsefulCavityQty" :disabled="!canEdit" :min="1" :precision="0" :controls="false"></el-input-number>
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.操作')" width="80" align="center" v-if="canEdit">
                    <template #default="{$index}">
                      <el-button text class="table-del" @click="removeCavityDetail($index)">{{ $t('UI.删除') }}</el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-col>
          </template>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 工具类型编辑弹出框 -->
    <el-dialog class="diglog-medium" :append-to-body="false" :title="dialogName0" v-model="editVisible0" :close-on-click-modal="false">
      <el-form ref="formDataType" :model="formDataType" label-width="100px" v-loading="loadingStorageZone">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.存储区管理') + ':'" prop="HasStorage">
              <el-switch v-model="formDataType.HasStorage"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.上下模管理') + ':'" prop="NeedSetup">
              <el-switch v-model="formDataType.NeedSetup"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="formDataType.HasStorage">
            <el-row class="labelno" :gutter="10">
              <el-col :span="8">
                <el-form-item label-width="0">
                  <el-input v-model="storageZoneSearchName" clearable prefix-icon="el-icon-search" :placeholder="$t('UI.名称')"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="16">
                <el-form-item label-width="0">
                  <el-button icon="el-icon-search" @click="filterStorageZoneList">{{ $t('UI.查询') }}</el-button>
                  <span class="storage-zone-selected-count">
                    {{ $t('UI.已选') }} {{ selectedStorageZoneIds.length }} {{ $t('UI.条') }}
                  </span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-checkbox-group v-model="selectedStorageZoneIds" size="default" class="storage-zone-checkbox-group">
              <el-checkbox
                v-for="item in filteredStorageZoneList"
                :label="item.StorageZoneId"
                :key="item.StorageZoneId"
                border
              >{{ item.StorageZoneName }}</el-checkbox>
            </el-checkbox-group>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEditType" :loading="edit_loading" class="dialog-footer-sure" v-if="!DisabledBtn(suffix+'Edit')">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible0 = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport>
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
import dialogImport from "../../../components/common/dialogImport.vue";
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE as TOOL_UI_TABLE_CODE, DEFAULT_COLUMNS as TOOL_DEFAULT_COLUMNS, MOLD_UI_TABLE_CODE, MOLD_DEFAULT_COLUMNS } from '@/config/uiTable/tool'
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
  name: 'Tool',
  props: {
    /** all | mold | other — 由路由传入；默认 all 兼容原 /Tool */
    mode: {
      type: String,
      default: 'all',
      validator: (v) => ['all', 'mold', 'other'].includes(v),
    },
  },
  data() {
    return {
      UI_TABLE_CODE: this.mode === 'mold' ? MOLD_UI_TABLE_CODE : TOOL_UI_TABLE_CODE,
      DEFAULT_COLUMNS: this.mode === 'mold' ? MOLD_DEFAULT_COLUMNS : TOOL_DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'TLM.Tool.',
      dialogName0: "",
      activeName: "0",
      tabClicks: [],
      loadingType: false,
      loading: false,
      ToolingTypeList: [],
      InjectionMoldTypeList: [],
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      searchData: {
        ToolingCode: "",
        ToolingName: "",
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      editVisible: false,
      edit_loading: false,
      dialogName: "",
      formData: {},
      formDataType: {},
      formRules: {
        ToolingTypeId: [
          { required: true, message: this.$t('UI.请选择工具类型'), trigger: "change" }
        ],
        ToolingCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        ToolingName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        MfgDate: [
          { required: true, message: this.$t('UI.请填写生产日期'), trigger: "change" }
        ],
        InjectionMoldType: [
          {
            validator: (rule, value, callback) => {
              if (!this.isInjectionMoldType) {
                callback();
                return;
              }
              if (!value) {
                callback(new Error(this.$t('UI.请选择模具类型')));
                return;
              }
              callback();
            },
            trigger: "change"
          }
        ],
        CavityCount: [
          {
            validator: (rule, value, callback) => {
              if (!this.isInjectionMoldType || this.formData.IsCavityMgtByProduct) {
                callback();
                return;
              }
              if (value === null || value === undefined || value === '') {
                callback(new Error(this.$t('UI.请填写穴数')));
                return;
              }
              callback();
            },
            trigger: "change"
          }
        ],
        UsefulCavityCount: [
          {
            validator: (rule, value, callback) => {
              if (!this.isInjectionMoldType || this.formData.IsCavityMgtByProduct) {
                callback();
                return;
              }
              if (value === null || value === undefined || value === '') {
                callback(new Error(this.$t('UI.请填写有用穴数')));
                return;
              }
              callback();
            },
            trigger: "change"
          }
        ]
      },
      canEdit: false,
      editVisible0: false,
      importVisible: false,
      StorageZoneList: [],
      loadingStorageZone: false,
      selectedStorageZoneIds: [],
      storageZoneBindingMap: {},
      storageZoneSearchName: '',
      filteredStorageZoneList: [],
    }
  },
  components: { dialogImport, UiColumnSettingDialog },
  created() { },
  computed: {
    pageTitle() {
      if (this.mode === 'mold') return this.$t('UI.模具档案')
      if (this.mode === 'other') return this.$t('UI.其他工具')
      return this.$t('UI.工具档案')
    },
    listTableHeight() {
      const base = Number(this.$store.state.maxTableHeight) || 500
      // 模具档案隐藏 Tab，少扣 Tab 栏高度
      return this.mode === 'mold' ? Math.max(base - 28, 200) : Math.max(base - 56 - 28, 200)
    },
    isInjectionMoldType() {
      const type = this.ToolingTypeList.find(t => t.ToolingTypeId === this.formData.ToolingTypeId);
      return type && type.ToolingTypeCode === 'InjectionMold';
    },
  },
  async mounted() {
    await this.loadColumns();
    await this.loadInjectionMoldTypeList();
    this.getToolingTypeList();
    this.getStorageZoneList();
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(this.DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(this.UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, this.UI_TABLE_CODE)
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
    formatCavityQty(val, byProduct) {
      if (byProduct || val === -1 || val === '-1') return '-'
      if (val === null || val === undefined || val === '') return ''
      return val
    },
    flattenToolingRow(row) {
      if (!row) return row
      const mold = row.InjectionMold || {}
      const byProduct = !!mold.IsCavityMgtByProduct
      return {
        ...row,
        Depth: mold.Depth,
        Width: mold.Width,
        Height: mold.Height,
        Weight: mold.Weight,
        InjectionMoldType: mold.InjectionMoldType,
        InjectionMoldTypeName: this.getInjectionMoldTypeName(mold.InjectionMoldType),
        IsCavityMgtByProduct: byProduct,
        IsCavityMgtByProductText: byProduct ? this.$t('UI.是') : this.$t('UI.否'),
        StandardWorkTimes: mold.StandardWorkTimes,
        CurrentWorkTimes: mold.CurrentWorkTimes,
        CavityQty: mold.CavityQty,
        UsefulCavityQty: mold.UsefulCavityQty,
        CavityQtyDisplay: this.formatCavityQty(mold.CavityQty, byProduct),
        UsefulCavityQtyDisplay: this.formatCavityQty(mold.UsefulCavityQty, byProduct),
      }
    },
    loadInjectionMoldTypeList() {
      return this.$http.post("/api/ToolingMgmt/GetInjectionMoldTypeList").then(res => {
        if (res.status == 200) {
          let result = res.data;
          if (typeof result === 'string') {
            result = JSON.parse(result);
          }
          this.InjectionMoldTypeList = Array.isArray(result) ? result : [];
        }
      }).catch(() => {});
    },
    getInjectionMoldTypeList() {
      this.loadInjectionMoldTypeList();
    },
    getInjectionMoldTypeName(value) {
      const item = this.InjectionMoldTypeList.find(a => a.EnumValue == value);
      return item ? item.DisplayName : value;
    },
    resolveInjectionMoldType(value) {
      if (value === null || value === undefined || value === '') {
        return undefined;
      }
      const num = Number(value);
      if (!isNaN(num) && num > 0) {
        return num;
      }
      const item = this.InjectionMoldTypeList.find(a => a.DisplayName === value);
      return item ? item.EnumValue : undefined;
    },
    mapDtoToForm(dto) {
      const mold = dto.InjectionMold || {};
      return {
        ToolingId: dto.ToolingId,
        ToolingTypeId: dto.ToolingTypeId,
        ToolingTypeName: dto.ToolingTypeName,
        ToolingCode: dto.ToolingCode,
        ToolingName: dto.ToolingName,
        Manufacturer: dto.Manufacturer,
        MfgDate: dto.MfgDate ? this.$moment(dto.MfgDate).format('YYYY-MM-DD') : '',
        Memo: dto.Memo,
        InjectionMoldId: mold.InjectionMoldId,
        Depth: mold.Depth,
        Width: mold.Width,
        Height: mold.Height,
        Weight: mold.Weight,
        InjectionMoldType: mold.InjectionMoldType || undefined,
        IsCavityMgtByProduct: !!mold.IsCavityMgtByProduct,
        CavityCount: mold.CavityQty,
        UsefulCavityCount: mold.UsefulCavityQty,
        StandardWorkTimes: mold.StandardWorkTimes,
        CurrentWorkTimes: mold.CurrentWorkTimes,
        CavityDetails: (mold.CavityDetails || []).map(item => ({
          Id: item.Id || 0,
          InventoryId: item.InventoryId,
          InventoryCode: item.InventoryCode,
          InventoryName: item.InventoryName,
          CavityQty: item.CavityQty,
          UsefulCavityQty: item.UsefulCavityQty,
        })),
      };
    },
    mapFormToDto(form, toolingType) {
      const type = toolingType || this.ToolingTypeList.find(t =>
        t.ToolingTypeId === form.ToolingTypeId || t.ToolingTypeName === form.ToolingTypeName
      );
      const dto = {
        ToolingId: form.ToolingId,
        ToolingTypeId: type.ToolingTypeId,
        ToolingTypeName: type.ToolingTypeName,
        ToolingCode: form.ToolingCode,
        ToolingName: form.ToolingName,
        Manufacturer: form.Manufacturer,
        MfgDate: form.MfgDate,
        Memo: form.Memo,
      };
      if (type && type.ToolingTypeCode === 'InjectionMold') {
        dto.InjectionMold = {
          InjectionMoldId: form.InjectionMoldId,
          ToolingId: form.ToolingId,
          Depth: form.Depth || 0,
          Width: form.Width || 0,
          Height: form.Height || 0,
          Weight: form.Weight || 0,
          InjectionMoldType: form.InjectionMoldType || 0,
          IsCavityMgtByProduct: !!form.IsCavityMgtByProduct,
          StandardWorkTimes: form.StandardWorkTimes || 0,
          CavityQty: form.IsCavityMgtByProduct ? 0 : (form.CavityCount || 0),
          UsefulCavityQty: form.IsCavityMgtByProduct ? 0 : (form.UsefulCavityCount || 0),
          CavityDetails: form.IsCavityMgtByProduct
            ? (form.CavityDetails || []).map(item => ({
              Id: item.Id || 0,
              InventoryId: item.InventoryId,
              CavityQty: item.CavityQty,
              UsefulCavityQty: item.UsefulCavityQty,
            }))
            : [],
        };
        if (form.CurrentWorkTimes != null) {
          dto.InjectionMold.CurrentWorkTimes = form.CurrentWorkTimes;
        }
      }
      return dto;
    },
    mapImportRowToForm(row) {
      return {
        ToolingTypeName: row.ToolingTypeName,
        ToolingCode: row.ToolingCode,
        ToolingName: row.ToolingName,
        Manufacturer: row.Manufacturer || '',
        MfgDate: row.MfgDate,
        Memo: row.Memo || '',
        Depth: row.Depth,
        Width: row.Width,
        Height: row.Height,
        Weight: row.Weight,
        InjectionMoldType: this.resolveInjectionMoldType(row.InjectionMoldType),
        IsCavityMgtByProduct: row.IsCavityMgtByProduct === true || row.IsCavityMgtByProduct === 'true' || row.IsCavityMgtByProduct === '是',
        CavityCount: row.CavityQty,
        UsefulCavityCount: row.UsefulCavityQty,
        StandardWorkTimes: row.StandardWorkTimes,
      };
    },
    clearInjectionMoldFields() {
      this.formData.InjectionMoldId = undefined;
      this.formData.Depth = undefined;
      this.formData.Width = undefined;
      this.formData.Height = undefined;
      this.formData.Weight = undefined;
      this.formData.InjectionMoldType = undefined;
      this.formData.IsCavityMgtByProduct = false;
      this.formData.CavityCount = undefined;
      this.formData.UsefulCavityCount = undefined;
      this.formData.StandardWorkTimes = undefined;
      this.formData.CurrentWorkTimes = undefined;
      this.formData.CavityDetails = [];
    },
    onCavityMgtModeChange(val) {
      if (val) {
        this.formData.CavityCount = undefined;
        this.formData.UsefulCavityCount = undefined;
        if (!Array.isArray(this.formData.CavityDetails)) {
          this.formData.CavityDetails = [];
        }
      } else {
        this.formData.CavityDetails = [];
      }
    },
    addCavityDetail() {
      if (!Array.isArray(this.formData.CavityDetails)) {
        this.formData.CavityDetails = [];
      }
      this.formData.CavityDetails.push({
        Id: 0,
        InventoryId: '',
        InventoryCode: '',
        InventoryName: '',
        CavityQty: 1,
        UsefulCavityQty: 1,
      });
    },
    removeCavityDetail(index) {
      this.formData.CavityDetails.splice(index, 1);
    },
    onCavityProductChange(row, val) {
      row.InventoryCode = val?.InventoryCode || '';
      row.InventoryName = val?.InventoryName || '';
    },
    validateCavityDetails() {
      if (!this.isInjectionMoldType || !this.formData.IsCavityMgtByProduct) {
        return true;
      }
      const details = this.formData.CavityDetails || [];
      if (details.length === 0) {
        this.$message.warning(this.$t('UI.请添加产品列表'));
        return false;
      }
      const ids = details.map(d => d.InventoryId).filter(Boolean);
      if (new Set(ids).size !== ids.length) {
        this.$message.warning(this.$t('UI.产品列表不能添加重复产品，请重新选择'));
        return false;
      }
      for (const item of details) {
        if (!item.InventoryId) {
          this.$message.warning(this.$t('UI.请选择产品'));
          return false;
        }
        if (!item.CavityQty || item.CavityQty <= 0) {
          this.$message.warning(this.$t('UI.穴数必须大于0'));
          return false;
        }
        if (!item.UsefulCavityQty || item.UsefulCavityQty <= 0) {
          this.$message.warning(this.$t('UI.有用穴数必须大于0'));
          return false;
        }
        if (item.UsefulCavityQty > item.CavityQty) {
          this.$message.warning(this.$t('UI.有用穴数不能大于穴数'));
          return false;
        }
      }
      return true;
    },
    initInjectionMoldDefaults() {
      this.formData.IsCavityMgtByProduct = false;
      this.formData.CavityDetails = [];
    },
    onToolingTypeChange() {
      if (!this.isInjectionMoldType) {
        this.clearInjectionMoldFields();
      } else {
        this.initInjectionMoldDefaults();
      }
    },
    getToolingTypeList: function () {
      var doc = this;
      var url = "/api/ToolingMgmt/GetToolingTypeList";
      var sortFilter = {
        sortConditions: [{ FieldName: "ToolingTypeId", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const all = res.data.Collection || [];
          if (doc.mode === 'mold') {
            doc.ToolingTypeList = all.filter(t => t.ToolingTypeCode === 'InjectionMold');
          } else if (doc.mode === 'other') {
            doc.ToolingTypeList = all.filter(t => t.ToolingTypeCode !== 'InjectionMold');
          } else {
            doc.ToolingTypeList = all;
          }
          if (doc.ToolingTypeList.length > 0) {
            doc.activeName = doc.ToolingTypeList[0].ToolingTypeId + ""
            this.clickTab()
          }
        }
      });
    },
    clickTab() {
      this.$nextTick(function () {
        if (this.tabClicks.indexOf(this.activeName) == -1) {
          this.tabClicks.push(this.activeName)
        }
        this.$nextTick(function () {
          this.getData()
        })
      })
    },
    getToolingTypeById(id) {
      if (!id) {
        return Promise.resolve(null);
      }
      return this.$http.get('/api/ToolingMgmt/GetToolingTypeById', { id }).then(res => {
        if (res.status == 200) {
          return res.data;
        }
        this.$message.error(this.resMessage(res));
        return null;
      });
    },
    getStorageZoneList() {
      this.loadingStorageZone = true;
      return this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({})).then(res => {
        this.loadingStorageZone = false;
        if (res.status == 200) {
          // 工装类型绑库区：仅可选已启用货位管理的库区
          this.StorageZoneList = (res.data.Collection || []).filter(z => z.HasStorageUnit)
          this.filterStorageZoneList();
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loadingStorageZone = false;
      });
    },
    filterStorageZoneList() {
      const keyword = (this.storageZoneSearchName || '').trim().toLowerCase();
      const base = this.StorageZoneList.filter(z => z.HasStorageUnit)
      if (!keyword) {
        this.filteredStorageZoneList = base.slice();
        return;
      }
      this.filteredStorageZoneList = base.filter(item => {
        const name = (item.StorageZoneName || '').toLowerCase();
        const code = (item.StorageZoneCode || '').toLowerCase();
        return name.indexOf(keyword) > -1 || code.indexOf(keyword) > -1;
      });
    },
    initStorageZoneSelection(item) {
      this.storageZoneBindingMap = {};
      const zones = item && Array.isArray(item.StorageZones) ? item.StorageZones : [];
      const allowedIds = new Set(this.StorageZoneList.map(z => z.StorageZoneId));
      this.selectedStorageZoneIds = zones
        .map(z => z.StorageZoneId)
        .filter(id => id != null && id !== '' && allowedIds.has(id));
      zones.forEach(z => {
        if (z.StorageZoneId != null && z.StorageZoneId !== '' && allowedIds.has(z.StorageZoneId)) {
          this.storageZoneBindingMap[z.StorageZoneId] = z.ToolingStorageZoneId || 0;
        }
      });
    },
    buildToolingTypePayload() {
      const payload = {
        ToolingTypeId: this.formDataType.ToolingTypeId,
        ToolingTypeCode: this.formDataType.ToolingTypeCode,
        ToolingTypeName: this.formDataType.ToolingTypeName,
        HasStorage: this.formDataType.HasStorage,
        NeedSetup: this.formDataType.NeedSetup,
        Memo: this.formDataType.Memo,
      };
      if (!payload.HasStorage) {
        payload.StorageZones = [];
        return payload;
      }
      const existingZones = Array.isArray(this.formDataType.StorageZones) ? this.formDataType.StorageZones : [];
      payload.StorageZones = this.selectedStorageZoneIds.map(id => {
        const zone = this.StorageZoneList.find(z => z.StorageZoneId === id) || {};
        const existing = existingZones.find(z => z.StorageZoneId === id) || {};
        return {
          ToolingStorageZoneId: this.storageZoneBindingMap[id] || existing.ToolingStorageZoneId || 0,
          ToolingTypeId: this.formDataType.ToolingTypeId,
          StorageZoneId: id,
          StorageZoneCode: zone.StorageZoneCode || existing.StorageZoneCode || '',
          StorageZoneName: zone.StorageZoneName || existing.StorageZoneName || '',
        };
      });
      return payload;
    },
    showDialogType(item) {
      this.editVisible0 = true;
      this.edit_loading = false;
      this.dialogName0 = item.ToolingTypeName;
      this.storageZoneSearchName = '';
      this.loadingStorageZone = true;

      const loadStorageZoneOptions = () => {
        if (this.StorageZoneList.length === 0) {
          return this.getStorageZoneList();
        }
        this.filterStorageZoneList();
        return Promise.resolve();
      };

      Promise.all([
        this.getToolingTypeById(item.ToolingTypeId),
        loadStorageZoneOptions(),
      ]).then(([typeDetail]) => {
        const detail = typeDetail || item;
        this.formDataType = JSON.parse(JSON.stringify(detail));
        this.initStorageZoneSelection(this.formDataType);
        this.dialogName0 = this.formDataType.ToolingTypeName;
      }).finally(() => {
        this.loadingStorageZone = false;
      });
    },
    saveEditType() {
      this.$refs["formDataType"].validate(valid => {
        if (valid) {
          if (this.formDataType.HasStorage && this.selectedStorageZoneIds.length === 0) {
            this.$message.warning(this.$t('UI.请选择存储区'));
            return;
          }
          let doc = this;
          let url1 = doc.formDataType.ToolingTypeId
            ? "/api/ToolingMgmt/UpdateToolingType"
            : "/api/ToolingMgmt/CreateToolingType";
          if (this.edit_loading) {
            return;
          }
          this.edit_loading = true;
          this.$http.post(url1, JSON.stringify(doc.buildToolingTypePayload())).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible0 = false;
              doc.getToolingTypeList();
            } else {
              doc.edit_loading = false;
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.ToolingCode = "";
      this.searchData.ToolingName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.ToolingCode = "";
      this.searchData.ToolingName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "ToolingCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      filters.push({
        FieldName: "ToolingTypeId",
        FieldValues: [parseInt(this.activeName)],
        Operator: "Equals"
      });
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.ToolingCode && this.searchData.ToolingCode !== "") {
          filters.push({
            FieldName: "ToolingCode",
            FieldValues: [this.searchData.ToolingCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.ToolingName && this.searchData.ToolingName !== "") {
          filters.push({
            FieldName: "ToolingName",
            FieldValues: [this.searchData.ToolingName],
            Operator: "Contains"
          });
        }
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/ToolingMgmt/GetToolingList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = res.data;
            this.TotalCount = result.TotalCount;
            const list = result.Collection || [];
            this.tableData = this.mode === 'mold'
              ? list.map((row) => this.flattenToolingRow(row))
              : list;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false;
      this.$http.get('/api/ToolingMgmt/GetToolingById', { id: row.ToolingId }).then(res => {
        if (res.status == 200) {
          this.formData = this.mapDtoToForm(res.data);
          this.$nextTick(() => {
            this.$refs.formData && this.$refs.formData.clearValidate();
          });
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/ToolingMgmt/DeleteToolingById";
        doc.$http.get(url, { id: row.ToolingId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (!valid || !this.validateCavityDetails()) {
          return;
        }
        let doc = this;
        let url1 = doc.formData.ToolingId
          ? "/api/ToolingMgmt/UpdateTooling"
          : "/api/ToolingMgmt/CreateTooling";
        if (this.edit_loading) {
          return;
        }
        this.edit_loading = true;
        const payload = doc.mapFormToDto(doc.formData);
        this.$http.post(url1, JSON.stringify(payload)).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.editVisible = false;
            doc.getData();
            doc.$emit("updateList");
          } else {
            doc.edit_loading = false;
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd() {
      const activeType = this.ToolingTypeList.find(a => a.ToolingTypeId + '' == this.activeName) || {};
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.dialogName = this.$t('UI.新增')
      this.$nextTick(function () {
        this.formData = {
          ToolingTypeId: activeType.ToolingTypeId,
          Manufacturer: "",
          Memo: "",
        };
        this.$refs.formData.resetFields();
        if (activeType.ToolingTypeCode === 'InjectionMold') {
          this.initInjectionMoldDefaults();
        }
      });
    },

    //导出
    exportExcel() {
      var doc = this;
      var url = "/api/ToolingMgmt/GetToolingList";
      var sortFilter = {
        sortConditions: [{ FieldName: "ToolingCode", Operator: "ASC" }],
      };
      var filters = [];
      filters.push({
        FieldName: "ToolingTypeId",
        FieldValues: [parseInt(this.activeName)],
        Operator: "Equals"
      });
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.ToolingCode && this.searchData.ToolingCode !== "") {
          filters.push({
            FieldName: "ToolingCode",
            FieldValues: [this.searchData.ToolingCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.ToolingName && this.searchData.ToolingName !== "") {
          filters.push({
            FieldName: "ToolingName",
            FieldValues: [this.searchData.ToolingName],
            Operator: "Contains"
          });
        }
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          // ToolingTypeList activeName
          let obj = this.ToolingTypeList.find(a => {
            return a.ToolingTypeId == this.activeName
          })
          const isInjectionMold = obj && obj.ToolingTypeCode === 'InjectionMold';
          var aoa = isInjectionMold
            ? [
              ['ToolingTypeName', 'ToolingCode', 'ToolingName', 'Manufacturer', 'MfgDate', 'Depth', 'Width', 'Height', 'Weight', 'InjectionMoldType', 'IsCavityMgtByProduct', 'StandardWorkTimes', 'CavityQty', 'UsefulCavityQty', 'Memo'],
              [this.$t('UI.工具类型'), this.$t('UI.工具编码'), this.$t('UI.工具名称'), this.$t('UI.制造商'), this.$t('UI.生产日期'), this.$t('UI.长') + '(mm)', this.$t('UI.宽') + '(mm)', this.$t('UI.高') + '(mm)', this.$t('UI.重量') + '(Kg)', this.$t('UI.模具类型'), this.$t('UI.按产品管理穴数'), this.$t('UI.标准工作次数'), this.$t('UI.穴数'), this.$t('UI.有用穴数'), this.$t('UI.备注')]
            ]
            : [
              ['ToolingTypeName', 'ToolingCode', 'ToolingName', 'Manufacturer', 'MfgDate', 'Memo'],
              [this.$t('UI.工具类型'), this.$t('UI.工具编码'), this.$t('UI.工具名称'), this.$t('UI.制造商'), this.$t('UI.生产日期'), this.$t('UI.备注')]
            ];

          for (var i = 0; i < result.length; i++) {
            const mold = result[i].InjectionMold || {};
            let arr = isInjectionMold
              ? [obj.ToolingTypeName, result[i].ToolingCode, result[i].ToolingName, result[i].Manufacturer, result[i].MfgDate, mold.Depth, mold.Width, mold.Height, mold.Weight, this.getInjectionMoldTypeName(mold.InjectionMoldType), mold.IsCavityMgtByProduct ? this.$t('UI.是') : this.$t('UI.否'), mold.StandardWorkTimes, mold.CavityQty, mold.UsefulCavityQty, result[i].Memo]
              : [obj.ToolingTypeName, result[i].ToolingCode, result[i].ToolingName, result[i].Manufacturer, result[i].MfgDate, result[i].Memo]
            aoa.push(arr)
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelName = this.$t('UI.工具') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelName);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    importExcel() {
      this.importVisible = true;
    },
    //导入
    submitImport(excelData) {
      var doc = this;
      var payload = [];
      for (var i = 1; i < excelData.length; i++) {
        const row = excelData[i];
        const toolingType = doc.ToolingTypeList.find(t => t.ToolingTypeName === row.ToolingTypeName);
        if (!toolingType) {
          doc.$message.error(doc.$t('UI.工具类型') + ' "' + row.ToolingTypeName + '" ' + doc.$t('UI.不存在'));
          doc.$refs.uploadExcel.clearFiles();
          return;
        }
        payload.push(doc.mapFormToDto(doc.mapImportRowToForm(row), toolingType));
      }
      if (payload.length === 0) {
        this.$message.warning(this.$t('UI.暂无数据'));
        return;
      }
      var url = "/api/ToolingMgmt/CreateToolingList";
      this.$http.post(url, JSON.stringify(payload)).then(res => {
        if (res.status == 200) {
          doc.$message.success(doc.$t("UI.导入成功"));
          doc.importVisible = false;
          doc.getData();
        } else {
          doc.$message.error(doc.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    }
  },
}
</script>

<style scoped>
.tab-set {
  font-size: 20px;
  display: inline-block;
  transform: translate(20px, -10px);
  background: #e2e2e2;
  padding: 5px;
}
.storage-zone-selected-count {
  float: right;
  line-height: 30px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #606266;
}
.storage-zone-checkbox-group {
  height: 280px;
  overflow: auto;
}
:deep(.storage-zone-checkbox-group .el-checkbox.is-bordered) {
  margin-top: 8px;
}
:deep(.storage-zone-checkbox-group .el-checkbox__label) {
  width: 100px;
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
  padding-left: 2px;
}
.hide-tool-tabs :deep(.el-tabs__header) {
  display: none;
}
</style>
