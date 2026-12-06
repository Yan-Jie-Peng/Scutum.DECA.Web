<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="pane-layout cube-layout">
        <!-- 左：指标 -->
        <div class="cube-panel cube-panel-left">
          <SearchToolbar :title="$t('UI.指标')" :show-quick="false" :show-query="false" :show-refresh="false" />
          <div class="cube-panel-body" :style="{ height: panelBodyHeight + 'px' }" v-loading="indicatorLoading">
            <el-input
              v-model="indicatorKeyword"
              clearable
              :placeholder="$t('UI.指标编码') + ' / ' + $t('UI.指标名称')"
              class="cube-filter-input"
            />
            <div v-if="!filteredIndicators.length" class="cube-empty">{{ $t('UI.暂无数据') }}</div>
            <ul v-else class="indicator-list">
              <li
                v-for="item in filteredIndicators"
                :key="item.IndicatorId"
                :class="{ active: selectedIndicatorId === item.IndicatorId }"
                @click="onSelectIndicator(item)"
              >
                <div class="indicator-code">{{ item.IndicatorCode }}</div>
                <div class="indicator-name" :title="item.IndicatorName">{{ item.IndicatorName }}</div>
              </li>
            </ul>
          </div>
        </div>

        <!-- 中：工厂模型 -->
        <div class="cube-panel cube-panel-mid">
          <SearchToolbar :title="$t('UI.工厂模型')" :show-quick="false" :show-query="false" :show-refresh="false" />
          <div class="cube-panel-body" :style="{ height: panelBodyHeight + 'px' }" v-loading="treeLoading">
            <div v-if="!treeData.length" class="cube-empty">{{ $t('UI.暂无数据') }}</div>
            <el-tree
              v-else
              class="custom-tree"
              ref="tree"
              :key="'indicator-cube-tree-' + treeRenderKey"
              :indent="0"
              :data="treeData"
              :props="{ disabled: 'disabled' }"
              :default-expanded-keys="treeDefaultExpandedKeys"
              :expand-on-click-node="false"
              :highlight-current="true"
              node-key="id"
              :current-node-key="currentNodeKey"
              @node-click="onTreeNodeClick"
            >
              <template #default="{ node, data }">
                <span class="custom-tree-node" :class="{ 'is-scope-disabled': data.disabled }">
                  <span class="label-con">
                    <i
                      :class="{
                        'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && data.children && data.children.length,
                        'tree-node-icon scutumfont scutum-shrink-s': node.expanded && data.children && data.children.length,
                        'tree-node-icon': true
                      }"
                      @click.stop="node.expanded = !node.expanded"
                    />
                    <span class="custom-tree-node-o" v-if="data.type === 'Site'">
                      <img :src="require('@/assets/img/Site.png')" />{{ data.SiteName }}
                    </span>
                    <span class="custom-tree-node-o" v-else-if="data.type === 'Area'">
                      <img :src="require('@/assets/img/Area.png')" />{{ data.AreaName }}
                    </span>
                    <span class="custom-tree-node-o" v-else-if="data.type === 'WorkCenter'">
                      <img :src="require('@/assets/img/WorkCenter.png')" />{{ data.WorkCenterName }}
                    </span>
                    <span class="custom-tree-node-o" v-else-if="data.type === 'WorkUnit'">
                      <img :src="require('@/assets/img/WorkUnit.png')" />{{ data.WorkUnitName }}
                    </span>
                  </span>
                </span>
              </template>
            </el-tree>
          </div>
        </div>

        <!-- 右：时间维度数据（无标题栏） -->
        <div class="cube-panel cube-panel-right">
          <div class="cube-time-tabs">
            <el-radio-group v-model="timeGranularity" @change="onTimeGranularityChange">
              <el-radio-button
                v-for="item in timeGranularityTabs"
                :key="item.value"
                :label="item.value"
                :disabled="!item.enabled"
              >{{ item.label }}</el-radio-button>
            </el-radio-group>
            <el-tooltip :content="$t('UI.字段配置')" placement="top">
              <el-button class="search-toolbar-refresh-btn search-toolbar-column-btn" plain @click="openColumnSetting">
                <i class="scutumfont scutum-scc-parameter"></i>
              </el-button>
            </el-tooltip>
          </div>
          <div v-if="scopeHint" class="cube-scope-hint">{{ scopeHint }}</div>
          <div class="cube-table-wrap" v-loading="tableLoading">
            <el-table
              :data="tableData"
              border
              header-cell-class-name="table-header"
              :height="tableHeight"
            >
              <el-table-column
                v-for="col in columns"
                :key="col.ColumnCode"
                :prop="col.ColumnCode"
                :label="col.ColumnDisplayName"
                :min-width="widthToMinPx(col.ColumnWidth)"
                :align="alignToEl(col.AlignMode)"
                header-align="center"
                :fixed="freezeToEl(col.FreezeMode) || undefined"
                show-overflow-tooltip
              >
                <template #default="{ row }">
                  <span v-if="col.cellType === 'timeDim'">{{ formatTimeDim(row) }}</span>
                  <span v-else-if="col.cellType === 'workShift'">{{ resolveWorkShiftName(row.DimWorkShift) || '-' }}</span>
                  <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
                </template>
              </el-table-column>
            </el-table>
            <div class="pagination">
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="pageIndex"
                :page-sizes="[20, 30, 40, 50]"
                :page-size="pageSize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="totalCount"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/indicatorCube'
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

/** SpaceGranularity：与日报一致 Area=20 / WorkCenter=30；Site/WorkUnit 按十进制递推 */
const SPACE_SITE = 10
const SPACE_AREA = 20
const SPACE_WORKCENTER = 30
const SPACE_WORKUNIT = 40

/** TimeGranularity：日报 Day=40 */
const TIME_YEAR = 10
const TIME_MONTH = 20
const TIME_WEEK = 30
const TIME_DAY = 40
const TIME_WORKSHIFT = 50

export default {
  name: 'IndicatorCube',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      TIME_YEAR,
      TIME_MONTH,
      TIME_WEEK,
      TIME_DAY,
      TIME_WORKSHIFT,
      indicatorLoading: false,
      treeLoading: false,
      tableLoading: false,
      indicatorList: [],
      indicatorKeyword: '',
      selectedIndicatorId: null,
      selectedIndicator: null,
      rawTreeData: [],
      treeData: [],
      treeDefaultExpandedKeys: [],
      treeRenderKey: 0,
      currentNodeKey: '',
      selectedSpace: null,
      timeGranularity: TIME_WORKSHIFT,
      tableData: [],
      totalCount: 0,
      pageIndex: 1,
      pageSize: 20,
      querySeq: 0,
      workShiftList: []
    }
  },
  computed: {
    workShiftMap() {
      const map = new Map()
        ; (this.workShiftList || []).forEach((item) => {
          const id = item.WorkShiftId != null ? item.WorkShiftId : item.Id
          if (id == null) return
          map.set(String(id), item.WorkShiftName || item.WorkShiftCode || String(id))
        })
      return map
    },
    enabledTimeSet() {
      const list = (this.selectedIndicator && this.selectedIndicator.TimeGranularities) || []
      return new Set((Array.isArray(list) ? list : []).map((v) => Number(v)))
    },
    enabledAreaSet() {
      const list = (this.selectedIndicator && this.selectedIndicator.AreaIds) || []
      return new Set((Array.isArray(list) ? list : []).map((v) => Number(v)))
    },
    timeGranularityTabs() {
      return [
        { value: TIME_YEAR, label: this.$t('UI.年'), enabled: this.enabledTimeSet.has(TIME_YEAR) },
        { value: TIME_MONTH, label: this.$t('UI.月'), enabled: this.enabledTimeSet.has(TIME_MONTH) },
        { value: TIME_WEEK, label: this.$t('UI.周'), enabled: this.enabledTimeSet.has(TIME_WEEK) },
        { value: TIME_DAY, label: this.$t('UI.日'), enabled: this.enabledTimeSet.has(TIME_DAY) },
        { value: TIME_WORKSHIFT, label: this.$t('UI.班次'), enabled: this.enabledTimeSet.has(TIME_WORKSHIFT) }
      ]
    },
    scopeHint() {
      if (!this.selectedIndicator) return ''
      const noTime = this.enabledTimeSet.size === 0
      const noArea = this.enabledAreaSet.size === 0
      if (noTime && noArea) return this.$t('UI.指标未配置时间维度和适用区域')
      if (noTime) return this.$t('UI.指标未配置时间维度')
      if (noArea) return this.$t('UI.指标未配置适用区域')
      return ''
    },
    filteredIndicators() {
      const kw = (this.indicatorKeyword || '').trim().toLowerCase()
      if (!kw) return this.indicatorList
      return (this.indicatorList || []).filter((item) => {
        const code = String(item.IndicatorCode || '').toLowerCase()
        const name = String(item.IndicatorName || '').toLowerCase()
        return code.includes(kw) || name.includes(kw)
      })
    },
    tableHeight() {
      const base = (Number(this.$store.state.maxTableHeight) || 500) + 48
      const hintH = this.scopeHint ? 28 : 0
      return Math.max(240, base - 46 - hintH)
    },
    panelBodyHeight() {
      return (Number(this.$store.state.maxTableHeight) || 500) + 48
    }
  },
  async mounted() {
    await this.loadColumns()
    await Promise.all([this.loadIndicators(), this.loadFactoryTree(), this.loadWorkShifts()])
    this.syncScopeForSelectedIndicator()
    this.tryQuery()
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
      this.columns = sortForTable(this.allColumns.filter((c) => c.IsVisible !== false))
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
    loadWorkShifts() {
      return this.$http
        .post('/api/MasterData/GetWorkShiftList', JSON.stringify({}))
        .then((res) => {
          if (res.status === 200) {
            this.workShiftList = (res.data && res.data.Collection) || res.data || []
          } else {
            this.workShiftList = []
          }
        })
        .catch(() => {
          this.workShiftList = []
        })
    },
    loadIndicators() {
      this.indicatorLoading = true
      const sortFilter = {
        sortConditions: [{ FieldName: 'IndicatorCode', Operator: 'ASC' }],
        filterConditions: []
      }
      return this.$http
        .post('/api/PerfAnalysis/GetIndicatorList', JSON.stringify(sortFilter))
        .then((res) => {
          this.indicatorLoading = false
          if (res.status === 200) {
            this.indicatorList = (res.data && res.data.Collection) || []
            if (this.indicatorList.length) {
              const first = this.indicatorList[0]
              this.selectedIndicatorId = first.IndicatorId
              this.selectedIndicator = first
              this.ensureTimeGranularityEnabled()
            }
          } else {
            this.indicatorList = []
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.indicatorLoading = false
          this.indicatorList = []
        })
    },
    postFactoryList(url, sortField, filterConditions = []) {
      const sortFilter = {
        sortConditions: [{ FieldName: sortField, Operator: 'ASC' }],
        filterConditions: filterConditions || []
      }
      return this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) return res.data.Collection || []
        this.$message.error(this.resMessage(res))
        return []
      }).catch(() => [])
    },
    loadFactoryTree() {
      this.treeLoading = true
      const siteFilter = {
        sortConditions: [{ FieldName: 'SiteCode', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'SiteId', FieldValues: [this.$store.state.defaultSiteId], Operator: 'Equals' }
        ]
      }
      return Promise.all([
        this.$http.post('/api/FactoryModel/GetSiteList', JSON.stringify(siteFilter)).then((res) => {
          if (res.status === 200) return res.data.Collection || []
          this.$message.error(this.resMessage(res))
          return []
        }).catch(() => []),
        this.postFactoryList('/api/FactoryModel/GetAreaList', 'SortNo', [
          { FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }
        ]),
        this.postFactoryList('/api/FactoryModel/GetWorkCenterList', 'WorkCenterCode'),
        this.postFactoryList('/api/FactoryModel/GetWorkUnitList', 'WorkUnitCode')
      ]).then(([sites, areas, workCenters, workUnits]) => {
        this.treeLoading = false
        const tree = (sites || []).map((site) => {
          const siteNode = {
            ...site,
            id: 'Site' + site.SiteId,
            type: 'Site',
            children: []
          }
          const siteAreas = (areas || []).filter((a) => a.SiteId == site.SiteId)
          siteNode.children = siteAreas.map((area) => {
            const areaNode = {
              ...area,
              id: 'Area' + area.AreaId,
              type: 'Area',
              children: []
            }
            const wcs = (workCenters || []).filter((wc) => wc.AreaId == area.AreaId)
            areaNode.children = wcs.map((wc) => {
              const wcNode = {
                ...wc,
                AreaId: area.AreaId,
                SiteId: site.SiteId,
                id: 'WorkCenter' + wc.WorkCenterId,
                type: 'WorkCenter',
                children: []
              }
              const units = (workUnits || []).filter((u) => u.WorkCenterId == wc.WorkCenterId)
              wcNode.children = units.map((u) => ({
                ...u,
                AreaId: area.AreaId,
                SiteId: site.SiteId,
                id: 'WorkUnit' + u.WorkUnitId,
                type: 'WorkUnit'
              }))
              return wcNode
            })
            return areaNode
          })
          return siteNode
        })
        this.rawTreeData = tree
        this.applyAreaScopeToTree()
        this.treeDefaultExpandedKeys = tree.map((s) => s.id)
        this.selectFirstApplicableSpaceNode()
      })
    },
    isAreaEnabled(areaId) {
      if (areaId == null || areaId === '') return false
      return this.enabledAreaSet.has(Number(areaId))
    },
    applyAreaScopeToTree() {
      const walk = (nodes) => {
        ;(nodes || []).forEach((node) => {
          if (node.type === 'Site') {
            const hasEnabledChild = (node.children || []).some((a) => this.isAreaEnabled(a.AreaId))
            node.disabled = !hasEnabledChild
          } else if (node.type === 'Area' || node.type === 'WorkCenter' || node.type === 'WorkUnit') {
            node.disabled = !this.isAreaEnabled(node.AreaId)
          } else {
            node.disabled = true
          }
          if (node.children && node.children.length) walk(node.children)
        })
      }
      walk(this.rawTreeData || [])
      this.treeData = this.rawTreeData || []
      this.treeRenderKey += 1
    },
    findFirstApplicableNode(nodes) {
      for (const node of nodes || []) {
        if (!node.disabled) return node
        const child = this.findFirstApplicableNode(node.children)
        if (child) return child
      }
      return null
    },
    findNodeById(nodes, id) {
      for (const node of nodes || []) {
        if (node.id === id) return node
        const child = this.findNodeById(node.children, id)
        if (child) return child
      }
      return null
    },
    selectFirstApplicableSpaceNode() {
      const node = this.findFirstApplicableNode(this.treeData)
      if (node) {
        this.currentNodeKey = node.id
        this.selectedSpace = this.buildSpaceFromNode(node)
        this.$nextTick(() => {
          this.$refs.tree && this.$refs.tree.setCurrentKey(this.currentNodeKey)
        })
      } else {
        this.currentNodeKey = ''
        this.selectedSpace = null
        this.$nextTick(() => {
          this.$refs.tree && this.$refs.tree.setCurrentKey(null)
        })
      }
    },
    ensureTimeGranularityEnabled() {
      if (this.enabledTimeSet.has(this.timeGranularity)) return
      const first = this.timeGranularityTabs.find((t) => t.enabled)
      this.timeGranularity = first ? first.value : TIME_WORKSHIFT
    },
    ensureSelectedSpaceApplicable() {
      if (!this.currentNodeKey) {
        this.selectFirstApplicableSpaceNode()
        return
      }
      const node = this.findNodeById(this.treeData, this.currentNodeKey)
      if (!node || node.disabled) {
        this.selectFirstApplicableSpaceNode()
      }
    },
    syncScopeForSelectedIndicator() {
      this.ensureTimeGranularityEnabled()
      this.applyAreaScopeToTree()
      this.ensureSelectedSpaceApplicable()
    },
    buildSpaceFromNode(data) {
      if (!data || !data.type) return null
      if (data.type === 'Site') {
        return { SpaceGranularity: SPACE_SITE, DimSite: data.SiteId }
      }
      if (data.type === 'Area') {
        return {
          SpaceGranularity: SPACE_AREA,
          DimSite: data.SiteId,
          DimArea: data.AreaId
        }
      }
      if (data.type === 'WorkCenter') {
        return {
          SpaceGranularity: SPACE_WORKCENTER,
          DimArea: data.AreaId,
          DimWorkCenter: data.WorkCenterId
        }
      }
      if (data.type === 'WorkUnit') {
        return {
          SpaceGranularity: SPACE_WORKUNIT,
          DimWorkCenter: data.WorkCenterId,
          DimWorkUnit: data.WorkUnitId
        }
      }
      return null
    },
    onSelectIndicator(item) {
      if (!item) return
      this.selectedIndicatorId = item.IndicatorId
      this.selectedIndicator = item
      this.pageIndex = 1
      this.syncScopeForSelectedIndicator()
      this.tryQuery()
    },
    onTreeNodeClick(data) {
      if (!data || data.disabled) return
      this.currentNodeKey = data.id
      this.selectedSpace = this.buildSpaceFromNode(data)
      this.pageIndex = 1
      this.tryQuery()
    },
    onTimeGranularityChange() {
      if (!this.enabledTimeSet.has(this.timeGranularity)) {
        this.ensureTimeGranularityEnabled()
      }
      this.pageIndex = 1
      this.tryQuery()
    },
    resolveWorkShiftName(shiftId) {
      if (shiftId == null || shiftId === '') return ''
      return this.workShiftMap.get(String(shiftId)) || String(shiftId)
    },
    buildSortConditions() {
      // 时间维度倒序，由后端排序
      const g = this.timeGranularity
      const sorts = []
      if (g >= TIME_YEAR) sorts.push({ FieldName: 'DimYear', Operator: 'DESC' })
      if (g >= TIME_MONTH) sorts.push({ FieldName: 'DimMonth', Operator: 'DESC' })
      if (g >= TIME_WEEK) sorts.push({ FieldName: 'DimWeek', Operator: 'DESC' })
      if (g >= TIME_DAY) sorts.push({ FieldName: 'DimDay', Operator: 'DESC' })
      if (g >= TIME_WORKSHIFT) sorts.push({ FieldName: 'DimWorkShift', Operator: 'DESC' })
      if (!sorts.length) sorts.push({ FieldName: 'CalcAt', Operator: 'DESC' })
      return sorts
    },
    buildFilterConditions() {
      const filters = []
      const pushEq = (field, value) => {
        if (value == null || value === '') return
        filters.push({ FieldName: field, FieldValues: [value], Operator: 'Equals' })
      }
      if (this.selectedIndicator) {
        pushEq('IndicatorId', this.selectedIndicator.IndicatorId)
      }
      pushEq('TimeGranularity', this.timeGranularity)
      const space = this.selectedSpace || {}
      pushEq('SpaceGranularity', space.SpaceGranularity)
      pushEq('DimSite', space.DimSite)
      pushEq('DimArea', space.DimArea)
      pushEq('DimWorkCenter', space.DimWorkCenter)
      pushEq('DimWorkUnit', space.DimWorkUnit)
      pushEq('DimWorkGroup', space.DimWorkGroup)
      pushEq('DimMachine', space.DimMachine)
      return filters
    },
    tryQuery() {
      if (
        !this.selectedIndicator ||
        !this.selectedSpace ||
        this.enabledTimeSet.size === 0 ||
        this.enabledAreaSet.size === 0 ||
        !this.enabledTimeSet.has(this.timeGranularity)
      ) {
        this.tableData = []
        this.totalCount = 0
        return
      }
      this.loadCubeData()
    },
    loadCubeData() {
      const seq = ++this.querySeq
      this.tableLoading = true
      const sortFilter = {
        sortConditions: this.buildSortConditions(),
        pageCondition: {
          PageIndex: this.pageIndex,
          PageSize: this.pageSize
        },
        filterConditions: this.buildFilterConditions()
      }
      this.$http
        .post('/api/PerfAnalysis/GetIndicatorCubeList', JSON.stringify(sortFilter))
        .then((res) => {
          if (seq !== this.querySeq) return
          this.tableLoading = false
          if (res.status !== 200) {
            this.tableData = []
            this.totalCount = 0
            this.$message.error(this.resMessage(res))
            return
          }
          this.tableData = (res.data && res.data.Collection) || []
          this.totalCount = (res.data && res.data.TotalCount) || 0
        })
        .catch(() => {
          if (seq !== this.querySeq) return
          this.tableLoading = false
          this.tableData = []
          this.totalCount = 0
        })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.pageIndex = 1
      this.loadCubeData()
    },
    handleCurrentChange(val) {
      this.pageIndex = val
      this.loadCubeData()
    },
    formatTimeDim(row) {
      if (!row) return '-'
      const parts = []
      const g = this.timeGranularity
      // 每一级展示当前及之前维度；接口未返回的字段不显示
      if (g >= TIME_YEAR && row.DimYear != null && row.DimYear !== '') {
        parts.push(String(row.DimYear))
      }
      if (g >= TIME_MONTH && row.DimMonth != null && row.DimMonth !== '') {
        parts.push(String(row.DimMonth).padStart(2, '0'))
      }
      if (g >= TIME_WEEK && row.DimWeek != null && row.DimWeek !== '') {
        parts.push('W' + row.DimWeek)
      }
      if (g >= TIME_DAY && row.DimDay) {
        parts.push(this.$moment(row.DimDay).format('YYYY-MM-DD'))
      }
      if (g >= TIME_WORKSHIFT && row.DimWorkShift != null && row.DimWorkShift !== '') {
        const shift = this.resolveWorkShiftName(row.DimWorkShift)
        if (shift) parts.push(shift)
      }
      return parts.length ? parts.join(' / ') : '-'
    }
  }
}
</script>

<style scoped>
.cube-layout {
  display: flex;
  gap: 10px;
  align-items: stretch;
}
.cube-panel {
  background: #fff;
  box-sizing: border-box;
  min-width: 0;
}
.cube-panel-left {
  width: 240px;
  flex-shrink: 0;
}
.cube-panel-mid {
  width: 400px;
  flex-shrink: 0;
}
.cube-panel-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.cube-panel-body {
  margin-top: 10px;
  overflow: auto;
  box-sizing: border-box;
}
.cube-filter-input {
  margin-bottom: 8px;
  width: 100%;
}
.cube-empty {
  text-align: center;
  color: #909399;
  padding: 24px 0;
  font-size: 14px;
}
.indicator-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.indicator-list li {
  padding: 8px 10px;
  cursor: pointer;
  border-radius: 2px;
  border-bottom: 1px solid #f0f0f0;
}
.indicator-list li:hover {
  background: #f5f7fa;
}
.indicator-list li.active {
  background: var(--color-theme2, #409eff);
  color: #fff;
}
.indicator-list li.active .indicator-name {
  color: rgba(255, 255, 255, 0.85);
}
.indicator-code {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
}
.indicator-name {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cube-time-tabs {
  padding: 0 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.cube-scope-hint {
  margin: -4px 0 10px;
  color: #e6a23c;
  font-size: 12px;
  line-height: 1.4;
}
.cube-table-wrap {
  flex: 1;
  min-height: 0;
}
.custom-tree-node.is-scope-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  font-size: 14px;
  padding-right: 8px;
  height: 100%;
}
.custom-tree-node-o {
  display: flex;
  align-items: center;
}
.custom-tree-node img {
  width: 20px;
  height: 20px;
  margin: 0 8px 0 4px;
}
:deep(.el-tree-node__content) {
  height: 36px;
}
:deep(.el-tree-node__expand-icon.is-leaf) {
  color: transparent !important;
}
</style>
