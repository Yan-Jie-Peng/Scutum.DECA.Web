<template>
  <div class="container">
    <div class="t-search-box" style="padding-left:5px;padding-right:5px;">
      <div class="t-search-input-box t-search-input-box-2-btn ">
        <div class="state-item-container">
          <div class="state-item" :current="EqMachineRunningStatus==''?1:-1" style="background:#fff;border:1px solid #999;color:#000;line-height:27px" @click="changeState('')">{{$t('UI.Equipment_All')}} {{AllNum}}</div>
          <div class="state-item" :current="EqMachineRunningStatus=='3010'?1:-1" style="background:#4b7bda" @click="changeState('3010')">{{$t('UI.Equipment_Free')}} {{FreeNum}}</div>
          <div class="state-item" :current="EqMachineRunningStatus=='3020'?1:-1" style="background:#00b450" @click="changeState('3020')">{{$t('UI.Equipment_Running')}} {{RunningNum}}</div>
          <div class="state-item" :current="EqMachineRunningStatus=='3030'?1:-1" style="background:#eb1e1e" @click="changeState('3030')">{{$t('UI.Equipment_Fail')}} {{FailNum}}</div>
          <div class="state-item" :current="EqMachineRunningStatus=='3040'?1:-1" style="background:#414657" @click="changeState('3040')">{{$t('UI.Equipment_Offline')}} {{OfflineNum}}</div>
        </div>
        <el-row class="t-search-container">
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.DigitalEntityTypeId" :placeholder="$t('UI.Ctl_Device_DeviceType_Title')" :optionData="DigitalEntityTypeList" value="DigitalEntityTypeId" label="DigitalEntityTypeName" :isClear="false"></newOption>
          </div>
          <div class="t-search-out1" style="width:140px">
            <newOption v-model="searchData.WorkCenterId" :placeholder="$t('UI.Ctl_WorkCenter_Title')" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" :isClear="false"></newOption>
          </div>
          <div class="t-search-out2">
            <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
          </div>
          <div class="t-refresh-out" @click="refreshSearch">
            {{$t("UI.Func_Search_Title")}}
          </div>
        </el-row>
      </div>
    </div>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px',overflow:'auto' }">
      <div class="board-content" v-loading="loading">
        <div class="content-item" v-for="(item,index) in DataList" :key="index" @click="showDialog(item)">
          <div class="content-item-state-line" :state='getEqMachineRunningStatus(item)'>
            {{item.EqMachineRunningStatus==3030?item.AlarmText:''}}
          </div>
          <!-- <div class="alarm-container" v-if="AlarmInfos[item.EquipmentId]">
            <div class="alarm-item" v-for="(item1,index1) in AlarmInfos[item.EquipmentId]" :key="index+'-'+index1">{{item1}}</div>
          </div> -->
          <div class="text-item">
            <el-image mode="aspectFit" :src="getImg(item)" class='imgs'>
              <template #error>
                <div class="image-slot" style="background:#f0f0f0;width:100%;height:100%">
                </div>
              </template></el-image>

          </div>
          <div class="text-item">
            <div class="textGray">{{$t('UI.Ctl_WHManagement_WorkCenter_Title')}}</div>
            <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">{{item.WorkCenterName}}</div>
          </div>
          <div class="text-item">
            <div class="textGray">{{$t('UI.Ctl_EquipmentCode')}}</div>
            <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">{{item.EqMachineCode}}</div>
          </div>
          <div class="text-item">
            <div class="textGray">{{$t('UI.Ctl_EquipmentName')}}</div>
            <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">{{item.EqMachineName}}</div>
          </div>
          <div class="text-item">
            <div class="textGray">{{$t('UI.Ctl_RunningEquipmentStatus_Title')}}</div>
            <div class="textWhite" v-if="item.EqMachineRunningStatus" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;" :state="item.EqMachineRunningStatus"> <span v-show="item.EquipmentTypeCode!='Stamping'">【{{item.workingMode?item.workingMode:"-"}}】</span>{{item.EqMachineRunningStatus}}</div>
            <div class="textWhite" v-else style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;color:#eb7900">【{{$t('UI.Ctl_EquipmentStatus_offline')}}】</div>
          </div>
          <!-- 注塑机 -->
          <div class="text-item">
            <div class="textGray">{{$t("UI.Equipment_Item_Text2")}}</div>
            <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">{{getOutPut(item.MonitorParam.TodayOutput)}} / {{getOutPut(item.MonitorParam.YesterdayOutput)}}</div>
          </div>
          <!-- <div class="text-item">
              <div class="textGray">健康指数</div>
              <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">{{(item.TodayHealthRate * 100).toFixed(0)}}% </div>
            </div> -->
          <div class="text-item">
            <div class="textGray">{{$t("UI.Equipment_EquipmentAvailability")}}</div>
            <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">{{item.MonitorParam?getOee(item.MonitorParam.TodayOee):""}} </div>
          </div>

          <div class="text-item">
            <div class="textGray">{{$t("UI.Equipment_Item_Text1")}}</div>
            <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;"> {{item.processingTimeReal}} </div>
          </div>
          <div class="text-item">
            <div class="textGray">{{$t("UI.Equipment_Production")}}</div>
            <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">{{item.ProductNames?item.ProductNames:"-"}} </div>
          </div>
          <div class="text-item">
            <div class="textGray">{{$t("UI.Ctl_BOM_SPEC_Title")}}</div>
            <div class="textWhite" style="overflow: hidden;white-space: nowrap;text-overflow: ellipsis;">{{item.CurrentWorkOrder&&item.CurrentWorkOrder.ProductSpc?item.CurrentWorkOrder.ProductSpc:"-"}} </div>
          </div>

          <div>

          </div>
          <div class="alarm-info-container" v-if="item.alarmList&&showAlarmContainer(item)"><!--  -->
            <div class="alarm-info" :style="{background:getAlarmBack(item1.name,item)}" v-show='showAlarm1(item1.name,item)' v-for="(item1,index1) in item.alarmList" :key="index1">
              {{getAlarmValue(item1.name,item)}}
            </div>
          </div>

        </div>
        <div v-show="DataList.length==0" style="font-size: 14px;color:#fff;display:flex;justify-content: center;align-items: center;width: 100%;color:#666;height:100%">
          {{NoText}}
        </div>
      </div>
    </div>
    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>
    <el-dialog class="dialog-medium dialog-medium-monitor" :append-to-body="false" :title="$t('UI.Equipment_Monitor')" v-model="dialogVisible" :close-on-click-modal="false" top="30px" @close="closeDialog">
      <el-tabs v-model="activeNameType" style="position:relative;margin-top:16px" v-loading="dialogLoading">
        <!-- 设定参数 -->
        <el-tab-pane :label="$t('UI.Setting')" name="first" v-if="showSheding">
          <div :style="{'max-height': $store.state.maxTableHeight-60+'px',}" class="data-container data-out1">
            <div v-for="(item,index) in filterList(DataList1)" :key='index'>
              <div class="tagImgContainer" :style="{height:'24px'}" v-if="item">
                <div class="tagImg" :style="{'background-image':'url('+pageUrl+item.DigitalEntityParamClassIcon+')'}"></div>
                <div style="margin-left: 6px;">{{item.DigitalEntityParamClassName}}</div>
              </div>
              <div class='table-out '>
                <table style="min-width: 100%;">
                  <tr class="t-head">
                    <td class="table-content"></td>
                    <td class="table-content" v-for="(item1,index1) in item.tableTh" :key="index1" v-html="item1"></td>
                  </tr>
                  <tr v-for="(item1,index1) in item.tableTr" :key="index1" class="t-tr">
                    <td class="table-content table-content-td">{{item1}}</td>
                    <td class="table-content table-content-td" v-for="(item2,index2) in item.tableTh" :key="index2">{{getTagValueNew(item.DigitalEntityParamClassName,item1,item2)}}</td>
                  </tr>
                </table>
              </div>
            </div>
            <div v-show="DataList1.length==0" class="no-data1">
              {{$t('UI.Ctl_NoData_Title')}}
            </div>
          </div>

        </el-tab-pane>
        <!-- 统计参数 -->
        <el-tab-pane label="工艺" name="second" v-if="showTongJi">
          <div :style="{'max-height': $store.state.maxTableHeight-60+'px',}" class="data-container">
            <div class="table-out data-out1">
              <div class="table-head">
                <div class="table-col" style="width:27%">{{$t('UI.Ctl_Equipment_ParamName_Title')}}</div>
                <div class="table-col" style="width:25%">
                  <i class="s-iconfont s-icon-xiala left" @click="next()" v-if="CurrentIndex<TimeList.length-1"></i>
                  <span style="word-break: break-word;">{{getCurrentTime()}}</span>
                  <i class="s-iconfont s-icon-xiala right" @click="prev()" v-if="CurrentIndex>0"></i>
                </div>
                <div class="table-col" style="width:16%">{{$t('UI.Ctl_Equipment_Max')}}</div>
                <div class="table-col" style="width:16%">{{$t('UI.Ctl_Equipment_Min')}}</div>
                <div class="table-col" style="width:16%">{{$t('UI.Ctl_Equipment_Average')}}</div>
              </div>
              <div class="table-body" v-show="DataList2.length>0">
                <div class="table-row" v-for="item,index in DataList2" :key="index">
                  <div class="table-col" style="width:27%">{{item.ParamName}}</div>
                  <div class="table-col" style="width:25%">{{getLastest(item)}}</div>
                  <div class="table-col" style="width:16%">{{getMax(item)}}</div>
                  <div class="table-col" style="width:16%">{{getMin(item)}}</div>
                  <div class="table-col" style="width:16%">{{getAverage(item)}}</div>
                </div>
              </div>
              <div v-show="DataList2.length==0" class="no-data1">
                {{$t('UI.Ctl_NoData_Title')}}
              </div>
            </div>
          </div>
        </el-tab-pane>
        <!-- 报警 -->
        <el-tab-pane :label="$t('UI.Alarm')" name="third" v-if="showAlarm">
          <div style="display:flex;justify-content:left">
            <div style="width:400px;margin-right:10px">
              <el-date-picker v-model="AlarmDataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.Ctl_WorkOrder_To_Title')" :start-placeholder="$t('UI.Ctl_WorkOrder_StartDate_Title')" :end-placeholder="$t('UI.Ctl_WorkOrder_EndDate_Title')" :clearable="false">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="loadDataAlarm">
              {{$t("UI.Func_Search_Title")}}
            </div>
            <el-button style="margin-left:10px" @click="exportAlarm"> {{$t("UI.Func_Export_Title")}}</el-button>

          </div>

          <div :style="{'max-height': $store.state.maxTableHeight-100+'px',}" class="data-container">
            <div class="table-out data-out1">
              <div class="table-head">
                <div class="table-col" style="width:25%">开始时间</div>
                <div class="table-col" style="width:25%">结束时间</div>
                <div class="table-col" style="width:50%">{{$t("UI.Alarm_content")}}</div>
              </div>
              <div class="table-body" v-show="DataList3.length>0">
                <div class="table-row" v-for="item,index in DataList3" :key="index">
                  <div class="table-col" style="width:25%">{{$moment(item.StartTime).format("YYYY-MM-DD HH:mm")}}</div>
                  <div class="table-col" style="width:25%">{{$moment(item.EndTime).format("YYYY-MM-DD HH:mm")}}</div>
                  <div class="table-col" style="width:50%">{{item.AlarmMsg}}</div>
                </div>
              </div>
              <div v-show="DataList3.length==0" class="no-data1">
                {{$t('UI.Ctl_NoData_Title')}}
              </div>
            </div>
          </div>
        </el-tab-pane>
        <!-- 概览参数 -->
        <el-tab-pane :label="$t('UI.Overview')" name="four" v-if="showGaiLan">
          <div :style="{'max-height': $store.state.maxTableHeight-60+'px',}" class="data-container">
            <div class="table-out data-out1">
              <div class="table-head">
                <div class="table-col" style="width:50%">{{$t('UI.Ctl_Equipment_ParamName_Title')}}</div>

                <div class="table-col" style="width:50%">{{$t('UI.Ctl_IParamValue__Title')}}</div>
              </div>
              <div class="table-body" v-show="DataList4.length>0">
                <div class="table-row" v-for="item,index in DataList4" :key="index">
                  <div class="table-col" style="width:50%">{{item.ParamName}}</div>
                  <div class="table-col" style="width:50%">{{allTagValueGoodObj[item.ParamId]}}</div>

                </div>
              </div>
              <div v-show="DataList4.length==0" class="no-data1">
                {{$t('UI.Ctl_NoData_Title')}}
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
      <div v-if="!showSheding&&!showTongJi&&!showAlarm&&!showGaiLan&&!dialogLoading" class="no-data" :style="{height:$store.state.maxTableHeight-300+'px'}"> {{$t('UI.Ctl_NoData_Title')}}</div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false;">{{
            $t("UI.Func_Cancel_Title")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
let timerTag, analysisStatus, timerS, timerAlarm;
export default {
  name: '',
  data() {
    return {
      pageUrl: this.$store.state.baseFileURL + "icons/",
      ParamItemObj: {}, //这个设备配置了的点位
      activeNameType: 'first',
      dialogVisible: false,
      optionData0: [
        {
          label: this.$t("UI.Ctl_Equipment_Code_Title"),
          value: "EqMachineCode"
        },
        {
          label: this.$t("UI.Ctl_Equipment_Name_Title"),
          value: "EqMachineName"
        }
      ],
      WorkingModeValue: { //运行模式的枚举值
        4010: this.$t("WorkingMode.4010"),
        4020: this.$t("WorkingMode.4020"),
        4030: this.$t("WorkingMode.4030"),
        4040: this.$t("WorkingMode.4040"),
        4050: this.$t("WorkingMode.4050"),
        4060: this.$t("WorkingMode.4060"),
        4090: this.$t("WorkingMode.4090"),
      },
      AllNum: "",
      FreeNum: "",
      RunningNum: "",
      FailNum: "",
      OfflineNum: "",
      statusEquipmentList: [],
      searchData: {
        optionValue: "EqMachineCode",
        PageIndex: 1,
        PageSize: 10
      },
      TotalCount: 0,
      currentPage: 1,
      DataList: [],
      NoText: "",
      allTagValueGoodObj: {},
      loading: false,
      WorkCenterList: [],
      AreaList: [],
      EqMachineRunningStatus: "",
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      showSheding: false,
      showTongJi: false,
      showAlarm: false,
      showGaiLan: false,//烫印机显示概览
      DataList1: [],
      DataList2: [],
      DataList3: [],
      DataList4: [],
      objectTagFullName: {},
      dialogLoading: false,
      allTagValueGoodObj: {},
      TimeList: [],
      CurrentIndex: "",
      EquipmentId: "",
      EquipmentName: "",
      AlarmInfos: {},
      AlarmDataRangeList: [this.$moment().format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      DigitalEntityTypeList: [],
      DigitalEntityTypeId: "",
      DigitalEntityId: ""

    }
  },
  created() { },
  computed: {},
  async mounted() {
    this.loading = true
    await this.getDigitalEntityTypes()
    await this.getArea()
    if (this.DigitalEntityTypeList.length == 0 || this.WorkCenterList.length == 0) {
      this.loading = false
      return
    }
    // this.getData()
    this.getEquipmentAnalysisByToday()
  },
  beforeRouteLeave(to, from, next) {
    if (analysisStatus) {
      clearTimeout(analysisStatus)
    }
    if (timerAlarm) {
      clearTimeout(timerAlarm)
    }
    next()
  },
  methods: {

    getOee(itemOee) {
      let num = parseFloat((itemOee * 100).toFixed(2)) + "%"
      return num
    },
    getOutPut(num0) {
      let num = parseFloat(parseFloat(num0).toFixed(2))
      return num
    },
    //设备类型
    getDigitalEntityTypes() {
      return new Promise(resolve => {
        let filter = {
          filterConditions: [{ "FieldName": "DigitalEntityBizType", "FieldValues": [1], "Operator": "Equals" }]
        }
        this.$http.post("/api/DigitalEntity/GetDigitalEntityTypeList", JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.DigitalEntityTypeList = result;
            if (result.length > 0) {
              this.searchData.DigitalEntityTypeId = this.DigitalEntityTypeList[0].DigitalEntityTypeId
            }
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },
    getArea() {
      let sortFilter = {
        FilterConditions: [{
          FieldName: 'SiteId',
          FieldValues: [this.$store.state.defaultSiteId],
          Operator: 'equals'
        }],
        SortConditions: [{
          FieldName: 'AreaId',
          Operator: 'ASC'
        }]
      }
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetAreaList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.AreaList = JSON.parse(res.data).Collection;
            if (doc.AreaList.length > 0) {
              this.getWorkcenter().then(res => {
                resolve()
              })
            } else {
              resolve()
            }
          }
        });
      })
    },
    getWorkcenter() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetWorkCenterList";
        let AreaIDs = this.AreaList.map(a => {
          return a.AreaId
        })
        let sortFilter1 = {
          FilterConditions: [{
            FieldName: 'AreaId',
            FieldValues: AreaIDs,
            Operator: 'equals'
          }]
        }
        this.$http.post(url, JSON.stringify(sortFilter1)).then(res => {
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
    prev() {
      this.CurrentIndex = this.CurrentIndex - 1
    },
    next() {
      this.CurrentIndex = this.CurrentIndex + 1
    },
    getCurrentTime() {
      if (this.TimeList.length > 0) {
        return this.$moment(this.TimeList[this.CurrentIndex]).format('YY/MM/DD HH:mm:ss')
      } else {
        return "-"
      }
    },
    getLastest(item) {
      let time = this.$moment(this.TimeList[this.CurrentIndex]).format('YYYY-MM-DD HH:mm:ss')
      let ProcessParamTag = JSON.parse(JSON.stringify(item.ProcessParamTag))
      let obj = ProcessParamTag.find(a => {
        return this.$moment(a.LastUpdateTime).format('YYYY-MM-DD HH:mm:ss') == time
      })
      if (obj) {
        return obj.TagValue
      } else {
        return '-'
      }
    },
    getMax(item) {
      let json = item.ProcessParamTag.filter(a => {
        return (a.TagValue != null && a.TagValue != "") || (a.TagValue == 0)
      })
      let arr = json.map(a => {
        return parseFloat(a.TagValue)
      })
      return arr.length > 0 ? parseFloat((Math.max.apply(null, arr)).toFixed(2)) : "-"
    },
    getMin(item) {
      let json = item.ProcessParamTag.filter(a => {
        return (a.TagValue != null && a.TagValue != "") || (a.TagValue == 0)
      })
      let arr = json.map(a => {
        return parseFloat(a.TagValue)
      })
      return arr.length > 0 ? parseFloat((Math.min.apply(null, arr)).toFixed(2)) : "-"
    },
    getAverage(item) {
      let json = item.ProcessParamTag.filter(a => {
        return (a.TagValue != null && a.TagValue != "") || (a.TagValue == 0)
      })
      let arr = json.map(a => {
        return parseFloat(a.TagValue)
      })
      let total = arr.reduce((total, num) => total + num, 0);
      let average = arr.length == 0 ? 0 : parseFloat((total / arr.length).toFixed(2))
      return average
    },
    loadData(EquipmentId) {
      this.$http.post("/api/EqReport/GetProcessData?eqId=" + EquipmentId).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.DataList2 = result ? result : []
          // this.DataList2 = [{/////
          //   EquipmentParamName: '参数1',
          //   Values: [{
          //     time: "2023-12-05 20:12",
          //     value: 1
          //   }, {
          //     time: "2023-12-05 20:11",
          //     value: 2
          //   }, {
          //     time: "2023-12-05 20:10",
          //     value: 0
          //   }]
          // }, {
          //   EquipmentParamName: '参数2',
          //   Values: [{
          //     time: "2023-12-05 20:12",
          //     value: 4
          //   }, {
          //     time: "2023-12-05 20:11",
          //     value: null
          //   }, {
          //     time: "2023-12-05 20:10",
          //     value: 8
          //   }]
          // }, {
          //   EquipmentParamName: '参数3',
          //   Values: [{
          //     time: "2023-12-05 20:12",
          //     value: null
          //   }, {
          //     time: "2023-12-05 20:11",
          //     value: 2
          //   }, {
          //     time: "2023-12-05 20:10",
          //     value: 0
          //   }]
          // }]
          this.DataList2.forEach(item1 => {
            item1.ProcessParamTag.sort(function (a, b) {
              let dateA = new Date(this.$moment(a.LastUpdateTime).format(
                "YYYY-MM-DD HH:mm:ss"))
              let dateB = new Date(this.$moment(b.LastUpdateTime).format(
                "YYYY-MM-DD HH:mm:ss"))
              return dateB - dateA
            })
          })
          if (this.DataList2.length > 0) {
            this.TimeList = this.DataList2[0].ProcessParamTag.map(a => {
              return moment(a.LastUpdateTime).format("YYYY-MM-DD HH:mm:ss")
            })
            this.CurrentIndex = 0
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    loadDataAlarm() {
      this.$http.post("/api/EqReport/getEqAlarmInfo?EqId=" + this.EquipmentId + "&startDateTime=" + this.AlarmDataRangeList[0] + "&endDateTime=" + this.AlarmDataRangeList[1]).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.DataList3 = result
          // this.DataList3 = [{
          //   StartTime: "2025-10-10 10:00:00",
          // EndTime:"",//
          //   AlarmMsg: "报警1"
          // }, {
          //   StartTime: "2025-10-12 10:00:00",
          //   AlarmMsg: "报警2"
          // }]
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    exportAlarm() {

      var result = this.DataList3;
      var aoa = [
        [this.$t("UI.Ctl_EquipmentName"), "开始时间", "结束时间", this.$t("UI.Alarm_content")]
      ];
      for (var i = 0; i < result.length; i++) {
        result[i].StartTime = this.$moment(result[i].StartTime).format("YYYY-MM-DD HH:mm")
        result[i].EndTime = result[i].EndTime ? this.$moment(result[i].EndTime).format("YYYY-MM-DD HH:mm") : ""
        let arr = [result[i].EqName, result[i].StartTime, result[i].EndTime, result[i].AlarmMsg]
        aoa.push(arr)
      }
      var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
      let excelName = this.$t("UI.Equipment_Monitor") + this.$t("UI.Alarm") + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
      this.openDownloadDialog(this.sheet2blob(sheet), excelName);
    },
    filterList(list) {//只显示有的
      return list.filter(a => {
        return a.tableTr.length > 0
      })
    },

    getTagValueNew(item, item1, item2) {
      let name = item + "&&" + item1 + "&&" + item2
      if (this.objectTagFullName[name]) {
        let valuename = this.objectTagFullName[name]
        let value = this.allTagValueGoodObj[valuename] == 0 ? 0 : this.allTagValueGoodObj[valuename] ? this.allTagValueGoodObj[valuename] : '-'
        return value
      } else {
        return "-"
      }
      // return "aaa"
    },
    closeDialog() {
      this.clearTimer()
    },
    async showDialog(item) {
      this.EquipmentId = item.EqMachineId
      this.DigitalEntityId = item.DigitalEntityId
      this.DigitalEntityTypeId = item.DigitalEntityTypeId
      this.EquipmentName = item.EqMachineName
      await this.getTagInterval()
      this.dialogLoading = true
      this.dialogVisible = true
      this.activeNameType = ""
      Promise.all([this.getParamTemplateStructureByTypeId(), this.GetEqParamTmplByTypeId()]).then(([result1, result2]) => {
        this.dialogLoading = false
        let EquipmentParamNameObj = {}
        let EquipmentParamCodeObj = {}
        let EquipmentParamIdObj = {}
        let EquipmentParams = result2
        EquipmentParams.forEach(item => {
          if (this.ParamItemObj[item.ParamId]) { //这个设备配置了点位的才显示
            EquipmentParamIdObj[item.DigitalEntityParamClassId + "-" + item.DigitalEntityParamGroupId + "-" + item.DigitalEntityParamAttrId] = item.ParamId
            EquipmentParamCodeObj[item.DigitalEntityParamClassId + "-" + item.DigitalEntityParamGroupId + "-" + item.DigitalEntityParamAttrId] = item.ParamCode
            EquipmentParamNameObj[item.DigitalEntityParamClassId + "-" + item.DigitalEntityParamGroupId + "-" + item.DigitalEntityParamAttrId] = item.ParamName
          }
        })
        // 设定
        let objSD = result1.find(a => {
          return a.DigitalEntityParamTypeCode == "Setting"
        })
        if (objSD) {
          let objectTagFullName = {}
          let DigitalEntityParamClass = objSD.DigitalEntityParamClass
          this.showSheding = true
          DigitalEntityParamClass.forEach(item0 => {
            let tableTh = []
            let tableTr = []
            item0.DigitalEntityParamGroup.forEach(item1 => {
              let bool = false //配置了点位的才显示
              item0.DigitalEntityParamAttr.forEach(item2 => {
                if (EquipmentParamIdObj[item0.DigitalEntityParamClassId + "-" + item1.DigitalEntityParamGroupId + "-" + item2.DigitalEntityParamAttrId]) { //配置了点位的才显示
                  bool = true
                  if (tableTh.indexOf(item2.DigitalEntityParamAttrName) == -1) {
                    tableTh.push(item2.DigitalEntityParamAttrName)
                  }
                  objectTagFullName[item0.DigitalEntityParamClassName + "&&" + item1.DigitalEntityParamGroupName + "&&" + item2.DigitalEntityParamAttrName] = EquipmentParamIdObj[item0.DigitalEntityParamClassId + "-" + item1.DigitalEntityParamGroupId + "-" + item2.DigitalEntityParamAttrId]

                }
              })
              if (bool) {
                tableTr.push(item1.DigitalEntityParamGroupName)
              }
            })
            item0.tableTh = tableTh
            item0.tableTr = tableTr
          })
          this.objectTagFullName = objectTagFullName
          this.DataList1 = DigitalEntityParamClass
        } else {
          this.showSheding = true
        }
        //     //统计点位(生产)
        let objTJ = result1.find(a => {
          return a.DigitalEntityParamTypeCode == "Statistics"
        })
        if (objTJ) {
          let EquipmentParamTagTongJiArr = result2.filter(a => {
            return a.DigitalEntityParamTypeId == objTJ.DigitalEntityParamTypeId && a.ParamId
          })
          if (EquipmentParamTagTongJiArr.length > 0) {
            this.showTongJi = true
            this.loadData(this.EquipmentId)
          } else {
            this.showTongJi = false
          }
        } else {
          this.showTongJi = false
        }

        //报警点位
        let objBJ = result1.find(a => {
          return a.DigitalEntityParamTypeCode == "Alarming"
        })
        if (objBJ) {
          let EquipmentParamTagBaoJing = result2.filter(a => {
            return a.DigitalEntityParamTypeId == objBJ.DigitalEntityParamTypeId && a.ParamId
          })
          if (EquipmentParamTagBaoJing.length > 0) {
            this.AlarmDataRangeList = [this.$moment().format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
            this.showAlarm = true
            this.loadDataAlarm()
          } else {
            this.showAlarm = false
          }
        } else {
          this.showAlarm = false
        }

        //概览
        // 关键点位(概览)
        // let objGL = result1.find(a => {
        //   return a.DigitalEntityParamTypeCode == "Summary"
        // })
        // if (objGL) {
        //   let EquipmentParamTagGuanJianArr = result2.filter(a => {
        //     return a.DigitalEntityParamTypeId == objGL.DigitalEntityParamTypeId && a.ParamId
        //   })
        //   this.DataList4 = EquipmentParamTagGuanJianArr
        //   if (EquipmentParamTagGuanJianArr.length > 0) {
        //     this.showGaiLan = true
        //   } else {
        //     this.showGaiLan = false
        //   }
        // } else {
        //   this.showGaiLan = false
        // }

        if (this.showSheding) {
          this.activeNameType = "first"
        } else if (this.showTongJi) {
          this.activeNameType = "second"
        } else if (this.showAlarm) {
          this.activeNameType = "third"
        } else if (this.showGaiLan) {
          this.activeNameType = "four"
        }

      }).catch((e => {
      }))

    },
    //获取参数结构
    getParamTemplateStructureByTypeId() {
      return new Promise((resolve, reject) => {
        this.$http.post("/api/digitalEntity/getDigitalEntityParamTmplStructureByType?digitalEntityTypeId=" + this.DigitalEntityTypeId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            // 设定
            let objSD = result.find(a => {
              return a.DigitalEntityParamTypeCode == this.$store.state.SheDingParentId
            })
            if (objSD) {
              this.showSheding = true
            } else {
              this.showSheding = false
            }
            // 工艺
            let objGY = result.find(a => {
              return a.DigitalEntityParamTypeCode == this.$store.state.GongYiParentId
            })
            if (objGY) {
              this.showGongYi = true
            } else {
              this.showGongYi = false
            }
            //报警点位
            let objBJ = result.find(a => {
              return a.DigitalEntityParamTypeCode == this.$store.state.BaoJingParentId
            })
            if (objBJ) {
              this.showBaoJing = true
            } else {
              this.showBaoJing = false
            }
            //统计点位
            let objTJ = result.find(a => {
              return a.DigitalEntityParamTypeCode == this.$store.state.TongJiParentId
            })
            if (objTJ) {
              this.showTongJi = true
            } else {
              this.showTongJi = false
            }
            //能耗点位
            let objNH = result.find(a => {
              return a.DigitalEntityParamTypeCode == this.$store.state.NengHaoParentId
            })
            if (objNH) {
              this.showNengHao = true
            } else {
              this.showNengHao = false
            }
            this.showBottom = true
            resolve(result)
          } else {
            reject()
          }
        }).catch(e => {
          reject()
        })
      })
    },
    //获取参数
    GetEqParamTmplByTypeId() {
      return new Promise((resolve, reject) => {
        this.$http.post("/api/DigitalEntity/GeDigitalEntityParamTmplByType?digitalEntityTypeId=" + this.DigitalEntityTypeId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            resolve(result)
          } else {
            reject()
          }
        }).catch(e => {
          reject()
        })
      })
    },
    clearTimer() {
      if (timerS) {
        clearTimeout(timerS)
      }
    },
    getTagInterval() {
      if (timerS) {
        clearTimeout(timerS)
      }
      // timerS = setTimeout(() => {
      //   this.getTagInterval()
      // }, 10000)
      return new Promise(resolve => {
        this.$http.post("/api/DigitalEntity/getDigitalEntityParamItemByDigitalEntity?DigitalEntityId=" + this.DigitalEntityId).then(res => {
          if (res.status == 200) {
            let result = res.data ? JSON.parse(res.data) : []
            result.forEach(item => {
              this.allTagValueGoodObj[item.ParamId] = item.TagValue
              this.ParamItemObj[item.ParamId] = true
              // if (item.Status != "Bad") {
              //   this.allTagValueGoodObj[item.TagFullName] = item.TagValue
              // } else {
              //   this.allTagValueGoodObj[item.TagFullName] = "-"
              // }
            })
          } else {
            this.$message.error(this.resMessage(res));
          }
          resolve()
        })
      })

    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.refreshSearch();
    },
    showAlarm1(tagname, item) {
      let name = tagname
      if (this.allTagValueGoodObj[name]) {
        return true
      }
    },
    showAlarmContainer(item) {
      let alarmList = item.alarmList
      let bool = false

      alarmList.forEach(item1 => {
        let name = item1.name
        if (this.allTagValueGoodObj[name]) {
          bool = true
        }
      })
      return bool
    },

    getAlarmValue(alarm, item) {
      let name = alarm
      let value = item.alarmTextObj[name]
      return value
    },
    getAlarmBack(alarm, item) {
      let background;
      // let name =alarm
      // let value = this.allTagValueGoodObj[name]
      // if (value) {
      // 	let obj = item.alarmJson.find(a => {
      // 		return a.value == value
      // 	})
      // 	if (obj && obj.isWarn == 1) { //提示
      // 		background = "#fab71e"
      // 	} else if (obj && !obj.isWarn) { //报警
      background = "#c20d1e"
      // 	}
      // }
      return background;
    },
    getImg(item) {
      if (item.EqMachineImage && item.EqMachineImage[0]) {
        return this.$getPathByFile(item.EqMachineImage[0])
      } else if (item.DigitalEntityTypeIcon) {
        return this.$store.state.baseFileURL + "DefaultImage/" + item.DigitalEntityTypeIcon
      }
    },
    getAllTag() {
      this.$http.post("/api/DeviceTag/GetNewestTags", "").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          result.forEach(item => {
            if (item.Status == "Good") {
              this.allTagValueGoodObj[item.TagFullName] = item.TagValue
            }
          })
        } else {
          this.$message.error(this.resMessage(res));
        }
        if (timerTag) {
          clearTimeout(timerTag)
        }
        // timerTag = setTimeout(() => {
        //   this.getAllTag()
        // }, 10000)
      })
    },
    changeState(type) {
      this.searchData.PageIndex = 1;
      this.EqMachineRunningStatus = type
      this.loading = true

      this.getData()
    },
    getData() {
      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t("UI.Msg_Device_DeviceType"));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t("UI.Ctl_Select_Title") + this.$t("UI.Ctl_WorkCenter_Title"));
        return
      }
      this.AlarmInfos = {}
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = []
      filters.push({ FieldName: 'DigitalEntityTypeId', FieldValues: [this.searchData.DigitalEntityTypeId], Operator: 'Equals' })
      if (this.searchData.EqMachineCode && this.searchData.EqMachineCode != '') {
        filters.push({ FieldName: 'EqMachineCode', FieldValues: [this.searchData.EqMachineCode], Operator: 'Contains' })
      }
      if (this.searchData.EqMachineName && this.searchData.EqMachineName != '') {
        filters.push({ FieldName: 'EqMachineName', FieldValues: [this.searchData.EqMachineName], Operator: 'Contains' })
      }
      if (this.searchData.WorkCenterId && this.searchData.WorkCenterId != '') {
        filters.push({ FieldName: 'WorkCenterId', FieldValues: [this.searchData.WorkCenterId], Operator: 'Equals' })
      }
      if (this.EqMachineRunningStatus) {
        filters.push({ FieldName: 'EqMachineRunningStatus', FieldValues: [this.EqMachineRunningStatus], Operator: 'Equals' })
      }
      sortFilter.filterConditions = filters
      return new Promise(resolve => {
        this.$http.post("Api/workUnit/GetMachineListWithMonitor", JSON.stringify(sortFilter)).then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.TotalCount = result.TotalCount
            let result0 = result.Collection
            result0.forEach((item, index) => {
              if (item.EqMachineImage.length > 0) {
                item.OriginalImage = item.EqMachineImage[0].ServerPath
              }
            })
            this.DataList = result0
            if (this.DataList.length == 0) {
              this.NoText = this.$t('UI.Ctl_NoData_Title')
            } else {
              this.getAlarms()
            }
          } else {
            this.$message.error(this.resMessage(res));
          }
          resolve()
        })
      })

    },
    getAlarms() {
      return/////////
      // if (timerAlarm) {
      //   clearTimeout(timerAlarm)
      // }
      // timerAlarm = setTimeout(() => {
      //   this.getAlarms()
      // }, 5000)
      this.DataList.forEach(item => {
        this.$http.post("/api/Equipment/GetEquipmentAlarmInfo?equipmentId=" + item.EquipmentId + "&language=" + this.lang).then(res => {
          if (res.status == 200) {
            // let data1 = ['故障1', '故障2', '故障3']///
            // res.data = JSON.stringify(data1)///
            let result = JSON.parse(res.data)
            if (result.length > 0) {
              item.AlarmText = result[0]
            } else {
              item.AlarmText = ""
            }
            // this.AlarmInfos[item.EquipmentId] = result
            // this.AlarmInfos['1'] = result
            // this.AlarmInfos['2'] = result
          } else {
            // this.$message.error(this.resMessage(res));
          }
        })
      })
    },

    //分析全部设备当天的运行状态等情况
    getEquipmentAnalysisByToday() {
      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t("UI.Msg_Device_DeviceType"));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t("UI.Ctl_Select_Title") + this.$t("UI.Ctl_WorkCenter_Title"));
        return
      }
      if (analysisStatus) {
        clearTimeout(analysisStatus)
      }
      // analysisStatus = setTimeout(() => {
      //   this.getEquipmentAnalysisByToday()
      // }, 10000)
      this.getData().then(res => {
        return /////////
        var sortFilter = {

        };
        var filters = []
        if (this.searchData.DigitalEntityTypeId && this.searchData.DigitalEntityTypeId != '') {
          filters.push({ FieldName: 'DigitalEntityTypeId', FieldValues: [this.searchData.DigitalEntityTypeId], Operator: 'Equals' })
        }
        if (this.searchData.EquipmentCode && this.searchData.EquipmentCode != '') {
          filters.push({ FieldName: 'EquipmentCode', FieldValues: [this.searchData.EquipmentCode], Operator: 'Contains' })
        }
        if (this.searchData.EquipmentName && this.searchData.EquipmentName != '') {
          filters.push({ FieldName: 'EquipmentName', FieldValues: [this.searchData.EquipmentName], Operator: 'Contains' })
        }
        if (this.searchData.WorkCenterId && this.searchData.WorkCenterId != '') {
          filters.push({ FieldName: 'WorkCenterId', FieldValues: [this.searchData.WorkCenterId], Operator: 'Equals' })
        }

        sortFilter.filterConditions = filters
        this.$http.post("/api/Equipment/getEquipmentLatestStatusByCondition", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.statusEquipmentList = result
            let Free = result.filter(a => {
              return a.EqMachineRunningStatus == '3010'
            })
            let Running = result.filter(a => {
              return a.EqMachineRunningStatus == '3020'
            })
            let Fail = result.filter(a => {
              return a.EqMachineRunningStatus == '3030'
            })
            let Offline = result.filter(a => {
              return a.EqMachineRunningStatus == '3040'
            })
            this.FreeNum = Free.length
            this.RunningNum = Running.length
            this.FailNum = Fail.length
            this.OfflineNum = Offline.length
            this.AllNum = Free.length + Running.length + Fail.length + Offline.length
          }

        })
      })

    },
    //搜索
    refreshSearch() {
      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t("UI.Msg_Device_DeviceType"));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t("UI.Ctl_Select_Title") + this.$t("UI.Ctl_WorkCenter_Title"));
        return
      }
      this.loading = true
      this.searchData.PageIndex = 1;
      this.getEquipmentAnalysisByToday();
    },
    handleSizeChange(val) {

      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t("UI.Msg_Device_DeviceType"));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t("UI.Ctl_Select_Title") + this.$t("UI.Ctl_WorkCenter_Title"));
        return
      }
      this.loading = true
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {

      if (!this.searchData.DigitalEntityTypeId) {
        this.$message.warning(this.$t("UI.Msg_Device_DeviceType"));
        return
      }
      if (!this.searchData.WorkCenterId) {
        this.$message.warning(this.$t("UI.Ctl_Select_Title") + this.$t("UI.Ctl_WorkCenter_Title"));
        return
      }
      this.loading = true
      this.searchData.PageIndex = val;
      this.getData();
    },
    getEqMachineRunningStatus(item) {
      // let obj = item
      return item.EqMachineRunningStatus
      // if (obj) {
      //   item.status = obj.EqMachineRunningStatus
      //   if (obj.EqMachineRunningStatus == 3010) {
      //     item.EqMachineRunningStatus = "待机"
      //   }
      //   if (obj.EqMachineRunningStatus == 3020) {
      //     item.EqMachineRunningStatus = "生产"
      //   }
      //   if (obj.EqMachineRunningStatus == 3030) {
      //     item.EqMachineRunningStatus = "故障"
      //   }
      //   if (obj.EqMachineRunningStatus == 3040) {
      //     item.EqMachineRunningStatus = "离线"
      //   }
      //   return obj.EqMachineRunningStatus
      // }
    },
  },
}
</script>

<style scoped>
.state-item-container {
  position: absolute;
  display: flex;
  left: 0;
  top: 0;
}
.state-item {
  box-sizing: border-box;
  margin-right: 10px;
  font-size: 14px;
  line-height: 29px;
  color: #fff;
  width: 119px;
  height: 29px;
  text-align: center;
  overflow: hidden;
  cursor: pointer;
}

.board-content {
  position: relative;
  width: 100%;
  height: calc(100% - 10px);
  margin-top: 4px;
  padding: 5px;
  box-sizing: border-box;
}

.content-item {
  position: relative;
  cursor: pointer;
  float: left;
  width: calc((100% - 40px) / 5);
  height: 290px;
  background-color: #fff;
  margin-right: 10px;
  margin-bottom: 10px;
  padding: 29px 14px 14px 14px;
  box-sizing: border-box;
  box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.2);
}

.content-item:nth-of-type(5n) {
  margin-right: 0;
}

.content-item-state-line {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 29px;
  line-height: 29px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #fff;
  font-size: 14px;
}

.content-item-state-line[state|="3020"] {
  background-image: linear-gradient(to right, #00b450, #d8fcb9);
}

.content-item-state-line[state|="3030"] {
  background-image: linear-gradient(to right, #eb1e1e, #ea4545);
}

.content-item-state-line[state|="3010"] {
  background-image: linear-gradient(to right, #4b7bda, #89b4f0);
}

.content-item-state-line[state|="3040"] {
  background-image: linear-gradient(to right, #414657, #d8d8d8);
}
.state-item[current|="1"] {
  box-shadow: 2px 2px 2px rgba(0, 0, 0, 0.3);
}
.textWhite[state|="3020"] {
  color: #00b450;
}

.textWhite[state|="3030"] {
  color: #eb1e1e;
}

.textWhite[state|="3010"] {
  color: #4b7bda;
}

.textWhite[state|="3040"] {
  color: #414657;
}

.content-item-state-dot {
  position: absolute;
  top: 42px;
  right: 28px;
  width: 14px;
  height: 14px;
  border-radius: 14px;
}

.content-item-state-dot[state|="3020"] {
  background: #00b450;
}

.content-item-state-dot[state|="3030"] {
  background: #eb1e1e;
}

.content-item-state-dot[state|="3010"] {
  background: #4b7bda;
}

.content-item-state-dot[state|="3040"] {
  background: #414657;
}

.textGray,
.textWhite {
  font-size: 13px;
  line-height: 17px;
  color: #000;
  text-align: left;
}

.imgs {
  margin: auto;
  height: 70px;
  /* background-image: url(../../common/images/img2.png);
		 background-size: contain;
		 background-repeat: no-repeat;
		 background-position: center; */
}

.text-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
}
.alarm-info {
  width: 100%;
  height: 40px;
  line-height: 40px;
  font-size: 12px;
  color: #000;
  text-align: center;
  overflow: hidden;
  margin-bottom: 14px;
}

.alarm-info-container {
  position: absolute;
  width: 100%;
  bottom: 0;
  left: 0;
  padding: 20px;
  box-sizing: border-box;
  background-color: #212437;
  height: 200px;
}
>>> .dialog-medium-monitor .el-dialog__body {
  padding-top: 0 !important;
}
>>> .dialog-medium-monitor .el-tabs {
  margin-top: 0 !important;
}

.no-data {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
}
</style>
<style lang="less" scoped>
.data-container {
  // background: #f9f9f9;
  padding: 0 10px 10px 10px;
  box-sizing: border-box;
  border-radius: 8px;
}
.data-container::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 5px;
}
.data-out1 {
  background-color: #fff;
  border-radius: 8px;
  margin-top: 10px;
  width: 100%;
  position: relative;
  overflow: auto;
  clear: both;

  .table-out-container {
    position: relative;
    padding-bottom: 10px;
  }

  .table-out {
    position: relative;
    width: 100%;
    overflow: auto;
    margin-top: 10px;
    padding: 0 10px;
    box-sizing: border-box;
  }

  .table-out-icon {
    width: calc(100% - 30px);
    float: right;
  }

  .tagImgContainer {
    position: relative;
    padding-left: 10px;
    display: flex;
    top: 10px;
    left: 0;
    align-items: center;
    font-weight: bold;
    font-size: 18px;
  }

  .tagImg {
    width: 30px;
    background-position: center;
    background-size: contain;
    background-repeat: no-repeat;
    width: 30px;
    height: 21px;
  }

  .table--border {
    box-sizing: border-box;
  }

  .table-out th {
    padding: 8px 5px;
    color: #666;
    justify-content: center;
    /* background: #ececec; */
  }

  .table-out td {
    padding: 8px 4px;
    color: #333;
    font-size: 13px;
    justify-content: center;
    text-align: center !important;
  }

  .table-content {
    min-width: 26px;
    text-align: center;
    white-space: pre-line;
    padding: 8px 5px;
    font-size: 14px;
  }

  .table-content-td {
    font-size: 12px;
  }

  .t-head {
    position: relative;
    color: #666;
    font-size: 14px;
    font-weight: bold;
  }

  .t-tr {
    position: relative;
  }

  .t-tr:after,
  .t-head:after {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    content: "";
    background-color: #f3f3f3;
    bottom: 0;
  }

  .table-out .t-tr:nth-last-of-type(1):after {
    display: none;
  }
  //统计

  .container-out {
    position: absolute;
    top: 50px;
    bottom: 10px;
    width: calc(100% - 20px);
  }

  .table-out {
    background-color: #fff;
    border-radius: 8px;
    margin-top: 10px;
    width: 100%;
    position: relative;
    overflow: auto;
    clear: both;
    padding: 10px;
    box-sizing: border-box;
    height: calc(100% - 10px);
  }

  .no-data1 {
    width: 100%;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666;
  }

  .table-head {
    position: relative;
    color: #666;
    font-size: 14px;
    font-weight: bold;
    display: flex;
    align-items: center;
  }

  .table-body {
    height: calc(100% - 50px);
    overflow: scroll;
  }

  .table-body::-webkit-scrollbar {
    display: none;
  }

  .table-row {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    font-size: 12px;
    align-items: center;
  }

  .table-row:after,
  .table-head:after {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    content: "";
    background-color: #f3f3f3;
    bottom: 0;
  }

  .table-col {
    position: relative;
    padding: 8px 4px;
    color: #333;
    font-size: 13px;
    text-align: center;
    box-sizing: border-box;
    word-break: break-all;
  }

  .s-icon-xiala.left {
    position: absolute;
    height: 100%;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    transform: rotate(90deg);
    cursor: pointer;
  }

  .s-icon-xiala.right {
    position: absolute;
    height: 100%;
    top: 0;
    right: 0;
    display: flex;
    align-items: center;
    transform: rotate(-90deg);
    cursor: pointer;
  }
}
.alarm-container {
  position: absolute;
  top: 16px;
  left: 0;
  width: 100%;
  z-index: 1;
  max-height: calc(28px * 3);
  overflow: hidden;
}
.alarm-item {
  position: relative;
  width: 100%;
  height: 28px;
  line-height: 28px;
  background-color: #eb1e1e;
  padding: 0 4px;
  box-sizing: border-box;
  color: #fff;
  font-size: 13px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  text-align: center;
  border-top: 1px solid rgba(255, 255, 255, 1);
}
</style>
