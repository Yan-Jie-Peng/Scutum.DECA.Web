<template>
  <div v-dialogDrag style="height:100%" class="container">
    <div class="operate-btn">
      <!-- <div class="t-search-out1" v-if="!canEdit">
        <newOption v-model="searchData.ProcessFlowId" placeholder="版本" :optionData="VersionInfoList" :clearable="false" value="ProcessFlowId" label="ProcessFlowVersion" @changeSelect="changeSelect0"></newOption>
      </div> -->
      <el-button @click="check(formData.ProcessFlowId)" v-if="!canEdit&&formData.ProcessFlowStatus=='100'" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
      <el-button @click="uncheck(formData.ProcessFlowId)" v-if="!canEdit&&formData.ProcessFlowStatus=='200'" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
      <!-- <el-button @click="publish(formData.ProcessFlowId)" v-if="!canEdit&&formData.ProcessFlowStatus=='200'" :disabled="DisabledBtn(suffix+'Publish')">发布</el-button>
      <el-button @click="unpublish(formData.ProcessFlowId)" v-if="!canEdit&&formData.ProcessFlowStatus=='300'" :disabled="DisabledBtn(suffix+'Publish')">撤销发布</el-button> -->
      <el-button type="primary" @click="save" :loading="edit_loading" v-if="canEdit" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.保存') }}</el-button>
    </div>
    <div class="crumbs">
      <el-breadcrumb :separator-icon="ArrowRight">
        <el-breadcrumb-item :to="{ path: '/ProcessFlow' }">{{ $t('UI.工艺路线') }}</el-breadcrumb-item>
        <el-breadcrumb-item>
          {{ name }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="container-main" v-loading="loading">
      <div class="main-left">
        <div class="left-title">{{ $t('UI.工艺基本信息') }}</div>
        <draggable :list="ProcessList" item-key="index" class="list-group" :scroll="true" animation="500" @choose="choose">
          <template #item="{ element,index }">
            <div class="list-group-item">
              <div class="item-top">
                <!-- <div class="dot" v-if="selectIndex==index"></div> -->
                <span class="text">{{ element.ProcessName }}</span>
                <i class="s-iconfont s-icon-gengduo3 handle"></i>
                <el-tooltip placement="bottom" effect="light" v-if="canEdit">
                  <template #content>
                    <div class="main-operation-button" @click="upAdd(index, element)">{{ $t('UI.向上添加') }}</div>
                    <div class="main-operation-button" @click="downAdd(index, element)">{{ $t('UI.向下添加') }}</div>
                    <div class="main-operation-button" @click="handleDelete(index, element)">{{ $t('UI.删除工序') }}</div>
                  </template>
                  <div>
                    <i class="s-iconfont s-icon-gengduo4"></i>
                  </div>
                </el-tooltip>
              </div>
              <div class="item-main">
                <div>{{ $t('UI.基本信息') }}</div>
                <div>{{ $t('UI.设备') }}</div>
                <div v-if="$store.state.SystemSettingArgs&&$store.state.SystemSettingArgs.EnableMoldManagement==true">{{ $t('UI.模具') }}</div>
                <div>{{ $t('UI.工序SOP') }}</div>
                <div>{{ $t('UI.工序参数项') }}</div>
              </div>
            </div>
          </template>
        </draggable>
        <el-button @click="handleAdd" v-if="canEdit">{{ $t('UI.添加工序') }}</el-button>
      </div>
      <div class="main-right">
        <div class="right-title">工艺路线基本信息
          <!-- <img src="../../../assets/img/s_100.png" alt="" class="status-img" v-show="formData.ProcessFlowStatus==100">
          <img src="../../../assets/img/s_200.png" alt="" class="status-img" v-show="formData.ProcessFlowStatus==200">
          <img src="../../../assets/img/s_300.png" alt="" class="status-img" v-show="formData.ProcessFlowStatus==300">
          <img src="../../../assets/img/s_500.png" alt="" class="status-img" v-show="formData.ProcessFlowStatus==500"> -->
        </div>
        <el-form ref="form" :model="formData" label-width="110px" :rules="ruleForm" class="form">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-form-item :label="$t('UI.产品') + ':'" prop="ProductId">
                <el-input :placeholder="$t('UI.请选择')" v-model="formData.ProductName" readonly :disabled="!canEdit">
                  <template #append>
                    <el-button @click="showProduct" icon="el-icon-search"></el-button>
                  </template>
                </el-input>
                <!-- <newOption :inputDisabled="!canEdit" :showNumber="500" :filterable="true" v-model="formData.ProductId" :loading="loadingInventory" placeholder="输入产品编码或名称" :optionData="InventoryList" value="InventoryId" :labelArray="InventoryLabel"></newOption> -->
                <!-- <el-input :class="canEdit?'input-with-select':'input-with-select input-with-select-disabled'">
                  <template #prepend>
                    <el-select v-if="!loadingInventory" v-model="formData.ProductId" filterable clearable remote reserve-keyword placeholder="请输入产品编码或名称" :remote-method="remoteMethodInv" :loading="loadingInv" :disabled="!canEdit">
                      <el-option v-for="item in InvList" :key="item.InventoryId" :label="
                        item.InventoryCode +
                          '    ' +
                          item.InventoryName 
                      " :value="item.InventoryId">
                        <span style="float: left;">{{ item.InventoryCode }} 【{{ item.InventoryName }}】
                        </span>
                      </el-option>
                    </el-select>
                    <span v-else>正在加载数据...</span>
                  </template>
                  <template #append>
                    <el-button icon="el-icon-refresh" @click="InitInventoryList"></el-button>
                  </template>
                </el-input> -->

              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.工艺路线名称') + ':'" prop="ProcessFlowName">
                <el-input v-model="formData.ProcessFlowName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.版本号') + ':'" prop="ProcessFlowVersion">
                <el-input v-model="formData.ProcessFlowVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="25"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('UI.备注') + ':'">
                <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <template v-for="(formDataPS,index) in ProcessList" :key="index">
          <div class="right-item" :id="'tab-'+index">
            <div class="right-title">#{{index+1}} 工序
              <el-button type="text" @click="handleDelete(index,formDataPS)" v-if="canEdit">{{ $t('UI.删除') }}</el-button>
            </div>
            <el-form :ref="'formPS'+index" :model="formDataPS" label-width="100px" :rules="ruleFormPS">
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item :label="$t('UI.工序编号') + ':'" prop="ProcessCode">
                    <el-input v-model="formDataPS.ProcessCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="25"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.工序名称') + ':'" prop="ProcessName">
                    <el-input v-model="formDataPS.ProcessName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit" maxlength="50"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.备注') + ':'">
                    <el-input type="textarea" autosize v-model="formDataPS.Memo" :disabled="!canEdit" maxlength="500"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-tabs style="position:relative;margin-top:16px">
                <el-tab-pane :label="$t('UI.设备')">
                  <el-table :data="formDataPS.ProcessEquipment" :empty-text="$t('UI.没有数据')" highlight-current-row header-cell-class-name="table-header">
                    <el-table-column :label="$t('UI.设备名称')" width="200px">
                      <template #default="scope">
                        <newOptionList :ref="'listSelectEquipment'+scope.$index" :disabled="!canEdit" :modelValue="scope.row.EquipmentId" :filterable="true" :optionData="EquipmentList" value="EquipmentId" :inputArray="EquipmentInputList" :labelArray="EquipmentLabelList" listPosition="right" :loading="loadingEquipment" @changeSelect="EquipmentId=>{scope.row.EquipmentId=EquipmentId}" :placeholder="$t('UI.请输入设备编码或名称')" :showNumber="100"></newOptionList>

                        <!-- <el-select :disabled="!canEdit" v-model="scope.row.EquipmentId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
                          <el-option v-for="item in EquipmentList" :key="item.EquipmentId" :value="item.EquipmentId" :label="item.EquipmentName"></el-option>
                        </el-select> -->
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.设备编码')">
                      <template #default="scope">
                        {{getRowEquipmentCode(scope.row)}}
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.前置时间')">
                      <template #default="scope">
                        <el-input-number v-model="scope.row.PreTime" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.后置时间')">
                      <template #default="scope">
                        <el-input-number v-model="scope.row.SubTime" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.作业周期')">
                      <template #default="scope">
                        <el-input-number v-model="scope.row.CycleTime" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column align="center" width="100" v-if="canEdit">
                      <template #header>
                        <el-tooltip :content="$t('UI.添加')" placement="left">
                          <el-button circle icon="el-icon-plus" @click="addProcessEquipment(index,formDataPS)"></el-button>
                        </el-tooltip>
                      </template>
                      <template #default="scope">
                        <div class="table-set-btn">
                          <el-button text @click="DeleteProcessEquipment(scope.$index, formDataPS,index)" class="table-btn del-btn">{{ $t('UI.删除') }}</el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-tab-pane>
              </el-tabs>
              <el-tabs style="position:relative;margin-top:16px" v-if="$store.state.SystemSettingArgs&&$store.state.SystemSettingArgs.EnableMoldManagement==true">
                <el-tab-pane :label="$t('UI.模具')">
                  <el-table :data="formDataPS.ProcessMold" :empty-text="$t('UI.没有数据')" highlight-current-row header-cell-class-name="table-header">
                    <el-table-column :label="$t('UI.模具名称')" width="250px">
                      <template #default="scope">
                        <el-select :disabled="!canEdit" v-model="scope.row.MoldId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
                          <el-option v-for="item in MoldList" :key="item.MoldId" :value="item.MoldId" :label="item.MoldName"></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.模具编码')">
                      <template #default="scope">
                        {{getRowMoldCode(scope.row)}}
                      </template>
                    </el-table-column>
                    <el-table-column align="center" width="100" v-if="canEdit">
                      <template #header>
                        <el-tooltip :content="$t('UI.添加')" placement="left">
                          <el-button circle icon="el-icon-plus" @click="addProcessMold(index,formDataPS)"></el-button>
                        </el-tooltip>
                      </template>
                      <template #default="scope">
                        <div class="table-set-btn">
                          <el-button text @click="DeleteProcessMold(scope.$index, formDataPS,index)" class="table-btn del-btn">{{ $t('UI.删除') }}</el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-tab-pane>
              </el-tabs>

              <el-tabs style="position:relative;margin-top:16px">
                <el-tab-pane label="SOP">
                  <el-table :data="formDataPS.ProcessSop" :empty-text="$t('UI.没有数据')" highlight-current-row header-cell-class-name="table-header">
                    <el-table-column :label="$t('UI.序号')" width="250px">
                      <template #default="scope">
                        <el-input-number v-model="scope.row.ProcessSopSN" :min="0" :controls="false" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.名称')">
                      <template #default="scope">
                        <el-input v-model="scope.row.ProcessSopName" :disabled="!canEdit" :placeholder="$t('UI.输入文本')"></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.文件上传')">
                      <template #default="scope">
                        <div v-if="scope.row&&scope.row.ProcessSopFile">
                          <div v-if="canEdit" style="display:flex">
                            <el-input class="file-input" style="margin-right:4px" readonly v-model="scope.row.ProcessSopFile.FileName" @click="openFileInput(scope.row.ProcessSopFile)"></el-input>
                            <el-upload :ref="'upload_'+index+'_'+scope.$index" action="" accept=".pdf" :show-file-list="false" :limit="1" :on-exceed="(val)=>handleExceed(val,scope.$index,index)" :http-request="imgUploadUrl" :on-change="(val)=>changeFile(val,scope.$index,index)">
                              <el-button type="primary" :loading="loadingObj[index+'_'+scope.$index]">{{ $t('UI.浏览') }}</el-button>
                            </el-upload>
                          </div>
                          <div v-else @click="openFile(scope.row.ProcessSopFile)" :style="{'text-decoration': scope.row.ProcessSopFile.FileName?'underline':'none',cursor:scope.row.ProcessSopFile.FileName?'pointer':'default'}">{{scope.row.ProcessSopFile.FileName?scope.row.ProcessSopFile.FileName:"无"}}
                          </div>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.备注')">
                      <template #default="scope">
                        <el-input v-model="scope.row.Memo" :disabled="!canEdit" :placeholder="$t('UI.输入文本')"></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column align="center" width="100" v-if="canEdit">
                      <template #header>
                        <el-tooltip :content="$t('UI.添加')" placement="left">
                          <el-button circle icon="el-icon-plus" @click="addProcessSop(index,formDataPS)"></el-button>
                        </el-tooltip>
                      </template>
                      <template #default="scope">
                        <div class="table-set-btn">
                          <el-button text @click="DeleteProcessSop(scope.$index, formDataPS,index)" class="table-btn del-btn">{{ $t('UI.删除') }}</el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-tab-pane>
              </el-tabs>
              <el-tabs style="position:relative;margin-top:16px">
                <el-tab-pane :label="$t('UI.参数项')">
                  <el-table :data="formDataPS.ProcessParamItem" :empty-text="$t('UI.没有数据')" highlight-current-row header-cell-class-name="table-header">
                    <el-table-column :label="$t('UI.参数名')" width="250px">
                      <template #default="scope">
                        <newOptionList :ref="'listSelectParam'+scope.$index" :disabled="!canEdit" :modelValue="scope.row.EquipmentParamId" :filterable="true" :optionData="EquipmentParamList" value="EquipmentParamId" :inputArray="EquipmentParamInputList" :labelArray="EquipmentParamLabelList" listPosition="right" :loading="loadingParam" @changeSelect="EquipmentParamId=>{scope.row.EquipmentParamId=EquipmentParamId}" :placeholder="$t('UI.请输入参数名称')" :showNumber="100"></newOptionList>

                        <!-- <el-select :disabled="!canEdit" v-model="scope.row.EquipmentParamId" remote :remote-method="remoteMethod" :loading="loading0" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
                          <el-option v-for="item in list" :key="item.EquipmentParamId" :value="item.EquipmentParamId" :label="item.EquipmentParamName"></el-option>
                        </el-select> -->
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.参数编码')">
                      <template #default="scope">
                        {{getRowParamItem(scope.row)}}
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('UI.参数值')">
                      <template #default="scope">
                        <el-input v-model="scope.row.EquipmentParamValue" :disabled="!canEdit"></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column align="center" width="100" v-if="canEdit">
                      <template #header>
                        <el-tooltip :content="$t('UI.添加')" placement="left">
                          <el-button circle icon="el-icon-plus" @click="addProcessParamItem(index,formDataPS)"></el-button>
                        </el-tooltip>
                      </template>
                      <template #default="scope">
                        <div class="table-set-btn">
                          <el-button text @click="DeleteProcessParamItem(scope.$index, formDataPS,index)" class="table-btn del-btn">{{ $t('UI.删除') }}</el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-tab-pane>
              </el-tabs>
            </el-form>
          </div>
        </template>
      </div>
    </div>

    <dialogInventory v-model:visible="visibleInventory" @setInventory="
    setInventory" :filters="filters"></dialogInventory>
  </div>
</template>

<script>
import { Promise } from "es6-promise";
import draggable from "vuedraggable";
import bus from "../../../assets/js/bus";
export default {
  name: "ProcessFlowSet",
  components: {
    draggable,
  },
  data() {
    return {
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      visibleInventory: false,
      suffix: "PRC.ProcessFlow.",
      loadingObj: {},
      ProcessList: [],
      EquipmentLabelList: ["EquipmentName", " [ ", "EquipmentCode", " ] "],
      EquipmentInputList: ["EquipmentName"],
      EquipmentParamLabelList: ["EquipmentParamName"],
      EquipmentParamInputList: ["EquipmentParamName"],
      loadingEquipment: false,
      name: "",
      loading: false,
      edit_loading: false,
      loadingInventory: false,
      templateLoading: false,
      templateVisible: false,
      formData: {
        ProcessFlowName: "",
        ProcessFlowCode: "",
        ProcessFlowVersion: "",
        Memo: "",
      },
      searchData: {
        ProcessFlowId: "",
      },
      ruleForm: {
        ProductId: [
          { required: true, message: this.$t('UI.请选择产品'), trigger: "change" },
        ],
        ProcessFlowName: [
          { required: true, message: this.$t('UI.请输入工艺名称'), trigger: "change" },
        ],
        ProcessFlowVersion: [
          { required: true, message: this.$t('UI.请输入工艺版本'), trigger: "change" },
        ],
      },
      ruleFormPS: {
        ProcessCode: [
          { required: true, message: this.$t('UI.请填写工序编号'), trigger: "change" },
        ],
        ProcessName: [
          { required: true, message: this.$t('UI.请填写工序名称'), trigger: "change" },
        ],
      },
      canEdit: false,
      dialogTemplateList: [],
      DialogSelectTemplateList: [],
      ProcessFlowId: "",
      ProcessFlowVersion: "",
      selectIndex: -1,
      templateIndex: -1,
      PUIndex: [],
      ProcessStepName: "",
      checkList: [],
      VersionInfoList: [],
      InventoryList: [],
      InvList: [],
      EquipmentList: [],
      MoldList: [],
      EquipmentParamList: [],
      loadingParam: false,
      list: [],
      loading0: false,
      loadingInv: false,
      InventoryLabel: [
        "InventoryCode",
        " [ ",
        "InventoryName",
        " ] "
      ],
    };
  },
  mounted() {

    // this.InitInventoryList()
    this.InitAllEquipment()
    this.InitAllMold()
    this.InitEquipmentParam()
    if (this.$route.query.id) {
      if (this.$route.query.show) {
        this.canEdit = false;
        this.name = this.$t('UI.查看');

      } else {
        this.canEdit = true;
        this.name = this.$t('UI.编辑');
      }
      this.formData.ProcessFlowId = this.$route.query.id;
      this.getDetail();
    } else {
      this.canEdit = true;
      this.name = this.$t('UI.新增');
      if (this.$route.query.pid) {
        this.formData.ProductId = parseInt(this.$route.query.pid);
      }
    }
    bus.$on("update-stdflowdetail", (id) => {
      if (!this.canEdit) {
        this.getDetail();
      }
    });
  },
  methods: {
    setInventory(val) {
      if (val && val.length > 0) {
        this.formData.ProductId = val[0].InventoryId
        this.formData.ProductName = val[0].InventoryName
      }
    },
    showProduct() {
      this.visibleInventory = true
    },
    remoteMethodInv(query) {
      if (query !== "") {
        this.loadingInv = true;
        setTimeout(() => {
          this.loadingInv = false;
        }, 200);
        this.InvList = this.InventoryList.filter((item) => {
          return (
            (
              item.InventoryCode +
              item.InventoryName
            )
              .toLowerCase()
              .indexOf(query.toLowerCase()) > -1
          );
        });
      } else {
        this.InvList = this.InventoryList.slice(0, 100);
      }
    },
    remoteMethod(query) {
      if (query !== "") {
        this.loading0 = true;
        setTimeout(() => {
          this.loading0 = false;
        }, 200);
        this.list = this.EquipmentParamList.filter((item) => {
          return (
            (
              item.EquipmentParamCode +
              item.EquipmentParamName
            )
              .toLowerCase()
              .indexOf(query.toLowerCase()) > -1
          );
        });
      } else {
        this.list = this.EquipmentParamList.slice(0, 100);
      }
    },
    imgUploadUrl() { },
    guid() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0,
          v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    },
    handleExceed(file, scope_index, index) {//覆盖之前的图
      this.changeFile({ raw: file[0] })
    },
    changeFile(file, scope_index, index) {
      let doc = this
      this.$refs['upload_' + index + "_" + scope_index].clearFiles()
      this.$nextTick(function () {
        file.name = file.raw.name
        this.ProcessList[index].ProcessSop[scope_index].ProcessSopFile.FileName = file.raw.name
        this.ProcessList[index].ProcessSop[scope_index].ProcessSopFile.Memo = ""
        this.ProcessList[index].ProcessSop[scope_index].ProcessSopFile.FileMD5 = ""
      })
      this.loadingObj[index + "_" + scope_index] = true
      this.$uploadAttachment(file, "ProcessSop").then(res => {
        this.loadingObj[index + "_" + scope_index] = false
        this.$message.success(this.$t('UI.上传成功'))
        this.ProcessList[index].ProcessSop[scope_index].ProcessSopFile.ServerPath = res
        this.ProcessList[index].ProcessSop[scope_index].ProcessSopFile.FileType = ""
      }).catch(() => {
        this.loadingObj[index + "_" + scope_index] = false
        this.ProcessList[index].ProcessSop[scope_index].ProcessSopFile.FileName = ""
        this.loadingObj[index + "_" + scope_index] = false
        this.$message.error(this.$t('UI.上传失败，请重新上传'));
      })
    },
    openFile(file) {
      let previewImgUrl = this.$getPathByFile(file)
      if (previewImgUrl) {
        window.open(previewImgUrl)
      }
    },
    openFileInput(file) {
      if (!file.FileName) {
        return
      }
      let previewImgUrl = this.$getPathByFile(file)
      window.open(previewImgUrl)
    },
    getRowParamItem(row) {
      if (row.EquipmentParamId) {
        let obj = this.EquipmentParamList.find(a => {
          return a.EquipmentParamId == row.EquipmentParamId
        })
        if (obj) {
          return obj.EquipmentParamCode
        }
      }
    },
    getRowMoldCode(row) {
      if (row.MoldId) {
        let obj = this.MoldList.find(a => {
          return a.MoldId == row.MoldId
        })
        if (obj) {
          return obj.MoldCode
        }
      }
    },
    getRowEquipmentCode(row) {
      if (row.EquipmentId) {
        let obj = this.EquipmentList.find(a => {
          return a.EquipmentId == row.EquipmentId
        })
        if (obj) {
          return obj.EquipmentCode
        }
      }
    },
    InitInventoryList: function () {
      this.loadingInventory = true;
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/MasterData/GetInventoryList";
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          this.loadingInventory = false;
          if (res.status == 200) {
            doc.InventoryList = JSON.parse(res.data).Collection;
            this.InvList = this.InventoryList.slice(0, 100);
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },

    InitAllEquipment() {
      var doc = this;
      var url = '/api/Equipment/GetList';
      var sortFilter = {}
      var filters = [];
      this.loadingEquipment = true
      filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loadingEquipment = false
        if (res.status == 200) {
          doc.EquipmentList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    InitAllMold() {
      var doc = this;
      var url = '/api/Mold/GetList';
      var sortFilter = {}
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    InitEquipmentParam() {
      var doc = this;
      var url = '/api/EquipmentParam/GetList';
      var sortFilter = {}
      var filters = [];
      sortFilter.filterConditions = filters;
      this.loadingParam = true
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loadingParam = false
        if (res.status == 200) {
          doc.EquipmentParamList = JSON.parse(res.data).Collection;
          this.list = this.EquipmentParamList.slice(0, 100);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    changeSelect0(value, label) {
      var doc = this;
      var url = "/api/ProcessFlow/GetById";
      this.loading = true;
      this.$http.get(url, { id: value }).then((res) => {
        this.loading = false;
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          doc.ProcessList = doc.formData.Process;
        } else {
          this.$message.error(doc.resMessage(res));
        }
      });
    },
    choose(e) {
      this.selectIndex = e.item.__draggable_context.index;
      this.$el
        .querySelector(`#${"tab-" + e.item.__draggable_context.index}`)
        .scrollIntoView({
          behavior: "smooth", // 平滑过渡
          block: "start", // 上边框与视窗顶部平齐。默认值
        });
    },
    addProcessEquipment(index, formDataPS) {
      this.ProcessList[index].ProcessEquipment.push({})
    },
    DeleteProcessEquipment(scope_index, formDataPS, index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.ProcessList[index].ProcessEquipment.splice(scope_index, 1);
      });
    },
    addProcessMold(index, formDataPS) {
      this.ProcessList[index].ProcessMold.push({})
    },
    DeleteProcessMold(scope_index, formDataPS, index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.ProcessList[index].ProcessMold.splice(scope_index, 1);
      });
    },
    addProcessSop(index, formDataPS) {
      this.ProcessList[index].ProcessSop.push({
        Memo: "",
        ProcessSopFile: {}
      })
    },
    DeleteProcessSop(scope_index, formDataPS, index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.ProcessList[index].ProcessSop.splice(scope_index, 1);
      });
    },
    addProcessParamItem(index, formDataPS) {
      this.ProcessList[index].ProcessParamItem.push({})
    },
    DeleteProcessParamItem(scope_index, formDataPS, index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.ProcessList[index].ProcessParamItem.splice(scope_index, 1);
      });
    },
    refreshPage() {
      // this.$refs.form.resetFields();
      // this.formData = {
      //   ProcessFlowName: "",
      //   ProcessFlowCode: "",
      //   ProcessFlowVersion: "",
      //   ProductId: "",
      //   Memo: "",
      // };
      // this.ProcessList = [];
      var filters = [];
      filters.push({
        FieldName: "ProductId",
        FieldValues: [this.formData.ProductId],
        Operator: "Equals"
      });
      filters.push({
        FieldName: "ProcessFlowVersion",
        FieldValues: [this.formData.ProcessFlowVersion],
        Operator: "Equals"
      });
      var sortFilter = {
        filterConditions: filters
      };
      this.$http
        .post(
          "/api/ProcessFlow/GetList",
          JSON.stringify(sortFilter)
        )
        .then((res) => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            if (result.Collection.length == 1) {
              this.formData.ProcessFlowId = result.Collection[0].ProcessFlowId
            } else {
              bus.$emit("refreshPath", {
                path: "/ProcessFlow",
              });
            }
          } else {
            bus.$emit("refreshPath", {
              path: "/ProcessFlow",
            });
          }
        })
        .catch((e) => {
        });
    },
    // 1选中，2不选，0控件不显示
    handleAdd() {
      let d = {
        ProcessSN: "",
        ProcessCode: "",
        ProcessName: this.$t('UI.工序'),
        Memo: "",
        ProcessSop: [],
        ProcessEquipment: [],
        ProcessMold: [],
        ProcessParamItem: [],
      };
      this.ProcessList.push(d);
    },
    upAdd(index, row) {
      let d = {
        ProcessSN: "",
        ProcessCode: "",
        ProcessName: this.$t('UI.工序'),
        Memo: "",
        ProcessSop: [],
        ProcessEquipment: [],
        ProcessMold: [],
        ProcessParamItem: []
      };
      this.ProcessList.splice(index, 0, d);
    },
    downAdd(index, row) {
      let d = {
        ProcessSN: "",
        ProcessCode: "",
        ProcessName: this.$t('UI.工序'),
        Memo: "",
        ProcessSop: [],
        ProcessEquipment: [],
        ProcessMold: [],
        ProcessParamItem: []
      };
      this.ProcessList.splice(index + 1, 0, d);
    },
    handleDelete(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.ProcessList.splice(index, 1);
      });
    },
    getDetail() {
      var doc = this;
      var url = "/api/ProcessFlow/GetById";
      this.loading = true;
      this.$http.get(url, { ID: this.formData.ProcessFlowId }).then((res) => {
        this.loading = false;
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          doc.ProcessList = doc.formData.Process;
          doc.ProcessList.forEach(item => {
            item.ProcessSop.forEach(a => {
              a.ProcessSopFile = a.ProcessSopFile ? a.ProcessSopFile : {}
            })
          })
        } else {
          this.$message.error(doc.resMessage(res));
        }
      });
    },
    save() {
      let arr = [];
      arr.push(
        new Promise((resolve, reject) => {
          this.$refs["form"].validate((valid) => {
            if (valid) {
              resolve();
            }
          });
        })
      );
      this.ProcessList.forEach((item, index) => {
        arr.push(
          new Promise((resolve, reject) => {
            this.$refs["formPS" + index].validate((valid) => {
              if (valid) {
                resolve();
              }
            });
          })
        );
      });
      Promise.all(arr).then(() => {
        var doc = this;
        var url = this.formData.ProcessFlowId
          ? "/api/ProcessFlow/Update"
          : "/api/ProcessFlow/Create";
        if (this.edit_loading) {
          return;
        }
        for (let i = 0; i < this.ProcessList.length; i++) {
          // 设备判断
          let ProcessEquipment = this.ProcessList[i].ProcessEquipment
          let ProcessEquipmentArr = []
          for (let j = 0; j < ProcessEquipment.length; j++) {
            if (!ProcessEquipment[j].EquipmentId) {
              this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.的设备，第') + (j + 1) + this.$t('UI.行不能为空'))
              return
            }
            ProcessEquipmentArr.push(ProcessEquipment[j].EquipmentId)
          }
          if (new Set(ProcessEquipmentArr).size !== ProcessEquipmentArr.length) {
            this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.，不能选择重复的设备'))
            return
          }
          // 模具判断
          let ProcessMold = this.ProcessList[i].ProcessMold
          let ProcessMoldArr = []
          for (let j = 0; j < ProcessMold.length; j++) {
            if (!ProcessMold[j].MoldId) {
              this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.的模具，第') + (j + 1) + this.$t('UI.行不能为空'))
              return
            }
            ProcessMoldArr.push(ProcessMold[j].MoldId)
          }
          if (new Set(ProcessMoldArr).size !== ProcessMoldArr.length) {
            this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.，不能选择重复的模具'))
            return
          }
          // sop
          let ProcessSop = this.ProcessList[i].ProcessSop
          let ProcessSopArr = []
          for (let j = 0; j < ProcessSop.length; j++) {
            if (!ProcessSop[j].ProcessSopName) {
              this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.的SOP，第') + (j + 1) + this.$t('UI.行名称不能为空'))
              return
            }
            ProcessSopArr.push(ProcessSop[j].ProcessSopName)
          }
          if (new Set(ProcessSopArr).size !== ProcessSopArr.length) {
            this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.，SOP名称不能重复'))
            return
          }

          // 参数项判断
          let ProcessParamItem = this.ProcessList[i].ProcessParamItem
          let ProcessParamItemArr = []
          for (let j = 0; j < ProcessParamItem.length; j++) {
            if (!ProcessParamItem[j].EquipmentParamId) {
              this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.的参数项，第') + (j + 1) + this.$t('UI.行参数不能为空'))
              return
            }
            if (!ProcessParamItem[j].EquipmentParamValue) {
              this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.的参数项，第') + (j + 1) + this.$t('UI.行参数值不能为空'))
              return
            }
            ProcessParamItemArr.push(ProcessParamItem[j].EquipmentParamId)
          }
          if (new Set(ProcessParamItemArr).size !== ProcessParamItemArr.length) {
            this.$message.warning(this.$t('UI.工序') + this.ProcessList[i].ProcessName + this.$t('UI.，不能选择重复的参数'))
            return
          }
        }
        this.ProcessList.forEach((item, index) => {
          item.ProcessSN = index + 1;
        });
        this.formData.Process = this.ProcessList;
        if (!this.formData.ProcessFlowId) {
          this.formData.Operator = this.$store.state.UserName;
          this.formData.OperateDateTime = this.$moment().format(
            "YYYY-MM-DD HH:mm:ss"
          );
        }
        this.formData.LastUpdateUser = this.$store.state.UserName;
        this.formData.LastUpdateDateTime = this.$moment().format(
          "YYYY-MM-DD HH:mm:ss"
        );
        this.edit_loading = true;
        this.$http
          .post(url, JSON.stringify(doc.formData))
          .then((res) => {
            this.edit_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              bus.$emit("update-stdflow", "");
              if (doc.name == this.$t('UI.新增')) {

                doc.refreshPage();
              }
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(() => {
            this.edit_loading = false;
          });
      });
    },
    //审核
    check: function (val) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/ProcessFlow/Check";
        doc.$http
          .get(url, { id: val, Operator: doc.$store.state.UserName })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"));
              doc.getDetail();
              bus.$emit("update-stdflow", "");
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //撤审
    uncheck: function (val) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        let url = "/api/ProcessFlow/UnCheck";
        doc.$http
          .get(url, { id: val, Operator: doc.$store.state.UserName })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.撤销审核成功"));
              doc.getDetail();
              bus.$emit("update-stdflow", "");
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //发布
    publish: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          var url = "/api/ProcessFlow/Publish";
          doc.$http
            .get(url, { id: val, Operator: doc.$store.state.UserName })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(this.$t('UI.发布成功'));
                doc.getDetail();
                bus.$emit("update-stdflow", "");
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },
    //撤销发布
    unpublish: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要撤销发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          let url = "/api/ProcessFlow/UnPublish";
          doc.$http
            .get(url, { id: val, Operator: doc.$store.state.UserName })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(this.$t('UI.撤销发布成功'));
                doc.getDetail();
                bus.$emit("update-stdflow", "");
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },
  },
};
</script>
<style scoped lang="less">
.operate-btn {
  position: absolute;
  right: 30px;
  top: 12px;
  z-index: 1;
}
.container-main {
  position: relative;
  height: calc(100% - 31px);
  display: flex;
  .main-left {
    position: relative;
    width: 280px;
    padding-top: 16px;
    padding-right: 40px;
    box-sizing: border-box;
    .left-title {
      width: 100%;
      background: #fcfcfd;
      border: 1px solid #e6e8ed;
      margin-bottom: 10px;
      height: 44px;
      line-height: 44px;
      font-size: 14px;
      color: #606266;
      padding-left: 60px;
      box-sizing: border-box;
    }
    .list-group {
      max-height: calc(100% - 104px);
      overflow-y: scroll;
      width: 250px;
      margin-bottom: 10px;
      .list-group-item {
        width: 100%;
        border: 1px solid #e6e8ed;
        color: #606266;
        font-size: 14px;
        background: #fcfcfd;
        margin-bottom: 10px;
        box-sizing: border-box;
        .item-top {
          position: relative;
          margin: 0 16px;
          height: 44px;
          line-height: 44px;
          border-bottom: 1px solid #e6e8ed;
          .el-tooltip__trigger {
            float: right;
            cursor: pointer;
          }
        }
        .dot {
          position: absolute;
          width: 6px;
          height: 13px;
          border-radius: 3px;
          background: var(--color-theme1);
          margin-top: 16px;
        }
        .text {
          padding-left: 46px;
        }
        .handle {
          float: right;
          padding-left: 20px;
          font-size: 16px;
        }
        .el-icon {
          float: right;
          line-height: 50px;
          font-size: 16px;
        }
        .item-main {
          padding: 10px 16px 10px 62px;
          color: #999999;
          font-size: 12px;
          line-height: 24px;
        }
      }
      .list-group-item {
        cursor: move;
      }
      .list-group-item:last-child {
        margin-bottom: 0;
      }
    }
    .el-button {
      width: 100%;
      height: 40px;
      line-height: 40px;
      color: #606266;
      background: #f2f1f6;
      font-size: 14px;
      border: none;
    }
    .el-button:hover {
      background-color: var(--color-theme1);
      color: #ffffff;
    }
  }
  .main-right {
    position: relative;
    width: calc(100% - 270px);
    overflow-y: scroll;
    margin-right: -10px;
    overflow-x: hidden;
    .right-title {
      width: 100%;
      color: #333333;
      font-weight: bold;
      font-size: 16px;
      padding: 16px 0;
      border-bottom: 1px solid #e6e8ed;
      margin-bottom: 20px;
      .status-img {
        position: absolute;
        right: 10px;
        top: 30px;
        width: 120px;
      }
      .el-button {
        margin-left: 8px;
        float: right;
      }
      .title-btn {
        float: right;
        span {
          font-size: 12px;
          padding: 0 20px;
          cursor: pointer;
        }
        .del-btn {
          color: antiquewhite;
        }
      }
    }
    .right-item {
      padding-top: 10px;
    }
  }
}
.el-checkbox-group {
  min-height: 200px;
  max-height: 300px;
}
.content {
  display: flex;
  .el-tabs {
    width: 100%;
    /deep/.el-tabs__content {
      min-height: 100px;
    }
    .tag-item {
      width: auto;
      height: 24px;
      line-height: 24px;
      color: #333333;
      background: #e8eeff;
      padding: 0 12px;
      font-size: 12px;
      border: 1px solid #d2deff;
      border-radius: 4px;
      margin-right: 8px;
    }
    .tag-item span {
      color: #333333;
    }
    .tag-item i {
      float: right;
      line-height: 24px;
      padding-left: 10px;
      font-size: 14px;
    }
  }
}
.main-operation-button {
  font-size: 12px;
  line-height: 30px;
  padding: 0 4px;
  cursor: pointer;
}
.main-operation-button:hover {
  color: var(--color-theme2);
}
.form {
  width: 100%;
}
.el-tabs--top {
  margin-top: 0 !important;
}
.file-input /deep/.el-input__inner {
  text-decoration: underline;
  cursor: pointer;
}
</style>