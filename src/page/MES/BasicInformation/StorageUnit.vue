<template>
  <div v-dialogDrag>
    <div :class="FilterId?'':'container'">
      <div class="storage-unit-panel" :style="panelStyle" v-loading="loading">
        <SearchToolbar :title="$t('UI.存储单元')" :show-quick="false" :show-query="false" @refresh="refreshSearch">
          <template #actions>
            <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.添加') }}</el-button>
          </template>
        </SearchToolbar>
        <div class="tab-toolbar">
          <el-tabs
            v-model="activeTabId"
            class="storage-unit-tabs"
            @tab-change="handleTabChange"
          >
            <el-tab-pane
              v-for="item in tableData"
              :key="String(item.StorageUnitId)"
              :label="item.StorageUnitName"
              :name="String(item.StorageUnitId)"
            />
            <el-tab-pane
              v-if="isNewTab"
              :key="NEW_TAB_NAME"
              :label="$t('UI.新建')"
              :name="NEW_TAB_NAME"
            />
          </el-tabs>
        </div>

        <div v-if="activeTabId" class="detail-panel" v-loading="loadingCenter">
          <div class="detail-body">
            <div class="form-section">
              <el-form ref="form" :model="formData" label-width="72px" :rules="ruleForm">
                <el-row :gutter="16">
                  <el-col :span="8">
                    <el-form-item :label="$t('UI.名称')" prop="StorageUnitName">
                      <el-input v-model="formData.StorageUnitName" autocomplete="off" clearable :disabled="DisabledBtn(suffix+'Edit')" @change="onUnitNameChange"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item :label="$t('UI.宽度')" prop="Width">
                      <el-input-number v-model="formData.Width" :min="0" :precision="6" :disabled="DisabledBtn(suffix+'Edit')" style="width:100%"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item :label="$t('UI.高度')" prop="Height">
                      <el-input-number v-model="formData.Height" :min="0" :precision="6" :disabled="DisabledBtn(suffix+'Edit')" style="width:100%"></el-input-number>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="16">
                  <el-col :span="8">
                    <el-form-item :label="$t('UI.长度')" prop="Depth">
                      <el-input-number v-model="formData.Depth" :min="0" :precision="6" :disabled="DisabledBtn(suffix+'Edit')" style="width:100%"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item :label="$t('UI.行数')" prop="StorageRowCount">
                      <el-input-number :min="1" :max="1000" v-model="formData.StorageRowCount" @change="changeRowCount" :precision="0" :disabled="DisabledBtn(suffix+'Edit')" style="width:100%"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item :label="$t('UI.列数')" prop="StorageColCount">
                      <el-input-number :min="1" :max="1000" v-model="formData.StorageColCount" @change="changeColCount" :precision="0" :disabled="DisabledBtn(suffix+'Edit')" style="width:100%"></el-input-number>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="16">
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.备注')">
                      <el-input type="textarea" autosize v-model="formData.Memo" :disabled="DisabledBtn(suffix+'Edit')"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>

            <div class="grid-section">
              <div class="grid-toolbar">
                <el-button class="" @click="heBing" v-if="!isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.合并单元格') }}</el-button>
                <el-button class="" @click="quXiao" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.退出合并') }}</el-button>
                <span style="padding:0 10px" v-if="isHeBing">|</span>
                <el-button class="primary" @click="saveHeBing" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.保存合并项') }}</el-button>
                <el-button class="" @click="doReset" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.重置') }}</el-button>
              </div>
              <div class="row-col-out">
                <div v-if="StorageRowCount && StorageColCount" class="row-col-container" :style="{width:104*(StorageColCount+1)+'px'}">
                  <div class="row-item" v-for="(itemRow,indexRow) in StorageRowCount" :key="indexRow">
                    <div class="col-item">
                      <div class="cell-item header-label header1">{{ getRowLabel(indexRow) }}</div>
                    </div>
                    <template v-if="!isHeBing">
                      <div class="col-item" v-for="(itemCol,indexCol) in StorageColCount" :key="indexRow+'-'+indexCol">
                        <div class="cell-item">
                          <el-input
                            class="cell0"
                            :class="{ 'cell-filled': isNameFilled(StorageCellNames[indexRow+'-'+indexCol]) }"
                            v-model="StorageCellNames[indexRow+'-'+indexCol]"
                            :placeholder="$t('UI.单元格名称')"
                            :disabled="DisabledBtn(suffix+'Edit')"
                          ></el-input>
                        </div>
                      </div>
                    </template>
                    <template v-else>
                      <div class="col-item col-item1" v-for="(itemCol,indexCol) in StorageColCount" :key="indexRow+'-'+indexCol" :checked="getIsChecked(indexCol,indexRow)" @click="clickBlock(indexCol,indexRow)">
                      </div>
                    </template>
                  </div>
                  <div class="row-item">
                    <div class="col-item" style="border: none;"></div>
                    <div class="col-item" v-for="(itemCol,indexCol) in StorageColCount" :key="'col-'+indexCol">
                      <div class="cell-item header-label header0">{{ getColLabel(indexCol) }}</div>
                    </div>
                  </div>
                  <template v-if="!isHeBing">
                    <div v-for="(item,index) in MergeCell" :key="'-'+index" class="choosed-block active-btn" :style="getChoosedCardPosition(item)">
                      <el-input
                        class="cell0"
                        :class="{ 'cell-filled': isNameFilled(MergeCellNames[item.minY+'-'+item.minX+'-'+item.maxY+'-'+item.maxX]) }"
                        v-model="MergeCellNames[item.minY+'-'+item.minX+'-'+item.maxY+'-'+item.maxX]"
                        :placeholder="$t('UI.单元格名称')"
                        :disabled="DisabledBtn(suffix+'Edit')"
                      ></el-input>
                    </div>
                  </template>
                  <template v-else>
                    <div v-for="(item,index) in MergeCell" :key="'-'+index" class="choosed-block active-btn" :style="getChoosedCardPosition(item)" @click="actionCard(item,index)">
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-footer" v-if="!DisabledBtn(suffix+'Edit') || !DisabledBtn(suffix+'Delete')">
            <el-button
              v-if="!DisabledBtn(suffix+'Edit')"
              class="resetBtn"
              @click="resetCellData"
            >{{ $t('UI.重置') }}</el-button>
            <el-button
              v-if="!DisabledBtn(suffix+'Edit')"
              class="resetBtn"
              @click="clearCellData"
            >{{ $t('UI.清空') }}</el-button>
            <el-button
              v-if="!DisabledBtn(suffix+'Delete')"
              class="delBtn"
              @click="handleDeleteCurrent"
            >{{ $t('UI.删除') }}</el-button>
            <el-button
              v-if="!DisabledBtn(suffix+'Edit')"
              class="saveBtn"
              @click="saveEdit"
              :loading="edit_loading"
            >{{ $t('UI.保存') }}</el-button>
          </div>
        </div>

        <div v-else class="empty-panel">
          <span>{{ $t('UI.暂无数据') }}</span>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.添加') }}</el-button>
        </div>

        <div class="pagination" v-if="TotalCount > searchData.PageSize">
          <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-size="searchData.PageSize" layout="total, prev, pager, next" :total="TotalCount"></el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
const NEW_TAB_NAME = '__new__';

export default {
  name: 'StorageUnit',
  data() {
    return {
      NEW_TAB_NAME,
      suffix: 'BAS.LogicalResource.',
      loadingCenter: false,
      activeTabId: '',
      isNewTab: false,
      edit_loading: false,
      ruleForm: {
        StorageUnitName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        Width: [
          { required: true, message: this.$t('UI.请填写宽度'), trigger: "change" }
        ],
        Height: [
          { required: true, message: this.$t('UI.请填写高度'), trigger: "change" }
        ],
        Depth: [
          { required: true, message: this.$t('UI.请填写深度'), trigger: "change" }
        ],
        StorageRowCount: [
          { required: true, message: this.$t('UI.请填写行数'), trigger: "change" }
        ],
        StorageColCount: [
          { required: true, message: this.$t('UI.请填写列数'), trigger: "change" }
        ],
      },
      formData: {},
      TotalCount: 0,
      tableData: [],
      loading: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20
      },
      getDetailStorageCell: [],
      StorageCellNames: {},
      StorageRowCount: 0,
      StorageColCount: 0,
      isHeBing: false,
      currentClickBlock: [],
      currentClickBlockObj: {},
      MergeCell: [],
      MergeCellNames: {}
    }
  },
  props: ["FilterId", "MaxHeight"],
  computed: {
    panelStyle() {
      const base = this.FilterId ? this.MaxHeight : this.$store.state.maxTableHeight;
      const height = this.FilterId ? base + 48 : base;
      return { height: height + 'px' };
    },
  },
  mounted() {
    this.getData();
  },
  methods: {
    getColLabel(indexCol) {
      return indexCol + 1;
    },
    getRowLabel(indexRow) {
      return this.StorageRowCount - indexRow;
    },
    getUnitNamePrefix() {
      return (this.formData.StorageUnitName || '').trim();
    },
    buildCellName(indexRow, indexCol) {
      const coord = this.getRowLabel(indexRow) + '-' + this.getColLabel(indexCol);
      const prefix = this.getUnitNamePrefix();
      return prefix ? prefix + '-' + coord : coord;
    },
    buildMergeCellName(item) {
      // 合并区域左下角：内部 maxY 为底边
      const coord = this.getRowLabel(item.maxY) + '-' + this.getColLabel(item.minX);
      const prefix = this.getUnitNamePrefix();
      return prefix ? prefix + '-' + coord : coord;
    },
    isCellCoveredByMerge(indexRow, indexCol) {
      return this.MergeCell.some(a =>
        a.minX <= indexCol && a.minY <= indexRow && a.maxX >= indexCol && a.maxY >= indexRow
      );
    },
    fillDefaultNames({ onlyEmpty = false, forceAll = false } = {}) {
      if (!this.StorageRowCount || !this.StorageColCount) {
        return;
      }
      const cellNames = { ...this.StorageCellNames };
      for (let i = 0; i < this.StorageRowCount; i++) {
        for (let j = 0; j < this.StorageColCount; j++) {
          if (this.isCellCoveredByMerge(i, j)) {
            continue;
          }
          const key = i + '-' + j;
          if (forceAll || !onlyEmpty || !this.isNameFilled(cellNames[key])) {
            cellNames[key] = this.buildCellName(i, j);
          }
        }
      }
      this.StorageCellNames = cellNames;

      if (this.MergeCell.length > 0) {
        const mergeNames = forceAll ? {} : { ...this.MergeCellNames };
        this.MergeCell.forEach(item => {
          const key = item.minY + '-' + item.minX + '-' + item.maxY + '-' + item.maxX;
          if (forceAll || !onlyEmpty || !this.isNameFilled(mergeNames[key])) {
            mergeNames[key] = this.buildMergeCellName(item);
          }
        });
        this.MergeCellNames = mergeNames;
      }
    },
    onUnitNameChange() {
      if (!this.getUnitNamePrefix() || !this.StorageRowCount || !this.StorageColCount) {
        return;
      }
      this.fillDefaultNames({ forceAll: true });
    },
    mapCellsToGrid(cells) {
      const merge = [];
      const cellNames = {};
      const mergeNames = {};
      (cells || []).forEach(cell => {
        const isSingle = cell.StorageTopIndex === cell.StorageBottomIndex
          && cell.StorageLeftIndex === cell.StorageRightIndex;
        if (isSingle) {
          cellNames[cell.StorageTopIndex + '-' + cell.StorageLeftIndex] = cell.StorageCellName;
        } else {
          merge.push({
            minY: cell.StorageTopIndex,
            minX: cell.StorageLeftIndex,
            maxY: cell.StorageBottomIndex,
            maxX: cell.StorageRightIndex,
          });
          mergeNames[cell.StorageTopIndex + '-' + cell.StorageLeftIndex + '-' + cell.StorageBottomIndex + '-' + cell.StorageRightIndex] = cell.StorageCellName;
        }
      });
      return { merge, cellNames, mergeNames };
    },
    findDetailCell(top, left, bottom, right) {
      return this.getDetailStorageCell.find(a =>
        a.StorageTopIndex === top && a.StorageLeftIndex === left
        && a.StorageBottomIndex === bottom && a.StorageRightIndex === right
      );
    },
    buildStorageCells() {
      const cells = []
      const storageUnitId = this.formData.StorageUnitId ? this.formData.StorageUnitId : 0
      if (!this.StorageRowCount || !this.StorageColCount) {
        return { error: this.$t('UI.请填写行数') }
      }
      for (let k = 0; k < this.MergeCell.length; k++) {
        const item = this.MergeCell[k]
        const mergeKey = item.minY + '-' + item.minX + '-' + item.maxY + '-' + item.maxX
        const name = (this.MergeCellNames[mergeKey] || '').trim()
        if (!name) {
          continue
        }
        const objCell = this.findDetailCell(item.minY, item.minX, item.maxY, item.maxX)
        cells.push({
          StorageCellId: objCell ? objCell.StorageCellId : 0,
          StorageUnitId: storageUnitId,
          StorageCellName: name,
          StorageTopIndex: item.minY,
          StorageLeftIndex: item.minX,
          StorageBottomIndex: item.maxY,
          StorageRightIndex: item.maxX,
        })
      }
      for (let i = 0; i < this.StorageRowCount; i++) {
        for (let j = 0; j < this.StorageColCount; j++) {
          const covered = this.MergeCell.some(a => a.minX <= j && a.minY <= i && a.maxX >= j && a.maxY >= i)
          if (!covered) {
            const name = (this.StorageCellNames[i + '-' + j] || '').trim()
            if (!name) {
              continue
            }
            const objCell = this.findDetailCell(i, j, i, j)
            cells.push({
              StorageCellId: objCell ? objCell.StorageCellId : 0,
              StorageUnitId: storageUnitId,
              StorageCellName: name,
              StorageTopIndex: i,
              StorageLeftIndex: j,
              StorageBottomIndex: i,
              StorageRightIndex: j,
            })
          }
        }
      }
      return { cells }
    },
    mapFormToDto(formData, cells) {
      return {
        StorageUnitId: formData.StorageUnitId,
        StorageZoneId: formData.StorageZoneId || this.FilterId,
        StorageUnitName: formData.StorageUnitName,
        StorageRowCount: formData.StorageRowCount,
        StorageColCount: formData.StorageColCount,
        Depth: formData.Depth,
        Width: formData.Width,
        Height: formData.Height,
        Memo: formData.Memo ? formData.Memo : '',
        StorageCell: cells,
      };
    },
    resetGridState() {
      this.MergeCell = [];
      this.MergeCellNames = {};
      this.StorageCellNames = {};
      this.getDetailStorageCell = [];
      this.currentClickBlock = [];
      this.currentClickBlockObj = {};
    },
    clearDetail() {
      this.formData = {};
      this.resetGridState();
      this.StorageRowCount = 0;
      this.StorageColCount = 0;
      this.isHeBing = false;
    },
    trimGridToSize() {
      this.MergeCell = this.MergeCell.filter(m =>
        m.maxY < this.StorageRowCount && m.maxX < this.StorageColCount
      );
      const mergeNames = {};
      this.MergeCell.forEach(item => {
        const key = item.minY + '-' + item.minX + '-' + item.maxY + '-' + item.maxX;
        if (this.MergeCellNames[key] !== undefined) {
          mergeNames[key] = this.MergeCellNames[key];
        }
      });
      this.MergeCellNames = mergeNames;
      const cellNames = {};
      Object.keys(this.StorageCellNames).forEach(key => {
        const parts = key.split('-');
        const row = parseInt(parts[0], 10);
        const col = parseInt(parts[1], 10);
        if (row < this.StorageRowCount && col < this.StorageColCount) {
          cellNames[key] = this.StorageCellNames[key];
        }
      });
      this.StorageCellNames = cellNames;
    },
    syncGridSize() {
      this.trimGridToSize();
    },
    getIsChecked(indexCol, indexRow) {
      if (this.currentClickBlockObj.minX == undefined) {
        return -1;
      }
      if (indexCol >= this.currentClickBlockObj.minX && indexRow >= this.currentClickBlockObj.minY && indexCol <= this.currentClickBlockObj.maxX && indexRow <= this.currentClickBlockObj.maxY) {
        return 1;
      }
      return -1;
    },
    actionCard(item, index) {
      this.MergeCell.splice(index, 1);
    },
    clickBlock(indexCol, indexRow) {
      if (this.currentClickBlock.length > 0 && this.currentClickBlock[0].x == indexCol && this.currentClickBlock[0].y == indexRow) {
        this.currentClickBlock = [];
      } else {
        if (this.currentClickBlock.length < 2) {
          this.currentClickBlock.push({ x: indexCol, y: indexRow });
        } else {
          this.currentClickBlock[1] = { x: indexCol, y: indexRow };
        }
      }
      if (this.currentClickBlock.length > 0) {
        let minX = this.currentClickBlock[0].x;
        let minY = this.currentClickBlock[0].y;
        let maxX = this.currentClickBlock[0].x;
        let maxY = this.currentClickBlock[0].y;
        this.currentClickBlock.forEach(a => {
          if (a.x < minX) minX = a.x;
          if (a.x > maxX) maxX = a.x;
          if (a.y < minY) minY = a.y;
          if (a.y > maxY) maxY = a.y;
        });
        this.currentClickBlockObj.minX = minX;
        this.currentClickBlockObj.minY = minY;
        this.currentClickBlockObj.maxX = maxX;
        this.currentClickBlockObj.maxY = maxY;
        this.MergeCell = this.MergeCell.filter(item =>
          !((this.currentClickBlockObj.minX <= item.maxX && item.minX <= this.currentClickBlockObj.maxX)
            && (this.currentClickBlockObj.minY <= item.maxY && item.minY <= this.currentClickBlockObj.maxY))
        );
      } else {
        this.currentClickBlockObj = {};
      }
    },
    getChoosedCardPosition(item) {
      let maxX = item.maxX;
      let maxY = item.maxY;
      // 列标已移至底部，top 不再为表头预留一行
      return {
        left: (item.minX + 1) * 100 + 4 * (item.minX + 1) + 12 + 'px',
        top: item.minY * 40 + 4 * item.minY + 12 + 'px',
        width: (maxX - item.minX) * 4 + (maxX - item.minX + 1) * 100 + 'px',
        height: (maxY - item.minY) * 4 + (maxY - item.minY + 1) * 40 + 'px',
        background: this.isHeBing ? "#b7bfcb" : "#ffffff"
      };
    },
    saveHeBing() {
      if (this.currentClickBlockObj.minX != undefined) {
        this.MergeCell.push({
          minX: this.currentClickBlockObj.minX,
          minY: this.currentClickBlockObj.minY,
          maxX: this.currentClickBlockObj.maxX,
          maxY: this.currentClickBlockObj.maxY,
        });
      }
      this.currentClickBlock = [];
      this.currentClickBlockObj = {};
    },
    doReset() {
      this.currentClickBlock = [];
      this.currentClickBlockObj = {};
      this.MergeCell = [];
      this.MergeCellNames = {};
    },
    heBing() {
      this.isHeBing = true;
    },
    quXiao() {
      this.isHeBing = false;
    },
    handleTabChange(name) {
      if (name === NEW_TAB_NAME) {
        this.loadNewTab();
        return;
      }
      this.isNewTab = false;
      this.isHeBing = false;
      this.getById(name);
    },
    isNameFilled(name) {
      return !!(name && String(name).trim());
    },
    resetCellData() {
      this.MergeCellNames = {};
      this.MergeCell = [];
      this.isHeBing = false;
      this.currentClickBlock = [];
      this.currentClickBlockObj = {};
      this.StorageCellNames = {};
      this.fillDefaultNames({ forceAll: true });
    },
    clearCellData() {
      this.StorageCellNames = {};
      this.MergeCellNames = {};
      this.MergeCell = [];
      this.isHeBing = false;
      this.currentClickBlock = [];
      this.currentClickBlockObj = {};
    },
    handleDeleteCurrent() {
      if (this.activeTabId === NEW_TAB_NAME || this.isNewTab) {
        this.isNewTab = false;
        if (this.tableData.length > 0) {
          this.activeTabId = String(this.tableData[0].StorageUnitId);
          this.handleTabChange(this.activeTabId);
        } else {
          this.activeTabId = '';
          this.clearDetail();
        }
        return;
      }
      const row = this.tableData.find(a => String(a.StorageUnitId) === this.activeTabId);
      if (!row) {
        return;
      }
      this.confirmDelete(row);
    },
    confirmDelete(row) {
      const doc = this;
      doc.$confirm(doc.$t("UI.此操作将永久删除该记录，是否继续?"), doc.$t("UI.提示"), {
        confirmButtonText: doc.$t("UI.继续"),
        cancelButtonText: doc.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        doc.$http.get("/api/FactoryModel/DeleteStorageUnitById", { id: row.StorageUnitId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            if (String(row.StorageUnitId) === doc.activeTabId) {
              doc.activeTabId = '';
            }
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => { });
    },
    loadNewTab() {
      this.isNewTab = true;
      this.isHeBing = false;
      this.formData = {
        StorageZoneId: this.FilterId,
        Memo: ""
      };
      this.resetGridState();
      this.StorageRowCount = 0;
      this.StorageColCount = 0;
      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.resetFields();
        }
      });
    },
    changeRowCount() {
      this.StorageRowCount = this.formData.StorageRowCount || 0;
      this.syncGridSize();
      this.fillDefaultNames({ onlyEmpty: true });
    },
    changeColCount() {
      this.StorageColCount = this.formData.StorageColCount || 0;
      this.syncGridSize();
      this.fillDefaultNames({ onlyEmpty: true });
    },
    getById(id) {
      this.resetGridState();
      this.loadingCenter = true;
      this.$http.get("/api/FactoryModel/GetStorageUnitById?id=" + id).then(res => {
        this.loadingCenter = false;
        if (res.status == 200) {
          let result = res.data;
          this.formData = result;
          this.formData.StorageZoneName = this.StorageZoneName;
          this.StorageRowCount = result.StorageRowCount;
          this.StorageColCount = result.StorageColCount;
          this.getDetailStorageCell = result.StorageCell || [];
          const grid = this.mapCellsToGrid(this.getDetailStorageCell);
          this.MergeCell = grid.merge;
          this.MergeCellNames = grid.mergeNames;
          this.StorageCellNames = grid.cellNames;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    resolveActiveTabAfterLoad() {
      if (this.isNewTab) {
        this.activeTabId = NEW_TAB_NAME;
        this.loadNewTab();
        return;
      }
      if (this.tableData.length === 0) {
        this.activeTabId = '';
        this.isNewTab = false;
        this.clearDetail();
        return;
      }
      const currentExists = this.tableData.some(a => String(a.StorageUnitId) === this.activeTabId);
      if (!this.activeTabId || !currentExists) {
        this.activeTabId = String(this.tableData[0].StorageUnitId);
      }
      this.handleTabChange(this.activeTabId);
    },
    getData() {
      var doc = this;
      doc.loading = true;
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        },
        filterConditions: [{
          FieldName: "StorageZoneId",
          FieldValues: [this.FilterId],
          Operator: "Equals"
        }]
      };
      this.$http.post("/api/FactoryModel/GetStorageUnitList", JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = res.data.TotalCount;
          doc.tableData = res.data.Collection;
          doc.resolveActiveTabAfterLoad();
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(validate => {
        if (!validate) {
          return;
        }
        const cellResult = this.buildStorageCells();
        if (cellResult.error) {
          doc.$message.warning(cellResult.error);
          return;
        }
        const payload = doc.mapFormToDto(doc.formData, cellResult.cells);
        const URL = payload.StorageUnitId
          ? "/api/FactoryModel/UpdateStorageUnit"
          : "/api/FactoryModel/CreateStorageUnit";
        if (this.edit_loading) {
          return;
        }
        this.edit_loading = true;
        this.$http.post(URL, JSON.stringify(payload)).then(res => {
          this.edit_loading = false;
          if (res.status == 200) {
            if (!payload.StorageUnitId) {
              const sortFilter = {
                filterConditions: [{
                  FieldName: "StorageUnitName",
                  FieldValues: [payload.StorageUnitName],
                  Operator: "Equals"
                }]
              };
              this.$http.post("/api/FactoryModel/GetStorageUnitList", JSON.stringify(sortFilter)).then(listRes => {
                if (listRes.status == 200) {
                  const result = listRes.data.Collection;
                  if (result.length > 0) {
                    this.isNewTab = false;
                    this.activeTabId = String(result[0].StorageUnitId);
                  }
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.getData();
                }
              });
            } else {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.getData();
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        }).catch(() => {
          this.edit_loading = false;
        });
      });
    },
    handleAdd() {
      this.isNewTab = true;
      this.activeTabId = NEW_TAB_NAME;
      this.loadNewTab();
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
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
  }
}
</script>
<style scoped>
.storage-unit-panel {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}
.storage-unit-panel > :deep(.search-toolbar) {
  flex-shrink: 0;
}
.tab-toolbar {
  flex-shrink: 0;
  margin-bottom: 8px;
}
.storage-unit-tabs {
  width: 100%;
}
:deep(.storage-unit-tabs .el-tabs__header) {
  margin-bottom: 0;
  padding-right: 0 !important;
}
:deep(.storage-unit-tabs .el-tabs__content) {
  display: none;
}
.detail-panel,
.empty-panel {
  flex: 1;
  min-height: 0;
}
.detail-panel {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  /* border: 1px solid #eaeaea; */
  border-radius: 4px;
  padding: 12px 12px 0;
}
.detail-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.form-section {
  flex-shrink: 0;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eaeaea;
}
.grid-section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.grid-toolbar {
  flex-shrink: 0;
  margin-bottom: 8px;
}
.detail-footer {
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding: 10px 0 12px;
  border-top: 1px solid #eaeaea;
  background: #fff;
}
.empty-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #999;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
}
.pagination {
  flex-shrink: 0;
}
.saveBtn,
.delBtn,
.resetBtn {
  min-width: 120px;
  width: auto;
  padding: 0 32px;
  height: 30px;
  text-align: center;
  line-height: 30px;
  border-radius: 15px;
  font-size: 15px;
  cursor: pointer;
}
.saveBtn {
  background-color: #dc3040;
  color: #fff;
  border: none;
}
.delBtn {
  background-color: #fff;
  color: #dc3040;
  border: 1px solid #dc3040;
}
.resetBtn {
  background-color: #fff;
  color: #606266;
  border: 1px solid #dcdfe6;
}
.row-col-out {
  flex: 1;
  min-height: 0;
  position: relative;
  overflow: auto;
  border: 1px dashed #e4e7ed;
  border-radius: 4px;
  background: #fafafa;
}
.row-col-container {
  position: relative;
  padding: 10px;
  margin: auto;
}
.row-item {
  position: relative;
  display: flex;
}
.col-item {
  position: relative;
  width: 100px;
  height: 40px;
  box-sizing: border-box;
  margin: 2px;
}
.col-item1 {
  background-color: #b7bfcb;
}
.col-item1[checked="1"] {
  background-color: #9cd552;
}
.cell-item {
  height: 100%;
}
.header-label {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-weight: bold;
  box-sizing: border-box;
  border: 1px solid #333;
}
.header0.header-label {
  background-color: #e7e7e7;
}
.header1.header-label {
  background-color: #ffd3d3;
}
.cell0 :deep(.el-input__wrapper) {
  height: 100%;
}
:deep(.cell0.el-input) {
  --el-input-border-color: #333;
  height: 100%;
}
:deep(.cell0.cell-filled.el-input) {
  --el-input-border-color: #67c23a;
  --el-input-hover-border-color: #67c23a;
  --el-input-focus-border-color: #67c23a;
}
:deep(.cell0.cell-filled .el-input__wrapper) {
  box-shadow: 0 0 0 1px #67c23a inset;
}
.choosed-block {
  position: absolute;
}
.active-btn {
  cursor: pointer;
}
</style>
