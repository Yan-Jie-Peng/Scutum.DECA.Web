<template>
  <div v-dialogDrag>
    <div :class="FilterId?'':'container'">
      <div class="row-container">
        <div class="col-left">
          <SearchToolbar :title="$t('UI.存储单元')" :show-quick="false" :show-query="false" @refresh="refreshSearch">
            <template #actions>
              <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.添加') }}</el-button>
            </template>
          </SearchToolbar>
          <div class="table-main" :style="{ height: (FilterId?MaxHeight:$store.state.maxTableHeight) + 'px' }">
            <el-table :height="FilterId?MaxHeight:$store.state.maxTableHeight" :data="tableData" border ref="multipleTableMain" header-cell-class-name="table-header" v-loading="loading" @row-click="rowClick" :row-class-name="rowClass">
              <el-table-column prop="StorageUnitName" :label="$t('UI.名称')">
              </el-table-column>
              <el-table-column :label="$t('UI.操作')" width="60" align="center">
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="top">
                    <el-button circle class="itemBtn" icon="el-icon-delete" @click.stop="handleDelete(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="pagination">
            <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-size="searchData.PageSize" layout="total, prev, pager, next" :total="TotalCount"></el-pagination>
          </div>
        </div>
        <div class="col-center" :style="{ height: (FilterId?MaxHeight:$store.state.maxTableHeight) + 38 + 48 + 'px' }" v-loading="loadingCenter">
          <el-button class="" @click="heBing" v-if="!isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.合并单元格') }}</el-button>
          <el-button class="" @click="quXiao" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.退出合并') }}</el-button>
          <span style="padding:0 10px" v-if="isHeBing">|</span>
          <el-button class="primary" @click="saveHeBing" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.保存合并项') }}</el-button>
          <el-button class="" @click="doReset" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.重置') }}</el-button>
          <div class="row-col-out" v-show="StorageRowCount&&StorageColCount">
            <div class="row-col-container" :style="{width:104*(StorageColCount+1)+'px'}">
              <div class="row-item">
                <div class="col-item" style="border: none;"></div>
                <div class="col-item" v-for="(itemCol,indexCol) in StorageColCount" :key="'col-'+indexCol">
                  <div class="cell-item header-label header0">{{ getColLabel(indexCol) }}</div>
                </div>
              </div>
              <div class="row-item" v-for="(itemRow,indexRow) in StorageRowCount" :key="indexRow">
                <div class="col-item">
                  <div class="cell-item header-label header1">{{ indexRow + 1 }}</div>
                </div>
                <template v-if="!isHeBing">
                  <div class="col-item" v-for="(itemCol,indexCol) in StorageColCount" :key="indexRow+'-'+indexCol">
                    <div class="cell-item">
                      <el-input class="cell0" v-model="StorageCellNames[indexRow+'-'+indexCol]" :placeholder="$t('UI.单元格名称')" :disabled="DisabledBtn(suffix+'Edit')"></el-input>
                    </div>
                  </div>
                </template>
                <template v-else>
                  <div class="col-item col-item1" v-for="(itemCol,indexCol) in StorageColCount" :key="indexRow+'-'+indexCol" :checked="getIsChecked(indexCol,indexRow)" @click="clickBlock(indexCol,indexRow)">
                  </div>
                </template>
              </div>
              <template v-if="!isHeBing">
                <div v-for="(item,index) in MergeCell" :key="'-'+index" class="choosed-block active-btn" :style="getChoosedCardPosition(item)">
                  <el-input class="cell0" v-model="MergeCellNames[item.minY+'-'+item.minX+'-'+item.maxY+'-'+item.maxX]" :placeholder="$t('UI.单元格名称')" :disabled="DisabledBtn(suffix+'Edit')"></el-input>
                </div>
              </template>
              <template v-else>
                <div v-for="(item,index) in MergeCell" :key="'-'+index" class="choosed-block active-btn" :style="getChoosedCardPosition(item)" @click="actionCard(item,index)">
                </div>
              </template>
            </div>
          </div>
        </div>
        <div class="col-right">
          <SearchToolbar :title="formData.StorageUnitId ? $t('UI.编辑') : $t('UI.添加')" :show-quick="false" :show-query="false" :show-refresh="false"></SearchToolbar>
          <el-form ref="form" :model="formData" label-width="72px" :rules="ruleForm" style="margin-top:10px">
            <el-form-item :label="$t('UI.名称')" prop="StorageUnitName">
              <el-input v-model="formData.StorageUnitName" autocomplete="off" clearable :disabled="DisabledBtn(suffix+'Edit')"></el-input>
            </el-form-item>
            <el-form-item :label="$t('UI.宽度')" prop="Width">
              <el-input-number v-model="formData.Width" :min="0" :precision="6" :disabled="DisabledBtn(suffix+'Edit')" style="width:100%"></el-input-number>
            </el-form-item>
            <el-form-item :label="$t('UI.高度')" prop="Height">
              <el-input-number v-model="formData.Height" :min="0" :precision="6" :disabled="DisabledBtn(suffix+'Edit')" style="width:100%"></el-input-number>
            </el-form-item>
            <el-form-item :label="$t('UI.长度')" prop="Depth">
              <el-input-number v-model="formData.Depth" :min="0" :precision="6" :disabled="DisabledBtn(suffix+'Edit')" style="width:100%"></el-input-number>
            </el-form-item>
            <el-form-item :label="$t('UI.行数')" prop="StorageRowCount">
              <el-input-number :min="1" :max="1000" v-model="formData.StorageRowCount" @change="changeRowCount" :precision="0" :disabled="DisabledBtn(suffix+'Edit')"></el-input-number>
            </el-form-item>
            <el-form-item :label="$t('UI.列数')" prop="StorageColCount">
              <el-input-number :min="1" :max="1000" v-model="formData.StorageColCount" @change="changeColCount" :precision="0" :disabled="DisabledBtn(suffix+'Edit')"></el-input-number>
            </el-form-item>
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="DisabledBtn(suffix+'Edit')"></el-input>
            </el-form-item>
            <el-button class="saveBtn" @click="saveEdit" :loading="edit_loading" v-if="!DisabledBtn(suffix+'Edit')">{{ $t('UI.保存') }}</el-button>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: 'StorageUnit',
  data() {
    return {
      suffix: 'BAS.PhysicalModel.',
      loadingCenter: false,
      clickRowId: "",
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
      editVisible: false,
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
  mounted() {
    this.getData();
  },
  methods: {
    getColLabel(indexCol) {
      return this.convertToExcelColumn(indexCol + 1);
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
      const cells = [];
      const storageUnitId = this.formData.StorageUnitId ? this.formData.StorageUnitId : 0;
      if (!this.StorageRowCount || !this.StorageColCount) {
        return { error: this.$t('UI.请填写行数') };
      }
      for (let k = 0; k < this.MergeCell.length; k++) {
        const item = this.MergeCell[k];
        const mergeKey = item.minY + '-' + item.minX + '-' + item.maxY + '-' + item.maxX;
        const name = this.MergeCellNames[mergeKey];
        if (!name) {
          return {
            error: this.$t('UI.第') + (item.minY + 1) + this.$t('UI.行，第') + (item.minX + 1) + this.$t('UI.列，请填写单元格名称')
          };
        }
        const objCell = this.findDetailCell(item.minY, item.minX, item.maxY, item.maxX);
        cells.push({
          StorageCellId: objCell ? objCell.StorageCellId : 0,
          StorageUnitId: storageUnitId,
          StorageCellName: name,
          StorageTopIndex: item.minY,
          StorageLeftIndex: item.minX,
          StorageBottomIndex: item.maxY,
          StorageRightIndex: item.maxX,
        });
      }
      for (let i = 0; i < this.StorageRowCount; i++) {
        for (let j = 0; j < this.StorageColCount; j++) {
          const covered = this.MergeCell.some(a => a.minX <= j && a.minY <= i && a.maxX >= j && a.maxY >= i);
          if (!covered) {
            const name = this.StorageCellNames[i + '-' + j];
            if (!name) {
              return {
                error: this.$t('UI.第') + (i + 1) + this.$t('UI.行，第') + (j + 1) + this.$t('UI.列，请填写单元格名称')
              };
            }
            const objCell = this.findDetailCell(i, j, i, j);
            cells.push({
              StorageCellId: objCell ? objCell.StorageCellId : 0,
              StorageUnitId: storageUnitId,
              StorageCellName: name,
              StorageTopIndex: i,
              StorageLeftIndex: j,
              StorageBottomIndex: i,
              StorageRightIndex: j,
            });
          }
        }
      }
      return { cells };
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
      return {
        left: (item.minX + 1) * 100 + 4 * (item.minX + 1) + 12 + 'px',
        top: (item.minY + 1) * 40 + 4 * (item.minY + 1) + 12 + 'px',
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
    rowClass({ row }) {
      return this.clickRowId == row.StorageUnitId ? 'currentRow' : "";
    },
    rowClick(row) {
      this.clickRowId = row.StorageUnitId;
      this.isHeBing = false;
      this.getById(row.StorageUnitId);
    },
    changeRowCount() {
      this.StorageRowCount = this.formData.StorageRowCount || 0;
      this.trimGridToSize();
    },
    changeColCount() {
      this.StorageColCount = this.formData.StorageColCount || 0;
      this.trimGridToSize();
    },
    convertToExcelColumn(num) {
      let result = '';
      while (num > 0) {
        let remainder = (num - 1) % 26;
        result = String.fromCharCode(remainder + 65) + result;
        num = Math.floor((num - 1) / 26);
      }
      return result;
    },
    getById(id) {
      this.resetGridState();
      this.loadingCenter = true;
      this.$http.get("/api/FactoryModel/GetStorageUnitById?id=" + id).then(res => {
        this.loadingCenter = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data);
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
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          doc.tableData = JSON.parse(res.data).Collection;
          if (doc.tableData.length > 0 && !this.clickRowId) {
            this.rowClick(doc.tableData[0]);
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    handleDelete(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/FactoryModel/DeleteStorageUnitById", { id: row.StorageUnitId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            if (row.StorageUnitId == doc.clickRowId) {
              doc.clickRowId = "";
              doc.formData = {};
              doc.resetGridState();
              doc.StorageRowCount = 0;
              doc.StorageColCount = 0;
            }
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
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
                  const result = JSON.parse(listRes.data).Collection;
                  if (result.length > 0) {
                    this.clickRowId = result[0].StorageUnitId;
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
      this.$nextTick(function () {
        this.formData = {
          StorageZoneId: this.FilterId,
          Memo: ""
        };
        this.resetGridState();
        this.StorageRowCount = 0;
        this.StorageColCount = 0;
        this.clickRowId = "";
        this.isHeBing = false;
        this.$refs.form.resetFields();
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
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
  }
}
</script>
<style scoped>
:deep(.el-tabs__header) {
  padding-right: 0 !important;
}
.saveBtn {
  width: calc(100% - 72px);
  height: 30px;
  text-align: center;
  line-height: 30px;
  background-color: #dc3040;
  border-radius: 15px;
  color: #fff;
  font-size: 15px;
  cursor: pointer;
  margin-top: 10px;
  float: left;
  margin-left: 72px;
  border: none;
}
.row-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
}
.col-left {
  position: relative;
  height: 100%;
  width: 200px;
}
.col-center {
  position: relative;
  height: 100%;
  width: calc((100% - 40px - 200px - 200px));
  box-sizing: border-box;
  overflow: auto;
}
.col-right {
  position: relative;
  height: 100%;
  width: 200px;
}
:deep(.currentRow) {
  position: relative;
  background-color: var(--el-table-current-row-bg-color);
}
.row-col-out {
  position: relative;
  overflow: auto;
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
.choosed-block {
  position: absolute;
}
.active-btn {
  cursor: pointer;
}
</style>
