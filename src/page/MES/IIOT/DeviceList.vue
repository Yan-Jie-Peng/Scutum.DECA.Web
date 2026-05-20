<template>
  <div v-dialogDrag style="height:100%">
    <div style="display:flex;justify-content:center">
      <div style="width:400px">
        <div class="t-search-box">
          <div class="t-search-input-box t-search-input-box-2-btn ">
            <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.Ctl_Device_Add_Title')}}</el-button>
          </div>
        </div>
        <div class="table-main" :style="{ height: $store.state.maxTableHeight - 6 + 'px' }">
          <el-table :height="$store.state.maxTableHeight - 6" :data="EquipmentList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loadingTable" :row-style="rowStyle" @row-click="ClickItem" default-expand-all>
            <el-table-column prop="DeviceName" :label="$t('UI.Ctl_Device_DeviceName_Title')"> </el-table-column>
            <el-table-column prop="DeviceTypeName" :label="$t('UI.Ctl_Device_DeviceType_Title')">
            </el-table-column>
            <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="120" align="center">
              <template #default="scope">
                <el-tooltip :content="$t('UI.Ctl_Device_Edit_Title')" placement="top">
                  <el-button circle class="itemBtn" icon="el-icon-edit-outline" @click.stop="handleEdit(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.Ctl_Device_Delete_Title')" placement="top">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click.stop="handleDelete(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <div style="width:calc(100% - 400px);padding-left:16px;box-sizing:border-box">
        <div v-for="item,index in EquipmentList" :key="index+'----'" style="position:relative">
          <el-tabs v-model="item.activeName" v-if="DeviceId==item.DeviceId" @tab-click="clickTab(item)">
            <el-tab-pane :label="item0.DisplayName" :name="item0.EnumString" v-for="item0,index0 in TagTypeList" :key="index0+'-----'">
              <DeviceTagList :DeviceTagType="item0.EnumValue" v-if="tabClicks.indexOf(item0.EnumString)>-1" :DeviceTagTypeValue="item0.EnumString" :DeviceId="item.DeviceId" :ref="item.DeviceId+'-'+item.activeName" :ValueTypeList="ValueTypeList" :ParamTypeList="ParamTypeList"> </DeviceTagList>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>

    <!-- 弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.Ctl_Device_Title')" v-model="editVisibleEquipment1" :close-on-click-modal="false">
      <el-form ref="formDataEquipment1" :model="formDataEquipment1" label-width="150px" :rules="ruleFormEquipment1" v-loading="loadingEditSheBei">
        <!-- 上一步 -->
        <el-row :gutter="10" v-if="EquipmentAddStep==1">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_DeviceType_Title') + ':'" prop="DeviceTypeId">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" filterable clearable v-model="formDataEquipment1.DeviceTypeId" @change="changeDeviceType">
                <el-option v-for="(item, index) in DeviceTypeList" :key="index" :value="item.DeviceTypeId" :label="item.DeviceTypeName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_DeviceName_Title') + ':'" prop="DeviceName">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.DeviceName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="设备模型:" prop="DeviceModel">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.DeviceModel">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_DeviceSN_Title') + ':'" prop="DeviceSn">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.DeviceSn">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_IsEnable_Title') + ':'" prop="IsEnable">
              <el-switch v-model="formDataEquipment1.IsEnable"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'" prop="Memo">
              <el-input :placeholder="$t('UI.Ctl_InputMemo_Title')" v-model="formDataEquipment1.Memo" type="textarea" :autosize="{minRows:3}"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 下一步 （OpcUa）-->
        <el-row :gutter="10" v-if="EquipmentAddStep==2&&EquipmentAddType=='OpcUa'">
          <!-- <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_EndpointUrl_Title') + ':'" prop="OpcUaDevice.EndpointUrl">
              <el-input :placeholder="$t('UI.Ctl_Device_Example_Title')+'：opc.tcp://127.0.0.1:4840'" v-model="formDataEquipment1.OpcUaDevice.EndpointUrl">
              </el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_DeviceIPAddress_Title') + ':'" prop="OpcUaDevice.EndpointUrl1">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.OpcUaDevice.EndpointUrl1">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_DevicePort_Title') + ':'" prop="OpcUaDevice.EndpointUrl2">
              <el-input :controls="false" :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.OpcUaDevice.EndpointUrl2">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_UserName_Title') + ':'" prop="OpcUaDevice.UserName">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.OpcUaDevice.UserName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_Password_Title') + ':'" prop="OpcUaDevice.Password">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.OpcUaDevice.Password">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="消息加密方式:" prop="OpcUaDevice.SecurityMode">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formDataEquipment1.OpcUaDevice.SecurityMode">
                <el-option v-for="(item, index) in SecurityModeList" :key="index" :value="item.Key" :label="item.Description">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="认证方式:" prop="OpcUaDevice.AuthMode">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formDataEquipment1.OpcUaDevice.AuthMode">
                <el-option v-for="(item, index) in AuthModeList" :key="index" :value="item.Key" :label="item.Description">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="证书文件:" prop="OpcUaDevice.CertificateFile">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.OpcUaDevice.CertificateFile">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="私钥文件:" prop="OpcUaDevice.PrivateKeyFile">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.OpcUaDevice.PrivateKeyFile">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="每次读取最大节点数:" prop="OpcUaDevice.MaxNodesPerRead">
              <el-input-number :min="0" :controls="false" v-model="formDataEquipment1.OpcUaDevice.MaxNodesPerRead">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="启用订阅:" prop="EnableSubscription">
              <el-switch v-model="formDataEquipment1.EnableSubscription"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="发布间隔:" prop="OpcUaDevice.PublishingInterval">
              <el-input-number :min="0" :controls="false" v-model="formDataEquipment1.OpcUaDevice.PublishingInterval">
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 下一步 （ModbusTcp）-->
        <el-row :gutter="10" v-if="EquipmentAddStep==2&&(EquipmentAddType=='ModbusTcp')">
          <el-col :span="24">
            <el-form-item label="站号:" prop="ModbusTcpDevice.Station">
              <el-input-number :min="0" :controls="false" v-model="formDataEquipment1.ModbusTcpDevice.Station">
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 下一步 （ModbusRtu）-->
        <el-row :gutter="10" v-if="EquipmentAddStep==2&&(EquipmentAddType=='ModbusRtu')">
          <el-col :span="24">
            <el-form-item label="DtuId:" prop="ModbusRtuDevice.DtuId">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.ModbusRtuDevice.DtuId">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="站号:" prop="ModbusRtuDevice.Station">
              <el-input-number :min="0" :controls="false" v-model="formDataEquipment1.ModbusRtuDevice.Station">
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 下一步 （Mqtt）-->
        <el-row :gutter="10" v-if="EquipmentAddStep==2&&EquipmentAddType=='Mqtt'">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_UserName_Title') + ':'" prop="MqttDevice.UserName">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.MqttDevice.UserName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Device_Password_Title') + ':'" prop="MqttDevice.Password">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataEquipment1.MqttDevice.Password">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <!-- //第一步的时候 -->
          <span v-show="EquipmentAddStep==1">
            <el-button @click="editVisibleEquipment1 = false" class="dialog-footer-cancel">{{$t('UI.Func_Cancel_Title')}}</el-button>
            <el-button type="info" @click="saveEditEquipmentNext" class="dialog-footer-sure">{{$t('UI.Func_Next_Title')}}</el-button>
          </span>
          <!-- 第二步的时候 -->
          <span v-show="EquipmentAddStep==2">
            <el-button @click="editVisibleEquipment1 = false" class="dialog-footer-cancel">{{$t('UI.Func_Cancel_Title')}}</el-button>
            <el-button type="info" @click="EquipmentAddStep=1" class="dialog-footer-sure">{{$t('UI.Func_Previous_Title')}}</el-button>
            <el-button type="info" @click="saveEditEquipment1" :loading="edit_loading" class="dialog-footer-sure">{{$t('UI.Func_Save_Title')}}</el-button>
          </span>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script>
import DeviceTagList from "./DeviceTagList"
export default {
  name: "",
  data() {
    return {
      suffix: 'IOT.DataLink.',
      clickActive: "",
      edit_loading: false,
      importVisible: false,
      tabClicks: ["IO"],
      optionData0: [
      ],
      searchData: {
        optionValue: "", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      loadingTable: false,
      loadingEditSheBei: false,
      activeName: "IO",
      EquipmentList: [],
      EquipmentAddStep: 1,
      EquipmentAddType: '',//OpcUa和Modbus两种
      formDataEquipment1: { Device: {} },
      ruleFormEquipment1: {//添加设备（Modbus TCP/IP）
        "DeviceTypeId": [
          { required: true, message: this.$t('UI.Msg_Device_DeviceType'), trigger: "change" },
        ],
        "DeviceName": [
          { required: true, message: this.$t('UI.Msg_Device_DeviceName'), trigger: "change" },
        ],
        "OpcUaDevice.EndpointUrl1": [
          { required: true, message: this.$t('UI.Msg_Device_DeviceIPAddress'), trigger: "change" },
        ],
        "OpcUaDevice.EndpointUrl2": [
          { required: true, message: this.$t('UI.Msg_Device_DevicePort'), trigger: "change" },
        ],
        "OpcUaDevice.SecurityMode": [
          { required: true, message: "请选择消息加密方式", trigger: "change" },
        ],
        "OpcUaDevice.AuthMode": [
          { required: true, message: "请选择认证方式", trigger: "change" },
        ],
      },
      editVisibleEquipment1: false,
      DeviceId: '',
      uploadExcelLoading: false,
      loadingExcel: false,
      activeDevice: "",
      activeExcelName: "IO",
    };
  },
  props: ["ChannelId", "ChannelTypeId", "ChannelList", "DeviceTypeList", "TagTypeList", "ValueTypeList", "ParamTypeList", "SecurityModeList", "AuthModeList"],
  created() { },
  components: { DeviceTagList },
  computed: {},
  mounted() {
    this.InitData();
  },
  watch: {},
  methods: {
    changeDeviceType() {
      this.EquipmentAddType = ""
      let arr = this.DeviceTypeList.filter(a => { return a.DeviceTypeId == this.formDataEquipment1.DeviceTypeId })
      if (arr.length > 0) {
        if (arr[0].CommPortocol == "1010") {
          this.EquipmentAddType = "OpcUa"
        }
        if (arr[0].CommPortocol == "1020") {
          this.EquipmentAddType = "Mqtt"
        }
        if (arr[0].CommPortocol == "1030") {
          this.EquipmentAddType = "ModbusTcp"
        }
        if (arr[0].CommPortocol == "1040") {
          this.EquipmentAddType = "ModbusRtu"
        }
      }
    },
    clickTab(item) {
      this.clickActive = item
      this.$nextTick(function () {
        if (this.tabClicks.indexOf(item.activeName) == -1) {
          this.tabClicks.push(item.activeName)
        }

      })
    },
    rowStyle(row, rowIndex) {
      if (this.DeviceId == row.row.DeviceId) {
        return 'background:rgb(122 116 172 / 30%)!important'
      }
    },
    //点击设备加载点位
    ClickItem(item) {
      if (item.DeviceId != this.DeviceId) {
        item.activeName = "IO"
        this.tabClicks = ["IO"]
        this.$nextTick(() => {
          this.DeviceId = item.DeviceId;
        })
      }
    },
    InitData(n) {
      let url = '/api/Iot/GetDeviceList';
      var sortFilter = {}
      let filters = [
        {
          fieldName: 'ChannelId',
          operator: 'equals',
          FieldValues: [this.ChannelId]
        }
      ];
      this.loadingTable = true
      this.EquipmentList = []
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loadingTable = false
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.EquipmentList = result
          this.EquipmentList.forEach(item => {
            item.activeName = "IO"
          })
          if (n == 0 || this.DeviceId == "") {
            this.DeviceId = result.length > 0 ? result[0].DeviceId : ""
          }
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    // 设备下一步
    saveEditEquipmentNext() {
      this.$refs["formDataEquipment1"].validate((valid) => {
        if (valid) {
          this.EquipmentAddStep = 2
        }
      })
    },
    // 保存设备（Modbus TCP/IP）
    saveEditEquipment1() {
      this.$refs["formDataEquipment1"].validate((valid) => {
        if (valid) {
          this.edit_loading = true
          let formDataEquipment1 = JSON.parse(JSON.stringify(this.formDataEquipment1))
          let lang = localStorage.lang == 'en' ? 'en' : 'zh-CN'
          let url = this.formDataEquipment1.DeviceId ? '/api/Iot/UpdateDevice?language=' + lang : '/api/Iot/CreateDevice?language=' + lang
          if (this.EquipmentAddType == 'ModbusTcp') {
            formDataEquipment1.OpcUaDevice = {}
            formDataEquipment1.ModbusRtuDevice = {}
            formDataEquipment1.MqttDevice = {}
          } else if (this.EquipmentAddType == 'OpcUa') {
            formDataEquipment1.OpcUaDevice.EndpointUrl = "opc.tcp://" + formDataEquipment1.OpcUaDevice.EndpointUrl1 + ":" + formDataEquipment1.OpcUaDevice.EndpointUrl2
            formDataEquipment1.ModbusTcpDevice = {}
            formDataEquipment1.ModbusRtuDevice = {}
            formDataEquipment1.MqttDevice = {}
          } else if (this.EquipmentAddType == 'Mqtt') {
            formDataEquipment1.OpcUaDevice = {}
            formDataEquipment1.ModbusTcpDevice = {}
            formDataEquipment1.ModbusRtuDevice = {}
          } else if (this.EquipmentAddType == 'ModbusRtu') {
            formDataEquipment1.OpcUaDevice = {}
            formDataEquipment1.ModbusTcpDevice = {}
            formDataEquipment1.MqttDevice = {}
          }
          this.$http.post(url, JSON.stringify(formDataEquipment1)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              this.$message.success(this.$t("UI.Msg_System_Success"))
              this.editVisibleEquipment1 = false
              this.InitData()
            } else {
              this.$message.error(this.resMessage(res))
            }
          })
        }
      })
    },
    handleDelete(index, row) {
      let doc = this;
      this.$confirm(this.$t("UI.Msg_Device_Delete"), this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning'
      }).then(() => {
        var url = "/api/Iot/DeleteDeviceById?id=" + row.DeviceId
        doc.$http.post(url).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            if (row.DeviceId == this.DeviceId) {
              doc.InitData(0);
            } else {
              doc.InitData();
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    handleAdd() {
      this.edit_loading = false
      this.editVisibleEquipment1 = true
      this.EquipmentAddStep = 1
      this.EquipmentAddType = ""
      this.formDataEquipment1 = {
        ChannelId: this.ChannelId,
        ChannelTypeId: this.ChannelTypeId,
        DeviceTypeId: "",
        DeviceModel: "",
        DeviceName: "",
        Manufacturer: "",
        DeviceSn: "",
        Memo: "",
        OpcUaDevice: {
          EndpointUrl: "",
          EndpointUrl1: "",
          EndpointUrl2: "",
          Password: "",
          UserName: "",
          CertificateFile: "",
          PrivateKeyFile: ""
        },
        MqttDevice: {
          Password: "",
          UserName: "",
        },
        ModbusRtuDevice: {
          DtuId: ""
        },
        ModbusTcpDevice: {
        }
      };
      this.$nextTick(function () {
        this.$refs.formDataEquipment1.resetFields();
      });
    },
    //编辑
    handleEdit(index, row) {
      this.loadingEditSheBei = true
      this.editVisibleEquipment1 = true
      this.edit_loading = false
      this.EquipmentAddStep = 1
      this.EquipmentAddType = ""
      this.$nextTick(function () {
        this.$http.post("/api/Iot/GetDeviceById?id=" + row.DeviceId).then(res => {
          this.loadingEditSheBei = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            let arr = this.DeviceTypeList.filter(a => { return a.DeviceTypeId == result.DeviceTypeId })
            if (arr.length > 0) {
              if (arr[0].CommPortocol == "1010") {
                this.EquipmentAddType = "OpcUa"
              }
              if (arr[0].CommPortocol == "1020") {
                this.EquipmentAddType = "Mqtt"
              }
              if (arr[0].CommPortocol == "1030") {
                this.EquipmentAddType = "ModbusTcp"
              }
              if (arr[0].CommPortocol == "1040") {
                this.EquipmentAddType = "ModbusRtu"
              }
            }
            if (!result.OpcUaDevice) {
              result.OpcUaDevice = {
                EndpointUrl: "",
                EndpointUrl1: "",
                EndpointUrl2: "",
                Password: "",
                UserName: "",
                CertificateFile: "",
                PrivateKeyFile: ""
              }
            }
            if (!result.MqttDevice) {
              result.MqttDevice = {
                Password: "",
                UserName: "",
              }
            }
            if (!result.ModbusRtuDevice) {
              result.ModbusRtuDevice = {
                DtuId: ""
              }
            }
            if (!result.ModbusTcpDevice) {
              result.ModbusTcpDevice = {}
            }
            if (this.EquipmentAddType == "OpcUa" && result.OpcUaDevice && result.OpcUaDevice.EndpointUrl) {
              let str1 = result.OpcUaDevice.EndpointUrl.split("//")
              if (str1[1]) {
                let str2 = str1[1].split(":")
                if (str2[0]) {
                  result.OpcUaDevice.EndpointUrl1 = str2[0]
                }
                if (str2[1]) {
                  result.OpcUaDevice.EndpointUrl2 = str2[1]
                }
              }
            }
            this.formDataEquipment1 = result
          } else {
            this.$message.error(res.messgae)
          }
        })
      });
    },
  }
};
</script>
<style scoped>
.description {
  padding: 10px 0;
}
>>> .el-descriptions--small td {
  width: 25%;
  border-bottom: none;
}
.number-suffix {
  position: absolute;
  right: 8px;
  top: 0;
  color: #999;
}
.setBtn {
  position: absolute;
  right: 0px;
  top: 0px;
  font-size: 24px !important;
  cursor: pointer;
}
.s-icon-file-excel {
  font-size: 23px;
  color: #333333;
}
</style>
