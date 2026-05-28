<template>
  <div class="container" v-loading="loading">
    <div v-show="downLoad">{{errorMsg?errorMsg:$t('UI.正在下载..')}}</div>
    <div :style="{visibility:!downLoad?'visible':'hidden'}">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleSave" :loading="edit_loading">{{ $t('UI.保存') }}</el-button>
          <el-button @click="handleReport">{{ $t('UI.导入模板文件') }}</el-button>
          <el-button @click="handleDemo">{{ $t('UI.导入示例模板') }}</el-button>
          <el-button @click="handleBack">{{ $t('UI.返回') }}</el-button>
        </div>
      </div>
      <div class="print_template_container">
        <el-container class="print_template_main" style="height: 100%;">
          <el-aside width="240px">
            <el-row>
              <el-col :span="24" class="rect-printElement-types hiprintEpContainer">
                <el-row class="drag_item_title"></el-row>
                <el-row style="height: 100px;">
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.text" style>
                        <span class="s-iconfont s-icon-danhangwenben" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.文本') }}</p>
                      </a>
                    </div>
                  </el-col>
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.image" style>
                        <span class="s-iconfont s-icon-tupian" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.图片') }}</p>
                      </a>
                    </div>
                  </el-col>
                </el-row>
                <el-row style="height: 100px;">
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.longText">
                        <span class="s-iconfont s-icon-duohangwenben" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.长文') }}</p>
                      </a>
                    </div>
                  </el-col>
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.tableCustom" style>
                        <span class="s-iconfont s-icon-nine-squares-full" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.表格') }}</p>
                      </a>
                    </div>
                  </el-col>
                </el-row>
                <el-row style="height: 100px;">
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.qrcode" style>
                        <span class=" s-iconfont s-icon-erweima" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.二维码') }}</p>
                      </a>
                    </div>
                  </el-col>
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.barcode" style>
                        <span class="s-iconfont s-icon-JC_036" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.条形码') }}</p>
                      </a>
                    </div>
                  </el-col>
                </el-row>
                <el-row class="drag_item_title">{{ $t('UI.辅助') }}</el-row>
                <el-row style="height: 100px;">
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.hline" style>
                        <span class="s-iconfont s-icon-henggang" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.横线') }}</p>
                      </a>
                    </div>
                  </el-col>
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.vline" style>
                        <span class="s-iconfont s-icon-tubiaozhizuo-" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.竖线') }}</p>
                      </a>
                    </div>
                  </el-col>
                </el-row>
                <el-row style="height: 100px;">
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.rect">
                        <span class="s-iconfont s-icon-juxing" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.矩形') }}</p>
                      </a>
                    </div>
                  </el-col>
                  <el-col :span="12" class="drag_item_box" tid="defaultModule.text">
                    <div>
                      <a class="ep-draggable-item" tid="defaultModule.oval">
                        <span class="s-iconfont s-icon-radio-off" aria-hidden="true"></span>
                        <p class="glyphicon-class">{{ $t('UI.椭圆') }}</p>
                      </a>
                    </div>
                  </el-col>
                </el-row>
              </el-col>
            </el-row>
          </el-aside>
          <el-container>
            <el-header>
              <el-row style="height: 100%">
                <el-col :span="24" style="height: 100%">
                  <div style="width:100%;position:relative;overflow:auto;z-index:1">

                    <div style="min-width:1130px;position:relative">
                      <el-button-group>
                        <el-button :type="currentPaperType === 'A3' ? 'primary' : 'info'" @click="setPaper('A3')">A3</el-button>
                        <el-button :type="currentPaperType === 'A4' ? 'primary' : 'info'" @click="setPaper('A4')">A4</el-button>
                        <el-button :type="currentPaperType === 'A5' ? 'primary' : 'info'" @click="setPaper('A5')">A5</el-button>
                        <el-button :type="currentPaperType === 'B3' ? 'primary' : 'info'" @click="setPaper('B3')">B3</el-button>
                        <el-button :type="currentPaperType === 'B4' ? 'primary' : 'info'" @click="setPaper('B4')">B4</el-button>
                        <el-button :type="currentPaperType === 'B5' ? 'primary' : 'info'" @click="setPaper('B5')">B5</el-button>
                      </el-button-group>
                      <el-popover placement="bottom" :title="$t('UI.请输入自定义纸张宽高')" trigger="click" :width="250">
                        <el-form ref="otherPaperForm" label-position="left" :model="otherPaper" label-width="30px">
                          <el-row>
                            <el-col :span="24">
                              <el-form-item :label="$t('UI.宽')">
                                <el-input v-model="otherPaper.width">
                                  <template #append>mm</template>
                                </el-input>
                              </el-form-item>
                            </el-col>
                          </el-row>
                          <el-row>
                            <el-col :span="24">
                              <el-form-item :label="$t('UI.高')">
                                <el-input v-model="otherPaper.height">
                                  <template #append>mm</template>
                                </el-input>
                              </el-form-item>
                            </el-col>
                          </el-row>
                          <el-form-item>
                            <el-button type="primary" @click="setPaper('other', otherPaper.width, otherPaper.height)">{{ $t('UI.确定') }}</el-button>
                            <el-button @click="setPaper('other', '', '')">{{ $t('UI.清空') }}</el-button>
                          </el-form-item>
                        </el-form>
                        <template #reference>
                          <el-button-group>
                            <el-button :type="currentPaperType === 'other' ? 'primary' : 'info'">{{ $t('UI.自定义纸张') }}</el-button>
                          </el-button-group>
                        </template>
                      </el-popover>
                      <el-button-group>
                        <el-button type="info" icon="el-icon-refresh-right" @click="rotatePaper">{{ $t('UI.旋转') }}</el-button>
                        <el-button type="info" icon="el-icon-delete" @click="clearTemplate">{{ $t('UI.清空') }}</el-button>
                      </el-button-group>
                      <el-button-group>
                        <el-button type="info" icon="el-icon-view" @click="previewTemplate()">{{ $t('UI.快速预览') }}</el-button>
                        <el-button type="info" icon="el-icon-document" @click="getJson()">{{ $t('UI.预览JSON') }}</el-button>
                        <el-button type="info" icon="el-icon-document" @click="getJsonSave()">{{ $t('UI.导出JSON') }}</el-button>
                        <!-- <el-button type="info" icon="el-icon-tickets" @click="getHtml(printData)">{{ $t('UI.预览HTML') }}</el-button> -->
                        <el-button type="info" icon="el-icon-tickets" @click="getPdf(printData)">{{ $t('UI.导出pdf') }}</el-button>
                      </el-button-group>
                      <!-- <el-button-group>
                  <el-button type="info" icon="el-icon-full-screen" v-if="!fullDialogStatus" @click="fullDialogStatus = true">{{ $t('UI.全屏') }}</el-button>
                  <el-button type="info" icon="el-icon-full-screen" v-if="fullDialogStatus" @click="fullDialogStatus = false">{{ $t('UI.正常屏幕') }}</el-button>
                </el-button-group> -->
                      <el-button-group>
                        <el-button type="info" icon="el-icon-printer" @click="printTemplate(printData)">{{ $t('UI.打印') }}</el-button>
                      </el-button-group>
                    </div>
                  </div>

                </el-col>
              </el-row>
            </el-header>
            <el-main>
              <el-row>
                <el-col style="padding: 20px" :span="18" id="hiprint-printTemplate" class="hiprint-printTemplate"></el-col>
                <el-col :span="6" style="display:none" class="params_setting_container">
                  <el-row class="hinnn-layout-sider" style="padding: 10px;">
                    <div id="PrintElementOptionSetting"></div>
                  </el-row>
                </el-col>
              </el-row>

              <el-drawer size="100%" class="params_drawer1" modal-class="out_drawer" :title="paramsDrawerTitle" :modal="false" @opened="handleParamsOpened" v-model="paramsDrawerStatus" direction="rtl">
                <template #title>
                  <h4>{{ $t('UI.参数设置') }}: {{ paramsDrawerTitle }}</h4>
                </template>
                <div id="params_content"></div>
              </el-drawer>
            </el-main>
          </el-container>
        </el-container>
      </div>

      <el-dialog class="preview_dialog" ref="previewDialog" :title="$t('UI.快速预览')" @opened="handlePreviewOpened(printData)" :width="currentPaper.width * 1 + 'mm'" v-model="previewDialogStatus">
        <div id="preview_content"></div>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="previewDialogStatus = false">{{ $t('UI.取 消') }}</el-button>
            <el-button type="primary" @click="previewDialogStatus = false">{{ $t('UI.确 定') }}</el-button>
          </span>
        </template>

      </el-dialog>

      <el-dialog class="preview_dialog" ref="infoDialog" :title="infoDialogTitle" :lock-scroll="true" v-model="infoDialogStatus">
        <el-input type="textarea" :readonly="true" :autosize="{ minRows: 15}" :placeholder="$t('UI.请输入内容')" v-model="infoTextarea"></el-input>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="infoDialogStatus = false">{{ $t('UI.取 消') }}</el-button>
            <!-- <el-button type="primary" @click="infoDialogStatus = false">{{ $t('UI.复 制') }}</el-button> -->
          </span>
        </template>
      </el-dialog>
      <el-dialog class="full_screen_dialog" :show-close="false" v-model="fullDialogStatus" :modal="false" @opened="openFullScreen" @close="closeFullScreen" :fullscreen="true">
        <div class="full_content_container" style="width:100%; height: 100%"></div>
      </el-dialog>
    </div>
    <!-- 导入模板文件 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.导入模板')" v-model="editVisible" :close-on-click-modal="false">
      <el-form label-width="80px">
        <el-form-item :label="$t('UI.上传文件')">
          <el-upload ref="uploadExcel" action="" accept=".json" :auto-upload="true" :file-list="fileList" :on-change="changeFile" :limit="1" :on-remove="removeFile" :show-file-list="true" :before-upload="beforeUploadFile">
            <el-button plain>{{ $t('UI.请选择JSON文件') }}</el-button>
            <div class="el-upload__tip">{{ $t('UI.上传.json格式的文件, 文件大小不得超过5M') }}</div>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible=false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 导入示例文件 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.导入示例模板')" v-model="demoVisible" :close-on-click-modal="false">
      <el-form label-width="80px" ref="formDemo">
        <el-form-item :label="$t('UI.选择模板')">
          <el-select v-model="demoId" filterable clearable :placeholder="$t('UI.请选择')">
            <el-option v-for="(item, index) in demoList" :key="index" :value="item.ReportTemplateDemoId" :label="item.TemplateName"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEditDemo" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="demoVisible=false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <div id="echarts_lp1" class="charts" style="height:300px;width:500px;position: absolute;bottom:0;left:0;visibility: hidden"> </div>
  </div>
</template>

<script>
import bus from '../../../assets/js/bus'
import $ from "jquery"
import '@/assets/plugins/hiprint/css/hiprint.css'

import '@/assets/plugins/hiprint/polyfill.min.js'
import '@/assets/plugins/hiprint/plugins/jquery.minicolors.min.js'
import { hiprint } from '@/assets/plugins/hiprint/hiprint.bundle.js'
import '@/assets/plugins/hiprint/plugins/jquery.hiwprint.js'
import '@/assets/plugins/hiprint/plugins/qrcode.js'
import '@/assets/plugins/hiprint/plugins/JsBarcode.all.min.js'
import { defaultElementTypeProvider } from '@/assets/plugins/hiprint/etypes/default-etype-provider.js'
// import { defaultElementTypeProvider } from '@/assets/plugins/hiprint/custom_test/config-etype-provider.js'
import { printData } from '@/assets/plugins/hiprint/custom_test/print-data2.js'//数据源
import { customPrintJson } from '@/assets/plugins/hiprint/custom_test/custom-print-json.js'
var hiprintTemplate;
let echarts = require('echarts')
export default {
  name: 'HelloWorld',
  props: ["downLoad"],
  data() {
    return {
      errorMsg: "",
      demoList: [],
      demoId: "",
      demoVisible: false,
      edit_loading: false,
      formData: "",
      loading: false,
      ReportId: "",
      ReportSource: "",
      importJson: "",
      editVisible: false,
      fieldDataList: "",
      // [
      // { text: "name", field: "name" },
      // { text: "password", field: "password" },
      // { text: "longText", field: "longText" },
      // { text: "table", field: "table" },
      // { text: "imgUrl", field: "imgUrl" },
      // ],
      // printData: printData,
      // customPrintJson: customPrintJson,
      printData: {},
      customPrintJson: {},
      previewDialogStatus: false,
      paramsDrawerStatus: false,
      infoDialogStatus: false,
      fullDialogStatus: false,
      dataDialogStatus: false,
      infoTextarea: '',
      infoDialogTitle: '',
      paramsDrawerTitle: '',
      previewHtml: null,
      paperMap: {
        A3: {
          width: 420,
          height: 296.6
        },
        A4: {
          width: 210,
          height: 296.6
        },
        A5: {
          width: 210,
          height: 147.6
        },
        B3: {
          width: 500,
          height: 352.6
        },
        B4: {
          width: 250,
          height: 352.6
        },
        B5: {
          width: 250,
          height: 175.6
        }
      },
      currentPaper: {
        width: null,
        height: null
      },
      otherPaper: {
        width: '',
        height: ''
      },
      dataSources: []
    }
  },
  computed: {
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 16:06:13
     * @Desc: 处理当前选中纸张
     */
    currentPaperType() {
      let type = null;
      if (this.otherPaper.width !== '' && this.otherPaper.height !== '') {
        type = 'other'
      } else {
        for (const key in this.paperMap) {
          let item = this.paperMap[key]
          let { width, height } = this.currentPaper
          if (item.width === width && item.height === height) {
            type = key
          }
        }
      }

      return type
    }
  },
  async mounted() {
    // this.getDemo()
    if (this.$route.query.id) {
      this.ReportId = this.$route.query.id
      await this.getById(this.ReportId)
    }
    if (this.downLoad && this.$route.query.ReportCode) {//下载模板页面
      await this.getByCode(this.$route.query.ReportCode)
    }
    if (this.$store.state.EditTemplate && this.$store.state.EditTemplate != "undefined" && !this.downLoad) {
      this.customPrintJson = JSON.parse(this.$store.state.EditTemplate)
    } else {
      if (this.formData.ReportCfgFileContent) {
        this.customPrintJson = JSON.parse(this.formData.ReportCfgFileContent)
      } else {
        this.customPrintJson = {}
      }
    }
    this.loading = true
    this.InterfaceAddress = this.$route.query.InterfaceAddress
    if (this.InterfaceAddress) {
      await this.getResource(this.InterfaceAddress)
    }

    this.loading = false
    let self = this
    $(document).ready(function () {
      //初始化打印插件
      hiprint.init(
        { providers: [new defaultElementTypeProvider()] }
      );
      //设置左侧拖拽事件
      hiprint.PrintElementTypeManager.buildByHtml($('.ep-draggable-item'));
      let _customPrintJson = self.customPrintJson;
      hiprintTemplate = new hiprint.PrintTemplate({
        template: _customPrintJson,
        settingContainer: '#PrintElementOptionSetting',
        paginationContainer: '.hiprint-printPagination'
      });
      hiprintTemplate.setFields(self.fieldDataList)//设置字段
      //打印设计
      hiprintTemplate.design('#hiprint-printTemplate');
      self.setCurrentPaper(self.paperMap.A4);
      self.elementAddEventListen();
      // $('.params_drawer').width($('.params_setting_container').width() * 1) //动态设置右部参数设置框宽度
      self.setCharts()

      if (self.downLoad) {//邮件链接下载pdf
        self.getPdf()
      }
    });
  },
  methods: {
    setCharts() {
      for (let n in this.printData) {
        if (this.printData[n].type == "echart-line") {//折线图
          let oldN = n
          let echarts_div = document.createElement("div")
          document.body.appendChild(echarts_div)
          echarts_div.style = "height:400px;width:800px;position: absolute;bottom:0;left:0;visibility: hidden"
          let dataX = []
          let dataY = []
          let data = this.printData[n].data
          data.forEach(a => {
            dataX.push(a.x)
            dataY.push(a.y)
          })
          let myChart = echarts.init(echarts_div);
          let option = {
            grid: {
              left: '0%',
              right: '0%',
              bottom: '0%',
              containLabel: true
            },
            animation: false,
            xAxis: {
              type: 'category',
              data: dataX
            },
            yAxis: {
              type: 'value'
            },
            series: [
              {
                data: dataY,
                type: 'line'
              }
            ]
          };
          myChart.setOption(option);
          this.$nextTick(function () {
            let img = new Image();
            img.src = myChart.getConnectedDataURL({
              pixelRatio: 3,
              backgroundColor: '#fff'
            });
            this.printData[oldN] = img.src
            // this.$nextTick(function () {
            //   this.toPDF()
            // })
          })
        }
        if (this.printData[n].type == "echart-bar") {//柱状图
          let oldN = n
          let echarts_div = document.createElement("div")
          document.body.appendChild(echarts_div)
          echarts_div.style = "height:500px;width:800px;position: absolute;bottom:0;left:0;visibility: hidden"
          let dataX = []
          let dataY = []
          let data = this.printData[n].data
          data.forEach(a => {
            dataX.push(a.x)
            dataY.push(a.y)
          })
          let myChart = echarts.init(echarts_div);
          let option = {
            grid: {
              left: '0%',
              right: '0%',
              bottom: '0%',
              containLabel: true
            },
            animation: false,
            xAxis: {
              type: 'category',
              data: dataX
            },
            yAxis: {
              type: 'value'
            },
            series: [
              {
                data: dataY,
                type: 'bar'
              }
            ]
          };
          myChart.setOption(option);
          this.$nextTick(function () {
            let img = new Image();
            img.src = myChart.getConnectedDataURL({
              pixelRatio: 3,
              backgroundColor: '#fff'
            });
            this.printData[oldN] = img.src
            // this.$nextTick(function () {
            //   this.toPDF()
            // })
          })
        }
        if (this.printData[n].type == "echart") {//多图
          let oldN = n
          let echarts_div = document.createElement("div")
          document.body.appendChild(echarts_div)
          echarts_div.style = "height:500px;width:800px;position: absolute;bottom:0;left:0;visibility: hidden"
          let series = []
          let data = this.printData[n].data
          let dataX = data.xData

          data.yData.forEach(a => {
            let obj = {
              name: a.name,
              type: a.type,
              data: a.data
            }
            series.push(obj)
          })
          let myChart = echarts.init(echarts_div);
          let option = {
            grid: {
              left: '0%',
              right: '0%',
              bottom: '0%',
              containLabel: true
            },
            animation: false,
            xAxis: {
              type: 'category',
              data: dataX
            },
            yAxis: {
              type: 'value'
            },
            series: series
          };
          myChart.setOption(option);
          this.$nextTick(function () {
            let img = new Image();
            img.src = myChart.getConnectedDataURL({
              pixelRatio: 3,
              backgroundColor: '#fff'
            });
            this.printData[oldN] = img.src
            // this.$nextTick(function () {
            //   this.toPDF()
            // })
          })
        }
        if (this.printData[n].type == "echart-pie") {//饼图
          let oldN = n
          let echarts_div = document.createElement("div")
          document.body.appendChild(echarts_div)
          echarts_div.style = "height:500px;width:800px;position: absolute;bottom:0;left:0;visibility: hidden"
          let series = []
          let data = this.printData[n].data

          let obj = {
            name: data.name,
            data: data.data,
            type: 'pie',
          }
          series.push(obj)
          let myChart = echarts.init(echarts_div);
          let option = {
            grid: {
              left: '0%',
              right: '0%',
              bottom: '0%',
              containLabel: true
            },
            animation: false,
            series: series
          };
          myChart.setOption(option);
          this.$nextTick(function () {
            let img = new Image();
            img.src = myChart.getConnectedDataURL({
              pixelRatio: 3,
              backgroundColor: '#fff'
            });
            this.printData[oldN] = img.src
            // this.$nextTick(function () {
            //   this.toPDF()
            // })
          })
        }
      }

    },
    saveEditDemo() {
      if (!this.demoId) {
        this.$message.warning(this.$t('UI.请选择模板'))
        return
      }
      this.demoVisible = false
      let arr = this.demoList.filter(a => {
        return a.ReportTemplateDemoId == this.demoId
      })
      if (arr.length == 0) {
        this.$message.warning(this.$t('UI.请重新选择模板'))
        return
      }
      let ReportCfgFileContent = arr[0].ReportCfgFileContent
      this.$store.commit("setEditTemplate", ReportCfgFileContent);
      bus.$emit('refreshPath', { path: "/PrintTemplate", params: { id: this.$route.query.id ? this.$route.query.id : null, InterfaceAddress: this.$route.query.InterfaceAddress ? this.$route.query.InterfaceAddress : null } })
    },
    getDemo() {
      var filters = [];
      this.$http.post('/api/report/GetDemoList', JSON.stringify(filters)).then(res => {
        if (res.status == 200) {
          this.demoList = JSON.parse(res.data);
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },
    async getById(id) {
      return new Promise(resolve => {
        this.$http.post("/Api/report/GetById?id=" + id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.formData = result

            resolve()
          } else {
            resolve()
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
          .catch(err => { });
      })

    },
    //邮箱发送下载
    async getByCode(code) {
      return new Promise(resolve => {
        var sortFilter = {
          filterConditions: [
            {
              FieldName: "ReportCode",
              FieldValues: [code],
              Operator: "Equals"
            }
          ]
        };
        this.$http
          .post("/api/report/GetList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection;
              if (result.length > 0) {
                if (result[0].InterfaceAddress) {
                  this.getResource(result[0].InterfaceAddress)
                }
                this.getById(result[0].ReportId).then(r => {
                  resolve()
                })
              } else {
                this.errorMsg = this.$t('UI.报告模板不存在!')
              }

            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
      })
    },
    //获取数据源接口
    async getResource(url) {
      return new Promise(resolve => {
        this.$http.post(url, "").then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.printData = result
            let arr = []
            for (let n in result[0]) {
              arr.push({ text: n, field: n })
            }
            this.fieldDataList = arr
            resolve()
          } else {
            resolve()
          }
        })
      })
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 10:19:43
     * @Desc: 设置纸张属性
     * @param width 当前纸张宽度 mm
     * @param height 当前纸张高度 mm
     */
    setCurrentPaper(obj) {
      let { width, height } = obj;
      this.currentPaper.width = width;
      this.currentPaper.height = height;
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 09:35:36
     * @Desc: 设置纸张
     * @param type [A3, A4, A5, B3, B4, B5, other]
     * @param width 自定义高度
     * @param height 自定义高度
     */
    setPaper(type, width, height) {
      try {
        if (type === 'other') {
          if (width === '' && height === '') {
            hiprintTemplate.setPaper('A4', null);
            this.setCurrentPaper(this.paperMap['A4'])
            this.otherPaper = { width: '', height: '' }
          } else {
            hiprintTemplate.setPaper(width, height);
            this.setCurrentPaper({ width: width, height: height })
          }
        } else {
          hiprintTemplate.setPaper(type, null);
          this.setCurrentPaper(this.paperMap[type])
          this.otherPaper = { width: '', height: '' }
        }
      } catch (error) {
        this.$message({
          message: this.$t('UI.操作失败') + error,
          type: 'error'
        });
      }
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 09:41:02
     * @Desc: 旋转
     */
    rotatePaper() {
      try {
        hiprintTemplate.rotatePaper();
      } catch (error) {
        this.$message({
          message: this.$t('UI.操作失败') + error,
          type: 'error'
        });
      }
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 09:41:38
     * @Desc: 清除配置
     */
    clearTemplate() {
      try {
        hiprintTemplate.clear();
      } catch (error) {
        this.$message({
          message: this.$t('UI.操作失败') + error,
          type: 'error'
        });
      }
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 09:56:28
     * @Desc: 快速预览
     */
    previewTemplate() {
      this.previewDialogStatus = true;
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 10:45:49
     * @Desc: 打开预览dialog回调
     */
    handlePreviewOpened(printData) {
      $('#preview_content').html(hiprintTemplate.getHtml(printData))
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 10:46:07
     * @Desc: 打印
     */
    printTemplate(printData) {
      hiprintTemplate.print(printData, { printer: "", title: this.$t('UI.打印') });
    },

    toPDF() {
      return
      hiprintTemplate.toPdf(this.printData, this.$t('UI.导出pdf'), { scale: 3 });//cale 越大 pdf 越清晰，文件越大  默认2,
    },
    getPdf() {
      hiprintTemplate.toPdf(this.printData, this.formData.ReportName, { scale: 3 });//cale 越大 pdf 越清晰，文件越大  默认2,
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 11:21:20
     * @Desc: 设置element click事件监听
     */
    elementAddEventListen() {
      let self = this
      window.hinnn.event.on(hiprintTemplate.getPrintElementSelectEventKey(), function (t) {
        self.paramsDrawerTitle = t.printElement.printElementType.title
        self.paramsDrawerStatus = true
      })
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 11:21:05
     * @Desc: 参数设置drawer回调,将参数设置dom添加到弹出层中
     */
    handleParamsOpened() {
      $('#params_content').append($('.hinnn-layout-sider'))
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 17:05:25
     * @Desc: 获取配置JSON
     */
    getJson() {
      this.infoTextarea = JSON.stringify(hiprintTemplate.getJson());
      this.infoDialogTitle = this.$t('UI.预览JSON')
      this.infoDialogStatus = true;
    },
    getJsonSave() {
      let data = hiprintTemplate.getJson()
      this.saveJSON(data, this.$t('UI.模板.json'))

    },
    //导出json 
    saveJSON(data, filename) {
      if (!data) {
        alert(this.$t('UI.保存的数据为空'));
        return;
      }
      if (!filename)
        filename = 'json.json'
      if (typeof data === 'object') {
        data = JSON.stringify(data, undefined, 4)
      }
      var blob = new Blob([data], { type: 'text/json' }),
        e = document.createEvent('MouseEvents'),
        a = document.createElement('a')
      a.download = filename
      a.href = window.URL.createObjectURL(blob)
      a.dataset.downloadurl = ['text/json', a.download, a.href].join(':')
      e.initMouseEvent('click', true, false, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null)
      a.dispatchEvent(e)
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-30 17:05:07
     * @Desc: 获取配置HTML
     * @param printData
     */
    getHtml(printData) {
      this.infoTextarea = hiprintTemplate.getHtml(printData)[0].outerHTML;
      this.infoDialogTitle = this.$t('UI.预览HTML')
      this.infoDialogStatus = true;
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-31 09:45:15
     * @Desc: 打开全屏
     */
    openFullScreen() {
      $('.full_content_container').append($('.print_template_main'))
    },
    /**
     * @Author: TangLiangcheng
     * @Date: 2019-07-31 09:45:08
     * @Desc: 关闭全屏
     */
    closeFullScreen() {
      $('.print_template_container').append($('.print_template_main'))
    },
    handleSave() {
      let json = JSON.stringify(hiprintTemplate.getJson());
      this.formData.ReportCfgFileContent = json
      // bus.$emit("saveTemplate", json)
      let url = "/api/report/Update"
      if (this.edit_loading) {
        return
      }
      this.edit_loading = true
      this.$http.post(url, JSON.stringify(this.formData)).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t("UI.保存成功"));
          this.$store.commit("setEditTemplate", "");
          bus.$emit('refreshTemplateList')
          this.edit_loading = false
          // bus.$emit('close_current_tags', "/ReportTemplate")
        } else {
          this.edit_loading = false
          this.$message.error(this.resMessage(res));
        }
      });

    },
    handleBack() {
      this.$store.commit("setEditTemplate", "");
      bus.$emit('close_current_tags', "/ReportList")
    },
    handleReport() {
      this.editVisible = true
    },
    handleDemo() {
      this.demoId = ""
      this.demoVisible = true
    },
    beforeUploadFile(file) {
      var extension = file.name.substring(file.name.lastIndexOf('.') + 1);
      var size = file.size / 1024 / 1024;
      if (extension !== 'json') {
        this.$message.warning(this.$t('UI.上传json格式的文件'))
        return false;
      }
      if (size > 5) {
        this.$message.warning(this.$t('UI.文件大小不得超过5M'))
        return false;
      }
    },

    changeFile(file, fileList) {
      let doc = this
      if (fileList.length == 0) {
        fileList.push({
          url: "",
          name: file.raw.name
        })
      }
      var fileReader = new FileReader();
      if (file.raw) {
        fileReader.readAsText(file.raw, 'UTF-8');
        fileReader.onload = function (ev) {
          try {
            var data = ev.target.result;
            doc.importJson = data
          } catch (err) {
            return;
          }

        }
      }
    },

    removeFile(file) {
      this.importJson = ""
    },
    saveEdit() {
      this.editVisible = false
      if (this.importJson) {
        this.$store.commit("setEditTemplate", this.importJson);
        bus.$emit('refreshPath', { path: "/PrintTemplate", params: { id: this.$route.query.id ? this.$route.query.id : null, InterfaceAddress: this.$route.query.InterfaceAddress ? this.$route.query.InterfaceAddress : null } })
      }
    }

  }
}
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
.el-header,
.el-footer {
  background-color: rgba(128, 118, 163, 0.3);
  color: #333;
  line-height: 60px;
}

.el-aside {
  background-color: rgba(128, 118, 163, 0.3);
  color: #333;
  padding: 6px;
}

.el-main {
  background-color: #f3f4f7;
  color: #333;
  padding: 0;
}

.drag_item_box {
  height: 100%;
  padding: 6px;
}

.drag_item_box > div {
  height: 100%;
  width: 100%;
  background-color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
}

.drag_item_box > div > a {
  text-align: center;
  text-decoration-line: none;
}

.drag_item_box > div > a > span {
  font-size: 28px;
}

.drag_item_box > div > a > p {
  margin: 0;
}

.drag_item_title {
  font-size: 16px;
  padding: 12px 6px 0 6px;
  font-weight: bold;
}

.preview_dialog .el-dialog__body {
  padding: 0;
}

#params_content .container {
  width: 100% !important;
}
.params_drawer .el-drawer.rtl {
  overflow: auto;
}

.params_drawer .el-drawer__header {
  margin-bottom: 0;
}

.params_drawer {
  left: auto;
}

.hiprint-printTemplate {
  overflow-x: auto;
}

>>> .hiprint-printPaper {
  background-color: #fff;
}

.full_screen_dialog .el-dialog__header {
  padding: 0;
  margin: 0;
}

.full_screen_dialog .el-dialog__body {
  padding: 0;
}
>>> .preview_dialog .el-dialog__body {
  padding: 0;
}
>>> .el-button-group {
  margin: 0 4px;
}
</style>
<style>
.out_drawer {
  left: 78% !important;
}
.hiprint_rul_wrapper {
  /* display: none; */
}
.ep-draggable-item .s-iconfont,
.glyphicon-class {
  color: #999999;
}
.glyphicon-class {
  font-size: 14px;
}
.print_template_container {
  position: absolute;
  left: 20px;
  right: 20px;
  top: 60px;
  bottom: 10px;
  overflow: hidden;
}
</style>
