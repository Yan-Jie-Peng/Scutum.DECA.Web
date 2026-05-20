<template>
  <div>
    <div class="container" style="padding:0">
      <el-container style="height: 100%;">
        <el-aside style="width:320px">
          <el-container style="height:100%;">
            <el-header style="padding:22px 20px 40px 20px">
              <div style="display:flex">
                <div class="header1-item">
                  <div class="header1-status after-status1">运行</div>
                </div>
                <div class="header1-item">
                  <div class="header1-status after-status2">调机</div>
                </div>
                <div class="header1-item">
                  <div class="header1-status after-status3">维修</div>
                </div>
                <div class="header1-item">
                  <div class="header1-status after-status4">保养</div>
                </div>
                <div class="header1-item">
                  <div class="header1-status after-status6">停机</div>
                </div>
                <div class="header1-item">
                  <div class="header1-status after-status5">空闲</div>
                </div>
              </div>
            </el-header>
            <el-main style="padding:0 0 20px 0" class="left-el-main" v-loading="loadingLeft">
              <el-scrollbar style="height:100%;padding:0 20px">
                <div>
                  <div :class="currentIndex==index?' left-item left-item-current':'left-item'" v-for="(item,index) in EquipmentList" :key="index" @click="chooseEquipment(item,index)">
                    <div :class="item.EquipmentStatus==200?'left-dot back-status1':item.EquipmentStatus==210?'left-dot back-status2':item.EquipmentStatus==300?'left-dot back-status3':item.EquipmentStatus==310?'left-dot back-status4':item.EquipmentStatus==100?'left-dot back-status5':item.EquipmentStatus==400?'left-dot back-status6':'left-dot'"></div>
                    <div class="left-equipment">{{item.EquipmentCode}}</div>
                    <div class="left-oee">当前OEE</div>
                    <div class="left-oee-value">{{item.OEE}}%</div>
                  </div>
                </div>
              </el-scrollbar>
            </el-main>
          </el-container>
        </el-aside>
        <el-container>
          <el-header style="position:relative;height:62px;">
            <div class="right-container">
              <div class="day-container">
                <div :class="IsCurrentData(item)?'days-item days-item-current':'days-item'" v-for="(item) in daysList" :key="item" @click="changeDay(item)">{{item}}</div>
              </div>
              <div class="choose-date">
                <el-date-picker v-model="value2" type="month" placeholder="选择月" format="YYYY年MM月" value-format="YYYY-MM" @change="changeMonth">
                </el-date-picker>
              </div>
            </div>

          </el-header>
          <!-- 200 运行 -->
          <!-- 100 空闲 -->
          <!-- 210 调机 工单号， 工单号详情  -->
          <!-- 300故障  报警、维修 -->
          <!--310 保养,保养详情 -->
          <!--400停机 -->
          <el-main style="padding-top:10px;padding-bottom:0" v-loading="loadingRight">
            <el-scrollbar style="height:100%">
              <div class="data-item" v-for="(item,index) in DataList" :key="index">
                <div class="times">{{item.time}}</div>
                <div class="time-line" v-if="item.time"></div>
                <div v-if="item.type==0" style="height:30px;background:#ffffff"></div>
                <div v-if="item.type==1" :class="item.ResumeType==300?'right-item0-300 right-item0':item.ResumeType==310?'right-item0-310 right-item0':item.ResumeType==210?'right-item0-210 right-item0':item.ResumeType==200?'right-item0-200 right-item0':item.ResumeType==100?'right-item0-100 right-item0':item.ResumeType==400?'right-item0-400 right-item0':''" :style="{minHeight:'30px',background:item.ResumeType==300?'#fceff0':item.ResumeType==310?'#fffaee':item.ResumeType==210?'#f4f5fe':'#ffffff'}">
                  <div v-for='(no,indexno) in item.noList' :key="indexno">
                    <!-- 运行和空闲状态，不写内容，只画后面的线 -->
                    <div v-if="no.itemList.length>0&&(no.itemList[0].ResumeType==200||no.itemList[0].ResumeType==100||no.itemList[0].ResumeType==400)">
                      <!-- &&indexno!=0 空闲和运行在同一个小时的第一个，则不显示 -->
                      <div v-if="indexno==0&&index>0&&no.itemList[0].ResumeType==DataList[index-1].ResumeType"></div>
                      <div v-else-if="no.itemList[0].ResumeType==200" style="height:30px;background:#ffffff" class="right-item-200 right-item"></div>
                      <div v-else-if="no.itemList[0].ResumeType==100" style="height:30px;background:#ffffff" class="right-item-100 right-item"></div>
                      <div v-else-if="no.itemList[0].ResumeType==400" style="height:30px;background:#ffffff" class="right-item-400 right-item"></div>
                    </div>
                    <div v-for="(item2,index2) in no.itemList" :key="index2">
                      <!-- 头部 -->
                      <div class="right-item no-after" v-if="item2.type === 0&&(item2.ResumeType==300||item2.ResumeType==310||item2.ResumeType==210)" :style="{height:'30px',background:'#ffffff',color:item2.ResumeType==300?'#DE1C31':item2.ResumeType==310?'#FFCB5B':item2.ResumeType==210?'#949DF9':'#000000'}">
                        <span v-if="item2.ResumeType==300"> <i class="s-iconfont s-icon-baojing"></i>报警时间 {{ item2.time }}{{item2.DefectDescription}}</span>
                        <span v-if="item2.ResumeType==310"> <i class="s-iconfont s-icon-tixing"></i>保养 {{ item2.DefectDescription }} </span>
                        <span v-if="item2.ResumeType==210"> <i class="s-iconfont s-icon-tixing"></i>工单号 {{item2.OrderNO}} {{item2.DefectDescription}}</span>
                      </div>
                      <!-- 单号开始 -->
                      <div v-if="item2.type === 0&&(item2.ResumeType==300||item2.ResumeType==310||item2.ResumeType==210)" :class="item2.ResumeType==300?'right-item-300 right-item':item2.ResumeType==310?'right-item-310 right-item':item2.ResumeType==210?'right-item-210 right-item':item2.ResumeType==200?'right-item-200 right-item':item2.ResumeType==100?'right-item-100 right-item':item2.ResumeType==400?'right-item-400 right-item':'right-item'" :style="{height:'30px',background:item2.ResumeType==300?'#fceff0':item2.ResumeType==310?'#fffaee':item2.ResumeType==210?'#f4f5fe':'#ffffff'}">
                        <div v-if="item2.ResumeType==300" style="white-space: nowrap;">
                          维修单号<span class="right-value">{{item2.OrderNO}}</span>
                          故障项<span class="right-value">{{item2.DefectItem}}</span>
                          维修人<span class="right-value">{{item2.Operator}}</span>
                          开始时间<span class="right-value">{{ item2.time }}</span>
                          <!-- 维修结果<span class="right-value">{{ item2.result }}</span>  -->
                        </div>
                        <div v-if="item2.ResumeType==310" style="white-space: nowrap;">
                          <!-- 保养单号<span class="right-value">{{item2.OrderNO}}</span> -->
                          <!-- 保养员<span class="right-value">{{item2.Operator}}</span> -->
                          <!-- 保养项目<span class="right-value">{{ item2.MaintenanceProject }}</span> -->
                          开始时间<span class="right-value">{{ item2.time }}</span>
                        </div>
                        <div v-if="item2.ResumeType==210" style="white-space: nowrap;">
                          工单号<span class="right-value">{{item2.OrderNO}}</span>
                          产品编码<span class="right-value">{{item2.ProductCode}}</span>
                          模具编码<span class="right-value">{{ item2.MoldCode }}</span>
                          调机员<span class="right-value">{{ item2.Operator }}</span>
                          操作时间<span class="right-value">{{ item2.time }}</span>
                        </div>
                      </div>
                      <!-- 单号结束 -->
                      <div v-if="item2.type === 1&&(item2.ResumeType==300||item2.ResumeType==310||item2.ResumeType==210)" :class="item2.ResumeType==300?'right-item-300 right-item':item2.ResumeType==310?'right-item-310 right-item':item2.ResumeType==210?'right-item-210 right-item':'right-item'" :style="{height:'30px',background:item2.ResumeType==300?'#fceff0':item2.ResumeType==310?'#fffaee':item2.ResumeType==210?'#f4f5fe':'#ffffff'}">
                        <div v-if="item2.ResumeType==300" style="white-space: nowrap;">
                          维修单号<span class="right-value">{{item2.OrderNO}}</span>
                          维修结果<span class="right-value">{{item2.RepairResult}}</span>
                          维修时长<span class="right-value">{{item2.OperatingTime}}</span>
                          完成时间<span class="right-value">{{ item2.time }}</span>
                        </div>
                        <div v-if="item2.ResumeType==310" style="white-space: nowrap;">
                          <!-- 保养单号<span class="right-value">{{item2.OrderNO}}</span> -->
                          <!-- 保养员<span class="right-value">{{item2.Operator}}</span> -->
                          <!-- 保养项目<span class="right-value">{{ item2.MaintenanceProject }}</span> -->
                          保养时长<span class="right-value">{{ item2.OperatingTime }}</span>
                          完成时间<span class="right-value">{{ item2.time }}</span>
                        </div>
                        <div v-if="item2.ResumeType==210" style="white-space: nowrap;">
                          工单号<span class="right-value">{{item2.OrderNO}}</span>
                          产品编码<span class="right-value">{{item2.ProductCode}}</span>
                          模具编码<span class="right-value">{{ item2.MoldCode }}</span>
                          调机员<span class="right-value">{{ item2.Operator }}</span>
                          调机时长<span class="right-value">{{ item2.OperatingTime }}</span>
                          结束时间<span class="right-value">{{ item2.time }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </el-scrollbar>
          </el-main>
        </el-container>
      </el-container>
    </div>
  </div>
</template>

<script>
export default {
  name: 'equipmentcontrol',
  data() {
    return {
      loadingLeft: false,
      sourceList: [],
      currentIndex: -1,
      value2: "",
      daysList: [],
      currentDay: "",
      timeList: [],
      EquipmentList: [],
      CurrentEquipment: {},
      loadingRight: false,
      DataList: [],

    }
  },
  created() { },
  computed: {},
  mounted() {
    let m = this.$moment().format("YYYY-MM")//当月
    this.value2 = m
    // this.currentDay = m + "-" + "01"
    this.currentDay = this.$moment().format("YYYY-MM-DD")
    this.setDays()
    let arr = []
    for (let i = 0; i <= 24; i++) {
      arr.push(this.fixed2(i) + ":00")
    }
    this.timeList = arr
    this.getEquipment()
    this.getData()

  },
  methods: {
    getEquipment() {
      this.loadingLeft = true
      let dateTime = this.$moment().format("YYYY-MM-DD")
      this.$http.get("/api/EquipmentDashboard/GetEquipmentOEEs?dateTime=" + dateTime).then(res => {
        this.loadingLeft = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          result.forEach(a => {
            a.OEE = parseFloat((a.OEE * 100).toFixed(2))
          })
          this.EquipmentList = result
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    chooseEquipment(item, index) {
      this.CurrentEquipment = item
      this.currentIndex = index
      this.getData()
    },
    changeMonth() {
      this.$nextTick(function () {
        this.setDays()
        this.currentDay = this.value2 + '-' + "01"
        this.getData()
      })

    },
    getData() {
      this.DataList = []
      for (let i = 0; i <= 24; i++) {
        this.DataList.push({ time: this.fixed2(i) + ":00", noList: [] })
      }
      let EquipmentId = this.CurrentEquipment.EquipmentId
      let DateTime = this.currentDay
      if (EquipmentId && DateTime) {
        this.loadingRight = true
        this.$http.get("/api/EquipmentDashboard/GetEquipmentResumeRecord?DateTime=" + DateTime + "&EquipmentId=" + EquipmentId).then(res => {
          this.loadingRight = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            // console.log(JSON.parse(res.data))
            this.sourceList = result
            // 处理原数据
            for (let i = 0, length = this.sourceList.length; i < length; i++) {
              // 根据OperatingDateTime找出startTime，根据EndDateTime找出endTime，取整
              this.sourceList[i].startTime = this.$moment(this.sourceList[i].OperatingDateTime).format("HH") + ":00"
              this.sourceList[i].endTime = this.sourceList[i].EndDateTime && (this.sourceList[i].EndDateTime != '0001-01-01T00:00:00' && this.sourceList[i].EndDateTime != null) ? (this.$moment(this.sourceList[i].EndDateTime).format("HH") + ":00") : this.sourceList[i].EndDateTime
            }
            // 对每一个小时进行数据处理
            for (let i = 0, length = this.DataList.length; i < length; i++) {
              this.checkData(this.DataList[i])
            }
            // console.log(this.DataList)
          }
        })
      }
    },
    checkData(data) {
      data.type = 0//0 空白。 1 有内容
      for (let i = 0, length = this.sourceList.length; i < length; i++) {
        let time = this.currentDay + " " + data.time + ":00"
        let startTime = this.$moment(this.sourceList[i].OperatingDateTime).format("YYYY-MM-DD HH:00:00")
        let endTime = this.$moment(this.sourceList[i].EndDateTime).format("YYYY-MM-DD HH:00:00")
        // 放一组单号集合
        let itemList = []
        // 放单号开始
        if (data.time === this.sourceList[i].startTime && this.currentDay == this.$moment(this.sourceList[i].OperatingDateTime).format("YYYY-MM-DD")) {
          itemList.push({
            type: 0, //start
            OrderNO: this.sourceList[i].OrderNO,
            ResumeType: this.sourceList[i].ResumeType,
            time: this.$moment(this.sourceList[i].OperatingDateTime).format("YYYY-MM-DD HH:mm:ss"),
            DefectDescription: this.sourceList[i].DefectDescription,
            DefectItem: this.sourceList[i].DefectItem,
            MaintenanceProject: this.sourceList[i].MaintenanceProject,
            MoldCode: this.sourceList[i].MoldCode,
            OperatingDateTime: this.sourceList[i].OperatingDateTime,
            OperatingTime: this.sourceList[i].OperatingTime,
            Operator: this.sourceList[i].Operator,
            ProductCode: this.sourceList[i].ProductCode,
            EndDateTime: this.sourceList[i].EndDateTime,
            RepairResult: this.sourceList[i].RepairResult,
          })
        }
        // 放单号结束
        if (data.time === this.sourceList[i].endTime && this.currentDay == this.$moment(this.sourceList[i].EndDateTime).format("YYYY-MM-DD")) {
          itemList.push({
            type: 1, //end
            OrderNO: this.sourceList[i].OrderNO,
            ResumeType: this.sourceList[i].ResumeType,
            time: this.$moment(this.sourceList[i].EndDateTime).format("YYYY-MM-DD HH:mm:ss"),
            DefectDescription: this.sourceList[i].DefectDescription,
            DefectItem: this.sourceList[i].DefectItem,
            MaintenanceProject: this.sourceList[i].MaintenanceProject,
            MoldCode: this.sourceList[i].MoldCode,
            OperatingDateTime: this.sourceList[i].OperatingDateTime,
            OperatingTime: this.sourceList[i].OperatingTime,
            Operator: this.sourceList[i].Operator,
            ProductCode: this.sourceList[i].ProductCode,
            EndDateTime: this.sourceList[i].EndDateTime,
            RepairResult: this.sourceList[i].RepairResult,
          })
        }
        // 如果没有匹配，则没有
        if (itemList.length > 0) {
          data.noList.push({ itemList: itemList })
        }
        let nowTime = this.$moment().format("YYYY-MM-DD HH:00:00")
        // type
        let endTime1 = this.$moment(endTime).add(1, 'hours').format("YYYY-MM-DD HH:00:00")
        if (!this.$moment(startTime).isAfter(time) && !this.$moment(time).isAfter(nowTime) && (this.sourceList[i].EndDateTime === '0001-01-01T00:00:00' || this.sourceList[i].EndDateTime === null || this.$moment(time).isBefore(endTime1))) {
          data.type = 1
          data.ResumeType = this.sourceList[i].ResumeType

        }
      }
    },
    setDays() {

      let days = this.$moment(this.value2, "YYYY-MM").daysInMonth()
      let arr = []
      for (let i = 1; i <= days; i++) {
        arr.push(this.fixed2(i))
      }
      this.daysList = arr
    },
    changeDay(item) {
      this.currentDay = this.value2 + "-" + item
      this.getData()
    },
    IsCurrentData(item) {
      if ((this.value2 + '-' + item) == this.currentDay) {
        return true
      } else {
        false
      }
    },
    fixed2(a) {
      if (a.toString().length < 2) {
        return "0" + a
      } else {
        return a.toString()
      }
    }
  },
}
</script>
<style scoped>
.header1-item {
  position: relative;
  width: 20%;
}
.header1-status {
  font-size: 14px;
  color: #333333;
  text-align: center;
}
.header1-status:after {
  position: absolute;
  content: "";
  width: 20px;
  height: 6px;
  border-radius: 3px;
  left: 0;
  right: 0;
  margin: auto;
  bottom: -16px;
}
.after-status1:after,
.back-status1 {
  background-color: #5ace71;
}
.after-status2:after,
.back-status2 {
  background-color: #949df9;
}
.after-status3:after,
.back-status3 {
  background-color: #dc3040;
}
.after-status4:after,
.back-status4 {
  background-color: #ffcb5b;
}
.after-status5:after,
.back-status5 {
  background-color: #e1d9ec;
}
.after-status6::after,
.back-status6 {
  background-color: #a24fff;
}
.left-el-main {
  position: relative;
}
.left-el-main:after {
  position: absolute;
  right: 2px;
  bottom: 20px;
  top: 0;
  content: "";
  border-right: 6px solid #f3f4f7;
}
.left-item {
  position: relative;
  display: flex;
  font-size: 14px;
  line-height: 28px;
  padding: 0 15px;
  margin-bottom: 4px;
  box-sizing: border-box;
  cursor: pointer;
}
.left-item:hover {
  border-radius: 20px;
  background-color: #f7f3f3;
}
.left-item-current {
  border-radius: 20px;
  background-color: #f7f3f3;
}
.left-dot {
  width: 12px;
  height: 12px;
  border-radius: 12px;
  margin-top: 8px;
}
.left-equipment {
  color: #333333;
  margin-left: 24px;
  max-width: calc(100% - 142px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.left-oee {
  position: absolute;
  color: #999;
  right: 64px;
}
.left-oee-value {
  position: absolute;
  right: 10px;
  color: #333333;
  width: 50px;
}

.right-container {
  position: relative;
  display: flex;
  justify-content: space-between;
}
.day-container {
  width: calc(100% - 82px - 20px);
  display: flex;
  justify-content: space-between;
  line-height: 50px;
  padding-top: 10px;
  font-size: 14px;
  overflow: auto;
}
.choose-date {
  position: relative;
  /* float: right; */
  margin-right: 10px;
  margin-top: 20px;
  width: 75px;
  cursor: pointer;
}
.choose-date >>> .el-input__inner {
  border: none;
  padding: 0;
  padding-left: 0;
  padding-right: 0;
  font-size: 14px;
  color: #7f8ea6;
  cursor: pointer;
}
.choose-date >>> .el-input__prefix,
>>> .choose-date .el-input__suffix {
  display: none;
}
.days-item {
  position: relative;
  color: #333333;
  z-index: 1;
  text-align: center;
  min-width: 35px;
  cursor: pointer;
}
.days-item:hover:before {
  position: absolute;
  content: "";
  width: 35px;
  height: 35px;
  border-radius: 36px;
  margin: auto;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: -1;
  background-color: rgba(0, 0, 0, 0.3);
}
.days-item-current:hover:before {
  background-color: #1d2025;
}
.days-item-current:before {
  position: absolute;
  content: "";
  width: 35px;
  height: 35px;
  border-radius: 36px;
  background-color: #1d2025;
  margin: auto;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: -1;
}
.days-item-current {
  color: #ffffff;
}
.day-container::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 15px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 6px;
}
.day-container::-webkit-scrollbar-thumb {
  /*滚动条里面小方块*/
  background: #f3f4f7;
}
.day-container::-webkit-scrollbar-thumb:hover {
  /*滚动条里面小方块*/
  background: rgba(14, 13, 13, 0.2);
}
.time-item {
  position: relative;
  overflow: auto;
}
>>> .el-scrollbar__view {
  position: relative;
}
.data-item {
  position: relative;
  width: 100%;
  padding-left: 42px;
  font-size: 14px;
  top: 15px;
  box-sizing: border-box;
  min-height: 30px;
}
.times {
  position: absolute;
  left: 0;
  font-size: 12px;
  color: #8076a3;
  line-height: 30px;
  top: -15px;
}
.time-line {
  position: absolute;
  right: 6px;
  height: 2px;
  background-color: #e1e1e1;
  margin: auto;
  left: 45px;
  top: -2px;
}
.right-item {
  position: relative;
  line-height: 30px;
  color: #999999;
}
.right-item0 {
  position: relative;
}
.right-value {
  color: #333333;
  margin-left: 12px;
  margin-right: 12px;
}
.right-item-300::after,
.right-item-310::after,
.right-item-210::after,
.right-item0-300::after,
.right-item0-310::after,
.right-item0-210::after,
.right-item-200::after,
.right-item-100::after,
.right-item-400::after,
.right-item0-200::after,
.right-item0-100::after,
.right-item0-400::after,
.no-after:after {
  position: absolute;
  content: "";
  width: 6px;
  top: 0;
  bottom: 0;
  right: 0;
}
.right-item-300::after,
.right-item0-300::after {
  background-color: #dc3040;
}
.right-item-310::after,
.right-item0-310::after {
  background-color: #ffcb5b;
}
.right-item-200::after,
.right-item0-200::after {
  background-color: #5ace71;
}
.right-item-100::after,
.right-item0-100::after {
  background-color: #e1d9ec;
}
.right-item-400::after,
.right-item0-400::after {
  background-color: #a24fff;
}
.right-item-210::after,
.right-item0-210::after {
  background-color: #949df9;
}
.right-item0-200::after,
.right-item0-100::after,
.right-item0-400::after,
.right-item0-300::after,
.right-item0-310::after,
.right-item0-210::after {
  z-index: 1;
}
.right-item-200::after,
.right-item-100::after,
.right-item-400::after {
  z-index: 2;
}
.right-item-300::after,
.right-item-310::after,
.right-item-210::after {
  z-index: 2;
}
.no-after {
  position: relative;
}
.no-after:after {
  background-color: #ffffff;
  z-index: 3;
}
>>> .el-scrollbar__bar {
  display: none;
}
</style>

