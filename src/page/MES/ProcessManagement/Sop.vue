<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.标准作业规程')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem checkItem100">{{ $t('UI.设计') }}</el-checkbox>
              <!-- <el-checkbox label="200" class="checkItem checkItem200">{{ $t('UI.审核') }}</el-checkbox> -->
              <el-checkbox label="300" class="checkItem checkItem300">{{ $t('UI.发布') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem checkItem500">{{ $t('UI.废止') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.ProductId" v-model:keyword="searchData.ProductCode" :filters="InventoryFilters"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SopName" :placeholder="$t('UI.名称')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SopVersion" :placeholder="$t('UI.版本')" clearable />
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
              <div
                v-if="col.cellType === 'sopStatus'"
                :class="'tag-' + row.SopStatus"
                style="display:inline-block;"
              >{{ getSopStatusText(row.SopStatus) }}</div>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleShow($index, row)" >{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.SopId)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.SopId)" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button> -->
                  <el-button text class="main-operation-button" v-show="PublishVisiable(row)" @click="publish(row.SopId)" :disabled="DisabledBtn(suffix+'Release')">{{ $t('UI.发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnPublishVisiable(row)" @click="unpublish(row.SopId)" :disabled="DisabledBtn(suffix+'UnRelease')">{{ $t('UI.撤销发布') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsolete(row.SopId)" :disabled="DisabledBtn(suffix+'Obsolete')">{{ $t('UI.废止') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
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

    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品') + ':'" prop="ProductId">
              <inventory-select :disabled="!canEdit" v-model="formData.ProductId" :filters="InventoryFilters" :name="formData.ProductCode" :placeholder="$t('UI.请选择')" @change="onProductChange"></inventory-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.名称') + ':'" prop="SopName">
              <el-input v-model="formData.SopName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.版本') + ':'" prop="SopVersion">
              <el-input v-model="formData.SopVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" maxlength="500"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <div class="wi-section">
        <div class="section-title">
          {{ $t('UI.作业指导书') }} ({{ formData.WorkInstruction ? formData.WorkInstruction.length : 0 }})
          <el-button v-if="canEdit" type="primary" @click="addWorkInstruction">{{ $t('UI.添加') }}</el-button>
        </div>
        <draggable
          v-if="formData.WorkInstruction && formData.WorkInstruction.length > 0"
          v-model="formData.WorkInstruction"
          item-key="_rowKey"
          handle=".drag-handle"
          :disabled="!canEdit"
          animation="150"
          class="wi-list"
        >
          <template #item="{ element: item, index }">
            <div class="wi-item">
              <i class="scutumfont scutum-shrink-s" @click="deleteWorkInstruction(index)" v-if="canEdit"></i>
              <el-card class="section-card">
                <el-form :model="item" label-width="70px" class="wi-item-form">
                  <el-row :gutter="10">
                    <el-col :span="12">
                      <el-form-item :label="$t('UI.标题')">
                        <el-input v-model="item.WiTitle" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="50"></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('UI.类型')">
                        <el-select :placeholder="$t('UI.请选择')" v-model="item.WiType" clearable :disabled="!canEdit" style="width:100%">
                          <el-option v-for="wi in WiTypeList" :key="wi.EnumValue" :value="wi.EnumValue" :label="wi.DisplayName"></el-option>
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="item.WiType == 1000">
                      <el-form-item :label="$t('UI.内容')">
                        <el-input type="textarea" autosize v-model="item.WiContent" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="500"></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="item.WiType == 2000">
                      <el-form-item :label="$t('UI.文件')" class="wi-full-item">
                        <div class="file-row">
                          <el-input class="file-input" readonly v-model="item.FileName" @click="openWiFile(item)"></el-input>
                          <el-upload action="" class="file-upload" accept=".pdf" :show-file-list="false" :limit="1" :http-request="() => {}" :on-change="(file) => changeWiFile(file, item)" v-if="canEdit">
                            <el-button type="primary" :loading="loadingUpload">{{ $t('UI.浏览') }}</el-button>
                          </el-upload>
                        </div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="item.WiType == 3000">
                      <el-form-item :label="$t('UI.地址')" class="wi-full-item">
                        <el-input v-model="item.WiFileUrl" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="250" @blur="validateWiLink(item)"></el-input>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </el-card>
              <i class="s-iconfont s-icon-gengduo3 drag-handle" v-if="canEdit"></i>
            </div>
          </template>
        </draggable>
        <div class="nodata" v-else>{{ $t('UI.暂无数据') }}</div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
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
import draggable from 'vuedraggable'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/sop'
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
  name: 'Sop',
  components: { UiColumnSettingDialog, draggable },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'BAS.Sop.',
      InventoryFilters: [
        { FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }
      ],
      CheckListList: ['100', '200', '300'],
      canEdit: false,
      loading: false,
      edit_loading: false,
      loadingUpload: false,
      dialogName: '',
      searchData: {
        QuickKeyword: '',
        ProductId: '',
        ProductCode: '',
        SopName: '',
        SopVersion: '',
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: 'change' }
        ],
        SopName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: 'change' }
        ],
        SopVersion: [
          { required: true, message: this.$t('UI.请填写版本'), trigger: 'change' }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      WiTypeList: [],
      wiKeySeq: 1,
      SopStatusMap: {
        100: 'UI.设计',
        // 200: 'UI.审核',
        300: 'UI.发布',
        500: 'UI.废止',
      },
    }
  },
  async mounted() {
    await this.loadColumns()
    this.getWiTypeList()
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
    getSopStatusText(status) {
      var key = this.SopStatusMap[status] || this.SopStatusMap[String(status)]
      return key ? this.$t(key) : ''
    },
    onProductChange(val) {
      this.formData.ProductName = val ? val.InventoryName : ''
      this.formData.ProductCode = val ? val.InventoryCode : ''
      if (!this.canEdit) return
      if (!val || !val.InventoryId) {
        this.formData.SopName = ''
        this.formData.SopVersion = ''
        return
      }
      this.formData.SopName = (val.InventoryName || '') + '-' + this.$t('UI.作业指导书')
      this.fetchNextSopVersion(val.InventoryId).then((ver) => {
        this.formData.SopVersion = ver
      })
    },
    calcNextSopVersion(versions) {
      let max = null
        ; (versions || []).forEach((v) => {
          if (v == null || v === '') return
          const m = String(v).trim().match(/^(\d+)\.(\d+)$/)
          if (!m) return
          const n = parseFloat(m[1] + '.' + m[2])
          if (Number.isNaN(n)) return
          if (max === null || n > max) max = n
        })
      if (max === null) return '1.0'
      return (Math.round((max + 0.1) * 10) / 10).toFixed(1)
    },
    fetchNextSopVersion(productId) {
      return new Promise((resolve) => {
        if (!productId) {
          resolve('1.0')
          return
        }
        const sortFilter = {
          filterConditions: [
            { FieldName: 'ProductId', FieldValues: [productId], Operator: 'Equals' }
          ],
          pageCondition: { PageIndex: 1, PageSize: 500 }
        }
        this.$http.post('/api/ProcessMgmt/GetSopList', JSON.stringify(sortFilter)).then((res) => {
          if (res.status === 200) {
            const list = (res.data && res.data.Collection) ? res.data.Collection : []
            const versions = list
              .filter((a) => a.SopId !== this.formData.SopId)
              .map((a) => a.SopVersion)
            resolve(this.calcNextSopVersion(versions))
          } else {
            resolve('1.0')
          }
        }).catch(() => resolve('1.0'))
      })
    },
    ensureWiRowKey(item) {
      if (!item._rowKey) {
        item._rowKey = 'wi-' + (this.wiKeySeq++)
      }
      return item
    },
    EditVisiable(row) {
      return row.SopStatus == 100 || row.SopStatus == '100'
    },
    DeleteVisiable(row) {
      return row.SopStatus == 100 || row.SopStatus == '100'
    },
    CheckVisiable(row) {
      return row.SopStatus == 100 || row.SopStatus == '100'
    },
    UnCheckVisiable(row) {
      return row.SopStatus == 200 || row.SopStatus == '200'
    },
    PublishVisiable(row) {
      return row.SopStatus == 100 || row.SopStatus == '100' || row.SopStatus == 200 || row.SopStatus == '200'
    },
    UnPublishVisiable(row) {
      return row.SopStatus == 300 || row.SopStatus == '300'
    },
    ObsoleteVisiable(row) {
      return row.SopStatus == 300 || row.SopStatus == '300'
    },
    getWiTypeList() {
      this.$http.post('/api/ProcessMgmt/GetWiTypeList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          var list = res.data
          this.WiTypeList = list.filter(a => [1000, 2000, 3000].includes(a.EnumValue))
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.CheckListList = ['100', '200', '300']
      this.searchData.ProductId = ''
      this.searchData.ProductCode = ''
      this.searchData.SopName = ''
      this.searchData.SopVersion = ''
      this.refreshSearch()
    },
    handleQuickBlurSearch() {
      this.CheckListList = []
      this.searchData.ProductId = ''
      this.searchData.ProductCode = ''
      this.searchData.SopName = ''
      this.searchData.SopVersion = ''
      this.refreshSearch()
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: 'SopId', Operator: 'ASC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      }
      var filters = []
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '') {
      } else {
        if (this.searchData.SopName && this.searchData.SopName !== '') {
          filters.push({
            FieldName: 'SopName',
            FieldValues: [this.searchData.SopName],
            Operator: 'Contains'
          })
        }
        if (this.searchData.SopVersion && this.searchData.SopVersion !== '') {
          filters.push({
            FieldName: 'SopVersion',
            FieldValues: [this.searchData.SopVersion],
            Operator: 'Contains'
          })
        }
        if (this.searchData.ProductId && this.searchData.ProductId !== '') {
          filters.push({
            FieldName: 'ProductId',
            FieldValues: [this.searchData.ProductId],
            Operator: 'Equals'
          })
        } else if (this.searchData.ProductCode && this.searchData.ProductCode !== '') {
          filters.push({
            FieldName: 'ProductCode',
            FieldValues: [this.searchData.ProductCode],
            Operator: 'Contains'
          })
        }
        if (this.CheckListList.length > 0) {
          filters.push({ FieldName: 'SopStatus', FieldValues: this.CheckListList, Operator: 'Or' })
        }
        sortFilter.filterConditions = filters
        this.loading = true
        this.$http.post('/api/ProcessMgmt/GetSopList', JSON.stringify(sortFilter)).then(res => {
          this.loading = false
          if (res.status == 200) {
            var result = res.data
            this.TotalCount = result.TotalCount
            this.tableData = result.Collection
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch(() => {
          this.loading = false
        })
      }
    },
    check(val) {
      var doc = this
      doc.$confirmCheckMsg(function () {
        doc.$http.get('/api/ProcessMgmt/CheckSop', { id: val, userId: doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.审核成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    uncheck(val) {
      var doc = this
      doc.$confirmUnCheckMsg(function () {
        doc.$http.get('/api/ProcessMgmt/UnCheckSop', { id: val, userId: doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.撤销审核成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    publish(val) {
      var doc = this
      this.$confirm(this.$t('UI.确定要发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        doc.$http.get('/api/ProcessMgmt/ReleaseSop', { id: val, userId: doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.发布成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    unpublish(val) {
      var doc = this
      this.$confirm(this.$t('UI.确定要撤销发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        doc.$http.get('/api/ProcessMgmt/UnReleaseSop', { id: val, userId: doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.撤销发布成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    obsolete(val) {
      var doc = this
      this.$confirm(this.$t('UI.确定要废止吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        doc.$http.get('/api/ProcessMgmt/ObsoleteSop', { id: val, userId: doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.废止') + doc.$t('UI.成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    deleteRow(index, row) {
      var doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/ProcessMgmt/DeleteSopById', { id: row.SopId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    getById(sopId, callback) {
      this.$http.get('/api/ProcessMgmt/GetSopById', { id: sopId }).then(res => {
        if (res.status == 200) {
          var result = res.data
          if (!result.WorkInstruction) {
            result.WorkInstruction = []
          }
          result.WorkInstruction.sort((a, b) => (a.WiSn || 0) - (b.WiSn || 0))
          result.WorkInstruction.forEach(item => {
            this.ensureWiRowKey(item)
            if (item.WiFilePath && !item.FileName) {
              item.FileName = item.WiFilePath.split('/').pop()
            }
          })
          if (result.Memo === null || result.Memo === undefined) {
            result.Memo = ''
          }
          callback(result)
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    handleShow(index, row) {
      this.canEdit = false
      this.dialogName = this.$t('UI.查看')
      this.edit_loading = false
      this.editVisible = true
      this.getById(row.SopId, (result) => {
        this.formData = result
      })
    },
    handleEdit(index, row) {
      this.canEdit = true
      this.dialogName = this.$t('UI.编辑')
      this.edit_loading = false
      this.editVisible = true
      this.getById(row.SopId, (result) => {
        this.formData = result
      })
    },
    handleAdd() {
      this.canEdit = true
      this.editVisible = true
      this.edit_loading = false
      this.dialogName = this.$t('UI.新增')
      this.$nextTick(() => {
        this.formData = {
          Memo: '',
          WorkInstruction: [],
        }
        this.$refs.formData.resetFields()
        this.formData.Memo = ''
        this.formData.WorkInstruction = []
      })
    },
    addWorkInstruction() {
      if (!this.formData.WorkInstruction) {
        this.formData.WorkInstruction = []
      }
      const defaultType = this.WiTypeList.length ? this.WiTypeList[0].EnumValue : 2000
      this.formData.WorkInstruction.push(this.ensureWiRowKey({
        WiSn: this.formData.WorkInstruction.length + 1,
        WiCode: '',
        WiTitle: '',
        WiType: defaultType,
        WiContent: '',
        WiFilePath: '',
        WiFileUrl: '',
        Memo: '',
        FileName: '',
      }))
    },
    deleteWorkInstruction(index) {
      this.formData.WorkInstruction.splice(index, 1)
    },
    openWiFile(item) {
      if (!item.WiFilePath) {
        return
      }
      window.open(this.$getPathByServerPath(item.WiFilePath))
    },
    isPdfOrMp4Path(value) {
      const path = String(value || '').trim().split('?')[0].split('#')[0]
      return /\.(pdf|mp4)$/i.test(path)
    },
    validateWiLink(item) {
      if (!item || !item.WiFileUrl) return true
      if (this.isPdfOrMp4Path(item.WiFileUrl)) return true
      this.$message.warning(this.$t('UI.请填写pdf或mp4链接'))
      return false
    },
    changeWiFile(file, item) {
      if (!file || !file.raw) {
        return
      }
      if (!/\.pdf$/i.test(file.raw.name)) {
        this.$message.warning(this.$t('UI.请上传PDF文件'))
        return
      }
      item.FileName = file.raw.name
      this.loadingUpload = true
      this.$uploadAttachment({ raw: file.raw, name: file.raw.name }, 'dom').then(res => {
        this.loadingUpload = false
        this.$message.success(this.$t('UI.上传成功'))
        item.WiFilePath = res
      }).catch(() => {
        this.loadingUpload = false
        item.FileName = ''
        item.WiFilePath = ''
        this.$message.error(this.$t('UI.上传失败，请重新上传'))
      })
    },
    normalizeWorkInstruction(list) {
      list.forEach(item => {
        if (item.WiType == 1000) {
          item.WiFilePath = ''
          item.WiFileUrl = ''
        }
        if (item.WiType == 2000) {
          item.WiContent = ''
          item.WiFileUrl = ''
        }
        if (item.WiType == 3000) {
          item.WiContent = ''
          item.WiFilePath = ''
        }
      })
    },
    validateWorkInstruction() {
      var list = this.formData.WorkInstruction || []
      for (let i = 0; i < list.length; i++) {
        var item = list[i]
        var prefix = this.$t('UI.作业指导书') + (i + 1)
        if (!item.WiType) {
          this.$message.warning(prefix + '，' + this.$t('UI.请选择类型'))
          return false
        }
        // if (!item.WiSn && item.WiSn !== 0) {
        //   this.$message.warning(prefix + '，' + this.$t('UI.显示顺序') + this.$t('UI.不能为空'))
        //   return false
        // }
        // if (!item.WiCode) {
        //   this.$message.warning(prefix + '，' + this.$t('UI.编号') + this.$t('UI.不能为空'))
        //   return false
        // }
        if (!item.WiTitle) {
          this.$message.warning(prefix + '，' + this.$t('UI.标题') + this.$t('UI.不能为空'))
          return false
        }
        if (item.WiType == 1000 && !item.WiContent) {
          this.$message.warning(prefix + '，' + this.$t('UI.内容') + this.$t('UI.不能为空'))
          return false
        }
        if (item.WiType == 2000 && !item.WiFilePath) {
          this.$message.warning(prefix + '，' + this.$t('UI.文件') + this.$t('UI.不能为空'))
          return false
        }
        if (item.WiType == 3000 && !item.WiFileUrl) {
          this.$message.warning(prefix + '，' + this.$t('UI.地址') + this.$t('UI.不能为空'))
          return false
        }
        if (item.WiType == 3000 && item.WiFileUrl && !this.isPdfOrMp4Path(item.WiFileUrl)) {
          this.$message.warning(prefix + '，' + this.$t('UI.请填写pdf或mp4链接'))
          return false
        }
      }
      return true
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) {
          return
        }
        if (!this.validateWorkInstruction()) {
          return
        }
        var doc = this
        if (doc.edit_loading) {
          return
        }
        if (!doc.formData.WorkInstruction) {
          doc.formData.WorkInstruction = []
        }
        doc.formData.WorkInstruction.forEach((item, i) => {
          item.WiSn = i + 1
        })
        doc.normalizeWorkInstruction(doc.formData.WorkInstruction)
        if (doc.formData.Memo === null || doc.formData.Memo === undefined) {
          doc.formData.Memo = ''
        }
        var url = doc.formData.SopId ? '/api/ProcessMgmt/UpdateSop' : '/api/ProcessMgmt/CreateSop'
        doc.edit_loading = true
        doc.formData.DesignedBy = doc.$store.state.UserId
        doc.formData.DesignedAt = doc.$moment().format("YYYY-MM-DD HH:mm:ss")
        doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
          doc.edit_loading = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.保存成功'))
            doc.editVisible = false
            if (!doc.formData.SopId) {
              doc.searchData.PageIndex = 1
            }
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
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
  },
}
</script>

<style scoped>
.wi-section {
  margin-top: 10px;
}
.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  line-height: 40px;
  font-size: 14px;
  color: #333333;
  margin-bottom: 8px;
}
.wi-list {
  max-height: 450px;
  overflow-y: auto;
}
.wi-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
}
.wi-item .wi-del {
  flex-shrink: 0;
  cursor: pointer;
  font-size: 20px;
  margin-top: 12px;
}
.wi-item .drag-handle {
  flex-shrink: 0;
  cursor: move;
  color: #909399;
  font-size: 16px;
  margin-top: 14px;
}
.wi-item .section-card {
  flex: 1;
  min-width: 0;
}
.wi-item-form {
  width: 100%;
}
.wi-full-item {
  width: 100%;
}
.wi-full-item :deep(.el-form-item__content) {
  display: flex;
  flex: 1;
  min-width: 0;
  max-width: none;
}
.file-row {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 8px;
}
.file-input {
  flex: 1;
  min-width: 0;
}
.file-upload {
  flex-shrink: 0;
}
.nodata {
  width: 100%;
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  text-align: center;
  color: #909399;
}
:deep(.section-card .el-card__body) {
  padding: 12px 16px 4px;
}
.section-card :deep(.el-form-item) {
  margin-bottom: 12px;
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
.checkItem500 :deep(.el-checkbox__label) {
  background-color: var(--color-status-gray);
}
.tag-100,
.tag-200,
.tag-300,
.tag-500 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 24px;
  color: rgba(255, 255, 255, 1) !important;
}
.tag-100 {
  background: #32ce7b;
}
.tag-200 {
  background: #445ff7;
}
.tag-300 {
  background: var(--color-status-purple);
}
.tag-500 {
  background: var(--color-status-gray);
}
</style>
