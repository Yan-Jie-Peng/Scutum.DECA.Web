<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar title="通道列表" v-model:quickValue="ChannelName" quick-placeholder="通道名称" :show-query="false" @quick-apply="refershChannel" @quick-blur="refershChannel" @refresh="refershChannel">
          </SearchToolbar>
          <el-tree class="custom-tree" ref="tree" :indent="0" :data="treeData" :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'250px',height:$store.state.maxTableHeight + 48 + 'px','box-sizing':'border-box','overflow-y':'auto','margin-top':'10px'}" node-key="id" :current-node-key="currentNodeKey" @node-click="clickNode">
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span class="label-con">
                  <i :class="{
                'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0), // 节点收缩且有子节点
                'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0), // 节点展开且有子节点
                'tree-node-icon ': true
              }" @click.stop="clickIcon(node)" />
                  <span class="tree-node-label" v-if="node.level==1">{{ node.data.DisplayName }} ({{node.data.children.length}})</span>
                  <span class="tree-node-label" v-else-if="node.level==2">{{ node.data.ChannelName }}</span>
                  <span class="tree-node-label" v-else-if="node.level==3">{{ node.data.DeviceName }}</span>
                  <span class="tree-node-label" v-else-if="node.level==4">{{ node.data.DisplayName }}</span>
                </span>
                <span class="btn-con" v-if="node.level==1">
                  <el-button icon='el-icon-plus' size="small" @click.stop="handleAdd('Channel',node)" :disabled="DisabledBtn(suffix+'Add')"></el-button>
                </span>
                <span class="btn-con" v-if="node.level==2">
                  <el-button icon='el-icon-plus' size="small" @click.stop="handleAdd('Device',node)" :disabled="DisabledBtn(suffix+'Add')"></el-button>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="right-panel">
          <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm" v-if="operationType=='Channel'">
            <div class="right-title">
              <div class="title" v-if="!formData.ChannelId">添加通道</div>
              <div class="title" v-else>编辑通道</div>
              <el-button text @click="handleDelete('Channel')" :disabled="DisabledBtn(suffix+'Delete')" v-if="formData.ChannelId">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
            </div>
            <el-row :style="{width:'500px',margin:'auto','max-height':$store.state.maxTableHeight + 48 + 'px'}">
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Channel_ChannelName_Title') + ':'" prop="ChannelName">
                  <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.ChannelName">
                  </el-input>
                </el-form-item>
              </el-col>
              <!-- Serial -->
              <template v-if="formData.ChannelType==1010">
                <el-col :span="24">
                  <el-form-item label="端口:" prop="SerialChannel.PortName">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.SerialChannel.PortName">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="波特率:" prop="SerialChannel.BaudRate">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.SerialChannel.BaudRate">
                    </el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="奇偶校验:" prop="SerialChannel.Parity">
                    <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.SerialChannel.Parity">
                      <el-option v-for="(item, index) in ParityList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="数据位:" prop="SerialChannel.DataBits">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.SerialChannel.DataBits">
                    </el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="停止位:" prop="SerialChannel.StopBits">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.SerialChannel.StopBits">
                    </el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="Handshake:" prop="SerialChannel.Handshake">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.SerialChannel.Handshake">
                    </el-input-number>
                  </el-form-item>
                </el-col>
              </template>
              <!-- Tcpip -->
              <template v-if="formData.ChannelType==1020">
                <el-col :span="24">
                  <el-form-item label="IP:" prop="TcpipChannel.IPAddress">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.TcpipChannel.IPAddress">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="端口:" prop="TcpipChannel.Port">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.TcpipChannel.Port">
                    </el-input-number>
                  </el-form-item>
                </el-col>
              </template>
              <!-- <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Channel_ChannelType_Title') + ':'" prop="ChannelType">
                  <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ChannelType" :disabled="!TypeEdit">
                    <el-option v-for="(item, index) in ChannelTypeList" :key="index" :value="item.RawValue" :label="item.DisplayName">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col> -->
              <el-col :span="24">
                <el-form-item label="扫描类型:" prop="ScanType">
                  <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ScanType">
                    <el-option v-for="(item, index) in ScanTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="扫描间隔:" prop="ScanInterval">
                  <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.ScanInterval">
                  </el-input-number>
                  <div class="number-suffix">ms</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="超时间隔:" prop="TimeoutInterval">
                  <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.TimeoutInterval">
                  </el-input-number>
                  <div class="number-suffix">ms</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="重试次数:" prop="RetryTimes">
                  <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.RetryTimes">
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="自动恢复间隔:" prop="AutoRecoveryInterval">
                  <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.AutoRecoveryInterval">
                  </el-input-number>
                  <div class="number-suffix">ms</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'" prop="Memo">
                  <el-input :placeholder="$t('UI.Ctl_InputMemo_Title')" v-model="formData.Memo" type="textarea" :autosize="{minRows:3}"></el-input>
                </el-form-item>
              </el-col>
              <div style="width:100%;text-align:right;padding-top:20px" v-if="!DisabledBtn(suffix+'Edit')">
                <el-button type="info" @click="handleSave" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
                <el-button @click="operationType = ''" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
              </div>
            </el-row>
          </el-form>
          <el-form ref="formData" :model="formData" label-width="150px" :rules="ruleForm" v-if="operationType=='Device'">
            <div class="right-title">
              <div class="title" v-if="!formData.DeviceId">添加设备</div>
              <div class="title" v-else>编辑设备</div>
              <el-button text @click="handleDelete('Device')" :disabled="DisabledBtn(suffix+'Delete')" v-if="formData.DeviceId">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
            </div>
            <el-row :style="{width:'500px',margin:'auto','overflow-y':'scroll','max-height':$store.state.maxTableHeight + 48 + 'px' }">
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Device_DeviceName_Title') + ':'" prop="DeviceName">
                  <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.DeviceName">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Device_DeviceType_Title') + ':'" prop="DeviceTypeId">
                  <el-select :placeholder="$t('UI.Ctl_Select_Title')" filterable clearable v-model="formData.DeviceTypeId" @change="changeDeviceType" :disabled="formData.DeviceId">
                    <el-option v-for="(item, index) in DeviceTypeList" :key="index" :value="item.DeviceTypeId" :label="item.DeviceTypeName">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="通信协议:" prop="CommPortocolLabel">
                  <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.CommPortocolLabel" disabled>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="设备型号:" prop="DeviceModel">
                  <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.DeviceModel">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Device_DeviceSN_Title') + ':'" prop="DeviceSn">
                  <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.DeviceSn">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Device_IsEnable_Title') + ':'" prop="IsEnable">
                  <el-switch v-model="formData.IsEnable"></el-switch>
                </el-form-item>
              </el-col>
              <!-- OpcUa -->
              <template v-if="formData.CommPortocol==1010">
                <el-col :span="24">
                  <el-form-item label="启用URL:" prop="OpcUaDevice.EnableEndpointUrl">
                    <el-switch v-model="formData.OpcUaDevice.EnableEndpointUrl"></el-switch>
                  </el-form-item>
                  <el-form-item label="URL:" prop="OpcUaDevice.EndpointUrl">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.OpcUaDevice.EndpointUrl">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.Ctl_Device_UserName_Title') + ':'" prop="OpcUaDevice.UserName">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.OpcUaDevice.UserName">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.Ctl_Device_Password_Title') + ':'" prop="OpcUaDevice.Password">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.OpcUaDevice.Password">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="消息加密方式:" prop="OpcUaDevice.SecurityMode">
                    <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.OpcUaDevice.SecurityMode">
                      <el-option v-for="(item, index) in SecurityModeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="认证方式:" prop="OpcUaDevice.AuthMode">
                    <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.OpcUaDevice.AuthMode">
                      <el-option v-for="(item, index) in AuthModeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="证书文件:" prop="OpcUaDevice.CertificateFile">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.OpcUaDevice.CertificateFile">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="私钥文件:" prop="OpcUaDevice.PrivateKeyFile">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.OpcUaDevice.PrivateKeyFile">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="每次读取最大节点数:" prop="OpcUaDevice.MaxNodesPerRead">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.OpcUaDevice.MaxNodesPerRead">
                    </el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="启用订阅:" prop="OpcUaDevice.EnableSubscription">
                    <el-switch v-model="formData.OpcUaDevice.EnableSubscription"></el-switch>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="发布间隔:" prop="OpcUaDevice.PublishingInterval">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.OpcUaDevice.PublishingInterval">
                    </el-input-number>
                  </el-form-item>
                </el-col>
              </template>
              <!-- Mqtt -->
              <template v-if="formData.CommPortocol==1020">
                <el-col :span="24">
                  <el-form-item :label="$t('UI.Ctl_Device_UserName_Title') + ':'" prop="MqttDevice.UserName">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.MqttDevice.UserName">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.Ctl_Device_Password_Title') + ':'" prop="MqttDevice.Password">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.MqttDevice.Password">
                    </el-input>
                  </el-form-item>
                </el-col>
              </template>
              <!-- ModbusTcp -->
              <template v-if="formData.CommPortocol==1030">
                <el-col :span="24">
                  <el-form-item label="站号:" prop="ModbusTcpDevice.Station">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.ModbusTcpDevice.Station">
                    </el-input-number>
                  </el-form-item>
                </el-col>
              </template>
              <!-- ModbusRtu -->
              <template v-if="formData.CommPortocol==1040">
                <el-col :span="24">
                  <el-form-item label="DtuId:" prop="ModbusRtuDevice.DtuId">
                    <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.ModbusRtuDevice.DtuId">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="站号:" prop="ModbusRtuDevice.Station">
                    <el-input-number :min="0" :controls="false" :placeholder="$t('UI.Ctl_InputNumber_Title')" v-model="formData.ModbusRtuDevice.Station">
                    </el-input-number>
                  </el-form-item>
                </el-col>
              </template>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'" prop="Memo">
                  <el-input :placeholder="$t('UI.Ctl_InputMemo_Title')" v-model="formData.Memo" type="textarea" :autosize="{minRows:3}"></el-input>
                </el-form-item>
              </el-col>
              <div style="width:100%;text-align:right;padding-top:20px" v-if="!DisabledBtn(suffix+'Edit')">
                <el-button type="info" @click="handleSave" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
                <el-button @click="operationType = ''" class=" dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
              </div>
            </el-row>
          </el-form>
          <div v-if="operationType=='Tag'">
            <DeviceTagList :DeviceTagType="DeviceTagType" v-if="operationType=='Tag'" :DeviceTagTypeValue="DeviceTagTypeValue" :DeviceId="DeviceId" :ValueTypeList="ValueTypeList" :TagTypeList="TagTypeList" :RwTypeList="RwTypeList" :CalcMethodList="CalcMethodList" :UploadMethodList="UploadMethodList" :CommPortocol="CommPortocol"> </DeviceTagList>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import DeviceTagList from "./DeviceTagList"
export default {
  name: 'DataCollection',
  data() {
    return {
      suffix: 'IOT.DataLink.',
      tabClicks: ["0"],
      loading: true,
      activeName: "0",
      ChannelList: [],
      editVisible: false,
      showSetting: false,
      listVisible: true,
      edit_loading: false,
      formData: {},
      ruleForm: {
        ChannelName: [
          { required: true, message: this.$t("UI.Msg_Channel_ChannelName"), trigger: "change" },
        ],
        ChannelType: [
          { required: true, message: this.$t("UI.Msg_Channel_ChannelType"), trigger: "change" },
        ],
        ScanType: [
          { required: true, message: "请选择扫描类型", trigger: "change" },
        ],
        "SerialChannel.PortName": [
          { required: true, message: "请输入端口", trigger: "change" },
        ],
        "SerialChannel.BaudRate": [
          { required: true, message: "请输入波特率", trigger: "change" },
        ],
        "SerialChannel.Parity": [
          { required: true, message: "请选择奇偶校验", trigger: "change" },
        ],
        "SerialChannel.DataBits": [
          { required: true, message: "请输入数据位", trigger: "change" },
        ],
        "SerialChannel.StopBits": [
          { required: true, message: "请输入停止位", trigger: "change" },
        ],
        "TcpipChannel.IPAddress": [
          { required: true, message: "请输入IP", trigger: "change" },
        ],
        "TcpipChannel.Port": [
          { required: true, message: "请输入端口", trigger: "change" },
        ],

        "DeviceTypeId": [
          { required: true, message: this.$t('UI.Msg_Device_DeviceType'), trigger: "change" },
        ],
        "DeviceName": [
          { required: true, message: this.$t('UI.Msg_Device_DeviceName'), trigger: "change" },
        ],
        "OpcUaDevice.EndpointUrl": [
          { required: true, message: this.$t('UI.Msg_Device_DeviceIPAddress'), trigger: "change" },
        ],
        "OpcUaDevice.SecurityMode": [
          { required: true, message: "请输入URL", trigger: "change" },
        ],
        "OpcUaDevice.AuthMode": [
          { required: true, message: "请选择认证方式", trigger: "change" },
        ],
      },
      DeviceTypeList: [],
      ValueTypeList: [],
      RwTypeList: [],
      TagTypeList: [],
      CalcMethodList: [],
      UploadMethodList: [],
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      ChannelTypeList: [],
      ScanTypeList: [],
      AddStep: 1,
      ParityList: [],
      SecurityModeList: [],
      AuthModeList: [],
      CommPortocolList: [],
      DeviceList: [],
      treeData: [],
      currentNodeKey: "",
      clickType: "",
      clickId: "",
      operationType: "",
      formData: {},
      DeviceId: "",
      DeviceTagType: "",
      DeviceTagTypeValue: "",
      ChannelName: "",
      CommPortocol: ""
    }
  },
  created() { },
  components: { DeviceTagList },
  mounted() {
    this.getChannel()
    this.getChannelType()
    this.getScanType()
    // this.getDeviceType();
    this.getTagType()
    this.getValueType()
    this.getRwType()
    this.getCalcMethod()
    this.getUploadMethod()
    this.getSecurityMode()
    this.getAuthMode()
    this.getCommPortocol()
    this.getParity()
    this.getData()
  },
  methods: {
    changeDeviceType() {
      this.formData.CommPortocolLabel = ""
      let arr = this.DeviceTypeList.filter(a => { return a.DeviceTypeId == this.formData.DeviceTypeId })
      if (arr.length > 0) {
        this.formData.CommPortocol = arr[0].CommPortocol
        let arr1 = this.CommPortocolList.filter(a => { return a.EnumValue == arr[0].CommPortocol })
        if (arr1.length > 0) {
          this.formData.CommPortocolLabel = arr1[0].DisplayName
        }
      }
    },
    handleAdd(type, node) {
      this.edit_loading = false
      this.operationType = type
      this.$nextTick(function () {
        if (type == "Channel") {
          this.formData = {
            ChannelType: node.data.EnumValue,
            ChannelName: '',
            ScanInterval: 1000,
            TimeoutInterval: 3000,
            RetryTimes: 3,
            AutoRecoveryInterval: 10000,
            Memo: '',
            SerialChannel: {},
            TcpipChannel: {}
          }
        }
        if (type == "Device") {
          let url = ""
          if (node.data.ChannelType == 1020 && node.data.TcpipChannel.IPAddress && node.data.TcpipChannel.Port) {
            url = "opc.tcp://" + node.data.TcpipChannel.IPAddress + ":" + node.data.TcpipChannel.Port
          }
          this.formData = {
            ChannelId: node.data.ChannelId,
            ChannelTypeId: node.data.ChannelType,
            DeviceTypeId: "",
            DeviceModel: "",
            DeviceName: "",
            Manufacturer: "",
            DeviceSn: "",
            IsEnable: true,
            Memo: "",
            OpcUaDevice: {
              EndpointUrl: url,
              Password: "",
              UserName: "",
              CertificateFile: "",
              PrivateKeyFile: "",
            },
            MqttDevice: {
              Password: "",
              UserName: "",
            },
            ModbusRtuDevice: {
              DtuId: "",
              Station: 1
            },
            ModbusTcpDevice: {
              Station: 1
            }
          };
          this.getDeviceType()
        }
        this.$refs.formData.resetFields();
      });
    },
    clickIcon(node) {
      this.operationType = ""
      this.currentNodeKey = ""
      node.expanded = !node.expanded
    },
    clickNode(data, node) {
      console.log(node)
      this.edit_loading = false
      this.operationType = ""
      this.currentNodeKey = node.data.id
      this.$nextTick(() => {
        if (node.level == 2) {
          this.operationType = "Channel"
          this.getById("Channel", node.data.ChannelId).then(() => {
            this.formData.parentId = node.data.parentId
            this.formData.SerialChannel = this.formData.SerialChannel ? this.formData.SerialChannel : {}
            this.formData.TcpipChannel = this.formData.TcpipChannel ? this.formData.TcpipChannel : {}
          })
        }
        if (node.level == 3) {
          this.operationType = "Device"
          this.getById("Device", node.data.DeviceId).then(() => {
            this.formData.parentId = node.data.parentId
            this.formData.OpcUaDevice = this.formData.OpcUaDevice ? this.formData.OpcUaDevice : {}
            this.formData.MqttDevice = this.formData.MqttDevice ? this.formData.MqttDevice : {}
            this.formData.ModbusTcpDevice = this.formData.ModbusTcpDevice ? this.formData.ModbusTcpDevice : {}
            this.formData.ModbusRtuDevice = this.formData.ModbusRtuDevice ? this.formData.ModbusRtuDevice : {}
            this.getDeviceType().then(() => {
              let arr = this.DeviceTypeList.filter(a => {
                return a.DeviceTypeId == this.formData.DeviceTypeId
              })
              if (arr.length > 0) {
                this.formData.CommPortocol = arr[0].CommPortocol
                let arr1 = this.CommPortocolList.filter(a => { return a.EnumValue == arr[0].CommPortocol })
                if (arr1.length > 0) {
                  this.formData.CommPortocolLabel = arr1[0].DisplayName
                }
              }
            })
          })
        }
        if (node.level == 4) {
          this.operationType = "Tag"
          this.DeviceId = node.data.DeviceId
          this.DeviceTagType = node.data.EnumValue
          this.DeviceTagTypeValue = node.data.EnumString
          this.CommPortocol = node.data.CommPortocol
        }
      })
    },
    getById(type, id) {
      let doc = this
      let url
      if (type == "Channel") {
        url = "/api/Iot/GetChannelById?id=" + id
      }
      if (type == "Device") {
        url = "/api/Iot/GetDeviceById?id=" + id
      }
      return new Promise((resolve, reject) => {
        doc.$http.post(url).then(res => {
          if (res.status == 200) {
            this.formData = JSON.parse(res.data);
            resolve()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    refershChannel() {
      this.getData()
    },
    getData() {
      this.loading = true
      Promise.all([this.getChannelType(), this.getChannel(), this.getDevice(), this.getTagType()]).then(([r1, r2, r3, r4]) => {
        this.loading = false
        r1.forEach(item1 => {
          item1.id = "ChannelType" + item1.EnumValue
          let arr2 = r2.filter(r2 => { return r2.ChannelType == item1.EnumValue })
          arr2.forEach(item2 => {
            item2.id = "Channel" + item2.ChannelId
            item2.parentId = item1.id
            let arr3 = r3.filter(a3 => { return a3.ChannelId == item2.ChannelId })
            arr3.forEach(item3 => {
              item3.id = "Device" + item3.DeviceId
              item3.parentId = item2.id
              r4.forEach(item4 => {
                item4.id = "TagType" + item3.DeviceId + '-' + item4.EnumValue
                item4.DeviceId = item3.DeviceId
                item4.CommPortocol = item3.CommPortocol
              })
              item3.children = JSON.parse(JSON.stringify(r4))
            })
            item2.children = arr3
          });
          item1.children = arr2
        })
        this.treeData = JSON.parse(JSON.stringify(r1))
        console.log(this.treeData)
        if (r1.length > 0) {
          if (!this.currentNodeKey) {
            this.currentNodeKey = r1[0].id
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
              // this.$refs.tree.getNode(this.currentNodeKey).expanded = true;
            });
          } else {
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
              this.$refs.tree.getNode(this.currentNodeKey).expanded = true;
            });
          }
        }
      })
    },
    clickTab() {
      this.$nextTick(function () {
        if (this.tabClicks.indexOf(this.activeName) == -1) {
          this.tabClicks.push(this.activeName)
        }
      })
    },
    //计算方法
    getCalcMethod() {
      var sortFilter = {}
      var url = "/api/Iot/GetCalcMethodList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.CalcMethodList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //上传方法
    getUploadMethod() {
      var sortFilter = {}
      var url = "/api/Iot/GetUploadMethodList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.UploadMethodList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //值类型
    getValueType() {
      var sortFilter = {}
      var url = "/api/SystemMgmt/GetValueTypeList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.ValueTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //读写类型
    getRwType() {
      var sortFilter = {}
      var url = "/api/SystemMgmt/GetRwTypeList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.RwTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //点位类型
    getTagType() {
      return new Promise((resolve, reject) => {
        var sortFilter = {}
        var url = "/api/Iot/GetTagTypeList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.TagTypeList = JSON.parse(res.data);
            resolve(JSON.parse(res.data))
          } else {
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    //设备类型
    getDeviceType() {
      return new Promise((resolve, reject) => {
        var sortFilter = {}
        var filters = []
        if (this.formData.ChannelTypeId) {
          filters.push({
            FieldName: "ChannelType",
            FieldValues: [this.formData.ChannelTypeId],
            Operator: "Equals"
          })
        }
        sortFilter.filterConditions = filters;
        var url = "/api/Iot/GetDeviceTypeList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.DeviceTypeList = JSON.parse(res.data).Collection;
            resolve()
          } else {
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    //设备
    getDevice() {
      return new Promise((resolve, reject) => {
        var sortFilter = {
          sortConditions: [{ FieldName: "DeviceName", Operator: "ASC" }]
        }
        var url = "/api/Iot/GetDeviceList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.DeviceList = JSON.parse(res.data).Collection;
            resolve(JSON.parse(res.data).Collection)
          } else {
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    //通道类型
    getChannelType() {
      return new Promise((resolve, reject) => {
        var sortFilter = {}
        var url = "/api/Iot/GetChannelTypeList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.ChannelTypeList = JSON.parse(res.data);
            resolve(JSON.parse(res.data))
          } else {
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    //扫描类型
    getScanType() {
      var url = "/api/Iot/GetScanTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.ScanTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getCommPortocol() {
      var url = "/api/Iot/GetCommPortocolList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.CommPortocolList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getParity() {
      var url = "/api/Iot/GetParityList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.ParityList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //消息加密方式
    getSecurityMode() {
      var url = "/api/Iot/GetSecurityModeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.SecurityModeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //认证方式
    getAuthMode() {
      var url = "/api/Iot/GetAuthModeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.AuthModeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    handleCancel(index, row) {
      row.isEdit = false
    },
    handleSave() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1
          if (this.operationType == "Channel") {
            if (this.formData.ChannelType == 1010) {
              this.TcpipChannel = {}
            }
            if (this.formData.ChannelType == 1020) {
              this.SerialChannel = {}
            }
            url1 = doc.formData.ChannelId ? '/api/Iot/UpdateChannel' : '/api/Iot/CreateChannel';
          }
          if (this.operationType == "Device") {
            url1 = this.formData.DeviceId ? '/api/Iot/UpdateDevice' : '/api/Iot/CreateDevice'
            if (this.formData.CommPortocol == 1010) {
              this.formData.ModbusTcpDevice = {}
              this.formData.ModbusRtuDevice = {}
              this.formData.MqttDevice = {}
            } else if (this.formData.CommPortocol == 1020) {
              this.formData.OpcUaDevice = {}
              this.formData.ModbusTcpDevice = {}
              this.formData.ModbusRtuDevice = {}
            } else if (this.formData.CommPortocol == 1030) {
              this.formData.OpcUaDevice = {}
              this.formData.ModbusRtuDevice = {}
              this.formData.MqttDevice = {}
            } else if (this.formData.CommPortocol == 1040) {
              this.formData.OpcUaDevice = {}
              this.formData.ModbusTcpDevice = {}
              this.formData.MqttDevice = {}
            }
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.getData();
              if ((this.operationType == "Channel" && !doc.formData.ChannelId) || (this.operationType == "Device" && !this.formData.DeviceId)) {
                this.operationType = ""
              }
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleDelete(type) {
      let doc = this
      if (type == "Channel") {
        this.$confirm(this.$t("UI.Msg_Channel_Delete"), this.$t("UI.Msg_System_Notes"), {
          confirmButtonText: this.$t("UI.Func_Continue_Title"),
          cancelButtonText: this.$t("UI.Func_Cancel_Title"),
          type: 'warning'
        }).then(() => {
          var url = '/api/Iot/DeleteChannelById?id=' + this.formData.ChannelId
          doc.$http.post(url).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"))
              doc.currentNodeKey = this.formData.parentId
              doc.getData();
              doc.operationType = ""
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          })
        }).catch(() => {
        });
      }
      if (type == "Device") {
        this.$confirm("确定删除设备吗？", this.$t("UI.Msg_System_Notes"), {
          confirmButtonText: this.$t("UI.Func_Continue_Title"),
          cancelButtonText: this.$t("UI.Func_Cancel_Title"),
          type: 'warning'
        }).then(() => {
          var url = '/api/Iot/DeleteDeviceById?id=' + this.formData.DeviceId
          doc.$http.post(url).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"))
              doc.currentNodeKey = this.formData.parentId
              doc.getData();
              doc.operationType = ""
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          })
        }).catch(() => {
        });
      }
    },
    getChannel: function () {
      var doc = this;
      var url = '/api/Iot/GetChannelList';
      var sortFilter = {
        sortConditions: [{ FieldName: "ChannelName", Operator: "ASC" }],
      };
      var filters = []
      if (this.ChannelName) {
        filters.push({
          FieldName: "ChannelName",
          FieldValues: [this.ChannelName],
          Operator: "Contains"
        })
      }
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          this.loading = false
          this.showSetting = true
          if (res.status == 200) {
            doc.ChannelList = JSON.parse(res.data).Collection;
            resolve(JSON.parse(res.data).Collection)
          }
        });
      })
    },
  },
}
</script>
<style scoped>
>>> .el-tabs--top {
  height: 100%;
}
>>> .el-tabs__content {
  height: calc(100% - 55px);
}
>>> .el-tab-pane {
  height: 100%;
}
>>> .el-tabs__nav-wrap {
  width: 100%;
}
.setBtn {
  position: absolute;
  right: 30px;
  top: 26px;
  font-size: 24px !important;
  cursor: pointer;
}
.setBtn >>> .el-icon-setting {
  font-size: 24px;
  color: #333333;
}
>>> .el-tabs__nav-wrap {
  width: calc(100% - 62px);
}
/* >>> .el-button:active {
  border: none;
} */
.number-suffix {
  position: absolute;
  right: 8px;
  top: 0;
  color: #999;
}
.right-title {
  position: relative;
  /* height: 40px; */
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}
/* .right-title:after {
  background-color: #e4e7ed;
  bottom: 0;
  content: "";
  width: 100%;
  left: 0;
  position: absolute;
  height: 2px;
  z-index: 1;
} */
.right-title .title {
  font-size: 14px;
  padding-left: 16px;
}
.right-title .title:before {
  background-color: var(--color-theme1);
  top: 6px;
  content: "";
  width: 4px;
  left: 0;
  position: absolute;
  border-radius: 4px;
  height: 16px;
  z-index: 1;
}
.right-title .el-button:focus,
.right-title .el-button:focus-visible,
.right-title .el-button:active,
.right-title .el-button:visited,
.right-title .el-button {
  border: none;
  background-color: transparent !important;
}
.right-title .el-button:hover {
  color: var(--color-theme1) !important;
}
</style>

