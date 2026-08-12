<template>
  <div v-dialogDrag>
    <div :class="FilterId?'':'container'">
      <SearchToolbar :title="$t('UI.区域')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.AreaCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.AreaName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: (FilterId?MaxHeight:$store.state.maxTableHeight) + 'px' }">
        <el-table :height="FilterId?MaxHeight:$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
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
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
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
            <el-form-item :label="$t('UI.工厂') + ':'" prop="SiteId">
              <el-select v-model="formData.SiteId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in SiteList" :key="index" :value="item.SiteId" :label="item.SiteName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="AreaCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.AreaCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="AreaName">
              <el-input v-model="formData.AreaName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.排序') + ':'" prop="SortNo">
              <el-input-number
                v-model="formData.SortNo"
                :min="0"
                :precision="0"
                :controls="true"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/area'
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
  name: "Area",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'BAS.LogicalResource.',
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "AreaCode",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        SiteId: [
          { required: true, message: this.$t('UI.请选择工厂'), trigger: "change" }
        ],
        AreaCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        AreaName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        SortNo: [
          { required: true, message: this.$t('UI.请输入排序'), trigger: "change" },
          { type: "number", message: this.$t('UI.请输入排序'), trigger: "change" },
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      SiteList: []
    };
  },
  props: ["FilterId", "MaxHeight"],
  created() { },
  async mounted() {
    await this.loadColumns();
    this.getSiteList()
    this.getData();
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
    getSiteList() {
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "SiteId",
        FieldValues: [this.$store.state.defaultSiteId],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = res.data;
            this.SiteList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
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
    handleQuickBlurSearch() {
      this.searchData.AreaCode = "";
      this.searchData.AreaName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.AreaCode = "";
      this.searchData.AreaName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.AreaName &&
          this.searchData.AreaName != ""
        ) {
          filters.push({
            FieldName: "AreaName",
            FieldValues: [this.searchData.AreaName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.AreaCode &&
          this.searchData.AreaCode != ""
        ) {
          filters.push({
            FieldName: "AreaCode",
            FieldValues: [this.searchData.AreaCode],
            Operator: "Contains"
          });
        }

        if (this.FilterId) {
          filters.push({
            FieldName: "SiteId",
            FieldValues: [this.FilterId],
            Operator: "Equals"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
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
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/FactoryModel/DeleteAreaById";
        doc.$http.get(url, { id: row.AreaId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
            doc.$emit("updateList", 'Area' + row.AreaId)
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
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.FilterId ? this.$t('UI.区域') : this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.AreaId
            ? "/api/FactoryModel/UpdateArea"
            : "/api/FactoryModel/CreateArea";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.getData();
              doc.$emit("updateList")
            } else {
              doc.edit_loading = false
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

      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.dialogName = this.FilterId ? this.$t('UI.区域') : this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          SiteId: this.FilterId,
          SortNo: 0,
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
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
</style>
