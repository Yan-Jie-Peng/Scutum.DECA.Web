<template>
  <div v-dialogDrag>
    <div class="container">
      <!-- <div class="t-search-box" style="z-index:3">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2" style="width:300px">
              <newOption v-model="searchData.MoldId" :filterable="true" placeholder="选择模具" :showNumber="200" :optionData="MoldList" value="MoldId" :inputArray="InventoryInputList" :labelArray="InventoryLabelList"></newOption>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div> -->
      <el-row class="t-search-container" style="position:absolute;right:30px;top:22px;z-index:1">
        <div class="t-search-out2" style="width:300px">
          <newOption v-model="searchData.MoldId" :filterable="true" :placeholder="$t('UI.选择模具')" :showNumber="200" :optionData="MoldList" value="MoldId" :inputArray="InventoryInputList" :labelArray="InventoryLabelList"></newOption>
        </div>
        <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
      </el-row>
      <el-tabs v-model="activeName" @tab-click="clickTab">
        <el-tab-pane :label="item.MoldShelvesCode" :name="index+''" v-for="(item,index) in tableDataLeft" :key="item.MoldShelvesId">
        </el-tab-pane>
      </el-tabs>
      <div class="table-main table-main-right canvas-container" :style="{ height: $store.state.maxTableHeight+40  + 'px' }">
        <div v-for="(item0,index0) in dataList" :key="index0" class="item-row" :style="{'height':getRowHeight(item0),'min-height':dataList.length==0?0:100/dataList.length+'%'}">
          <template v-if="item0.columnConfig">
            <div v-for="(item1,index1) in item0.columnConfig" :key="index1+'-'" class="item-col" :style="{width:item1.WidthPercent+'%'}">
              <div :class="highLightMoldPositionId==item1.MoldPositionId?'item-col-in item-col-in0':'item-col-in'">
                <div class="item-name">{{item1.MoldPositionCode}}</div>
                <div class="item-mold-container">
                  <template v-for="(item2,index2) in item1.CurrentMold" :key="index2+'--'">
                    <el-tooltip :content="item2.MoldName" placement="top" :disabled="!item2.MoldName?true:false" :offset="4">
                      <div class="item-mold-name item-mold-name-1" :style="{height:getMoldNameHeight(item1)}">
                        <div style="position: relative;width: 100%;height:36px">
                          <div class="item-mold-name0">{{item2.MoldCode}}</div>
                          <div class="item-mold-name0">
                            {{item2.MoldName}}
                          </div>
                        </div>
                      </div>
                    </el-tooltip>
                  </template>
                  <template v-for="(item2,index2) in item1.DefaultMold" :key="index2+'---'">
                    <el-tooltip :content="item2.MoldName" placement="top" :disabled="!item2.MoldName?true:false" :offset="4">
                      <div class="item-mold-name item-mold-name-2" :style="{height:getMoldNameHeight(item1)}">
                        <div style="position: relative;width: 100%;height:36px">
                          <div class="item-mold-name0">{{item2.MoldCode}}</div>
                          <div class="item-mold-name0">
                            {{item2.MoldName}}
                          </div>
                        </div>
                      </div>
                    </el-tooltip>
                  </template>
                </div>
              </div>
            </div>
          </template>
        </div>

      </div>

    </div>
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.提示')" v-model="editVisible" :close-on-click-modal="false">
      <div :loading="loading1"> {{infoMessage}}</div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "MoldMonitor",
  data() {
    return {
      suffix: '',
      highLightMoldPositionId: "",
      tableDataLeft: [],
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      loading1: false,
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "0",
      searchData: {
        optionValue: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],

      editVisible: false,
      infoMessage: "",
      TotalCount: 0,
      formData: {},
      MoldList: [],
      clickRowId: "",
      InventoryLabelList: ["MoldCode", " [ ", "MoldName", " ] "],
      InventoryInputList: ["MoldCode"],
      dataList: [
        //   {
        //   columnConfig: [{
        //     MoldPositionCode: "A",
        //     WidthPercent: 10,
        //     MoldList: [{
        //       MoldCode: "M1001"
        //     }]
        //   }, {
        //     MoldPositionCode: "B",
        //     WidthPercent: 40,
        //     MoldList: [{
        //       MoldCode: "M1001"
        //     }, {
        //       MoldCode: "M1002"
        //     }, {
        //       MoldCode: "M1003"
        //     }]
        //   }, {
        //     MoldPositionCode: "C",
        //     WidthPercent: 25
        //   }, {
        //     MoldPositionCode: "D",
        //     WidthPercent: 25
        //   }]
        // },
        // {
        //   columnConfig: [{
        //     MoldPositionCode: "AA",
        //     WidthPercent: 50
        //   }, {
        //     MoldPositionCode: "BB",
        //     WidthPercent: 50
        //   }]
        // }, {
        //   columnConfig: [{
        //     MoldPositionCode: "AAA",
        //     WidthPercent: 25
        //   }, {
        //     MoldPositionCode: "BBB",
        //     WidthPercent: 25,
        //     MoldList: [{
        //       MoldCode: "M1001"
        //     }, {
        //       MoldCode: "M1002"
        //     }]
        //   }, {
        //     MoldPositionCode: "CCC",
        //     WidthPercent: 25
        //   }, {
        //     MoldPositionCode: "DDD",
        //     WidthPercent: 25
        //   }]
        // }, {
        //   columnConfig: [{
        //     MoldPositionCode: "AAA",
        //     WidthPercent: 100
        //   }]
        // }
      ],
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getMoldList()
    this.getPosition()
  },
  methods: {
    clickTab() {
      this.$nextTick(function () {
        this.getPostionById()
      })
    },
    rowClass({ row }) {
      if (this.clickRowId == row.PositionId) {
        return 'currentRow row0'
      } else {
        return "row0"
      }
    },
    rowClick(row) {
      this.clickRowId = row.PositionId
      this.getRight(row.PositionId)
    },
    getRight(id) {

    },
    getRowHeight(item0) {
      if (!item0.columnConfig) {
        return 0
      }
      let arr = []
      item0.columnConfig.forEach(a => {
        let len = a.DefaultMold.length + a.CurrentMold.length
        arr.push(len)
      })
      const maxValue = Math.max(...arr)
      let h = (36 + 4) * maxValue + 46
      return h + "px"
      // dataList.length==0?0:100/dataList.length+'%'
    },
    getMoldNameHeight(item1) {
      let len = item1.DefaultMold.length + item1.CurrentMold.length
      let h = len == 0 ? 0 : 100 / len
      if (h == 0) {
        return 0
      } else {
        return "calc( " + h + "% - 4px" + ")"
      }
    },
    getMoldList() {
      this.$http
        .post("/api/mold/GetList", JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.MoldList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getPosition() {
      var sortFilter = {};
      sortFilter.SortConditions = [{
        FieldName: 'MoldShelvesCode',
        Operator: 'ASC'
      }]
      this.$http
        .post("/api/moldPosition/GetList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.tableDataLeft = result.Collection;
            if (this.tableDataLeft.length > 0) {
              this.getPostionById()

            }
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getPostionById() {
      if (this.tableDataLeft.length == 0) {
        return
      }
      let id = this.tableDataLeft[parseInt(this.activeName)].MoldShelvesId
      this.$http.get("/api/MoldPosition/GetById?id=" + id).then(res => {
        this.loadingCenter = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          let RowCount = result.RowCount
          let list = []
          let canvasContainerWidth = document.querySelector(".canvas-container").offsetWidth
          for (let i = 0; i < RowCount; i++) {
            let arr = result.MoldPosition.filter(a => {
              return a.Row == i + 1
            })
            arr.sort(function (a, b) {
              return a.Column - b.Column
            })
            let columnConfig = []
            arr.forEach(a => {
              let molds = a.CurrentMold.map(a => {
                return a.MoldId
              })
              let obj = {
                MoldPositionId: a.MoldPositionId,
                MoldPositionCode: a.MoldPositionCode,
                WidthPercent: a.Width,
                Width: canvasContainerWidth * a.Width / 100,
                CurrentMold: a.CurrentMold,
                DefaultMold: a.DefaultMold.filter(b => {//默认位置在这里，实际不在这里的模具
                  return molds.indexOf(b.MoldId) < 0
                })
              }
              columnConfig.push(obj)
            })
            list.push({
              columnConfig: columnConfig
            })
          }
          this.dataList = list
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    //搜索
    refreshSearch() {
      this.highLightMoldPositionId = ""
      if (!this.searchData.MoldId) {
        this.getPostionById();
      } else {
        this.getPostionById()
        this.$http.get("/api/Mold/GetById?id=" + this.searchData.MoldId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            // result.CurrentPosSourceType = "MoldRepairOrder"
            // result.CurrentPosSourceId = 32
            if (!result.CurrentPosSourceType) {
              this.editVisible = true
              this.infoMessage = this.$t('UI.未查询到该模具的相关信息')
              if (result.MoldDefaultPosition && result.MoldDefaultPosition.length > 0) { //跳到默认位置
                let MoldPositionId = result.MoldDefaultPosition[0].MoldPositionId
                this.$http.get("/api/MoldPosition/GetPositionById?id=" + MoldPositionId).then(res1 => {
                  if (res1.status == 200) {
                    let result1 = JSON.parse(res1.data);
                    let index = this.tableDataLeft.findIndex(item => item.MoldShelvesId == result1.MoldShelvesId)
                    this.highLightMoldPositionId = MoldPositionId
                    this.activeName = index + ""
                    this.clickTab()
                  }
                })
              }
            } else if (result.CurrentPosSourceType == "Equipment") {
              this.editVisible = true
              this.loading1 = true
              this.$http.post("/api/equipment/GetById?id=" + result.CurrentPosSourceId).then(res1 => {
                if (res1.status == 200) {
                  let result1 = JSON.parse(res1.data);
                  let EqName = result1.EquipmentName
                  this.loading1 = false
                  this.infoMessage = "查询的模具正在机台【" + EqName + "】上"//查询的模具正在【设备名称】机台上
                }
              })
            } else if (result.CurrentPosSourceType == "MoldRepairOrder") {
              this.editVisible = true
              this.loading1 = true
              this.$http.get("/api/MoldRepairOrder/GetById?id=" + result.CurrentPosSourceId).then(res1 => {
                if (res1.status == 200) {
                  let result1 = JSON.parse(res1.data);
                  let OrderNO = result1.OrderNO
                  this.loading1 = false
                  this.infoMessage = "查询的模具正在维修【" + OrderNO + "】"//查询的模具正在维修【维修单号】
                }
              })
            } else if (result.CurrentPosSourceType == "MoldPosition") {
              this.$http.get("/api/MoldPosition/GetPositionById?id=" + result.CurrentPosSourceId).then(res1 => {
                if (res1.status == 200) {
                  let result1 = JSON.parse(res1.data);
                  let index = this.tableDataLeft.findIndex(item => item.MoldShelvesId == result1.MoldShelvesId)
                  this.highLightMoldPositionId = result.CurrentPosSourceId
                  this.activeName = index + ""
                  this.clickTab()
                }
              })
            }
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      }
    },
  }
};
</script>
<style scoped>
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
  width: 360px;
}
.col-right {
  position: relative;
  height: 100%;
  width: calc((100%));
}
>>> .currentRow {
  position: relative;
  background-color: var(--el-color-primary-light-1);
}
>>> .row0 {
  cursor: pointer;
}
.table-main-left {
  border: 1px solid #eaeaea;
}
.table-main-right {
  overflow: auto;
  /* box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.2); */
}
.table-main-right::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 8px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 8px;
}
.table-main-right::-webkit-scrollbar-thumb {
  /*滚动条里面小方块*/
  border-radius: 4px;
}
.table-main-left >>> .el-table--border .el-table__cell {
  border-left: none;
  border-right: none !important;
}
.item-row {
  position: relative;
  display: flex;
  width: 100%;
  /* max-height: 120px; */
}
.item-col {
  position: relative;
  height: 100%;
  padding: 3px;
  box-sizing: border-box;
}
.item-col-in {
  position: relative;
  height: 100%;
  border: 1px solid #eaeaea;
  padding: 8px;
  box-sizing: border-box;
  background: var(--el-color-primary-light-10);
  /* box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.2); */
}
.item-col-in0 {
  border: 1px solid var(--el-color-primary);
  background-color: var(--el-color-primary);
  box-sizing: border-box;
}
.item-name {
  font-size: 15px;
  text-align: center;
  font-weight: bold;
}
.item-col-in0 .item-name {
  color: #fff;
}
.item-mold-container {
  position: absolute;
  width: calc(100% - 12px);
  top: 32px;
  /* max-height: calc(100% - 32px); */
  overflow: hidden;
  bottom: 6px;
  left: 6px;
  /* margin: 5px auto; */
}
.item-mold-name {
  font-size: 13px;
  line-height: 16px;
  color: #fff;
  background: var(--el-color-primary);
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  /* line-height: 20px; */
  margin-top: 4px;
  flex-wrap: wrap;
}
.item-mold-name-1 {
  background-color: #2cb56c;
}
.item-mold-name-2 {
  background-color: #de1c31;
}
.item-mold-name0 {
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  line-height: 18px;
}
>>> .el-tabs__nav-wrap {
  width: 100%;
}
>>> .el-tabs__header {
  padding-right: 380px;
}
</style>
