<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.故障档案')"
        :showQuick="false"
        :showColumnSetting="true"
        @apply="handleFilterApply"
        @reset="resetSearch"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #filters>
          <div class="t-search-out1" style="width:180px">
            <el-cascader
              v-model="searchData.EqClassId"
              :options="eqClassTree"
              :props="eqClassTreeProps"
              filterable
              clearable
              :placeholder="$t('UI.设备分类')"
              style="width:100%"
            />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.EqFailureCode" :placeholder="$t('UI.故障编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.EqFailureName" :placeholder="$t('UI.故障名称')" clearable />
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
              <span v-if="col.cellType === 'eqFailureSeverity'">{{ getSeverityText(row.EqFailureSeverity) }}</span>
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

    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="140px" :rules="ruleForm">
        <el-form-item :label="$t('UI.设备分类')" prop="EqClassId">
          <el-cascader
            v-model="formData.EqClassId"
            :options="eqClassTree"
            :props="eqClassTreeProps"
            filterable
            clearable
            :placeholder="$t('UI.请选择')"
            style="width:100%"
          />
        </el-form-item>
        <el-form-item :label="$t('UI.故障编码')" prop="EqFailureCode">
          <el-input v-model="formData.EqFailureCode" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.故障名称')" prop="EqFailureName">
          <el-input v-model="formData.EqFailureName" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.故障等级')" prop="EqFailureSeverity">
          <el-select v-model="formData.EqFailureSeverity" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
            <el-option v-for="item in severityList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.备注')">
          <el-input type="textarea" :autosize='{minRows: 3}' v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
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
import { getEqClassList } from '@/api/equipment/eqClass'
import { buildEqClassTree, EQ_CLASS_TREE_PROPS } from '@/utils/eqClassTree'
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/eqFailure'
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

const MM = '/api/MaintMgmt'

export default {
  name: "EquipmentFailure",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'EQP.EqFailure.',
      eqClassList: [],
      eqClassTree: [],
      eqClassTreeProps: EQ_CLASS_TREE_PROPS,
      severityList: [],
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: this.$t('UI.故障档案'),
      searchData: {
        EqClassId: null,
        EqFailureCode: '',
        EqFailureName: '',
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        EqClassId: [{ required: true, message: this.$t('UI.请选择设备分类'), trigger: "change" }],
        EqFailureCode: [{ required: true, message: this.$t('UI.请输入故障编码'), trigger: "change" }],
        EqFailureName: [{ required: true, message: this.$t('UI.请输入故障名称'), trigger: "change" }],
        EqFailureSeverity: [{ required: true, message: this.$t('UI.请选择故障等级'), trigger: "change" }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  async mounted() {
    await this.loadColumns()
    this.loadEqClassList();
    this.loadSeverityList();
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
    getSeverityText(val) {
      if (val === '' || val == null) return ''
      const item = this.severityList.find(x => String(x.EnumValue) === String(val))
      return item ? item.DisplayName : val
    },
    loadEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          const list = res.data.Collection || []
          this.eqClassList = list
          this.eqClassTree = buildEqClassTree(list)
        }
      });
    },
    loadSeverityList() {
      this.$http.post(`${MM}/GetDefectSeverityList`).then(res => {
        if (res.status == 200) {
          this.severityList = res.data || [];
        }
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.EqClassId = null
      this.searchData.EqFailureCode = ''
      this.searchData.EqFailureName = ''
      this.refreshSearch()
    },
    getData() {
      const sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: [],
      }
      if (this.searchData.EqClassId) {
        sortFilter.filterConditions.push({
          FieldName: 'EqClassId',
          FieldValues: [this.searchData.EqClassId],
          Operator: 'Equals',
        })
      }
      if (this.searchData.EqFailureCode) {
        sortFilter.filterConditions.push({
          FieldName: 'EqFailureCode',
          FieldValues: [this.searchData.EqFailureCode],
          Operator: 'Contains',
        })
      }
      if (this.searchData.EqFailureName) {
        sortFilter.filterConditions.push({
          FieldName: 'EqFailureName',
          FieldValues: [this.searchData.EqFailureName],
          Operator: 'Contains',
        })
      }
      this.loading = true;
      this.$http.post(`${MM}/GetEqFailureList`, JSON.stringify(sortFilter)).then(res => {
        this.loading = false;
        if (res.status == 200) {
          let result = res.data;
          this.TotalCount = result.TotalCount;
          this.tableData = result.Collection;
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => { this.loading = false; });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get(`${MM}/DeleteEqFailureById`, { id: row.EqFailureId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false;
      this.$nextTick(() => {
        this.formData = JSON.parse(JSON.stringify(row));
      });
    },
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (!valid) return;
        if (this.edit_loading) return;
        this.edit_loading = true;
        const dto = {
          EqFailureId: this.formData.EqFailureId || 0,
          EqClassId: this.formData.EqClassId || 0,
          EqFailureCode: this.formData.EqFailureCode || '',
          EqFailureName: this.formData.EqFailureName || '',
          EqFailureSeverity: this.formData.EqFailureSeverity || "",
          Memo: this.formData.Memo || '',
        };
        const req = dto.EqFailureId
          ? this.$http.post(`${MM}/UpdateEqFailure`, JSON.stringify(dto))
          : this.$http.post(`${MM}/CreateEqFailure`, JSON.stringify(dto));
        req.then(res => {
          this.edit_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t("UI.保存成功"));
            this.editVisible = false;
            if (!dto.EqFailureId) this.searchData.PageIndex = 1;
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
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
    },
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false;
      this.formData = { Memo: "", EqFailureSeverity: "" };
      this.$nextTick(() => {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
