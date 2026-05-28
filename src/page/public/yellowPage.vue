<template>
  <el-container id="MainContent" v-loading="!showBody" element-loading-spinner="el-icon-loading" element-loading-background="rgba(255, 255, 255, 1)">
    <div v-show="showBody">
      <el-container class="bg"> </el-container>
      <div class="header_left">
        <div class="logo_out " v-show="YPCompany.YPCompanyLogo">
          <img v-if="YPCompany.YPCompanyLogo" :src="'https://ims-cloud.obs.cn-east-3.myhuaweicloud.com/' + YPCompany.YPCompanyLogo" class="logo" />
        </div>
        <div class="company_name">{{ YPCompany.YPCompanyName }}</div>
        <div class="identification">
          <img src="../../assets/img/identification.png" />
        </div>
        <div class="top_out" v-if="false">
          <img src="../../assets/img/top20.png" /><span>TOP.73</span>
        </div>
        <div class="area">{{ YPCompany.YPCompanyArea }}</div>
      </div>
      <div class="header_right">
        <div class="tab-out">
          <div :class="current == 0 ? 'tab-item tab-item-current' : 'tab-item'" @click="setcurrent(0)">
            <div class="image-out">
              <img src="../../assets/img/zonghe.png" />
            </div>
            <div :class="current == 0 ? 'activeimg' : 'activeimg-hidden'">
              <img src="../../assets/img/activeback.png" />
              <div class="activeicon" style="bottom: 34px;">
                <img src="../../assets/img/zonghe1.png" />
              </div>
              <div class="tab-text-current">{{ $t('UI.综合') }}</div>
            </div>
            <div>{{ $t('UI.综合') }}</div>
          </div>
          <div :class="current == 1 ? 'tab-item tab-item-current' : 'tab-item'" @click="setcurrent(1)">
            <div class="image-out">
              <img src="../../assets/img/jihua.png" />
            </div>
            <div>{{ $t('UI.计划') }}</div>
            <div :class="current == 1 ? 'activeimg' : 'activeimg-hidden'">
              <img src="../../assets/img/activeback.png" />
              <div class="activeicon" style="bottom: 34px;">
                <img src="../../assets/img/jihua1.png" />
              </div>
              <div class="tab-text-current">{{ $t('UI.计划') }}</div>
            </div>
          </div>
          <div :class="current == 2 ? 'tab-item tab-item-current' : 'tab-item'" @click="setcurrent(2)">
            <div class="image-out">
              <img src="../../assets/img/pinzhi.png" />
            </div>
            <div>{{ $t('UI.质量') }}</div>
            <div :class="current == 2 ? 'activeimg' : 'activeimg-hidden'">
              <img src="../../assets/img/activeback.png" />
              <div class="activeicon">
                <img src="../../assets/img/pinzhi1.png" />
              </div>
              <div class="tab-text-current">{{ $t('UI.质量') }}</div>
            </div>
          </div>
          <div :class="current == 3 ? 'tab-item tab-item-current' : 'tab-item'" @click="setcurrent(3)">
            <div class="image-out">
              <img src="../../assets/img/shebei.png" />
            </div>
            <div>{{ $t('UI.设备') }}</div>
            <div :class="current == 3 ? 'activeimg' : 'activeimg-hidden'">
              <img src="../../assets/img/activeback.png" />
              <div class="activeicon" style="bottom: 34px;">
                <img src="../../assets/img/shebei1.png" />
              </div>
              <div class="tab-text-current">{{ $t('UI.设备') }}</div>
            </div>
          </div>
          <div :class="current == 4 ? 'tab-item tab-item-current' : 'tab-item'" @click="setcurrent(4)">
            <div class="image-out">
              <img src="../../assets/img/renyuan.png" />
            </div>
            <div>{{ $t('UI.人员') }}</div>
            <div :class="current == 4 ? 'activeimg' : 'activeimg-hidden'">
              <img src="../../assets/img/activeback.png" />
              <div class="activeicon" style="bottom: 34px;">
                <img src="../../assets/img/renyuan1.png" />
              </div>
              <div class="tab-text-current">{{ $t('UI.人员') }}</div>
            </div>
          </div>
          <div @click="setcurrent(5)" :class="current == 5 ? 'tab-item tab-item-current' : 'tab-item'">
            <div class="image-out">
              <img src="../../assets/img/gongyi.png" />
            </div>
            <div>{{ $t('UI.工艺') }}</div>
            <div :class="current == 5 ? 'activeimg' : 'activeimg-hidden'">
              <img src="../../assets/img/activeback.png" />
              <div class="activeicon" style="bottom: 34px;">
                <img src="../../assets/img/gongyi1.png" />
              </div>
              <div class="tab-text-current">{{ $t('UI.工艺') }}</div>
            </div>
          </div>
          <div class="tab-item tab-item-current1" @click="toLogin">
            <div class="activeimg1">
              <div class="image-out">
                <img src="../../assets/img/activeback.png" />
              </div>
              <div class="activeicon" style="bottom: 34px;">
                <img src="../../assets/img/yun1.png" />
              </div>
            </div>
          </div>
        </div>
        <div class="user">{{ UserName }}</div>
      </div>
      <div class="main">
        <div class="content1">
          <!--<div v-if="current!=0">
                    <div class="tab-out2">
                        <div :class="current1=='1'?'tab-item2 tab-item2-current':'tab-item2'" @click="sertCurrentChart(1)">
                            近1月
                        </div>
                        <div :class="current1=='2'?'tab-item2 tab-item2-current':'tab-item2'" @click="sertCurrentChart(2)">
                            近3月
                        </div>
                        <div :class="current1=='3'?'tab-item2 tab-item2-current':'tab-item2'" @click="sertCurrentChart(3)">
                            近6月
                        </div>
                        <div @click.stop="sertCurrentChart(4)" :class="current1=='4'?'tab-item2 tab-item2-current':'tab-item2'">近1年</div>
                    </div>
                    <div id="echarts_c1" class="charts" _echarts_instance_="ec_1598606656708" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height: 450px">
                    </div>
                </div>-->
          <div class="content1_item1">
            <div class="content1_title">{{ $t('UI.公司概况') }}</div>
            <div class="content1_content">
              {{ YPCompany.YPCompanyIntroduction }}
            </div>
          </div>
          <div class="content1_item2">
            <div class="content1_title">{{ $t('UI.业务范围') }}</div>
            <div class="content1_content">
              {{ YPCompany.YPCompanySlogan }}
            </div>
          </div>
          <div class="content1_item3">
            <div class="content1_title">{{ $t('UI.服务客户') }}</div>
            <div class="content1_content" v-show="YPCompanyCustomers">
              <div v-for="(item, index) in YPCompanyCustomers" :key="index" class="customer_name">
                {{ item.CustomerName }}
              </div>
            </div>
          </div>
        </div>
        <!--<div class="content1">
            <div id="echarts_c1" class="charts" _echarts_instance_="ec_1598606656708" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height: 500px">
            </div>
        </div>-->
        <div class="content2">
          <div id="echarts_c2" class="charts" style="webkit-tap-highlight-color: transparent; user-select: none; position: relative; height: 500px"></div>
        </div>
        <div class="content3">
          <div class="content3_item1">
            <div class="content1_title">{{ $t('UI.资质认证') }}</div>
            <div class="content1_content" v-show="YPCompany.YPCompanyQualifications">
              <div v-for="(item, index) in YPCompany.YPCompanyQualifications" :key="index" style="color: #ffbb2a;display:flex;align-items:center">
                <img src="../../assets/img/circle1.png" style="position:relative;float:left;width:10px;height:10px;margin-right:4px" />
                {{ item.YPQualificationName }}
              </div>
            </div>
          </div>
          <!--<div class="content3_item1" v-if="current!=0">
                    <div class="group-item">
                        <div class="group-top">
                            <div class="top-name">最大值</div>
                            <div class="top-name-1">ZUIDAZHI</div>
                        </div>
                        <div class="group-bottom">
                            <el-progress :percentage="MaxRate" :stroke-width="6" color="#b6002e"></el-progress>
                        </div>
                    </div>
                    <div class="group-item">
                        <div class="group-top">
                            <div class="top-name">最小值</div>
                            <div class="top-name-1">ZUIXIAOZHI</div>
                        </div>
                        <div class="group-bottom">
                            <el-progress :percentage="MinRate" :stroke-width="6" color="#b6002e"></el-progress>
                        </div>
                    </div>
                </div>-->
          <div class="content3_item2">
            <div class="progress_out">
              <el-progress type="circle" :percentage="YPCompany.OverallScore" :stroke-width="14" color="#b6002e" width="110" :show-text="false"></el-progress>
              <div class="progress_text">
                <span>{{ YPCompany.OverallScore }}</span><span class="progress_per">%</span>
              </div>
              <div class="progress_title">{{ $t('UI.综合评分') }}</div>
            </div>
            <div class="progress_out">
              <el-progress type="circle" :percentage="YPCompany.OverallScore" :stroke-width="14" color="#b6002e" width="110" :show-text="false"></el-progress>
              <div class="progress_text">
                <span>{{ YPCompany.OverallLevel }}</span><span class="progress_per">{{ $t('UI.级') }}</span>
              </div>
              <div class="progress_title">{{ $t('UI.雷达评级') }}</div>
            </div>
          </div>
        </div>
        <div class="charts-container">
          <div class="charts-out">
            <div class="charts-bottom-out">
              <!--<div class="charts-bottom-text">计划达成率</div>-->
              <div id="charts_bottom1" class="charts" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height:100%;width:100%;"></div>
            </div>
            <div class="charts-bottom-out">
              <div id="charts_bottom2" class="charts" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height:100%;width:100%;"></div>
            </div>
            <div class="charts-bottom-out">
              <div id="charts_bottom3" class="charts" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height:100%;width:100%;"></div>
            </div>
            <div class="charts-bottom-out">
              <div id="charts_bottom4" class="charts" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height:100%;width:100%;"></div>
            </div>
            <div class="charts-bottom-out">
              <div id="charts_bottom5" class="charts" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height:100%;width:100%;"></div>
            </div>
          </div>
        </div>
        <div class="footer">
          <div class="footer_left">
            技术支持&emsp;注塑云 · YellowPage&emsp;|&emsp;成型行业掌上数字工厂
          </div>
          <div class="footer_right">
            地址：{{ YPCompany.YPCompanyAddress }}&emsp;&emsp;&emsp;热线：{{
            YPCompany.YPCompanyPhone
          }}
          </div>
        </div>
      </div>
      <div class="pop-container" v-if="showPop" @click="showPop = false">
        <div class="pop-out">
          <div class="pop-bg"></div>
          <div class="pop-in" @click.stop>
            <div class="pop-title-out">
              <img src="../../assets/img/activeback.png" style="position:absolute;left:0;bottom:0" />{{ popText }}
            </div>
            <div class="pop-close" @click="showPop = false">
              <i class="el-icon-close"></i>
            </div>
            <div style="display:flex;justify-content:center;padding-top:60px;padding-left:20px;">
              <div>
                <div class="tab-out2">
                  <div :class="
                    current1 == '1'
                      ? 'tab-item2 tab-item2-current'
                      : 'tab-item2'
                  " @click="sertCurrentChart(1)">{{ $t('UI.近1月') }}</div>
                  <div :class="
                    current1 == '2'
                      ? 'tab-item2 tab-item2-current'
                      : 'tab-item2'
                  " @click="sertCurrentChart(2)">{{ $t('UI.近3月') }}</div>
                  <div :class="
                    current1 == '3'
                      ? 'tab-item2 tab-item2-current'
                      : 'tab-item2'
                  " @click="sertCurrentChart(3)">{{ $t('UI.近6月') }}</div>
                  <div @click.stop="sertCurrentChart(4)" :class="
                    current1 == '4'
                      ? 'tab-item2 tab-item2-current'
                      : 'tab-item2'
                  ">{{ $t('UI.近1年') }}</div>
                </div>
                <div id="echarts_c1" class="charts" style="webkit-tap-highlight-color: transparent;user-select: none;position: relative;height: 400px"></div>
              </div>
              <div class="content3_item1_pop">
                <div class="group-item">
                  <div class="group-top">
                    <div class="top-name">{{ $t('UI.最大值') }}</div>
                    <div class="top-name-1">MAX</div>
                  </div>
                  <div class="group-bottom">
                    <el-progress :percentage="MaxRate" :stroke-width="6" color="#b6002e"></el-progress>
                  </div>
                </div>
                <div class="group-item" style="margin-top:20px">
                  <div class="group-top">
                    <div class="top-name">{{ $t('UI.最小值') }}</div>
                    <div class="top-name-1">MIN</div>
                  </div>
                  <div class="group-bottom">
                    <el-progress :percentage="MinRate" :stroke-width="6" color="#b6002e"></el-progress>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  </el-container>
</template>
<script>
// import echarts from "echarts";

let echarts = require("echarts");
export default {
  data: function () {
    return {
      showBody: false,
      popText: "",
      showPop: false,
      YPCompany: {},
      OBSUrl: "",
      current: 0,
      current1: 1,
      YPCompanyCustomers: [],
      StartDate: "",
      EndDate: "",
      MaxRate: "",
      MinRate: "",
      UserName: ""
    };
  },
  mounted() {
    if (this.$store.state.UserName) {
      this.UserName = this.$store.state.UserName;
    }
    let date_30 = this.$moment()
      .subtract("days", 29)
      .format("YYYY-MM-DD");
    let date = this.$moment()
      .subtract("days", 1)
      .format("YYYY-MM-DD");
    this.StartDate = date_30;
    this.EndDate = date;
    this.getCompany();
  },
  methods: {
    toLogin() {
      if (this.$store.state.UserCodeCloud && this.$store.state.password && this.$store.state.UserId) {
        this.$router.push("/home");
      } else {
        this.$router.push("/login");
      }
    },
    sertCurrentChart(index) {
      this.current1 = index;
      if (index == 1) {
        //30天
        let date_30 = this.$moment()
          .subtract("days", 29)
          .format("YYYY-MM-DD");
        let date = this.$moment().format("YYYY-MM-DD");
        this.StartDate = date_30;
        this.EndDate = date;
      }
      if (index == 2) {
        //3个月
        let date_3_month = this.$moment()
          .subtract("months", 3)
          .format("YYYY-MM-DD");
        let date = this.$moment().format("YYYY-MM-DD");
        this.StartDate = date_3_month;
        this.EndDate = date;
      }
      if (index == 3) {
        //年
        let date_6_month = this.$moment()
          .subtract("months", 6)
          .format("YYYY-MM-DD");
        let date = this.$moment().format("YYYY-MM-DD");
        this.StartDate = date_6_month;
        this.EndDate = date;
      }
      if (index == 4) {
        //年
        let date_12_month = this.$moment()
          .subtract("months", 12)
          .format("YYYY-MM-DD");
        let date = this.$moment().format("YYYY-MM-DD");
        this.StartDate = date_12_month;
        this.EndDate = date;
      }
      echarts.init(document.getElementById("echarts_c1")).dispose();
      this.getSnapshotDayRecord(this.YPCompany.YPCompanyId);
    },
    setcurrent(item) {
      this.current = item;
      if (this.current == 0) {
        this.$nextTick(() => {
          this.getCompany();
        });
      }
      if (this.current == 1) {
        this.showPop = true;
        this.MaxRate = 0;
        this.MinRate = 0;
        this.popText = this.$t('UI.计划达成率');
        this.$nextTick(() => {
          this.getSnapshotDayRecord(this.YPCompany.YPCompanyId);
        });
      }
      if (this.current == 2) {
        this.showPop = true;
        this.MaxRate = 0;
        this.MinRate = 0;
        this.popText = this.$t('UI.一次性良品率');
        this.$nextTick(() => {
          this.getSnapshotDayRecord(this.YPCompany.YPCompanyId);
        });
      }
      if (this.current == 3) {
        this.showPop = true;
        this.MaxRate = 0;
        this.MinRate = 0;
        this.popText = this.$t('UI.设备稼动率');
        this.$nextTick(() => {
          this.getSnapshotDayRecord(this.YPCompany.YPCompanyId);
        });
      }
      if (this.current == 4) {
        this.showPop = true;
        this.MaxRate = 0;
        this.MinRate = 0;
        this.popText = this.$t('UI.综合生产效率');
        this.$nextTick(() => {
          this.getSnapshotDayRecord(this.YPCompany.YPCompanyId);
        });
      }
      if (this.current == 5) {
        this.showPop = true;
        this.MaxRate = 0;
        this.MinRate = 0;
        this.popText = this.$t('UI.制程精密度');
        this.$nextTick(() => {
          this.getSnapshotDayRecord(this.YPCompany.YPCompanyId);
        });
      }
    },
    getSnapshotDayRecord: function (YPCompanyId) {
      this.$httpCloud
        .get("/api/YPSnapshotDay/GetSnapshotDayRecord", {
          companyId: YPCompanyId,
          StartDate: this.StartDate,
          EndDate: this.EndDate
        })
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.MaxRate = 0;
            this.MinRate = 0;
            let filter = result.filter(a => {
              return a.YPPlateId == this.current;
            });
            let date = [];
            let rate = [];
            if (filter.length > 0) {
              this.MaxRate = (filter[0].MaxRate * 100).toFixed(2);
              this.MinRate = (filter[0].MinRate * 100).toFixed(2);
              filter[0].SnapshotDayDetails.forEach(item => {
                date.push(this.$moment(item.SnapshotDate).format("YYYY-MM-DD"));
                rate.push(item.Rate * 100);
              });
            }
            echarts.init(document.getElementById("echarts_c1")).dispose();
            let myChart = echarts.init(document.getElementById("echarts_c1"));
            let option = {
              visualMap: {
                show: false,
                type: "continuous",
                seriesIndex: 0,
                min: 0,
                max: 100
              },
              tooltip: {
                formatter: function (params) {
                  return params.name + "：" + params.data.toFixed(2) + "%";
                }
              },
              xAxis: {
                type: "category",
                data: date,
                axisLine: {
                  lineStyle: {
                    // 设置x轴颜色
                    color: "#999999",
                    fontColor: "#7f7f7f"
                  }
                }
              },
              yAxis: {
                type: "value",
                axisLine: {
                  show: false,
                  lineStyle: {
                    // 设置x轴颜色
                    color: "#999999",
                    fontColor: "#7f7f7f"
                  }
                },
                axisTick: {
                  show: false
                },
                splitLine: {
                  show: true,
                  lineStyle: {
                    color: "#3e414a"
                  }
                }
              },
              series: [
                {
                  data: rate,
                  type: "line",
                  //smooth: true
                  areaStyle: {}
                }
              ]
            };

            // 使用刚指定的配置项和数据显示图表。
            myChart.setOption(option);
            window.addEventListener("resize", function () {
              myChart.resize();
            });
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
    },
    getCompany() {
      //url: this.imsCloudAPIHost + '/api/YPCompany/GetYellowPageCompanyId?domainname=' + 'longchou.zhusu.cloud',
      //url: this.imsCloudAPIHost + '/api/YPCompany/GetYellowPageCompanyId?domainname=' + 'kraussmaffei.zhusu.cloud',
      this.$httpCloud
        .get(
          "/api/ypcompany/getyellowpagecompanyid?domainname=" + document.domain
          // "/api/YPCompany/GetYellowPageCompanyId?domainname=" +
          // "longchou.zhusu.cloud"
          // '/api/YPCompany/GetYellowPageCompanyId?domainname=' + 'kraussmaffei.zhusu.cloud',
        )
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.$store.commit("setYellowPage", result);
            if (result == "0") {
              //黄页公司返回0的时候，直接跳转登录页
              this.toLogin();
              return;
            }
            this.showBody = true;
            this.getCompanyInfo(result);
            this.getCompanyCustomer(result);
            this.getCompanyPlate(result);
            this.getSnapshotDayRecordBottom(result);

            if (this.current != 0) {
              this.getSnapshotDayRecord(result);
            }
          } else {
            this.showBody = true;
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        }).catch(() => {
          this.showBody = true;
          this.$router.push("/login");
        });
    },
    getSnapshotDayRecordBottom: function (YPCompanyId) {
      let date_30 = this.$moment()
        .subtract("days", 29)
        .format("YYYY-MM-DD");
      let date = this.$moment().format("YYYY-MM-DD");
      this.$httpCloud
        .get("/api/YPSnapshotDay/GetSnapshotDayRecord", {
          companyId: YPCompanyId,
          StartDate: date_30,
          EndDate: date
        })
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.MaxRate = 0;
            this.MinRate = 0;
            let filter1 = result.filter(a => {
              return a.YPPlateId == 1;
            });
            let date = [];
            let rate1 = [];
            if (filter1.length > 0) {
              this.MaxRate = (filter1[0].MaxRate * 100).toFixed(2);
              this.MinRate = (filter1[0].MinRate * 100).toFixed(2);
              filter1[0].SnapshotDayDetails.forEach(item => {
                date.push(this.$moment(item.SnapshotDate).format("YYYY-MM-DD"));
                rate1.push(item.Rate * 100);
              });
            }
            let filter2 = result.filter(a => {
              return a.YPPlateId == 2;
            });
            let rate2 = [];
            if (filter2.length > 0) {
              this.MaxRate = (filter2[0].MaxRate * 100).toFixed(2);
              this.MinRate = (filter2[0].MinRate * 100).toFixed(2);
              filter2[0].SnapshotDayDetails.forEach(item => {
                rate2.push(item.Rate * 100);
              });
            }
            let filter3 = result.filter(a => {
              return a.YPPlateId == 3;
            });
            let rate3 = [];
            if (filter3.length > 0) {
              this.MaxRate = (filter3[0].MaxRate * 100).toFixed(2);
              this.MinRate = (filter3[0].MinRate * 100).toFixed(2);
              filter3[0].SnapshotDayDetails.forEach(item => {
                rate3.push(item.Rate * 100);
              });
            }
            let filter4 = result.filter(a => {
              return a.YPPlateId == 4;
            });
            let rate4 = [];
            if (filter4.length > 0) {
              this.MaxRate = (filter4[0].MaxRate * 100).toFixed(2);
              this.MinRate = (filter4[0].MinRate * 100).toFixed(2);
              filter4[0].SnapshotDayDetails.forEach(item => {
                rate4.push(item.Rate * 100);
              });
            }
            let filter5 = result.filter(a => {
              return a.YPPlateId == 5;
            });
            let rate5 = [];
            if (filter5.length > 0) {
              this.MaxRate = (filter5[0].MaxRate * 100).toFixed(2);
              this.MinRate = (filter5[0].MinRate * 100).toFixed(2);
              filter5[0].SnapshotDayDetails.forEach(item => {
                rate5.push(item.Rate * 100);
              });
            }

            echarts.init(document.getElementById("charts_bottom1")).dispose();
            echarts.init(document.getElementById("charts_bottom2")).dispose();
            echarts.init(document.getElementById("charts_bottom3")).dispose();
            echarts.init(document.getElementById("charts_bottom4")).dispose();
            echarts.init(document.getElementById("charts_bottom5")).dispose();
            let myChart1 = echarts.init(
              document.getElementById("charts_bottom1")
            );
            let myChart2 = echarts.init(
              document.getElementById("charts_bottom2")
            );
            let myChart3 = echarts.init(
              document.getElementById("charts_bottom3")
            );
            let myChart4 = echarts.init(
              document.getElementById("charts_bottom4")
            );
            let myChart5 = echarts.init(
              document.getElementById("charts_bottom5")
            );
            let option = {
              visualMap: {
                show: false,
                type: "continuous",
                seriesIndex: 0,
                min: 0,
                max: 100
              },

              grid: {
                left: "10%",
                right: "0px",
                bottom: "0%",
                top: "40px",
                containLabel: true
              },
              title: {
                right: 0,
                top: 0,
                textStyle: {
                  color: "#c3c3c3",
                  fontSize: 15
                },
                text: ""
              },
              tooltip: {
                trigger: "axis",
                formatter: function (params) {
                  return params.name + "：" + params.data.toFixed(2) + "%";
                }
              },
              xAxis: {
                type: "category",
                data: date,
                axisLabel: {
                  //rotate: 15
                },
                axisLine: {
                  lineStyle: {
                    // 设置x轴颜色
                    color: "#999999",
                    fontColor: "#7f7f7f"
                  }
                }
              },
              yAxis: {
                type: "value",
                axisLine: {
                  show: true,
                  lineStyle: {
                    // 设置x轴颜色
                    color: "#999999",
                    fontColor: "#7f7f7f"
                  }
                },
                axisTick: {
                  show: true
                },
                splitLine: {
                  show: true,
                  lineStyle: {
                    color: "#3e414a"
                  }
                }
              },
              series: [
                {
                  symbol: "none",
                  //data: rate1,
                  data: [],
                  type: "line"
                  //smooth: true
                  //areaStyle: {}
                }
              ]
            };
            let option1 = JSON.parse(JSON.stringify(option));
            let option2 = JSON.parse(JSON.stringify(option));
            let option3 = JSON.parse(JSON.stringify(option));
            let option4 = JSON.parse(JSON.stringify(option));
            let option5 = JSON.parse(JSON.stringify(option));
            option1.series[0].data = rate1;
            option1.title.text = this.$t('UI.计划达成率 %');
            option2.series[0].data = rate2;
            option2.title.text = this.$t('UI.一次良品率 %');
            option3.series[0].data = rate3;
            option3.title.text = this.$t('UI.设备稼动率 %');
            option4.series[0].data = rate4;
            option4.title.text = this.$t('UI.综合生产效率 %');
            option5.series[0].data = rate5;
            option5.title.text = this.$t('UI.制程精密度 %');
            // 使用刚指定的配置项和数据显示图表。
            myChart1.setOption(option1);
            myChart2.setOption(option2);
            myChart3.setOption(option3);
            myChart4.setOption(option4);
            myChart5.setOption(option5);
            window.addEventListener("resize", function () {
              myChart1.resize();
              myChart2.resize();
              myChart3.resize();
              myChart4.resize();
              myChart5.resize();
            });
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
    },
    getCompanyInfo(YPCompanyId) {
      this.$httpCloud
        .get("/api/YPCompany/GetById?id=" + YPCompanyId)
        .then(res => {
          if (res.status == 200) {
            this.YPCompany = JSON.parse(res.data);
            this.YPCompany.OverallScore = (
              this.YPCompany.OverallScore * 100
            ).toFixed(2);
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
    },
    getCompanyCustomer(YPCompanyId) {
      let filters = [];
      filters.push({
        FieldName: "YPCompanyId",
        Value: YPCompanyId,
        Operator: "Equals"
      });
      this.$httpCloud
        .post("/api/YPCompanyCustomer/GetList", JSON.stringify(filters))
        .then(res => {
          if (res.status == 200) {
            this.YPCompanyCustomers = JSON.parse(res.data);
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
    },
    getCompanyPlate(YPCompanyId) {
      this.$httpCloud
        .get("/api/YPCompany/GetYPCompanyPlate?companyId=" + YPCompanyId)
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);

            let indicator = [];
            let value = [];
            let name = [];
            result.forEach(item => {
              indicator.push({ name: item.YPPlateName, max: 1 });
              value.push(item.Rate);
              name.push(item.YPPlateName);
            });

            echarts.init(document.getElementById("echarts_c2")).dispose();
            let myChart = echarts.init(document.getElementById("echarts_c2"));

            let option = {
              title: {
                //text: this.$t('UI.基础雷达图')
              },
              tooltip: {
                formatter: function (params) {
                  let list = [];
                  let listItem = "";
                  for (let i = 0; i < params.data.name.length; i++) {
                    list.push(
                      params.data.name[i] +
                      "：" +
                      (params.data.value[i] * 100).toFixed(2) +
                      "%"
                    );
                  }
                  listItem = list.join("<br>");
                  return '<div class="showBox">' + listItem + "</div>";
                }
              },
              axisName: {
                formatter: function (params) {
                  return params;
                }
              },
              legend: {
                show: false
                //data: [this.$t('UI.预算分配（Allocated Budget）'), this.$t('UI.实际开销（Actual Spending）')]
              },
              radar: {
                // shape: 'circle',
                name: {
                  textStyle: {
                    color: "#fff",
                    //backgroundColor: '#999',
                    fontSize: 20,
                    fontFamily: "Microsoft YaHei",
                    fontWeight: "bold"
                  }
                },
                radius: 150,
                indicator: indicator,
                axisLine: {
                  // 坐标轴线
                  show: false // 默认显示，属性show控制显示与否
                },
                splitArea: {
                  show: true,
                  areaStyle: {
                    color: [
                      "rgb(58,58,63)",
                      "rgba(58,58,63,0.70196)",
                      "rgba(58,58,63,0.30196)",
                      "rgba(58,58,63,0.10196)",
                      ""
                    ] // 图表背景网格的颜色
                  }
                },
                splitLine: {
                  show: true,
                  lineStyle: {
                    width: 1,
                    color: "rgb(58,58,63)" // 图表背景网格线的颜色
                  }
                }
              },
              series: [
                {
                  name: "",
                  type: "radar",
                  symbol: "none",
                  // areaStyle: {normal: {}},
                  data: [
                    {
                      value: value,
                      name: name
                    }
                  ],
                  lineStyle: {
                    width: 6,
                    color: "rgb(182, 0, 46)"
                  },
                  areaStyle: {
                    type: "default",
                    color: "rgb(182, 0, 46,0.502)"
                  }
                }
              ]
            };

            // 使用刚指定的配置项和数据显示图表。
            myChart.setOption(option);
            window.addEventListener("resize", function () {
              myChart.resize();
            });
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
    }
  }
};
</script>

<style scoped>
[v-cloak] {
  display: none;
}

#MainContent {
  background-color: #191919;
  height: 100%;
  z-index: 1;
  min-height: 900px;
}

.bg {
  position: fixed;
  background: url(../../assets/img/bg_01.png) no-repeat;
  background-size: cover;
  height: 100%;
  width: 100%;
  opacity: 0.3;
}

.header_left {
  position: absolute;
  display: flex;
  left: 143px;
  top: 60px;
  z-index: 20;
}

.logo_out {
  border-radius: 12px;
  background-color: rgb(255, 255, 255);
  width: 47px;
  height: 47px;
}

.logo {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 12px;
}

.company_name {
  font-size: 24px;
  font-family: "Microsoft YaHei";
  color: #ffffff;
  font-weight: bold;
  text-transform: uppercase;
  line-height: 47px;
  padding-left: 15px;
}

.identification {
  margin: 11px 0 0 4px;
}

.top_out {
  display: flex;
  border-radius: 4px;
  background-color: rgb(182, 0, 46);
  margin-top: 12px;
  margin-left: 22px;
  width: 83px;
  height: 24px;
}

.top_out img {
  width: 12px;
  height: 12px;
  padding: 6px;
}

.top_out span {
  font-size: 14px;
  line-height: 24px;
  color: #fff;
}

.area {
  border-width: 1px;
  border-color: rgb(137, 145, 155);
  border-style: solid;
  border-radius: 8px;
  opacity: 0.502;
  margin-top: 12px;
  margin-left: 10px;
  height: 22px;
  line-height: 22px;
  padding: 0 6px;
  color: #89919b;
  font-size: 12px;
}

.header_right {
  position: absolute;
  display: flex;
  right: 140px;
  top: 0px;
  height: 135px;
  z-index: 20;
}

.tab-out {
  display: flex;
  font-size: 14px;
  width: 500px;
  margin: 60px auto 0px;
  text-align: center;
}

.tab-item {
  width: 60px;
  margin: 0 10px;
  color: #3e414a !important;
  position: relative;
  cursor: pointer;
}
.activeimg-hidden {
  display: none;
}
/*.tab-item:hover {
                width: 78px;
                position: relative;
            }
            .tab-item:hover .activeimg-hidden {
                display:block;
                width: 100%;
                height: 247px;
                bottom: 0px;
                left: 0px;
                border-radius: 39px;
                position: absolute;
                background-color: rgb(182, 0, 46, 0.922);
                z-index: 10;
            }
              
                    .tab-item:hover .activeimg-hidden img {
                        width: 100%;*/
/*height: 100%;*/
/*position: absolute;
                        bottom: 0px;
                        left: 0px;
                    }*/

.tab-item-current,
.tab-item-current1 {
  width: 78px;
  position: relative;
  /*margin: 0 10px*/
}

.tab-item img {
  width: 25px;
}

.tab-item .activeimg {
  width: 78px;
  height: 247px;
  bottom: 0px;
  left: 0px;
  border-radius: 39px;
  position: absolute;
  background-color: rgb(182, 0, 46, 0.922);
  z-index: 10;
}

.tab-item .activeimg1 {
  width: 78px;
  height: 247px;
  bottom: 0px;
  left: 0px;
  border-radius: 39px;
  position: absolute;
  background-color: #272727;
  z-index: 10;
}

.image-out {
  width: 30px;
  height: 40px;
  margin: auto;
}

.tab-item .activeimg img,
.tab-item .activeimg1 img {
  width: 100%;
  /*height: 100%;*/
  position: absolute;
  bottom: 0px;
  left: 0px;
}

.activeicon {
  position: absolute;
  top: 170px;
  text-align: center;
  width: 100%;
  color: #fff;
}

.activeicon:first-child {
  position: absolute;
  bottom: 32px;
  text-align: center;
  width: 100%;
  color: #fff;
}

.activeicon img:first-child {
  font-size: 32px;
}

.activeicon img {
  width: 34px !important;
  position: relative !important;
}

.tab-item-current1 .activeicon img {
  top: 3px;
}

.main {
  position: relative;
  width: 100%;
  min-height: 500px;
  padding: 160px 144px 0;
  box-sizing: border-box;
  display: flex;
  height: 100%;
}

.content1 {
  /*position:absolute;
                left:144px;
                top:240px;*/
  width: 420px;
}

.content1_item1,
.content1_item2,
.content1_item3 {
  padding-bottom: 20px;
}

.content1_title {
  border-radius: 8px;
  background-color: rgb(182, 0, 46);
  height: 36px;
  line-height: 36px;
  padding: 0 16px;
  font-size: 16px;
  color: #ffffff;
  display: inline-block;
}

.content1_content {
  padding: 15px;
  color: #89919b;
  font-size: 14px;
  line-height: 21px;
}

.content2 {
  width: 600px;
  margin: 0 auto;
}

.content3 {
  width: 440px;
}

.customer_name {
  width: 50%;
  float: left;
}

.customer_name:nth-of-type(2n) {
  text-align: right;
}

.footer {
  position: absolute;
  width: calc(100% - 288px);
  bottom: 60px;
  box-sizing: border-box;
  display: flex;
  font-size: 12px;
  color: #89919b;
  line-height: 2.333;
}

.footer_left {
  width: 50%;
}

.footer_right {
  width: 50%;
  text-align: right;
}

.content3_item1 {
  height: 210px;
}

.content3_item2 {
  display: flex;
}

.progress_out {
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 50%;
  background-color: rgb(20, 19, 25);
  width: 124px;
  height: 124px;
  margin: 15px;
  position: relative;
}

.content3_item2 .el-progress {
  padding: 7px;
}

>>> .el-progress path:first-child {
  stroke: #26262b;
}

.progress_text {
  position: absolute;
  width: 124px;
  height: 124px;
  top: 0;
  left: 0;
  text-align: center;
  font-size: 24px;
  color: #fff;
  line-height: 124px;
}
.progress_title {
  color: #fff;
  text-align: center;
  padding-top: 15px;
  font-size: 20px;
  font-weight: bold;
}
.progress_per {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.2);
  padding-left: 2px;
}

.group-item {
  width: 100%;
  position: relative;
  height: 40px;
  padding-bottom: 10px;
  padding-left: 15px;
}

.group-top {
  position: relative;
  width: 100%;
  height: 24px;
}

.group-item .top-name,
.group-item .top-name-1 {
  float: left;
  padding-right: 5px;
}

.top-name {
  color: #ffffff;
  font-size: 16px;
  line-height: 20px;
}

.top-name-1 {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.2);
  line-height: 20px;
}

>>> .group-bottom .el-progress-bar {
  width: 160px;
}

>>> .group-bottom .el-progress-bar__outer {
  background-color: #26262b;
}

.group-item-right .process-out .flex {
  flex-flow: row-reverse;
  padding-right: 0 !important;
}

.group-item-right .process-out .flex .percentage {
  padding-right: 5px;
}

.percentage {
  color: #999999;
  font-size: 10px;
  width: auto;
}

.tab-out2 {
  display: flex;
  font-size: 13px;
  width: 400px;
  height: 35px;
  line-height: 35px;
  margin: 0 auto;
  text-align: center;
  color: #ffffff;
}

.tab-item2 {
  width: 100px;
  cursor: pointer;
}

.tab-item2-current {
  color: #ffbb2a;
  background-color: rgb(255, 187, 42, 0.102);
  border-radius: 25px;
}
.user {
  position: absolute;
  right: -60px;
  top: 60px;
  line-height: 30px;
  color: #fff;
}
.charts-container {
  position: absolute;
  width: 100%;
  height: 200px;
  bottom: 100px;
  left: 0;
}
.charts-out {
  position: relative;
  width: calc(100% - 288px);
  height: 100%;
  margin: auto;
  display: flex;
}
.charts-bottom-out {
  position: relative;
  width: 25%;
}
.charts-bottom-text {
  position: absolute;
  font-size: 12px;
  color: #ffffff;
  text-align: right;
  top: 0;
  right: 0;
}

.tab-text-current {
  position: absolute;
  bottom: 15px;
  color: #ffffff;
  text-align: center;
  width: 100%;
}
.pop-container {
  position: fixed;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
  background-color: rgba(0, 0, 0, 0.85);
  z-index: 30;
}
.pop-out {
  position: absolute;
  width: 1000px;
  height: 530px;
  margin: auto;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  box-sizing: border-box;
  background-color: #0f0f0f;
}
.pop-close {
  position: absolute;
  right: 0;
  top: 0;
}
.pop-bg {
  position: absolute;
  width: 100%;
  height: 100%;
  background: url(../../assets/img/bg_01.png) no-repeat;
  /* background-color: #0f0f0f; */
  opacity: 0.3;
}
.pop-in {
  position: relative;
  width: 100%;
  height: 100%;
  background-size: 1916px 937px;
  background-position: left top;
}
.pop-title-out {
  position: absolute;
  left: 60px;
  top: 0;
  width: 78px;
  height: 190px;
  border-bottom-right-radius: 39px;
  border-bottom-left-radius: 39px;
  color: #ffffff;
  font-size: 19px;
  display: flex;
  flex-wrap: wrap;
  padding: 0 30px;
  box-sizing: border-box;
  align-items: center;
  background-color: rgb(182, 0, 46, 0.922);
}
.el-icon-close {
  color: #5a5a5a;
  font-size: 38px;
  cursor: pointer;
  margin-right: 60px;
  padding-top: 50px;
}
.el-icon-close:hover {
  color: #9c9c9c;
}
.pop-text {
  font-size: 20px;
  color: #ffffff;
  text-align: center;
  padding-top: 20px;
}
.content3_item1_pop {
  padding-top: 290px;
  margin-left: 30px;
}
</style>
