<template>
  <div>
    <div class="container" style="overflow-x:auto">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="toPrint">{{ $t('UI.打印') }}</el-button>
          <!-- 查询条件 -->
          <el-row class="t-search-container">
            <div v-show="showType == 'list'" style='margin-right:10px;width:300px'>
              <newOption v-model="searchData.MoldId" :placeholder="$t('UI.模具')" :optionData="MoldList" value="MoldId" label="MoldName" @changeSelect="refreshSearch"></newOption>
            </div>
            <div v-show="showType == 'chart'" style='margin-right:10px'>
              <el-date-picker v-model="searchDataChart.DataRangeChart" value-format="YYYY-MM-DD" type="daterange" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.计划开始时间')" :end-placeholder="$t('UI.计划结束时间')" @change="changeDateChart" :clearable="false">
              </el-date-picker>
            </div>
            <div v-show="showType == 'list'" style='margin-right:10px'>
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate" :clearable="false">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div :class="fullChartVisible?'fullChart':'no-fullchart'">
        <el-tabs type="border-card" class='tab1' style="margin-top:10px;height:100%" @tab-click="handleClick" v-model="showType">
          <el-tab-pane :label="$t('UI.资源视图')" name="chart">
            <!-- 甘特图 -->
            <div :style="{width:'100%',height:fullChartVisible?allHeight-44+'px':'100%'}">
              <!-- <div style="position:absolute;right:20px;top:10px;z-index:1">
                <el-tooltip effect="light" :content="fullChartVisible?'取消全屏':'全屏'" placement="top">
                  <i class="s-icon-quanping s-iconfont" style="font-size:20px;cursor:pointer;margin-left:5px" @click="showFullChart" v-if="showType=='chart'"></i>
                </el-tooltip>
              </div> -->
              <el-tabs class='tab2'>
                <el-tab-pane abel="">
                </el-tab-pane>
              </el-tabs>
              <div :style="{width:'100%',height:!fullChartVisible?$store.state.maxTableHeight-65 +'px':'calc(100% - 60px)'}" v-loading="loadingChart" id="gant-container">
                <fd-gantt v-if="visibleGant" :dayWidth="dayWidth" ref="fd-gantt-demo" :end-date="searchDataChart.DataRangeChart[1]" :start-date="searchDataChart.DataRangeChart[0]" :date-type="gantDateType" :data="chartData" :columns="columns" :lineHeight="lineHeight" @updateData="updateData" @lineMouseMove="lineMouseMove" @lineMouseLeave="lineMouseLeave" @lineMouseDown="lineMouseDown" @lineMouseUp="lineMouseUp" @lineMouseEnter="lineMouseEnter">
                  <!-- 表头列slot。可以不写 -->
                  <template #th="{ scope }">
                    <!-- <span v-if="scope.index==0">
                      <el-checkbox-group v-model="CheckPUSourceType" @change='InitGantt'>
                        <el-checkbox label="1">设备</el-checkbox>
                        <el-checkbox label="2">产线</el-checkbox>
                      </el-checkbox-group>
                    </span>
                    <span v-else> -->
                    {{ scope.item.label }}
                    <!-- </span> -->
                  </template>
                  <!-- 表格列。可以不写 -->
                  <template #td="{ scopeTr,scopeTd }">
                    <!-- trChildren://一个工单在多个设备上运行 -->
                    <!-- <div v-if="scopeTr.item_tr.trChildren&&scopeTr.item_tr.trChildren.length>0&&scopeTd.index_td==0">
                      <div v-for="(item,index) in scopeTr.item_tr.trChildren" :key="index" style="height:30px;line-height:30px;;padding-left:10px" :class="item.PUSourceStatus==200?'PUSourceStatus-200':item.PUSourceStatus==100?'PUSourceStatus-100':item.PUSourceStatus==210?'PUSourceStatus-210':item.PUSourceStatus==300?'PUSourceStatus-300':item.PUSourceStatus==310?'PUSourceStatus-310':item.PUSourceStatus==400?'PUSourceStatus-400':item.PUSourceStatus">
                        <span style="color:#333">{{item.PUSourceCode}}</span> {{ '【'+item.PUSourceStatusName+'】' }}
                      </div>
                    </div>
                    <div v-else> -->
                    <!-- 200 运行 -->
                    <!-- 100 空闲 -->
                    <!-- 210 调机 工单号， 工单号详情  -->
                    <!-- 300故障  报警、维修 -->
                    <!--310 保养,保养详情 -->
                    <!--400停机 -->
                    <!-- <div style="padding-left:10px" :class="scopeTr.item_tr.PUSourceStatus==200?'PUSourceStatus-200':scopeTr.item_tr.PUSourceStatus==100?'PUSourceStatus-100':scopeTr.item_tr.PUSourceStatus==210?'PUSourceStatus-210':scopeTr.item_tr.PUSourceStatus==300?'PUSourceStatus-300':scopeTr.item_tr.PUSourceStatus==310?'PUSourceStatus-310':scopeTr.item_tr.PUSourceStatus==400?'PUSourceStatus-400':''"><span style="color:#333">{{ scopeTr.item_tr['PUSourceCode']}}</span>{{ '【'+scopeTr.item_tr.PUSourceStatusName+'】'}}</div>
                    </div> -->
                    <div v-if="scopeTd.index_td!=0">{{ scopeTr.item_tr[scopeTd.item_td.prop] }}</div>
                    <div v-else style="height:100%">
                      <!-- <span v-show="scopeTr.item_tr.ProductionPlanId||scopeTr.item_tr.SubProductionPlanId" style="width:20px;display: inline-block;"></span>
                      <span v-show="!scopeTr.item_tr.ParentPlanId&&scopeTr.item_tr.PlanId" class="zhuText">主</span> -->
                      <div style="display:flex;align-items: center;justify-content: center;height:100%" class="Equipment-td">
                        <div> {{ scopeTr.item_tr[scopeTd.item_td.prop] }}</div>
                      </div>
                      <!-- <span v-show="scopeTr.item_tr.IsERP" style="fontSize:10px;color:#e6a23c;background:rgba(230, 162, 60,0.1);;padding:2px;border-radius:2px">ERP</span> -->
                    </div>
                  </template>
                  <!-- 表格甘特图的条 -->
                  <!-- linePosition用于计划，主计划包裹子计划 。工单的页面不需要linePosition-->
                  <!-- <template #linePosition="{ scopeTr,scopeLine }">
                    <div style="position: relative;width:100%;height:100%;display: flex;align-items: center;">
                      <div :class="scopeLine.item_line.OrderStatus==100?'PlanChildOut PlanStatusOpacity-100':scopeLine.item_line.OrderStatus==200?'PlanChildOut PlanStatusOpacity-200':scopeLine.item_line.OrderStatus==300?'PlanChildOut PlanStatusOpacity-300':scopeLine.item_line.OrderStatus==210?'PlanChildOut PlanStatusOpacity-210':scopeLine.item_line.OrderStatus==220?'PlanChildOut PlanStatusOpacity-220':scopeLine.item_line.OrderStatus==230?'PlanChildOut PlanStatusOpacity-230':'PlanChildOut PlanStatusOpacity-'" :style="getPlanChildOutWidthLeft(scopeTr,scopeLine)"></div>
                    </div>
                  </template> -->
                  <template #line="{ scopeTr,scopeLine }">
                    <div style="position: relative;width:100%;height:100%;display: flex;align-items: center;">
                      <div style="position: relative;width: 100%;height: calc(100% - 14px);display: flex;align-items: center;" :class="scopeLine.item_line.OrderStatus==100?'PlanStatusOpacity-100':scopeLine.item_line.OrderStatus==200?'PlanStatusOpacity-200':scopeLine.item_line.OrderStatus==300?'PlanStatusOpacity-300':scopeLine.item_line.OrderStatus==210?'PlanStatusOpacity-210':scopeLine.item_line.OrderStatus==220?'PlanStatusOpacity-220':scopeLine.item_line.OrderStatus==230?'PlanStatusOpacity-230':'PlanStatusOpacity-'">
                        <div :style="{position: 'relative',width:' 100%',height:lineHeight+'px'}" :class="scopeLine.item_line.OrderStatus==100?'PlanStatus-100':scopeLine.item_line.OrderStatus==200?'PlanStatus-200':scopeLine.item_line.OrderStatus==210?'PlanStatus-210':scopeLine.item_line.OrderStatus==220?'PlanStatus-220':scopeLine.item_line.OrderStatus==230?'PlanStatus-230':scopeLine.item_line.OrderStatus==300?'PlanStatus-300':'PlanStatus-'" :isReapeat="scopeLine.item_line.isReapeat">
                          <!-- 已经完成的进度条 -->
                          <!-- <div :style="{width:getPercentWidth(scopeLine.item_line),height:'100%'}" :class="scopeLine.item_line.PlanStatus==100?'PlanStatusFinished-100':scopeLine.item_line.PlanStatus==200?'PlanStatusFinished-200':scopeLine.item_line.PlanStatus==210?'PlanStatusFinished-210':scopeLine.item_line.PlanStatus==220?'PlanStatusFinished-220':scopeLine.item_line.PlanStatus==230?'PlanStatusFinished-230':scopeLine.item_line.PlanStatus==300?'PlanStatusFinished-300':''"></div> -->
                          <!-- 鼠标悬浮的时候内容,执行的状态显示百分比 -->
                          <div v-if="scopeLine.item_line.show_drag">
                            <div :style="{position:'absolute',right:0,fontSize:'12px',color:'#fff',top:'0px',width:'calc(100% - 8px)',right:'4px', lineHeight:lineHeight+'px'}">
                              <!-- <div style="float:left;width:calc(100% - 60px);overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ scopeLine.item_line.ProductName }}</div>
                              <div style="float:right;width:50px;overflow: hidden; text-overflow: ellipsis; white-space: nowrap;text-align:right">{{ scopeLine.item_line.CompletionPercent }}%</div> -->
                              <el-popover>
                                <template #reference>
                                  <div style="float:left;width:calc(100%);overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ scopeLine.item_line.EquipmentName }} / {{scopeLine.item_line.ProductName}}</div>
                                </template>
                                <div>
                                  <div class="popover-item">
                                    <div class="popover-item1">{{ $t('UI.模具') }}</div>
                                    <div class="popover-item2">{{scopeLine.item_line.MoldName}}</div>
                                  </div>
                                  <div class="popover-item">
                                    <div class="popover-item1">{{ $t('UI.产品编码') }}</div>
                                    <div class="popover-item2">{{scopeLine.item_line.ProductCode}}</div>
                                  </div>
                                  <div class="popover-item">
                                    <div class="popover-item1">{{ $t('UI.产品名称') }}</div>
                                    <div class="popover-item2">{{scopeLine.item_line.ProductName}}</div>
                                  </div>

                                </div>
                              </el-popover>
                            </div>
                          </div>
                          <!-- 鼠标不悬浮的时候内容,显示产品和计划数量 -->
                          <div v-else-if="(scopeLine.item_line.PlanStatus==200&&!scopeLine.item_line.show_drag)||(scopeLine.item_line.PlanStatus!=200)" :style="{position:'absolute',width:'calc(100% - 8px)',right:'4px',fontSize:'12px',color:'#fff',top:'0px', lineHeight:lineHeight+'px'}">
                            <!-- <div style="float:left;width:calc(100% - 64px);overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ scopeLine.item_line.ProductName }}</div>
                            <div style="float:right;width:60px;overflow: hidden; text-overflow: ellipsis; white-space: nowrap;text-align:right">
                              <span>{{ scopeLine.item_line.Quantity }}</span>
                              <span v-if=" scopeLine.item_line.SameMoldOrderIDs">
                                <i class='s-iconfont s-icon-diejia1' style="font-size:10px;margin-left:2px"></i>
                              </span>
                            </div> -->
                            <div style="float:left;width:calc(100%);overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ scopeLine.item_line.EquipmentName }} / {{ scopeLine.item_line.ProductName}}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </template>
                </fd-gantt>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.列表视图')" name="list">
            <template #label>
              <span>
                <span v-if="!fullChartVisible">{{ $t('UI.列表视图') }}</span>
              </span>
            </template>
            <MoldUseList ref="list0" :searchData0="searchData" :inputSearch0="inputSearch" :WorkShiftList="WorkShiftList"></MoldUseList>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <div id="printContainer" style="display:none;">
      <div class="printOut" style="padding:50px">
        <div class="printHead" style="text-align:center;font-size:20px">{{ $t('UI.换模具清单') }}</div>
        <div style="text-align:right">{{printDate}}</div>
        <table style="width:100%;margin-top:20px" border="" cellspacing=0>
          <tr style="line-height:30px">
            <td style="text-align:center;width:50px">{{ $t('UI.序号') }}</td>
            <td style="text-align:center">{{ $t('UI.机台号') }}</td>
            <td style="text-align:center">{{ $t('UI.产品名称') }}</td>
            <td style="text-align:center">{{ $t('UI.模具号') }}</td>
            <td style="text-align:center">{{ $t('UI.模具位置') }}</td>
            <td style="text-align:center;width:150px">{{ $t('UI.备注') }}</td>
            <td style="text-align:center">{{ $t('UI.状态') }}</td>
          </tr>
          <tr v-for="(item,index) in PrintList" :key="index" style="line-height:30px">
            <td style="text-align:center">{{index+1}}</td>
            <td style="text-align:center">{{item.EquipmentCode}}</td>
            <td style="text-align:center">{{item.ProductName}}</td>
            <td style="text-align:center">{{item.MoldCode}}</td>
            <td style="text-align:center"></td>
            <td style="text-align:center"></td>
            <td style="text-align:center"></td>
          </tr>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import fdGantt from "@/components/common/fd-gantt.vue";
import MoldUseList from "./MoldUseList.vue"
import bus from '@/assets/js/bus'
import moment from 'moment'
let dataStart = moment().add(-2, "days").format("YYYY-MM-DD");
let dataEnd = moment().add(2, "days").format("YYYY-MM-DD");
export default {
  name: 'WorkOrder',
  data() {
    return {
      visibleGant: true,
      dayWidth: 42.6,
      firstLoad: true,
      printDate: "",
      formGantDetailOld: {},
      fullChartVisible: false,
      formGantDetailTime: false,
      formGantDetailMold: false,
      formGantDetailLoading: false,
      gantDetaiVisible: false,
      gantDetailName: "",
      formGantDetail: {},
      chooseWorkOrderEquipmentId: 0,
      activeName1: "first",
      editVisible1: false,
      loadingEditVisible1: false,
      StaffList: [],
      ChangeStaffVisible: false,
      loading_ChangeStaff: false,
      formChangeStaff: {},
      ruleFormChangeStaff: {
        StaffId: [
          { required: true, message: this.$t('UI.请选择人员'), trigger: "change" }
        ]
      },
      WorkShiftList: [],
      StaffWorkScheduleList: [],
      edit_loading2: false,
      activeNameCard: "0",
      suffix: 'Manufacturing:WorkOrder:',
      loadingEdit: false,
      OrderProcessingRecord: [],
      moLoading: false,
      ManufacturingOrderList: [],
      dialogMOVisible: false,
      activeNameDtl: "detail",
      ProcessSegmentList: [],
      ManufacturingOrderSelection: "",
      loadingInventory: true,
      list: [], //搜索出来的产品列表
      InventoryLabel: [
        "InventoryCode",
        " [ ",
        "InventoryName",
        " ] ",
        " [ ",
        "InventoryExternalCode",
        " ] "
      ],
      InventoryLabelList: ["InventoryCode", " [ ", "InventoryName", " ] "],
      InventoryInputList: ["InventoryCode"],
      InventoryList: [],
      showType: "chart", //chart 图表 
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.工单号'),
          value: "OrderNO"
        }
      ],
      ProductList: [],
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.生产工单'),
      importVisible: false, //数据导入
      activeNameList: "0",
      searchData: {
        optionValue: "OrderNO",
        PageIndex: 1,
        PageSize: 50,
        DataRangeList: [dataStart, dataEnd],
      },
      searchDataChart: {
        PageIndex: 1,
        PageSize: 20,
        DataRangeChart: [dataStart, dataEnd],
      },
      DetailItems: [],
      tableData: [],
      ruleForm: {
        OrderNO: [
          { required: true, message: this.$t('UI.请填写工单号'), trigger: "change" }
        ],
        ManufacturingOrderNO: [
          { required: true, message: this.$t('UI.请选择生产订单'), trigger: "change" }
        ],
        ProcessSegmentId: [
          { required: true, message: this.$t('UI.请选择工序'), trigger: "change" }
        ],
        // ProductionUnitId: [
        //   { required: true, message: this.$t('UI.请选择生产单元'), trigger: "change" }
        // ],
        OrderDate: [
          { required: true, message: this.$t('UI.请填写工单日期'), trigger: "change" }
        ],
        StartDateTime: [
          { required: true, message: this.$t('UI.请选择预投产时间'), trigger: "change" }
        ],
        EndDateTime: [
          { required: true, message: this.$t('UI.请选择预完成时间'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      OrderNO: "",
      ProductId: "",
      inputSearch: "",
      EquipmentList: [],
      AllEquipmentList: [],
      MoldList: [],
      AllMoldList: [],
      ProductionLineList: [],
      ProductionUnitList: [],
      WorkCenterList: [],
      chartData: [],
      InitChartData: null,//用来保存初始的甘特图数据
      resultChartData: [],
      CheckList: ["210", "100"],
      activeNameWorkCenter: "0",
      gantDateType: 0,
      zoomGantList: [this.$t('UI.时'), this.$t('UI.天')],
      // zoomGantList: [this.$t('UI.时'), this.$t('UI.周'), this.$t('UI.天')],
      choosedZoomGantType: this.$t('UI.时'),
      loadingChart: true,
      newData: [],
      lineHeight: 28,//甘特图条的高度
      columns: [// 可通过此参数配置列。
        { label: this.$t('UI.模具编码'), prop: "MoldCode", width: 150 },
        { label: this.$t('UI.模具名称'), prop: "MoldName", width: 150 },
        // { label: this.$t('UI.销售单号'), prop: "MOSalesOrderNO", width: 150 },
        // { label: this.$t('UI.产品编码'), prop: "ProductCode", width: 150 },
        // { label: this.$t('UI.产品名称'), prop: "ProductName", width: 150 },
      ],
      CheckPUSourceType: ['1', '2'],//1 设备 ，2 产线
      switchChangePlan: false,
      showRightClickTop: 0,
      showRightClickLeft: 0,
      showRightClick: false,
      rightClickItem: {},
      mouseOverItem: {},
      isMouseDown: false,//鼠标点击在上面
      showMouseOverTop: 0,
      showouseOverLeft: 0,
      showMouseOver: false,
      loadingMouseOver: false,
      ListLoaded: false,
      bindEquipmentVisible: false,
      ChangeMoldVisible: false,
      EquipAndMoldVisible: false,
      formDataEquipment: {},
      formDataChangeMold: {},
      formDataEquipAndMold: {},
      PrintList: [],
      PrintChartList: [],
      ruleFormEquipmentChange: {
        ProductionUnitId: [
          { required: true, message: this.$t('UI.请选择生产单元'), trigger: "change" }
        ],
      },
      ruleFormChangeMold: {
        MoldId: [
          { required: true, message: this.$t('UI.请选择模具'), trigger: "change" }
        ],
      },
      ruleFormEquipAndMold: {
        EquipmentId: [
          { required: true, message: this.$t('UI.请选择设备'), trigger: "change" }
        ],
      },
      currentRow: {},
      loading_ChangeEquipment: false,
      loading_ChangeMold: false,
      loading_EquipAndMold: false
    }
  },
  components: { fdGantt, MoldUseList },
  created() { },
  computed: {},
  watch: {
  },
  mounted() {
    let doc = this
    document.body.onclick = function () {
      doc.showRightClick = false
      doc.showMouseOver = false
    }

    this.InitMold()
    // this.InitWorkCenterList()
    this.ListLoaded = true
    if (this.showType == "chart") {
      this.$nextTick(function () {
        this.$refs["fd-gantt-demo"].scrollToToday()//滚动到当天
      })
    }
    this.InitWorkShift()
    // this.toPrint()
  },
  methods: {
    toPrint() {
      let doc = this
      if (this.showType == "chart") {
        this.PrintList = this.PrintChartList
      } else {
        this.PrintList = this.$refs.list0.dataList
      }
      let start, end;
      if (doc.showType == 'list') {
        start = doc.$moment(doc.searchData.DataRangeList[0]).format("YYYY年MM月DD日")
        end = doc.$moment(doc.searchData.DataRangeList[1]).format("YYYY年MM月DD日")
      } else {

        start = doc.$moment(doc.searchDataChart.DataRangeChart[0]).format("YYYY年MM月DD日")
        end = doc.$moment(doc.searchDataChart.DataRangeChart[1]).format("YYYY年MM月DD日")
      }
      if (start == end) {
        doc.printDate = start
      } else {
        doc.printDate = start + " ~ " + end
      }
      document.getElementById("printContainer").style.display = "block";
      doc.$nextTick(function () {

        let head_str =
          "<html><head><title>打印</title></head> <body>"; //先生成头部
        let foot_str = "</body></html>"; //生成尾部
        let new_str = document.getElementById("printContainer").innerHTML; //获取指定打印区域

        document.body.innerHTML = head_str + new_str + foot_str;
        setTimeout(function () {

          window.print(); //打印刚才新建的网页
          window.location.reload();
          return false;
        }, 300);
      });

    },
    InitWorkShift() {
      let doc = this
      var sortFilter = { sortConditions: [{ FieldName: "StartTime", Operator: "ASC" }], };
      let url = "/api/MasterData/GetWorkShiftList"
      return new Promise(resolve => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.WorkShiftList = JSON.parse(res.data).Collection;
            resolve()
            this.getData()
            this.getChart()

          } else {
            doc.$message.error(doc.resMessage(res))
          }
        });
      })

    },
    //资源视图全屏显示 
    showFullChart() {
      this.fullChartVisible = !this.fullChartVisible
    },
    hiddenFullChart() {
      this.fullChartVisible = false
    },
    getData() {

      this.$refs.list0.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.list0.getData();

    },
    InitMold() {
      let doc = this
      let sortFilter = {}
      let url = "/api/Mold/GetList"
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.AllMoldList = JSON.parse(res.data).Collection;
          this.setChartData()
        } else {
          doc.$message.error(doc.resMessage(res))
        }
      });
    },
    //修改列表的查询时间
    changeDate() {
      if (this.searchData.DataRangeList == null) {
        this.$message.warning(this.$t('UI.请选择开始时间和结束时间'));
        return;
      }
      this.searchData.PageIndex = 1;
      this.getData();
    },
    changeSelect0() {

      this.InitGantt()
    },
    //搜索
    refreshSearch() {

      if (this.showType == 'list') {
        this.searchData.PageIndex = 1;
        this.getData();
      } else if (this.showType == 'chart') {
        this.InitGantt()
      }
    },
    //重置
    resetSearch() {
      this.searchDataChart = {
        PageIndex: 1,
        PageSize: 20,
        ProductId: "",
        WorkCenterId: "",
        CustomerId: "",
        DataRangeChart: [],
      };
      let data0 = dataStart
      let data1 = dataEnd
      this.searchDataChart.DataRangeChart = [data0, data1];
      this.InitGantt()
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
    },


    //生产中心
    // InitWorkCenterList: function () {
    //   var doc = this;
    //   var url = "/api/FactoryModel/GetWorkCenterList";
    //   var sortFilter = {}
    //   this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
    //     if (res.status == 200) {
    //       doc.WorkCenterList = JSON.parse(res.data).Collection;
    //       if (doc.WorkCenterList.length > 0) {
    //         this.getChart(doc.WorkCenterList[0].WorkCenterId)
    //       }
    //     }
    //   });
    // },
    //获取甘特图数据
    getChart() {
      let starttime = this.$moment(this.searchDataChart.DataRangeChart[0]).format("YYYY-MM-DD")
      let endtime = this.$moment(this.searchDataChart.DataRangeChart[1]).format("YYYY-MM-DD")
      if (this.WorkShiftList.length > 0) {
        let workShift1 = this.WorkShiftList[0]
        let workShift2 = this.WorkShiftList[this.WorkShiftList.length - 1]
        starttime = starttime + " " + workShift1.StartTime
        if (workShift2.IsCrossDay == 1) {
          endtime = this.$moment(endtime).add(1, "days").format("YYYY-MM-DD") + " " + workShift2.EndTime
        } else {
          endtime = endtime + " " + workShift2.EndTime
        }
      }
      let url = "/api/Mold/getProductionPlan?startDateTime=" + starttime + "&endDateTime=" + endtime
      this.loadingChart = true
      // this.$http.post('/api/OrderMgmt/GetDetailList', JSON.stringify(sortFilter)).then(res => {
      this.$http.post(url).then(res => {
        this.loadingChart = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.InitChartData = result
          this.resultChartData = result
          let arr = []
          result.forEach(item => {
            if (item.WorkOrderMold && item.WorkOrderMold.length > 0) {
              arr.push({
                MoldId: item.WorkOrderMold[0].MoldId,
                MoldCode: item.WorkOrderMold[0].MoldCode,
                MoldName: item.WorkOrderMold[0].MoldName,
                EndDateTime: item.EndDateTime,
                StartDateTime: item.StartDateTime,
                OrderNO: item.OrderNO,
                OrderDate: item.OrderDate,
                EquipmentName: item.WorkOrderEquipment[0].EquipmentName,
                EquipmentCode: item.WorkOrderEquipment[0].EquipmentCode,
                ProductName: item.WorkOrderDetail[0].ProductName,
              })
            }
          })
          this.PrintChartList = arr
          // this.TotalCountChart = result.PageCount
          this.setChartData()
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    setChartData() {
      if (!this.InitChartData) {
        return
      }
      let MoldList = []
      let MoldIDs = []
      this.resultChartData.forEach(a => {
        if (a.WorkOrderMold[0] && MoldIDs.indexOf(a.WorkOrderMold[0].MoldId) == -1) {
          MoldIDs.push(a.WorkOrderMold[0].MoldId)
          MoldList.push(a.WorkOrderMold[0])
        }
      })
      this.MoldList = MoldList
      // let enumerateDaysBetweenDates;
      // if (this.WorkShiftList.length > 0 && this.WorkShiftList[this.WorkShiftList.length - 1].IsCrossDay) {//最后一个班次跨天
      //   enumerateDaysBetweenDates = this.enumerateDaysBetweenDates(this.$moment(this.searchDataChart.DataRangeChart[0]).add(0, "days"), this.$moment(this.searchDataChart.DataRangeChart[1]).add(0, "days"))
      // } else {
      //   enumerateDaysBetweenDates = this.enumerateDaysBetweenDates(this.$moment(this.searchDataChart.DataRangeChart[0]).add(0, "days"), this.$moment(this.searchDataChart.DataRangeChart[1]).add(1, "days"))
      // }
      // enumerateDaysBetweenDates = this.enumerateDaysBetweenDates(this.DataRangeChartStart, this.DataRangeChartEnd)
      let arr1 = []
      MoldList.forEach((item, index) => {
        let obj0 = {
          MoldId: item.MoldId,
          MoldCode: item.MoldCode,
          MoldName: item.MoldName,
          name: item.MoldName,
          PId: "0",
          id: index + 1,
          lineChildren: [],
          lineChildren1: []
        }
        //工单
        let arr = this.resultChartData.filter(a => {
          return a['WorkOrderMold'][0] && a['WorkOrderMold'][0].MoldId == item.MoldId
        })
        if (arr.length > 1) {
          for (let i = 0; i < arr.length; i++) {
            for (let j = i + 1; j < arr.length; j++) {
              let timestampStart1 = Date.parse(arr[i].StartDateTime)
              let timestampEnd1 = Date.parse(arr[i].EndDateTime)
              let timestampStart2 = Date.parse(arr[j].StartDateTime)
              let timestampEnd2 = Date.parse(arr[j].EndDateTime)
              if (timestampStart1 >= timestampEnd2 || timestampStart2 >= timestampEnd1) {
                // 没有重叠
              } else { // 存在重叠
                arr[i].isReapeat = true
                arr[j].isReapeat = true
              }
            }
          }
        }

        let lineChildren = []
        arr.forEach(item0 => {
          let WorkOrderDetail = item0.WorkOrderDetail
          let MainProduct;
          let objProduct = WorkOrderDetail.find(a => {
            return a.IsMainProduct
          })
          if (objProduct) {
            MainProduct = objProduct
          } else {
            MainProduct = WorkOrderDetail[0] ? WorkOrderDetail[0] : {}
          }
          lineChildren.push({
            CycleTime: item0.CycleTime,
            isReapeat: item0.isReapeat,
            disabled: !this.switchChangePlan || (item0.OrderStatus != 100),
            startDate: this.$moment(item0.StartDateTime).format("YYYY-MM-DD HH:mm:ss"),
            endDate: this.$moment(item0.EndDateTime).format("YYYY-MM-DD HH:mm:ss"),
            WorkOrderId: item0.WorkOrderId,
            StartDateTime: item0.StartDateTime,
            EndDateTime: item0.EndDateTime,
            OrderNO: item0.OrderNO,
            // MOSalesOrderNO: item0.MOSalesOrderNO,
            Quantity: MainProduct.Quantity,
            CompletionQuantity: MainProduct.CompletionQuantity,
            OrderStatus: item0.OrderStatus,
            ProductCode: MainProduct.ProductCode,
            ProductId: MainProduct.ProductId,
            ProductName: MainProduct.ProductName,
            ProcessSegmentCode: item0.ProcessSegmentCode,
            ProcessSegmentName: item0.ProcessSegmentName,
            ProcessSegmentId: item0.ProcessSegmentId,
            ProductSpc: MainProduct.ProductSpc,
            Memo: item0.Memo,
            EquipmentId: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentId : "",
            EquipmentName: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentName : "",
            EquipmentCode: item0['WorkOrderEquipment'][0] ? item0['WorkOrderEquipment'][0].EquipmentCode : "",
            MoldName: item0['WorkOrderMold'][0] ? item0['WorkOrderMold'][0].MoldName : "",
            MoldCode: item0['WorkOrderMold'][0] ? item0['WorkOrderMold'][0].MoldCode : "",
            MoldId: item0['WorkOrderMold'][0] ? item0['WorkOrderMold'][0].MoldId : "",

          })

          obj0.lineChildren = lineChildren

        })


        arr1.push(obj0)
      })
      this.chartData = arr1

    },
    //两个日期之间的所有日期
    enumerateDaysBetweenDates(startDate, endDate) { // 假定你已经保证了startDate 小于endDate，且二者不相等
      let daysList = [];
      let SDate = this.$moment(startDate);
      let EDate = this.$moment(endDate);
      let xt;
      daysList.push(SDate.format("YYYY-MM-DD"));
      while (SDate.add(1, "days").isBefore(EDate)) {  // 注意这里add方法处理后SDate对象已经改变。      
        daysList.push(SDate.format("YYYY-MM-DD"));
      }
      daysList.push(EDate.format("YYYY-MM-DD"));
      return daysList;
    },
    //改变甘特图状态
    handleCheckedChange(value) {
      this.$nextTick(function () {
        this.InitGantt();
      })
    },
    //修改甘特图的查询时间
    changeDateChart() {
      if (this.searchDataChart.DataRangeChart == null) {
        this.$message.warning(this.$t('UI.请选择开始时间和结束时间'));
        return;
      }
      // searchDataChart.DataRangeChart

      let gantContainer = document.getElementById("gant-container")
      let Width = gantContainer.offsetWidth - 152 - 152
      let days = this.$moment(this.searchDataChart.DataRangeChart[1]).diff(this.$moment(this.searchDataChart.DataRangeChart[0]), "days") + 1
      if (days < 5) {
        let length = days * 6//6是按照每格子4小时，一天6格子
        let dayWidth = Width / length
        this.dayWidth = parseInt(dayWidth)
      } else {
        this.dayWidth = 42.6
      }
      this.visibleGant = false
      this.$nextTick(function () {
        this.visibleGant = true
        this.InitGantt();
      })
      // this.$nextTick(function () {
      //   this.$refs["fd-gantt-demo"].scrollToToday()//滚动到当天
      // })
    },
    //甘特图初始化数据
    InitGantt() {

      this.$nextTick(function () {
        this.searchDataChart.PageIndex = 1
        let n = parseInt(this.activeNameWorkCenter)
        this.getChart()
      })
    },
    //修改甘特图的表头时间
    handleCommandGant(command) {
      this.choosedZoomGantType = this.zoomGantList[command]
      if (this.choosedZoomGantType == this.$t('UI.时')) {
        this.gantDateType = 0
      } else if (this.choosedZoomGantType == this.$t('UI.天')) {
        this.gantDateType = 1
      } else if (this.choosedZoomGantType == this.$t('UI.周')) {
        this.gantDateType = 2
      }
      this.$refs['fd-gantt-demo'].setGantType(this.gantDateType)
    },
    //禁掉浏览器的右键菜单
    doNothing() {
      window.event.returnValue = false;
      return false;
    },
    mouseOverLineLeave() {
      this.showMouseOver = false
    },
    //鼠标进入
    lineMouseEnter(e, item) {
      return
      if (this.switchChangePlan) {
        return
      }
      this.loadingMouseOver = false
      this.mouseOverItem = []
      let doc = this
      if (this.showRightClick || this.isMouseDown) {
        return
      }
      this.mouseOverItem = item
      doc.showMouseOver = true
      doc.showRightClick = false
      doc.$nextTick(function () {
        doc.showMouseOverTop = e.pageY + 5
        doc.showouseOverLeft = e.pageX + 5
        let offsetWidth = doc.$refs.mouseOverPopContent.offsetWidth
        let offsetHeight = doc.$refs.mouseOverPopContent.offsetHeight
        let clientWidth = document.documentElement.clientWidth
        let clientHeight = document.documentElement.clientHeight
        if (clientWidth - e.pageX < offsetWidth) {//右边距离不够,显示到鼠标点左边
          doc.showouseOverLeft = e.pageX - offsetWidth > 0 ? e.pageX - offsetWidth : 10
        }
        if (clientHeight - e.pageY < offsetHeight) {//下面的距离不够，显示到鼠标点上面
          doc.showMouseOverTop = e.pageY - offsetHeight > 0 ? e.pageY - offsetHeight : 10
        }
      })
    },
    //鼠标悬浮
    lineMouseMove(e, item) {
      let doc = this
      if (doc.showMouseOver) {
        doc.$nextTick(function () {
          doc.showMouseOverTop = e.pageY + 5
          doc.showouseOverLeft = e.pageX + 5
          let offsetWidth = doc.$refs.mouseOverPopContent.offsetWidth
          let offsetHeight = doc.$refs.mouseOverPopContent.offsetHeight
          let clientWidth = document.documentElement.clientWidth
          let clientHeight = document.documentElement.clientHeight
          if (clientWidth - e.pageX < offsetWidth) {//右边距离不够,显示到鼠标点左边
            doc.showouseOverLeft = e.pageX - offsetWidth > 0 ? e.pageX - offsetWidth : 10
          }
          if (clientHeight - e.pageY < offsetHeight) {//下面的距离不够，显示到鼠标点上面
            doc.showMouseOverTop = e.pageY - offsetHeight > 0 ? e.pageY - offsetHeight : 10
          }
        })
      }

    },
    //鼠标悬浮移除
    lineMouseLeave() {
      this.isMouseDown = false
      this.showMouseOver = false
    },
    //鼠标点击了条形
    lineMouseDown() {
      this.isMouseDown = true
      this.showMouseOver = false
    },
    //鼠标抬起
    lineMouseUp() {
      this.isMouseDown = false
    },
    //甘特图
    updateData(data) {
      if (data) {
        this.newData = data
      }
    },//调整生产计划
    changeSwitch() {
      this.$nextTick(function () {
        this.setChartData()
      })
    },
    //执行的计划，已完成的百分比
    getPercentWidth(item) {
      let num = item.CompletionQuantity / item.Quantity
      item.CompletionPercent = parseFloat((num * 100).toFixed(1))
      return num * 100 + '%'
    },
    //获取时间间隔天数
    getDurationDays(start, end) {
      start = this.$moment(start).format("YYYY-MM-DD HH:mm:ss")
      end = this.$moment(end).format("YYYY-MM-DD HH:mm:ss")
      let hours = this.$moment(end).diff(this.$moment(start), 'hours')
      let days = parseFloat(parseFloat(hours / 24).toFixed(1))
      return days
    },
    handleClick(tab, event) {
      this.$nextTick(function () {
        // this.setShowType(this.showType)
        if (this.showType == 'chart' && this.firstLoad) {
          this.$nextTick(function () {
            this.$refs["fd-gantt-demo"].scrollToToday()//滚动到当天
          })
        }
        this.firstLoad = false
      })
    },
  },
}
</script>

<style scoped lang="less">
// 工单的状态颜色
@color200: rgba(170, 118, 227, 1); ///审核等待
@colorOpacity200: (rgba(170, 118, 227, 0.2)); ///审核等待
@colorFinished200: (rgb(170, 118, 227)); ///审核等待

@color100: (rgb(68, 95, 247)); //审核等待
@colorOpacity100: (rgba(68, 95, 247, 0.2)); //审核
@colorFinished100: (rgb(68, 95, 247)); //审核

@colorOpacity210: (rgba(50, 206, 123, 0.2)); //执行
@color210: (rgba(50, 206, 123, 1)); //执行
@colorFinished210: (rgb(50, 206, 123)); //审核

@color220: (rgba(255, 191, 99, 1)); //暂停
@colorOpacity220: (rgba(255, 191, 99, 0.2)); //暂停
@colorFinished220: (rgb(255, 191, 99)); //审核

@color230: (rgba(255, 111, 111, 1)); //停止
@colorOpacity230: (rgba(255, 111, 111, 0.2)); //停止
@colorFinished230: (rgb(255, 111, 111)); //审核

@color300: (rgba(56, 53, 83, 1)); //完成
@colorOpacity300: (rgba(56, 53, 83, 0.2)); //完成
@colorFinished300: (rgb(56, 53, 83)); //审核

// 设备的状态颜色
// <!-- 200 运行 -->
//  <!-- 100 空闲 -->
// <!-- 210 调机 工单号， 工单号详情  -->
// <!-- 300故障  报警、维修 -->
// <!--310 保养,保养详情 -->
//<!--400停机 -->

@devicecolor200: (rgba(92, 124, 255, 1)); //运行
@devicecolor100: (rgba(229, 229, 229, 1)); //空闲
@devicecolor210: (rgba(255, 179, 226, 1)); //调机
@devicecolor300: (rgba(165, 177, 225, 1)); //故障
@devicecolor310: (rgba(211, 236, 171, 1)); //保养
@devicecolor400: (rgba(255, 111, 111, 1)); //停机
/deep/ .tab1 .el-tabs__content {
  padding-top: 0;
}
.labelno /deep/ .el-form-item__content {
  margin-left: 0px !important;
}
.chart-check /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
  color: #333333 !important;
}
/deep/ .el-tabs__nav-wrap {
  width: 100%;
}
/deep/ .dialog-medium .el-dialog__body {
  padding-top: 20px;
}
.reference /deep/ .el-table__header-wrapper .el-checkbox {
  display: none;
}
.zhuText {
  position: relative;
  font-size: 10px;
  padding: 0 2px;
  color: #fff;
  margin-right: 4px;
  background: #ea5b5b;
}
.ziText {
  position: relative;
  font-size: 10px;
  padding: 0 2px;
  color: #fff;
  margin-right: 4px;
  background: #57d1ba;
}
.ziTextBefore:before {
  position: absolute;
  content: "";
  width: 1px;
  top: -28px;
  bottom: 15px;
  left: 7px;
  background: #57d1ba;
}
/* //主计划包裹子计划的透明背景 */
.PlanChildOut {
  position: absolute;
  height: calc(100% + 2px);
  top: -1px;
}
.mouseOverLine {
  position: fixed;
  min-width: 300px;
  min-height: 90px;
  background: #fff;
  border: 1px solid #ededed;
  z-index: 10;
  // padding: 10px;
  border-radius: 2px;
  box-shadow: 2px 2px 2px rgba(0, 0, 0, 0.2), -1px -1px 2px rgba(0, 0, 0, 0.1);
}
.rightPop {
  position: fixed;
  width: 179px;
  height: 100px;
  background: #fff;
  border: 1px solid #ededed;
  z-index: 10;
  padding: 10px;
  border-radius: 2px;
  box-shadow: 2px 2px 2px rgba(0, 0, 0, 0.2), -1px -1px 2px rgba(0, 0, 0, 0.1);
}
.rightPopItemLabel {
  font-size: 13px;
  line-height: 24px;
  color: #333;
}
.rightPopItemText {
  font-size: 13px;
  line-height: 24px;
  color: #333;
}
/* 条颜色 */

.PlanStatus- {
  background: #666;
}
.PlanStatusOpacity- {
  background: rgba(255, 255, 255, 0.2);
}
.PlanStatus-100 {
  background: @color100;
}
.PlanStatusOpacity-100 {
  background: @colorOpacity100;
}
.PlanStatus-200 {
  background: @color200;
}
.PlanStatusOpacity-200 {
  background: @colorOpacity200;
}
.PlanStatusFinished-200 {
  background: @colorFinished200;
}
.PlanStatus-300 {
  background: @color300;
}
.PlanStatusOpacity-300 {
  background: @colorOpacity300;
}
.PlanStatus-210 {
  background: @color210;
}
.PlanStatusOpacity-210 {
  background: @colorOpacity210;
}

.PlanStatus-220 {
  background: @color220;
}
.PlanStatusOpacity-220 {
  background: @colorOpacity220;
}
.PlanStatus-230 {
  background: @color230;
}
.PlanStatusOpacity-230 {
  background: @colorOpacity230;
}

.checkItem:after {
  position: absolute;
  content: "";
  width: 12px;
  height: 8px;
  top: 9px;
  border-radius: 2px;
  right: -10px;
  background-color: blueviolet;
}
.checkItem /deep/ .el-checkbox__label {
  padding-left: 7px;
}
.checkItem0:after {
  background-color: @devicecolor200;
}
.checkItem1:after {
  background-color: @devicecolor100;
}
.checkItem2:after {
  background-color: @devicecolor300;
}
.checkItem3:after {
  background-color: @devicecolor400;
}
.checkItem4:after {
  background-color: @color100;
}
.checkItem5:after {
  background-color: @color200;
}
.checkItem6:after {
  background-color: @color210;
}
.checkItem7:after {
  /* background-color: #f16d6d; */
  background-color: @color220;
}
.checkItem8:after {
  background-color: @color230;
}
.checkItem9:after {
  background-color: @color300;
}
/* //设备状态 */
.PUSourceStatus-200 {
  color: #5ace71;
}
.PUSourceStatus-100 {
  color: #959299;
}
.PUSourceStatus-210 {
  color: #949df9;
}
.PUSourceStatus-300 {
  color: #dc3040;
}
.PUSourceStatus-310 {
  color: #ffcb5b;
}
.PUSourceStatus-400 {
  color: #a24fff;
}
/deep/ .Equipment-td:hover .el-icon {
  display: block !important;
}
/deep/ .el-cascader {
  width: 100%;
}

div[isreapeat="true"] {
  border: 2px solid red;
}

.no-fullchart {
  height: calc(100% - 29px - 10px);
  position: relative;
}
.fullChart {
  position: fixed;
  height: 100%;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
}
.fullChart /deep/.tab1 .el-tabs__header .el-tabs__item:last-child,
.fullChart /deep/.tab1 .el-tabs__header .el-tabs__item:nth-child(2) {
  display: none;
}
.fullChart /deep/.tab2 .el-tabs__header .el-tabs__item:last-child,
.fullChart /deep/.tab2 .el-tabs__header .el-tabs__item:nth-child(2) {
  display: flex;
}
.fullChart /deep/.el-tabs {
  margin-top: 0 !important;
}

.popover-item {
  display: flex;
  width: 300px;
  justify-content: left;
  font-size: 13px;
  color: #606266;
  margin-top: 10px;
}
.popover-item1 {
  width: 80px;
}
.popover-item2 {
  width: 220px;
}
</style>
