<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <div class="t-search-input-box t-search-input-box-3-btn ">
        <el-row class="t-search-container">
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.EquipmentTypeId" :placeholder="$t('UI.设备类型')" :optionData="EquipmentTypeList" value="EquipmentTypeId" label="EquipmentTypeName" :isClear="false" @changeSelect="changeSelect"></newOption>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.WorkCenterId" :placeholder="$t('UI.生产中心')" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" :isClear="false" @changeSelect="changeSelect"></newOption>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.EquipmentId" :placeholder="$t('UI.设备')" :optionData="filterEquipmentList" value="EquipmentId" label="EquipmentName"></newOption>
          </div>
          <div class="t-search-out2" style="width:200px">
            <el-date-picker style="height: 30px" v-model="searchData.DataRange" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :placeholder="$t('UI.请选择日期')">
            </el-date-picker>
          </div>
          <!-- <div class="t-search-out2">
            <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
          </div> -->

          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </el-row>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight+52 + 'px' }">
        <div id="echarts" class="charts" :style="{width:'calc(100% - 90px)',height:'100%'}"> </div>
        <div class="legend">
          <div class="legend-item" style="padding-top:0">
            <div class="legend-color " :style="{'background':color1}"></div>
            <div class="legend-font">{{ $t('UI.待机') }}</div>
          </div>
          <div class="legend-item">
            <div class="legend-color " :style="{'background':color2}"></div>
            <div class="legend-font">{{ $t('UI.生产') }}</div>
          </div>
          <div class="legend-item">
            <div class="legend-color " :style="{'background':color3}"></div>
            <div class="legend-font">{{ $t('UI.故障') }}</div>
          </div>
          <div class="legend-item">
            <div class="legend-color " :style="{'background':color4}"></div>
            <div class="legend-font">{{ $t('UI.离线') }}</div>
          </div>

        </div>
      </div>

    </div>
  </div>
</template>

<script>
let echarts = require('echarts')
export default {
  name: 'EquipmentRunningRecord',
  data() {
    return {
      optionData0: [
        {
          label: this.$t('UI.设备编码'),
          value: "EquipmentCode"
        },
        {
          label: this.$t('UI.设备名称'),
          value: "EquipmentName"
        }
      ],
      loading: false,
      searchData: {
        optionValue: "EquipmentCode",
      },
      EquipmentList: [],
      WorkCenterList: [],
      EquipmentTypeList: [],
      color1: "#4b7bda",//待机
      color2: "#00b450",//生产
      color3: "#eb1e1e",//故障
      color4: "#414657",//离线
    }
  },
  components: {},
  created() { },

  computed: {
    filterEquipmentList() {
      let arr = this.EquipmentList
      if (this.searchData.EquipmentTypeId) {
        arr = arr.filter(a => {
          return a.EquipmentTypeId == this.searchData.EquipmentTypeId
        })
      }
      if (this.searchData.WorkCenterId) {
        arr = arr.filter(a => {
          return a.WorkCenterId == this.searchData.WorkCenterId
        })
      }
      return arr
    }
  },
  async mounted() {
    this.getEquipmentList()
    await this.getEquipmentTypes()
    await this.getWorkcenter()
    if (!this.searchData.EquipmentTypeId) {
      return
    }
    if (!this.searchData.WorkCenterId) {
      return
    }
    this.searchData.DataRange = this.$moment().format('YYYY-MM-DD')
    this.initcharts()
  },
  methods: {
    changeSelect() {
      this.searchData.EquipmentId = ""
    },
    getEquipmentList() {
      let doc = this
      var filters = {};
      return new Promise(resolve => {
        doc.$http.post("/api/Equipment/GetList", JSON.stringify(filters)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.EquipmentList = result
            resolve(res)
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
          }
        })
          .catch(err => { });
      })
    },
    toSearch(v1, v2) {
      if (!this.searchData.EquipmentTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
        return
      }
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.initcharts();
    },

    //设备类型
    getEquipmentTypes() {
      return new Promise(resolve => {
        this.$http.post("/api/EquipmentType/GetList", "{}").then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.EquipmentTypeList = result;
            if (result.length > 0) {
              this.searchData.EquipmentTypeId = this.EquipmentTypeList[0].EquipmentTypeId
            }
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },

    getWorkcenter() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetWorkCenterList";
        var filter = {};
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            doc.WorkCenterList = JSON.parse(res.data).Collection;
            if (doc.WorkCenterList.length > 0) {
              this.searchData.WorkCenterId = this.WorkCenterList[0].WorkCenterId
            }
            resolve()
          }
        });
      })
    },
    refreshSearch() {
      if (!this.searchData.EquipmentTypeId) {
        this.$message.warning(this.$t('UI.请选择设备类型'));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t('UI.请选择生产中心'));
        return
      }
      this.initcharts()
    },

    renderItem(params, api) {
      var categoryIndex = api.value(0);
      var start = api.coord([api.value(1), categoryIndex]);
      var end = api.coord([api.value(2), categoryIndex]);
      var endl = api.coord([api.value(3), categoryIndex]);
      var height = api.size([0, 1])[1] * 0.6;
      var rectShape = echarts.graphic.clipRectByRect(
        {
          x: start[0],
          y: start[1] - height / 2,
          width: end[0] - start[0],
          height: height
        },
        {
          x: params.coordSys.x,
          y: params.coordSys.y,
          width: params.coordSys.width,
          height: params.coordSys.height
        }
      );
      var lineshape = echarts.graphic.clipRectByRect(
        {
          x1: end[0], y1: start[1], x2: endl[0], y2: start[1]
        },
        {
          x: params.coordSys.x,
          y: params.coordSys.y,
          width: params.coordSys.width,
          height: params.coordSys.height
        }
      );
      var circleshape = echarts.graphic.clipRectByRect(
        {
          cx: start[0], cy: start[1], r: 2
        },
        {
          x: params.coordSys.x,
          y: params.coordSys.y,
          width: params.coordSys.width,
          height: params.coordSys.height
        }
      );
      return (
        rectShape && {
          type: "group",
          children: [{
            type: 'rect',
            transition: ['shape'],
            shape: rectShape,
            style: api.style()
          }, {
            type: 'line',
            shape: lineshape,
            style: {
              fill: "#ffffff",
              stroke: "#000000"
            }
          }, {
            type: 'circle',
            shape: circleshape,
            style: {
              fill: "#ffffff",
              stroke: "#000000"
            }
          }]
        }
      );
    },
    initcharts() {
      if (!this.searchData.DataRange) {
        this.$message.warning(this.$t('UI.请输入日期'))
        return
      }
      // this.inputSearch = this.$refs.newOptionInput1.inputSearch;
      // //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      let startDateTime = this.searchData.DataRange + " 00:00:00"
      let endDateTime = this.searchData.DataRange + " 23:59:59"
      // 3010: 待机,
      // 		3020:生产,
      // 		3030: 故障,
      // 		3040: 离线,
      let url = "/api/Equipment/GetAllResume?startDateTime=" + startDateTime + "&endDateTime=" + endDateTime
      if (this.searchData.EquipmentId) {
        url = url + "&equipmentId=" + this.searchData.EquipmentId
      }
      if (this.searchData.EquipmentTypeId) {
        url = url + "&EquipmentTypeId=" + this.searchData.EquipmentTypeId
      }
      if (this.searchData.WorkCenterId) {
        url = url + "&WorkCenterId=" + this.searchData.WorkCenterId
      }
      this.loading = true
      this.$http.post(url).then(res => {
        this.loading = false
        if (res.status == 200) {
          let result;
          if (res.data == "null") {
            result = []
          } else {
            if (this.searchData.EquipmentId) {
              result = [JSON.parse(res.data)]
            } else {
              result = JSON.parse(res.data)
            }
          }

          let EquipmentNames = []
          let dataList = []
          if (result.length > 0) {
            result.forEach(item0 => {
              if (item0.EquipmentRunningStatus && item0.EquipmentRunningStatus.length > 0) {
                item0.EquipmentRunningStatus.forEach(item1 => {
                  if (EquipmentNames.indexOf(item1.EquipmentName) < 0) {
                    EquipmentNames.push(item1.EquipmentName)
                  }
                })
              }

            })
            result.forEach(item0 => {
              item0.EquipmentFaultRate = item0.EquipmentFaultRate != 'NaN' ? item0.EquipmentFaultRate : 0
              if (item0.EquipmentRunningStatus && item0.EquipmentRunningStatus.length > 0) {
                item0.EquipmentProduceRate = item0.EquipmentProduceRate != 'NaN' ? item0.EquipmentProduceRate : 0
                item0.EquipmentRunningStatus.forEach(item1 => {
                  let EquipmentRunningStatusName = item1.EquipmentRunningStatus == 3010 ? this.$t('UI.待机') : item1.EquipmentRunningStatus == 3020 ? this.$t('UI.生产') : item1.EquipmentRunningStatus == 3030 ? this.$t('UI.故障') : item1.EquipmentRunningStatus == 3040 ? this.$t('UI.离线') : "-"
                  let color = item1.EquipmentRunningStatus == 3010 ? this.color1 : item1.EquipmentRunningStatus == 3020 ? this.color2 : item1.EquipmentRunningStatus == 3030 ? this.color3 : item1.EquipmentRunningStatus == 3040 ? this.color4 : "#000"
                  let obj = { "name": EquipmentRunningStatusName, "value": [EquipmentNames.indexOf(item1.EquipmentName), this.$moment(item1.StartDateTime).format("YYYY/MM/DD HH:mm:ss"), this.$moment(item1.EndDateTime).format("YYYY/MM/DD HH:mm:ss")], "itemStyle": { "normal": { "color": color, "borderColor": "transparent" } } }
                  dataList.push(obj)
                })
              }

            })
          }

          let doc = this
          echarts.init(document.getElementById("echarts")).dispose();
          let myChart = echarts.init(document.getElementById('echarts'));
          // let categories = ['XL01', 'XL02', 'XL03', 'XL04'];
          // , this.$t('UI.设备11'), this.$t('UI.设备12'), this.$t('UI.设备13'), this.$t('UI.设备14'), this.$t('UI.设备15'), this.$t('UI.设备16'), this.$t('UI.设备17'), this.$t('UI.设备18'), this.$t('UI.设备19'), this.$t('UI.设备20'), this.$t('UI.设备21'), this.$t('UI.设备22'), this.$t('UI.设备23'), this.$t('UI.设备24'), this.$t('UI.设备25'), this.$t('UI.设备26'), this.$t('UI.设备27'), this.$t('UI.设备28'), this.$t('UI.设备29'), this.$t('UI.设备30'), this.$t('UI.设备31')
          // let categories = [this.$t('UI.设备1'), this.$t('UI.设备2'), this.$t('UI.设备3'), this.$t('UI.设备4'), this.$t('UI.设备5'), this.$t('UI.设备6'), , this.$t('UI.设备11'), this.$t('UI.设备12'), this.$t('UI.设备13'), this.$t('UI.设备14'), this.$t('UI.设备15'), this.$t('UI.设备16'), this.$t('UI.设备17'), this.$t('UI.设备18'), this.$t('UI.设备19'), this.$t('UI.设备20'), this.$t('UI.设备21'), this.$t('UI.设备22'), this.$t('UI.设备23'), this.$t('UI.设备24'), this.$t('UI.设备25'), this.$t('UI.设备26'), this.$t('UI.设备27'), this.$t('UI.设备28'), this.$t('UI.设备29'), this.$t('UI.设备30'), this.$t('UI.设备31')]
          let categories = EquipmentNames
          let zoomStart = 0
          if (categories.length > 10) {//超过15个数据就缩放
            zoomStart = (categories.length - 10) / categories.length * 100
          }
          let data1 = dataList
          // let data1 = [
          //   { "name": this.$t('UI.待机'), "value": [0, "2023/04/18 14:18:08", "2023/04/18 14:58:19"], "itemStyle": { "normal": { "color": this.color1, "borderColor": "transparent" } } },
          //   { "name": this.$t('UI.生产'), "value": [0, "2023/04/18 17:50:19", "2023/04/18 20:51:19"], "itemStyle": { "normal": { "color": this.color2, "borderColor": "transparent" } } },



          //   { "name": this.$t('UI.生产'), "value": [1, "2023/04/20 18:04:19", "2023/04/20 20:05:19"], "itemStyle": { "normal": { "color": this.color2, "borderColor": "transparent" } } },
          //   { "name": this.$t('UI.生产'), "value": [1, "2023/04/20 22:06:19", "2023/04/21 15:07:19"], "itemStyle": { "normal": { "color": this.color2, "borderColor": "transparent" } } },


          //   { "name": this.$t('UI.生产'), "value": [2, "2023/04/20 18:04:19", "2023/04/20 20:05:19", "2023/04/20 22:06:19"], "itemStyle": { "normal": { "color": this.color2, "borderColor": "transparent" } } },
          //   { "name": this.$t('UI.生产'), "value": [2, "2023/04/20 22:06:19", "2023/04/21 15:07:19", "2023/04/21 15:07:19"], "itemStyle": { "normal": { "color": this.color2, "borderColor": "transparent" } } },


          //   { "name": this.$t('UI.离线'), "value": [3, "2023/04/20 15:00:19", "2023/04/20 16:01:19", "2023/04/20 17:02:19"], "itemStyle": { "normal": { "color": this.color4, "borderColor": "transparent" } } },
          //   { "name": this.$t('UI.故障'), "value": [3, "2023/04/20 17:02:19", "2023/04/20 18:03:19", "2023/04/20 18:04:19"], "itemStyle": { "normal": { "color": this.color3, "borderColor": "transparent" } } },
          //   { "name": this.$t('UI.生产'), "value": [5, "2023/04/20 18:04:19", "2023/04/20 20:05:19", "2023/04/20 22:06:19"], "itemStyle": { "normal": { "color": this.color2, "borderColor": "transparent" } } },
          //   { "name": this.$t('UI.生产'), "value": [4, "2023/04/20 22:06:19", "2023/04/21 15:07:19", "2023/04/21 15:07:19"], "itemStyle": { "normal": { "color": this.color2, "borderColor": "transparent" } } },
          // ]
          let option = {
            tooltip: {
              formatter: function (params) {
                return params.marker + params.name + "</br>"
                  + params.value[1] + "</br>" + params.value[2];
              }
            },
            title: {
              // text: 'Profile',
              // left: 'center'
            },
            dataZoom: [
              {
                type: 'slider',
                filterMode: 'weakFilter',
                showDataShadow: false,
                labelFormatter: '',
                top: 0,
                xAxisIndex: [0],
              },
              {
                type: 'inside',
                filterMode: 'weakFilter',
                xAxisIndex: [0],
              },
              {
                type: 'slider',
                filterMode: 'weakFilter',
                showDataShadow: false,
                labelFormatter: '',
                left: 0,
                yAxisIndex: [0],
                start: zoomStart,
                end: 100,
              },
              {
                type: 'inside',
                filterMode: 'weakFilter',
                start: zoomStart,
                end: 100,
                yAxisIndex: [0],
              }
            ],
            grid: {
              top: 90,
              left: 180,
              right: 15,
              bottom: 0
            },
            xAxis: {
              type: "time",
              position: "top",
              axisLine: { lineStyle: { color: "#000" } },
              // min: startTime,
              // scale: true,
              axisLabel: {
                formatter: function (val) {
                  return doc.$moment(val).format('YYYY-MM-DD') + "\n" + doc.$moment(val).format('HH:mm:ss');
                }
              }
            },
            yAxis: {
              type: "category",
              data: categories,
              // splitLine: {
              //   show: true,
              //   lineStyle: {
              //     color: "#000000"
              //   }
              // },
              axisLabel: {
                formatter: function (val) {
                  if (result.length > 0) {
                    let obj = result.find(a => {
                      return a.EquipmentRunningStatus && a.EquipmentRunningStatus.length > 0 && a.EquipmentRunningStatus[0].EquipmentName == val
                    })
                    obj = obj ? obj : { EquipmentProduceRate: 0, EquipmentFaultRate: 0 }
                    return '{val|' + val + "}\n{a|" + this.$t('UI.设备开动率') + "}{b|" + obj.EquipmentProduceRate + "%" + "}\n{a1|" + this.$t('UI.设备健康率') + "}{b1|" + obj.EquipmentFaultRate + "%" + "}";
                  }

                },
                rich: {
                  val: {
                    width: 120,
                    padding: [1, 0, 1, 0],
                    color: '#000',
                    align: 'center',
                  },
                  a: {
                    // width: 10,
                    // padding: [0, 20, 0, 20],
                    color: '#000',
                    align: 'right'
                  },
                  b: {
                    padding: [1, 10, 1, 10],
                    width: 40,
                    align: 'right'
                  },
                  a1: {
                    // width: 80,
                    // padding: [0, 10, 0, 10],
                    color: '#000',
                    align: 'right'
                  },
                  b1: {
                    padding: [1, 10, 1, 10],
                    width: 40,
                    align: 'right'
                  }
                }
              }
            },
            series: [
              {
                type: 'custom',
                renderItem: this.renderItem,
                itemStyle: {
                  opacity: 0.8
                },
                encode: {
                  x: [1, 2],
                  y: 0
                },
                data: data1
              }
            ]
          };

          myChart.setOption(option);
          window.addEventListener("resize", function () {
            myChart.resize();
          });
        } else {
          this.$message.error(this.resMessage(res))
        }
      })


    },
  },
}
</script>
<style scoped>
.legend {
  position: absolute;
  top: 0px;
  right: -43px;
  width: 100px;
  /* border: 2px solid #e4e7ed; */
  padding: 8px;
  padding-top: 0;
}
.legend-item {
  display: flex;
  align-items: center;
  padding: 4px 0;
}
.legend-color {
  width: 25px;
  height: 15px;
}
.legend-font {
  font-size: 14px;
  margin-left: 10px;
}
</style>
    