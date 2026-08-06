<template>
  <div v-dialogDrag>
    <!-- class="container" -->
    <div>
      <SearchToolbar :title="$t('UI.系统公告')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.SubtitleType" :placeholder="$t('UI.类型')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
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
              <div v-if="col.cellType === 'html'" v-html="row[col.ColumnCode]"></div>
              <el-tag
                v-else-if="col.cellType === 'boolTag'"
                :type="isTruthy(row[col.ColumnCode]) ? 'success' : 'danger'"
                disable-transitions
              >{{ isTruthy(row[col.ColumnCode]) ? $t('UI.是') : $t('UI.否') }}</el-tag>
              <span v-else-if="col.cellType === 'colorValue'" class="color-cell">
                <i v-if="row[col.ColumnCode]" class="color-swatch" :style="{ background: row[col.ColumnCode] }"></i>
                {{ row[col.ColumnCode] || '' }}
              </span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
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
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-form-item :label="$t('UI.序号')" prop="SubtitleSN">
          <el-input-number v-model="formData.SubtitleSN" :placeholder="$t('UI.输入数字')" :min="0"></el-input-number>
        </el-form-item>
        <el-form-item :label="$t('UI.类型')" prop="SubtitleTypeId">
          <el-input class="input-with-select">
            <template #prepend>
              <el-select v-model="formData.SubtitleTypeId" :placeholder="$t('UI.请选择')" filterable clearable>
                <el-option v-for="item,index in SubtitleTypeList" :value="item.SubtitleTypeId" :label="item.SubtitleTypeName" :key="index"></el-option>
              </el-select>
            </template>
            <template #append>
              <el-button @click="showSubtitleType">{{ $t('UI.配置') }}</el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.内容')" prop="SubtitleContext">
          <el-input type="textarea" :autosize="{ minRows: 3 }" v-model="formData.SubtitleContext" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.是否启用')" prop="IsEnable">
          <el-switch v-model="formData.IsEnable"></el-switch>
        </el-form-item>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/subtitle'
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
  name: "Subtitle",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'SYS.Subtitle.',
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.系统公告'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: '',
        SubtitleType: '',
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        SubtitleSN: [
          { required: true, message: this.$t('UI.请输入序号'), trigger: "change" }
        ],
        SubtitleTypeId: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
        SubtitleContext: [
          { required: true, message: this.$t('UI.请输入内容'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  props: ["SubtitleTypeId", "SubtitleTypeList"],
  created() { },
  async mounted() {
    await this.loadColumns()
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
    isTruthy(val) {
      return val === true || val === 1 || val === '1'
    },
    showSubtitleType() {
      this.$emit("showSubtitleType")
    },
    formatName: function (row, column) {
      var SubtitleType = this.SubtitleTypeList.filter(function (a) {
        return a.SubtitleTypeId == row.SubtitleTypeId;
      });
      if (SubtitleType.length > 0) {
        return SubtitleType[0].SubtitleTypeName;
      }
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
      this.searchData.SubtitleType = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.SubtitleType = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SubtitleSN", Operator: "ASC" }, { FieldName: "IsEnable", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.SubtitleType && this.searchData.SubtitleType != "") {
          filters.push({
            FieldName: "SubtitleType",
            FieldValues: [this.searchData.SubtitleType],
            Operator: "Contains"
          });
        }

        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/Dashboard/GetSubtitleList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
              this.TotalCount = result.TotalCount;
              this.tableData = (result.Collection || []).map(row => ({
                ...row,
                SubtitleTypeName: row.SubtitleTypeName || this.formatName(row),
              }));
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
        var url = "/api/Dashboard/DeleteSubtitleById";
        doc.$http.get(url, { id: row.SubtitleId }).then(res => {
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
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.editVisible = true;
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.SubtitleId
            ? "/api/Dashboard/UpdateSubtitle"
            : "/api/Dashboard/CreateSubtitle";
          if (!doc.formData.SubtitleForeColor) {
            doc.formData.SubtitleForeColor = ""
          }
          if (!doc.formData.SubtitleBackColor) {
            doc.formData.SubtitleBackColor = ""
          }
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.SubtitleId) {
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
      this.canEdit = true;
      this.editVisible = true;
      this.activeName = "first";
      this.$forceUpdate();
      this.formData = {
        SubtitleTypeId: "",
        SubtitleCyclicFrequency: "",
        SubtitleForeColor: "",
        SubtitleBackColor: "",
        IsEnable: false,
      };
      if (this.SubtitleTypeList.length == 1) {
        this.formData.SubtitleTypeId = this.SubtitleTypeList[0].SubtitleTypeId
      }
      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
>>> .el-input-group__prepend {
  width: calc(100% - 67px);
}
.color-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.color-swatch {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 1px solid #dcdfe6;
  border-radius: 2px;
  vertical-align: middle;
}
</style>
