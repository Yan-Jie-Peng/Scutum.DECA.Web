<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <el-tabs v-model="activeName" @tab-click="clickTab">
        <el-tab-pane :label="item.ChannelName" :name="index+''" v-for="(item,index) in classItems" :key="item.ChannelId">
          <DeviceList type="true" :ChannelId="item.ChannelId" v-if="tabClicks.indexOf(index+'')>-1" :ChannelType="item.ChannelType" :ChannelList="ChannelList" :DeviceTypeList="DeviceTypeList" :ParamTypeList="ParamTypeList" :ValueTypeList="ValueTypeList" :TagTypeList="TagTypeList" :AuthModeList="AuthModeList" :SecurityModeList="SecurityModeList"></DeviceList>
        </el-tab-pane>
        <div style="font-size:14px;color:#909399;text-align:center;margin-top:50px" v-if="classItems.length==0&&!loading">暂无数据</div>
      </el-tabs>
      <i class="s-iconfont s-icon-shezhi setBtn" v-if="showSetting" style="fontSize:16px;" @click="showClass"></i>
    </div>

    <!-- 弹出框 -->
    <el-dialog :class="listVisible?'dialog-medium':'dialog-mini'" :append-to-body="false" :title="$t('UI.Ctl_Channel_Title')" v-model="editVisible" :close-on-click-modal="false">
      <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible&&listVisible">
        <el-table-column prop="ChannelName" :label="$t('UI.Ctl_Channel_ChannelName_Title')">
          <template #default="scope">
            <el-input v-model="scope.row.ChannelName" :disabled="!scope.row.isEdit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column prop="ChannelType" :label="$t('UI.Ctl_Channel_ChannelType_Title')">
          <template #default="scope">
            <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="scope.row.ChannelType" :disabled="!scope.row.isEdit">
              <el-option v-for="(item, index) in ChannelTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="ScanInterval" label="扫描间隔">
          <template #default="scope">
            <el-input-number :min="0" :controls="false" v-model="scope.row.ScanInterval" :disabled="!scope.row.isEdit">
            </el-input-number>
          </template>
        </el-table-column>
        <el-table-column prop="ScanType" label="扫描类型">
          <template #default="scope">
            <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="scope.row.ScanType" :disabled="!scope.row.isEdit">
              <el-option v-for="(item, index) in ScanTypeList" :key="index" :value="item.Key" :label="item.Description">
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="TimeoutInterval" label="超时间隔">
          <template #default="scope">
            <el-input-number :min="0" :controls="false" v-model="scope.row.TimeoutInterval" :disabled="!scope.row.isEdit">
            </el-input-number>
          </template>
        </el-table-column>
        <el-table-column prop="RetryTimes" label="重试次数间隔">
          <template #default="scope">
            <el-input-number :min="0" :controls="false" v-model="scope.row.RetryTimes" :disabled="!scope.row.isEdit">
            </el-input-number>
          </template>
        </el-table-column>
        <el-table-column prop="AutoRecoveryInterval" label="自动恢复间隔">
          <template #default="scope">
            <el-input-number :min="0" :controls="false" v-model="scope.row.AutoRecoveryInterval" :disabled="!scope.row.isEdit">
            </el-input-number>
          </template>
        </el-table-column>
        <el-table-column align="center" width="100">
          <template #header>
            <el-tooltip :content="$t('UI.Ctl_Channel_Add_Title')" placement="right">
              <el-button circle icon="el-icon-plus" @click="addDetail()" :disabled="DisabledBtn(suffix+'Add')"></el-button>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-tooltip :content="$t('UI.Ctl_Channel_Edit_Title')" placement="right">
              <el-button circle v-show="!scope.row.isEdit" icon="el-icon-edit-outline" class="itemBtn" :disabled="DisabledBtn(suffix+'Edit')" @click="handleEdit(scope.$index, scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('UI.Ctl_Channel_Delete_Title')" placement="right">
              <el-button circle v-show="!scope.row.isEdit" class="itemBtn" icon="el-icon-delete" :disabled="DisabledBtn(suffix+'Delete')" @click="handleDelete(scope.$index, scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm" v-if="!listVisible">
        <el-row :gutter="10" v-if="AddStep==1">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Channel_ChannelName_Title') + ':'" prop="ChannelName">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.ChannelName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Channel_ChannelType_Title') + ':'" prop="ChannelType">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ChannelType" :disabled="!TypeEdit">
                <el-option v-for="(item, index) in ChannelTypeList" :key="index" :value="item.RawValue" :label="item.Description">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="扫描间隔:" prop="ScanInterval">
              <el-input-number :min="0" :controls="false" v-model="formData.ScanInterval">
              </el-input-number>
              <div class="number-suffix">ms</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="扫描类型:" prop="ScanType">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.ScanType">
                <el-option v-for="(item, index) in ScanTypeList" :key="index" :value="item.Key" :label="item.Description">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="超时间隔:" prop="TimeoutInterval">
              <el-input-number :min="0" :controls="false" v-model="formData.TimeoutInterval">
              </el-input-number>
              <div class="number-suffix">ms</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="重试次数间隔:" prop="RetryTimes">
              <el-input-number :min="0" :controls="false" v-model="formData.RetryTimes">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="自动恢复间隔:" prop="AutoRecoveryInterval">
              <el-input-number :min="0" :controls="false" v-model="formData.AutoRecoveryInterval">
              </el-input-number>
              <div class="number-suffix">ms</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'" prop="Memo">
              <el-input :placeholder="$t('UI.Ctl_InputMemo_Title')" v-model="formData.Memo" type="textarea" :autosize="{minRows:3}"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- Serial -->
        <el-row :gutter="10" v-if="AddStep==2&&formData.ChannelType==1010">
          <el-col :span="24">
            <el-form-item label="端口:" prop="SerialChannel.PortName">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.SerialChannel.PortName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="波特率:" prop="SerialChannel.BaudRate">
              <el-input-number :min="0" :controls="false" v-model="formData.SerialChannel.BaudRate">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="奇偶校验:" prop="SerialChannel.Parity">
              <el-input-number :min="0" :controls="false" v-model="formData.SerialChannel.Parity">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="数据位:" prop="SerialChannel.DataBits">
              <el-input-number :min="0" :controls="false" v-model="formData.SerialChannel.DataBits">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="停止位:" prop="SerialChannel.StopBits">
              <el-input-number :min="0" :controls="false" v-model="formData.SerialChannel.StopBits">
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="Handshake:" prop="SerialChannel.Handshake">
              <el-input-number :min="0" :controls="false" v-model="formData.SerialChannel.Handshake">
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- Tcpip -->
        <el-row :gutter="10" v-if="AddStep==2&&formData.ChannelType==1020">
          <el-col :span="24">
            <el-form-item label="IP地址:" prop="TcpipChannel.IPAddress">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.TcpipChannel.IPAddress">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="端口:" prop="TcpipChannel.Port">
              <el-input-number :min="0" :controls="false" v-model="formData.TcpipChannel.Port">
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer v-if="!listVisible">
        <span class="dialog-footer">
          <!-- //第一步的时候 -->
          <span v-show="AddStep==1">
            <el-button @click="listVisible = true" class="dialog-footer-cancel">{{$t('UI.Func_Cancel_Title')}}</el-button>
            <el-button type="info" @click="handleSaveNext" class="dialog-footer-sure">{{$t('UI.Func_Next_Title')}}</el-button>
          </span>
          <!-- 第二步的时候 -->
          <span v-show="AddStep==2">
            <el-button @click="listVisible = true" class="dialog-footer-cancel">{{$t('UI.Func_Cancel_Title')}}</el-button>
            <el-button type="info" @click="AddStep=1" class="dialog-footer-sure">{{$t('UI.Func_Previous_Title')}}</el-button>
            <el-button type="info" @click="handleSave" :loading="edit_loading" class="dialog-footer-sure">{{$t('UI.Func_Save_Title')}}</el-button>
          </span>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import DeviceList from "./DeviceList"
export default {
  name: 'DataCollection',
  data() {
    return {
      suffix: 'IOT.DataLink.',
      tabClicks: ["0"],
      loading: true,
      activeName: "0",
      ChannelList: [],
      classItems: [],
      editVisible: false,
      DetailItems: [],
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
        "TcpipChannel.IPAddress": [
          { required: true, message: "请输入IP地址", trigger: "change" },
        ]
      },
      DeviceTypeList: [],
      ParamTypeList: [],
      ValueTypeList: [],
      TagTypeList: [],
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      ChannelTypeList: [],
      ScanTypeList: [],
      AddStep: 1,
      SecurityModeList: [],
      AuthModeList: []
    }
  },
  created() { },
  components: { DeviceList },
  mounted() {
    this.InitChanel()
    this.getChannelType()
    this.getScanType()
    this.getDeviceType();
    this.getTagType()
    this.getValueType()
    this.getSecurityMode()
    this.getAuthMode()
  },
  methods: {
    clickTab() {
      this.$nextTick(function () {
        if (this.tabClicks.indexOf(this.activeName) == -1) {
          this.tabClicks.push(this.activeName)
        }
      })
    },
    //参数类型
    getParamType() {
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      this.$http.get(url, { type: "ParamType" }).then(res => {
        if (res.status == 200) {
          this.ParamTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //值类型
    getValueType() {
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      this.$http.get(url, { type: "ValueType" }).then(res => {
        if (res.status == 200) {
          this.ValueTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //点位类型
    getTagType() {
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      this.$http.get(url, { type: "TagType" }).then(res => {
        if (res.status == 200) {
          this.TagTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //设备类型
    getDeviceType() {
      var sortFilter = {}
      var url = "/api/Iot/GetDeviceTypeList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.DeviceTypeList = JSON.parse(res.data).Collection;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //通道类型
    getChannelType() {
      var sortFilter = {}
      var url = "/api/Iot/GetChannelTypeList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.ChannelTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //扫描类型
    getScanType() {
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      this.$http.get(url, { type: "ScanType" }).then(res => {
        if (res.status == 200) {
          this.ScanTypeList = JSON.parse(res.data);
          this.ScanTypeList = [{ Key: 1010, Description: "Serial" }, { Key: 1020, Description: "Parallel" }]
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //消息加密方式
    getSecurityMode() {
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      this.$http.get(url, { type: "SecurityMode" }).then(res => {
        if (res.status == 200) {
          this.SecurityModeList = JSON.parse(res.data);
          this.SecurityModeList = [{ Key: 1010, Description: "测试" }]
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    //认证方式
    getAuthMode() {
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      this.$http.get(url, { type: "AuthMode" }).then(res => {
        if (res.status == 200) {
          this.AuthModeList = JSON.parse(res.data);
          this.AuthModeList = [{ Key: 1010, Description: "测试" }]
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    handleEdit(index, row) {
      // row.isEdit = true
      this.listVisible = false;
      this.edit_loading = false
      this.TypeEdit = false;
      this.AddStep = 1
      this.$nextTick(function () {
        this.formData = JSON.parse(JSON.stringify(row));
      });
    },
    handleCancel(index, row) {
      row.isEdit = false
    },
    handleSaveNext() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          this.AddStep = 2
        }
      })
    },
    handleSave() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.formData.ChannelType == 1010) {
            this.TcpipChannel = {}
          }
          if (this.formData.ChannelType == 1020) {
            this.SerialChannel = {}
          }
          let url1 = doc.formData.ChannelId ? '/api/Iot/UpdateChannel' : '/api/Iot/CreateChannel';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.listVisible = true;
              doc.InitChanel();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleDelete(index, row) {
      let doc = this
      this.$confirm(this.$t("UI.Msg_Channel_Delete"), this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning'
      }).then(() => {
        if (row.ChannelId) {
          var url = '/api/Iot/DeleteChannelById?id=' + row.ChannelId
          doc.$http.post(url).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"))
              doc.InitChanel();
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          })
        } else {
          doc.DetailItems.splice(index, 1);
        }
      }).catch(() => {
      });
    },
    addDetail() {
      // this.DetailItems.push({ isEdit: true })
      this.listVisible = false;
      this.edit_loading = false
      this.TypeEdit = true;
      this.AddStep = 1
      this.$nextTick(function () {
        this.formData = {
          ChannelType: '',
          ChannelName: '',
          ScanInterval: 1000,
          TimeoutInterval: 3000,
          RetryTimes: 3,
          AutoRecoveryInterval: 10000,
          Memo: '',
          SerialChannel: {},
          TcpipChannel: {}
        }
        this.$refs.formData.resetFields();
      });

    },
    showClass() {
      this.editVisible = true
      this.DetailItems = JSON.parse(JSON.stringify(this.classItems))
    },
    InitChanel: function () {
      var doc = this;
      var url = '/api/Iot/GetChannelList';
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        this.showSetting = true
        if (res.status == 200) {
          doc.classItems = JSON.parse(res.data).Collection;
          doc.ChannelList = JSON.parse(res.data).Collection;
          doc.DetailItems = JSON.parse(JSON.stringify(this.classItems))
          if (parseInt(this.activeName) >= doc.classItems.length) {
            this.activeName = (doc.classItems.length - 1).toString()
          }
        }
      });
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
</style>

