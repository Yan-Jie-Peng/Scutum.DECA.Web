<template>
  <div v-dialogDrag>
    <div class="container params-change-page">
      <SearchToolbar
        :title="$t('UI.参数变更记录')"
        :showQuick="false"
        :showQuery="false"
        @refresh="refreshSearch"
      >
        <template #actions>
          <el-date-picker
            style="width: 260px"
            v-model="searchData.DataRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :range-separator="$t('UI.至')"
            :start-placeholder="$t('UI.开始日期')"
            :end-placeholder="$t('UI.结束日期')"
            :clearable="false"
          />
          <el-select
            v-model="searchData.EqId"
            :placeholder="$t('UI.设备')"
            clearable
            filterable
            style="width: 160px"
            @change="onEqChange"
          >
            <el-option
              v-for="item in areaEquipmentList"
              :key="getEqId(item)"
              :value="getEqId(item)"
              :label="getEqName(item)"
            />
          </el-select>
          <el-select
            v-model="searchData.ParamId"
            :placeholder="$t('UI.参数')"
            clearable
            filterable
            style="width: 180px"
            :disabled="!hasSelectedEq"
          >
            <el-option
              v-for="item in ParamList"
              :key="getParamId(item)"
              :value="getParamId(item)"
              :label="getParamName(item)"
            />
          </el-select>
          <el-button class="search-toolbar-query-btn" type="primary" plain @click="refreshSearch">
            {{ $t('UI.查询') }}
          </el-button>
        </template>
      </SearchToolbar>

      <el-tabs
        v-if="AreaList.length > 0"
        v-model="activeAreaId"
        @tab-change="onAreaTabChange"
      >
        <el-tab-pane
          v-for="area in AreaList"
          :key="getAreaId(area)"
          :label="area.AreaName"
          :name="String(getAreaId(area))"
        />
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table
          :height="tableHeight"
          :data="tableData"
          border
          header-cell-class-name="table-header"
          v-loading="loading"
        >
          <el-table-column
            prop="EqName"
            :label="$t('UI.设备名称')"
            min-width="120"
            align="center"
            header-align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="ParamName"
            :label="$t('UI.参数名称')"
            min-width="180"
            align="center"
            header-align="center"
            show-overflow-tooltip
          />
          <el-table-column
            prop="TagValue"
            :label="$t('UI.参数值')"
            min-width="100"
            align="center"
            header-align="center"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              {{ formatTagValue(row) }}
            </template>
          </el-table-column>
          <el-table-column
            prop="LastUpdateTime"
            :label="$t('UI.变更时间')"
            min-width="160"
            align="center"
            header-align="center"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              {{ formatDateTime(row.LastUpdateTime || row.lastUpdateTime) }}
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
import {
  getRunningStatusLabel,
  getRunningStatusMeta,
} from '@/utils/equipmentRunningStatus'

export default {
  name: 'EquipmentParamsChange',
  data() {
    return {
      loading: false,
      AreaList: [],
      activeAreaId: '',
      EquipmentList: [],
      ParamList: [],
      tableData: [],
      TotalCount: 0,
      searchData: {
        DataRange: [
          this.$moment().format('YYYY-MM-DD'),
          this.$moment().format('YYYY-MM-DD'),
        ],
        EqId: '',
        ParamId: '',
        PageIndex: 1,
        PageSize: 20,
      },
    }
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0
      return this.$store.state.maxTableHeight - offset
    },
    hasSelectedEq() {
      return this.isPresent(this.searchData.EqId)
    },
    areaEquipmentList() {
      const areaId = this.activeAreaId
      if (!areaId) return this.EquipmentList || []
      return (this.EquipmentList || []).filter((eq) => {
        const id = eq.AreaId != null ? eq.AreaId : eq.areaId
        return String(id) === String(areaId)
      })
    },
  },
  mounted() {
    this.getEquipmentList()
    this.getAreaList()
  },
  methods: {
    isPresent(val) {
      return val !== null && val !== undefined && val !== ''
    },
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId
    },
    getEqId(item) {
      if (!item) return ''
      return item.EqId != null ? item.EqId : item.eqId
    },
    getEqName(item) {
      if (!item) return ''
      return item.EqName || item.eqName || ''
    },
    getParamId(item) {
      if (!item) return ''
      return item.ParamId != null ? item.ParamId : item.paramId
    },
    getParamName(item) {
      if (!item) return ''
      return item.ParamName || item.paramName || ''
    },
    getDigitalEntityId(item) {
      if (!item) return ''
      return item.DigitalEntityId != null ? item.DigitalEntityId : item.digitalEntityId
    },
    getDigitalEntityTypeId(item) {
      if (!item) return ''
      return item.DigitalEntityTypeId != null ? item.DigitalEntityTypeId : item.digitalEntityTypeId
    },
    formatDateTime(val) {
      if (!val) return ''
      return this.$moment(val).format('YYYY-MM-DD HH:mm:ss')
    },
    isRunningStatusParam(row) {
      if (!row) return false
      const name = row.ParamName || row.paramName || ''
      const code = row.ParamCode || row.paramCode || ''
      if (name === '运行状态' || String(name).includes('运行状态')) return true
      return /^(EqStatus|RunningStatus|WorkCenterStatus|RunStatus)$/i.test(code)
    },
    formatTagValue(row) {
      const value = row && (row.TagValue != null ? row.TagValue : row.tagValue)
      if (value === null || value === undefined || value === '') return ''
      if (this.isRunningStatusParam(row) && getRunningStatusMeta(value)) {
        return getRunningStatusLabel(value, this.$t.bind(this))
      }
      return value
    },
    getAreaList() {
      this.$http
        .post(
          '/api/FactoryModel/GetAreaList',
          JSON.stringify({
            filterConditions: [
              { FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' },
            ],
            sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
          })
        )
        .then((res) => {
          if (res.status == 200) {
            this.AreaList = res.data.Collection || res.data || []
            if (this.AreaList.length > 0) {
              this.activeAreaId = String(this.getAreaId(this.AreaList[0]))
              this.getData()
            }
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
    },
    getEquipmentList() {
      return this.$http
        .post('/api/FactoryModel/GetEqList', JSON.stringify({}))
        .then((res) => {
          if (res.status == 200) {
            this.EquipmentList = (res.data && (res.data.Collection || res.data.collection)) || []
          } else {
            this.EquipmentList = []
            this.$message.error(this.resMessage(res))
          }
          return this.EquipmentList
        })
        .catch(() => {
          this.EquipmentList = []
          return this.EquipmentList
        })
    },
    findEq(eqId) {
      return (this.EquipmentList || []).find((a) => String(this.getEqId(a)) === String(eqId)) || null
    },
    onAreaTabChange() {
      this.searchData.EqId = ''
      this.searchData.ParamId = ''
      this.ParamList = []
      this.searchData.PageIndex = 1
      this.$nextTick(() => this.getData())
    },
    onEqChange(eqId) {
      if (eqId === null || eqId === undefined || eqId === '') {
        this.searchData.EqId = ''
      } else {
        this.searchData.EqId = eqId
      }
      this.searchData.ParamId = ''
      this.ParamList = []
      if (!this.isPresent(this.searchData.EqId)) return
      this.loadParamList(this.searchData.EqId).then((list) => {
        this.ParamList = list || []
      })
    },
    loadParamList(eqId) {
      const eq = this.findEq(eqId)
      const digitalEntityId = this.getDigitalEntityId(eq)
      const digitalEntityTypeId = this.getDigitalEntityTypeId(eq)
      if (!digitalEntityId || !digitalEntityTypeId) return Promise.resolve([])
      // 先取该实体类型下的参数类型，再只加载设定参数
      return this.$http
        .post(
          `/api/DigitalEntity/GetDigitalEntityParamTmplStructureByType?digitalEntityTypeId=${digitalEntityTypeId}`,
          JSON.stringify({})
        )
        .then((res) => {
          if (res.status != 200) return []
          const types = res.data || []
          const setting = types.find(
            (t) => (t.DigitalEntityParamTypeCode || t.digitalEntityParamTypeCode) === 'Setting'
          )
          if (!setting) return []
          const typeId =
            setting.DigitalEntityParamTypeId != null
              ? setting.DigitalEntityParamTypeId
              : setting.digitalEntityParamTypeId
          if (!typeId) return []
          return this.$http
            .post(
              `/api/DigitalEntity/GetDigitalEntityParamItemByParamType?DigitalEntityId=${digitalEntityId}&digitalParamEntityTypeId=${typeId}`,
              JSON.stringify({})
            )
            .then((r) => (r.status == 200 ? r.data || [] : []))
        })
        .catch(() => [])
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    buildFilters() {
      const filters = []
      const range = this.searchData.DataRange || []
      if (range[0] && range[1]) {
        filters.push({
          FieldName: 'BeginDateTime',
          FieldValues: [`${range[0]} 00:00:00`],
          Operator: 'Equals',
        })
        filters.push({
          FieldName: 'EndDateTime',
          FieldValues: [`${range[1]} 23:59:59`],
          Operator: 'Equals',
        })
      }
      if (this.activeAreaId) {
        filters.push({
          FieldName: 'AreaId',
          FieldValues: [parseInt(this.activeAreaId, 10)],
          Operator: 'Equals',
        })
      }
      if (this.isPresent(this.searchData.EqId)) {
        filters.push({
          FieldName: 'EqId',
          FieldValues: [this.searchData.EqId],
          Operator: 'Equals',
        })
      }
      if (this.isPresent(this.searchData.ParamId)) {
        filters.push({
          FieldName: 'ParamId',
          FieldValues: [this.searchData.ParamId],
          Operator: 'Equals',
        })
      }
      return filters
    },
    getData() {
      const range = this.searchData.DataRange || []
      if (!range[0] || !range[1]) {
        this.$message.warning(this.$t('UI.请选择') + this.$t('UI.日期'))
        return
      }
      if (!this.activeAreaId) {
        this.tableData = []
        this.TotalCount = 0
        return
      }

      this.loading = true
      this.$http
        .post(
          '/api/FactoryModel/GetEqParamChangeRecordList',
          JSON.stringify({
            filterConditions: this.buildFilters(),
            pageCondition: {
              PageIndex: this.searchData.PageIndex,
              PageSize: this.searchData.PageSize,
            },
            sortConditions: [
              { FieldName: 'EqCode', Operator: 'ASC' },
              { FieldName: 'LastUpdateTime', Operator: 'DESC' },
            ],
          })
        )
        .then((res) => {
          if (res.status == 200) {
            const result = res.data || {}
            this.TotalCount = result.TotalCount || 0
            this.tableData = result.Collection || []
          } else {
            this.tableData = []
            this.TotalCount = 0
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.tableData = []
          this.TotalCount = 0
        })
        .finally(() => {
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
  },
}
</script>

<style scoped>
.params-change-page :deep(.search-toolbar-actions) {
  gap: 8px;
  margin-left: 0;
}
.params-change-page :deep(.search-toolbar-actions .el-button),
.params-change-page :deep(.search-toolbar-actions .search-toolbar-query-btn) {
  margin-left: 0 !important;
}
</style>
