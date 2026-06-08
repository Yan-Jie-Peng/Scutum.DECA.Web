<template>
  <div>
    <el-dialog :title="$t('UI.安灯设置策略')" v-model="innerVisible" class="dialog-mini dialog-mini-paramset" :close-on-click-modal="false" :append-to-body="false">
      <el-form ref="formAndon" :model="formDataAndon" label-width="110px" :rules="ruleFormAndon">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.呼叫类型')" prop="AndonTypeId">
              <el-select @change="changeAndonType" v-model="formDataAndon.AndonTypeId" clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in AndonTypeList" :key="item.AndonTypeId" :value="item.AndonTypeId" :label="item.AndonTypeName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.参数')" prop="EquipmentParamName">
              <el-input :placeholder="$t('UI.请选择')" v-model="formDataAndon.EquipmentParamName" readonly>
                <template #append>
                  <el-button @click="showParam" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-tabs v-model="activeNameType">
          <el-tab-pane name="first">
            <template #label>{{ $t('UI.处理方式') }}<i v-show="activeNameType=='first'" class="scutumfont scutum-zhankai1" @click.stop="addMethod" style="margin-left:10px;font-size: 20px;"></i>
            </template>
            <div v-for="(item0,index0) in HandlingMethodList" :key="index0" class="item-container">
              <el-form label-width="100px">
                <el-row>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.触发类型')" prop="AlarmHandlerType">
                      <template #label>
                        <i class="scutum-jianshao1 scutumfont " style="margin-right:10px;color:#de1c31;cursor:pointer" @click="deleteMethod(index0)"></i>{{ $t('UI.触发类型') }}</template>
                      <el-select v-model="item0.AlarmHandlerType" clearable :placeholder="$t('UI.请选择')">
                        <el-option v-for="item in IOList" :key="item.value" :value="item.value" :label="item.text"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <!-- 触发IO -->
                  <el-col :span="24" v-if="item0.AlarmHandlerType==1020">
                    <el-form-item :label="$t('UI.点位')" prop="TagFullName">
                      <el-input :placeholder="$t('UI.请选择')" v-model="item0.TagFullName" readonly>
                        <template #append>
                          <el-button @click="showTag(item0,index0)" icon="el-icon-search"></el-button>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24" v-if="item0.AlarmHandlerType==1020">
                    <el-form-item :label="$t('UI.IO值写入设定')" prop="TagValue">
                      <el-input :placeholder="$t('UI.请选择')" v-model="item0.TagValue">
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <!-- 消息推送 -->
                  <el-col :span="24" v-if="item0.AlarmHandlerType==1010">
                    <el-form-item :label="$t('UI.标题')" prop="MsgTitleFormat">
                      <el-input :placeholder="$t('UI.请选择')" v-model="item0.MsgTitleFormat">
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24" v-if="item0.AlarmHandlerType==1010">
                    <el-form-item :label="$t('UI.内容')" prop="MsgContentFormat">
                      <el-input :placeholder="$t('UI.请选择')" v-model="item0.MsgContentFormat">
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24" v-if="item0.AlarmHandlerType==1010">
                    <el-form-item :label="$t('UI.推送用户')" prop="TagFullName">
                      <el-input :placeholder="$t('UI.请选择')" :value="getUserNames(item0)" readonly>
                        <template #append>
                          <el-button @click="showUser(item0,index0)" icon="el-icon-search"></el-button>
                        </template>
                      </el-input>
                      <div v-if="item0.AlarmMsgToUser&&item0.AlarmMsgToUser.length>0">
                        <el-tag closable @close="closeTagUser(index0,indexUser)" type="primary" v-for="(itemUser,indexUser) in item0.AlarmMsgToUser" :key="indexUser">{{ itemUser.UserName }}</el-tag>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.报警策略')" name="second">
            <template #label>{{ $t('UI.报警策略') }}<i v-show="activeNameType=='second'" class="scutumfont scutum-zhankai1" @click.stop="addPolicy" style="margin-left:10px;font-size: 20px;"></i>
            </template>
            <div v-for="(item0,index0) in AlarmPolicyList" :key="index0" class="item-container">
              <el-form label-width="100px">
                <el-row>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.限制类型')" prop="TriggerType">
                      <template #label>
                        <i class="scutum-jianshao1 scutumfont " style="margin-right:10px;color:#de1c31;cursor:pointer" @click="deletePolicy(index0)"></i>{{ $t('UI.限制类型') }}</template>
                      <el-select v-model="item0.TriggerType" clearable :placeholder="$t('UI.请选择')">
                        <el-option v-for="item in PolicyList" :key="item.value" :value="item.value" :label="item.text"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>

                  <el-col :span="24">
                    <el-form-item :label="$t('UI.上限值')" prop="TriggerThreshold">
                      <el-input :placeholder="$t('UI.请选择')" v-model="item0.TriggerThreshold">
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.推送用户')" prop="TagFullName">
                      <el-input :placeholder="$t('UI.请选择')" :value="getUserNames(item0)" readonly>
                        <template #append>
                          <el-button @click="showUser(item0,index0)" icon="el-icon-search"></el-button>
                        </template>
                      </el-input>
                      <div v-if="item0.CrossRptPolicy&&item0.CrossRptPolicy.length>0">
                        <el-tag closable @close="closeTagUser(index0,indexUser)" type="primary" v-for="(itemUser,indexUser) in item0.CrossRptPolicy" :key="indexUser">{{ itemUser.UserName }}</el-tag>
                      </div>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item :label="$t('UI.触发IO')" prop="TagFullName">
                      <el-input :placeholder="$t('UI.请选择')" readonly :value="getTagNames(item0.HaltExecPolicy)">
                        <template #append>
                          <el-button @click="showTag(item0,index0)" icon="el-icon-search"></el-button>
                        </template>
                      </el-input>
                      <div v-if="item0.HaltExecPolicy&&item0.HaltExecPolicy.length>0">
                        <div v-for="(itemTag,indexTag) in item0.HaltExecPolicy" :key="indexTag" style="display: flex;margin-top:13px">
                          <i class="scutum-jianshao1 scutumfont " style="margin-right:6px;color:#de1c31;cursor:pointer" @click="deleteTag(index0,indexTag)"></i>
                          <el-input v-model="itemTag.TagFullName" readonly></el-input>
                          <el-input v-model="itemTag.TagValue" :placeholder="$t('UI.IO值写入设定')" style="margin-left: 5px;"></el-input>
                        </div>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </el-tab-pane>
        </el-tabs>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="submitImport" class='dialog-footer-sure' :loading="loading">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="innerVisible = false" class='dialog-footer-cancel'>{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>

    </el-dialog>
    <!-- 选择参数 -->
    <dialogParam v-model:visible="visibleParam" :DigitalEntityParamTypeId="DigitalEntityParamTypeId" :DigitalEntityId="DigitalEntityId" @setData="chooseParam"></dialogParam>
    <!-- 选择点位 -->
    <dialogTag v-model:visible="visibleTag" @setData="chooseTag" :isSingle="TagChoose==1?true:false"></dialogTag>
    <!-- 选择用户 -->
    <dialogUser v-model:visible="visibleUser" @setData="chooseUser" :defaultSelectList="defaultSelectUserList"></dialogUser>
  </div>
</template>

<script>
import dialogParam from "@/components/common/dialogParam.vue"
import dialogTag from "@/components/common/dialogTag.vue"
import dialogUser from "@/components/common/dialogUser.vue"
export default {
  name: '',
  data() {
    return {
      activeNameType: "first",
      actionMethodsIndex: -1,
      visibleParam: false,
      visibleTag: false,
      visibleUser: false,
      innerVisible: false,
      loading: false,
      TagChoose: "",
      formDataAndon: {},
      ruleFormAndon: {
        AndonTypeId: [
          { required: true, message: this.$t('UI.请填写呼叫类型'), trigger: "change" }
        ],
        EquipmentParamName: [
          { required: true, message: this.$t('UI.请选择参数'), trigger: "change" }
        ],
      },
      AndonTypeList: [],
      HandlingMethodList: [],
      AlarmPolicyList: [],
      actionPolicyIndex: [],
      defaultSelectUserList: [],
      AndonList: [],
      IOList: [{
        value: 1020,
        text: this.$t('UI.触发IO')
      },
      {
        value: 1010,
        text: this.$t('UI.消息推送')
      }
      ],

      PolicyList: [{
        value: 1010,
        text: this.$t('UI.时间限制')
      }, {
        value: 1020,
        text: this.$t('UI.次数限制')
      }],
    }
  },

  components: { dialogParam, dialogTag, dialogUser },
  watch: {
    visible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      this.innerVisible = val
      if (val) {
        this.loading = false
        this.formDataAndon = {}
        this.actionMethodsIndex = -1
        this.HandlingMethodList = []
        this.AlarmPolicyList = []
        this.actionPolicyIndex = -1
        this.activeNameType = "first"
        this.InitData()
        this.$nextTick(function () {
          this.$refs.formAndon.resetFields();
          if (this.AlarmSourceType) {
            this.formDataAndon.AlarmSourceType = this.AlarmSourceType
          }
          if (this.AlarmSourceType == 1020) {//安灯报警
            this.formDataAndon.CompareMethod = 1010//安灯报警，默认传“仅一次”
            this.formDataAndon.Threshold = 1//安灯报警，默认传1
            if (this.ParamSource == 1010) {//设备的安灯报警,一个设备

            }
          }
          if (this.ParamSource) {
            this.formDataAndon.ParamSource = this.ParamSource
          }
          if (this.EqId) {
            this.formDataAndon.EqId = this.EqId
          }

        })

      }
    },
    // 如果内部有新值变化，更新外部visible
    innerVisible(val, oldVal) {
      if (val === oldVal) {
        return
      }

      this.$emit('update:visible', val)
    },
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    DigitalEntityParamTypeId: {
      default: ""
    },
    DigitalEntityId: {
      default: ""
    },
    EqId: {},
    AlarmSourceType: {},//:1010 参数报警，传ParamAlarmSetting ；1020 安灯报警，传AndonAlarmSetting ；1030 KPI指标，传KpiAlarmSetting
    ParamSource: {},//1010 设备；1020 仪表

  },
  created() { },
  computed: {},
  mounted() { },
  methods: {
    getTagNames(list) {
      if (!list) {
        return
      }
      let arr = list.map(a => {
        return a.TagFullName
      })
      if (arr.length > 0) {
        return arr.join(",")
      }
    },
    changeAndonType() {
      if (this.AlarmSourceType == 1020 && this.ParamSource == 1010 && this.formDataAndon.AndonTypeId) {//设备的安灯报警,一个设备同一个安灯类型只能设置一个报警
        this.getAndonList().then(() => {
          let arr = this.AndonList.filter(a => {
            return a.ParamSourceId == this.EqId && a.AndonTypeId == this.formDataAndon.AndonTypeId
          })
          if (arr.length > 0) {
            this.getDetail(arr[0].AlarmId)
          } else {
            this.HandlingMethodList = []
            this.AlarmPolicyList = []
            this.formDataAndon.EquipmentParamName = ""
            this.formDataAndon.ParamId = ""
            this.formDataAndon.AlarmId = 0
            this.formDataAndon.ParamAlarmSettingId = ""
          }
        })
      }
    },

    getAndonList() {
      let sortFilter = {}
      return new Promise(resolve => {
        this.$http.post("/api/Alarming/GetAndonAlarmSettingList", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.AndonList = result
            resolve()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    getDetail(AlarmId) {
      this.$http.get("/api/Alarming/GetAlarmById?id=" + AlarmId).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.formDataAndon = result
          if (this.formDataAndon.AlarmSourceType == 1010) {
            this.formDataAndon.EqId = this.formDataAndon.ParamAlarmSetting.ParamSourceId
            this.formDataAndon.ParamSource = this.formDataAndon.ParamAlarmSetting.ParamSource
            this.formDataAndon.EqName = this.formDataAndon.ParamAlarmSetting.ParamSourceName
            this.formDataAndon.ParamId = this.formDataAndon.ParamAlarmSetting.ParamId
            this.formDataAndon.EquipmentParamName = this.formDataAndon.ParamAlarmSetting.ParamName
            this.formDataAndon.CompareMethod = this.formDataAndon.ParamAlarmSetting.CompareMethod
            this.formDataAndon.Threshold = this.formDataAndon.ParamAlarmSetting.Threshold
            this.formDataAndon.ParamAlarmSettingId = this.formDataAndon.ParamAlarmSetting.ParamAlarmSettingId
          }
          if (this.formDataAndon.AlarmSourceType == 1020) {
            this.formDataAndon.EqId = this.formDataAndon.AndonAlarmSetting.ParamSourceId
            this.formDataAndon.ParamSource = this.formDataAndon.AndonAlarmSetting.ParamSource
            this.formDataAndon.EqName = this.formDataAndon.AndonAlarmSetting.ParamSourceName
            this.formDataAndon.ParamId = this.formDataAndon.AndonAlarmSetting.ParamId
            this.formDataAndon.EquipmentParamName = this.formDataAndon.AndonAlarmSetting.ParamName
            this.formDataAndon.CompareMethod = this.formDataAndon.AndonAlarmSetting.CompareMethod
            this.formDataAndon.Threshold = this.formDataAndon.AndonAlarmSetting.Threshold
            this.formDataAndon.AndonTypeId = this.formDataAndon.AndonAlarmSetting.AndonTypeId
            this.formDataAndon.AndonAlarmSettingId = this.formDataAndon.AndonAlarmSetting.AndonAlarmSettingId
          }
          this.HandlingMethodList = this.formDataAndon.AlarmHandler
          this.HandlingMethodList.forEach(item => {
            if (item.AlarmIoHandler) {
              item.TagId = item.AlarmIoHandler.TagId
              item.TagValue = item.AlarmIoHandler.TagValue
              item.TagName = item.AlarmIoHandler.TagName
              item.TagFullName = item.AlarmIoHandler.TagFullName
            }
            if (item.AlarmMsgHandler) {
              item.MsgTitleFormat = item.AlarmMsgHandler.MsgTitleFormat
              item.MsgContentFormat = item.AlarmMsgHandler.MsgContentFormat
              item.AlarmMsgToUser = item.AlarmMsgHandler.AlarmMsgToUser
            }
          })
          this.AlarmPolicyList = this.formDataAndon.AlarmPolicy
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    chooseParam(data) {
      if (data[0]) {
        this.formDataAndon.EquipmentParamName = data[0].ParamName
        this.formDataAndon.ParamId = data[0].ParamId
      }
    },
    InitData() {
      this.getAndonTypeList()
    },
    getAndonTypeList() {
      var doc = this;
      var url = "/api/Alarming/getAndonTypeList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.AndonTypeList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    showParam() {
      this.visibleParam = true
    },
    addMethod() {
      this.HandlingMethodList.push({})
    },
    addPolicy() {
      this.AlarmPolicyList.push({
        CrossRptPolicy: [],
        HaltExecPolicy: []
      })
    },
    deleteMethod(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.HandlingMethodList.splice(index, 1)
      });
    },
    deletePolicy(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.AlarmPolicyList.splice(index, 1)
      });

    },
    showTag(item, index) {

      // checkedTags
      //处理方式
      if (this.activeNameType == "first") {
        this.actionMethodsIndex = index
        this.visibleTag = true
        this.TagChoose = 1//单选点位
      } else {
        //报警策略
        this.actionPolicyIndex = index
        this.visibleTag = true
        this.TagChoose = 2//多选点位

      }
    },
    chooseTag(data) {
      //处理方式-单选
      if (this.activeNameType == "first") {
        if (data.length > 0) {
          this.HandlingMethodList[this.actionMethodsIndex].TagId = data[0].TagId
          this.HandlingMethodList[this.actionMethodsIndex].TagName = data[0].TagName
          this.HandlingMethodList[this.actionMethodsIndex].DeviceId = data[0].DeviceId
          this.HandlingMethodList[this.actionMethodsIndex].TagFullName = data[0].TagFullName
        }
      } else {
        //报警策略-多选
        let dataList = JSON.parse(JSON.stringify(data))
        this.AlarmPolicyList[this.actionPolicyIndex].HaltExecPolicy.forEach(a => {
          dataList.forEach(b => {
            if (a.TagId + '-' + a.DeviceId == b.TagId + '-' + b.DeviceId) {
              b.TagValue = a.TagValue ? a.TagValue : ""
            }
          })
        })
        let newArr = this.AlarmPolicyList[this.actionPolicyIndex].HaltExecPolicy.concat(dataList)
        let newArr1 = this.mergeObjectsByProperty(newArr, "TagId")
        this.AlarmPolicyList[this.actionPolicyIndex].HaltExecPolicy = newArr1
      }

    },
    //合并数组
    mergeObjectsByProperty(arr, key) {
      return arr.reduce((acc, obj) => {
        if (!acc.some(item => item[key] === obj[key])) {
          // 如果当前对象不在累积数组中，则添加它
          acc.push({ ...obj });
        } else {
          // 否则，找到对应的对象并更新它的属性
          const index = acc.findIndex(item => item[key] === obj[key]);
          acc[index] = { ...acc[index], ...obj }; // 合并对象属性
        }
        return acc;
      }, []);
    },
    deleteTag(index0, indexTag) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.AlarmPolicyList[index0].HaltExecPolicy.splice(indexTag, 1)

      });
    },
    closeTagUser(index0, indexUser) {
      //处理方式
      if (this.activeNameType == "first") {
        this.HandlingMethodList[index0].AlarmMsgToUser.splice(indexUser, 1)
      } else {
        //报警策略
        this.AlarmPolicyList[index0].CrossRptPolicy.splice(indexUser, 1)
      }
    },
    showUser(item, index) {
      //处理方式
      if (this.activeNameType == "first") {
        this.actionMethodsIndex = index
        if (item.AlarmMsgToUser) {
          this.defaultSelectUserList = item.AlarmMsgToUser
        } else {
          this.defaultSelectUserList = []
        }
      } else {
        //报警策略
        this.actionPolicyIndex = index
        if (item.CrossRptPolicy) {
          this.defaultSelectUserList = item.CrossRptPolicy
        } else {
          this.defaultSelectUserList = []
        }

      }
      this.visibleUser = true

    },
    chooseUser(list) {
      let list0 = []
      list.forEach(a => {
        list0.push({
          UserId: a.UserId,
          UserName: a.UserName,
          UserCode: a.UserCode,
        })
      })
      if (this.activeNameType == "first") { //处理方式  
        let array1 = this.HandlingMethodList[this.actionMethodsIndex].AlarmMsgToUser ? JSON.parse(JSON.stringify(this.HandlingMethodList[this.actionMethodsIndex].AlarmMsgToUser)) : []
        let array2 = list0
        let mergedArray = array1.concat(array2).filter((item, index, self) => self.map(i => i.UserId).indexOf(item.UserId) === index);
        this.HandlingMethodList[this.actionMethodsIndex].AlarmMsgToUser = mergedArray
      } else if (this.activeNameType == "second") { //报警策略
        let array1 = this.AlarmPolicyList[this.actionPolicyIndex].CrossRptPolicy ? JSON.parse(JSON.stringify(this.AlarmPolicyList[this.actionPolicyIndex].CrossRptPolicy)) : []
        let array2 = list0
        let mergedArray = array1.concat(array2).filter((item, index, self) => self.map(i => i.UserId).indexOf(item.UserId) === index);
        this.AlarmPolicyList[this.actionPolicyIndex].CrossRptPolicy = mergedArray

      }
    },
    getUserNames(item) {
      let arr = this.activeNameType == "first" ? item.AlarmMsgToUser : item.CrossRptPolicy
      if (arr) {
        let str = arr.map(a => {
          return a.UserName
        })
        return str.join(",")
      }
    },
    submitImport() {
      this.$refs.formAndon.validate().then(res => {
        //AlarmSourceType :1010 参数报警，传ParamAlarmSetting ；1020 安灯报警，传AndonAlarmSetting ；1030 KPI指标，传KpiAlarmSetting
        if (this.formDataAndon.AlarmSourceType == 1010) {
          let ParamAlarmSetting = {
            ParamAlarmSettingId: this.formDataAndon.ParamAlarmSettingId ? this.formDataAndon.ParamAlarmSettingId : 0,
            ParamSource: this.formDataAndon.ParamSource,
            ParamSourceId: this.formDataAndon.EqId,
            CompareMethod: this.formDataAndon.CompareMethod,
            Threshold: this.formDataAndon.Threshold,
            ParamId: this.formDataAndon.ParamId,
          }
          this.formDataAndon.ParamAlarmSetting = ParamAlarmSetting
        }
        if (this.formDataAndon.AlarmSourceType == 1020) {
          let AndonAlarmSetting = {
            AndonAlarmSettingId: this.formDataAndon.AndonAlarmSettingId,
            ParamSource: this.formDataAndon.ParamSource,
            ParamSourceId: this.formDataAndon.EqId,
            CompareMethod: this.formDataAndon.CompareMethod,
            Threshold: this.formDataAndon.Threshold ? this.formDataAndon.Threshold : 0,
            ParamId: this.formDataAndon.ParamId,
            AndonTypeId: this.formDataAndon.AndonTypeId,
          }
          this.formDataAndon.AndonAlarmSetting = AndonAlarmSetting
        }
        let formDataAndon = JSON.parse(JSON.stringify(this.formDataAndon))
        formDataAndon.AlarmType = 1010 //默认传“仅一次”
        formDataAndon.Memo = ""
        delete formDataAndon.ParamType
        delete formDataAndon.EqId
        delete formDataAndon.EqName
        delete formDataAndon.EquipmentParamName
        delete formDataAndon.ParamSource
        delete formDataAndon.ParamSourceId
        delete formDataAndon.CompareMethod
        delete formDataAndon.Threshold
        delete formDataAndon.CompareMethodThreshold
        delete formDataAndon.ParamId
        delete formDataAndon.AndonTypeId
        let arrAlarmHandler = []
        for (let i = 0; i < this.HandlingMethodList.length; i++) {
          if (!this.HandlingMethodList[i].AlarmHandlerType) {
            this.$message.warning(this.$t('UI.请选择触发类型'))

            return
          }
          if (this.HandlingMethodList[i].AlarmHandlerType == 1020) { //触发IO
            if (!this.HandlingMethodList[i].TagId) {
              this.$message.warning(this.$t('UI.请选择处理方式的触发IO点位'))
              return
            }
            if (!this.HandlingMethodList[i].TagValue) {
              this.$message.warning(this.$t('UI.请填写处理方式的IO值写入设定'))
              return
            }

            let obj = {
              AlarmHandlerType: this.HandlingMethodList[i].AlarmHandlerType,
              Memo: "",
              AlarmHandlerName: "",
              AlarmIoHandler: {
                TagId: this.HandlingMethodList[i].TagId,
                TagValue: this.HandlingMethodList[i].TagValue
              }
            }
            arrAlarmHandler.push(obj)
          }

          if (this.HandlingMethodList[i].AlarmHandlerType == 1010) { //消息推送
            if (!this.HandlingMethodList[i].MsgTitleFormat) {
              this.$message.warning(this.$t('UI.请填写处理方式为消息推送的标题'))
              return
            }
            if (!this.HandlingMethodList[i].MsgContentFormat) {
              this.$message.warning(this.$t('UI.请填写处理方式为消息推送的内容'))
              return
            }
            let obj = {
              AlarmHandlerType: this.HandlingMethodList[i].AlarmHandlerType,
              Memo: "",
              AlarmHandlerName: "",
              AlarmMsgHandler: {
                MsgType: 1010, //先写死1010
                MsgGrade: 1010, //先写死1010
                MsgBizTypeId: 1010, //先写死1010
                MsgTitleFormat: this.HandlingMethodList[i].MsgTitleFormat,
                MsgContentFormat: this.HandlingMethodList[i].MsgContentFormat,
                AlarmMsgToUser: this.HandlingMethodList[i].AlarmMsgToUser

              }
            }
            arrAlarmHandler.push(obj)
          }
        }
        formDataAndon.AlarmHandler = arrAlarmHandler
        for (let i = 0; i < this.AlarmPolicyList.length; i++) {
          if (!this.AlarmPolicyList[i].TriggerType) {
            this.$message.warning(this.$t('UI.请选择报警策略限制类型'))
            return
          }
          if (!this.AlarmPolicyList[i].TriggerThreshold) {
            this.$message.warning(this.$t('UI.请填写报警策略上限值'))
            return
          }
          for (let j = 0; j < this.AlarmPolicyList[i].HaltExecPolicy.length; j++) {
            if (!this.AlarmPolicyList[i].HaltExecPolicy[j].TagValue) {
              this.$message.warning(this.$t('UI.请填写报警策略IO值'))
              return
            }
          }
        }
        formDataAndon.AlarmPolicy = this.AlarmPolicyList
        this.$emit("saveParamSet", formDataAndon)

      })
    }
  },
}
</script>

<style scoped>
>>> .dialog-mini-paramset {
  width: 30% !important;
}
.item-container {
  position: relative;
}
.item-container:after {
  position: absolute;
  content: "";
  left: 0;
  right: 0;
  bottom: 6px;
  height: 1px;
  border-bottom: 1px solid #f0f0f0;
}
>>> .el-tag--small {
  height: 28px;
  padding: 0px 10px;
  margin-right: 5px;
  margin-top: 5px;
}
>>> .el-tag .el-tag__close {
  text-align: center;
  line-height: 15px;
}
</style>
