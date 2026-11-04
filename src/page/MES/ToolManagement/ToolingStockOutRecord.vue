<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.工具出库')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageZoneId" :placeholder="$t('UI.存储区')" clearable filterable @change="changeSStorageZone">
              <el-option v-for="item in StorageZoneList" :key="item.StorageZoneId" :label="item.StorageZoneName" :value="item.StorageZoneId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageUnitId" :placeholder="$t('UI.存储单元')" clearable filterable @change="changeSStorageUnit">
              <el-option v-for="item in SStorageUnitList" :key="item.StorageUnitId" :label="item.StorageUnitName" :value="item.StorageUnitId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.StorageCellId" :placeholder="$t('UI.存储单元格')" clearable filterable>
              <el-option v-for="item in SStorageCellList" :key="item.StorageCellId" :label="item.StorageCellName" :value="item.StorageCellId" />
            </el-select>
          </div>
          <div class="t-search-out1">
            <tooling-select v-model="searchData.ToolingId" :filters="filters" :has-storage-only="true"></tooling-select>
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')" @change="changeDate">
            </el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <el-tabs v-if="AreaList.length > 0" v-model="activeAreaId" class="area-tabs" @tab-change="onAreaTabChange">
        <el-tab-pane v-for="area in AreaList" :key="area.AreaId" :label="area.AreaName" :name="String(area.AreaId)" />
      </el-tabs>
      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table :height="tableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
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
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" draggable :append-to-body="true" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储区') + ':'" prop="StorageZoneId">
              <el-select v-model="formData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeStorageZone">
                <el-option v-for="(item, index) in allStorageZoneList" :key="index" :value="item.StorageZoneId" :label="item.StorageZoneName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储单元') + ':'" prop="StorageUnitId">
              <el-select v-model="formData.StorageUnitId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeStorageUnit">
                <el-option v-for="(item, index) in StorageUnitList" :key="index" :value="item.StorageUnitId" :label="item.StorageUnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.存储单元格') + ':'" prop="StorageCellId">
              <el-select v-model="formData.StorageCellId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in StorageCellList" :key="index" :value="item.StorageCellId" :label="item.StorageCellName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.工具') + ':'" prop="ToolingId">
              <tooling-select v-model="formData.ToolingId" :name="formData.ToolingName" :placeholder="$t('UI.请选择')" :has-storage-only="true"></tooling-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="24">
            <el-form-item :label="$t('UI.数量') + ':'" prop="Qty">
              <el-input-number :min="0" :controls="false" v-model="formData.Qty" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col> -->
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/toolingStockOutRecord'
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
  name: 'ToolingStockRecord',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'TLM.ToolingStockOutRecord.',
      activeName: "first",
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      searchData: {
        QuickKeyword: "",
        StorageZoneId: "",
        StorageUnitId: "",
        StorageCellId: "",
        ToolingId: "",
        DataRangeList: null,
        PageIndex: 1,
        PageSize: 20,
      },
      DetailItems: [],
      tableData: [],
      ruleForm: {
        ToolingStockBizType: [
          { required: true, message: this.$t('UI.请选择业务类型'), trigger: "change" }
        ],
        StorageZoneId: [
          { required: true, message: this.$t('UI.请选择存储区'), trigger: "change" }
        ],
        StorageUnitId: [
          { required: true, message: this.$t('UI.请选择存储单元'), trigger: "change" }
        ],
        StorageCellId: [
          { required: true, message: this.$t('UI.请选择存储单元格'), trigger: "change" }
        ],
        ToolingId: [
          { required: true, message: this.$t('UI.请选择工具'), trigger: "change" }
        ],
        BatchNo: [
          { required: true, message: this.$t('UI.请填写批次号'), trigger: "change" }
        ],
        Qty: [
          { required: true, message: this.$t('UI.请填写数量'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dialogMOVisible: false,
      moLoading: false,
      ToolingReqSelection: [],
      ToolingReqList: [],
      ToolingList: [],
      AreaList: [],
      activeAreaId: '',
      allStorageZoneList: [],
      StorageZoneList: [],
      StorageUnitList: [],
      StorageCellList: [],
      SStorageUnitList: [],
      SStorageCellList: [],
      filters: [],//{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }
      visibleTooling: false,
    }
  },
  created() { },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0
      return this.$store.state.maxTableHeight - offset
    },
  },
  watch: {
  },
  async mounted() {
    await this.loadColumns()
    this.getToolingList()
    await this.initAreaAndZones()
    this.getData()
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
    sortByCode(list, codeField) {
      return (list || []).slice().sort((a, b) =>
        String((a && a[codeField]) || '').localeCompare(String((b && b[codeField]) || ''), 'zh-CN', { numeric: true })
      )
    },
    withSortedCells(unitList) {
      return (unitList || []).map(unit => ({
        ...unit,
        StorageCell: this.sortByCode(unit.StorageCell, 'StorageCellName'),
      }))
    },
    changeSStorageZone() {
      this.searchData.StorageUnitId = ""
      this.searchData.StorageCellId = ""
      this.SStorageUnitList = []
      this.SStorageCellList = []
      if (this.searchData.StorageZoneId) {
        this.getStorageUnitList(this.searchData.StorageZoneId).then(res => {
          this.SStorageUnitList = res
        })
      }
    },
    changeSStorageUnit() {
      this.searchData.StorageCellId = ""
      this.SStorageCellList = []
      let arr = this.SStorageUnitList.filter(a => { return a.StorageUnitId == this.searchData.StorageUnitId })
      if (arr.length > 0) {
        this.SStorageCellList = this.sortByCode(arr[0].StorageCell, 'StorageCellName')
      }
    },
    changeStorageUnit() {
      this.StorageCellList = []
      this.formData.StorageCellId = ""
      let arr = this.StorageUnitList.filter(a => { return a.StorageUnitId == this.formData.StorageUnitId })
      if (arr.length > 0) {
        this.StorageCellList = this.sortByCode(arr[0].StorageCell, 'StorageCellName')
        if (this.StorageCellList.length == 1) {
          this.formData.StorageCellId = this.StorageCellList[0].StorageCellId
        }
      }
    },
    changeStorageZone() {
      this.StorageUnitList = []
      this.StorageCellList = []
      this.formData.StorageUnitId = ""
      this.formData.StorageCellId = ""
      if (this.formData.StorageZoneId) {
        this.getStorageUnitList(this.formData.StorageZoneId).then(res => {
          this.StorageUnitList = res
          if (this.StorageUnitList.length == 1) {
            this.formData.StorageUnitId = this.StorageUnitList[0].StorageUnitId
            let arr = this.StorageUnitList.filter(a => { return a.StorageUnitId == this.formData.StorageUnitId })
            if (arr.length > 0) {
              this.StorageCellList = this.sortByCode(arr[0].StorageCell, 'StorageCellName')
              if (this.StorageCellList.length == 1) {
                this.formData.StorageCellId = this.StorageCellList[0].StorageCellId
              }
            }
          }
        })
      }
    },
    getStorageUnitList(StorageZoneId) {
      var doc = this;
      var url = "/api/FactoryModel/GetStorageUnitList";
      var sortFilter = {
        sortConditions: [{ FieldName: "StorageUnitName", Operator: "ASC" }],
        filterConditions: [
          { FieldName: "StorageZoneId", FieldValues: [StorageZoneId], Operator: "Equals" },
        ],
      };
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            var result = this.withSortedCells(this.sortByCode(res.data.Collection, 'StorageUnitName'));
            resolve(result)
          } else {
            doc.$message.error(doc.resMessage(res));
            reject()
          }
        });
      })
    },
    initAreaAndZones() {
      return Promise.all([
        this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
          sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
          filterConditions: [
            { FieldName: 'SiteId', FieldValues: [this.$store.state.defaultSiteId], Operator: 'Equals' },
          ],
        })),
        this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({
          sortConditions: [{ FieldName: 'StorageZoneCode', Operator: 'ASC' }],
          filterConditions: [
            { FieldName: 'StorageType', FieldValues: [2], Operator: 'Equals' },
          ],
        })),
      ]).then(([areaRes, zoneRes]) => {
        if (areaRes.status !== 200) {
          this.$message.error(this.resMessage(areaRes))
          return
        }
        if (zoneRes.status !== 200) {
          this.$message.error(this.resMessage(zoneRes))
          return
        }
        const shelfZones = this.sortByCode(
          ((zoneRes.data && zoneRes.data.Collection) || []).filter(
            z => z.HasStorageUnit && Number(z.StorageType) === 2
          ),
          'StorageZoneCode'
        )
        this.allStorageZoneList = shelfZones
        const areaIdsWithShelf = new Set(shelfZones.map(z => z.AreaId))
        this.AreaList = ((areaRes.data && areaRes.data.Collection) || []).filter(
          a => areaIdsWithShelf.has(a.AreaId)
        )
        if (this.AreaList.length) {
          this.activeAreaId = String(this.AreaList[0].AreaId)
        } else {
          this.activeAreaId = ''
        }
        this.applyAreaZones()
      }).catch(() => {})
    },
    applyAreaZones() {
      const areaId = this.activeAreaId ? Number(this.activeAreaId) : 0
      this.StorageZoneList = this.allStorageZoneList.filter(z => z.AreaId == areaId)
      this.searchData.StorageZoneId = ''
      this.searchData.StorageUnitId = ''
      this.searchData.StorageCellId = ''
      this.SStorageUnitList = []
      this.SStorageCellList = []
    },
    onAreaTabChange() {
      this.applyAreaZones()
      this.searchData.PageIndex = 1
      this.getData()
    },
    getToolingList() {
      var doc = this;
      var url = "/api/ToolingMgmt/GetToolingList";
      var sortFilter = {
        sortConditions: [{ FieldName: "ToolingCode", Operator: "ASC" }],
        filterConditions: [],
      };
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = res.data.Collection;
          doc.ToolingList = this.sortByCode(result, 'ToolingCode')
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //修改列表的查询时间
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
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.ToolingId = "";
      this.searchData.DataRangeList = null;
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.StorageZoneId = "";
      this.searchData.StorageUnitId = "";
      this.searchData.StorageCellId = "";
      this.searchData.ToolingId = "";
      this.searchData.DataRangeList = null;
      this.SStorageUnitList = [];
      this.SStorageCellList = [];
      this.refreshSearch();
    },
    getData() {
      if (!this.activeAreaId) {
        this.tableData = []
        this.TotalCount = 0
        return
      }
      const sortFilter = {
        sortConditions: [
          { FieldName: "StorageUnitName", Operator: "ASC" },
          { FieldName: "StorageCellName", Operator: "ASC" },
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      }
      const filters = [
        {
          FieldName: "AreaId",
          FieldValues: [Number(this.activeAreaId)],
          Operator: "Equals"
        },
        {
          FieldName: "ToolingStockBizType",
          FieldValues: [2],
          Operator: "Equals"
        },
      ]
      if (!(this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "")) {
        if (this.searchData.StorageZoneId) {
          filters.push({
            FieldName: "StorageZoneId",
            FieldValues: [this.searchData.StorageZoneId],
            Operator: "Equals"
          })
        }
        if (this.searchData.StorageUnitId) {
          filters.push({
            FieldName: "StorageUnitId",
            FieldValues: [this.searchData.StorageUnitId],
            Operator: "Equals"
          })
        }
        if (this.searchData.StorageCellId) {
          filters.push({
            FieldName: "StorageCellId",
            FieldValues: [this.searchData.StorageCellId],
            Operator: "Equals"
          })
        }
        if (this.searchData.ToolingId) {
          filters.push({
            FieldName: "ToolingId",
            FieldValues: [this.searchData.ToolingId],
            Operator: "Equals"
          })
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'OperatedAt', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
          filters.push({ FieldName: 'OperatedAt', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
        }
      }
      sortFilter.filterConditions = filters
      this.loading = true
      this.$http
        .post("/api/ToolingMgmt/GetToolingStockRecordList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = res.data
            this.TotalCount = result.TotalCount
            this.tableData = result.Collection
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.loading = false
        })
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

    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/ToolingMgmt/DeleteToolingStockRecordById";
        doc.$http.get(url, { id: row.ToolingStockRecordId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //添加
    handleAdd() {
      if (!this.activeAreaId) {
        this.$message.warning(this.$t('UI.请选择区域'));
        return
      }
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first"
      this.dialogName = this.$t('UI.新增');
      this.StorageUnitList = []
      this.StorageCellList = []
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
          ToolingStockBizType: 2,
          Memo: "",
        };
        if (this.allStorageZoneList.length == 1) {
          this.formData.StorageZoneId = this.allStorageZoneList[0].StorageZoneId
          if (this.formData.StorageZoneId) {
            this.getStorageUnitList(this.formData.StorageZoneId).then(res => {
              this.StorageUnitList = res
              if (this.StorageUnitList.length == 1) {
                this.formData.StorageUnitId = this.StorageUnitList[0].StorageUnitId
                let arr = this.StorageUnitList.filter(a => { return a.StorageUnitId == this.formData.StorageUnitId })
                if (arr.length > 0) {
                  this.StorageCellList = this.sortByCode(arr[0].StorageCell, 'StorageCellName')
                  if (this.StorageCellList.length == 1) {
                    this.formData.StorageCellId = this.StorageCellList[0].StorageCellId
                  }
                }
              }
            })
          }
        }
        this.$refs.form.resetFields();
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeName = "first"
      this.edit_loading = false
      this.editVisible = true;
      this.dialogName = this.$t('UI.编辑');
      var doc = this;
      var url = "/api/ToolingMgmt/GetToolingStockRecordById";
      doc.$http.get(url, { id: row.ToolingStockRecordId }).then(res => {
        if (res.status == 200) {
          let result = res.data
          doc.formData = result;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    // 保存编辑
    saveEdit(type) {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          doc.formData.OperatedBy = doc.$store.state.UserId
          doc.formData.OperatedAt = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          let url = !doc.formData.ToolingStockRecordId ? "/api/ToolingMgmt/OutboundTooling" : "/api/ToolingMgmt/OutboundTooling"
          doc.$http.post(url, JSON.stringify(this.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              this.getData();
              doc.editVisible = false;
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
  },
}
</script>

<style scoped>
</style>
