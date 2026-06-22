import { createApp } from 'vue'
import App from './App.vue'
// import router from './router'
import router from "./router";
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css'
// import "../src/assets/css/style.css"
import "../src/assets/css/theme/index.css"
import "../src/assets/css/element.css"
import "../src/assets/css/main.css"
import i18n from './language/i18n.js'
import 'dayjs/locale/zh-cn'
import locale from 'element-plus/lib/locale/lang/zh-cn'
//引入阿里巴巴矢量图标库
import "../src/assets/font/font_2570626/iconfont.css"
import "../src/assets/font/font_3705964/iconfont.css" //组态
import "../src/assets/font/font_2504360/iconfont.css" //彩色
import "../src/assets/font/font_2504360/iconfont.js" //彩色
import "../src/assets/font/font_4812565/iconfont.css" //数腾

import directives from './assets/js/directives.js'
import funControl from './assets/js/funControl'
import bus from './assets/js/bus'
import XLSX from "xlsx-js-style"
import moment from 'moment'//导入文件 
import { confirmMsg, confirmERPSync, confirmCheckMsg, confirmUnCheckMsg, confirmCompleteMsg, DateTimeFormat, DateTimeFormatHMS, DateTimeFormatHM, DateFormat, DateAndTimeFormat, utf16toEntities, confirmCloseMsg, confirmWithMemoMsg, confirmCloseWithMemoMsg, ProcessType, ProcessLabel, resMessage, loginUser, getLoginSuccessInfo, getPathByFile, getPathByServerPath, uploadAttachment, guid, To10, To2, ToString4, DisabledBtn, headerDragendUser, getDaysBetween, isStrictNumber } from "./assets/js/public"
import { jsonToString } from './assets/js/JsonToString'
import { sheet2blob, sheet2blobMulti, exportToExcel, openDownloadDialog } from "./assets/js/exportExcel"
import mixinAll from "./assets/js/mixinAll"
import { hasFunction } from "./assets/js/validate"
// import {print,print1} from "./assets/js/print"
import signalr from "./utils/signalr"

import 'babel-polyfill'
import promise from 'es6-promise'
promise.polyfill()
import http from './api/index.js'//ims
import store from './store'
import Bus from './assets/js/bus.js'/// mitt 总线程引入
import newOptionInput from "./components/common/newOptionInput"
import newOption from "./components/common/newOption"
import newOptionList from "./components/common/newOptionList" //子表里的下拉框
import vTips from './components/layout/tips.vue'
import UploadCardList from "./components/common/UploadCardList" //上传图片合集  
import dialogInventory from "./components/common/dialogInventory"
import dialogMold from "./components/common/dialogMold"
import dialogWorkOrder from "./components/common/dialogWorkOrder"
import columnSet from "./components/common/columnSet"
import InventorySelect from "./components/common/InventorySelect"
import MfgOrderSelect from "./components/common/MfgOrderSelect"
import UnscheduledMfgOrderSelect from "./components/common/UnscheduledMfgOrderSelect"
import ToolingSelect from "./components/common/ToolingSelect"
import EqSelect from "./components/common/EqSelect"
import EqInspSpecSelect from "./components/common/EqInspSpecSelect"
import EqMaintSpecSelect from "./components/common/EqMaintSpecSelect"
import EqFailureSelect from "./components/common/EqFailureSelect"
import EqRepairReqSelect from "./components/common/EqRepairReqSelect"
import UserSelect from "./components/common/UserSelect"
import TagSelect from "./components/common/TagSelect"
import WorkOrderSelect from "./components/common/WorkOrderSelect"
import SearchToolbar from "./components/common/SearchToolbar"
import {
  Edit, Share, Delete, Search, Upload, Plus, Refresh, View, Setting, DocumentChecked, DocumentCopy, DocumentDelete, DocumentRemove, Document, Cpu, CircleCheck,
  CircleClose, Coin, Printer, VideoPlay, Unlock, Close, SuccessFilled, Tickets, DataLine, Notebook, Files, CaretRight, Sort, Operation, VideoPause, Platform, Film, ArrowUp, ArrowDown, ZoomIn, Connection, RefreshLeft, Link, FolderChecked, Check, Remove, ScaleToOriginal, RefreshRight, FullScreen, Calendar, Bell, Filter
} from '@element-plus/icons-vue'
// import $ from 'jquery'
// DevExpress 样式已移除（已替换为其它方案）
// define an app that uses this mixin
const app = createApp(App)
app.config.globalProperties.DisabledBtn = DisabledBtn;// 将api挂载到vue的原型上 
app.config.globalProperties.headerDragendUser = headerDragendUser;// 将api挂载到vue的原型上 
app.config.globalProperties.$getDaysBetween = getDaysBetween;// 将api挂载到vue的原型上
app.config.globalProperties.$isStrictNumber = isStrictNumber;// 将api挂载到vue的原型上
app.config.globalProperties.$To2 = To2;// 将api挂载到vue的原型上
app.config.globalProperties.$To10 = To10;// 将api挂载到vue的原型上
app.config.globalProperties.$ToString4 = ToString4;// 将api挂载到vue的原型上
app.config.globalProperties.$bus = bus;// 将api挂载到vue的原型上
app.config.globalProperties.signalr = signalr;// 将api挂载到vue的原型上
app.config.globalProperties.$hasFunction = hasFunction;// 将api挂载到vue的原型上
app.config.globalProperties.XLSX = XLSX;// 将api挂载到vue的原型上
app.config.globalProperties.sheet2blob = sheet2blob;// 将api挂载到vue的原型上
app.config.globalProperties.sheet2blobMulti = sheet2blobMulti;// 将api挂载到vue的原型上
app.config.globalProperties.exportToExcel = exportToExcel;// 将api挂载到vue的原型上
app.config.globalProperties.openDownloadDialog = openDownloadDialog;// 将api挂载到vue的原型上
app.config.globalProperties.$loginUser = loginUser;// 将api挂载到vue的原型上 
app.config.globalProperties.$getLoginSuccessInfo = getLoginSuccessInfo;// 将api挂载到vue的原型上  
app.config.globalProperties.$getPathByFile = getPathByFile;// 将api挂载到vue的原型上 
app.config.globalProperties.$getPathByServerPath = getPathByServerPath;// 将api挂载到vue的原型上  
app.config.globalProperties.$uploadAttachment = uploadAttachment;// 将api挂载到vue的原型上 
app.config.globalProperties.$guid = guid;// 将api挂载到vue的原型上 
app.config.globalProperties.$http = http;// 将api挂载到vue的原型上
app.config.globalProperties.$moment = moment;// 将api挂载到vue的原型上
app.config.globalProperties.$confirmMsg = confirmMsg;// 将api挂载到vue的原型上
app.config.globalProperties.$confirmERPSync = confirmERPSync;// 将api挂载到vue的原型上
app.config.globalProperties.$confirmCheckMsg = confirmCheckMsg;// 将api挂载到vue的原型上
app.config.globalProperties.$confirmUnCheckMsg = confirmUnCheckMsg;// 将api挂载到vue的原型上
app.config.globalProperties.$confirmCompleteMsg = confirmCompleteMsg;// 将api挂载到vue的原型上
app.config.globalProperties.$confirmCloseMsg = confirmCloseMsg;// 将api挂载到vue的原型上
app.config.globalProperties.$confirmWithMemoMsg = confirmWithMemoMsg;// 将api挂载到vue的原型上
app.config.globalProperties.$confirmCloseWithMemoMsg = confirmCloseWithMemoMsg;// 将api挂载到vue的原型上
app.config.globalProperties.$utf16toEntities = utf16toEntities;// 将api挂载到vue的原型上
app.config.globalProperties.DateTimeFormat = DateTimeFormat;// 将api挂载到vue的原型上
app.config.globalProperties.DateTimeFormatHMS = DateTimeFormatHMS;// 将api挂载到vue的原型上
app.config.globalProperties.DateTimeFormatHM = DateTimeFormatHM;// 将api挂载到vue的原型上
app.config.globalProperties.DateFormat = DateFormat;// 将api挂载到vue的原型上
app.config.globalProperties.ProcessType = ProcessType;// 将api挂载到vue的原型上
app.config.globalProperties.ProcessLabel = ProcessLabel;// 将api挂载到vue的原型上
app.config.globalProperties.$jsonToString = jsonToString;// 将api挂载到vue的原型上
app.config.globalProperties.resMessage = resMessage;// 将api挂载到vue的原型上
// app.config.globalProperties.$print = print;// 将api挂载到vue的原型上
// app.config.globalProperties.$print1 = print1;// 将api挂载到vue的原型上

directives(app)

app.mixin(mixinAll)
app.component('newOptionInput', newOptionInput)//全局组件
app.component('dialogInventory', dialogInventory)//全局组件 
app.component('dialogMold', dialogMold)//全局组件
app.component('dialogWorkOrder', dialogWorkOrder)//全局组件
app.component('columnSet', columnSet)//全局组件
app.component('newOption', newOption)//全局组件
app.component('newOptionList', newOptionList)//全局组件 
app.component('vTips', vTips)//全局组件
app.component('UploadCardList', UploadCardList)//全局组件 
app.component('InventorySelect', InventorySelect)//全局组件
app.component('MfgOrderSelect', MfgOrderSelect)//全局组件
app.component('UnscheduledMfgOrderSelect', UnscheduledMfgOrderSelect)//全局组件
app.component('ToolingSelect', ToolingSelect)//全局组件
app.component('EqSelect', EqSelect)//全局组件
app.component('EqInspSpecSelect', EqInspSpecSelect)//全局组件
app.component('EqMaintSpecSelect', EqMaintSpecSelect)//全局组件
app.component('EqFailureSelect', EqFailureSelect)//全局组件
app.component('EqRepairReqSelect', EqRepairReqSelect)//全局组件
app.component('UserSelect', UserSelect)//全局组件
app.component('TagSelect', TagSelect)//全局组件
app.component('WorkOrderSelect', WorkOrderSelect)//全局组件
app.component('SearchToolbar', SearchToolbar)//全局组件

import * as ElementPlusIconsVue from '@element-plus/icons-vue'//引入所有element图标
for (let [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
// el-button里面的图标
app.component('ElIconShare', Share)//全局组件
app.component('ElIconPlus', Plus)//全局组件
app.component('ElIconDelete', Delete)//全局组件
app.component('ElIconEditOutline', Edit)//全局组件
app.component('ElIconEdit', Edit)//全局组件
app.component('ElIconRefresh', Refresh)//全局组件
app.component('ElIconView', View)//全局组件
app.component('ElIconSetting', Setting)//全局组件
app.component('ElIconDocumentChecked', DocumentChecked)//全局组件
app.component('ElIconDocumentCopy', DocumentCopy)//全局组件
app.component('ElIconDocumentDelete', DocumentDelete)//全局组件
app.component('ElIconDocumentRemove', DocumentRemove)//全局组件
app.component('ElIconDocument', Document)//全局组件
app.component('ElIconCpu', Cpu)//全局组件
app.component('ElIconCircleCheck', CircleCheck)//全局组件
app.component('ElIconCircleClose', CircleClose)//全局组件
app.component('ElIconCoin', Coin)//全局组件
app.component('ElIconPrinter', Printer)//全局组件
app.component('ElIconVideoPlay', VideoPlay)//全局组件
app.component('ElIconUnlock', Unlock)//全局组件
app.component('ElIconClose', Close)//全局组件
app.component('ElIconSearch', Search)//全局组件
app.component('ElIconUpload', Upload)//全局组件
app.component('ElIconSuccess', SuccessFilled)//全局组件
app.component('ElIconTickets', Tickets)//全局组件
app.component('ElIconDataLine', DataLine)//全局组件
app.component('ElIconNotebook', Notebook)//全局组件
app.component('ElIconFiles', Files)//全局组件
app.component('ElIconCaretRight', CaretRight)//全局组件
app.component('ElIconSort', Sort)//全局组件
app.component('ElIconOperation', Operation)//全局组件
app.component('ElIconVideoPause', VideoPause)//全局组件
app.component('ElIconPlatform', Platform)//全局组件
app.component('ElIconFilm', Film)//全局组件
app.component('ElIconArrowUp', ArrowUp)//全局组件
app.component('ElIconArrowDown', ArrowDown)//全局组件
app.component('ElIconZoomIn', ZoomIn)//全局组件
app.component('ElIconConnection', Connection)//全局组件
app.component('ElIconRefreshLeft', RefreshLeft)//全局组件
app.component('ElIconLink', Link)//全局组件
app.component('ElIconFolderChecked', FolderChecked)//全局组件
app.component('ElIconCheck', Check)//全局组件
app.component('ElIconRemove', Remove)//全局组件
app.component('ElIconScaleToOriginal', ScaleToOriginal)//全局组件
app.component('ElIconRefreshRight', RefreshRight)//全局组件
app.component('ElIconFullScreen', FullScreen)//全局组件
app.component('ElIconBell', Bell)//全局组件
app.component('ElIconCalendar', Calendar)//全局组件
app.use(ElementPlus, { size: 'small', locale })
app.use(router)
app.use(store)
app.use(i18n)
app.use(Bus)
app.use(funControl)
app.use(signalr)

import { defaultLineAttrs } from '@/utils/antvSetting'
import { Graph } from '@antv/x6'
//改变调整线条长度的箭头样式
Graph.registerEdgeTool('circle-target-arrowhead', {
  inherit: 'target-arrowhead',
  tagName: 'circle',
  attrs: {
    r: 6,
    fill: '#333333',
    'fill-opacity': 0.1,
    // stroke: '#333',
    // 'stroke-width': 4,
    cursor: 'move',
  },
})
//改变调整线条长度的箭头样式
Graph.registerEdgeTool('circle-source-arrowhead', {
  inherit: 'source-arrowhead',
  tagName: 'circle',
  attrs: {
    r: 6,
    fill: '#333333',
    'fill-opacity': 0.1,
    // stroke: '#333',
    // 'stroke-width': 4,
    cursor: 'move',
  },
})
//自定义双边线
Graph.registerEdge('double-edge', {
  inherit: 'edge',
  markup: [
    {
      tagName: 'path',
      selector: 'outline',
      attrs: {
        fill: 'none',
      },
    },
    {
      tagName: 'path',
      selector: 'line',
      attrs: {
        fill: 'none',
        cursor: 'pointer',
      },
    },
  ],
  attrs: defaultLineAttrs
})
let vue = app.mount('#app')
export default vue;
