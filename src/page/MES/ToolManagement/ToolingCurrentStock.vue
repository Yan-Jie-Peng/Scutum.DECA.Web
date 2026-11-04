<template>
  <div v-dialogDrag>
    <div class="container stock-board">
      <SearchToolbar :title="$t('UI.工具现存量')" :show-quick="false" :show-query="false" @refresh="refreshAll">
        <template #actions>
          <el-input
            v-model="searchCode"
            clearable
            class="tool-search-input"
            :placeholder="$t('UI.请输入工具编码')"
            @keyup.enter="searchTool"
          />
          <el-button class="add-action-btn" @click="searchTool">{{ $t('UI.搜索') }}</el-button>
        </template>
      </SearchToolbar>

      <el-tabs v-model="activeAreaId" class="area-tabs" v-loading="loadingArea" @tab-change="onAreaChange">
        <el-tab-pane
          v-for="item in AreaList"
          :key="item.AreaId"
          :label="item.AreaName"
          :name="String(item.AreaId)"
        />
      </el-tabs>

      <div v-if="!AreaList.length && !loadingArea" class="empty-tip">{{ $t('UI.暂无数据') }}</div>

      <div v-else class="board-body" v-loading="loadingUnits || loadingGrid">
        <aside class="unit-panel">
          <div v-if="!unitList.length && !loadingUnits" class="empty-tip sm">{{ $t('UI.暂无数据') }}</div>
          <ul v-else class="unit-list">
            <li
              v-for="item in unitList"
              :key="item.StorageUnitId"
              :class="{ active: item.StorageUnitId === activeUnitId }"
              @click="selectUnit(item.StorageUnitId)"
            >
              <div class="unit-zone" :title="item.StorageZoneName">{{ item.StorageZoneName }}</div>
              <div class="unit-name" :title="item.StorageUnitName">{{ item.StorageUnitName }}</div>
            </li>
          </ul>
        </aside>

        <section class="grid-panel" ref="gridPanel">
          <div
            v-if="activeUnit && rowCount && colCount"
            class="rack-grid"
            :style="gridStyle"
          >
            <div
              v-for="cell in displayCells"
              :key="cell.key"
              :data-cell-id="cell.StorageCellId || ''"
              class="rack-cell"
              :class="{
                'is-occupied': cell.tools && cell.tools.length,
                'is-hit': cell.StorageCellId && hitCellIds.includes(cell.StorageCellId),
              }"
              :style="cellStyle(cell)"
            >
              <div class="cell-name" v-if="cell.StorageCellName">{{ cell.StorageCellName }}</div>
              <div class="cell-tools">
                <div
                  v-for="(tool, idx) in cell.tools"
                  :key="tool.ToolingCurrentStockId || (tool.ToolingCode + '-' + idx)"
                  class="tool-code"
                  :class="{
                    'tool-outbound': !(tool.Qty > 0),
                    'tool-hit': hitToolCode && tool.ToolingCode === hitToolCode,
                  }"
                >{{ tool.ToolingCode }}</div>
              </div>
            </div>
          </div>
          <div v-else-if="!loadingGrid" class="empty-tip">{{ $t('UI.暂无数据') }}</div>
        </section>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ToolingCurrentStock',
  data() {
    return {
      suffix: 'TLM.ToolingCurrentStock.',
      loadingArea: false,
      loadingUnits: false,
      loadingGrid: false,
      AreaList: [],
      StorageZoneList: [],
      activeAreaId: '',
      unitList: [],
      activeUnitId: null,
      activeUnit: null,
      stockByCellId: {},
      displayCells: [],
      searchCode: '',
      hitCellIds: [],
      hitToolCode: '',
      pendingScrollCellId: null,
    };
  },
  computed: {
    rowCount() {
      return this.activeUnit ? (this.activeUnit.StorageRowCount || 0) : 0;
    },
    colCount() {
      return this.activeUnit ? (this.activeUnit.StorageColCount || 0) : 0;
    },
    gridStyle() {
      return {
        gridTemplateColumns: `repeat(${this.colCount}, minmax(150px, 1fr))`,
        gridTemplateRows: `repeat(${this.rowCount}, minmax(100px, 1fr))`,
        height: '100%',
        width: '100%',
      };
    },
  },
  mounted() {
    this.initPage();
  },
  methods: {
    cellStyle(cell) {
      return {
        gridRow: `${cell.top + 1} / ${cell.bottom + 2}`,
        gridColumn: `${cell.left + 1} / ${cell.right + 2}`,
      };
    },
    refreshAll() {
      this.initPage(true);
    },
    initPage(keepArea) {
      this.loadingArea = true;
      Promise.all([
        this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
          sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
          filterConditions: [
            { FieldName: 'SiteId', FieldValues: [this.$store.state.defaultSiteId], Operator: 'Equals' },
          ],
        })),
        // 货架 StorageType=2（与出入库页一致）
        this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({
          sortConditions: [{ FieldName: 'StorageZoneCode', Operator: 'ASC' }],
          filterConditions: [
            { FieldName: 'StorageType', FieldValues: [2], Operator: 'Equals' },
          ],
        })),
      ]).then(([areaRes, zoneRes]) => {
        this.loadingArea = false;
        if (areaRes.status !== 200) {
          this.$message.error(this.resMessage(areaRes));
          return;
        }
        if (zoneRes.status !== 200) {
          this.$message.error(this.resMessage(zoneRes));
          return;
        }
        // 仅货架且已启用货位管理的库区
        const shelfZones = ((zoneRes.data && zoneRes.data.Collection) || []).filter(
          z => z.HasStorageUnit && Number(z.StorageType) === 2
        );
        this.StorageZoneList = shelfZones;
        const areaIdsWithShelf = new Set(shelfZones.map(z => z.AreaId));
        // 顶部 Tab：只显示有货架数据的区域
        this.AreaList = ((areaRes.data && areaRes.data.Collection) || []).filter(
          a => areaIdsWithShelf.has(a.AreaId)
        );
        if (!this.AreaList.length) {
          this.activeAreaId = '';
          this.unitList = [];
          this.clearGrid();
          return;
        }
        const exists = this.AreaList.some(a => String(a.AreaId) === this.activeAreaId);
        if (!keepArea || !this.activeAreaId || !exists) {
          this.activeAreaId = String(this.AreaList[0].AreaId);
        }
        this.loadUnitsForArea();
      }).catch(() => {
        this.loadingArea = false;
      });
    },
    onAreaChange() {
      this.clearSearchHit();
      this.loadUnitsForArea();
    },
    zonesForActiveArea() {
      const areaId = this.activeAreaId ? parseInt(this.activeAreaId, 10) : 0;
      return this.StorageZoneList.filter(
        z => z.HasStorageUnit && Number(z.StorageType) === 2 && z.AreaId == areaId
      );
    },
    getStorageUnitList(StorageZoneId) {
      const sortFilter = {
        sortConditions: [{ FieldName: 'StorageUnitName', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'StorageZoneId', FieldValues: [StorageZoneId], Operator: 'Equals' },
        ],
      };
      return this.$http.post('/api/FactoryModel/GetStorageUnitList', JSON.stringify(sortFilter)).then(res => {
        if (res.status === 200) {
          return res.data.Collection || [];
        }
        this.$message.error(this.resMessage(res));
        return [];
      });
    },
    loadUnitsForArea() {
      const zones = this.zonesForActiveArea();
      this.unitList = [];
      this.clearGrid();
      if (!zones.length) {
        this.activeUnitId = null;
        return;
      }
      this.loadingUnits = true;
      Promise.all(zones.map(z =>
        this.getStorageUnitList(z.StorageZoneId).then(units =>
          units.map(u => ({
            StorageUnitId: u.StorageUnitId,
            StorageUnitName: u.StorageUnitName,
            StorageZoneId: z.StorageZoneId,
            StorageZoneName: z.StorageZoneName,
            StorageZoneCode: z.StorageZoneCode,
          }))
        )
      )).then(groups => {
        this.loadingUnits = false;
        this.unitList = groups.flat();
        if (!this.unitList.length) {
          this.activeUnitId = null;
          return;
        }
        const keep = this.unitList.some(u => u.StorageUnitId === this.activeUnitId);
        const nextId = keep ? this.activeUnitId : this.unitList[0].StorageUnitId;
        this.selectUnit(nextId);
      }).catch(() => {
        this.loadingUnits = false;
      });
    },
    clearGrid() {
      this.activeUnit = null;
      this.stockByCellId = {};
      this.displayCells = [];
    },
    clearSearchHit() {
      this.hitCellIds = [];
      this.hitToolCode = '';
      this.pendingScrollCellId = null;
    },
    selectUnit(unitId) {
      if (!unitId) {
        this.activeUnitId = null;
        this.clearGrid();
        return;
      }
      this.activeUnitId = unitId;
      this.loadUnitGrid(unitId);
    },
    getStockByUnit(StorageUnitId) {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'StorageUnitId', FieldValues: [StorageUnitId], Operator: 'Equals' },
        ],
      };
      return this.$http.post('/api/ToolingMgmt/GetToolingCurrentStock', JSON.stringify(sortFilter)).then(res => {
        if (res.status === 200) {
          return res.data.Collection || [];
        }
        this.$message.error(this.resMessage(res));
        return [];
      });
    },
    getStockByArea(AreaId) {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'AreaId', FieldValues: [AreaId], Operator: 'Equals' },
        ],
      };
      return this.$http.post('/api/ToolingMgmt/GetToolingCurrentStock', JSON.stringify(sortFilter)).then(res => {
        if (res.status === 200) {
          return res.data.Collection || [];
        }
        this.$message.error(this.resMessage(res));
        return [];
      });
    },
    mapStockByCell(stocks) {
      const map = {};
      (stocks || []).forEach(s => {
        // Qty=0 为已出库，仍展示并标红；无货位的记录忽略
        if (!s.StorageCellId) return;
        if (!map[s.StorageCellId]) map[s.StorageCellId] = [];
        map[s.StorageCellId].push(s);
      });
      return map;
    },
    buildDisplayCells(unit, stockByCellId) {
      const rowCount = unit.StorageRowCount || 0;
      const colCount = unit.StorageColCount || 0;
      const cells = unit.StorageCell || [];
      const occupied = new Set();
      const display = [];

      cells.forEach(c => {
        for (let r = c.StorageTopIndex; r <= c.StorageBottomIndex; r++) {
          for (let col = c.StorageLeftIndex; col <= c.StorageRightIndex; col++) {
            occupied.add(r + '-' + col);
          }
        }
        display.push({
          key: 'c-' + c.StorageCellId,
          StorageCellId: c.StorageCellId,
          StorageCellName: c.StorageCellName,
          top: c.StorageTopIndex,
          left: c.StorageLeftIndex,
          bottom: c.StorageBottomIndex,
          right: c.StorageRightIndex,
          tools: stockByCellId[c.StorageCellId] || [],
          empty: false,
        });
      });

      for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < colCount; c++) {
          if (!occupied.has(r + '-' + c)) {
            display.push({
              key: 'e-' + r + '-' + c,
              StorageCellId: null,
              StorageCellName: '',
              top: r,
              left: c,
              bottom: r,
              right: c,
              tools: [],
              empty: true,
            });
          }
        }
      }
      return display;
    },
    loadUnitGrid(unitId) {
      this.loadingGrid = true;
      Promise.all([
        this.$http.get('/api/FactoryModel/GetStorageUnitById?id=' + unitId),
        this.getStockByUnit(unitId),
      ]).then(([unitRes, stocks]) => {
        this.loadingGrid = false;
        if (unitRes.status !== 200) {
          this.$message.error(this.resMessage(unitRes));
          this.clearGrid();
          return;
        }
        this.activeUnit = unitRes.data;
        this.stockByCellId = this.mapStockByCell(stocks);
        this.displayCells = this.buildDisplayCells(this.activeUnit, this.stockByCellId);
        this.$nextTick(() => {
          if (this.pendingScrollCellId) {
            this.scrollToCell(this.pendingScrollCellId);
            this.pendingScrollCellId = null;
          }
        });
      }).catch(() => {
        this.loadingGrid = false;
      });
    },
    scrollToCell(cellId) {
      if (!cellId) return;
      const panel = this.$refs.gridPanel;
      if (!panel) return;
      const el = panel.querySelector('[data-cell-id="' + cellId + '"]');
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      }
    },
    searchTool() {
      const code = (this.searchCode || '').trim();
      if (!code) {
        this.$message.warning(this.$t('UI.请输入工具编码'));
        return;
      }
      if (!this.activeAreaId) {
        this.$message.warning(this.$t('UI.暂无数据'));
        return;
      }
      const areaId = parseInt(this.activeAreaId, 10);
      this.loadingGrid = true;
      this.getStockByArea(areaId).then(stocks => {
        this.loadingGrid = false;
        const hits = (stocks || []).filter(s =>
          s.StorageCellId && String(s.ToolingCode || '').trim() === code
        );
        if (!hits.length) {
          this.clearSearchHit();
          this.$message.warning(this.$t('UI.未找到该工具'));
          return;
        }
        const cellIds = [...new Set(hits.map(h => h.StorageCellId).filter(Boolean))];
        this.hitCellIds = cellIds;
        this.hitToolCode = code;

        const first = hits[0];
        const targetUnitId = first.StorageUnitId;
        const targetCellId = first.StorageCellId;

        if (targetUnitId === this.activeUnitId) {
          this.$nextTick(() => this.scrollToCell(targetCellId));
          return;
        }

        const exists = this.unitList.some(u => u.StorageUnitId === targetUnitId);
        if (!exists) {
          this.$message.warning(this.$t('UI.未找到该工具'));
          return;
        }
        this.pendingScrollCellId = targetCellId;
        this.selectUnit(targetUnitId);
      }).catch(() => {
        this.loadingGrid = false;
      });
    },
  },
};
</script>

<style scoped>
.stock-board {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}
.stock-board > :deep(.search-toolbar) {
  flex-shrink: 0;
}
.tool-search-input {
  width: 220px;
  margin-right: 8px;
}
.area-tabs {
  flex-shrink: 0;
}
.board-body {
  flex: 1;
  display: flex;
  align-items: stretch;
  gap: 12px;
  min-height: 0;
  overflow: hidden;
  background: #fff;
  box-sizing: border-box;
}
.unit-panel {
  width: 240px;
  flex-shrink: 0;
  overflow: auto;
  background: #fff;
  box-sizing: border-box;
  padding: 0;
}
.unit-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.unit-list li {
  padding: 8px 10px;
  cursor: pointer;
  border-radius: 2px;
  border-bottom: 1px solid #f0f0f0;
}
.unit-list li:hover {
  background: #f5f7fa;
}
.unit-list li.active {
  background: var(--color-theme2, #409eff);
  color: #fff;
}
.unit-list li.active .unit-name {
  color: rgba(255, 255, 255, 0.85);
}
.unit-zone {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.unit-name {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.grid-panel {
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: 0;
  background: #fff;
  box-sizing: border-box;
}
.rack-grid {
  display: grid;
  gap: 10px;
  width: 100%;
  min-width: 100%;
  min-height: 100%;
  height: 100%;
  box-sizing: border-box;
}
.rack-cell {
  box-sizing: border-box;
  border: 1px solid #d0d4dc;
  border-radius: 3px;
  background: #fff;
  padding: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
.rack-cell.is-hit {
  background: #002165;
}
.rack-cell.is-hit .cell-name {
  color: #fff;
}
.cell-name {
  height: 30px;
  line-height: 30px;
  padding: 0 6px;
  font-size: 14px;
  color: #303133;
  background: transparent;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 0;
  text-align: center;
  font-weight: 600;
  box-sizing: border-box;
}
.cell-tools {
  flex: 1;
  min-height: 0;
  padding: 0 6px 6px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  box-sizing: border-box;
}
.tool-code {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 18px;
  font-size: 14px;
  line-height: 18px;
  color: #303133;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  border-radius: 2px;
  box-sizing: border-box;
  margin-bottom: 4px;
}
.tool-code:last-child {
  margin-bottom: 0;
}
.rack-cell.is-occupied .tool-code {
  color: #fff;
  background: #23A46C;
}
.rack-cell.is-occupied .tool-code.tool-outbound {
  background: #de1c31;
}
.tool-code.tool-hit {
  font-weight: 700;
  background: #3a7350;
}
.tool-code.tool-outbound.tool-hit {
  background: #b01528;
}
.empty-tip {
  flex: 1;
  font-size: 14px;
  color: #909399;
  text-align: center;
  padding: 40px 12px;
}
.empty-tip.sm {
  padding: 24px 12px;
  font-size: 13px;
}
</style>
