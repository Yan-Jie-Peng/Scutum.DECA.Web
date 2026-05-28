<template>
  <div>
    <div class="container">
      <SearchToolbar :title="$t('UI.多级能耗分析')" :show-quick="false" :show-query="false" :show-refresh="false">
        <template #actions>
          <div class="t-search-out2">
            <el-select :placeholder="$t('UI.能源介质')" v-model="searchData.EnergyId" filterable clearable>
              <el-option v-for="(item, index) in EnergyList" :key="index" :value="item.EnergyId" :label="item.EnergyName"></el-option>
            </el-select>
          </div>
          <div class="t-search-out2">
            <el-select :placeholder="$t('UI.工厂模型')" v-model="searchData.PhysicalModelType" filterable clearable @change="selectSearchPhysicalModelType">
              <el-option v-for="(item, index) in PhysicalModelTypeList" :key="index" :value="item.Key" :label="item.Description"></el-option>
            </el-select>
          </div>
          <div class="t-search-out2">
            <el-select v-if="searchData.PhysicalModelType==1003" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
              <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
            </el-select>
            <el-select v-else-if="searchData.PhysicalModelType==1002" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
              <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
            </el-select>
            <el-select v-else-if="searchData.PhysicalModelType==1001" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
              <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
            </el-select>
            <el-select v-else-if="searchData.PhysicalModelType==1000" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
              <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
            </el-select>
            <el-select v-else v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
            </el-select>
          </div>
          <div class="t-search-out2">
            <el-date-picker style="width:400px !important" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')">
            </el-date-picker>
          </div>
          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight+55 + 'px' }">
        <div class="report-container">
          <!-- <div class="title-content">
            <i class="ztIconfont zt-icon-sangjitu title-icon"></i>
          </div> -->
          <div class="report-content" v-loading="loading">
            <div v-if="noData" style="position: relative;width:100%;height:calc(100% )" class="no-data">
              <div style="position: absolute;width:100%;top:0;bottom:0;left:0;text-align:center;padding-top:20px" v-if="!loading">{{ $t('UI.暂无数据') }}</div>
            </div>
            <div v-else style="position: relative;width:100%;height:calc(100% )" class="not-no-data">
              <div id="echarts_lp1" style="height:100%"></div>
              <div class="level-container">
                <!-- <div v-for="(item,index) in levelArr" :key="index" class="level-item">
                  <div class="level-text">阶段能耗：{{listAll[index]}}</div>
                  <div class="level-text">能耗损失：{{listDuration[index]}}</div>
                </div> -->
                <div class="level-item">
                  <div class="level-text">阶段能耗：{{1460}}</div>
                  <div class="level-text">能耗损失：{{0}}</div>
                </div>
                <div class="level-item">
                  <div class="level-text">阶段能耗：{{1460}}</div>
                  <div class="level-text">能耗损失：{{0}}</div>
                </div>
                <div class="level-item">
                  <div class="level-text">阶段能耗：{{1023}}</div>
                  <div class="level-text">能耗损失：{{437}}</div>
                </div>
                <div class="level-item">
                  <div class="level-text">阶段能耗：{{1023}}</div>
                  <div class="level-text">能耗损失：{{0}}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- 弹出框 -->
    <div class="edit-container" v-if="editVisible">
      <span class="edit-container-head">{{ $t('UI.阶段设置') }}</span>
      <span class="edit-container-footer">
        <el-button type="info" @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
      </span>
      <div class="edit-content">
        <EnergyPhase></EnergyPhase>
      </div>
    </div>
  </div>
</template>

<script>
let echarts = require('echarts')
let myChart;
import EnergyPhase from "./EnergyPhase"
export default {
  name: "EnergyBalance",
  data() {
    return {
      suffix: 'ENM.EnergyBalance.',
      canEdit: false, //是否可编辑
      loading: false,

      edit_loading: false, //防止重复提交
      activeName: "detail",
      searchData: {

        DataRangeList: [this.$moment().subtract(29, 'days').format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
        PageIndex: 1,
        PageSize: 20,
        EnergyId: ""
      },
      dataList: [],
      EnergyList: [],
      ruleForm: {
        PumpCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        PumpName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      ParamTypeList: [],
      DAQTagItemList: [],
      DetailItems: [],
      noData: false,
      allObj: {},
      levelArr: [],
      dataArr: [],
      listDuration: [],
      listAll: [],
      PhysicalModelTypeList: [],
      WorkCenterList: [],
      WorkUnitList: [],
      AreaList: [],
      SiteList: [],
    };
  },
  components: { EnergyPhase },
  created() { },
  computed: {},
  mounted() {
    this.InitEnergyList()
    this.getWorkCenter()
    this.getWorkUnit()
    this.getArea()
    this.getSite()
    this.getPhysicalModelType()
  },
  watch: {},
  methods: {
    selectSearchPhysicalModelType() {
      this.searchData.PhysicalModelId = ""
    },
    getWorkCenter() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnit() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkUnitList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getArea() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getSite() {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.SiteList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getPhysicalModelType() {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/SystemMgmt/GetDictionaryByEnumType";
        var filter = { type: "PhysicalModelType" };
        this.$http.get(url, filter).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.PhysicalModelTypeList = result
            this.PhysicalModelTypeList.forEach(item => {
              item.Key = parseInt(item.Key)
            })
            resolve()
          }
        });
      })
    },
    InitEnergyList: function () {
      var doc = this;
      var url = "/api/EnergyMgmt/GetEnergyList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == "200") {
          doc.EnergyList = JSON.parse(res.data).Collection;
          if (doc.EnergyList.length > 0) {
            // this.searchData.EnergyId = doc.EnergyList[0].EnergyId
            this.setChart()
          }
        }
      });
    },
    handleAdd() {
      this.editVisible = true;
      this.dialogName = this.$t('UI.新增');

    },
    buildTree(array, ParentId = null) {
      let tree = []
      for (let item of array) {
        if (item.ParentId === ParentId) {

          let children = this.buildTree(array, item.EnergyPhaseId)
          if (children.length) {
            item.children = children
          }
          tree.push(item)
        }
      }
      return tree
    },
    arrayTreeAddLevel(array, levelName = 'level', childrenName = 'children') {
      if (!Array.isArray(array)) return []
      const recursive = (array, level = 0) => {
        level++
        if (this.levelArr.indexOf(level) < 0) {
          this.levelArr.push(level)
        }
        this.dataArr[level] = this.dataArr[level] ? this.dataArr[level] : []
        this.dataArr[level] = this.dataArr[level].concat(array)
        return array.map(v => {
          v[levelName] = level
          const child = v[childrenName]
          if (child && child.length) recursive(child, level)
          return v
        })
      }
      return recursive(array)
    },
    refreshSearch() {
      this.setChart()
    },
    setChart() {

      this.loading = true;
      let url = "/api/EnergyMgmt/GetMeterList"
      // if (this.searchData.EnergyId) {
      //   url = url + "&EnergyId=" + this.searchData.EnergyId
      // }
      this.$http
        .post(url, JSON.parse(JSON.stringify({})))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            let allData = JSON.parse(res.data).Collection;
            // this.levelArr = []
            // this.dataArr = []
            // let treeData1 = this.buildTree(result, 0)
            // this.arrayTreeAddLevel(treeData1, "levelName")
            // let arrData = []
            // this.dataArr.forEach((item, index) => {
            //   let allNum = 0
            //   let durationAllNum = 0
            //   item.forEach(item1 => {
            //     allNum = allNum + item1.PhaseConsumption
            //     if (item1.children) {
            //       durationAllNum = durationAllNum + item1.PhaseConsumption
            //     }
            //   })
            //   arrData.push({
            //     allNum: allNum,
            //     durationAllNum: durationAllNum
            //   })
            // })
            // let listAll = []
            // let listDuration = []
            // for (let i = 0; i < arrData.length; i++) {
            //   listAll.push(arrData[i].allNum)
            //   if (i < arrData.length - 1) {
            //     listDuration.push(arrData[i + 1].allNum - arrData[i].durationAllNum)
            //   } else {
            //     listDuration.push(0)
            //   }
            // }
            // this.listAll = listAll
            // this.listDuration = listDuration
            // let nodesIDS = []
            // let nodes = []
            // let links = []
            // result.forEach(item => {
            //   if (nodesIDS.indexOf(item.PhaseName) == -1) {
            //     nodesIDS.push(item.PhaseName)
            //     nodes.push({
            //       name: item.PhaseName
            //     })
            //   }
            //   if (item.ParentId != 0) {
            //     links.push({
            //       source: item.ParentPhaseName,
            //       target: item.PhaseName,
            //       value: item.PhaseConsumption
            //     })
            //   }
            // })
            // let w = document.querySelector(".report-content").offsetWidth
            // let right_ = this.levelArr.length == 0 ? 0 : (w) / this.levelArr.length - 20

            // nodes.forEach(item => {
            //   let arr = allData.filter(a => {
            //     return a.PhaseName == item.name
            //   })
            //   let num = 0
            //   arr.forEach(a => {
            //     num = num + a.PhaseConsumption
            //   })
            //   this.allObj[item.name] = num
            // })
            let nodes = [{
              name: "电表1",
              level: 0
            },
            {
              name: "电表1-1",
              level: 1
            },
            {
              name: "电表1-2",
              level: 1
            },
            {
              name: "电表1-1-1",
              level: 2
            },
            {
              name: "电表1-1-1-1",
              level: 3
            }]
            let links = [{
              source: "电表1",
              target: "电表1-1",
              value: 1230,
            },
            {
              source: "电表1",
              target: "电表1-2",
              value: 230,
            },
            {
              source: "电表1-1",
              target: "电表1-1-1",
              value: 1023,
            },
            {
              source: "电表1-1-1",
              target: "电表1-1-1-1",
              value: 1023,
            },]
            this.allObj = {
              "电表1": 1460,
              "电表1-1": 1230,
              "电表1-2": 230,
              "电表1-1-1": 1023,
              "电表1-1-1-1": 1023,
            }
            let w = document.querySelector(".report-content").offsetWidth
            let right_ = (w) / 4 - 20
            let bool = false
            links.forEach(item => {
              if (item.value > 0) {
                bool = true
              }
            })
            if (!bool) {
              this.noData = true
              if (myChart) {
                myChart.dispose()
              }
            } else {
              this.noData = false
              let allObj = this.allObj
              let option = {
                tooltip: {
                  trigger: 'item',
                  triggerOn: 'mousemove'
                },
                series: [
                  {
                    label: {
                      formatter: function (params) {
                        return params.name + "【" + allObj[params.name] + "】"
                      }
                    },
                    emphasis: {
                      focus: 'adjacency'
                    },
                    nodeAlign: 'left',
                    type: 'sankey',
                    // data: data.nodes,
                    // links: data.links,
                    left: 0,
                    top: 10,
                    right: right_,
                    bottom: 100,
                    data: nodes,
                    links: links,
                    emphasis: {
                      focus: 'adjacency'
                    },
                    levels: [
                      {
                        depth: 0,
                        itemStyle: {
                          color: '#fbb4ae'
                        },
                        lineStyle: {
                          color: 'source',
                          opacity: 0.6
                        }
                      },
                      {
                        depth: 1,
                        itemStyle: {
                          color: '#b3cde3'
                        },
                        lineStyle: {
                          color: 'source',
                          opacity: 0.6
                        }
                      },
                      {
                        depth: 2,
                        itemStyle: {
                          color: '#ccebc5'
                        },
                        lineStyle: {
                          color: 'source',
                          opacity: 0.6
                        }
                      },
                      {
                        depth: 3,
                        itemStyle: {
                          color: '#decbe4'
                        },
                        lineStyle: {
                          color: 'source',
                          opacity: 0.6
                        }
                      },

                    ],
                    lineStyle: {
                      curveness: 0.5
                    }
                  }
                ]
              }

              this.$nextTick(function () {
                echarts.init(document.getElementById("echarts_lp1")).dispose();
                myChart = echarts.init(document.getElementById('echarts_lp1'));
                myChart.setOption(option);
                window.addEventListener("resize", function () {
                  if (myChart) {
                    myChart.resize();
                  }
                });
              })
            }
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    }
  }
};
</script>
<style scoped>
.description {
  padding: 10px 0;
}
>>> .el-descriptions--small td {
  width: 25%;
  border-bottom: none;
}

.report-container {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 20px 16px;
  box-sizing: border-box;
  border: 1px solid #e5e8ed;
  background: #fff;
  /* margin: auto; */
  /* border-radius: 6px; */
  /* margin-top: 9px; */
  /* border: 1px solid #e5e8ed; */
}

.title-content {
  position: relative;
  margin-bottom: 10px;
  line-height: 20px;
  overflow: auto;
}

/* .report-container:after {
  position: absolute;
  content: '';
  left: 12px;
  right: 12px;
  height: 1px;
  top: 54px;
  background-color: #f6f6f8;
} */

.title-icon {
  float: left;
  font-size: 20px;
  margin-right: 10px;
  line-height: 23px;
}

.title {
  font-size: 15px;
  color: #000000;
  float: left;
}

.report-content {
  position: relative;
  margin: auto;
  height: calc(100%);
  /* padding: 0 16px 12px 16px; */
  overflow: auto;
}
.level-container {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  display: flex;
}
.level-item {
  border: 1px solid #333;
  height: 50px;
  width: 100%;
  margin: 0 4px;
  padding-top: 5px;
  box-sizing: border-box;
}
.level-text {
  font-size: 14px;
  line-height: 20px;
  padding-left: 20px;
}
</style>
<style lang="less" >
.edit-container {
  position: fixed;
  z-index: 20;
  height: 100%;
  right: 0;
  left: 220px;
  top: 0;
  background-color: #fff;
  padding-bottom: 62px;
  box-sizing: border-box;
  .el-radio {
    line-height: 36px;
  }
}
#app[collapse="true"] .edit-container {
  left: 32px;
}
.edit-container-head {
  position: absolute;
  top: 0px;
  left: 0;
  right: 0;
  box-sizing: border-box;
  height: 50px;
  line-height: 50px;
  padding-left: 16px;
  font-size: 18px;
  z-index: 20;
  &:after {
    position: absolute;
    bottom: 0;
    left: 16px;
    right: 16px;
    content: "";
    height: 1px;
    background-color: #e4e7ed;
  }
}
.edit-container-footer {
  position: absolute;
  bottom: 16px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
  z-index: 20;
  background-color: #fff;
}
.edit-content {
  position: absolute;
  right: 20px;
  left: 20px;
  bottom: 62px;
  top: 68px;
  overflow-y: auto;
  overflow-x: hidden;

  .el-form-item {
    margin-bottom: 15px !important;
  }
  .el-input-number__increase {
    bottom: 1px;
  }
}

.actionBtn-container {
  display: flex;
}
.actionBtn {
  margin: 0 2px;
  width: 50px;
  height: 28px;
  line-height: 28px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #ffffff;
  cursor: pointer;
  font-size: 13px;
  font-weight: bold;
}
.actionBtnBlue {
  background-color: #fd822f;
  &:hover {
    background-color: #fd822f;
  }
}
.actionBtnRed {
  background-color: #fd1b26;
  &:hover {
    background-color: #fd1b26;
  }
}
.actionBtnYellow {
  background-color: #ed7d31;
  &:hover {
    background-color: #df6514;
  }
}
.actionBtnGreen {
  background-color: #00b050;
  &:hover {
    background-color: #018a3f;
  }
}
.actionBtnGray {
  background-color: #787a78;
  &:hover {
    background-color: #646464;
  }
}
</style>
