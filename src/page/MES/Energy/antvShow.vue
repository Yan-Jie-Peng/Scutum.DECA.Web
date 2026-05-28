<template>
  <!-- v-loading="!loadedGraph ||!loadedNode" -->
  <div class="antv-component1" :element-loading-text="loadingText">
    <!-- 液位计报警的音频 -->
    <audio id="audio" ref="audio" class="aud" v-show="false" loop>
      <source :src="musicSrc" />
    </audio>
    <!-- :style="{height: formPage.pageHeight+'px',width: formPage.pageWidth+'px'}" -->
    <div class="antv-wrapper" :style="{height:showHeight+'px',width:showWidth+'px'}">
      <div class="wrapper-canvas" id="wrapper" :style="{height:showHeight+'px',width:showWidth+'px'}"></div>
      <!-- 鼠标点击左键，组态参数弹出框 -->
      <div v-for="(item,index) in componentsList " :key="item.id" :id="'dialogOut'+item.id" style="position:relative">
        <antvShowDialog :ref="'antvShowDialog'+item.id" :id="item.id" :allTanksObj="allTanksObj" @closeDialog="closeDialog" :alarmLevelIDs="alarmLevelIDs" :closedVideoAlarms="closedVideoAlarms" @updateAlarmLevelIDS="updateAlarmLevelIDS" :allTagObj="allTagObj" :defaultWidth="defaultWidth" :defaultHeight="defaultHeight"></antvShowDialog>
      </div>
      <!-- 鼠标点击右键，动作弹出框 -->
      <div class="paramsDialog" ref="paramsDialogRight" v-show="editVisibleRight" :style="{left:paramsDialogLeft+'px',top:paramsDialogTop+'px',width:paramsDialogWidth+'px',padding:0,'padding-top':0}" @click.stop>
        <div style="position:relative;height:30px;width:100%">
          <el-icon style="position:absolute;right:12px;top:6px;font-size:18px;color:#666;cursor:pointer" @click="editVisibleRight=false">
            <Close />
          </el-icon>
        </div>
        <el-divider content-position="left" style="margin:0"></el-divider>
        <el-menu>
          <el-menu-item :index="index" v-for="(item,index) in rightActionsList" :key="index" style="background-color:#ebebeb" class="action-item">
            <span class="contextMenu-do" @click="doAction(item)">{{item.name}} </span>
          </el-menu-item>
        </el-menu>
      </div>
    </div>
    <!-- 酒罐路线进行搅拌、清洗、喷淋 -->
    <el-dialog draggable custom-class="diglog-small dialog-daoguan" :append-to-body="true" :title="ActionRouteDialogName" v-model="ActionRouteDialogVisible" :close-on-click-modal="false" top='100px'>
      <span v-loading="ActionRouteDialogLoading">
        <el-form ref="formDataActionRoute" :model="formDataActionRoute" label-width="100px" :rules="ruleFormActionRoute">
          <el-row>
            <el-col :span="24">
              <el-form-item :label="$t('UI.选择路线')" prop="RouteId">
                <el-select v-model="formDataActionRoute.RouteId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeActionRoute">
                  <el-option v-for="(item, index) in ActionRouteList" :value="item.RouteId" :label="item.RouteName" :key="index" :disabled="!item.IsEnable">
                    <span style="float: left">{{item.RouteName }}</span>
                    <el-tooltip class="box-item" effect="light" :content="item.Message" placement="top">
                      <span style="float:right;color:red" v-show="!item.IsEnable">{{ $t('UI.禁用') }}</span>
                    </el-tooltip>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeNameActionRoute">
          <el-tab-pane :label="$t('UI.泵')" name="first" v-if="ActionRouteDialogName!='搅拌'">
            <el-table max-height="240" :data="formDataActionRoute.RoutePumps" border class="table" ref="multipleTable" header-cell-class-name="table-header">
              <!-- <el-table-column label="编码" prop="PumpCode">
              </el-table-column> -->
              <el-table-column :label="$t('UI.泵名称')" prop="PumpName">
              </el-table-column>
              <el-table-column :label="$t('UI.是否启动')" prop="NeedOpen">
                <template #default="scope">
                  <el-switch v-model="scope.row.NeedOpen"></el-switch>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.阀门（开）')" name="second">
            <el-table max-height="240" :data="formDataActionRoute.RouteValvesOpen" border class="table" ref="multipleTable" header-cell-class-name="table-header">
              <el-table-column :label="$t('UI.编码')" prop="ValveCode">
              </el-table-column>
              <el-table-column :label="$t('UI.名称')" prop="ValveName">
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.阀门（关）')" name="third">
            <el-table max-height="240" :data="formDataActionRoute.RouteValves" border class="table" ref="multipleTable" header-cell-class-name="table-header">
              <el-table-column :label="$t('UI.编码')" prop="ValveCode">
              </el-table-column>
              <el-table-column :label="$t('UI.名称')" prop="ValveName">
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.阀阵')" name="forth">
            <el-table max-height="240" :data="formDataActionRoute.RouteValveArrays" border class="table" ref="multipleTable" header-cell-class-name="table-header">
              <el-table-column :label="$t('UI.编码')" prop="ValveArrayCode">
              </el-table-column>
              <el-table-column :label="$t('UI.名称')" prop="ValveArrayName">
              </el-table-column>
              <el-table-column :label="$t('UI.进酒口')" prop="">
                <template #default="scope">
                  {{ scope.row.X_IndexIn}},{{scope.row.Y_IndexIn}}
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.出酒口')" prop="">
                <template #default="scope">
                  {{ scope.row.X_IndexOut}},{{scope.row.Y_IndexOut}}
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>

        </el-tabs>
      </span>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveActionRoute('start')" :loading="edit_loading0" class="dialog-footer-sure dialog-footer-qidong">{{ $t('UI.启动') }}</el-button>
          <el-button type="info" @click="saveActionRoute('stop')" :loading="edit_loading1" class="dialog-footer-sure dialog-footer-tingzhi">{{ $t('UI.完成') }}</el-button>
          <el-button @click="ActionRouteDialogVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>

</template>
<script>
import { Graph, Shape, DataUri } from '@antv/x6'
// let dataSource = require("./dataSource.json")

let tankRunningImg = require("../../../assets/img/Configuration/zutai/jiuguanyunxing.png") //运行中的酒罐
let tankNotRunningImg = require("../../../assets/img/Configuration/zutai/jiuguan.png") //非运行中的酒罐
import { defineComponent } from "vue";
import { register, getTeleport } from "@antv/x6-vue-shape";
import { Keyboard } from "@antv/x6-plugin-keyboard";
import { Selection } from "@antv/x6-plugin-selection";
import '@antv/x6-vue-shape'
import ValveBattle from './components/ValveBattle.vue'
import Iframe from './components/Iframe.vue'
import DateTime from './components/DateTime.vue'
import ProgressBar from './components/ProgressBar.vue'
import ProgressLevel from './components/ProgressLevel.vue'
import antvShowDialog from './components/antvShowDialog.vue'
let graphBackground, graphPage, resData
import musicSrc from "@/assets/video/alarm0.wav"

import { configSetting, configNodePorts, configEdgeLabel, graphBindKey } from '@/utils/antvSetting'
let timerDialog;
let timerProgressLevel = {}
let defaultLineAttrs = {//默认线条样式
  line: {
    strokeWidth: 0,
    stroke: '#EB6B1C',
    targetMarker: ""
  },
  outline: {
    strokeWidth: 3,
    stroke: '#F8F9A9',
  },
}

register({
  shape: "vue-shape-ValveBattle",
  component: ValveBattle,
});
register({
  shape: "vue-shape-Iframe",
  component: Iframe,
});
register({
  shape: "vue-shape-DateTime",
  component: DateTime,
});
register({
  shape: "vue-shape-ProgressBar",
  component: ProgressBar,
});
register({
  shape: "vue-shape-ProgressLevel",
  component: ProgressLevel,
});
export default {
  name: "jsplumb",
  data() {
    return {
      hornVoiceTags: [],//报警点位值是true的
      closedVideoAlarms: {},//虽然在报警，但是被关闭声音的报警
      alarmLevelIDs: [],
      musicSrc: musicSrc,//液位计报警的音频
      allTagObj: {},
      dialogZIndex: 1,
      loadingText: this.$t('UI.加载中...'),
      dialogTitle: "",
      bengOrFa: "",
      showSetBtn: true,
      LiquidMeterData: [],//保存页面的液位计的值
      loadedGraph: false,
      loadedRoute: false,
      loadedNode: false,
      rightActionsList: [],
      editVisibleRight: false,
      loadingObj: {},
      graph: null,
      paramsDialogLeft: 0,
      paramsDialogTop: 0,
      paramsDialogWidth: 600,
      backColors: ['#d3d2d3', '#1f1f1f'],//#d3d2d3 浅色。#1f1f1f 深色
      editVisible: false,
      parameters: {},
      formPage: {
        pageHeight: 0,
        pageWidth: 0
      },
      taskLists: null,//任务，用来改变线条颜色
      taskRoutes: null,//执行中的任务路线
      taskRoutesZanting: null,//暂停中的任务路线
      allTags: null,
      antvContent: "",
      isFirst: true,
      clickCellId: "",//当前点击的节点id
      showDialog: "",
      TankForm: {},
      allTanks: [],
      TankActionType: "",
      ActionRouteList: [],
      ActionRouteDialogName: "",
      ActionRouteDialogVisible: false,
      edit_loading0: false,
      edit_loading1: false,
      ActionRouteDialogLoading: false,
      formDataActionRoute: {},
      activeNameActionRoute: "first",
      ruleFormActionRoute: {
        RouteId: [
          { required: true, message: this.$t('UI.请选择路线'), trigger: "change" }
        ],
      },
      allTanksObj: "",
      showWidth0: 0,
      showHeight0: 0,
      showWidth: 0,
      showHeight: 0,
      showWidthScale: 1,
      showHeightScale: 1,
      boolTest: false,
      FaBengImgTagList: [],//保存阀门和泵用来控制显示图片的点位。1、维修模式 2、故障反馈 3、控制模式 4、运行状态
      paramsList: [],
      allWidth: 0,
      allHeight: 0,
      flowRoutePipelineList: [],//流动中路线的管道
      componentsList: []
    }
  },
  created() {
  },
  components: {
    antvShowDialog
  },
  watch: {
    alarmLevelIDs: {
      handler(newv, oldv) {
        this.setWatchVoice()
      },
      deep: true
    },
    hornVoiceTags: {
      handler(newv, oldv) {
        this.setWatchVoice()
      },
      deep: true
    },

    // editVisible(val) {
    //   if (!val) {
    //     this.clickCellId = ""
    //     document.onmousemove = null;
    //     document.onmouseup = null;
    //     document.body.style["user-select"] = "auto"  // 防止拖拽时候选中元素
    //   }
    // }
  },
  props: ['isDashboard', 'defaultWidth', 'defaultHeight'],//嵌套在首页
  mounted() {
    this.closedVideoAlarms = localStorage.getItem("closedVideoAlarms") ? JSON.parse(localStorage.getItem("closedVideoAlarms")) : {}
    let allWidth = this.defaultWidth ? this.defaultWidth : document.documentElement.clientWidth
    let allHeight = this.defaultHeight ? this.defaultHeight : document.documentElement.clientHeight
    this.allWidth = allWidth
    this.allHeight = allHeight
    this.showWidth0 = allWidth
    this.showHeight0 = allHeight
    this.showWidth = allWidth
    this.showHeight = allHeight
    let doc = this
    document.body.onclick = function () {
      // doc.editVisible = false
      doc.editVisibleRight = false
    }
    document.body.oncontextmenu = function () {
      // doc.editVisible = false
      doc.editVisibleRight = false
    }
    let paramsDialog = document.querySelectorAll(".paramsDialog")
    paramsDialog.forEach(item => {
      item.oncontextmenu = function () {
        return false
      }
    })

    window.addEventListener("resize", function () {
      let allWidth = doc.defaultWidth ? doc.defaultWidth : document.documentElement.clientWidth
      let allHeight = doc.defaultHeight ? doc.defaultHeight : document.documentElement.clientHeight
      doc.allWidth = allWidth
      doc.allHeight = allHeight
      doc.setCss();
    });
    // this.getTankParam() //酒罐的属性
    // this.initDrag();
    // // 反显数据
    // let allJson = dataSource
    // var graphData = sessionStorage.getItem('graphData');
    // if (graphData != null && graphData != '') {
    //   allJson = JSON.parse(graphData)
    //   sessionStorage.removeItem('graphData');
    // }
    // graphBackground = allJson.graphBackground
    // graphPage = allJson.graphPage
    // resData = allJson.cells
    // this.initGraph()
  },
  methods: {
    closeVoiceAll() {//切换页面的时候关闭声音
      this.pauseVoice()
    },
    setWatchVoice() {
      let boolLevel = false
      this.alarmLevelIDs.forEach(item => {
        if (item.state && !this.closedVideoAlarms[item.id]) {
          boolLevel = true
        }
      })
      let boolHorn = false
      if (this.hornVoiceTags.length > 0) {
        boolHorn = true
      }
      if (boolLevel || boolHorn) {
        if (this.$refs['audio'].paused) {
          this.playVoice()
        }
      } else {
        this.pauseVoice()
      }
    },
    updateAlarmLevelIDS(data) {
      let state = data.state
      let id = data.id
      let obj = this.alarmLevelIDs.find(a => {
        return a.id == id
      })
      obj.state = state
      if (state == true) {
        delete this.closedVideoAlarms[id]
      } else {
        this.closedVideoAlarms[id] = true
      }
      localStorage.setItem("closedVideoAlarms", JSON.stringify(this.closedVideoAlarms))
      let bool = false
      this.alarmLevelIDs.forEach(item => {
        if (item.state && !this.closedVideoAlarms[item.id]) {
          bool = true
        }
      })
      if (bool || this.hornVoiceTags.length > 0) {
        if (this.$refs['audio'].paused) {
          this.playVoice()
        }
      } else {
        this.pauseVoice()
      }
    },
    test1() {
      this.allTags = [{ TagName: "G1.PLC1.DB201_DBX2_2", TagValue: 1 }]
      let arr = [{ TagName: "G1.PLC1.DB201_DBX2_2", TagValue: 1 }]//, { TagName: "G2.PLC2.DB15_DBD72", TagValue: "111" }, { TagName: "G2.PLC2.DB15_DBD68", TagValue: "111" }
      this.refreshMsgTag(arr)
    },
    test2() {
      this.allTags = [{ TagName: "G1.PLC1.DB201_DBX2_2", TagValue: 0 }]
      let arr = [{ TagName: "G1.PLC1.DB201_DBX2_2", TagValue: 0 }]
      this.refreshMsgTag(arr)
    },
    test3() {
      this.allTags = [{ TagName: "G2.PLC2.DB15_DBW34", TagValue: 1 }]
      let arr = [{ TagName: "G2.PLC2.DB15_DBW34", TagValue: 1 }]//, { TagName: "G2.PLC2.DB15_DBD72", TagValue: "10" }, { TagName: "G2.PLC2.DB15_DBD68", TagValue: "5" }
      this.refreshMsgTag(arr)
    },
    test4() {
      this.allTags = [{ TagName: "G2.PLC2.DB15_DBW34", TagValue: 0 }]
      let arr = [{ TagName: "G2.PLC2.DB15_DBW34", TagValue: 0 }]
      this.refreshMsgTag(arr)
    },
    test5() {
      this.allTags = [{ TagName: "G2.PLC2.DB15_DBW34", TagValue: -1 }]
      let arr = [{ TagName: "G2.PLC2.DB15_DBW36", TagValue: -1 }]
      this.refreshMsgTag(arr)
    },
    //播放文字语音
    // playVoice() {
    //   console.log(11)
    //   const synth = window.speechSynthesis;
    //   const msg = new SpeechSynthesisUtterance();
    //   msg.text = this.$t('UI.新建任务');     // 文字内容: 这么多年来，你努力了吗
    //   msg.lang = "zh-CN";  // 使用的语言:中文
    //   msg.volume = 1;      // 声音音量：1
    //   msg.rate = 1;        // 语速：1
    //   msg.pitch = 1;       // 音高：1
    //   synth.speak(msg);    // 播放
    // },
    playVoice() {
      this.$refs['audio'].play()
    },
    pauseVoice() {
      this.$refs['audio'].pause();
    },
    closeDialog(id) {
      let index0;
      this.componentsList.forEach((item, index) => {
        if (item.id == id) {
          index0 = index
        }
      })
      if (index0 != undefined) {
        this.componentsList.splice(index0, 1)
      }
      if (this.componentsList.length == 0) {
        this.dialogZIndex = 1
      }
    },
    refreshRouteFlow(route) {
      let flowRoute = route.filter(r => {
        return r.IsFlow
      })
      this.flowRoutePipelineList = flowRoute
      this.changeRoutes()
    },
    initDrag() {
      let doc = this
      let dragScrollArea = document.querySelector(".drag-area")
      dragScrollArea.onmousedown = (e) => {
        let target = document.querySelector('.drag-area-container');
        let fromX = e.clientX;
        let fromY = e.clientY;
        let scrollLeft = target.offsetLeft;
        let scrollTop = target.offsetTop;
        let targetWidth;
        let targetHeight;
        document.onmousemove = (e) => {
          targetWidth = target.offsetWidth
          targetHeight = target.offsetHeight
          let toX = e.clientX;
          let toY = e.clientY;
          document.body.style["user-select"] = "none"  // 防止拖拽时候选中元素
          let t = scrollTop - (fromY - toY)
          if (t <= 72) {
            t = 72
          }
          if (t >= doc.allHeight - targetHeight) {
            t = doc.allHeight - targetHeight
          }
          target.style.top = t + 'px';
          let l = scrollLeft - (fromX - toX)
          if (l <= 0) {
            l = 0
          }
          if (l >= doc.allWidth - targetWidth - 350) {
            l = doc.allWidth - targetWidth - 350
          }
          target.style.left = l + 'px';
        }
        document.onmouseup = function (e) {
          document.onmousemove = null;
          document.onmouseup = null;
          document.body.style["user-select"] = "auto"  // 防止拖拽时候选中元素
        };
      }

    },
    //酒罐属性
    getTankParam() {
      var url = "/api/TankParamValue/GetTankParamList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.paramsList = result
          // TankDAQTagItemsAll: [{ ParamTypeName: this.$t('UI.酒品') }, { ParamTypeName: this.$t('UI.批次') }, { ParamTypeName: this.$t('UI.酒量') }],
        }
      });
    },
    setCss() {
      let allWidth = this.defaultWidth ? this.defaultWidth : document.documentElement.clientWidth
      let allHeight = this.defaultHeight ? this.defaultHeight : document.documentElement.clientHeight
      this.showWidth0 = allWidth
      this.showHeight0 = allHeight
      this.showWidth = allWidth
      this.showHeight = allHeight
      if (this.graph) {

        // if (this.formPage.pageWidth == 1570) {//单联
        //   this.showWidth = this.showWidth0
        //   this.showHeight = this.showHeight0
        // } else if (this.formPage.pageWidth == 3490) {//双联
        //   this.showWidth = this.showWidth0 * 2
        //   this.showHeight = this.showHeight0 - 8
        // } else if (this.formPage.pageWidth == 5410) {//三联
        //   this.showWidth = this.showWidth0 * 3
        //   this.showHeight = this.showHeight0 - 8
        // }
        this.showWidthScale = (this.showWidth - 40) / this.formPage.pageWidth//40 左右预留20
        this.showHeightScale = (this.showHeight - 40) / this.formPage.pageHeight//40 左右预留20
        let sx = this.showWidthScale
        let sy = this.showHeightScale
        let s = sx > sy ? sy : sx
        this.graph.translate(0, 0)
        this.$nextTick(function () {
          this.graph.zoomTo(s, { center: { x: 0, y: 0 } })
          let xx = this.showWidth - this.formPage.pageWidth * (s)
          let yy = this.showHeight - this.formPage.pageHeight * (s)
          this.graph.translate(xx / 2, yy / 2)
        })
      }
    },
    saveActionRoute(type) {
      this.$refs.formDataActionRoute.validate(validate => {
        if (validate) {
          let url = type == 'start' ? '/api/TankTransferOrder/StartOtherTask' : '/api/TankTransferOrder/StopOtherTask'
          let form = JSON.parse(JSON.stringify(this.formDataActionRoute))
          form.TargetTankId = this.TankForm.TankId
          form.RouteValves = form.RouteValves.concat(form.RouteValvesOpen)
          form.RouteFlowMeters = []
          form.FlowerMeterId = 0
          if (type == 'start') {
            this.edit_loading0 = true
          }
          if (type == 'stop') {
            this.edit_loading1 = true
          }
          this.$http.post(url, JSON.stringify(form)).then(res => {
            this.edit_loading0 = false
            this.edit_loading1 = false
            if (res.success) {
              this.$message.success(this.$t('UI.操作成功'))
            } else {
              this.$message.error(this.resMessage(res));
            }
          }).catch(e => {
            this.edit_loading0 = false
            this.edit_loading1 = false
          })
        }
      })
    },
    toTankAction(type) {
      this.TankActionType = type
      if (type == "shujiu") {
        this.$emit("ActionShuJiu", this.TankForm)
      } else {
        if (type == 'jiaoban') {
          this.ActionRouteDialogName = this.$t('UI.搅拌')
          this.activeNameActionRoute = "second"
        }
        if (type == 'qingxi') {
          this.ActionRouteDialogName = this.$t('UI.清洗')
          this.activeNameActionRoute = "first"
        }
        if (type == 'penlin') {
          this.ActionRouteDialogName = this.$t('UI.喷淋')
          this.activeNameActionRoute = "first"
        }
        this.ActionRouteDialogLoading = true
        this.ActionRouteDialogVisible = true
        this.formDataActionRoute = {
          RouteId: ""
        }
        let TargetType;
        if (type == 'jiaoban') {
          TargetType = 2
        }
        if (type == 'qingxi') {
          TargetType = 3
        }
        if (type == 'penlin') {
          TargetType = 4
        }
        this.$nextTick(function () {
          this.$refs.formDataActionRoute.resetFields()
        })
        this.$http.get("/api/Configure/GetRouteListOther?TargetId=" + this.TankForm.TankId + "&type=" + TargetType).then(res => {
          this.ActionRouteDialogLoading = false
          if (res.success) {
            let result = JSON.parse(res.data)
            this.ActionRouteList = result
            // if (type == 'jiaoban') {
            //   this.ActionRouteList = result.filter(a => {
            //     return a.RouteMedium == '2' && a.OperateType == "2"
            //   })
            // }
            // if (type == 'qingxi') {
            //   this.ActionRouteList = result.filter(a => {
            //     return a.RouteMedium == '3'
            //   })
            // }
            // if (type == 'penlin') {
            //   this.ActionRouteList = result.filter(a => {
            //     return a.RouteMedium == '4'
            //   })
            // }
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      }
    },
    changeActionRoute() {
      let arr0 = this.ActionRouteList.filter(a => {
        return a.RouteId == this.formDataActionRoute.RouteId
      })
      if (arr0.length == 0) {
        return
      }
      let item = arr0[0]

      let arr = item.RouteValves
      item.RouteValves = arr.filter(a => { return a.NeedOpen == false })
      item.RouteValvesOpen = arr.filter(a => { return a.NeedOpen == true })
      this.formDataActionRoute.RoutePumps = item.RoutePumps
      this.formDataActionRoute.RouteValvesOpen = item.RouteValvesOpen
      this.formDataActionRoute.RouteValves = item.RouteValves
      this.formDataActionRoute.RouteValveArrays = item.RouteValveArrays
      this.formDataActionRoute.FlowMeters = item.RouteFlowMeters
      this.formDataActionRoute.ValveArrayPaths = item.ValveArrayPaths
      this.formDataActionRoute.FlowerMeterId = ""
      this.formDataActionRoute.FlowMeters.forEach((item, i) => {
        if (item.IsDefault) {
          this.formDataActionRoute.FlowerMeterId = item.FlowMeterId
        }
      })
    },
    //点击鼠标右键弹出的action动作
    doAction(item) {
      if (item.interactive == 1) {//1 跳转新页面 。2 发送消息
        if (item.href) {
          window.open(item.href)
          this.editVisibleRight = false
        }
      }
      if (item.interactive == 2) {//1 跳转新页面 。2 发送消息
        if (!item.groupItemName) {
          this.$message.warning(this.$t('UI.未配置点位'))
          return
        }
        if (!item.groupItemValue) {
          this.$message.warning(this.$t('UI.未配置点位的写入值'))
          return
        }
        this.toChangeTag(item.groupItemName, item.groupItemValue)
      }
    },
    toChangeTag(name, value, loading) {
      if (name) {
        let arr = [
          {
            TagValue: value,
            TagName: name
          }
        ]
        this.loadingObj[loading] = true
        this.$http.post("/api/Configure/WriteInfoToPLC", JSON.stringify(arr)).then(res => {
          this.loadingObj[loading] = false
          if (res.success) {
            this.$message.success(this.$t('UI.操作成功'))
          } else {
            let message = this.resMessage(res) ? this.resMessage(res) : this.$t('UI.操作失败')
            this.$message.error(message)
          }
        })
      } else {
        this.$message.warning(this.$t('UI.未绑定点位'))
      }
    },
    //改控制模式的值
    clickCheckboxModes(modes, groupItemName, bool) {
      if (bool == true) {
        modes.defaultType = [this.$t('UI.手动')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, true, 'modesgroupItemName')
        })
      } else {
        modes.defaultType = [this.$t('UI.自动')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, false, 'modesgroupItemName')
        })
      }
    },
    //改维修模式的值
    clickCheckboxRepairMode(RepairMode, groupItemName, bool) {
      if (bool == true) {
        RepairMode.defaultType = [this.$t('UI.维修')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, true, 'RepairModegroupItemName')
        })
      } else {
        RepairMode.defaultType = [this.$t('UI.正常')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, false, 'RepairModegroupItemName')
        })
      }
    },
    //改故障复位的值
    clickCheckboxFaultShield(faultShield, groupItemName, bool) {
      if (bool == true) {
        faultShield.defaultType = [this.$t('UI.开启')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, true, 'faultShieldgroupItemName')
        })
      } else {
        faultShield.defaultType = [this.$t('UI.关闭')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, false, 'faultShieldgroupItemName')
        })
      }
    },
    //改模拟的值
    clickCheckboxAnalogSimulation(analogSimulation, groupItemName, bool) {
      if (bool == true) {
        analogSimulation.defaultType = [this.$t('UI.模拟')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, true, 'analogSimulationgroupItemName')
        })
      } else {
        analogSimulation.defaultType = [this.$t('UI.正常')]
        this.$nextTick(function () {
          this.toChangeTag(groupItemName, false, 'analogSimulationgroupItemName')
        })
      }
    },
    filterDefineList(list) {
      this.parameters.status.defaultType
      if (!list) {
        return
      }
      let arr = list.filter(a => {
        return a.type
      })
      return arr
    },
    //根据任务id，绘制流动的路线和阀阵
    // getTaskFlow(taskIds, taskIdsZanting) {
    //   let p1 = this.$http.post('/api/Configure/GetRoutesByTaskIDs', JSON.stringify(taskIds))
    //   let p2 = this.$http.post('/api/Configure/GetRoutesByTaskIDs', JSON.stringify(taskIdsZanting))
    //   let arr = [p1, p2]
    //   Promise.all(arr).then(([r1, r2]) => {
    //     if (r1.success && r2.success) {
    //       this.isFirst = false
    //       let result1 = JSON.parse(r1.result)
    //       let result2 = JSON.parse(r2.result)
    //       this.taskRoutes = result1
    //       this.taskRoutesZanting = result2
    //       this.changeRoutes()
    //     } else {
    //       this.$message.error(r1.message)
    //     }
    //   })
    // },
    //根据signar拿到的任务和初始化的任务，绘制流水
    refreshRouteMsg(list) {
      // let arrRun = routes.filter(a => {
      //   return a.IsRun
      // })
      // let arrNotRun = routes.filter(a => {
      //   return !a.IsRun
      // })
      this.isFirst = false
      // this.taskRoutes = arrRun
      // this.taskRoutesZanting = []
      this.taskLists = list
      this.changeRoutes()
    },
    //signar获取到了最新的点位变化
    refreshMsgTag(msgTag) {
      msgTag.forEach(t => {//点位值更新以后，更新allTagObj数据
        this.allTagObj[t.TagName] = t.TagValue
      })
      this.changeNode()
    },
    //signar获取到酒罐
    refreshTankMsg(msg) {
      if (!this.allTanksObj) {
        this.allTanksObj = msg
      } else {
        for (let n in msg) {
          this.allTanksObj[n] = msg[n]
        }
      }
      // console.log(this.allTanksObj)
      this.changeTankNode(this.allTanksObj)
    },
    //signar获取到酒罐
    // refreshMsgTankAll(tankList) {
    //   this.allTanks = tankList
    //   this.changeTankNode(tankList)
    // },
    drawAntv(currentId) {
      this.componentsList = []
      this.dialogZIndex = 1
      this.loadedGraph = false
      // this.getAllTags()
      return new Promise((resolve, reject) => {
        this.$http.get("/api/Scada/GetFrameById?id=" + currentId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            if (result.Content) {
              let content = result.Content
              this.antvContent = content
              this.initGraph()
              resolve()
            }
          } else {
            this.loadedGraph = true
            this.loadedNode = true
            this.$message.error(this.resMessage(res));
          }
        })
      })
    },

    //初始的时候获取所有点位
    getAllTags() {
      if (!this.allTags) {
        this.loadedNode = false
        // console.log('---开始获取所有点位' + Math.round(new Date()))
        this.$http.post("/api/DeviceTag/GetNewestTags", "").then(res => {
          if (res.status == 200) {
            let result3 = JSON.parse(res.data)
            this.allTags = result3
            // console.log('---已获取所有点位')
            // console.log(this.allTags)
            result3.forEach(t => {
              this.allTagObj[t.TagFullName] = t.TagValue
            })
            this.changeNode('all')
          } else {
            this.$message.error(this.resMessage(res));
            this.loadedNode = true
          }
        }).catch(e => {
          this.loadedNode = true
          console.log(e)
        })
      } else {
        this.loadedNode = true
      }
    },

    // 初始化渲染画布
    initGraph() {
      // 反显数据
      let allJson = JSON.parse(this.antvContent)
      graphBackground = allJson.graphBackground
      graphPage = allJson.graphPage
      resData = allJson.cells
      this.formPage.pageWidth = graphPage ? graphPage.pageWidth : 0
      this.formPage.pageHeight = graphPage ? graphPage.pageHeight - 8 : 0//8 滚动条的宽度
      this.showWidthScale = (this.showWidth - 40) / this.formPage.pageWidth
      this.showHeightScale = (this.showHeight - 40) / this.formPage.pageHeight
      this.$nextTick(function () {
        if (this.graph) {
          this.graph.dispose()
        }
        const graph = new Graph({
          history: true,//允许撤销
          keyboard: true,//可以用复制ctrl+c和粘贴ctrl+v
          panning: {//支持拖拽画布平移
            enabled: true,
            modifiers: 'shift',//按住shift键，可以鼠标点击拖拽
          },
          translating: { restrict: true },
          mousewheel: {//ctrl键加鼠标滚轮，可以缩放画布
            enabled: true,
            modifiers: ['ctrl', 'meta'],
          },
          container: document.getElementById('wrapper'),
          grid: {
            visible: false,

          },

          autoResize: false,
          interacting: false,//不允许操作
          connecting: {
            router: {
              name: 'normal',
              args: {
                padding: 1,
              },
            },
            connector: {
              name: 'normal',
              args: {
                // radius: 8,
              },
            },
            anchor: 'center',
            connectionPoint: 'anchor',
            allowBlank: false,
            snap: {
              radius: 8,
            },
            createEdge() {
              return new Shape.DoubleEdge({
                attrs: defaultLineAttrs,
                zIndex: 1,
              })
            },
            validateConnection({ targetMagnet }) {
              return !!targetMagnet
            },
          },
        })
        //使用选中功能
        graph.use(
          new Selection({
            enabled: true,
          })
        );
        // 返现方法
        const portsGroups = configNodePorts().groups
        let doc = this
        if (resData && resData.length) {
          const jsonTemp = resData.map((item, itemIndex) => {
            // if (item.ports) item.ports.groups = portsGroups
            // if (item.shape.indexOf('edge') < 0) {
            //   let obj = configNodePorts()
            //   item.ports = obj
            //   console.log(item)
            // }
            if (item.shape == "html") {//处理html格式
              let div = document.createElement("div")
              div.innerHTML = item.showHtml
              item.html = () => {
                return div
              }
            }
            if (item.shape == 'vue-shape' && item.data && item.data.attributes && item.data.attributes.type) {//处理vue组件.antvx6 升级到2.0后，兼容1.0
              let v = item.data.attributes.type.split('vueComponent')[1]
              item.shape = 'vue-shape-' + v
            }
            if (item.data && item.data.attributes && item.data.attributes.name == this.$t('UI.热区')) {//处理热区的样式
              item.attrs.body.fill = graphBackground.color
              item.attrs.body.stroke = graphBackground.color
              item.attrs.text.fill = graphBackground.color
              item.attrs.text.text = ''
            }
            function todoStrokeFunction(args, val) {//动态设置连接线的颜色
              try {
                let str = `${val}`
                let funstr = eval("(" + str + ")")(args)
                return funstr
              } catch (err) {
                doc.$message.warning(err.message)
              }
            }
            if (item.attrs && item.attrs.selfAttrs) {
              let dynamicsStroke = item.attrs.selfAttrs.dynamicsStroke//动态设置连接线的颜色
              let dynamicsStrokeFunction = item.attrs.selfAttrs.dynamicsStrokeFunction//动态设置连接线颜色时，设置颜色的函数
              let labelTextField = item.attrs.selfAttrs.labelTextField //label文本动态绑定的字段
              //动态设置连接线的颜色
              if (dynamicsStroke) {
                let result = todoStrokeFunction(allJson, dynamicsStrokeFunction)
                if (result) {
                  item.attrs.line.stroke = result
                }
              }
              //动态设置label文本的文字内容
              if (labelTextField) {
                item.attrs.label.text = allJson[labelTextField]
              }

            }
            if (item.shape.indexOf('Iframe') > -1) {//antv x6 2.0显示iframe
              item.data.notShow = false
            }
            // if (item.component == 'Iframe') {//antv x6 1.0显示iframe
            //   item.data.notShow = false
            // }
            return item
          })
          graph.fromJSON(jsonTemp)
        }
        // graph.centerContent()
        if (graphBackground) {
          graph.drawBackground(graphBackground)//绘制画布背景

        }
        this.graph = graph
        let sx = this.showWidthScale
        let sy = this.showHeightScale
        let s = sx > sy ? sy : sx
        this.graph.translate(0, 0)
        this.graph.zoomTo(s, { center: { x: 0, y: 0 } })
        let xx = this.showWidth - this.formPage.pageWidth * (s)
        let yy = this.showHeight - this.formPage.pageHeight * (s)
        this.graph.translate(xx / 2, yy / 2)

        this.loadedGraph = true
        if (this.taskLists) {
          this.changeRoutes()
        }
        if (this.allTags) {
          this.changeNode('all')
        }
        if (this.allTanksObj) {
          this.changeTankNode(this.allTanksObj)
        }
        graph.on('cell:click', ({ cell, e }) => {//节点点击事件
          console.log(cell)
          // this.editVisible = false
          this.editVisibleRight = false
          //几何图形，写值
          if (cell.data && cell.data.defaultParameter && cell.data.defaultParameter && cell.data.defaultParameter.writeValue && cell.data.defaultParameter.writeValue.defineList && cell.data.defaultParameter.writeValue.defineList.length > 0 && cell.data.defaultParameter.writeValue.groupItemName) {
            let TagValue = this.allTagObj[cell.data.defaultParameter.writeValue.groupItemName]
            if (TagValue == undefined) {
              return
            }
            let defineList = cell.data.defaultParameter.writeValue.defineList
            let newv = undefined
            for (let i = defineList.length - 1; i >= 0; i--) {
              let d = defineList[i]
              if (d.operator == '=' && TagValue.toString() == d.value) {
                newv = d.newValue
                break
              }
              if (d.operator == '!=' && TagValue.toString() != d.value) {
                newv = d.newValue
                break
              }
              if (d.operator == '>' && TagValue.toString() > d.value) {
                newv = d.newValue
                break
              }
              if (d.operator == '>=' && TagValue.toString() >= d.value) {
                newv = d.newValue
                break
              }
              if (d.operator == '<' && TagValue.toString() < d.value) {
                newv = d.newValue
                break
              }
              if (d.operator == '<=' && TagValue.toString() <= d.value) {
                newv = d.newValue
                break
              }
            }
            if (newv != undefined) {
              confirms(newv, cell.data.defaultParameter.writeValue.groupItemName)
            }

          }
          function confirms(n, groupItemName) {
            doc.$confirm(this.$t('UI.确定修改点位') + groupItemName + this.$t('UI.值为') + n + "吗?", doc.$t("UI.提示"), {
              confirmButtonText: doc.$t("UI.继续"),
              cancelButtonText: doc.$t("UI.取消"),
              type: 'warning'
            }).then(() => {
              doc.toChangeTag(groupItemName, n)
            }).catch(() => {

            });
          }
          if (cell.label == this.$t('UI.清零') && cell.data && cell.data.parameters && cell.data.parameters.flowClearBtn) {//清零
            this.$confirm(this.$t("UI.确定清零吗?"), this.$t("UI.提示"), {
              confirmButtonText: this.$t("UI.继续"),
              cancelButtonText: this.$t("UI.取消"),
              type: 'warning'
            }).then(() => {
              let c = cell.parent.children
              let groupItemName = c.find(i => {
                return i.shape == 'image' && i.data.parameters && i.data.parameters.basics && i.data.parameters.basics.clearGroupItemName

              })
              if (groupItemName) {
                this.toChangeTag(groupItemName.data.parameters.basics.clearGroupItemName, true)
              } else {
                this.$message.error(this.$t('UI.未绑定清零点位'))
              }
            }).catch(() => {

            });
          }
          //弹出框
          if (cell.data && cell.data.attributes && (cell.data.attributes.categoryB == this.$t('UI.阀门') || cell.data.attributes.categoryB == this.$t('UI.泵') || cell.data.attributes.categoryB == this.$t('UI.能源仪表') || (cell.data.attributes.categoryB == this.$t('UI.酒罐') || cell.data.attributes.TankId) || cell.data.attributes.categoryB == this.$t('UI.流量计') || cell.data.attributes.type == "vueComponentProgressLevel")) {
            //
          } else {
            return
          }
          if ((cell.data && cell.data.parameters && cell.shape.indexOf('edge') < 0) || (cell.data && cell.data.attributes && cell.data.attributes.TankId) || (cell.data && cell.data.attributes) || (cell.data.attributes.type == "vueComponentProgressLevel")) {//展示组态参数
            if (cell.data.parameters) {
              if (((!cell.data.parameters.basics
                || (cell.data.parameters.basics && !cell.data.parameters.basics.code))) || cell.data.parameters.hiddenParameters) {//流量计没有配置参数的不显示弹出框。hiddenParameters在组态那边设置了不显示弹出框
                return
              }
              if (cell.data && cell.data.attributes && (cell.data.attributes.categoryB == this.$t('UI.阀门') || cell.data.attributes.categoryB == this.$t('UI.泵')) && (!cell.data.parameters || (cell.data.parameters && cell.data.parameters.basics && !cell.data.parameters.basics.code))) {//泵和阀门没有绑定编号的时候不显示
                return
              }
            } else if (cell.data.attributes && (cell.data.attributes.categoryB == this.$t('UI.阀门') || cell.data.attributes.categoryB == this.$t('UI.泵'))) {
              return
            }
          } else {
            return
          }
          let cellId;
          let type;
          let basicId;
          let basicCode;
          let basicName;
          if (cell.data.attributes.categoryB == this.$t('UI.能源仪表')) {
            cellId = cell.id + '-' + cell.data.parameters.basics.code
            type = this.$t('UI.能源仪表')
            basicId = cell.data.parameters.basics.code
            basicCode = cell.data.parameters.basics.code
            basicName = cell.data.parameters.basics.name
          }
          if (cell.data.attributes.categoryB == this.$t('UI.阀门')) {
            cellId = cell.id + '-' + cell.data.parameters.basics.code
            type = this.$t('UI.阀门')
            basicId = cell.data.parameters.basics.code
            basicCode = cell.data.parameters.basics.code
            basicName = cell.data.parameters.basics.name
          }
          if (cell.data.attributes.categoryB == this.$t('UI.泵')) {
            cellId = cell.id + '-' + cell.data.parameters.basics.code
            type = this.$t('UI.泵')
            basicId = cell.data.parameters.basics.code
            basicCode = cell.data.parameters.basics.code
            basicName = cell.data.parameters.basics.name
          }
          if (cell.data.attributes.TankId) {
            type = this.$t('UI.酒罐')
            if (cell.parent == null) {
              cellId = cell.id + '-' + cell.data.attributes.TankId
            } else {
              cellId = cell.parent.id + '-' + cell.data.attributes.TankId
            }
            basicId = cell.data.attributes.TankId
            basicCode = cell.data.parameters.basics.TankCode
            basicName = cell.data.parameters.basics.TankName
          }
          if (cell.data.attributes.categoryB == this.$t('UI.流量计')) {
            type = this.$t('UI.流量计')
            cellId = cell.id + '-' + cell.data.parameters.basics.code
            basicId = cell.data.parameters.basics.code
            basicCode = cell.data.parameters.basics.code
            basicName = cell.data.parameters.basics.name
          }
          if (cell.data.attributes.type == "vueComponentProgressLevel") {
            type = this.$t('UI.液位计')
            cellId = cell.id
          }
          let arr = this.componentsList.filter(c => {
            return c.id == cellId
          })

          this.dialogZIndex = this.dialogZIndex + 1
          if (arr.length == 0) {
            this.componentsList.push({
              id: cellId,
              type: type,
              basicId: basicId,
              basicCode: basicCode,
              basicName: basicName
            })
            this.$nextTick(function () {
              document.getElementById('dialogOut' + cellId).style.zIndex = this.dialogZIndex
              this.$refs['antvShowDialog' + cellId].clickCell(cell, e)
            })
          } else {
            document.getElementById('dialogOut' + cellId).style.zIndex = this.dialogZIndex
            this.$refs['antvShowDialog' + cellId].clickCell(cell, e)
          }

          if (cell.data && cell.data.attributes && cell.data.attributes.name == this.$t('UI.热区')) {
            if (cell.data.actions) {//处理节点动作
              let actions = cell.data.actions
              actions.forEach(a => {
                if (a.interactive == 1) {//1 跳转新页面 。2 发送消息
                  if (a.href) {
                    window.open(a.href)
                  }
                }
              })
            }
          }

        })
        graph.on('cell:contextmenu', ({ cell, e }) => {//节点右击事件
          this.editVisibleRight = false
          if (cell.data && cell.data.actions && cell.data.actions.length > 0) {
            let actions = cell.data.actions
            this.rightActionsList = actions
            this.paramsDialogWidth = 300
            if (timerDialog) {
              clearTimeout(timerDialog)
            }
            timerDialog = setTimeout(() => {
              this.editVisibleRight = true
              this.$nextTick(function () {
                this.paramsDialogTop = e.pageY + 2
                this.paramsDialogLeft = e.pageX + 2
                let offsetWidth = this.$refs.paramsDialogRight.offsetWidth
                let offsetHeight = this.$refs.paramsDialogRight.offsetHeight
                let clientWidth = document.documentElement.clientWidth
                let clientHeight = document.documentElement.clientHeight
                if (clientWidth - e.pageX < offsetWidth) {//右边距离不够,显示到鼠标点左边
                  this.paramsDialogLeft = e.pageX - offsetWidth > 0 ? e.pageX - offsetWidth : 10
                }
                if (clientHeight - e.pageY < offsetHeight) {//下面的距离不够，显示到鼠标点上面
                  this.paramsDialogTop = e.pageY - offsetHeight > 0 ? e.pageY - offsetHeight : 10
                }
              })
            }, 100)
          }
        })
      })
    },
    getTank(id, levelGroupItemName) {
      this.$http.get("/api/Tank/GetById?id=" + id).then(res => {
        if (res.success) {
          let result = JSON.parse(res.data)
          this.TankForm = result
          this.paramsList.forEach(p => {
            this.TankForm[p.TankParamCode] = this.allTanksObj && this.allTanksObj[result.TankId + '-' + p.TankParamCode] ? this.allTanksObj[result.TankId + '-' + p.TankParamCode] : ""
          })
          this.TankForm.TankAreaName = result.StorehouseName + '/' + result.StorehouseAreaName
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    changeRoutes() {
      if (!this.graph) {
        return
      }
      let nodes = this.graph.getCells()
      this.taskLists = this.taskLists ? this.taskLists : []
      let DirectionPipelineObj = {}//存管线的方向
      let ColorPipelineObj = {}//存管线的颜色
      let arrRouteIds = []//运行中的管道
      let flowTaskList = []
      this.flowRoutePipelineList.forEach(f => {//将动态开关阀的数据改成跟任务路线的数据一样的格式。RouteMedium=2 '#CB2020',RouteMedium=3||4,'#355EF1'
        let obj = {
          RoutId: f.RoutId,
          TaskStatus: 1024,
          SourceTankId: 0,
          TargetTankId: 0,
          TaskColor: f.RouteMedium == '2' ? '#CB2020' : (f.RouteMedium == '3' || f.RouteMedium == '4') ? '#355EF1' : null,
          RoutePipelines: f.RoutePipeline
        }
        flowTaskList.push(obj)
      })
      let allTaskList = this.taskLists.concat(flowTaskList)
      let arrRouteIdsZanting = []//暂停的管道
      let arrSourceTankRunning = []//运行中的源储罐
      let arrTargetTankRunning = []//运行中的目标储罐
      let arrSourceTankZanting = []//暂停中的源储罐
      let arrTargetTankZanting = []//暂停中的目标储罐 
      allTaskList.forEach(a => {
        if (a.TaskStatus == 1024 || a.TaskStatus == 8192) {//执行中的任务
          arrSourceTankRunning.push(a.SourceTankId)
          arrTargetTankRunning.push(a.TargetTankId)
          a.RoutePipelines.forEach(p => {
            DirectionPipelineObj['PipelineId-' + p.PipelineId] = p.Direction
            ColorPipelineObj['PipelineId-' + p.PipelineId] = a.TaskColor
            arrRouteIds.push(p.PipelineId)
          })
        }
        if (a.TaskStatus == 2048 || a.TaskStatus == 512) {//暂停和等待的任务
          arrSourceTankZanting.push(a.SourceTankId)
          arrTargetTankZanting.push(a.TargetTankId)
          a.RoutePipelines.forEach(p => {
            DirectionPipelineObj['PipelineId-' + p.PipelineId] = p.Direction
            ColorPipelineObj['PipelineId-' + p.PipelineId] = a.TaskColor
            arrRouteIdsZanting.push(p.PipelineId)
          })
        }
      })
      // let ValveArrayPathsList = [] //阀阵
      // let ValveArrayPathsListZanting = [] //阀阵
      // this.taskRoutes.forEach(a => {
      //   arrRouteIds.push(a.RouteId)
      //   ValveArrayPathsList = ValveArrayPathsList.concat(a.ValveArrayPaths)
      // })
      // this.taskRoutesZanting.forEach(a => {
      //   if (arrRouteIds.indexOf(a.RouteId) < 0) {//优先执行运行
      //     arrRouteIdsZanting.push(a.RouteId)
      //   }
      //   if (ValveArrayPathsList.indexOf(a.RouteId) < 0) {//优先执行运行
      //     ValveArrayPathsListZanting = ValveArrayPathsListZanting.concat(a.ValveArrayPaths)
      //   }
      // })
      nodes.forEach((item, itemIndex) => {
        let itemAttrs = item.attrs
        if (item.shape.indexOf("edge") > -1) {//路线
          item.originalSource = item.originalSource ? item.originalSource : item.source//保存原来的方向
          item.originalTarget = item.originalTarget ? item.originalTarget : item.target//保存原来的方向
          item.originalvertices = item.originalvertices ? item.originalvertices : item.vertices//保存原来的方向
          itemAttrs.line.originalStrokeDasharray = itemAttrs.line.originalStrokeDasharray ? itemAttrs.line.originalStrokeDasharray : itemAttrs.line.strokeDasharray
          itemAttrs.line.originalStroke = itemAttrs.line.originalStroke ? itemAttrs.line.originalStroke : itemAttrs.line.stroke//记录原始的颜色
          itemAttrs.outline.originalStroke = itemAttrs.outline.originalStroke ? itemAttrs.outline.originalStroke : itemAttrs.outline.stroke//记录原始的颜色
          itemAttrs.line.originalStrokeWidth = itemAttrs.line.originalStrokeWidth ? itemAttrs.line.originalStrokeWidth : itemAttrs.line.strokeWidth//记录原始的宽度
          itemAttrs.outline.originalStrokeWidth = itemAttrs.outline.originalStrokeWidth ? itemAttrs.outline.originalStrokeWidth : itemAttrs.outline.strokeWidth//记录原始的宽度
          if (item.data && item.data.parameters && item.data.parameters.pipelines && item.data.parameters.pipelines.length > 0) {
            //1、先根据任务的状态画流水
            let arr = item.data.parameters.pipelines.filter(a => {
              return arrRouteIds.indexOf(a.PipelineId) > -1
            })
            let arrZanting = item.data.parameters.pipelines.filter(a => {
              return arrRouteIdsZanting.indexOf(a.PipelineId) > -1
            })
            if (arr.length > 0) {//有在进行中的路线
              if (item.zIndex < 3) {
                item.zIndex = 3//流动的线，层级为2
              }
              itemAttrs.line.strokeDasharray = itemAttrs.line.strokeDasharray ? itemAttrs.line.strokeDasharray : 4
              itemAttrs.line.style = { animation: 'ant-line 30s infinite linear' }
              itemAttrs.line.stroke = ColorPipelineObj['PipelineId-' + item.data.parameters.pipelines[0].PipelineId] ? ColorPipelineObj['PipelineId-' + item.data.parameters.pipelines[0].PipelineId] : itemAttrs.line.originalStroke
              itemAttrs.line.strokeWidth = itemAttrs.line.originalStrokeWidth ? itemAttrs.line.originalStrokeWidth : itemAttrs.outline.originalStrokeWidth >= 5 ? itemAttrs.outline.originalStrokeWidth - 2 : itemAttrs.outline.originalStrokeWidth - 1
              itemAttrs.outline.strokeWidth = itemAttrs.outline.originalStrokeWidth
              // itemAttrs.outline.stroke = arr[0].outcolor
              if (!DirectionPipelineObj['PipelineId-' + item.data.parameters.pipelines[0].PipelineId]) {//反向
                let source = item.originalSource
                let target = item.originalTarget
                item.source = target
                item.target = source
                if (item.originalvertices) {
                  let vertices = JSON.parse(JSON.stringify(item.originalvertices))
                  item.vertices = vertices.reverse()

                }
              } else {//正向
                let source = item.originalSource
                let target = item.originalTarget
                item.source = source
                item.target = target
                if (item.originalvertices) {
                  let vertices = JSON.parse(JSON.stringify(item.originalvertices))
                  item.vertices = vertices

                }
              }
              item.setAttrs({ attrs: itemAttrs })
            } else if (arrZanting.length > 0) {//暂停中的路线
              if (item.zIndex < 2) {
                item.zIndex = 2//层级为2
              }
              itemAttrs.line.strokeDasharray = itemAttrs.line.strokeDasharray ? itemAttrs.line.strokeDasharray : 4
              itemAttrs.line.style = { animation: '' }
              itemAttrs.line.stroke = ColorPipelineObj['PipelineId-' + item.data.parameters.pipelines[0].PipelineId] ? ColorPipelineObj['PipelineId-' + item.data.parameters.pipelines[0].PipelineId] : itemAttrs.line.originalStroke
              itemAttrs.line.strokeWidth = itemAttrs.line.originalStrokeWidth ? itemAttrs.line.originalStrokeWidth : itemAttrs.outline.originalStrokeWidth >= 5 ? itemAttrs.outline.originalStrokeWidth - 2 : itemAttrs.outline.originalStrokeWidth - 1
              itemAttrs.outline.strokeWidth = itemAttrs.outline.originalStrokeWidth
              // itemAttrs.outline.stroke = arrZanting[0].outcolor
              if (!DirectionPipelineObj['PipelineId-' + item.data.parameters.pipelines[0].PipelineId]) {//反向
                let source = item.originalSource
                let target = item.originalTarget
                item.source = target
                item.target = source
                if (item.originalvertices) {
                  let vertices = JSON.parse(JSON.stringify(item.originalvertices))
                  item.vertices = vertices.reverse()

                }
              } else {//正向
                let source = item.originalSource
                let target = item.originalTarget
                item.source = source
                item.target = target
                if (item.originalvertices) {
                  let vertices = JSON.parse(JSON.stringify(item.originalvertices))
                  item.vertices = vertices

                }
              }
              item.setAttrs({ attrs: itemAttrs })
            } else if (arr.length == 0 && arrZanting.length == 0) {//没有进行中和暂停中的路线，不流动
              itemAttrs.line.stroke = itemAttrs.line.originalStroke
              itemAttrs.outline.stroke = itemAttrs.outline.originalStroke
              if (item.data.parameters.pipelines[0].PipelineType == 'Dashed') {// 管线类型是虚线,不显示
                itemAttrs.line.strokeWidth = 0
                itemAttrs.outline.strokeWidth = 0
                item.setAttrs({ attrs: itemAttrs })
              } else {
                if (itemAttrs.line.strokeDasharray > 0) {
                  itemAttrs.line.strokeDasharray = 0
                  itemAttrs.line.strokeWidth = 0
                  itemAttrs.outline.strokeWidth = itemAttrs.outline.originalStrokeWidth
                  itemAttrs.line.style = { animation: '' }
                  item.setAttrs({ attrs: itemAttrs })
                }
              }
            }
          } else {//没有绑定管线，不流动
            itemAttrs.line.stroke = itemAttrs.line.originalStroke
            itemAttrs.outline.stroke = itemAttrs.outline.originalStroke
            if (itemAttrs.line.strokeDasharray > 0) {
              itemAttrs.line.strokeDasharray = 0
              itemAttrs.line.strokeWidth = 0
              itemAttrs.line.style = { animation: '' }
              item.setAttrs({ attrs: itemAttrs })
            }
          }
        }
        //运行中的罐子，改成高亮图片  
        if (item.data && item.data.attributes && item.data.attributes.TankId && item.data.attributes.type && item.data.attributes.type.indexOf('-chuguan-jiuguan--Image') > -1) {
          if (arrSourceTankRunning.indexOf(item.data.attributes.TankId) > -1 || arrTargetTankRunning.indexOf(item.data.attributes.TankId) > -1 || arrSourceTankZanting.indexOf(item.data.attributes.TankId) > -1 || arrTargetTankZanting.indexOf(item.data.attributes.TankId) > -1) {
            item.data.attributes.imgIcon = tankRunningImg
            itemAttrs.image.xlinkHref = tankRunningImg
            item.setAttrs({ attrs: itemAttrs })
          } else {
            item.data.attributes.imgIcon = tankNotRunningImg
            itemAttrs.image.xlinkHref = tankNotRunningImg
            item.setAttrs({ attrs: itemAttrs })
          }
        }
        // if (item.shape.indexOf('vue-shape-ValveBattle') > -1 && item.data && item.data.attributes && item.data.attributes.ValveArrayId) {//阀阵
        //   let ValveArrayId = item.data.attributes && item.data.attributes.ValveArrayId ? item.data.attributes.ValveArrayId : 0
        //   let arr = ValveArrayPathsList.filter(a => {
        //     return a && a.ValveArrayId == ValveArrayId
        //   })
        //   let arrZanting = ValveArrayPathsListZanting.filter(a => {
        //     return a && a.ValveArrayId == ValveArrayId
        //   })
        //   let routeList = []
        //   if (arrZanting.length > 0) {
        //     arrZanting.forEach(itemV => {
        //       let MatrixPoints = itemV.MatrixPoints
        //       let centerDot = []
        //       if (MatrixPoints.length >= 2) {//有入口和出口
        //         for (let i = 1; i < MatrixPoints.length - 1; i++) {
        //           centerDot.push([MatrixPoints[i].IndexX, MatrixPoints[i].IndexY])
        //         }
        //       }
        //       let obj = {
        //         inDot: [MatrixPoints[0].IndexX, MatrixPoints[0].IndexY],
        //         outDot: [MatrixPoints[MatrixPoints.length - 1].IndexX, MatrixPoints[MatrixPoints.length - 1].IndexY],
        //         centerDot: centerDot,
        //         isZanting: true
        //       }
        //       routeList.push(obj)
        //     })
        //   }
        //   if (arr.length > 0) {
        //     arr.forEach(itemV => {
        //       let MatrixPoints = itemV.MatrixPoints
        //       let centerDot = []
        //       if (MatrixPoints.length >= 2) {//有入口和出口
        //         for (let i = 1; i < MatrixPoints.length - 1; i++) {
        //           centerDot.push([MatrixPoints[i].IndexX, MatrixPoints[i].IndexY])
        //         }
        //       }
        //       let obj = {
        //         inDot: [MatrixPoints[0].IndexX, MatrixPoints[0].IndexY],
        //         outDot: [MatrixPoints[MatrixPoints.length - 1].IndexX, MatrixPoints[MatrixPoints.length - 1].IndexY],
        //         centerDot: centerDot,
        //         isZanting: false
        //       }
        //       routeList.push(obj)
        //     })
        //   }
        //   if (arrZanting.length == 0 && arr.length == 0 && JSON.stringify(item.data.attributes.routeList) != '[]') {
        //     item.data.attributes.routeList = []
        //     item.setData({ routeList: 'none' })
        //   } else if (JSON.stringify(item.data.attributes.routeList) != JSON.stringify(routeList)) {
        //     item.data.attributes.routeList = routeList
        //     item.setData({ routeList: JSON.stringify(routeList) })
        //   }
        // }
      })
      this.loadedRoute = true
    },
    //修改酒罐文字
    changeTankNode(tankObj) {
      if (!this.graph) {
        return
      }
      // if (tankList.length > 0 && (tankList[0].InventoryName != undefined && tankList[0].BatchNO != undefined && tankList[0].Quantity != undefined)) {
      let nodes = this.graph.getCells()
      nodes.forEach((item, itemIndex) => {
        if (item.data && item.data.attributes && item.data.attributes.isChuGuanText) {//酒罐上面的点位文字修改
          let text = tankObj[item.data.attributes.TankId + '-' + item.data.attributes.TankParamCode] ? tankObj[item.data.attributes.TankId + '-' + item.data.attributes.TankParamCode] : ''
          if (text && text.toString().length > 5 && item.data.attributes.TankParamCode == "WineGrade") {//酒品太长文字隐藏
            text = text.toString().slice(0, 5) + '...'
          }

          try {
            if (item.data.attributes.TankParamCode == "Level") {//液位加单位 m  
              // text = text && text != 0 ? parseFloat(text).toFixed(1) + ' m' : text + ' m'
              text = text + ' m'
            }
            if (item.data.attributes.TankParamCode == "Weight") {//重量加单位 t
              let DeviationValue = tankObj[item.data.attributes.TankId + '-' + 'DeviationValue'] //偏差值
              if (DeviationValue) {
                DeviationValue = parseFloat(DeviationValue)
              } else {
                DeviationValue = 0
              }
              let Weight = parseFloat(text)
              // text = text && text != 0 ? parseFloat(text).toFixed(1) + ' t' : text + ' t'
              text = parseFloat((Weight + DeviationValue).toFixed(2)) + ' t'//重量要加上偏差值，算纠正重量
            }
          } catch (err) {
            // if (item.data.attributes.TankParamCode == "Level") {//液位加单位 m
            //   text = text + ' m'
            // }
            // if (item.data.attributes.TankParamCode == "Weight") {//重量加单位 t
            //   text = text + ' t'
            // }
          }
          item.attr('text/text', text)
        }
      })
      if (this.componentsList.length > 0) {
        {//弹出框及时更新
          this.componentsList.forEach(item => {
            if (item.type == this.$t('UI.酒罐')) {
              this.$refs['antvShowDialog' + item.id].getTank(item.basicId)
            }
          })
        }
      }
      // if (this.editVisible && this.showDialog == 'tank') {//弹出框及时更新
      //   this.paramsList.forEach(p => {
      //     this.TankForm[p.TankParamCode] = this.allTanksObj && this.allTanksObj[this.TankForm.TankId + '-' + p.TankParamId + '-' + p.TankParamCode] ? this.allTanksObj[this.TankForm.TankId + '-' + p.TankParamId + '-' + p.TankParamCode] : ""
      //   })
      // }
    },
    changeNode(type) {
      this.hornVoiceTags = []
      this.alarmLevelIDs = []
      let tagObj = this.allTagObj
      if (!this.graph) {
        return
      }
      if (type == 'all') {
        this.loadedNode = true
      }
      let nodes = this.graph.getCells()
      if (this.allTags && this.allTags.length > 0) {
        nodes.forEach((item, itemIndex) => {
          if (item.data && (item.data.parameters || (item.data.attributes && item.data.attributes.type == "vueComponentProgressLevel") || (item.data.attributes && item.data.attributes.isChuGuanText) || (item.data.attributes && item.data.attributes.isMeterParamText) || item.data.defaultParameter)) {
            //仪表-参数点位显示值
            if (item.data.attributes && item.data.attributes.isMeterParamText) {
              //改变点位值文字
              if (item.data.attributes.TagFullName && tagObj[item.data.attributes.TagFullName] != undefined) {
                let TagValue = tagObj[item.data.attributes.TagFullName]
                let v = TagValue
                item.attr('text/text', v)
              }
            }
            if (item.data && item.data.parameters && item.data.parameters.status && item.data.parameters.status.defineList && item.data.parameters.status.defineList.length > 0) {//4、运行状态-根据运行状态，修改图片
              let defineList = item.data.parameters.status.defineList
              if (tagObj[item.data.parameters.status.groupItemName] != undefined) {
                let iNode = this.FaBengImgTagList.find(a => {
                  return a.TagName == item.data.parameters.status.groupItemName
                })
                if (!iNode) {
                  this.FaBengImgTagList.push({
                    TagName: item.data.parameters.status.groupItemName,
                    TagValue: tagObj[item.data.parameters.status.groupItemName]
                  })
                } else {
                  iNode.TagValue = tagObj[item.data.parameters.status.groupItemName]
                }
                let TagValue = tagObj[item.data.parameters.status.groupItemName]
                for (let i = defineList.length - 1; i >= 0; i--) {
                  let d = defineList[i]
                  item.data.parameters.status.defaultType = []
                  if (d.operator == '=' && TagValue.toString() == d.value) {
                    item.data.parameters.status.defaultType = [d.type]
                    break
                  }
                  if (d.operator == '!=' && TagValue.toString() != d.value) {
                    item.data.parameters.status.defaultType = [d.type]
                    break
                  }
                  if (d.operator == '>' && TagValue.toString() > d.value) {
                    item.data.parameters.status.defaultType = [d.type]
                    break
                  }
                  if (d.operator == '>=' && TagValue.toString() >= d.value) {
                    item.data.parameters.status.defaultType = [d.type]
                    break
                  }
                  if (d.operator == '<' && TagValue.toString() < d.value) {
                    item.data.parameters.status.defaultType = [d.type]
                    break
                  }
                  if (d.operator == '<=' && TagValue.toString() <= d.value) {
                    item.data.parameters.status.defaultType = [d.type]
                    break
                  }
                }
              }
            }
            //3、控制模式-根据控制模式，修改图片
            if (item.data && item.data.parameters && item.data.parameters.modes && item.data.parameters.modes.defineList && item.data.parameters.modes.defineList.length > 0) {
              let defineList = item.data.parameters.modes.defineList
              if (tagObj[item.data.parameters.modes.groupItemName] != undefined) {
                let iNode = this.FaBengImgTagList.find(a => {
                  return a.TagName == item.data.parameters.modes.groupItemName
                })
                if (!iNode) {
                  this.FaBengImgTagList.push({
                    TagName: item.data.parameters.modes.groupItemName,
                    TagValue: tagObj[item.data.parameters.modes.groupItemName]
                  })
                } else {
                  iNode.TagValue = tagObj[item.data.parameters.modes.groupItemName]
                }
                let TagValue = tagObj[item.data.parameters.modes.groupItemName]
                for (let i = defineList.length - 1; i >= 0; i--) {
                  let d = defineList[i]
                  if (d.operator == '=' && TagValue.toString() == d.value) {
                    item.data.parameters.modes.defaultType = [d.type]
                  }
                }
              }
            }
            //2、故障反馈-根据故障反馈，修改图片
            if (item.data && item.data.parameters && item.data.parameters.faultFeedback && item.data.parameters.faultFeedback.defineList && item.data.parameters.faultFeedback.defineList.length > 0) {
              let defineList = item.data.parameters.faultFeedback.defineList
              if (tagObj[item.data.parameters.faultFeedback.groupItemName] != undefined) {
                let iNode = this.FaBengImgTagList.find(a => {
                  return a.TagName == item.data.parameters.faultFeedback.groupItemName
                })
                if (!iNode) {
                  this.FaBengImgTagList.push({
                    TagName: item.data.parameters.faultFeedback.groupItemName,
                    TagValue: tagObj[item.data.parameters.faultFeedback.groupItemName]
                  })
                } else {
                  iNode.TagValue = tagObj[item.data.parameters.faultFeedback.groupItemName]
                }
                let TagValue = tagObj[item.data.parameters.faultFeedback.groupItemName]
                for (let i = defineList.length - 1; i >= 0; i--) {
                  let d = defineList[i]
                  if (d.operator == '=' && TagValue.toString() == d.value) {
                    item.data.parameters.faultFeedback.defaultType = [d.type]
                  }
                }
              }
            }
            //1、维修模式-根据维修模式，修改图片
            if (item.data && item.data.parameters && item.data.parameters.repairMode && item.data.parameters.repairMode.defineList && item.data.parameters.repairMode.defineList.length > 0) {
              let defineList = item.data.parameters.repairMode.defineList
              if (tagObj[item.data.parameters.repairMode.groupItemName] != undefined) {
                let iNode = this.FaBengImgTagList.find(a => {
                  return a.TagName == item.data.parameters.repairMode.groupItemName
                })
                if (!iNode) {
                  this.FaBengImgTagList.push({
                    TagName: item.data.parameters.repairMode.groupItemName,
                    TagValue: tagObj[item.data.parameters.repairMode.groupItemName]
                  })
                } else {
                  iNode.TagValue = tagObj[item.data.parameters.repairMode.groupItemName]
                }
                let TagValue = tagObj[item.data.parameters.repairMode.groupItemName]
                for (let i = defineList.length - 1; i >= 0; i--) {
                  let d = defineList[i]
                  if (d.operator == '=' && TagValue.toString() == d.value) {
                    item.data.parameters.repairMode.defaultType = [d.type]
                  }
                }
              }
            }
            if (item.data && item.data.parameters && item.data.parameters.modes) {//运行模式
              if (tagObj[item.data.parameters.modes.groupItemName] != undefined) {
                let TagValue = tagObj[item.data.parameters.modes.groupItemName]
                if (TagValue == 'true' || TagValue == 'True' || TagValue == true) {
                  item.data.parameters.modes.defaultType = [this.$t('UI.手动')]
                }
                if (TagValue == 'false' || TagValue == 'False' || TagValue == false) {
                  item.data.parameters.modes.defaultType = [this.$t('UI.自动')]
                }
              }
              item.data.parameters.modes.defaultType = item.data.parameters.modes.defaultType ? item.data.parameters.modes.defaultType : []
            }
            if (item.data && item.data.parameters && item.data.parameters.repairMode) {//维修模式
              if (tagObj[item.data.parameters.repairMode.groupItemName] != undefined) {
                let TagValue = tagObj[item.data.parameters.repairMode.groupItemName]
                if (TagValue == 'true' || TagValue == 'True' || TagValue == true) {
                  item.data.parameters.repairMode.defaultType = [this.$t('UI.维修')]
                }
                if (TagValue == 'false' || TagValue == 'False' || TagValue == false) {
                  item.data.parameters.repairMode.defaultType = [this.$t('UI.正常')]
                }
              }
              item.data.parameters.repairMode.defaultType = item.data.parameters.repairMode.defaultType ? item.data.parameters.repairMode.defaultType : []
            }

            if (item.data && item.data.parameters && item.data.parameters.delays) {//延迟开和关
              if (tagObj[item.data.parameters.delays.openGroupItemName] != undefined) {//延迟开
                item.data.parameters.delays.openTime = parseFloat(tagObj[item.data.parameters.delays.openGroupItemName])
              }
              if (tagObj[item.data.parameters.delays.closeGroupItemName] != undefined) {//延迟关
                item.data.parameters.delays.closeTime = parseFloat(tagObj[item.data.parameters.delays.closeGroupItemName])
              }
            }
            if (item.data && item.data.parameters && item.data.parameters.delaysAlarm) {//延迟报警开和关
              if (tagObj[item.data.parameters.delaysAlarm.openGroupItemName] != undefined) {//延迟开
                item.data.parameters.delaysAlarm.openTime = parseFloat(tagObj[item.data.parameters.delaysAlarm.openGroupItemName])
              }
              if (tagObj[item.data.parameters.delaysAlarm.closeGroupItemName] != undefined) {//延迟关
                item.data.parameters.delaysAlarm.closeTime = parseFloat(tagObj[item.data.parameters.delaysAlarm.closeGroupItemName])
              }
            }
            if (item.data && item.data.parameters && item.data.parameters.machineRate) {//实际频率
              if (tagObj[item.data.parameters.machineRate.settingGroupItemName] != undefined) {//频率设定
                item.data.parameters.machineRate.settingPointData = parseFloat(tagObj[item.data.parameters.machineRate.settingGroupItemName])
              }
              if (tagObj[item.data.parameters.machineRate.feedbackGroupItemName] != undefined) {//实际频率
                item.data.parameters.machineRate.feedbackPointData = parseFloat(tagObj[item.data.parameters.machineRate.feedbackGroupItemName])
              }
            }
            if (item.data && item.data.parameters && item.data.parameters.kaiDu) {//阀门开度控制
              if (tagObj[item.data.parameters.kaiDu.groupItemName] != undefined) {
                item.data.parameters.kaiDu.pointData = tagObj[item.data.parameters.kaiDu.groupItemName]
              }
            }
            if (item.data && item.data.parameters && item.data.parameters.kaiDuFeedback) {//阀门开度反馈
              if (tagObj[item.data.parameters.kaiDuFeedback.groupItemName] != undefined) {
                item.data.parameters.kaiDuFeedback.pointData = tagObj[item.data.parameters.kaiDuFeedback.groupItemName] + '%'
              }
            }
            if (item.data && item.data.parameters && item.data.parameters.faultShield) {//故障复位
              if (tagObj[item.data.parameters.faultShield.groupItemName] != undefined) {
                let TagValue = tagObj[item.data.parameters.faultShield.groupItemName]
                if (TagValue == 'true' || TagValue == 'True' || TagValue == true) {
                  item.data.parameters.faultShield.defaultType = [this.$t('UI.开启')]
                }
                if (TagValue == 'false' || TagValue == 'False' || TagValue == false) {
                  item.data.parameters.faultShield.defaultType = [this.$t('UI.关闭')]
                }
              }
            }

            if (item.data && item.data.parameters && item.data.parameters.yuanChengFeedback) {//远程反馈
              if (tagObj[item.data.parameters.yuanChengFeedback.groupItemName] != undefined) {
                let TagValue = tagObj[item.data.parameters.yuanChengFeedback.groupItemName]
                if (TagValue == 'true' || TagValue == 'True' || TagValue == true) {
                  item.data.parameters.yuanChengFeedback.defaultType = this.$t('UI.远程')
                }
                if (TagValue == 'false' || TagValue == 'False' || TagValue == false) {
                  item.data.parameters.yuanChengFeedback.defaultType = this.$t('UI.就地')
                }
              }
            }

            if (item.data && item.data.parameters && item.data.parameters.faultFeedback) {//故障反馈
              if (tagObj[item.data.parameters.faultFeedback.groupItemName] != undefined) {
                let TagValue = tagObj[item.data.parameters.yuanChengFeedback.groupItemName]
                if (TagValue == 'true' || TagValue == 'True' || TagValue == true) {
                  item.data.parameters.faultFeedback.defaultType = this.$t('UI.故障')
                }
                if (TagValue == 'false' || TagValue == 'False' || TagValue == false) {
                  item.data.parameters.faultFeedback.defaultType = this.$t('UI.正常')
                }
              }
            }
            if (item.data && item.data.parameters && item.data.parameters.infoStatistics && item.data.parameters.infoStatistics.length > 0) {//信息统计
              item.data.parameters.infoStatistics.forEach(a => {
                if (tagObj[a.groupItemName] != undefined) {
                  a.value = tagObj[a.groupItemName]
                }
              })
            }
            if (item.data && item.data.parameters && item.data.parameters.suoDing) {//阀门锁定状态
              if (tagObj[item.data.parameters.suoDing.groupItemName] != undefined) {
                item.data.parameters.suoDing.TagValue = tagObj[item.data.parameters.suoDing.groupItemName]
              }
            }
            if (item.data && item.data.parameters && item.data.parameters && item.data.parameters.flowBasics && item.data.parameters.flowBasics.length > 0 && item.parent && item.parent.children) {//流量计
              let parentChildren = item.parent.children.filter(a => {
                return a.shape != 'image' && (a.data.labelName == this.$t('UI.瞬时流量') || a.data.labelName == this.$t('UI.累计流量'))
              })
              let imgChildren = item.parent.children.find(a => {
                return a.shape == 'image'
              })
              let shunshiUnit = imgChildren.data.parameters && imgChildren.data.parameters.flowBasics && imgChildren.data.parameters.flowBasics.find(f => {
                return f.labelName == this.$t('UI.瞬时流量')
              })
              let leijiUnit = imgChildren.data.parameters && imgChildren.data.parameters.flowBasics && imgChildren.data.parameters.flowBasics.find(f => {
                return f.labelName == this.$t('UI.累计流量')
              })
              parentChildren.forEach(p => {
                if (p.label == this.$t('UI.瞬时流量') || p.label == this.$t('UI.累计流量')) {
                  p.attr('text/text', "")
                  p.label = ""
                }
                if (tagObj[p.data.parameters.flowPoint.groupItemName] != undefined) {
                  let unit = p.data.labelName == this.$t('UI.瞬时流量') && shunshiUnit ? shunshiUnit.unitName : p.data.labelName == this.$t('UI.累计流量') && leijiUnit ? leijiUnit.unitName : ''
                  let v = tagObj[p.data.parameters.flowPoint.groupItemName] && (tagObj[p.data.parameters.flowPoint.groupItemName]).toString().split('.').length > 1 ? (tagObj[p.data.parameters.flowPoint.groupItemName]) : tagObj[p.data.parameters.flowPoint.groupItemName]
                  p.attr('text/text', v + " " + unit)
                }
              })
              item.data.parameters.flowBasics.forEach(p => {
                if (tagObj[p.groupItemName] != undefined) {
                  let v = tagObj[p.groupItemName] && (tagObj[p.groupItemName]).toString().split('.').length > 1 ? (tagObj[p.groupItemName]) : tagObj[p.groupItemName]
                  p.value = v
                }
              })
            }
            if (item.data && item.data.attributes && item.data.attributes.type == "vueComponentProgressLevel") {//液位计
              if (!item.data.maxGroupItemName || !item.data.groupItemName) {//没有配置最大量程和实际量程的液位计，进度百分比为0
                item.setData({ percentage: 0 })//修改组件
                return
              }
              if (tagObj[item.data.maxGroupItemName] != undefined) {//最大量程的点位
                let v = tagObj[item.data.maxGroupItemName] && (tagObj[item.data.maxGroupItemName]).toString().split('.').length > 1 ? (tagObj[item.data.maxGroupItemName]) : tagObj[item.data.maxGroupItemName]
                item.data.maxCount = parseFloat(v)
                if (item.data.count) {
                  let percentage = item.data.maxCount ? item.data.count / item.data.maxCount * 100 : 0
                  item.setData({ percentage: percentage < 100 ? percentage : 100 })//修改组件
                }

              }
              if (tagObj[item.data.groupItemName] != undefined) {//实际量程点位
                let v = tagObj[item.data.groupItemName] && (tagObj[item.data.groupItemName]).toString().split('.').length > 1 ? (tagObj[item.data.groupItemName]) : tagObj[item.data.groupItemName]
                item.data.count = parseFloat(v)//实际值
                let tagIndex;
                let LiquidMeter = this.LiquidMeterData.find((val, index) => {
                  if (tagObj[val.TagName] != undefined) {
                    tagIndex = index
                    return val.TagName == val.TagName
                  }
                })
                if (LiquidMeter) {
                  this.LiquidMeterData[tagIndex].TagValue = v
                } else {
                  this.LiquidMeterData.push({ TagName: item.data.groupItemName, TagValue: v })
                }

                let percentage = item.data.maxCount ? tagObj[item.data.groupItemName] / item.data.maxCount * 100 : 0
                item.setData({ percentage: percentage < 100 ? percentage : 100 })//修改组件
              }
              if (tagObj[item.data.alarmGroupItemName] != undefined) {
                item.setData({ oldInColor: item.data.oldInColor ? item.data.oldInColor : item.data.inColor })//将默认颜色保存下来
                //改变液位计颜色
                let isAlarmVideo = false//开启液位报警
                let alarmColorVideo = ""
                for (let i = 0; i < item.data.defineList.length; i++) {
                  let d = item.data.defineList[i]
                  item.setData({ inColor: item.data.oldInColor })//恢复默认颜色
                  if (d.operator == '=' && tagObj[item.data.alarmGroupItemName] == d.value) {
                    item.setData({ inColor: d.color }) //修改组件
                    alarmColorVideo = d.color
                    if (d.alarmOn) {//开启了报警
                      isAlarmVideo = true
                    }
                    break
                  }
                }
                if (isAlarmVideo) {
                  let arr = this.alarmLevelIDs.filter(a => {
                    return a.id == item.id
                  })
                  if (arr.length == 0) {
                    this.alarmLevelIDs.push({ id: item.id, state: true })
                  }
                  if (timerProgressLevel[item.id]) {
                    clearInterval(timerProgressLevel[item.id])
                  }
                  let color = alarmColorVideo

                  timerProgressLevel[item.id] = setInterval(() => {
                    color = color == alarmColorVideo ? item.data.oldInColor : alarmColorVideo
                    item.setData({ inColor: color })//报警闪烁颜色
                  }, 200)
                } else {
                  delete this.closedVideoAlarms[item.id]
                  localStorage.setItem("closedVideoAlarms", JSON.stringify(this.closedVideoAlarms))
                  let index;
                  this.alarmLevelIDs.forEach((a, i) => {
                    if (a.id == item.id) {
                      index = i
                    }
                  })
                  if (index > -1) {
                    this.alarmLevelIDs.splice(index, 1)
                  }
                  if (timerProgressLevel[item.id]) {
                    clearInterval(timerProgressLevel[item.id])
                  }
                  item.setData({ inColor: alarmColorVideo ? alarmColorVideo : item.data.oldInColor })//液位计恢复原来的颜色
                }
              }
            } else if (item.data && item.data.attributes && item.data.attributes.type == 'voice-Image') {//喇叭hornVoiceTags
              if (item.data.defaultParameter && item.data.defaultParameter.textGroupItemName) {
                if (tagObj[item.data.defaultParameter.textGroupItemName]) {//喇叭的报警点位的值是true
                  if (this.hornVoiceTags.indexOf(item.data.defaultParameter.textGroupItemName) < 0) {
                    this.hornVoiceTags.push(item.data.defaultParameter.textGroupItemName)
                  }
                } else {//喇叭的报警点位的值是false
                  let index = this.hornVoiceTags.indexOf(item.data.defaultParameter.textGroupItemName)
                  if (index > -1) {
                    this.hornVoiceTags.splice(item.data.defaultParameter.textGroupItemName, 1)
                  }
                }

              }
            }
            //几何图形改变文字和背景色
            else if (item.data && item.data.defaultParameter) {
              //改变文字
              if (item.data.defaultParameter.textGroupItemName && tagObj[item.data.defaultParameter.textGroupItemName] != undefined) {
                let TagValue = tagObj[item.data.defaultParameter.textGroupItemName]
                let v = TagValue
                if (typeof TagValue == "number") {
                  v = tagObj[item.data.defaultParameter.textGroupItemName] && (tagObj[item.data.defaultParameter.textGroupItemName]).toString().split('.').length > 1 ? (tagObj[item.data.defaultParameter.textGroupItemName]) : tagObj[item.data.defaultParameter.textGroupItemName]
                }
                item.attr('text/text', v)
              }
              //改变背景色和边框色
              if (item.data.defaultParameter.back && item.data.defaultParameter.back.groupItemName && tagObj[item.data.defaultParameter.back.groupItemName] != undefined && item.data.defaultParameter.back.defineList
                && item.data.defaultParameter.back.defineList.length > 0) {
                let TagValue = tagObj[item.data.defaultParameter.back.groupItemName]
                item.data.defaultParameter.back.oldFillColor = item.data.defaultParameter.back.oldFillColor ? item.data.defaultParameter.back.oldFillColor : item.attrs.body.fill
                item.data.defaultParameter.back.oldStroke = item.data.defaultParameter.back.oldStroke ? item.data.defaultParameter.back.oldStroke : item.attrs.body.stroke
                item.attr('body/fill', item.data.defaultParameter.back.oldFillColor)
                item.attr('body/stroke', item.data.defaultParameter.back.oldStroke)
                for (let i = 0; i < item.data.defaultParameter.back.defineList.length; i++) {
                  let d = item.data.defaultParameter.back.defineList[i]
                  if (d.operator == '=' && TagValue == d.value) {
                    item.attr('body/fill', d.fillColor)
                    item.attr('body/stroke', d.borderColor)
                    break
                  }
                  else if (d.operator == '!=' && TagValue != d.value) {
                    item.attr('body/fill', d.fillColor)
                    item.attr('body/stroke', d.borderColor)
                    break
                  }
                  else if (d.operator == '>' && TagValue > d.value) {
                    item.attr('body/fill', d.fillColor)
                    item.attr('body/stroke', d.borderColor)
                    break
                  }
                  else if (d.operator == '>=' && TagValue >= d.value) {
                    item.attr('body/fill', d.fillColor)
                    item.attr('body/stroke', d.borderColor)
                    break
                  }
                  else if (d.operator == '<' && TagValue < d.value) {
                    item.attr('body/fill', d.fillColor)
                    item.attr('body/stroke', d.borderColor)
                    break
                  }
                  else if (d.operator == '<=' && TagValue <= d.value) {
                    item.attr('body/fill', d.fillColor)
                    item.attr('body/stroke', d.borderColor)
                    break
                  }
                }
              }
            }
          }
          if (this.componentsList.length > 0 && (item.data && item.data.parameters && item.data.parameters.basics && item.data.parameters.basics.code
          ) && item.data.attributes) {//弹出框内容更新
            this.componentsList.forEach(itemcomponent => {
              if ((itemcomponent.type == this.$t('UI.阀门') && item.data.attributes.categoryB == this.$t('UI.阀门') && item.data.parameters.basics.code == itemcomponent.basicCode && item.data.parameters.basics.name == itemcomponent.basicName) || (itemcomponent.type == this.$t('UI.泵') && item.data.attributes.categoryB == this.$t('UI.泵') && item.data.parameters.basics.code == itemcomponent.basicCode && item.data.parameters.basics.name == itemcomponent.basicName) || (itemcomponent.type == this.$t('UI.流量计') && item.data.attributes.categoryB == this.$t('UI.流量计') && item.data.parameters.basics.code == itemcomponent.basicCode && item.data.parameters.basics.name == itemcomponent.basicName)) {
                this.$refs['antvShowDialog' + itemcomponent.id].parameters = JSON.parse(JSON.stringify(item.data.parameters))
              }
            })
          }
          // if (this.editVisible && item.id == this.clickCellId && this.showDialog == 'parameters') {
          //   let parameters = JSON.parse(JSON.stringify(item.data.parameters))
          //   this.parameters = parameters
          // }
        })
        // }
      } else {
        nodes.forEach(item => {
          if (item.data && item.data.parameters && item.data.parameters.modes) {//运行模式
            item.data.parameters.modes.defaultType = item.data.parameters.modes.defaultType ? item.data.parameters.modes.defaultType : []
          }
          if (item.data && item.data.parameters && item.data.parameters.repairMode) {//维修模式
            item.data.parameters.repairMode.defaultType = item.data.parameters.repairMode.defaultType ? item.data.parameters.repairMode.defaultType : []
          }
        })
      }
      //设置图片
      nodes.forEach((item, itemIndex) => {
        let img4, img3, img2, img1
        if (item.data && item.data.parameters && item.data.parameters.status && item.data.parameters.status.defineList && item.data.parameters.status.defineList.length > 0) {
          //4、运行状态-根据运行状态，修改图片
          let defineList = item.data.parameters.status.defineList
          let tags = this.FaBengImgTagList.filter(a => {
            return a.TagName == item.data.parameters.status.groupItemName
          })
          if (tags.length > 0) {
            let tag = tags[0]
            let TagValue = tag.TagValue
            for (let i = defineList.length - 1; i >= 0; i--) {
              let d = defineList[i]
              if (d.operator == '=' && TagValue.toString() == d.value) {
                if (d.imgUrl) {
                  img4 = d.imgUrl
                }
                break
              }
              if (d.operator == '!=' && TagValue.toString() != d.value) {
                if (d.imgUrl) {
                  img4 = d.imgUrl
                }
                break
              }
              if (d.operator == '>' && TagValue.toString() > d.value) {
                if (d.imgUrl) {
                  img4 = d.imgUrl
                }
                break
              }
              if (d.operator == '>=' && TagValue.toString() >= d.value) {
                if (d.imgUrl) {
                  img4 = d.imgUrl
                }
                break
              }
              if (d.operator == '<' && TagValue.toString() < d.value) {
                if (d.imgUrl) {
                  img4 = d.imgUrl
                }
                break
              }
              if (d.operator == '<=' && TagValue.toString() <= d.value) {
                if (d.imgUrl) {
                  img4 = d.imgUrl
                }
                break
              }
            }
          }
        }
        //3、控制模式图片
        if (item.data && item.data.parameters && item.data.parameters.modes && item.data.parameters.modes.defineList && item.data.parameters.modes.defineList.length > 0) {
          let defineList = item.data.parameters.modes.defineList
          let tags = this.FaBengImgTagList.filter(a => {
            return a.TagName == item.data.parameters.modes.groupItemName
          })
          if (tags.length > 0) {
            let tag = tags[0]
            let TagValue = tag.TagValue
            for (let i = defineList.length - 1; i >= 0; i--) {
              let d = defineList[i]
              if (d.operator == '=' && TagValue.toString() == d.value) {
                if (d.imgUrl) {
                  img3 = d.imgUrl
                  break
                }
              }
            }

          }

        }
        //2、故障反馈图片
        if (item.data && item.data.parameters && item.data.parameters.faultFeedback && item.data.parameters.faultFeedback.defineList && item.data.parameters.faultFeedback.defineList.length > 0) {
          let defineList = item.data.parameters.faultFeedback.defineList
          let tags = this.FaBengImgTagList.filter(a => {
            return a.TagName == item.data.parameters.faultFeedback.groupItemName
          })
          if (tags.length > 0) {
            let tag = tags[0]
            if (tag.TagName == item.data.parameters.faultFeedback.groupItemName) {
              let TagValue = tag.TagValue
              for (let i = defineList.length - 1; i >= 0; i--) {
                let d = defineList[i]
                if (d.operator == '=' && TagValue.toString() == d.value) {
                  if (d.imgUrl) {
                    img2 = d.imgUrl
                    break
                  }
                }
              }
            }
          }
        }
        //1、维修模式图片
        if (item.data && item.data.parameters && item.data.parameters.repairMode && item.data.parameters.repairMode.defineList && item.data.parameters.repairMode.defineList.length > 0) {
          let defineList = item.data.parameters.repairMode.defineList
          let tags = this.FaBengImgTagList.filter(a => {
            return a.TagName == item.data.parameters.repairMode.groupItemName
          })
          if (tags.length > 0) {
            let tag = tags[0]
            if (tag.TagName == item.data.parameters.repairMode.groupItemName) {
              let TagValue = tag.TagValue
              for (let i = defineList.length - 1; i >= 0; i--) {
                let d = defineList[i]
                if (d.operator == '=' && TagValue.toString() == d.value) {
                  if (d.imgUrl) {
                    img1 = d.imgUrl
                    break
                  }
                }
              }
            }
          }
        }
        if (img1) {
          let itemAttrs = item.attrs
          if (item.attrs.image.xlinkHref != img1) {
            itemAttrs.image.xlinkHref = img1
            item.setAttrs({ attrs: itemAttrs })
          }
        } else if (img2) {
          let itemAttrs = item.attrs
          if (item.attrs.image.xlinkHref != img2) {
            itemAttrs.image.xlinkHref = img2
            item.setAttrs({ attrs: itemAttrs })
          }
        } else if (img3) {
          let itemAttrs = item.attrs
          if (item.attrs.image.xlinkHref != img3) {
            itemAttrs.image.xlinkHref = img3
            item.setAttrs({ attrs: itemAttrs })
          }
        } else if (img4) {
          let itemAttrs = item.attrs
          if (item.attrs.image.xlinkHref != img4) {
            itemAttrs.image.xlinkHref = img4
            item.setAttrs({ attrs: itemAttrs })
          }
        } else {
          let itemAttrs = item.attrs
          let initiateImgUrl = item.data && item.data.attributes && item.data.attributes.imgIcon ? item.data.attributes.imgIcon : ""
          if (itemAttrs.image && itemAttrs.image.xlinkHref != initiateImgUrl) {
            itemAttrs.image.xlinkHref = initiateImgUrl
            item.setAttrs({ attrs: itemAttrs })
          }
        }
      })
    }
  }
}
</script>
<style lang="scss">
@keyframes ant-line {
  to {
    stroke-dashoffset: -1000;
  }
}
.paramsDialog .el-menu-item {
  height: 40px;
  line-height: 40px;
}
</style>
<style lang="scss" scoped="scoped">
.dialogTitle {
  position: absolute;
  top: 0;
  left: 0;
  padding-left: 24px;
  height: 40px;
  padding-top: 10px;
  box-sizing: border-box;
  right: 38px;
  cursor: move;
}
.dialogTitle:before {
  position: absolute;
  height: 24px;
  width: 4px;
  left: 0;
  top: 10px;
  content: "";
  background-color: var(--color-theme1);
}
.antv-wrapper {
  position: relative;
  min-height: 100%;
  min-width: 100%;
  .wrapper-canvas {
    height: 100%;
    width: 100%;
    position: absolute;
    margin: auto;
    top: 0;
    bottom: 0;
  }
  .wrapper-tips {
    padding: 10px;
    display: flex;
    align-items: center;
    position: absolute;
    top: 0;
    left: 0;
    .wrapper-tips-item {
      span {
        padding-left: 10px;
        font-size: 12px;
      }
    }
  }
}
::v-deep .el-divider--horizontal {
  margin: 10px 0;
}
::v-deep .el-drawer__header {
  margin-bottom: 0;
}

.edit-form-value-suffix {
  position: absolute;
  right: 11px;
  line-height: 28px;
  top: 0;
  font-size: 12px;
  color: #999999;
}
::v-deep.parameters-item-container
  .el-row
  .el-col:nth-last-child(1)
  .el-form-item {
  // margin-bottom: 0px;
}
::v-deep.el-divider--horizontal {
  border-top: 1px solid #ddd;
}
::v-deep.el-button.is-disabled,
::v-deep.el-button.is-disabled:focus,
::v-deep.el-button.is-disabled:hover {
  background-color: #d1d1d1 !important;
  border-color: #d1d1d1 !important;
}
.paramsDialog {
  position: fixed;
  padding: 20px;
  padding-top: 30px;
  box-sizing: border-box;
  left: 0;
  top: 0;
  width: 600px;
  max-height: 700px;
  overflow: auto;
  z-index: 10;
  background-color: #ebebeb;
  box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1), -1px -1px 5px rgba(0, 0, 0, 0.1);
}
::v-deep .paramsDialog .el-form-item--small.el-form-item {
  margin-bottom: 4px;
  align-items: center;
}
::v-deep .paramsDialog .el-input.is-disabled .el-input__wrapper {
  background-color: #e5e5e5;
}
::v-deep.el-input.is-disabled .el-input__inner {
  -webkit-text-fill-color: #575d6c;
}
.contextMenu-do {
  font-size: 13px;
  display: inline-block;
  width: 100%;
  padding: 0 15px;
  box-sizing: border-box;
}
.antv-component1 {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: auto;
}
.antv-component1::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 8px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 8px;
}
.antv-component1::-webkit-scrollbar-thumb {
  /*滚动条里面小方块*/
  background: var(--scroll-bar-color) !important;
  border-radius: 10px;
}
.antv-component1::-webkit-scrollbar-thumb:hover {
  /*滚动条里面小方块*/
  background: var(--scroll-bar-hover-color) !important;
}
::v-deep.dialog-footer-qidong {
  background: #00b050 !important;
  &:hover {
    background: #00b050 !important;
  }
  &:focus {
    background: #00b050 !important;
  }
}
::v-deep.dialog-footer-tingzhi {
  background: #dc3040 !important;
  &:hover {
    background: #dc3040 !important;
  }
  &:focus {
    background: #dc3040 !important;
  }
}
::v-deep.btn-input {
  width: 190px;
  margin-right: 6px;
}
.setBtn {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: #999999;
  color: #fff;
  border-radius: 2px;
}
::v-deep.action-item {
  line-height: 35px !important;
  height: 35px !important;
}
::v-deep.action-item:hover {
  background-color: #dedede !important;
}
</style>
