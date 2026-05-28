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
              <!-- <el-table-column :label="$t('UI.序号')">
                <template #default="{$index}">{{ $index + 1 }}</template>
              </el-table-column> -->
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
          <!-- , jumper -->
        </div>
        <div class="col-center" :style="{ height: (FilterId?MaxHeight:$store.state.maxTableHeight) + 38 + 48 + 'px' }" v-loading="loadingCenter">
          <el-button class="" @click="heBing" v-if="!isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.合并单元格') }}</el-button>
          <el-button class="" @click="quXiao" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.退出合并') }}</el-button>
          <span style="padding:0 10px" v-if="isHeBing">|</span>
          <el-button class="primary" @click="saveHeBing" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.保存合并项') }}</el-button>
          <el-button class="" @click="doReset" v-if="isHeBing" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.重置') }}</el-button>
          <div class="row-col-out" v-show="StorageRowCount&&StorageColCount">
            <div class="row-col-container" :style="{width:104*(StorageColCount+1)+'px'}">
              <!-- 列头 -->
              <div class="row-item">
                <div class="col-item" style="border: none;"></div><!-- 占位左上角的格子 -->
                <div class="col-item" v-for="(itemCol,indexCol) in StorageColCount" :key="indexCol">
                  <div class="cell-item">
                    <el-input class="header0" v-model="StorageColNames[indexCol]" :placeholder="$t('UI.列名称')" :clearable="false" :disabled="DisabledBtn(suffix+'Edit')"></el-input>
                  </div>
                </div>
              </div>
              <div class="row-item" v-for="(itemRow,indexRow) in StorageRowCount" :key="indexRow">
                <div class="col-item">
                  <el-input class="header1" v-model="StorageRowNames[indexRow]" :placeholder="$t('UI.行名称')" :clearable="false" :disabled="DisabledBtn(suffix+'Edit')"></el-input>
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
            <el-form-item :label="$t('UI.编码')" prop="StorageUnitCode">
              <el-input v-model="formData.StorageUnitCode" autocomplete="off" clearable :disabled="DisabledBtn(suffix+'Edit')"></el-input>
            </el-form-item>
            <el-form-item :label="$t('UI.名称')" prop="StorageUnitName">
              <el-input v-model="formData.StorageUnitName" autocomplete="off" clearable :disabled="DisabledBtn(suffix+'Edit')"></el-input>
            </el-form-item>
            <!-- <el-form-item label="宽度" prop="Width">
                  <el-input-number v-model="formData.Width" :precision="0"></el-input-number>
                </el-form-item>
                <el-form-item label="高度" prop="Height">
                  <el-input-number v-model="formData.Height" :precision="0"></el-input-number>
                </el-form-item>
                <el-form-item label="深度" prop="Depth">
                  <el-input-number v-model="formData.Depth" :precision="0"></el-input-number>
                </el-form-item> -->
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
      ColNum: "",
      StorageUnitCode: "",
      clickRowId: "",
      activeName: "first",
      showRightType: 1,//1 点击的“新建";2 点击的每一行;3 点击的每个格子
      edit_loading: false,
      ruleForm: {
        StorageUnitCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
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
      formData: {
      },
      TotalCount: 0,
      tableData: [],
      loading: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20
      },
      dataList: [],
      getDetailStorageRow: [],
      getDetailStorageCol: [],
      getDetailStorageCell: [],
      StorageColNames: {},
      StorageRowNames: {},
      StorageCellNames: {},
      StorageRowCount: 0,
      StorageColCount: 0,
      isHeBing: false,
      currentClickBlock: [], //当前点击的区域块
      currentClickBlockObj: {},
      MergeCell: [],
      MergeCellNames: []
    }
  },
  props: ["FilterId", "MaxHeight"],
  created() { },
  computed: {},
  mounted() {
    this.getData();
  },
  watch: {

  },
  methods: { //判断当前方块的颜色
    getIsChecked(indexCol, indexRow) {
      if (this.currentClickBlockObj.minX == undefined) {
        return -1
      }
      if (indexCol >= this.currentClickBlockObj.minX && indexRow >= this.currentClickBlockObj.minY && indexCol <= this.currentClickBlockObj.maxX && indexRow <= this.currentClickBlockObj.maxY) {
        return 1
      } else {
        return -1
      }
    },
    //点击已配置的卡片图片
    actionCard(item, index) {
      this.MergeCell.splice(index, 1)
    },
    //点击方块
    clickBlock(indexCol, indexRow) {
      if (this.currentClickBlock.length > 0 && this.currentClickBlock[0].x == indexCol && this.currentClickBlock[0].y == indexRow) {
        this.currentClickBlock = []
      } else {
        if (this.currentClickBlock.length < 2) {
          this.currentClickBlock.push({
            x: indexCol,
            y: indexRow
          })
        } else {
          this.currentClickBlock[1] = {
            x: indexCol,
            y: indexRow
          }
        }
      }
      if (this.currentClickBlock.length > 0) {
        let minX = this.currentClickBlock[0].x;
        let minY = this.currentClickBlock[0].y;
        let maxX = this.currentClickBlock[0].x;
        let maxY = this.currentClickBlock[0].y;
        this.currentClickBlock.forEach(a => {
          if (a.x < minX) {
            minX = a.x
          }
          if (a.x > maxX) {
            maxX = a.x
          }
          if (a.y < minY) {
            minY = a.y
          }
          if (a.y > maxY) {
            maxY = a.y
          }
        })
        this.currentClickBlockObj.minX = minX
        this.currentClickBlockObj.minY = minY
        this.currentClickBlockObj.maxX = maxX
        this.currentClickBlockObj.maxY = maxY
        let json = []
        this.MergeCell.forEach(item => {
          if ((this.currentClickBlockObj.minX <= item.maxX && item.minX <= this.currentClickBlockObj.maxX)
            && (this.currentClickBlockObj.minY <= item.maxY && item.minY <= this.currentClickBlockObj.maxY)) {
          } else {
            json.push(item)
          }
        })
        this.MergeCell = json
      } else {
        this.currentClickBlockObj = {}
      }
    },
    getChoosedCardPosition(item) {
      let minX = item.minX
      let minY = item.minY
      let maxX = item.maxX
      let maxY = item.maxY
      let left = (item.minX + 1) * 100 + 4 * (item.minX + 1) + 12 + 'px'
      let top = (item.minY + 1) * 40 + 4 * (item.minY + 1) + 12 + 'px'
      let width = (maxX - minX) * 4 + (maxX - minX + 1) * 100 + 'px'
      let height = (maxY - minY) * 4 + (maxY - minY + 1) * 40 + 'px'
      return {
        left: left,
        top: top,
        width: width,
        height: height,
        background: this.isHeBing ? "#b7bfcb" : "#ffffff"
      }
    },
    //保存合并项
    saveHeBing() {
      if (this.currentClickBlockObj.minX == undefined) {
        //
      } else {
        let obj = {
          minX: this.currentClickBlockObj.minX,
          minY: this.currentClickBlockObj.minY,
          maxX: this.currentClickBlockObj.maxX,
          maxY: this.currentClickBlockObj.maxY,
        }
        this.MergeCell.push(obj)
      }
      this.currentClickBlock = []
      this.currentClickBlockObj = {}
    },
    //重置
    doReset() {
      this.currentClickBlock = []
      this.currentClickBlockObj = {}
      this.MergeCell = []
    },
    heBing() {
      this.isHeBing = true
    },
    quXiao() {
      this.isHeBing = false
    },
    rowClass({ row }) {
      if (this.clickRowId == row.StorageUnitId) {
        return 'currentRow'
      } else {
        return ""
      }
    },
    rowClick(row) {
      this.clickRowId = row.StorageUnitId
      this.isHeBing = false
      this.getById(row.StorageUnitId)
    },
    //货架行数
    changeRowCount() {
      this.StorageRowCount = this.formData.StorageRowCount
      for (let i = 0; i < this.StorageRowCount; i++) {
        if (!this.StorageRowNames[i]) {
          this.StorageRowNames[i] = i + 1
        }
      }
    },
    //货架行数
    changeColCount() {
      this.StorageColCount = this.formData.StorageColCount
      let arr = this.generateAllExcelColumns(this.StorageColCount)
      for (let i = 0; i < this.StorageColCount; i++) {
        if (!this.StorageColNames[i]) {
          this.StorageColNames[i] = arr[i]
        }
      }
    },
    generateAllExcelColumns(maxNum) {
      const columns = [];
      for (let i = 1; i <= maxNum; i++) {
        columns.push(this.convertToExcelColumn(i));
      }
      return columns;
    },
    convertToExcelColumn(num) {
      let result = '';
      while (num > 0) {
        // Excel列编号是从1开始的，所以我们需要减去1
        let remainder = (num - 1) % 26;
        result = String.fromCharCode(remainder + 65) + result;
        num = Math.floor((num - 1) / 26);
      }
      return result;
    },
    getById(id) {
      this.StorageUnitCode = ""
      this.ColNum = []
      this.dataList = []
      this.MergeCell = []
      this.MergeCellNames = []
      this.showRightType = 1
      this.loadingCenter = true
      this.$http.get("/api/FactoryModel/GetStorageUnitById?id=" + id).then(res => {
        this.loadingCenter = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.formData = result
          this.formData.StorageZoneName = this.StorageZoneName
          this.StorageRowCount = result.StorageRowCount
          this.StorageColCount = result.StorageColCount
          this.getDetailStorageRow = result.StorageRow
          this.getDetailStorageCol = result.StorageCol
          this.getDetailStorageCell = result.StorageCell
          result.StorageCol.forEach(a => {
            this.StorageColNames[a.StorageColIndex - 1] = a.StorageColName
          })
          result.StorageRow.forEach(a => {
            this.StorageRowNames[a.StorageRowIndex - 1] = a.StorageRowName
          })
          let merge = []
          result.StorageCell.forEach(a => {
            if (a.StorageRowIndexBegin == a.StorageRowIndexEnd && a.StorageColIndexBegin == a.StorageColIndexEnd) {
              this.StorageCellNames[(a.StorageRowIndexBegin - 1) + "-" + (a.StorageColIndexBegin - 1)] = a.StorageCellName
            } else {
              merge.push({
                minY: a.StorageRowIndexBegin - 1,
                minX: a.StorageColIndexBegin - 1,
                maxY: a.StorageRowIndexEnd - 1,
                maxX: a.StorageColIndexEnd - 1
              })
              this.MergeCellNames[(a.StorageRowIndexBegin - 1) + "-" + (a.StorageColIndexBegin - 1) + "-" + (a.StorageRowIndexEnd - 1) + "-" + (a.StorageColIndexEnd - 1)] = a.StorageCellName
            }
          })
          this.MergeCell = merge
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    getData: function () {
      //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var doc = this;
      doc.loading = true;
      var url = "/api/FactoryModel/GetStorageUnitList";
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      filters.push({
        FieldName: "StorageZoneId",
        FieldValues: [this.FilterId],
        Operator: "Equals"
      });

      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          doc.tableData = JSON.parse(res.data).Collection;
          if (doc.tableData.length > 0 && !this.clickRowId) {
            this.rowClick(doc.tableData[0])
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    handleDelete(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/FactoryModel/DeleteStorageUnitById";
        doc.$http.get(url, { id: row.StorageUnitId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            if (row.StorageUnitId == doc.clickRowId) {
              doc.clickRowId = ""
              doc.formData = {}
            }
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //保存
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(validate => {
        if (validate) {
          let formDataStorageRow = []
          let formDataStorageCol = []
          let formDataStorageCell = []
          for (let i = 0; i < this.StorageRowCount; i++) {
            if (!this.StorageRowNames[i]) { // 验证行名称必填
              doc.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行，请填写行名称'));
              return
            }
            formDataStorageRow.push({
              StorageRowId: this.getDetailStorageRow[i] ? this.getDetailStorageRow[i].StorageRowId : 0,
              StorageUnitId: this.formData.StorageUnitId ? this.formData.StorageUnitId : 0,
              StorageRowName: this.StorageRowNames[i],
              StorageRowIndex: i + 1
            })
          }
          for (let j = 0; j < this.StorageColCount; j++) {
            if (!this.StorageColNames[j]) { //验证列名称必填
              doc.$message.warning(this.$t('UI.第') + (j + 1) + this.$t('UI.列，请填写列名称'));
              return
            }
            formDataStorageCol.push({
              StorageColId: this.getDetailStorageCol[j] ? this.getDetailStorageCol[j].StorageColId : 0,
              StorageUnitId: this.formData.StorageUnitId ? this.formData.StorageUnitId : 0,
              StorageColName: this.StorageColNames[j],
              StorageColIndex: j + 1
            })
          }
          for (let k = 0; k < this.MergeCell.length; k++) {
            if (!this.MergeCellNames[this.MergeCell[k].minY + '-' + this.MergeCell[k].minX + '-' + this.MergeCell[k].maxY + '-' + this.MergeCell[k].maxX]) { // 验证合并单元格名称必填
              doc.$message.warning(this.$t('UI.第') + (this.MergeCell[k].minY + 1) + this.$t('UI.行，第') + (this.MergeCell[k].minX + 1) + this.$t('UI.列，请填写单元格名称'));
              return
            }
            let objCell = this.getDetailStorageCell.find(a => {
              return a.StorageRowIndexBegin == (this.MergeCell[k].minY + 1) && a.StorageColIndexBegin == (this.MergeCell[k].minX + 1) && a.StorageRowIndexEnd == (this.MergeCell[k].maxY + 1) && a.StorageColIndexEnd == (this.MergeCell[k].maxX + 1)
            })
            formDataStorageCell.push({
              StorageCellId: objCell ? objCell.StorageCellId : 0,
              StorageUnitId: this.formData.StorageUnitId ? this.formData.StorageUnitId : 0,
              StorageCellName: this.MergeCellNames[this.MergeCell[k].minY + '-' + this.MergeCell[k].minX + '-' + this.MergeCell[k].maxY + '-' + this.MergeCell[k].maxX],
              StorageRowIndexBegin: this.MergeCell[k].minY + 1,
              StorageColIndexBegin: this.MergeCell[k].minX + 1,
              StorageRowIndexEnd: this.MergeCell[k].maxY + 1,
              StorageColIndexEnd: this.MergeCell[k].maxX + 1
            })
          }
          for (let i = 0; i < this.StorageRowCount; i++) {
            for (let j = 0; j < this.StorageColCount; j++) {
              let arr = this.MergeCell.filter(a => { return a.minX <= j && a.minY <= i && a.maxX >= j && a.maxY >= i })
              if (arr.length == 0) {
                if (!this.StorageCellNames[i + '-' + j]) { //验证单元格名称必填
                  doc.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行，第') + (j + 1) + this.$t('UI.列，请填写单元格名称'));
                  return
                }
                let objCell = this.getDetailStorageCell.find(a => {
                  return a.StorageRowIndexBegin == (i + 1) && a.StorageColIndexBegin == (j + 1) && a.StorageRowIndexEnd == (i + 1) && a.StorageColIndexEnd == (j + 1)
                })
                formDataStorageCell.push({
                  StorageCellId: objCell ? objCell.StorageCellId : 0,
                  StorageUnitId: this.formData.StorageUnitId ? this.formData.StorageUnitId : 0,
                  StorageCellName: this.StorageCellNames[i + '-' + j],
                  StorageRowIndexBegin: i + 1,
                  StorageColIndexBegin: j + 1,
                  StorageRowIndexEnd: i + 1,
                  StorageColIndexEnd: j + 1
                })
              }
            }
          }
          this.formData.StorageRow = formDataStorageRow
          this.formData.StorageCol = formDataStorageCol
          this.formData.StorageCell = formDataStorageCell
          this.formData.StorageZoneId = this.FilterId
          this.formData.Memo = this.formData.Memo ? this.formData.Memo : ""
          // console.log(this.formData)
          // return
          let URL = this.formData.StorageUnitId
            ? "/api/FactoryModel/UpdateStorageUnit"
            : "/api/FactoryModel/CreateStorageUnit";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            this.edit_loading = false;
            if (res.status == 200) {
              if (!this.formData.StorageUnitId) {
                var url = "/api/FactoryModel/GetStorageUnitList";
                var sortFilter = {}
                var filters = [];
                filters.push({
                  FieldName: "StorageUnitCode",
                  FieldValues: [this.formData.StorageUnitCode],
                  Operator: "Equals"
                });
                sortFilter.filterConditions = filters;
                this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
                  if (res.status == 200) {
                    let result = JSON.parse(res.data).Collection;
                    if (result.length > 0) {
                      this.clickRowId = result[0].StorageUnitId
                    }
                    doc.$message.success(doc.$t("UI.保存成功"));
                    doc.editVisible = false;
                    doc.getData();
                  }
                });
              } else {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.editVisible = false;
                doc.getData();
              }
            } else {
              doc.$message.error(this.resMessage(res));
            }
          }).catch(() => {
            this.edit_loading = false;
          });
        }
      });
    },
    handleAdd() {
      this.$nextTick(function () {
        this.formData = {
          StorageZoneId: this.FilterId,
          Memo: ""
        }
        this.MergeCell = []
        this.getDetailStorageRow = []
        this.getDetailStorageCol = []
        this.getDetailStorageCell = []
        this.StorageColNames = {}
        this.StorageRowNames = {}
        this.StorageCellNames = {}
        this.StorageRowCount = 0
        this.StorageColCount = 0
        this.dataList = []
        this.showRightType = 1
        this.clickRowId = ""
        this.$refs.form.resetFields();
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
    // 编辑操作
    handleEdit(index, row) {
      this.editVisible = true;
      this.formData = JSON.parse(JSON.stringify(row));
    },

    //搜索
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
  /* width: calc((100% - 40px) / 5 * 1); */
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
  /* width: calc((100% - 40px) / 5 * 1); */
  width: 200px;
}
:deep(.currentRow) {
  position: relative;
  background-color: var(--el-table-current-row-bg-color);
}
/* >>> .currentRow td:first-child:before {
  position: absolute;
  content: "";
  width: 4px;

  left: 0;
  top: 0;
  bottom: 0;
  background-color: #b7bfcb;
} */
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
  /* border: 1px solid #333; */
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
.header0 :deep(.el-input__wrapper) {
  background-color: #e7e7e7 !important;
  height: 100%;
}

.header1 >>> .el-input__wrapper {
  background-color: #ffd3d3 !important;
  height: 100%;
}
.cell0 :deep(.el-input__wrapper) {
  height: 100%;
}
:deep(.header1.el-input),
:deep(.header0.el-input),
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

