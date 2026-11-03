<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="pageView === 'list' ? $t('UI.工艺路线') : $t('UI.批量导入工艺路线')"
        v-model:quickValue="searchData.QuickKeyword"
        :showQuick="false"
        :showQuery="pageView === 'list'"
        :showRefresh="pageView === 'list'"
        :showColumnSetting="pageView === 'list'"
        @apply="handleFilterApply"
        @reset="resetSearch"
        @quick-blur="handleQuickBlurSearch"
        @quick-apply="refreshSearch"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #filters v-if="pageView === 'list'">
          <div style='margin-right:10px;display: flex;align-items: center;'>
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem checkItem100">{{ $t('UI.新建') }}</el-checkbox>
              <!-- <el-checkbox label="200" class="checkItem checkItem200">{{ $t('UI.审核') }}</el-checkbox> -->
              <el-checkbox label="300" class="checkItem checkItem300">{{ $t('UI.发布') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem checkItem500">{{ $t('UI.废止') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.ProductId" v-model:keyword="searchData.ProductCode" :filters="InventoryFilters"></inventory-select>
          </div>
          <!-- <div class="t-search-out1">
            <el-input v-model="searchData.RoutingCode" :placeholder="$t('UI.编码')" clearable />
          </div> -->
          <div class="t-search-out1">
            <el-input v-model="searchData.RoutingName" :placeholder="$t('UI.名称')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.RoutingVersion" :placeholder="$t('UI.版本')" clearable />
          </div>
        </template>
        <template #actions>
          <template v-if="pageView === 'list'">
            <el-button class="add-action-btn" @click="handleAdd()" :disabled="DisabledBtn(suffix+'Add')">
              {{ $t("UI.添加") }}
            </el-button>
            <el-button class="add-action-btn" @click="changePageView('import')" :disabled="DisabledBtn(suffix+'Add')">
              {{ $t("UI.批量导入工艺路线") }}
            </el-button>
          </template>
          <template v-else>
            <el-button class="add-action-btn" @click="changePageView('list')">
              {{ $t('UI.返回') }}
            </el-button>
            <el-button class="add-action-btn" @click="callImportMethod('importExcel')" :disabled="DisabledBtn(suffix+'Import')">
              {{ $t('UI.导入') }}
            </el-button>
            <el-button class="add-action-btn" @click="callImportMethod('openExportException')" :disabled="DisabledBtn(suffix+'Export')">
              {{ $t('UI.导出异常清单') }}
            </el-button>
            <el-button class="add-action-btn" @click="callImportMethod('downloadTemplate')">
              {{ $t('UI.下载模板') }}
            </el-button>
            <el-button
              v-if="importHasFailed"
              class="add-action-btn"
              @click="callImportMethod('exportFailed')"
              :disabled="DisabledBtn(suffix+'Export')"
            >
              {{ $t('UI.导出失败的记录') }}
            </el-button>
          </template>
        </template>
      </SearchToolbar>
      <div v-show="pageView === 'list'">
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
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
              <span v-if="col.cellType === 'routingType'">{{ getRoutingType(row) }}</span>
              <span v-else-if="col.cellType === 'routingScope'">{{ getRoutingScope(row) }}</span>
              <div
                v-else-if="col.cellType === 'routingStatus'"
                :class="'tag-'+row.RoutingStatus"
                style="display: inline-block;"
              >{{ row.RoutingStatus=='100' ? $t('UI.新建') : row.RoutingStatus=='200' ? $t('UI.审核') : row.RoutingStatus=='300' ? $t('UI.发布') : row.RoutingStatus=='500' ? $t('UI.废止') : '' }}</div>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center" header-align="center">
            <template #default="{row}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <!-- <el-button text class="main-operation-button" @click="design(row)" :disabled="DisabledBtn(suffix+'Edit')">
                    流程设计</el-button> -->
                  <el-button text class="main-operation-button" @click="handleShow(row)" >{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit(row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.RoutingId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.RoutingId)" :disabled="DisabledBtn(suffix+'UnAudit')">
                    {{$t('UI.撤审')}}</el-button> -->
                  <el-button text class="main-operation-button" v-show="PublishVisiable(row)" @click="publish(row.RoutingId)" :disabled="DisabledBtn(suffix+'Release')">
                    {{ $t('UI.发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnPublishVisiable(row)" @click="unpublish(row.RoutingId)" :disabled="DisabledBtn(suffix+'UnRelease')">
                    {{ $t('UI.撤销发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsolete(row.RoutingId)" :disabled="DisabledBtn(suffix+'Obsolete')">
                    {{ $t('UI.废止') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow('Routing', row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <!-- <el-button text  class="main-operation-button"  v-show="DefaultVisiable(row)" @click="DefaultRow($index, row)" v-has="suffix+'default'">
                    设置默认</el-button> -->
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
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
      </div>
      <import-routing
        v-if="pageView === 'import'"
        ref="importRouting"
        embedded
        @imported="onRoutingImported"
      />
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品')+':'" prop="ProductId">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.ProductName" readonly :disabled="!canEdit">
                <template #append>
                  <el-button @click="showProduct(-1)" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item :label="$t('UI.编码') + ':'" prop="RoutingCode">
              <el-input v-model="formData.RoutingCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item :label="$t('UI.名称') + ':'" prop="RoutingName">
              <el-input v-model="formData.RoutingName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.设计编号') + ':'" prop="RoutingDesignNo">
              <el-input v-model="formData.RoutingDesignNo" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.类型') + ':'" prop="RoutingType">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.RoutingType">
                <el-option v-for="(item, index) in RoutingTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.作用范围') + ':'" prop="RoutingScope">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.RoutingScope">
                <el-option v-for="(item, index) in RoutingScopeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.版本') + ':'" prop="RoutingVersion">
              <el-input v-model="formData.RoutingVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div style="text-align:center;margin-top:10px">
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </div>
    </el-dialog>
    <dialogInventory v-model:visible="visibleInventory" @setInventory="
    setInventory" :filters="filters"></dialogInventory>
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
import bus from '@/assets/js/bus'
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import importRouting from './importRouting.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/routing'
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
  name: "Routing",
  components: { UiColumnSettingDialog, importRouting },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      pageView: 'list',
      importHasFailed: false,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      filters: [],
      visibleInventory: false,
      loadingInventory: false,
      loadingInventory2: false,
      InventoryLabelList: ["InventoryCode", " [ ", "InventoryName", " ] "],
      suffix: 'BAS.Routing.',
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      CheckListList: ["100", "300"],
      canEdit: false, //是否可编辑
      loading: false,
      loading0: false,
      ProductList: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        ProductId: "",
        ProductCode: "",
        RoutingCode: "",
        RoutingName: "",
        RoutingVersion: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" }
        ],
        RoutingCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        RoutingName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        RoutingDesignNo: [
          { required: true, message: this.$t('UI.请填写设计编号'), trigger: "change" }
        ],
        RoutingType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
        RoutingScope: [
          { required: true, message: this.$t('UI.请选择作用范围'), trigger: "change" }
        ],
        RoutingVersion: [
          { required: true, message: this.$t('UI.请填写版本'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      RoutingTypeList: [],
      RoutingScopeList: []
    };
  },
  created() { },
  async mounted() {
    await this.loadColumns();
    this.getData();
    this.getRoutingTypeList()
    this.getRoutingScopeList()
    bus.$on('refreshRouting', () => {
      this.getData();
    })
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    changePageView(type) {
      if (type === 'import' && this.DisabledBtn(this.suffix + 'Add')) return
      if (this.pageView === type) return
      this.pageView = type
      if (type === 'list') {
        this.importHasFailed = false
        this.getData()
      }
    },
    callImportMethod(name) {
      const comp = this.$refs.importRouting
      if (comp && typeof comp[name] === 'function') {
        comp[name]()
      }
    },
    onRoutingImported(rows) {
      this.importHasFailed = Array.isArray(rows) && rows.some((row) => row && row.Success !== true)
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
    getRoutingType(row) {
      let arr = this.RoutingTypeList.filter(a => { return a.EnumValue == row.RoutingType })
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
    },
    getRoutingScope(row) {
      let arr = this.RoutingScopeList.filter(a => { return a.EnumValue == row.RoutingScope })
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
    },
    setInventory(val) {
      if (val && val.length > 0) {
        this.formData.ProductId = val[0].InventoryId
        this.formData.ProductName = val[0].InventoryName
      }
    },
    showProduct() {
      this.filters = [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }]
      this.visibleInventory = true
    },
    EditVisiable(row) {
      if (row.RoutingStatus == "100") return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.RoutingStatus == "100") return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.RoutingStatus == "100") return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.RoutingStatus == "200") return true;
      else return false;
    },
    PublishVisiable(row) {
      if (row.RoutingStatus == "100" || row.RoutingStatus == "200") return true;
      else return false;
    },
    UnPublishVisiable(row) {
      if (row.RoutingStatus == "300") return true;
      else return false;
    },
    ObsoleteVisiable(row) {
      if (row.RoutingStatus == "300") return true;
      else return false;
    },
    DefaultVisiable(row) {
      if (row.RoutingStatus == "300") return true;
      else return false;
    },
    getRoutingScopeList() {
      var url = "/api/ProcessMgmt/GetRoutingScopeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.RoutingScopeList = res.data;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getRoutingTypeList() {
      var url = "/api/ProcessMgmt/GetRoutingTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.RoutingTypeList = res.data;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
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
    resetSearch() {
      this.CheckListList = ['100', '300'];
      this.searchData.ProductId = "";
      this.searchData.ProductCode = "";
      this.searchData.RoutingCode = "";
      this.searchData.RoutingName = "";
      this.searchData.RoutingVersion = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.CheckListList = [];
      this.searchData.ProductId = "";
      this.searchData.ProductCode = "";
      this.searchData.RoutingCode = "";
      this.searchData.RoutingName = "";
      this.searchData.RoutingVersion = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "RoutingId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.QuickKeyword &&
        this.searchData.QuickKeyword !== ""
      ) {
      } else {
        // if (
        //   this.searchData.RoutingCode &&
        //   this.searchData.RoutingCode != ""
        // ) {
        //   filters.push({
        //     FieldName: "RoutingCode",
        //     FieldValues: [this.searchData.RoutingCode],
        //     Operator: "Contains"
        //   });
        // }
        if (
          this.searchData.RoutingName &&
          this.searchData.RoutingName != ""
        ) {
          filters.push({
            FieldName: "RoutingName",
            FieldValues: [this.searchData.RoutingName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.RoutingVersion &&
          this.searchData.RoutingVersion != ""
        ) {
          filters.push({
            FieldName: "RoutingVersion",
            FieldValues: [this.searchData.RoutingVersion],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.ProductId &&
          this.searchData.ProductId != ""
        ) {
          filters.push({
            FieldName: "ProductId",
            FieldValues: [this.searchData.ProductId],
            Operator: "Equals"
          });
        } else if (
          this.searchData.ProductCode &&
          this.searchData.ProductCode != ""
        ) {
          filters.push({
            FieldName: "ProductCode",
            FieldValues: [this.searchData.ProductCode],
            Operator: "Contains"
          });
        }
        if (this.CheckListList.length > 0) {
          filters.push({ FieldName: 'RoutingStatus', FieldValues: this.CheckListList, Operator: 'Or' })
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/ProcessMgmt/GetRoutingList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
            this.loading = false;
          });
      }
    },

    //审核
    check: function (val) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/ProcessMgmt/CheckRouting";
        doc.$http
          .get(url, { id: val, userId: doc.$store.state.UserId })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //撤审
    uncheck: function (val) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        let url = "/api/ProcessMgmt/UnCheckRouting";
        doc.$http
          .get(url, { id: val, userId: doc.$store.state.UserId })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.撤销审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //发布
    publish: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          var url = "/api/ProcessMgmt/ReleaseRouting";
          doc.$http
            .get(url, { id: val, userId: doc.$store.state.UserId })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(this.$t('UI.发布成功'));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },
    //撤销发布
    unpublish: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要撤销发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          let url = "/api/ProcessMgmt/unReleaseRouting";
          doc.$http
            .get(url, { id: val, userId: doc.$store.state.UserId })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(this.$t('UI.撤销发布成功'));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },
    //废止
    obsolete: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要废止吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          var url = "/api/ProcessMgmt/ObsoleteRouting";
          doc.$http
            .get(url, { id: val, userId: doc.$store.state.UserId })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(doc.$t('UI.废止') + doc.$t('UI.成功'));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },

    deleteRow(type, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/ProcessMgmt/DeleteRoutingById";
        doc.$http.get(url, { id: row.RoutingId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    design(row) {
      bus.$emit('refreshPath', { path: "/RoutingSet", params: { name: this.$t('UI.流程设计'), id: row.RoutingId } })
    },
    // 编辑操作
    handleShow(row) {
      bus.$emit('refreshPath', { path: "/RoutingSet", params: { name: this.$t('UI.查看'), id: row.RoutingId, show: true } })
      // this.canEdit = false
      // this.dialogName = this.$t('UI.查看');
      // this.editVisible = true;
      // this.edit_loading = false
      // this.$http.get("/api/ProcessMgmt/GetRoutingById?id=" + row.RoutingId).then(res => {
      //   if (res.status == 200) {
      //     let result = res.data
      //     this.formData = result
      //   } else {
      //     this.$message.error(doc.resMessage(res));
      //   }
      // })
    },
    // 编辑操作
    handleEdit(row) {
      bus.$emit('refreshPath', { path: "/RoutingSet", params: { name: this.$t('UI.编辑'), id: row.RoutingId } })
      // this.canEdit = true;
      // this.dialogName = this.$t('UI.编辑')
      // this.editVisible = true;
      // this.edit_loading = false
      // this.$http.get("/api/ProcessMgmt/GetRoutingById?id=" + row.RoutingId).then(res => {
      //   if (res.status == 200) {
      //     let result = res.data
      //     this.formData = result
      //   } else {
      //     this.$message.error(doc.resMessage(res));
      //   }
      // })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.RoutingId
            ? "/api/ProcessMgmt/UpdateRouting"
            : "/api/ProcessMgmt/CreateRouting";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(this.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false
              if (!doc.formData.RoutingId) {//新增
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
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
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd() {
      if (localStorage.getItem("Routing")) {
        this.$confirm(this.$t('UI.是否继续编辑上次未保存的草稿？'), this.$t('UI.提示'), {
          confirmButtonText: this.$t("UI.确定"),
          cancelButtonText: this.$t("UI.取消"),
          type: "warning",
        })
          .then(() => {
            bus.$emit('refreshPath', { path: "/RoutingSet", params: { name: this.$t('UI.新建'), useCaoGao: true } })
          })
          .catch(() => {
            bus.$emit('refreshPath', { path: "/RoutingSet", params: { name: this.$t('UI.新建') } })
          });
      } else {
        bus.$emit('refreshPath', { path: "/RoutingSet", params: { name: this.$t('UI.新建') } })
      }
      // this.canEdit = true;
      // this.editVisible = true;
      // this.edit_loading = false
      // this.dialogName = this.$t('UI.新增')
      // this.$forceUpdate();
      // this.$nextTick(function () {
      //   this.formData = {
      //     Memo: "",
      //   };
      //   this.$refs.formData.resetFields();
      // });
    },
  }
};
</script>
<style scoped>
.labelno :deep(.el-form-item__content) {
  margin-left: 0px !important;
}
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
.row-tag::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 12px;
}
.row-tag :deep(.el-tag__close) {
  display: flex;
  align-items: center;
  justify-content: center;
}
.row-tag :deep(.el-tag--small) {
  font-size: 15px;
  margin-bottom: 4px;
}

.checkItem {
  margin-right: 10px;
}
.checkItem :deep(.el-checkbox__label) {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: #fff !important;
  box-sizing: border-box;
  line-height: 23px;
  margin-left: 6px;
}
.checkItem100 :deep(.el-checkbox__label) {
  background-color: #32ce7b;
}
.checkItem200 :deep(.el-checkbox__label) {
  background-color: #445ff7;
}
.checkItem300 :deep(.el-checkbox__label) {
  background-color: var(--color-status-purple);
}
.checkItem400 :deep(.el-checkbox__label) {
  background-color: var(--color-status-gray);
}
.checkItem500 :deep(.el-checkbox__label) {
  background-color: var(--color-status-gray);
}
.tag-100 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #32ce7b;
}
.tag-200 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #445ff7;
}
.tag-300 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-purple);
}
.tag-500 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-gray);
}
.content {
  position: relative;
  width: 100%;
  min-height: 400px;
  overflow: scroll;
  display: flex;
  flex-wrap: wrap;
}
.content-top {
  position: relative;
  width: 100%;
  height: 60px;
  display: flex;
}
.content-top-item {
  width: 25%;
}
.content-item-title {
  font-size: 20px;
  font-weight: bold;
  text-align: center;
}
.content-main {
  position: relative;
  width: 100%;
  max-height: 560px;
  display: flex;
  align-items: center;
  overflow: scroll;
}
.content-main-item {
  width: 25%;
}
.content-node-items {
  background: #99a9bf;
  margin: 10px 20px;
}
.content-node-item {
  min-width: 180px;
  font-size: 16px;
  text-align: center;
  line-height: 24px;
  background: #cbdded;
  padding: 12px;
  margin: 12px;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
}
.content-node-item-main {
  width: 100%;
  display: flex;
  /* flex-wrap: wrap; */
  justify-content: space-between;
  align-items: center;
}
.content-node-item-children {
  width: 100%;
  background: #ffffff;
  margin-top: 10px;
  display: flex;
}
.content-node {
  position: relative;
  display: flex;
  align-items: center;
}
.content-node + .content-node::after {
}
.content-node + .content-node::before {
  content: "";
  position: absolute;
  left: -20px;
  top: 50%;
  width: 40px;
  height: 2px;
  background-color: #cbdded;
}
.content-main .el-button--small {
  padding: 2px;
  width: 20px;
  height: 20px !important;
  min-height: unset;
}
.el-button + .el-button {
  margin-left: 6px;
}

.node-box-out {
  position: relative;
  /* width: 100%; */
  justify-content: flex-start;
  align-items: center;
  flex-wrap: wrap;
  display: inline-flex;
  flex-direction: column;
}
.node-box-out :deep(.el-popper) {
  min-width: 100px;
}
.node-box-out-batch {
  position: relative;
  display: inline-flex;
  /* border-top: 1px solid #8076a3;
  border-bottom: 1px solid #8076a3; */
  background: #ffffff;
}
.node-box-out-batch .node-box-out {
  position: relative;
  padding: 40px 30px 0;
  box-sizing: border-box;
}
.node-box-out-batch .node-box-out1 {
  position: relative;
  box-sizing: border-box;
}
.node-box-out-batch .node-box-out1 .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.node-box-out-batch .node-box-out .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.batch-batch-line-con {
  position: relative;
  height: 40px;
  width: 100%;
}
.batch-batch-line-con .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.line-leftTop-hide {
  position: absolute;
  top: -2px;
  left: 0px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-rightTop-hide {
  position: absolute;
  top: -2px;
  right: -1px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-leftBottom-hide {
  position: absolute;
  bottom: -2px;
  left: 0px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-rightBottom-hide {
  position: absolute;
  bottom: -2px;
  right: -1px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.node-box {
  position: relative;
  width: 140px;
  padding: 0px 20px;
  height: 40px;
  line-height: 40px;
  border: 1px solid #8076a3;
  border-radius: 6px;
  z-index: 1;
  background: #e9e9f9;
  text-align: center;
  box-sizing: border-box;
  cursor: pointer;
  margin: 0 auto;
}
.node-box1 {
  background: #8076a3;
  color: #ffffff;
  border-radius: 20px;
}
.node-box-new {
  background: #f6f6f9;
  border: 1px solid #c6c2d3;
}
.node-box-current:before {
  position: absolute;
  content: "";
  border: 2px dashed var(--color-theme1);
  width: calc(100% + 10px);
  height: calc(100% + 10px);
  top: -5px;
  left: -5px;
  box-sizing: border-box;
  border-radius: 8px;
}
.node-box-label {
  font-size: 16px;
  height: 40px;
}
.node-line-con {
  width: 120px;
  min-height: 40px;
  padding-bottom: 12px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.node-line-con .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.node-btn {
  display: none;
}
.node-btn-right {
  position: absolute;
  right: -40px;
  top: 0;
  padding-left: 30px;
  padding-right: 10px;
  display: none;
  z-index: 1;
}
.node-btn-leftTop {
  position: absolute;
  left: 0px;
  top: 0;
  padding: 4px;
  display: none;
  z-index: 1;
}
.node-btn-all {
  position: absolute;
  bottom: -12px;
  left: calc(50% - 12px);
  display: none;
  z-index: 1;
  /* width: 100%; */
}
.node-btn .el-button,
.node-btn-right .el-button,
.node-btn-all .el-button {
  border: 1px solid #8076a3;
  background: #8076a3;
}
.node-btn :deep(.el-button .el-icon),
.node-btn-right :deep(.el-button .el-icon),
.node-btn-all :deep(.el-button .el-icon) {
  color: #ffffff;
}
.node-box:hover .node-btn,
.node-box:hover .node-btn-right,
.node-box:hover .node-btn-leftTop {
  display: block;
}
.node-box-out-batch:hover .node-btn-all {
  display: block;
}
.el-breadcrumb {
  line-height: 40px;
}
.el-breadcrumb-item-bold {
  font-weight: bold;
  font-size: 16px;
}
.el-breadcrumb :deep(.el-breadcrumb__inner) {
  cursor: pointer;
}
.config-head {
  position: relative;
  height: 40px;
  line-height: 40px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #dfe3e8;
  display: flex;
  justify-content: space-between;
}
.config-head-title {
  font-size: 16px;
  font-weight: bold;
}
.config-con {
  padding: 12px;
  padding: 12px;
  height: calc(100% - 40px);
  box-sizing: border-box;
  padding-bottom: 40px;
}
.config-bottom {
  position: absolute;
  bottom: 0;
  text-align: center;
  width: 100%;
}
</style>
