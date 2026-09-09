<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.工具类型')"
        v-model:quickValue="searchData.QuickKeyword"
        :showColumnSetting="false"
        @apply="handleFilterApply"
        @reset="resetSearch"
        @quick-blur="handleQuickBlurSearch"
        @quick-apply="refreshSearch"
        @refresh="refreshSearch"
      >
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.ToolingTypeCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.ToolingTypeName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
      </SearchToolbar>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table
          :height="$store.state.maxTableHeight"
          :data="tableData"
          border
          header-cell-class-name="table-header"
          v-loading="loading"
        >
          <el-table-column prop="ToolingTypeCode" :label="$t('UI.编码')" min-width="140" show-overflow-tooltip />
          <el-table-column prop="ToolingTypeName" :label="$t('UI.名称')" min-width="160" show-overflow-tooltip />
          <el-table-column :label="$t('UI.存储区管理')" width="140" align="center" header-align="center">
            <template #default="{ row }">
              <el-switch
                v-model="row.HasStorage"
                :disabled="DisabledBtn(suffix + 'Edit') || !!row._saving"
                @change="(val) => onSwitchChange(row, 'HasStorage', val)"
              />
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.上下模管理')" width="140" align="center" header-align="center">
            <template #default="{ row }">
              <el-switch
                v-model="row.NeedSetup"
                :disabled="DisabledBtn(suffix + 'Edit') || !!row._saving"
                @change="(val) => onSwitchChange(row, 'NeedSetup', val)"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="searchData.PageIndex"
          :page-sizes="[20, 30, 40, 50]"
          :page-size="searchData.PageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="TotalCount"
        />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ToolingType',
  data() {
    return {
      suffix: 'TLM.Tool.',
      loading: false,
      tableData: [],
      TotalCount: 0,
      searchData: {
        QuickKeyword: '',
        ToolingTypeCode: '',
        ToolingTypeName: '',
        PageIndex: 1,
        PageSize: 20,
      },
    }
  },
  mounted() {
    this.getData()
  },
  methods: {
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = ''
      this.refreshSearch()
    },
    handleQuickBlurSearch() {
      this.searchData.ToolingTypeCode = ''
      this.searchData.ToolingTypeName = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.ToolingTypeCode = ''
      this.searchData.ToolingTypeName = ''
      this.refreshSearch()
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
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'ToolingTypeId', Operator: 'ASC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: [],
      }
      if (!this.searchData.QuickKeyword) {
        if (this.searchData.ToolingTypeCode) {
          sortFilter.filterConditions.push({
            FieldName: 'ToolingTypeCode',
            FieldValues: [this.searchData.ToolingTypeCode],
            Operator: 'Contains',
          })
        }
        if (this.searchData.ToolingTypeName) {
          sortFilter.filterConditions.push({
            FieldName: 'ToolingTypeName',
            FieldValues: [this.searchData.ToolingTypeName],
            Operator: 'Contains',
          })
        }
      }
      this.loading = true
      this.$http.post('/api/ToolingMgmt/GetToolingTypeList', JSON.stringify(sortFilter)).then((res) => {
        this.loading = false
        if (res.status === 200) {
          const result = res.data || {}
          this.TotalCount = result.TotalCount != null ? result.TotalCount : (result.Collection || []).length
          this.tableData = (result.Collection || []).map((row) => ({
            ...row,
            HasStorage: !!row.HasStorage,
            NeedSetup: !!row.NeedSetup,
            _saving: false,
          }))
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.loading = false })
    },
    onSwitchChange(row, field, val) {
      if (!row || !row.ToolingTypeId) return
      const prev = !val
      row._saving = true
      this.$http.get('/api/ToolingMgmt/GetToolingTypeById', { id: row.ToolingTypeId }).then((res) => {
        if (res.status !== 200 || !res.data) {
          row[field] = prev
          row._saving = false
          this.$message.error(this.resMessage(res) || this.$t('UI.保存失败'))
          return
        }
        const detail = res.data
        const payload = {
          ToolingTypeId: detail.ToolingTypeId,
          ToolingTypeCode: detail.ToolingTypeCode,
          ToolingTypeName: detail.ToolingTypeName,
          HasStorage: field === 'HasStorage' ? !!val : !!detail.HasStorage,
          NeedSetup: field === 'NeedSetup' ? !!val : !!detail.NeedSetup,
          Memo: detail.Memo || '',
          StorageZones: Array.isArray(detail.StorageZones) ? detail.StorageZones : [],
        }
        // 关闭存储区管理时清空绑定，避免后端校验；不在本页做存储区维护
        if (!payload.HasStorage) {
          payload.StorageZones = []
        }
        return this.$http.post('/api/ToolingMgmt/UpdateToolingType', JSON.stringify(payload)).then((saveRes) => {
          row._saving = false
          if (saveRes.status === 200) {
            this.$message.success(this.$t('UI.保存成功'))
          } else {
            row[field] = prev
            this.$message.error(this.resMessage(saveRes))
          }
        })
      }).catch(() => {
        row[field] = prev
        row._saving = false
      })
    },
  },
}
</script>
