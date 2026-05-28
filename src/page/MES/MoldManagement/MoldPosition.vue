<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="row-container">
        <div class="col-left">
          <div class="t-search-box">
            <div class="t-search-input-box t-search-input-box-2-btn ">
              <el-button @click="handleAdd">{{ $t('UI.添加') }}</el-button>
              <!-- <el-row class="t-search-container">
                <div class="t-search-out2">
                  <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
                </div>
                <div class="t-refresh-out" @click="refreshSearch">
                  查询
                </div>
              </el-row> -->
            </div>
          </div>
          <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
            <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTableMain" header-cell-class-name="table-header" v-loading="loading" @row-click="rowClick" :row-class-name="rowClass">
              <el-table-column :label="$t('UI.序号')">
                <template #default="{$index}">{{ $index + 1 }}</template>
              </el-table-column>
              <el-table-column prop="MoldShelvesCode" :label="$t('UI.名称')">
              </el-table-column>
              <el-table-column :label="$t('UI.操作')" width="60" align="center" fixed="right">
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="top">
                    <el-button circle class="itemBtn" icon="el-icon-delete" @click.stop="handleDelete(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="pagination">
            <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-size="searchData.PageSize" layout="total, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
          </div>
        </div>
        <div class="col-center" v-loading="loadingCenter">
          <div class="canvas-container">
            <div class="table-out" v-if="displayTable">
              <el-table v-for="(item0,index0) in dataList" :key="index0" border @header-dragend="(newWidth,oldWidth,column)=>handleHeaderDragend(newWidth,oldWidth,column, item0,index0)" style="width:100%" :header-row-class-name="headerRowClass" :header-cell-class-name="(val)=>headerCellClass(val, item0,index0)" :header-cell-style="headerCellStyle" @header-click="(val)=>headerClick(val, item0,index0)">
                <el-table-column v-for="(column0,columnIndex0) in item0.columnConfig" :key="columnIndex0+'-'" :label="column0.label" :prop="column0.property" :width="column0.Width">
                  <!-- 使用具名插槽来自定义 category_id 列的显示 -->
                  <template #header="{column,$index}">
                    {{column0.MoldPositionCode}}
                  </template>
                </el-table-column>
              </el-table>
            </div>

          </div>
        </div>
        <div class="col-right">
          <el-form ref="form" :model="formData" label-width="72px" :rules="ruleForm">
            <el-tabs v-model="activeName">
              <el-tab-pane :label="$t('UI.模具货架')" name="first" key="模具货架">
                <el-form-item :label="$t('UI.名称')" prop="MoldShelvesCode">
                  <el-input v-model="formData.MoldShelvesCode" autocomplete="off"></el-input>
                </el-form-item>
                <el-form-item :label="$t('UI.行数')" prop="RowCount">
                  <el-input-number :min="1" :max="200" v-model="formData.RowCount" @change="changeNumRow" :precision="0"></el-input-number>
                </el-form-item>
              </el-tab-pane>
            </el-tabs>
            <el-tabs v-model="activeName" v-if="showRightType==2||showRightType==3">
              <el-tab-pane :label="$t('UI.每行数量')" name="first">
                <el-form-item :label="$t('UI.数量')">
                  <el-input-number :min="1" :max="200" v-model="ColNum" :precision="0" @change="changeNumCol"></el-input-number>
                </el-form-item>
              </el-tab-pane>
            </el-tabs>
            <el-tabs v-model="activeName" v-if="showRightType==3">
              <el-tab-pane :label="$t('UI.位置编码')" name="first">
                <el-form-item :label="$t('UI.编码')">
                  <el-input v-model="MoldPositionCode" @change="changeBlockCode"></el-input>
                </el-form-item>
              </el-tab-pane>
            </el-tabs>

            <el-button class="saveBtn" @click="saveEdit" :loading="edit_loading">{{ $t('UI.保存') }}</el-button>

          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MoldPosition',
  data() {
    return {
      suffix: 'MLD.MoldPosition.',
      loadingCenter: false,
      ColNum: "",
      MoldPositionCode: "",
      clickRowId: "",
      activeName: "first",
      showRightType: 1,//1 点击的“新建";2 点击的每一行;3 点击的每个格子
      edit_loading: false,
      ruleForm: {

        MoldShelvesCode: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        RowCount: [
          { required: true, message: this.$t('UI.请填写行数'), trigger: "change" }
        ],
      },
      editVisible: false,
      formData: {
      },
      TotalCount: 0,
      tableData: [],
      loading: false,
      optionData0: [

      ],
      searchData: {
        optionValue: "MoldPositionCode", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
      tableData1: [],
      dataList: [{
        columnConfig: [{
          MoldPositionId: 1,
          MoldPositionCode: "1-1",
          WidthPercent: 100,
          Width: 100
        }, {
          MoldPositionId: 2,
          MoldPositionCode: "1-2",
          WidthPercent: 100,
          Width: 100
        }]
      }, {
        columnConfig: [{
          MoldPositionId: 3,
          MoldPositionCode: "2-1",
          WidthPercent: 100,
          Width: 100
        }, {
          MoldPositionId: 4,
          MoldPositionCode: "2-2",
          WidthPercent: 100,
          Width: 100
        }]
      }],
      MoldPositionLineNumLast: "",
      rowHeight: 0,
      clickBlockRow: -1,
      clickBlockCol: -1,
      displayTable: true
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.InitData();
  },
  watch: {

  },
  methods: {
    setCss() {
      let HH = document.querySelector(".canvas-container").offsetHeight
      let rowH = HH / this.dataList.length
      this.rowHeight = rowH
    },
    // 表头行的 className 的回调方法
    headerRowClass(row, index) {
      return "table-header0"
    },
    //表头单元格的 className 的回调方法
    headerCellClass(cell, item0, index0) {
      if (this.clickBlockRow == index0 && this.clickBlockCol == cell.columnIndex) {
        return "table-header-cell0 table-header-cell1"
      } else {
        return "table-header-cell0"

      }
    },
    headerCellStyle() {
      let h = this.rowHeight - 2 > 150 ? 150 : this.rowHeight - 2//最高不超过150
      return {
        height: h + 'px',
      }
    },
    //点击
    headerClick(column, item0, index0) {
      let ColumnIndex = column.getColumnIndex()
      this.clickBlockRow = index0//点击的行数
      this.clickBlockCol = ColumnIndex//点击的列数
      this.ColNum = item0.columnConfig.length
      this.MoldPositionCode = this.dataList[this.clickBlockRow].columnConfig[this.clickBlockCol].MoldPositionCode
      this.showRightType = 3
    },
    handleHeaderDragend(newWidth, oldWidth, column, item0, index0) {
      let canvasWidth = document.querySelector(".canvas-container").offsetWidth
      let ColumnIndex = column.getColumnIndex()
      if (ColumnIndex >= this.dataList[index0].columnConfig.length - 1) {//拖动的最后一列
        ///
      } else {//拖动的不是最后一列
        let PercentAll = this.dataList[index0].columnConfig[ColumnIndex].WidthPercent + this.dataList[index0].columnConfig[ColumnIndex + 1].WidthPercent
        //当前拖动的这一列的新的宽比
        this.dataList[index0].columnConfig[ColumnIndex].WidthPercent = newWidth / canvasWidth * 100
        //当前拖动的这一列的右侧一个列的新的宽比
        let Percent1 = PercentAll - newWidth / canvasWidth * 100
        this.dataList[index0].columnConfig[ColumnIndex + 1].WidthPercent = Percent1
      }

      this.dataList[index0].columnConfig.forEach(a => {
        a.Width = canvasWidth * a.WidthPercent / 100
      })
      this.displayTable = false
      this.$nextTick(function () {
        this.displayTable = true
      })
    },
    rowClass({ row }) {
      if (this.clickRowId == row.MoldShelvesId) {
        return 'currentRow'
      } else {
        return ""
      }
    },
    rowClick(row) {
      this.clickRowId = row.MoldShelvesId
      this.showRightType = 1
      this.getById(row.MoldShelvesId)
    },
    //货架行数
    changeNumRow() {
      let dataLength = this.dataList.length
      if (dataLength == 0) {
        for (let n = 0; n < this.formData.RowCount; n++) {
          this.dataList.push({
            columnConfig: [{
              Width: document.querySelector(".canvas-container").offsetWidth,
              WidthPercent: 100
            }]
          })
        }
      } else if (this.formData.RowCount > dataLength) {
        let num = this.formData.RowCount - dataLength
        for (let n = 0; n < num; n++) {
          this.dataList.push({
            columnConfig: [{
              Width: document.querySelector(".canvas-container").offsetWidth,
              WidthPercent: 100
            }]
          })
        }
      } else if (this.formData.RowCount < dataLength) {
        this.dataList.splice(this.formData.RowCount, dataLength - this.formData.RowCount)
      }
      if (this.formData.RowCount < this.clickBlockRow + 1) {
        this.clickBlockCol = 0
        this.clickBlockRow = this.formData.RowCount - 1
        this.MoldPositionCode = this.dataList[this.clickBlockRow].columnConfig[this.clickBlockCol].MoldPositionCode
        this.ColNum = this.dataList[this.clickBlockRow].columnConfig.length
      }
      this.$nextTick(function () {
        this.setCss()
      })
    },
    //每行数量
    changeNumCol() {
      let clickCol = this.dataList[this.clickBlockRow].columnConfig
      let dataLength = clickCol.length
      let ww = this.ColNum == 0 ? 100 : document.querySelector(".canvas-container").offsetWidth / this.ColNum
      if (this.ColNum > dataLength) {
        let num = this.ColNum - dataLength
        for (let n = 0; n < num; n++) {
          this.dataList[this.clickBlockRow].columnConfig.push({
            Width: 0
          })
        }
      } else {
        this.dataList[this.clickBlockRow].columnConfig.splice(this.ColNum, dataLength - this.ColNum)
      }
      this.dataList[this.clickBlockRow].columnConfig.forEach(a => {
        a.Width = ww
        a.WidthPercent = 100 / this.ColNum
      })
      if (this.ColNum < this.clickBlockCol + 1) {
        this.clickBlockCol = this.ColNum - 1
        this.MoldPositionCode = this.dataList[this.clickBlockRow].columnConfig[this.clickBlockCol].MoldPositionCode
      }
      this.displayTable = false
      this.$nextTick(function () {
        this.displayTable = true
      })
    },
    //位置编码
    changeBlockCode() {
      // MoldPositionCode
      this.dataList[this.clickBlockRow].columnConfig[this.clickBlockCol].MoldPositionCode = this.MoldPositionCode
    },
    getById(id) {
      this.MoldPositionCode = ""
      this.ColNum = []
      this.dataList = []
      this.showRightType = 1
      this.clickBlockRow = -1
      this.clickBlockCol = -1
      this.loadingCenter = true
      this.$http.get("/api/MoldPosition/GetById?id=" + id).then(res => {
        this.loadingCenter = false
        if (res.status == 200) {
          this.formData = JSON.parse(res.data)
          let RowCount = this.formData.RowCount
          let list = []
          let canvasContainerWidth = document.querySelector(".canvas-container").offsetWidth
          for (let i = 0; i < RowCount; i++) {
            let arr = this.formData.MoldPosition.filter(a => {
              return a.Row == i + 1
            })
            arr.sort(function (a, b) {
              return a.Column - b.Column
            })
            let columnConfig = []
            arr.forEach(a => {
              let obj = {
                MoldPositionId: a.MoldPositionId,
                MoldPositionCode: a.MoldPositionCode,
                WidthPercent: a.Width,
                Width: canvasContainerWidth * a.Width / 100
              }
              columnConfig.push(obj)
            })
            list.push({
              columnConfig: columnConfig
            })
          }
          this.dataList = list
          console.log(this.dataList)

          this.setCss()
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    InitData: function () {
      //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var doc = this;
      doc.loading = true;
      var url = "/api/MoldPosition/GetList";
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];

      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          doc.tableData = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    handleDelete(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MoldPosition/DeleteById";
        doc.$http.get(url, { id: row.MoldShelvesId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.InitData();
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
          let MoldPosition = []
          for (let i = 0; i < this.dataList.length; i++) {

            for (let j = 0; j < this.dataList[i].columnConfig.length; j++) {
              if (!this.dataList[i].columnConfig[j].MoldPositionCode) {
                this.$message.warning(this.$t('UI.请点击货架填写位置编码'))
                return
              }
              let MoldPositionObj = {
                MoldPositionId: this.dataList[i].columnConfig[j].MoldPositionId ? this.dataList[i].columnConfig[j].MoldPositionId : 0,
                MoldPositionCode: this.dataList[i].columnConfig[j].MoldPositionCode,
                Row: i + 1,
                Column: j + 1,
                Height: 0,
                Width: this.dataList[i].columnConfig[j].WidthPercent,
                Memo: ""
              }
              MoldPosition.push(MoldPositionObj)
            }
          }
          let formData = {
            MoldShelvesId: this.formData.MoldShelvesId ? this.formData.MoldShelvesId : 0,
            MoldShelvesCode: this.formData.MoldShelvesCode,
            RowCount: this.formData.RowCount,
            MoldPosition: MoldPosition,
          }
          let URL = this.formData.MoldShelvesId
            ? "/api/MoldPosition/Update"
            : "/api/MoldPosition/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(formData)).then(res => {
            this.edit_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitData();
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
          MoldShelvesCode: "",
          RowCount: ""
        }
        this.MoldPositionCode = ""
        this.ColNum = []
        this.dataList = []
        this.showRightType = 1
        this.clickBlockRow = -1
        this.clickBlockCol = -1
        this.$refs.form.resetFields();
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitData();
    },
    // 编辑操作
    handleEdit(index, row) {
      this.editVisible = true;
      this.formData = JSON.parse(JSON.stringify(row));
    },

    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },

    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
  }
}
</script>

<style scoped>
.canvas-container {
  position: relative;
  width: 100%;
  height: 100%;
  background-color: rgba(242, 245, 252, 0.5);
  min-width: 300px;
  overflow: hidden;
  justify-content: center;
  align-items: center;
  display: flex;
}
.canvas-container >>> .el-table__body-wrapper {
  display: none;
}
.table-out {
  width: 100%;
}
.canvas-out {
  position: relative;
  margin: 40px;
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
  width: 360px;
}
.col-center {
  position: relative;
  height: 100%;
  width: calc((100% - 40px - 360px - 300px));
  box-sizing: border-box;
  overflow: auto;
}
.col-right {
  position: relative;
  height: 100%;
  /* width: calc((100% - 40px) / 5 * 1); */
  width: 300px;
}
.zt-icon-jian1 {
  color: #dc3040;
  cursor: pointer;
}
.zt-icon-jian1 :hover {
  color: #fb7373;
}
.dotTab {
  position: relative;
  height: calc(100% - 216px);
}
.dotTab >>> .el-tabs--top {
  height: 100%;
}
.dotTab >>> .el-tabs__content {
  height: calc(100% - 55px);
}
.dotTab >>> .el-tab-pane {
  height: 100%;
  /* overflow: auto; */
}
.dotTab >>> .el-tabs__nav-wrap {
  width: 100%;
}
.setBtn {
  position: absolute;
  right: 0px;
  top: 12px;
  cursor: pointer;
  font-size: 20px;
  color: #333333;
}
.dots-item {
  width: calc(100% - 30px);
  border-bottom: 1px solid #eaeaea;
  margin-bottom: 13px;
}
.dots-container .dots-item:nth-last-child(1) {
  border-bottom: 0;
  margin-bottom: 0;
}
>>> .currentRow {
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
>>> .el-table__row {
  cursor: pointer;
}
>>> .table-header-cell0 {
  /* height: 60px; */
  color: #000;
  font-weight: normal;
  /* background-color: #cdcdcd !important; */
  background-color: var(--el-color-primary-light-7) !important;
  white-space: nowrap;
  /* cursor: pointer; */
}
>>> .table-header-cell0 .cell {
  text-align: center;
  font-size: 16px;
}
/* 点击选择的格子 */
>>> .table-header-cell1 {
  background-color: var(--el-color-primary-light-1) !important;
}
>>> .table-header-cell1 .cell {
  color: #fff;
}
.table-out >>> .el-table__header {
  width: 100% !important;
}
</style>

