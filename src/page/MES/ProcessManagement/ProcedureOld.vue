<template>
  <div v-dialogDrag>
    <div class="container">
      <div :style="{ height: $store.state.maxTableHeight + 52 + 40 + 'px',display:'flex'}">
        <el-tabs style="width:400px;padding-right:10px">
          <el-tab-pane label="工厂模型">
            <el-tree ref="tree" :indent="0" :data="treeData" default-expand-all :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'400px',height:$store.state.maxTableHeight + 58 - 10 + 'px','box-sizing':'border-box',overflow:'auto'}" node-key="id" :current-node-key="currentNodeKey" @node-click="clickNode">
              <!--background:#f3f3f3 :props="defaultProps" -->
              <template #default="{ node, data }">
                <span class="custom-tree-node">
                  <span class="label-con">
                    <i :class="{
                'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0), // 节点收缩且有子节点
                'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0), // 节点展开且有子节点
                'tree-node-icon ': true
              }" @click.stop="clickIcon(node)" />
                    <i class="s-iconfont s-icon-chuzhigongchang" v-if="node.data.type=='WorkCenter'" />
                    <i class="s-iconfont s-icon-shujucaiji" v-if="node.data.type=='Procedure'" />
                    <i class="s-iconfont s-icon-shebei" v-if="node.data.type=='WorkUnit'" />
                    <i class="s-iconfont s-icon-fenzuguanli" v-if="node.data.type=='UnitProcedure'" />
                    <i class="s-iconfont s-icon-shezhi" v-if="node.data.type=='Operation'" />
                    <i class="s-iconfont s-icon-diejia1" v-if="node.data.type=='Phase'" />
                    <i class="s-iconfont s-icon-equipment" v-if="node.data.type=='EqModule'" />
                    <i class="s-iconfont s-icon-jiashicang" v-if="node.data.type=='CtlModule'" />
                    <span class="tree-node-label">{{ node.data.label }}</span>
                  </span>
                  <span class="btn-con" v-if="node.data.type=='WorkCenter'">
                    <el-tooltip content='添加生产单元' placement='top'>
                      <el-button class='s-iconfont s-icon-shebei' size="small" @click.stop="handleAdd('WorkUnit',node)" :disabled="DisabledBtn(suffix+'Add')"></el-button>
                    </el-tooltip>
                  </span>
                  <span class="btn-con" v-if="node.data.type=='WorkUnit'">
                    <!-- <el-tooltip content='添加设备模块' placement='top'>
                      <el-button class='s-iconfont s-icon-equipment' size="small" @click.stop="handleAdd('EqModule',node)" :disabled="DisabledBtn(suffix+'Add')"></el-button>
                    </el-tooltip> -->
                    <el-tooltip content='编辑' placement='top'>
                      <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(node.data)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                    </el-tooltip>
                    <el-tooltip content='删除' placement='top'>
                      <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow(node.data)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                    </el-tooltip>
                  </span>
                  <span class="btn-con" v-if="node.data.type=='EqModule'">
                    <el-tooltip content='添加控制模块' placement='top'>
                      <el-button class='s-iconfont s-icon-jiashicang' size="small" @click.stop="handleAdd('CtlModule',node)" :disabled="DisabledBtn(suffix+'Add')"></el-button>
                    </el-tooltip>
                    <el-tooltip content='编辑' placement='top'>
                      <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(node.data)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                    </el-tooltip>
                    <el-tooltip content='删除' placement='top'>
                      <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow(node.data)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                    </el-tooltip>
                  </span>
                  <span class="btn-con" v-if="node.data.type=='CtlModule'">
                    <el-tooltip content='编辑' placement='top'>
                      <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(node.data)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                    </el-tooltip>
                    <el-tooltip content='删除' placement='top'>
                      <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow(node.data)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                    </el-tooltip>
                  </span>
                </span>
              </template>
            </el-tree>
          </el-tab-pane>
        </el-tabs>
        <div style="width:calc(100% - 400px);" v-if="clickType=='WorkCenter'||clickType=='WorkUnit'||clickType=='EqModule'">
          <div>
            <div class="t-search-box">
              <div class="t-search-input-box t-search-input-box-2-btn ">
                <el-button @click="handleAdd('Procedure')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='WorkCenter'">添加程式</el-button>
                <!-- <el-button @click="handleAdd('WorkUnit')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='WorkCenter'">添加生产单元</el-button> -->
                <el-button @click="handleAdd('UnitProcedure')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='WorkUnit'">添加单元程式</el-button>
                <!-- <el-button @click="handleAdd('Operation')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='WorkUnit'">添加操作</el-button>
                <el-button @click="handleAdd('Phase')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='WorkUnit'">添加阶段</el-button> -->
                <!-- <el-button @click="handleAdd('EqModule')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='WorkUnit'">添加设备模块</el-button> -->
                <el-button @click="handleAdd('Phase')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='EqModule'">添加阶段</el-button>
                <!-- <el-button @click="handleAdd('CtlModule')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='EqModule'">添加控制模块</el-button> -->
              </div>
            </div>
            <div class="table-main" :style="{ height: $store.state.maxTableHeight + 52 - 10 + 'px' }">
              <el-table :height="$store.state.maxTableHeight + 52 - 10" :data="RightList" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
                <el-table-column type="index" label="序号" width="50px">
                </el-table-column>
                <el-table-column prop="Name" label="名称">
                  <template #default="scope">
                    <i class="s-iconfont s-icon-chuzhigongchang" v-if="scope.row.type=='WorkCenter'" />
                    <i class="s-iconfont s-icon-shujucaiji" v-if="scope.row.type=='Procedure'" />
                    <i class="s-iconfont s-icon-shebei" v-if="scope.row.type=='WorkUnit'" />
                    <i class="s-iconfont s-icon-fenzuguanli" v-if="scope.row.type=='UnitProcedure'" />
                    <i class="s-iconfont s-icon-shezhi" v-if="scope.row.type=='Operation'" />
                    <i class="s-iconfont s-icon-diejia1" v-if="scope.row.type=='Phase'" />
                    <i class="s-iconfont s-icon-equipment" v-if="scope.row.type=='EqModule'" />
                    <i class="s-iconfont s-icon-jiashicang" v-if="scope.row.type=='CtlModule'" />
                    {{scope.row.Name}}
                  </template>
                </el-table-column>
                <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="180" align="center">
                  <template #default="scope">
                    <div class="table-set-btn">
                      <el-button text class="table-btn" @click="handleSet(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')" v-if="scope.row.type=='Procedure'||scope.row.type=='UnitProcedure'||scope.row.type=='Operation'||scope.row.type=='Phase'">配置点位</el-button>
                      <el-button text class="table-btn" @click="handleEdit(scope.row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
                      <el-button text class="table-del table-btn" @click="deleteRow(scope.row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- <div class="pagination">
              <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
            </div> -->
          </div>
        </div>
        <div style="width:300px;padding-top: 10px" v-if="false">
          <div style="padding-bottom:20px" v-if="clickType!='WorkCenter'">
            <!-- <el-button @click="handleSet" :disabled="DisabledBtn(suffix+'Edit')">配置点位</el-button> -->
            <el-button @click="handleEdit" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
            <el-button @click="deleteRow" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
          </div>
          <el-form :model="formDataS" label-width="100px" style="height: calc(100% - 48px);position: relative;">
            <el-row :gutter="10">
              <template v-if="clickType=='WorkCenter'">
                <el-col :span="24">
                  <el-form-item label="区域:" prop="AreaName">
                    {{formDataS.AreaName}}
                  </el-form-item>
                </el-col>
                <!-- <el-col :span="24">
                  <el-form-item label="类型:" prop="WorkCenterType">
                    {{getWorkCenterType(formDataS.WorkCenterType)}}
                  </el-form-item>
                </el-col> -->
                <el-col :span="24">
                  <el-form-item label="生产中心编码:" prop="WorkCenterCode">
                    {{formDataS.WorkCenterCode}}
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="生产中心名称:" prop="WorkCenterName">
                    {{formDataS.WorkCenterName}}
                  </el-form-item>
                </el-col>
              </template>
              <template v-if="clickType=='WorkUnit'">
                <!-- <el-col :span="24">
                  <el-form-item label="类型:" prop="WorkUnitType">
                    {{getWorkUnitType(formDataS.WorkUnitType)}}
                  </el-form-item>
                </el-col> -->
                <el-col :span="24">
                  <el-form-item label="生产单元编码:" prop="WorkUnitCode">
                    {{formDataS.WorkUnitCode}}
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="生产单元名称:" prop="WorkUnitName">
                    {{formDataS.WorkUnitName}}
                  </el-form-item>
                </el-col>
              </template>
              <el-col :span="24" v-if="clickType=='EqModule'">
                <el-form-item label="设备模块名称:" prop="EqModuleName">
                  {{formDataS.EqModuleName}}
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="clickType=='CtlModule'">
                <el-form-item label="控制模块名称:" prop="CtlModuleName">
                  {{formDataS.CtlModuleName}}
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="clickType=='Procedure'">
                <el-form-item label="程式名称:" prop="ProcedureName">
                  {{formDataS.ProcedureName}}
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="clickType=='UnitProcedure'">
                <el-form-item label="单元程式名称:" prop="UnitProcedureName">
                  {{formDataS.UnitProcedureName}}
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="clickType=='Operation'">
                <el-form-item label="操作名称:" prop="OperationName">
                  {{formDataS.OperationName}}
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="clickType=='Phase'">
                <el-form-item label="阶段名称:" prop="PhaseName">
                  {{formDataS.PhaseName}}
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
                  {{formDataS.Memo}}
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <div style="width:calc(100% - 700px);padding-top: 10px" v-if="false&&(clickType=='Procedure'||clickType=='UnitProcedure'||clickType=='Operation'||clickType=='Phase')">
          <ProcedureTag :ProcedureModelType="ProcedureModelType" :ProcedureModelId="ProcedureModelId"></ProcedureTag>
        </div>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <template v-if="editType=='WorkUnit'">
            <!-- <el-col :span="24">
              <el-form-item label="类型:" prop="WorkUnitType">
                <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.WorkUnitType" clearable>
                  <el-option v-for="(item) in WorkUnitTypeList" :key="item.Key" :value="item.Key" :label="item.Description">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col> -->
            <el-col :span="24">
              <el-form-item :label="$t('UI.Ctl_WorkUnit_Code_Title') + ':'" prop="WorkUnitCode">
                <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.WorkUnitCode">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('UI.Ctl_WorkUnit_Name_Title') + ':'" prop="WorkUnitName">
                <el-input v-model="formData.WorkUnitName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
              </el-form-item>
            </el-col>
          </template>
          <el-col :span="24" v-if="editType=='EqModule'">
            <el-form-item label="名称:" prop="EqModuleName">
              <el-input v-model="formData.EqModuleName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="editType=='CtlModule'">
            <el-form-item label="名称:" prop="CtlModuleName">
              <el-input v-model="formData.CtlModuleName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="editType=='Procedure'">
            <el-form-item label="名称:" prop="ProcedureName">
              <el-input v-model="formData.ProcedureName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="editType=='UnitProcedure'">
            <el-form-item label="名称:" prop="UnitProcedureName">
              <el-input v-model="formData.UnitProcedureName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="editType=='Operation'">
            <el-form-item label="名称:" prop="OperationName">
              <el-input v-model="formData.OperationName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="editType=='Phase'">
            <el-form-item label="名称:" prop="PhaseName">
              <el-input v-model="formData.PhaseName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="dialog-small" :append-to-body="false" top="5vh" title="点位" v-model="tagVisible" :close-on-click-modal="false">
      <div v-if="ProcedureModelId">
        <ProcedureTag :ProcedureModelType="ProcedureModelType" :ProcedureModelId="ProcedureModelId"></ProcedureTag>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import ProcedureTag from "./ProcedureTag"
export default {
  name: "Procedure",
  data() {
    return {
      suffix: 'PRC.Procedure.',
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      loadingRight: false,
      optionData0: [
        {
          label: "编码",
          value: "ProcedureCode"
        },
        {
          label: "名称",
          value: "ProcedureName"
        }
      ],
      ProductList: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "",
      searchData: {
        optionValue: "ProcedureCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      treeData: [],
      // defaultProps: {
      //   children: 'children',
      //   label: 'label',
      // },
      editType: "",
      clickType: "",
      FilterID: "",
      ruleForm: {
        WorkCenterId: [
          { required: true, message: this.$t('UI.Msg_WorkCenter_Title'), trigger: "change" }
        ],
        WorkUnitType: [
          { required: true, message: "请选择类型", trigger: "change" }
        ],
        WorkUnitCode: [
          { required: true, message: this.$t('UI.Msg_WorkUnit_Code'), trigger: "change" }
        ],
        WorkUnitName: [
          { required: true, message: this.$t('UI.Msg_WorkUnit_Name'), trigger: "change" }
        ],
        EqModuleName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
        CtlModuleName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
        ProcedureName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
        UnitProcedureName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
        OperationName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
        PhaseName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      EquipmentList: [],
      EquipmentLabelList: ["EquipmentName", " [ ", "EquipmentCode", " ] "],
      EquipmentInputList: ["EquipmentName"],
      loadingEquipment: false,
      Action: ["Auto", "AutoChargeIn", "ChargeIn", "AutoConfirm", "ManualConfirm", "Waiting"],
      StartParameters: ["Phase_ManAddStatus"],
      ProcessParameters: ["Phase_ManAddStatus"],
      currentNodeKey: "",
      PhysicalModelType: [{ key: 1, value: "WorkCenter" }, { key: 2, value: "WorkUnit" }, { key: 3, value: "EquipmentModule" }, { key: 4, value: "ControlModule" }],
      WorkCenterList: [],
      WorkUnitTypeList: [],
      formDataS: {},
      WorkCenterTypeList: [],
      ProcedureModelId: "",
      ProcedureModelType: "",
      RightList: [],
      tagVisible: false,
    };
  },
  created() { },
  components: { ProcedureTag },
  mounted() {
    this.getData();
    // this.getWorkUnitTypeList()
    // this.getWorkCenterTypeList()
  },
  methods: {
    getWorkCenterType(type) {
      let obj = this.WorkCenterTypeList.find(a => {
        return a.Key == type
      })
      if (obj) {
        return obj.Description
      }
    },
    getWorkCenterTypeList() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "WorkCenterType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.WorkCenterTypeList = result
          this.WorkCenterTypeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
        }
      });
    },
    getWorkUnitType(type) {
      let obj = this.WorkUnitTypeList.find(a => {
        return a.Key == type
      })
      if (obj) {
        return obj.Description
      }
    },
    clickIcon(node) {
      node.expanded = !node.expanded
    },
    clickNode(data, node) {
      console.log(node)
      this.clickType = ""
      this.activeName = ""
      this.FilterID = ""
      this.currentNodeKey = node.data.id
      this.RightList = []
      this.$nextTick(() => {
        // this.getByID(node.data.type, node.data)
        this.clickType = node.data.type
        if (this.clickType == "WorkCenter") {
          this.FilterID = node.data.WorkCenterId
        }
        if (this.clickType == "WorkUnit") {
          this.FilterID = node.data.WorkUnitId
        }
        if (this.clickType == "EqModule") {
          this.FilterID = node.data.EqModuleId
        }
        this.getRightList()
        // if (this.clickType == "WorkCenter") {
        //   this.FilterID = node.data.WorkCenterId
        //   this.getRightList()
        // }
        // if (this.clickType == "Procedure") {
        //   this.ProcedureModelType = 1010
        //   this.ProcedureModelId = node.data.ProcedureId
        // }
        // if (this.clickType == "UnitProcedure") {
        //   this.ProcedureModelType = 1020
        //   this.ProcedureModelId = node.data.UnitProcedureId
        // }
        // if (this.clickType == "Operation") {
        //   this.ProcedureModelType = 1030
        //   this.ProcedureModelId = node.data.OperationId
        // }
        // if (this.clickType == "Phase") {
        //   this.ProcedureModelType = 1040
        //   this.ProcedureModelId = node.data.PhaseId
        // }
      })
    },
    getRightList() {
      if (this.clickType == "WorkCenter") {
        this.loadingRight = true
        Promise.all([this.getProcedure(), this.getWorkUnit()]).then(([r1, r2]) => {
          this.loadingRight = false
          let json = []
          let arr1 = r1.filter(a => { return a.WorkCenterId == this.FilterID })
          arr1.forEach(item => {
            let obj = {
              Id: item.ProcedureId,
              Name: item.ProcedureName,
              Memo: item.Memo,
              type: "Procedure"
            }
            json.push(obj)
          })
          // let arr2 = r2.filter(a => { return a.WorkCenterId == this.FilterID })
          // arr2.forEach(item => {
          //   let obj = {
          //     Id: item.WorkUnitId,
          //     Name: item.WorkUnitName,
          //     Memo: item.Memo,
          //     type: "WorkUnit"
          //   }
          //   json.push(obj)
          // })
          this.RightList = json
        })
      }
      if (this.clickType == "WorkUnit") {
        this.loadingRight = true
        Promise.all([this.getUnitProcedure(), this.getOperation(), this.getPhase(), this.getEqModule()]).then(([r1, r2, r3, r4]) => {
          this.loadingRight = false
          let json = []
          let arr1 = r1.filter(a => { return a.WorkUnitId == this.FilterID })
          arr1.forEach(item => {
            let obj = {
              Id: item.UnitProcedureId,
              Name: item.UnitProcedureName,
              Memo: item.Memo,
              type: "UnitProcedure"
            }
            json.push(obj)
          })
          let arr2 = r2.filter(a => { return a.PhysicalModelId == this.FilterID && a.PhysicalModelType == 2 })
          arr2.forEach(item => {
            let obj = {
              Id: item.OperationId,
              Name: item.OperationName,
              Memo: item.Memo,
              type: "Operation"
            }
            json.push(obj)
          })
          let arr3 = r3.filter(a => { return a.PhysicalModelId == this.FilterID && a.PhysicalModelType == 2 })
          arr3.forEach(item => {
            let obj = {
              Id: item.PhaseId,
              Name: item.PhaseName,
              Memo: item.Memo,
              type: "Phase"
            }
            json.push(obj)
          })
          // let arr4 = r4.filter(a => { return a.WorkUnitId == this.FilterID })
          // arr4.forEach(item => {
          //   let obj = {
          //     Id: item.EqModuleId,
          //     Name: item.EqModuleName,
          //     Memo: item.Memo,
          //     type: "EqModule"
          //   }
          //   json.push(obj)
          // })
          this.RightList = json
        })
      }
      if (this.clickType == "EqModule") {
        this.loadingRight = true
        Promise.all([this.getPhase(), this.getCtlModule()]).then(([r1, r2]) => {
          this.loadingRight = false
          let json = []
          let arr1 = r1.filter(a => { return a.PhysicalModelId == this.FilterID && a.PhysicalModelType == 3 })
          arr1.forEach(item => {
            let obj = {
              Id: item.PhaseId,
              Name: item.PhaseName,
              Memo: item.Memo,
              type: "Phase"
            }
            json.push(obj)
          })
          // let arr2 = r2.filter(a => { return a.EqModuleId == this.FilterID })
          // arr2.forEach(item => {
          //   let obj = {
          //     Id: item.CtlModuleId,
          //     Name: item.CtlModuleName,
          //     Memo: item.Memo,
          //     type: "CtlModule"
          //   }
          //   json.push(obj)
          // })
          this.RightList = json
        })
      }
    },
    getByID(type, item) {
      let doc = this
      if (type == 'WorkCenter') {
        this.$http.get("/api/WorkCenter/getByID?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == 'WorkUnit') {
        this.$http.get("/api/FactoryModel/GetWorkUnitById?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == 'EqModule') {
        this.$http.get("/api/EqModule/getByID?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == 'CtlModule') {
        this.$http.get("/api/CtlModule/getByID?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == 'Procedure') {
        this.$http.get("/api/ProcessMgmt/GetProcedureById?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == 'UnitProcedure') {
        this.$http.get("/api/ProcessMgmt/GetUnitProcedureById?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == 'Operation') {
        this.$http.get("/api/Operation/getByID?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
      if (type == 'Phase') {
        this.$http.get("/api/Phase/getByID?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
    },
    getWorkUnitTypeList() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "WorkUnitType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.WorkUnitTypeList = result
          this.WorkUnitTypeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
        }
      });
    },
    getData() {
      this.loading = true
      Promise.all([this.getArea(), this.getWorkCenter(), this.getWorkUnit(), this.getEqModule(), this.getCtlModule(), this.getProcedure(), this.getUnitProcedure(), this.getOperation(), this.getPhase()]).then(([r0, r1, r2, r3, r4, r5, r6, r7, r8]) => {
        this.loading = false
        r0.forEach(item0 => {
          item0.Id = item0.AreaId
          item0.id = "A" + item0.AreaId
          item0.label = item0.AreaName
          item0.type = "Area"
          let arr1 = r1.filter(a1 => { return a1.AreaId == item0.AreaId })
          arr1.forEach(item1 => {
            item1.Id = item1.WorkCenterId
            item1.id = "WC" + item1.WorkCenterId
            item1.label = item1.WorkCenterName
            item1.type = "WorkCenter"
            // let arr21 = r5.filter(a21 => { return a21.WorkCenterId == item1.WorkCenterId })
            // arr21.forEach(a21 => {
            //   a21.id = "Proc" + a21.ProcedureId
            //   a21.label = a21.ProcedureName
            //   a21.type = "Procedure"
            // })
            let arr22 = r2.filter(a22 => { return a22.WorkCenterId == item1.WorkCenterId })
            arr22.forEach(item2 => {
              item2.Id = item2.WorkUnitId
              item2.id = "WU" + item2.WorkUnitId
              item2.label = item2.WorkUnitName
              item2.type = "WorkUnit"
              // let arr31 = r6.filter(a31 => { return a31.WorkUnitId == item2.WorkUnitId })
              // arr31.forEach(a31 => {
              //   a31.id = "ProcU" + a31.UnitProcedureId
              //   a31.label = a31.UnitProcedureName
              //   a31.type = "UnitProcedure"
              // })
              // let arr32 = r7.filter(a32 => { return a32.PhysicalModelId == item2.WorkUnitId && a32.PhysicalModelType == 2 })
              // arr32.forEach(a32 => {
              //   a32.id = "Op" + a32.OperationId
              //   a32.label = a32.OperationName
              //   a32.type = "Operation"
              // })
              // let arr33 = r8.filter(a33 => { return a33.PhysicalModelId == item2.WorkUnitId && a33.PhysicalModelType == 2 })
              // arr33.forEach(a33 => {
              //   a33.id = "Ph" + a33.PhaseId
              //   a33.label = a33.PhaseName
              //   a33.type = "Phase"
              // })
              let arr34 = r3.filter(a34 => { return a34.WorkUnitId == item2.WorkUnitId })
              arr34.forEach(item3 => {
                item3.Id = item3.EqModuleId
                item3.id = "Eq" + item3.EqModuleId
                item3.label = item3.EqModuleName
                item3.type = "EqModule"
                // let arr41 = r8.filter(a41 => { return a41.PhysicalModelId == item3.EqModuleId && a41.PhysicalModelType == 3 })
                // arr41.forEach(a41 => {
                //   a41.id = "Ph" + a41.PhaseId
                //   a41.label = a41.PhaseName
                //   a41.type = "Phase"
                // })
                let arr42 = r4.filter(a42 => { return a42.EqModuleId == item3.EqModuleId })
                arr42.forEach(item4 => {
                  item4.Id = item4.CtlModuleId
                  item4.id = "Ctl" + item4.CtlModuleId
                  item4.label = item4.CtlModuleName
                  item4.type = "CtlModule"
                })
                // item3.children = arr41.concat(arr42)
                item3.children = arr42
              });
              // item2.children = arr31.concat(arr32).concat(arr33).concat(arr34)
              item2.children = arr34
            })
            // item1.children = arr21.concat(arr22)
            item1.children = arr22
          })
          item0.children = arr1
        })
        this.treeData = r0
        console.log(this.treeData)
        if (r0.length > 0) {
          if (!this.currentNodeKey) {
            this.currentNodeKey = r0[0].id
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
            });
            this.clickType = "Area"
            // this.activeName = "Procedure"
            // this.formDataS = r1[0]
            this.FilterID = r0[0].AreaId
            this.getRightList()
          } else {
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
            });
          }
        }
      })
    },
    getArea() {
      var sortFilter = {
        sortConditions: [{ FieldName: "AreaCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkCenter() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkCenterCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnit() {
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getEqModule() {
      return []
      var sortFilter = {
        sortConditions: [{ FieldName: "EqModuleName", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/EqModule/GetList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getCtlModule() {
      return []
      var sortFilter = {
        sortConditions: [{ FieldName: "CtlModuleName", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/CtlModule/GetList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getProcedure() {
      var sortFilter = {
        // sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/ProcessMgmt/GetProcedureList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getUnitProcedure() {
      var sortFilter = {
        // sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/ProcessMgmt/GetUnitProcedureList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getOperation() {
      return []
      var sortFilter = {
        // sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/Operation/GetList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getPhase() {
      return []
      var sortFilter = {
        // sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/Phase/GetList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    deleteRow(row) {
      var doc = this;
      doc.$confirmMsg(function () {
        if (row.type == 'WorkUnit') {
          let url = "/api/FactoryModel/DeleteWorkUnitById";
          doc.$http.get(url, { id: row.Id }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              if (doc.currentNodeKey == row.id) {
                doc.currentNodeKey = ""
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (row.type == 'EqModule') {
          let url = "/api/EqModule/DeleteByID";
          doc.$http.get(url, { id: row.Id }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              if (doc.currentNodeKey == row.id) {
                doc.currentNodeKey = ""
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (row.type == 'CtlModule') {
          let url = "/api/CtlModule/DeleteByID";
          doc.$http.get(url, { id: row.Id }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              if (doc.currentNodeKey == row.id) {
                doc.currentNodeKey = ""
              }
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (row.type == 'Procedure') {
          let url = "/api/ProcessMgmt/DeleteProcedureById";
          doc.$http.get(url, { id: row.Id }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              doc.getRightList();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (row.type == 'UnitProcedure') {
          let url = "/api/ProcessMgmt/DeleteUnitProcedureById";
          doc.$http.get(url, { id: row.Id }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              doc.getRightList();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (row.type == 'Operation') {
          let url = "/api/Operation/DeleteByID";
          doc.$http.get(url, { id: row.Id }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              doc.getRightList();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
        if (row.type == 'Phase') {
          let url = "/api/Phase/DeleteByID";
          doc.$http.get(url, { id: row.Id }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              doc.getRightList();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleSet(index, row) {
      this.tagVisible = true
      this.ProcedureModelType = ""
      this.ProcedureModelId = ""
      this.$nextTick(() => {
        if (row.type == "Procedure") {
          this.ProcedureModelType = 1010
          this.ProcedureModelId = row.Id
        }
        if (row.type == "UnitProcedure") {
          this.ProcedureModelType = 1020
          this.ProcedureModelId = row.Id
        }
        if (row.type == "Operation") {
          this.ProcedureModelType = 1030
          this.ProcedureModelId = row.Id
        }
        if (row.type == "Phase") {
          this.ProcedureModelType = 1040
          this.ProcedureModelId = row.Id
        }
      })
    },
    // 编辑操作
    handleEdit(row) {
      var doc = this;
      this.canEdit = true;
      if (row.type == "WorkUnit") {
        this.dialogName = "编辑生产单元";
      }
      if (row.type == "EqModule") {
        this.dialogName = "编辑设备模块";
      }
      if (row.type == "CtlModule") {
        this.dialogName = "编辑控制模块";
      }
      if (row.type == "Procedure") {
        this.dialogName = "编辑程式";
      }
      if (row.type == "UnitProcedure") {
        this.dialogName = "编辑单元程式";
      }
      if (row.type == "Operation") {
        this.dialogName = "编辑操作";
      }
      if (row.type == "Phase") {
        this.dialogName = "编辑阶段";
      }
      this.editVisible = true;
      this.edit_loading = false
      this.editType = row.type
      this.$nextTick(function () {
        this.getByID(row.type, row)
        this.$refs.formData.resetFields();
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1
          let type
          if (this.editType == "WorkUnit") {
            url1 = doc.formData.WorkUnitId
              ? "/api/FactoryModel/UpdateWorkUnit"
              : "/api/FactoryModel/CreateWorkUnit";
            type = doc.formData.WorkUnitId ? 'edit' : 'add'
          }
          if (this.editType == "EqModule") {
            url1 = doc.formData.EqModuleId
              ? "/api/EqModule/Update"
              : "/api/EqModule/Create";
            type = doc.formData.EqModuleId ? 'edit' : 'add'
          }
          if (this.editType == "CtlModule") {
            url1 = doc.formData.CtlModuleId
              ? "/api/CtlModule/Update"
              : "/api/CtlModule/Create";
            type = doc.formData.CtlModuleId ? 'edit' : 'add'
          }
          if (this.editType == "Procedure") {
            url1 = doc.formData.ProcedureId
              ? "/api/ProcessMgmt/UpdateProcedure"
              : "/api/ProcessMgmt/CreateProcedure";
            type = doc.formData.ProcedureId ? 'edit' : 'add'
          }
          if (this.editType == "UnitProcedure") {
            url1 = doc.formData.UnitProcedureId
              ? "/api/ProcessMgmt/UpdateUnitProcedure"
              : "/api/ProcessMgmt/CreateUnitProcedure";
            type = doc.formData.UnitProcedureId ? 'edit' : 'add'
          }
          if (this.editType == "Operation") {
            url1 = doc.formData.OperationId
              ? "/api/Operation/Update"
              : "/api/Operation/Create";
            type = doc.formData.OperationId ? 'edit' : 'add'
          }
          if (this.editType == "Phase") {
            url1 = doc.formData.PhaseId
              ? "/api/Phase/Update"
              : "/api/Phase/Create";
            type = doc.formData.PhaseId ? 'edit' : 'add'
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              doc.getData();
              doc.getRightList()
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd(type, node) {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.editType = type
      this.$forceUpdate();
      this.$nextTick(function () {
        if (type == "WorkUnit") {
          this.dialogName = "新增生产单元";
          this.formData = {
            WorkCenterId: node.data.WorkCenterId,
            Memo: ""
          }
        }
        if (type == "EqModule") {
          this.dialogName = "新增设备模块";
          this.formData = {
            WorkUnitId: node.data.WorkUnitId,
            EqModuleName: "",
            Memo: ""
          }
        }
        if (type == "CtlModule") {
          this.dialogName = "新增控制模块";
          this.formData = {
            EqModuleId: node.data.EqModuleId,
            CtlModuleName: "",
            Memo: ""
          }
        }
        if (type == "Procedure") {
          this.dialogName = "新增程式";
          this.formData = {
            WorkCenterId: this.FilterID,
            Memo: ""
          }
        }
        if (type == "UnitProcedure") {
          this.dialogName = "新增单元程式";
          this.formData = {
            WorkUnitId: this.FilterID,
            Memo: ""
          }
        }
        if (type == "Operation") {
          this.dialogName = "新增操作";
          this.formData = {
            PhysicalModelType: 2,
            PhysicalModelId: this.FilterID,
            Memo: ""
          }
        }
        if (type == "Phase") {
          this.dialogName = "新增阶段";
          if (this.clickType == "WorkUnit") {
            this.formData = {
              PhysicalModelType: 2,
              PhysicalModelId: this.FilterID,
              Memo: ""
            }
          }
          if (this.clickType == "EqModule") {
            this.formData = {
              PhysicalModelType: 3,
              PhysicalModelId: this.FilterID,
              Memo: ""
            }
          }
        }
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
</style>
