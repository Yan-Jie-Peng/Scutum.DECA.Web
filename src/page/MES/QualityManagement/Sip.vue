<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.标准检验规程')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.设计') }}</el-checkbox>
              <!-- <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox> -->
              <el-checkbox label="300" class="checkItem-status checkItem-status-purple">{{ $t('UI.发布') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem-status checkItem-status-gray">{{ $t('UI.废止') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.InventoryId" v-model:keyword="searchData.InventoryCode" :filters="InventoryFilters" :placeholder="$t('UI.产品')"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SipName" :placeholder="$t('UI.SIP名称')" clearable></el-input>
          </div>
          <!-- <div class="t-search-out1">
            <el-select v-model="searchData.SipType" :placeholder="$t('UI.SIP类型')" clearable filterable style="width:100%">
              <el-option v-for="item in SipTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
            </el-select>
          </div> -->
          <div class="t-search-out1">
            <el-select v-model="searchData.InspType" :placeholder="$t('UI.检验类型')" clearable filterable style="width:100%">
              <el-option v-for="item in InspTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.DesignedByName" :placeholder="$t('UI.创建人')" clearable></el-input>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
          <el-button class="add-action-btn" @click="batchRelease" :loading="batchRelease_loading" :disabled="DisabledBtn(suffix+'Release')">{{ $t('UI.批量发布') }}</el-button>
          <el-button class="add-action-btn" @click="openPendingSipDialog">{{ $t('UI.查看缺少SIP的产品') }}</el-button>
        </template>
      </SearchToolbar>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" @selection-change="handleSelectionChange" row-key="SipId">
          <el-table-column type="selection" width="50" fixed="left" :selectable="ReleaseVisiable" reserve-selection/>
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
              <div
                v-if="col.cellType === 'sipStatus'"
                :class="getStatusTagClass(row.SipStatus)"
                class="tag-status"
              >{{ getSipStatusText(row.SipStatus) }}</div>
              <span v-else-if="col.cellType === 'sipType'">{{ getEnumText(SipTypeList, row.SipType) }}</span>
              <span v-else-if="col.cellType === 'inspType'">{{ getEnumText(InspTypeList, row.InspType) }}</span>
              <span v-else-if="col.cellType === 'samplingType'">{{ formatSamplingType(row.SamplingType) }}</span>
              <span v-else-if="col.cellType === 'inspLevel'">{{ getEnumText(InspLevelList, row.InspLevel) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)"  >{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button> -->
                  <el-button text class="main-operation-button" v-show="ReleaseVisiable(row)" @click="release($index, row)" :disabled="DisabledBtn(suffix+'Release')">{{ $t('UI.发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnReleaseVisiable(row)" @click="unrelease($index, row)" :disabled="DisabledBtn(suffix+'UnRelease')">{{ $t('UI.撤销发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsolete($index, row)" :disabled="DisabledBtn(suffix+'Obsolete')">{{ $t('UI.废止') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                  <el-button text class="main-operation-button" @click="copyRow($index, row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.复制') }}</el-button>
                  <el-button text class="main-operation-button" @click="openBatchCopy($index, row)" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.批量复制') }}</el-button>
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
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
    <PendingSipProductDialog ref="pendingSipDialog" />
  </div>
</template>

<script>
import bus from '@/assets/js/bus'
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import PendingSipProductDialog from '@/page/MES/QualityManagement/PendingSipProductDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/sip'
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
  name: "Sip",
  components: { UiColumnSettingDialog, PendingSipProductDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: "QCM.Sip.",
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      loading: false,
      searchData: {
        QuickKeyword: "",
        InventoryId: "",
        InventoryCode: "",
        SipName: "",
        SipType: "",
        InspType: "",
        DesignedByName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      selectedRows: [],
      batchRelease_loading: false,
      CheckListList: ["100", "300"],
      SipTypeList: [],
      InspTypeList: [],
      SamplingTypeList: [],
      InspLevelList: [],
      SipStatusMap: {
        100: "UI.设计",
        200: "UI.审核",
        300: "UI.发布",
        500: "UI.废止"
      },
      StatusClassMap: {
        100: "tag-status-green",
        200: "tag-status-blue",
        300: "tag-status-purple",
        500: "tag-status-gray"
      }
    };
  },
  async mounted() {
    await this.loadColumns();
    this.getData();
    this.loadEnumLists();
    bus.$on('refreshSip', () => {
      this.getData();
    });
  },
  beforeUnmount() {
    bus.$off('refreshSip');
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
    getEnumText(list, val) {
      const o = (list || []).find((a) => a.EnumValue == val);
      return o ? o.DisplayName : (val == null || val === "" ? "" : val);
    },
    formatSamplingType(val) {
      if (val == null || val === "" || val == 0 || val === "0") {
        return "";
      }
      return this.getEnumText(this.SamplingTypeList, val);
    },
    getSipStatusText(status) {
      const key = this.SipStatusMap[status] || this.SipStatusMap[String(status)];
      return key ? this.$t(key) : "";
    },
    getStatusTagClass(status) {
      return this.StatusClassMap[status] || this.StatusClassMap[String(status)] || "";
    },
    isStatus(row, status) {
      const val = row && row.SipStatus != null ? row.SipStatus : row;
      return val == status || val == String(status);
    },
    EditVisiable(row) {
      return this.isStatus(row, 100);
    },
    DeleteVisiable(row) {
      return this.isStatus(row, 100);
    },
    CheckVisiable(row) {
      return this.isStatus(row, 100);
    },
    UnCheckVisiable(row) {
      return this.isStatus(row, 200);
    },
    ReleaseVisiable(row) {
      return this.isStatus(row, 100) || this.isStatus(row, 200);
    },
    UnReleaseVisiable(row) {
      return this.isStatus(row, 300);
    },
    ObsoleteVisiable(row) {
      return this.isStatus(row, 300)
    },
    loadEnumLists() {
      const enumApis = [
        { url: "/api/QualityMgmt/GetSipTypeList", key: "SipTypeList" },
        { url: "/api/QualityMgmt/GetInspTypeList", key: "InspTypeList" },
        { url: "/api/QualityMgmt/GetSamplingTypeList", key: "SamplingTypeList" },
        { url: "/api/QualityMgmt/GetInspLevelList", key: "InspLevelList" }
      ];
      enumApis.forEach((item) => {
        this.$http.post(item.url, JSON.stringify({})).then((res) => {
          if (res.status === 200) {
            this[item.key] = res.data;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    handleAdd() {
      bus.$emit('refreshPath', { path: "/SipSet", params: { name: this.$t('UI.新增') } })
    },
    openPendingSipDialog() {
      this.$refs.pendingSipDialog && this.$refs.pendingSipDialog.open()
    },
    handleEdit(index, row) {
      bus.$emit('refreshPath', { path: "/SipSet", params: { id: row.SipId } })
    },
    show(index, row) {
      bus.$emit('refreshPath', { path: "/SipSet", params: { id: row.SipId, show: true } })
    },
    copyRow(index, row) {
      bus.$emit('refreshPath', { path: "/SipSet", params: { copyId: row.SipId, name: this.$t('UI.新增') } })
    },
    openBatchCopy(index, row) {
      bus.$emit('refreshPath', { path: "/SipSet", params: { copyBatchId: row.SipId, name: this.$t('UI.批量复制') } })
    },
    check(index, row) {
      const doc = this;
      doc.$confirmCheckMsg(function () {
        doc.$http.get("/api/QualityMgmt/ReviewSip", { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.审核成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    uncheck(index, row) {
      const doc = this;
      doc.$confirmUnCheckMsg(function () {
        doc.$http.get("/api/QualityMgmt/UnReviewSip", { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.撤销审核成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    release(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.确定要发布吗？"), doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        doc.$http.get("/api/QualityMgmt/ReleaseSip", { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.发布成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    handleSelectionChange(rows) {
      this.selectedRows = rows || []
    },
    batchRelease() {
      const rows = this.selectedRows || []
      if (!rows.length) {
        this.$message.warning(this.$t('UI.请选择要发布的SIP'))
        return
      }
      const ids = rows.map((r) => r.SipId)
      const doc = this
      doc.$confirm(doc.$t('UI.确定要发布吗？') + '（' + ids.length + '）', doc.$t('UI.提示'), {
        confirmButtonText: doc.$t('UI.确定'),
        cancelButtonText: doc.$t('UI.取消'),
        type: 'warning'
      }).then(() => {
        doc.batchRelease_loading = true
        const tasks = ids.map((id) => doc.$http.get('/api/QualityMgmt/ReleaseSip', { id, userId: doc.$store.state.UserId }))
        Promise.allSettled(tasks).then((results) => {
          doc.batchRelease_loading = false
          let ok = 0
          let fail = 0
          const failMsgs = []
          results.forEach((r, i) => {
            if (r.status === 'fulfilled' && r.value && r.value.status === 200) {
              ok++
            } else {
              fail++
              const res = r.status === 'fulfilled' ? r.value : null
              failMsgs.push((res && res.data && (res.data.exMsg || res.data.ExMsg)) || (rows[i] && rows[i].SipNo) || ids[i])
            }
          })
          if (fail === 0) {
            doc.$message.success(doc.$t('UI.发布成功'))
          } else {
            doc.$message.warning(doc.$t('UI.发布成功') + ' ' + ok + ' ' + doc.$t('UI.失败') + ' ' + fail)
            if (failMsgs.length) console.warn('批量发布失败项：', failMsgs)
          }
          doc.$refs.multipleTable && doc.$refs.multipleTable.clearSelection()
          doc.getData()
        })
      }).catch(() => { })
    },
    unrelease(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.确定要撤销发布吗？"), doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        doc.$http.get("/api/QualityMgmt/UnReleaseSip", { id: row.SipId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.撤销发布成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    obsolete(index, row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.废止") + "?", doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.确定"),
        cancelButtonText: doc.$t("UI.取消"),
        type: "warning"
      }).then(() => {
        doc.$http.get("/api/QualityMgmt/ObsoleteSip", { id: row.SipId, UserId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.废止") + doc.$t("UI.成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    deleteRow(index, row) {
      const doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/QualityMgmt/ObsoleteSip", { id: row.SipId, UserId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.InventoryId = "";
      this.searchData.InventoryCode = "";
      this.searchData.SipType = "";
      this.searchData.SipName = "";
      this.searchData.InspType = "";
      this.searchData.DesignedByName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.InventoryId = "";
      this.searchData.InventoryCode = "";
      this.searchData.SipType = "";
      this.searchData.SipName = "";
      this.searchData.InspType = "";
      this.searchData.DesignedByName = "";
      this.refreshSearch();
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: "SipId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      const filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
        return;
      }
      if (this.searchData.InventoryId) {
        filters.push({
          FieldName: "InventoryId",
          FieldValues: [this.searchData.InventoryId],
          Operator: "Equals"
        });
      } else if (this.searchData.InventoryCode) {
        filters.push({
          FieldName: "InventoryCode",
          FieldValues: [this.searchData.InventoryCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.SipName) {
        filters.push({
          FieldName: "SipName",
          FieldValues: [this.searchData.SipName],
          Operator: "Contains"
        });
      }
      // if (this.searchData.SipType) {
      filters.push({
        FieldName: "SipType",
        FieldValues: ["2000"],
        Operator: "Equals"
      });
      // }
      if (this.searchData.InspType) {
        filters.push({
          FieldName: "InspType",
          FieldValues: [this.searchData.InspType],
          Operator: "Equals"
        });
      }
      if (this.searchData.DesignedByName) {
        filters.push({
          FieldName: "DesignedByName",
          FieldValues: [this.searchData.DesignedByName],
          Operator: "Contains"
        });
      }
      if (this.CheckListList.length > 0) {
        filters.push({
          FieldName: "SipStatus",
          FieldValues: this.CheckListList,
          Operator: "Or"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http.post("/api/QualityMgmt/GetSipList", JSON.stringify(sortFilter)).then((res) => {
        this.loading = false;
        if (res.status === 200) {
          const result = res.data;
          this.TotalCount = result.TotalCount;
          this.tableData = result.Collection || [];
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
      this.getData();
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    }
  }
};
</script>

<style scoped>
</style>
