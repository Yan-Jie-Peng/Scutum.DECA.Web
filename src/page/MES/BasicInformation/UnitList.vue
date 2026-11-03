<template>
  <div v-dialogDrag>
    <div>
      <SearchToolbar :title="$t('UI.单位')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.UnitCode" :placeholder="$t('UI.单位编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.UnitName" :placeholder="$t('UI.单位名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">
            {{ $t("UI.添加") }}
          </el-button> <el-dropdown>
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
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column
            v-for="col in displayColumns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
          >
            <template #default="{ row }">
              <el-switch v-if="col.cellType === 'switch'" v-model="row[col.ColumnCode]" disabled />
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" align="center" header-align="center" fixed="right">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="handleDelete($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.单位分类') + ':'">
              <el-select v-model="formData.UnitGroupId" filterable clearable :placeholder="$t('UI.请选择')" disabled>
                <el-option v-for="item in UnitGroupList" :key="item.UnitGroupId" :value="item.UnitGroupId" :label="item.UnitGroupName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.单位编码') + ':'" prop="UnitCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.UnitCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.单位名称') + ':'" prop="UnitName">
              <el-input v-model="formData.UnitName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="IsFixedExchangeRate">
            <el-form-item :label="$t('UI.基础单位') + ':'" prop="IsBasicUnit">
              <el-switch v-model="formData.IsBasicUnit"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="IsFixedExchangeRate">
            <el-form-item :label="$t('UI.转换率') + ':'" prop="ExchangeRate">
              <el-input-number v-model="formData.ExchangeRate" :min="0" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/unit'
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

const FIXED_RATE_ONLY_COLS = ['IsBasicUnit', 'ExchangeRate']

export default {
  name: "Unit",
  components: { dialogImport, UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'BAS.Unit.',
      loadingERPSync: false,
      importVisible: false,
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "UnitCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "UnitName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "",
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        UnitCode: "",
        UnitName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        UnitCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        UnitName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      DetailItems: []
    };
  },
  props: ["UnitGroupId", "IsFixedExchangeRate", "UnitGroupList"],
  computed: {
    displayColumns() {
      return this.columns.filter(c => {
        if (!this.IsFixedExchangeRate && FIXED_RATE_ONLY_COLS.includes(c.ColumnCode)) {
          return false
        }
        return true
      })
    },
  },
  created() { },
  async mounted() {
    await this.loadColumns();
    this.InitData();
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
    K3ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        let p1 = doc.$http.get("/api/K3ERPSync/UnitSync");
        let p2 = doc.$http.get("/api/K3ERPSync/Unit2Sync");
        Promise.all([p1, p2])
          .then(([r1, r2]) => {
            doc.loadingERPSync = false
            if (r1.status == 200 && r2.status == 200) {
              let result1 = r1.data;
              let result2 = r2.data;
              if (result1.length == 0 && result2.length == 0) {
                doc.$message.success(this.$t('UI.已全部同步完成'))
              } else {
                doc.$message.success(doc.$t('UI.同步成功'))
                doc.InitData()
              }
            } else if (r1.status != 200) {
              doc.InitData()
              doc.$message.error(doc.resMessage(r1.message))
            } else if (r2.status != 200) {
              doc.InitData()
              doc.$message.error(doc.resMessage(r2.message))
            }
          })
          .catch(error => {
            doc.loadingERPSync = false
            doc.InitData()
          });
      })
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.UnitCode = "";
      this.searchData.UnitName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.UnitCode = "";
      this.searchData.UnitName = "";
      this.refreshSearch();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    InitData: function () {
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {

      } else {
        if (this.searchData.UnitCode && this.searchData.UnitCode != "") {
          filters.push({
            FieldName: "UnitCode",
            FieldValues: [this.searchData.UnitCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.UnitName && this.searchData.UnitName != "") {
          filters.push({
            FieldName: "UnitName",
            FieldValues: [this.searchData.UnitName],
            Operator: "Contains"
          });
        }
        if (this.UnitGroupId != "") {
          filters.push({
            FieldName: "UnitGroupId",
            FieldValues: [this.UnitGroupId],
            Operator: "Equals"
          });
        }

        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/MasterData/GetUnitList", JSON.stringify(sortFilter))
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
    handleDelete(index, row) {
      let doc = this
      doc.$confirmMsg(function () {
        if (row.UnitId) {
          var url = '/api/MasterData/DeleteUnitById';
          doc.$http.get(url, { 'id': row.UnitId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"))
              doc.InitData();
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          })
        }
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });

      // 获取单位详情
      // var url = '/api/MasterData/GetUnitById';
      // doc.DetailItems = []
      // this.$http.get(url, { 'id': row.UnitId }).then(res => {
      //   if (res.status == 200) {
      //     doc.DetailItems = res.data.Unit
      //   }
      // })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          doc.formData.UnitGroupId = this.UnitGroupId
          let url1 = doc.formData.UnitId ? '/api/MasterData/UpdateUnit' : '/api/MasterData/CreateUnit';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitData();
              this.$bus.$emit("updateUnit")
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
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitData();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: '',
          IsBasicUnit: false,
          ExchangeRate: 0,
          UnitGroupId: this.UnitGroupId
        };
        this.$refs.formData.resetFields();
      });
    },
    addDetail() {
      var d = {
        UnitCode: '',
        UnitName: '',
        IsBasicUnit: true,
        ExchangeRate: '',
        Memo: ''
      };
      this.DetailItems.push(d);
    },
    //导出
    exportExcel() {
      var doc = this;
      var url = "/api/MasterData/GetUnitList";
      var sortFilter = {

      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {

      } else {
        if (this.searchData.UnitCode && this.searchData.UnitCode != "") {
          filters.push({
            FieldName: "UnitCode",
            FieldValues: [this.searchData.UnitCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.UnitName && this.searchData.UnitName != "") {
          filters.push({
            FieldName: "UnitName",
            FieldValues: [this.searchData.UnitName],
            Operator: "Contains"
          });
        }
        if (this.UnitGroupId != "") {
          filters.push({
            FieldName: "UnitGroupId",
            FieldValues: [this.UnitGroupId],
            Operator: "Equals"
          });
        }
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          var aoa = [
            ['UnitGroupCode', 'UnitGroupName', 'UnitCode', 'UnitName', 'IsBasicUnit', 'ExchangeRate', 'Memo'],
            [this.$t('UI.单位组编码'), this.$t('UI.单位组名称'), this.$t('UI.单位编码'), this.$t('UI.单位名称'), this.$t('UI.基础单位'), this.$t('UI.转换率'), this.$t('UI.单位备注')]
          ];
          let obj = this.UnitGroupList.find(a => {
            return a.UnitGroupId == this.UnitGroupId
          })
          for (var i = 0; i < result.length; i++) {
            result[i].IsFixedExchangeRate = obj.IsFixedExchangeRate ? this.$t('UI.是') : this.$t('UI.否')
            result[i].IsBasicUnit = result[i].IsBasicUnit ? this.$t('UI.是') : this.$t('UI.否')
            let arr = [obj.UnitGroupCode, obj.UnitGroupName, result[i].UnitCode, result[i].UnitName, result[i].IsBasicUnit, result[i].ExchangeRate, result[i].Memo]
            aoa.push(arr)
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelName = this.$t('UI.单位') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelName);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    // 模板下载
    exportTemplate() {
      var link = document.createElement("a");
      link.href = this.$store.state.baseURL + "ImportTemplate/Unit.xlsx";
      link.style = "visibility:hidden";
      link.download =
        this.$t('UI.单位') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + ".xls";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    importExcel() {
      this.importVisible = true;
    },
    //导入
    submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        excelData[i].IsBasicUnit = excelData[i].IsBasicUnit == this.$t('UI.是') ? true : false;
        newExcelData.push(excelData[i]);
      }
      var url = "/api/MasterData/CreateUnitList";
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        if (res.status == 200) {
          doc.$message.success(this.$t('UI.导入成功'));
          doc.importVisible = false;
          doc.InitData();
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
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.description {
  padding: 10px 0;
}
:deep(.el-descriptions--small td) {
  width: 25%;
  border-bottom: none;
}
</style>
