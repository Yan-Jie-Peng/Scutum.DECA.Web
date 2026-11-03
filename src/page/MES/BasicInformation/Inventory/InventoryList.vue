<template>
  <div v-dialogDrag style="height:100%">
    <SearchToolbar
      :title="$t('UI.存货')"
      v-model:quickValue="searchData.QuickKeyword"
      :showColumnSetting="true"
      @apply="handleFilterApply"
      @reset="resetSearch"
      @quick-blur="handleQuickBlurSearch"
      @quick-apply="refreshSearch"
      @refresh="refreshSearch"
      @column-setting="openColumnSetting"
    >
      <template #filters>
        <div class="t-search-out1">
          <el-input v-model="searchData.InventoryCode" :placeholder="$t('UI.存货编码')" clearable />
        </div>
        <div class="t-search-out1">
          <el-input v-model="searchData.InventoryName" :placeholder="$t('UI.存货名称')" clearable />
        </div>
        <div class="t-search-out1">
          <el-input v-model="searchData.InventoryModelNo" :placeholder="$t('UI.规格型号')" clearable />
        </div>
      </template>
      <template #actions>
        <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.添加")
        }}</el-button>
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
    <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
      <el-table :height="$store.state.maxTableHeight" :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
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
          <template #default="scope">
            <el-tag
              v-if="col.cellType === 'boolTag'"
              :type="scope.row[col.ColumnCode] ? 'success' : 'danger'"
              disable-transitions
            >
              {{ scope.row[col.ColumnCode] ? $t('UI.是') : $t('UI.否') }}
            </el-tag>
            <span v-else-if="col.ColumnCode === 'BatchMode'">{{ getBatchMode(scope.row.BatchMode) || scope.row.BatchMode }}</span>
            <span v-else>{{ formatCell(scope.row[col.ColumnCode], col) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center" header-align="center">
          <template #default="{row}">
            <div class="table-set-btn">
              <el-button text @click="handleEdit(row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
              <el-button text @click="handleDelete( row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" :loading="loadingExcel" @submitImport="submitImport"></dialogImport>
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
import dialogImport from "@/components/common/dialogImport.vue";
import UiColumnSettingDialog from "@/components/common/UiColumnSettingDialog.vue";
import bus from '@/assets/js/bus'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/inventoryList'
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
  name: "",
  data() {
    return {
      loadingExcel: false,
      suffix: 'BAS.Inventory.',
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      loadingERPSync: false,
      showDescriptions: true,
      importVisible: false,
      OBSUrl: "",
      InventoryId: "",
      SearchParamsList: [],
      loading: true,
      searchData: {
        InventoryId: "",
        InventoryCode: "",
        InventoryName: "",
        InventoryModelNo: "",
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InventoryClassList: [],
      dataList: [],
      classItems: [],
      InventoryTypePropList: [],
      ruleForm: {},
      InventoryTypeList: [],
      UnitGroupList: [],
      InventoryLabel: [
        "InventoryCode",
        " [ ",
        "InventoryName",
        " ] ",
        " [ ",
        "InventoryExtCode",
        " ] ",
      ],
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
    };
  },
  components: { dialogImport, UiColumnSettingDialog },
  props: {
    InventoryClassId: {},
    InventoryClassList: {}
  },
  created() { },
  computed: {},
  async mounted() {
    this.OBSUrl = this.$store.state.OBSUrl;
    this.InitInventoryClass();
    await this.getInventoryTypes()
    this.InitUnitGroup()
    await this.loadColumns()
    this.InitInventory();
    this.InitBatchMode()
  },
  watch: {
    InventoryClassId(val, oldVal) {
      if (val === oldVal || !val) return
      this.searchData.PageIndex = 1
      this.InitInventory()
    },
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      // 先用前端默认配置，保证表格始终有列
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE)
        // 仅成功时用库配置覆盖；失败 / 非 200 保持默认
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE)
          // 仅当前用户自己的配置才显示「恢复默认设置」
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) {
        // 接口调用失败：继续使用上面的前端默认配置
      }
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
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },

    //单位组
    InitUnitGroup: function () {
      var doc = this;
      var url = '/api/MasterData/GetUnitGroupList';
      var sortFilter = {};
      return new Promise(resolve => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.UnitGroupList = res.data.Collection;
            resolve()
          }
        }).catch(e => {
          resolve()
        });
      })
    },
    //设备类型
    getInventoryTypes() {
      return new Promise(resolve => {
        this.$http.post("/api/MasterData/GetInventoryTypeList", "{}").then(res => {
          if (res.status == 200) {
            let result = res.data.Collection;
            this.InventoryTypeList = result;
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
            reject()
          }
        })
      })
    },
    getBatchMode(item) {
      let obj = this.BatchModeList.find(a => {
        return a.Key == item
      })
      if (obj) {
        return obj.Description
      }
    },
    InitBatchMode() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "InventoryBatchMode" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = res.data;
          this.BatchModeList = result
          this.BatchModeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
        }
      });
    },
    getImg(item) {
      if (item.InventoryImage[0]) {
        return this.$getPathByFile(item.InventoryImage[0])
      } else if (item.InventoryTypeIcon) {
        return this.$store.state.baseFileURL + "DefaultImage/" + item.InventoryTypeIcon
      }
    },
    ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        doc.$http.get("/api/ERPSync/InventorySync").then(res => {
          doc.loadingERPSync = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.同步成功'))
            doc.InitInventory();
            doc.$emit("update-inventory")
            doc.$emit("updateInventoryERPSync")
          } else {
            doc.$message.error(doc.resMessage(res))
            doc.InitInventory();
            doc.$emit("update-inventory")
            doc.$emit("updateInventoryERPSync")
          }
        }).catch(err => {
          doc.loadingERPSync = false
          doc.InitInventory();
          doc.$emit("update-inventory")
          doc.$emit("updateInventoryERPSync")
        })
      })
    },
    K3ERPSyncPurchase() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        let p1 = doc.$http.get("/api/K3ERPSync/PurchaseInventorySync");
        let p2 = doc.$http.get("/api/K3ERPSync/PurchaseInventory2Sync");
        Promise.all([p1, p2])
          .then(([r1, r2]) => {
            doc.loadingERPSync = false
            if (r1.status == 200 && r2.status == 200) {
              let result1 = r1.data;
              let result2 = r2.data;
              if (result1.length == 0 && result2.length == 0) {
                doc.$message.success(this.$t('UI.原材料已全部同步完成'))
              } else {
                doc.$message.success(doc.$t('UI.同步成功'))
                doc.InitInventory();
                doc.$emit("update-inventory")
                doc.$emit("updateInventoryERPSync")
              }
            } else if (r1.status != 200) {
              doc.InitInventory();
              doc.$emit("update-inventory")
              doc.$emit("updateInventoryERPSync")
              doc.$message.error(doc.resMessage(r1.message))
            } else if (r2.status != 200) {
              doc.InitInventory();
              doc.$emit("update-inventory")
              doc.$emit("updateInventoryERPSync")
              doc.$message.error(doc.resMessage(r2.message))
            }
          })
          .catch(error => {
            doc.loadingERPSync = false
            doc.InitInventory();
            doc.$emit("update-inventory")
            doc.$emit("updateInventoryERPSync")
          });
      })
    },
    K3ERPSyncSelf() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        let p1 = doc.$http.get("/api/K3ERPSync/SelfInventorySync");
        let p2 = doc.$http.get("/api/K3ERPSync/SelfInventory2Sync");
        Promise.all([p1, p2])
          .then(([r1, r2]) => {
            doc.loadingERPSync = false
            if (r1.status == 200 && r2.status == 200) {
              let result1 = r1.data;
              let result2 = r2.data;
              if (result1.length == 0 && result2.length == 0) {
                doc.$message.success(this.$t('UI.产成品已全部同步完成'))
              } else {
                doc.$message.success(doc.$t('UI.同步成功'))
                doc.InitInventory();
                doc.$emit("update-inventory")
                doc.$emit("updateInventoryERPSync")
              }
            } else if (r1.status != 200) {
              doc.InitInventory();
              doc.$emit("update-inventory")
              doc.$emit("updateInventoryERPSync")
              doc.$message.error(doc.resMessage(r1.message))
            } else if (r2.status != 200) {
              doc.InitInventory();
              doc.$emit("update-inventory")
              doc.$emit("updateInventoryERPSync")
              doc.$message.error(doc.resMessage(r2.message))
            }
          })
          .catch(error => {
            doc.loadingERPSync = false
            doc.InitInventory();
            doc.$emit("update-inventory")
            doc.$emit("updateInventoryERPSync")
          });
      })
    },
    getMolds(row) {
      let arr = []
      row.Molds.forEach((item, index) => {
        arr.push(item.MoldCode)
      })
      return arr.join(",")
    },
    filters(list) {
      let doc = this
      var a = (list).filter(function (a) {
        return a.InventoryClassId == doc.InventoryClassId;
      });
      return a
    },
    firstInit() {
      this.searchData.PageIndex = 1;
      this.InitInventory();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.InitInventory();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitInventory();
    },
    handleAdd() {
      // this.$store.commit("DUE_KEEP_ALIVE", ["InventorySet"]); //清除路由缓存
      bus.$emit('refreshPath', { path: "/InventorySet", params: { name: this.$t('UI.新增'), InventoryClassId: this.InventoryClassId } })
    },
    //编辑
    handleEdit(row) {
      // this.$store.commit("DUE_KEEP_ALIVE", ["InventorySet"]); //清除路由缓存
      bus.$emit('refreshPath', { path: "/InventorySet", params: { id: row.InventoryId } })
    },
    handleShow(row) {
      bus.$emit('refreshPath', { path: "/InventorySet", params: { id: row.InventoryId, show: true } })
    },
    //删除
    handleDelete(row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MasterData/DeleteInventoryById";
        doc.$http.get(url, { id: row.InventoryId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.InitInventory();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitInventory();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.InventoryCode = "";
      this.searchData.InventoryName = "";
      this.searchData.InventoryModelNo = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.InventoryCode = "";
      this.searchData.InventoryName = "";
      this.searchData.InventoryModelNo = "";
      this.refreshSearch();
    },
    changeSelect0(value, label) {
      this.searchData.PageIndex = 1;
      this.InitInventory();
    },


    InitInventoryProp() {
      var url = "/api/InventoryPropTmpl/GetInventoryProps?language=" + this.lang
      var sortFilter = {
      }
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.InventoryTypePropList = res.data.Collection;
        }
      })
    },
    InitInventoryClass: function () {
      var doc = this;
      var url = "/api/MasterData/GetInventoryClassList";
      var sortFilter = {
        sortConditions: [{ FieldName: "InventoryClassCode", Operator: "ASC" }],
      }
      var filters = [];
      sortFilter.filterConditions = filters
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          // doc.classItems = res.data;
          doc.InventoryClassList = res.data.Collection;
          // doc.classItems = doc.GetTree(doc.classItems, 0);
          var a = doc.InventoryClassList.filter(function (a) {
            return a.IsEndpoint == true;
          });
          if (a.length > 0) {
            // doc.InventoryClassId = a[0].InventoryClassId;
            // doc.InitInventory();
          }
          doc.SearchParamsList = doc.InventoryClassList.filter(function (p) {
            return (
              p.InventoryClassName.indexOf(doc.$t('UI.原材料')) > -1 ||
              p.InventoryClassName == doc.$t('UI.半成品') ||
              p.InventoryClassName == doc.$t('UI.产成品') ||
              p.InventoryClassName == doc.$t('UI.委外加工')
            );
          });
        }
      });
    },

    InitInventory: function () {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        },
        sortConditions: [{ FieldName: "InventoryCode", Operator: "ASC" }],
      };
      var filter = [];
      if (doc.searchData.QuickKeyword && doc.searchData.QuickKeyword !== "") {

      } else {
        if (doc.searchData.InventoryCode && doc.searchData.InventoryCode != "") {
          filter.push({
            FieldName: "InventoryCode",
            FieldValues: [doc.searchData.InventoryCode],
            Operator: "Contains"
          });
        }
        if (doc.searchData.InventoryName && doc.searchData.InventoryName != "") {
          filter.push({
            FieldName: "InventoryName",
            FieldValues: [doc.searchData.InventoryName],
            Operator: "Contains"
          });
        }
        if (doc.searchData.InventoryModelNo && doc.searchData.InventoryModelNo != "") {
          filter.push({
            FieldName: "InventoryModelNo",
            FieldValues: [doc.searchData.InventoryModelNo],
            Operator: "Contains"
          });
        }
        if (doc.InventoryClassId != "") {
          filter.push({
            FieldName: "InventoryClassId",
            FieldValues: [doc.InventoryClassId],
            Operator: "Equals"
          });
        }
        sortFilter.filterConditions = filter;
        doc.loading = true;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          doc.loading = false;
          if (res.status == 200) {
            doc.TotalCount = res.data.TotalCount;
            doc.dataList = res.data.Collection;
            doc.dataList.forEach(item => {
              let obj = this.InventoryTypeList.find(a => {
                return item.InventoryTypeId == a.InventoryTypeId
              })
              if (obj) {
                item.InventoryTypeName = obj.InventoryTypeName
              }

            })
            // doc.showDescriptions = false
            // doc.$nextTick(function () {
            //   doc.showDescriptions = true
            // })
            // if (doc.dataList.length > 0) {
            //   doc.dataList.forEach(item => {
            //     let str = item.InventoryPropItem.map(function (obj) {
            //       return obj.InventoryPropName + " : " + obj.InventoryPropValue
            //     })
            //     item.InventoryPropItems = str.join(" ; ")
            //   })
            // }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }
    },

    exportExcel() {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {
        sortConditions: [{ FieldName: "InventoryCode", Operator: "ASC" }],
      };
      var filter = [];
      if (doc.searchData.QuickKeyword && doc.searchData.QuickKeyword !== "") {

      } else {
        if (doc.searchData.InventoryCode && doc.searchData.InventoryCode != "") {
          filter.push({
            FieldName: "InventoryCode",
            FieldValues: [doc.searchData.InventoryCode],
            Operator: "Contains"
          });
        }
        if (doc.searchData.InventoryName && doc.searchData.InventoryName != "") {
          filter.push({
            FieldName: "InventoryName",
            FieldValues: [doc.searchData.InventoryName],
            Operator: "Contains"
          });
        }
        if (doc.searchData.InventoryModelNo && doc.searchData.InventoryModelNo != "") {
          filter.push({
            FieldName: "InventoryModelNo",
            FieldValues: [doc.searchData.InventoryModelNo],
            Operator: "Contains"
          });
        }
      }
      if (doc.InventoryClassId != "") {
        filter.push({
          FieldName: "InventoryClassId",
          FieldValues: [doc.InventoryClassId],
          Operator: "Equals"
        });
      }
      let obj = this.InventoryClassList.find(a => {
        return a.InventoryClassId == doc.InventoryClassId
      })
      sortFilter.filterConditions = filter;
      this.loadingERPSync = true
      this.$message.success(doc.$t("UI.导出成功"))
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          var aoa = [
            ['InventoryClassCode', 'InventoryClassName', 'InventoryTypeName', 'InventoryCode', 'InventoryName', 'InventoryModelNo', 'InventoryExtCode', 'InventoryBrand', 'InventoryOrigin', 'UnitGroupCode', 'UnitGroupName', 'MainUnitCode', 'MainUnitName', 'StockUnitCode', 'StockUnitName', 'StartDate', 'EndDate', 'HasBatch', 'BatchMode', 'HasSN', 'HasShelfLife', 'ShelfLifeDays', 'IsSelf', 'IsPurchase', 'IsOutsourcing', 'IsSale', 'Memo',],
            [this.$t('UI.存货分类编码'), this.$t('UI.存货分类名称'), this.$t('UI.存货类型'), this.$t('UI.存货编码'), this.$t('UI.存货名称'), this.$t('UI.规格'), this.$t('UI.外编码'), this.$t('UI.品牌'), this.$t('UI.产地'), this.$t('UI.单位组编码'), this.$t('UI.单位组名称'), this.$t('UI.单位编码'), this.$t('UI.单位名称'), this.$t('UI.库存单位编码'), this.$t('UI.库存单位名称'), this.$t('UI.启用日期'), this.$t('UI.停用日期'), this.$t('UI.批次管理'), this.$t('UI.批次模式'), this.$t('UI.序列号管理'), this.$t('UI.保质期管理'), this.$t('UI.保质期'), this.$t('UI.自制件'), this.$t('UI.采购件'), this.$t('UI.委外加工'), this.$t('UI.销售件'), this.$t('UI.备注')]
          ];
          for (var i = 0; i < result.length; i++) {
            result[i].HasBatch = result[i].HasBatch ? this.$t('UI.是') : this.$t('UI.否')
            result[i].HasSN = result[i].HasSN ? this.$t('UI.是') : this.$t('UI.否')
            result[i].HasGtin = result[i].HasGtin ? this.$t('UI.是') : this.$t('UI.否')
            result[i].HasPackage = result[i].HasPackage ? this.$t('UI.是') : this.$t('UI.否')
            result[i].HasShelfLife = result[i].HasShelfLife ? this.$t('UI.是') : this.$t('UI.否')
            result[i].IsPurchase = result[i].IsPurchase ? this.$t('UI.是') : this.$t('UI.否')
            result[i].IsSale = result[i].IsSale ? this.$t('UI.是') : this.$t('UI.否')
            result[i].IsSelf = result[i].IsSelf ? this.$t('UI.是') : this.$t('UI.否')
            result[i].IsOutsourcing = result[i].IsOutsourcing ? this.$t('UI.是') : this.$t('UI.否')
            let InventoryPropItems = []
            // result[i].InventoryPropItem.forEach(a => {
            //   InventoryPropItems.push(a.InventoryPropName + ":" + a.InventoryPropValue)
            // })
            let arr = [result[i].InventoryClassCode, result[i].InventoryClassName, result[i].InventoryTypeName, result[i].InventoryCode, result[i].InventoryName, result[i].InventoryModelNo, result[i].InventoryExtCode, result[i].InventoryBrand, result[i].InventoryOrigin, result[i].UnitGroupCode, result[i].UnitGroupName, result[i].MainUnitCode, result[i].MainUnitName, result[i].StockUnitCode, result[i].StockUnitName, this.$moment(result[i].StartDate).format("YYYY-MM-DD"), this.$moment(result[i].EndDate).format("YYYY-MM-DD"), result[i].HasBatch, result[i].BatchMode, result[i].HasSN, result[i].HasShelfLife, result[i].ShelfLifeDays, result[i].IsSelf, result[i].IsPurchase, result[i].IsOutsourcing, result[i].IsSale, result[i].Memo]
            aoa.push(arr)
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae = this.$t('UI.存货') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
          this.loadingERPSync = false
        } else {
          this.loadingERPSync = false
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    exportTemplate() {
      var link = document.createElement("a");
      link.href = this.$store.state.downloadUrl + "/Inventory.xlsx";
      link.style = "visibility:hidden";
      link.download =
        this.$t('UI.存货') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + ".xls";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    //导入
    importExcel() {
      this.importVisible = true;
    },
    submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        excelData[i].StartDate = excelData[i].StartDate ? excelData[i].StartDate : this.$moment().format("YYYY-MM-DD")
        excelData[i].EndDate = excelData[i].EndDate ? excelData[i].EndDate : this.$moment().format("YYYY-MM-DD")
        // excelData[i].StartDate = this.$moment(
        //   new Date(Math.round((excelData[i].StartDate - 25569) * 86400 * 1000))
        // ).format("YYYY-MM-DD");
        // excelData[i].EndDate = this.$moment(
        //   new Date(Math.round((excelData[i].EndDate - 25569) * 86400 * 1000))
        // ).format("YYYY-MM-DD");
        excelData[i].HasBatch = excelData[i].HasBatch == this.$t('UI.是') ? true : false;
        excelData[i].HasSN = excelData[i].HasSN == this.$t('UI.是') ? true : false;
        excelData[i].HasGtin = excelData[i].HasGtin == this.$t('UI.是') ? true : false;
        excelData[i].HasPackage = excelData[i].HasPackage == this.$t('UI.是') ? true : false;
        excelData[i].HasShelfLife = excelData[i].HasShelfLife == this.$t('UI.是') ? true : false;
        excelData[i].IsSelf = excelData[i].IsSelf == this.$t('UI.是') ? true : false;
        excelData[i].IsPurchase = excelData[i].IsPurchase == this.$t('UI.是') ? true : false;
        excelData[i].IsSale = excelData[i].IsSale == this.$t('UI.是') ? true : false;
        excelData[i].IsOutsourcing = excelData[i].IsOutsourcing == this.$t('UI.是') ? true : false;
        // let props = excelData[i].InventoryPropItem ? excelData[i].InventoryPropItem : ""
        // let propItems = this.InventoryTypePropList.filter(a => {
        //   return a.InventoryPropTemplate.InventoryTypeName == excelData[i].InventoryTypeName
        // })
        // let arr = props.split(";")
        // let InventoryPropItem = []
        // propItems.forEach(a => {
        //   let obj = arr.find(b => {
        //     let propName = b.split(":")[0]
        //     return propName == a.InventoryPropName
        //   })
        //   if (obj) {
        //     InventoryPropItem.push({
        //       InventoryPropId: a.InventoryPropId,
        //       InventoryPropCode: a.InventoryPropCode,
        //       InventoryPropName: a.InventoryPropName,
        //       InventoryPropValue: obj.split(":")[1] ? obj.split(":")[1] : ""
        //     })
        //   }
        // })
        // excelData[i].InventoryPropItem = InventoryPropItem
        newExcelData.push(excelData[i]);
      }
      var url = "/api/MasterData/CreateInventoryList";
      this.loadingExcel = true
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        this.loadingExcel = false
        if (res.status == 200) {
          doc.$message.success(doc.$t("UI.导入成功"))
          doc.importVisible = false;
          doc.InitInventory();
        } else {
          doc.$message.error(doc.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    }
  }
};
</script>
<style scoped>
/* .description {
  padding: 10px 0;
}
>>> .el-descriptions--small td {
  border-bottom: none;
}
>>> .el-table--enable-row-hover .el-table__body tr:hover > td {
  background-color: #ffffff;
}
>>> .el-table__header {
  display: none;
}
>>> .el-descriptions__table tr .el-descriptions__cell {
  width: 30%;
}
>>> .el-descriptions__table tr .el-descriptions__cell:nth-child(4) {
  width: 10%;
} */
:deep(.el-descriptions__table tr .el-descriptions__cell) {
  width: 25%;
  line-height: 18px;
}
</style>
