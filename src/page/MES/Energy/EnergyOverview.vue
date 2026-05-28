<template>
  <div v-dialogDrag>
    <div class="container1">
      <div class="title">{{ $t('UI.近七日能耗概况') }}</div>
      <div class="item1-out">
        <div class="item1-container">
          <div class="item1-title">
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#m-icon-jieneng"></use>
            </svg>
            <div style="margin-left:4px">{{ $t('UI.综合能耗') }}</div>
          </div>
          <div class="item1-value">428352.00</div>
        </div>
        <div class="item1-container">
          <div class="item1-title">
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#m-icon-zilaishuiyinyong"></use>
            </svg>
            <div style="margin-left:4px">自来水(m³)</div>
          </div>
          <div class="item1-value">428352.00</div>
        </div>
        <div class="item1-container">
          <div class="item1-title">
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#m-icon-nenghao-moren-"></use>
            </svg>
            <div style="margin-left:4px">电力(KWH)</div>
          </div>
          <div class="item1-value">428352.00</div>
        </div>
        <div class="item1-container">
          <div class="item1-title">
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#m-icon-fire"></use>
            </svg>
            <div style="margin-left:4px">天然气(m³)</div>
          </div>
          <div class="item1-value">428352.00</div>
        </div>
        <div class="item1-container">
          <div class="item1-title">
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#m-icon-ranmei"></use>
            </svg>
            <div style="margin-left:4px">无烟煤(T)</div>
          </div>
          <div class="item1-value">428352.00</div>
        </div>
        <div class="item1-container">
          <div class="item1-title">
            <svg class="icon" aria-hidden="true">
              <use xlink:href="#m-icon-jiyoudeng"></use>
            </svg>
            <div style="margin-left:4px">煤油(T)</div>
          </div>
          <div class="item1-value">428352.00</div>
        </div>
      </div>
    </div>
    <div class="container2">
      <div class="container2-1">
        <div class="title" style="text-align:center">{{ $t('UI.综合能耗占比') }}</div>
        <div style="position:absolute;top:34px;bottom:10px;left:0;right:0">
          <div id="chart1" style="width:100%;height:100%"></div>
        </div>
      </div>
      <div class="container2-2">
        <div class="title" style="text-align:center">{{ $t('UI.综合能耗趋势') }}</div>
        <div style="position:absolute;top:34px;bottom:10px;left:0;right:0">
          <div id="chart2" style="width:100%;height:100%"></div>
        </div>
      </div>
    </div>
    <div class="container3">
      <div class="chart-container3">
        <div id="chart3-1" style="width:100%;height:100%"></div>
      </div>
      <div class="chart-container3">
        <div id="chart3-2" style="width:100%;height:100%"></div>
      </div>
      <div class="chart-container3">
        <div id="chart3-3" style="width:100%;height:100%"></div>
      </div>
      <div class="chart-container3">
        <div id="chart3-4" style="width:100%;height:100%"></div>
      </div>
    </div>
  </div>
</template>

<script>
let echarts = require('echarts')
export default {
  name: '',
  data() {
    return {
      option1: {
        tooltip: {
          trigger: 'item'
        },
        grid: {
          containLabel: true
        },
        graphic: [{//环形图中间添加文字
          type: 'text',//通过不同top值可以设置上下显示
          left: "center",
          top: '42%',
          style: {
            text: "42835.00",//（自己设置显示内容）,
            textAlign: 'center',
            fill: '#000',//文字的颜色
            height: 30,
            fontSize: 20,
            color: "#4d4f5c",
            fontFamily: "Microsoft YaHei"
          }
        }, {
          type: 'text',
          left: "center",
          top: '52%',
          style: {
            text: this.$t('UI.综合能耗'),
            textAlign: 'center',
            fill: '#666',
            height: 30,
            fontSize: 16,
          }
        }],
        legend: {
          orient: 'vertical',
          right: "10%",
          itemWidth: 8,
          itemHeight: 8,
          top: "center",
          formatter: function (name) {
            return name;
          }
        },
        series: [
          {
            name: '',
            type: 'pie',
            radius: ['55%', '70%'],
            avoidLabelOverlap: false,
            emphasis: {
              label: {
                show: false,
              }
            },
            labelLine: {
              show: false,
            },
            label: {
              show: false,
            },
            data: [
              { value: 1048, name: this.$t('UI.自来水') },
              { value: 735, name: this.$t('UI.电力') },
              { value: 580, name: this.$t('UI.天然气') },
              { value: 484, name: this.$t('UI.无烟煤') },
              { value: 300, name: this.$t('UI.煤油') }
            ]
          }
        ]
      },
      //堆叠立体柱子 
      option2: {
        animation: false,
        legend: {
          orient: 'vertical',
          right: 50,
          itemWidth: 8,
          itemHeight: 8,
          top: "center",
        },
        grid: {
          top: 20,
          left: 40,
          right: 160,
          bottom: 20,
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: ['1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7'],
          axisTick: {
            show: true,
          },
          axisLine: {
            show: true,
          },
          axisLabel: {
            //坐标轴刻度标签的相关设置。
            textStyle: {
              color: "#666",
              fontStyle: "normal",
              fontFamily: this.$t('UI.微软雅黑'),
              fontSize: 12,
            },
            rotate: 0,
          },
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            textStyle: {
              color: "#666",
              fontStyle: "normal",
              fontFamily: this.$t('UI.微软雅黑'),
              fontSize: 12,
            },
          },
          splitLine: {
            show: false,
          },
          axisTick: {
            show: true,
          },
          axisLine: {
            show: true,
          },
        },
        series: [

          {
            name: this.$t('UI.自来水'),
            type: 'bar',
            barWidth: 35,
            stack: 'total',
            label: {
              show: false,
              textStyle: {
                color: "#000",
                fontSize: 14
              }
            },
            emphasis: {
              focus: 'series'
            },
            color: ['rgba(251,159,28,1)'],
            data: [32, 30, 31, 34, 30, 30, 20,]
          },
          {
            name: this.$t('UI.电力'),
            type: 'bar',
            barWidth: 35,
            stack: 'total',
            label: {
              show: false,
              textStyle: {
                color: "#000",
                fontSize: 14
              }
            },
            emphasis: {
              focus: 'series'
            },
            color: ['rgba(244,113,137,1)'],
            data: [12, 13, 10, 13, 9, 23, 21]
          },
          {
            name: this.$t('UI.天然气'),
            type: 'bar',
            barWidth: 35,
            stack: 'total',
            label: {
              show: false,
              textStyle: {
                color: "#000",
                fontSize: 14
              }
            },
            emphasis: {
              focus: 'series'
            },
            color: ['rgba(148,134,193,1)'],
            data: [22, 18, 19, 23, 29, 30, 31]
          },
          {
            name: this.$t('UI.煤油'),
            type: 'bar',
            barWidth: 35,
            stack: 'total',
            label: {
              show: false,
              textStyle: {
                color: "#000",
                fontSize: 14
              }
            },
            emphasis: {
              focus: 'series'
            },
            color: ['rgba(165,211,123,1)'],
            data: [15, 21, 21, 14, 10, 30, 40]
          },
        ]


      },
      //折线图
      option3: {
        legend: {
          show: true,
          top: 10,
          itemWidth: 8,
          itemHeight: 8,
          left: "center",
        },
        grid: {
          top: 40,
          left: 10,
          right: 20,
          bottom: 10,
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          axisLabel: {
            //坐标轴刻度标签的相关设置。
            textStyle: {
              color: "#666",
              fontStyle: "normal",
              fontFamily: this.$t('UI.微软雅黑'),
              fontSize: 12,
            },
            rotate: 0,
          },
          data: ['1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7']
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            //坐标轴刻度标签的相关设置。
            textStyle: {
              color: "#666",
              fontStyle: "normal",
              fontFamily: this.$t('UI.微软雅黑'),
              fontSize: 12,
            },
            rotate: 0,
          },

          splitLine: {
            show: false,
          },
        },
        series: [
          {
            name: "自来水(m³)",
            data: [820, 500, 900, 400, 1290, 1000, 600],
            type: 'line',
            smooth: true,
            symbol: 'none',
            lineStyle: {
              color: "rgba(63,139,214,1)"
            },
            areaStyle: {
              color: "rgba(63,139,214,0.3)"
            },
          }
        ]
      }

    }
  },
  created() { },
  computed: {},
  mounted() {
    this.setEcharts1()
    this.setEcharts2()
    this.setEcharts3()
  },
  methods: {
    setEcharts1() {
      let option = JSON.parse(JSON.stringify(this.option1))
      option.legend.formatter = function (name) {
        let data = option.series[0].data
        let total = 0
        let tarValue = 0
        for (let i = 0; i < data.length; i++) {
          total += data[i].value
          if (data[i].name == name) {
            tarValue = data[i].value
          }
        }
        let p = (tarValue / total * 100).toFixed(1)
        return name + " " + " " + p + "%"
      }
      echarts.init(document.getElementById("chart1")).dispose();
      let myChart = echarts.init(document.getElementById('chart1'));
      myChart.setOption(option);
    },
    setEcharts2() {
      let option = JSON.parse(JSON.stringify(this.option2))
      echarts.init(document.getElementById("chart2")).dispose();
      let myChart = echarts.init(document.getElementById('chart2'));
      myChart.setOption(option);
    },
    setEcharts3() {
      let option1 = JSON.parse(JSON.stringify(this.option3))
      option1.series[0].name = "自来水(m³)"
      option1.series[0].lineStyle.color = "rgba(63,139,214,1)"
      option1.series[0].areaStyle.color = "rgba(63,139,214,0.4)"
      echarts.init(document.getElementById("chart3-1")).dispose();
      let myChart1 = echarts.init(document.getElementById('chart3-1'));
      myChart1.setOption(option1);
      //

      let option2 = JSON.parse(JSON.stringify(this.option3))
      option2.series[0].name = "电力(KWH)"
      option2.series[0].lineStyle.color = "rgba(3,209,137,1)"
      option2.series[0].areaStyle.color = "rgba(3,209,137,0.4)"
      echarts.init(document.getElementById("chart3-2")).dispose();
      let myChart2 = echarts.init(document.getElementById('chart3-2'));
      myChart2.setOption(option2);
      //

      let option3 = JSON.parse(JSON.stringify(this.option3))
      option3.series[0].name = "天然气(m³)"
      option3.series[0].lineStyle.color = "rgba(237,166,31,1)"
      option3.series[0].areaStyle.color = "rgba(237,166,31,0.4)"
      echarts.init(document.getElementById("chart3-3")).dispose();
      let myChart3 = echarts.init(document.getElementById('chart3-3'));
      myChart3.setOption(option3);
      //

      let option4 = JSON.parse(JSON.stringify(this.option3))
      option4.series[0].name = "无烟煤(T)"
      option4.series[0].lineStyle.color = "rgba(148,31,237,1)"
      option4.series[0].areaStyle.color = "rgba(148,31,237,0.4)"
      echarts.init(document.getElementById("chart3-4")).dispose();
      let myChart4 = echarts.init(document.getElementById('chart3-4'));
      myChart4.setOption(option4);
    }
  },
}
</script>

<style scoped>
.container1 {
  position: relative;
  width: 100%;
  height: calc((100% - 26px) / 10 * 2);
  background: #fff;
  border: 1px solid #e6e8ed;
  border-radius: 5px;
  box-sizing: border-box;
  margin-bottom: 8px;
  padding: 10px 20px;
}
.container2 {
  position: relative;
  width: 100%;
  height: calc((100% - 26px) / 10 * 4);
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
}
.container2-1,
.container2-2 {
  background: #fff;
  border: 1px solid #e6e8ed;
  border-radius: 5px;
  box-sizing: border-box;
  position: relative;
  width: calc((100% - 8px) / 2);
  padding: 10px 20px;
}
.container3 {
  position: relative;
  width: 100%;
  height: calc((100% - 26px) / 10 * 4);
  background: #fff;
  border: 1px solid #e6e8ed;
  border-radius: 5px;
  box-sizing: border-box;
  padding: 10px 20px;
  display: flex;
  flex-wrap: wrap;
  overflow: auto;
}

div::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 5px;
}
div::-webkit-scrollbar-thumb {
  /*滚动条里面小方块*/
  background: rgba(209, 209, 209, 0.8);
}
.item1-out {
  position: relative;
  display: flex;
  justify-content: space-around;
  padding-top: 34px;
}
.item1-out:before {
  position: absolute;
  content: "";
  background: #e7e7e7;
  width: 1px;
  top: 30px;
  bottom: -4px;
  left: calc(100% / 6);
}
.title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}
.icon {
  width: 20px;
  height: 20px;
}
.item1-title {
  display: flex;
  font-size: 15px;
}
.item1-value {
  font-size: 20px;
  font-weight: bold;
  color: #0865c1;
  margin-top: 5px;
  text-align: center;
}
.chart-container3 {
  position: relative;
  width: 33%;
  height: 50%;
}
</style>
