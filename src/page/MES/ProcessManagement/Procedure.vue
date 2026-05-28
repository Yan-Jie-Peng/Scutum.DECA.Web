<template>
  <div v-dialogDrag>
    <div class="container">
      <div :style="{ height: $store.state.maxTableHeight + 58 + 40 + 'px',display:'flex'}">
        <div style="width:400px;padding-right:10px;">
          <SearchToolbar :title="$t('UI.工厂模型')" :show-quick="false" :show-query="false" :show-refresh="false">
          </SearchToolbar>
          <el-tree class="custom-tree" ref="tree" :indent="0" :data="treeData" default-expand-all :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'400px',height:$store.state.maxTableHeight + 48 + 'px','box-sizing':'border-box',overflow:'auto','margin-top':'10px'}" node-key="id" :current-node-key="currentNodeKey" @node-click="clickNode">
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
                  <span class="tree-node-label">{{ node.data.label }}</span>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
        <div style="width:calc(100% - 400px);" v-if="clickType=='WorkCenter'||clickType=='WorkUnit'">
          <div>
            <SearchToolbar :title="clickType=='WorkCenter'?$t('UI.程式'):$t('UI.单元程式')" :show-quick="false" :show-query="false" :show-refresh="false">
              <template #actions>
                <el-button class="add-action-btn" @click="handleAdd('Procedure')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='WorkCenter'">{{ $t('UI.添加程式') }}</el-button>
                <el-button class="add-action-btn" @click="handleAdd('UnitProcedure')" :disabled="DisabledBtn(suffix+'Add')" v-if="clickType=='WorkUnit'">{{ $t('UI.添加单元程式') }}</el-button>
              </template>
            </SearchToolbar>
            <div class="table-main" :style="{ height: $store.state.maxTableHeight + 48 + 'px' }">
              <div class="card-grid">
                <el-card v-for="(item, index) in RightList" :key="index" class="program-card" shadow="hover" @click="clickCard(item)">
                  <div class="card-header">
                    <span>{{ item.Name }}</span>
                    <el-tooltip placement="right" effect="light">
                      <template #content>
                        <el-button text class="main-operation-button" @click.stop="handleEdit(item)" :disabled="DisabledBtn(suffix+'Edit')">
                          {{$t('UI.编辑')}}</el-button>
                        <el-button text class="main-operation-button" @click.stop="deleteRow(item)" :disabled="DisabledBtn(suffix+'Delete')">
                          {{$t('UI.删除')}}</el-button>
                      </template>
                      <div class="">
                        <i class="setting-icon el-icon-setting"></i>
                      </div>
                    </el-tooltip>
                  </div>
                  <div class="card-body">
                    <div class="io-info">
                      <div>
                        <i class="scutumfont scutum-shuru"></i> {{ $t('UI.输入') }} ({{ item.InLength }})
                      </div>
                      <div>
                        <i class="scutumfont scutum-biaoshuchu"></i> {{ $t('UI.输出') }} ({{ item.OutLength }})
                      </div>
                    </div>
                  </div>
                </el-card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" style="width: 1000px!important">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="20">
          <el-col :span="12" v-if="editType=='Procedure'">
            <el-form-item :label="$t('UI.名称') + ':'" prop="ProcedureName">
              <el-input v-model="formData.ProcedureName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="editType=='UnitProcedure'">
            <el-form-item :label="$t('UI.名称') + ':'" prop="UnitProcedureName">
              <el-input v-model="formData.UnitProcedureName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-tabs>
              <el-tab-pane :label="$t('UI.输入点位')">
                <el-table :data="formData.InTagList" :max-height=" $store.state.maxTableHeight- 300" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                  <el-table-column prop="TagId" :label="$t('UI.点位')">
                    <template #default="scope">
                      <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.TagId" clearable :disabled="!canEdit">
                        <el-option v-for="(item) in TagList" :key="item.TagId" :value="item.TagId" :label="item.TagName">
                        </el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column prop="ParamId" :label="$t('UI.参数')">
                    <template #default="scope">
                      <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.ParamId" clearable :disabled="!canEdit">
                        <el-option v-for="(item) in ParamList" :key="item.ParamId" :value="item.ParamId" :label="item.ParamName">
                        </el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column align="center" width="80" fixed="right" v-if="canEdit">
                    <template #header>
                      <el-tooltip :content="$t('UI.添加')" placement="right">
                        <el-button circle icon="el-icon-plus" @click="addInTag()"></el-button>
                      </el-tooltip>
                    </template>
                    <template #default="scope">
                      <el-tooltip :content="$t('UI.删除')" placement="right">
                        <el-button circle class="ItemBtn" icon="el-icon-delete" @click="deleteInTag(scope.$index, scope.row)"></el-button>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </el-col>
          <el-col :span="12">
            <el-tabs>
              <el-tab-pane :label="$t('UI.输出点位')">
                <el-table :data="formData.OutTagList" :max-height=" $store.state.maxTableHeight- 300" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                  <el-table-column prop="TagId" :label="$t('UI.点位')">
                    <template #default="scope">
                      <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.TagId" clearable :disabled="!canEdit">
                        <el-option v-for="(item) in TagList" :key="item.TagId" :value="item.TagId" :label="item.TagName">
                        </el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column prop="ParamId" :label="$t('UI.参数')">
                    <template #default="scope">
                      <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.ParamId" clearable :disabled="!canEdit">
                        <el-option v-for="(item) in ParamList" :key="item.ParamId" :value="item.ParamId" :label="item.ParamName">
                        </el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column align="center" width="80" fixed="right" v-if="canEdit">
                    <template #header>
                      <el-tooltip :content="$t('UI.添加')" placement="right">
                        <el-button circle icon="el-icon-plus" @click="addOutTag()"></el-button>
                      </el-tooltip>
                    </template>
                    <template #default="scope">
                      <el-tooltip :content="$t('UI.删除')" placement="right">
                        <el-button circle class="ItemBtn" icon="el-icon-delete" @click="deleteOutTag(scope.$index, scope.row)"></el-button>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="dialog-small" :append-to-body="false" top="5vh" :title="$t('UI.点位')" v-model="tagVisible" :close-on-click-modal="false">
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
          label: this.$t('UI.编码'),
          value: "ProcedureCode"
        },
        {
          label: this.$t('UI.名称'),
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
          { required: true, message: this.$t('UI.生产中心不能为空'), trigger: "change" }
        ],
        WorkUnitType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
        WorkUnitCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        WorkUnitName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        EqModuleName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        CtlModuleName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        ProcedureName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        UnitProcedureName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        OperationName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        PhaseName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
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
      TagList: [],
    };
  },
  created() { },
  components: { ProcedureTag },
  mounted() {
    this.getData();
    this.getTagList()
    this.getParamList()
  },
  methods: {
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
        this.clickType = node.data.type
        if (this.clickType == "WorkCenter") {
          this.FilterID = node.data.WorkCenterId
        }
        if (this.clickType == "WorkUnit") {
          this.FilterID = node.data.WorkUnitId
        }
        this.getRightList()
      })
    },
    getRightList() {
      if (this.clickType == "WorkCenter") {
        this.loadingRight = true
        this.getProcedure().then(r1 => {
          this.loadingRight = false
          let json = []
          r1.forEach(item => {
            let Inlist = item.ProcedureTag.filter(a => { return a.InOutType == 1010 })
            let Outlist = item.ProcedureTag.filter(a => { return a.InOutType == 1020 })
            let obj = {
              Id: item.ProcedureId,
              Name: item.ProcedureName,
              Memo: item.Memo,
              type: "Procedure",
              InLength: Inlist.length,
              OutLength: Outlist.length,
            }
            json.push(obj)
          })
          this.RightList = json
        })
      }
      if (this.clickType == "WorkUnit") {
        this.loadingRight = true
        this.getUnitProcedure().then(r1 => {
          this.loadingRight = false
          let json = []
          r1.forEach(item => {
            let Inlist = item.ProcedureTag.filter(a => { return a.InOutType == 1010 })
            let Outlist = item.ProcedureTag.filter(a => { return a.InOutType == 1020 })
            let obj = {
              Id: item.UnitProcedureId,
              Name: item.UnitProcedureName,
              Memo: item.Memo,
              type: "UnitProcedure",
              InLength: Inlist.length,
              OutLength: Outlist.length,
            }
            json.push(obj)
          })
          this.RightList = json
        })
      }
    },
    getByID(type, item) {
      let doc = this
      if (type == 'Procedure') {
        this.$http.get("/api/ProcessMgmt/GetProcedureById?id=" + item.Id).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
            this.formData.InTagList = this.formData.ProcedureTag.filter(a => { return a.InOutType == 1010 })
            this.formData.OutTagList = this.formData.ProcedureTag.filter(a => { return a.InOutType == 1020 })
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
            this.formData.InTagList = this.formData.ProcedureTag.filter(a => { return a.InOutType == 1010 })
            this.formData.OutTagList = this.formData.ProcedureTag.filter(a => { return a.InOutType == 1020 })
          } else {
            this.$message.error(doc.resMessage(res));
          }
        })
      }
    },
    getData() {
      this.loading = true
      Promise.all([this.getArea(), this.getWorkCenter(), this.getWorkUnit()]).then(([r0, r1, r2]) => {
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
            let arr22 = r2.filter(a22 => { return a22.WorkCenterId == item1.WorkCenterId })
            arr22.forEach(item2 => {
              item2.Id = item2.WorkUnitId
              item2.id = "WU" + item2.WorkUnitId
              item2.label = item2.WorkUnitName
              item2.type = "WorkUnit"
            })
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
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" })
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
    getProcedure() {
      var sortFilter = {
        // sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      if (this.FilterID) {
        filters.push({ FieldName: "WorkCenterId", FieldValues: [this.FilterID], Operator: "Equals" })
      }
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
      if (this.FilterID) {
        filters.push({ FieldName: "WorkUnitId", FieldValues: [this.FilterID], Operator: "Equals" })
      }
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
    getProcedureTag(type, id) {
      var sortFilter = {
        // sortConditions: [{ FieldName: "WorkUnitCode", Operator: "ASC" }],
      };
      var filters = [];
      if (type) {
        filters.push({ FieldName: "ProcedureModelType", FieldValues: [type], Operator: "Equals" })
      }
      if (id) {
        filters.push({ FieldName: "ProcedureModelId", FieldValues: [id], Operator: "Equals" })
      }
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/ProcessMgmt/GetProcedureTagList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getTagList() {
      var url = "/api/Iot/GetTagList";
      this.$http.post(url, "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.TagList = result
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getParamList() {
      var url = "/api/DigitalEntity/GetParamList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "ParamBizType", FieldValues: ["Process"], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          this.ParamList = result
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    deleteRow(row) {
      var doc = this;
      doc.$confirmMsg(function () {
        if (row.type == 'Procedure') {
          let url = "/api/ProcessMgmt/DeleteProcedureById";
          doc.$http.get(url, { id: row.Id }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"));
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
              doc.$message.success(doc.$t("UI.删除成功"));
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
    addInTag() {
      this.formData.InTagList.push({
        ParamId: this.ParamList.length == 1 ? this.ParamList[0].ParamId : '',
      })
    },
    deleteInTag(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.InTagList.splice(index, 1);
      });
    },
    addOutTag() {
      this.formData.OutTagList.push({
        ParamId: this.ParamList.length == 1 ? this.ParamList[0].ParamId : '',
      })
    },
    deleteOutTag(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.OutTagList.splice(index, 1);
      });
    },
    clickCard(row) {
      var doc = this;
      this.canEdit = false;
      if (row.type == "Procedure") {
        this.dialogName = this.$t('UI.查看辑程式');
      }
      if (row.type == "UnitProcedure") {
        this.dialogName = this.$t('UI.查看单元程式');
      }
      this.editVisible = true;
      this.edit_loading = false
      this.editType = row.type
      this.$nextTick(function () {
        this.getByID(row.type, row)
        this.$refs.formData.resetFields();
      });
    },
    // 编辑操作
    handleEdit(row) {
      var doc = this;
      this.canEdit = true;
      if (row.type == "Procedure") {
        this.dialogName = this.$t('UI.编辑程式');
      }
      if (row.type == "UnitProcedure") {
        this.dialogName = this.$t('UI.编辑单元程式');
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
          for (let i = 0; i < this.formData.InTagList.length; i++) {
            if (!this.formData.InTagList[i].TagId) {
              this.$message.warning(this.$t('UI.输入点位第') + (i + 1) + this.$t('UI.行，点位不能为空'))
              return
            }
          }
          for (let i = 0; i < this.formData.OutTagList.length; i++) {
            if (!this.formData.OutTagList[i].TagId) {
              this.$message.warning(this.$t('UI.输出点位第') + (i + 1) + this.$t('UI.行，点位不能为空'))
              return
            }
          }
          let url1
          let type
          if (this.editType == "Procedure") {
            let json = []
            this.formData.InTagList.forEach(item => {
              json.push({ ProcedureTagId: item.ProcedureTagId, ProcedureModelType: 1010, TagId: item.TagId, InOutType: 1010 })
            })
            this.formData.OutTagList.forEach(item => {
              json.push({ ProcedureTagId: item.ProcedureTagId, ProcedureModelType: 1010, TagId: item.TagId, InOutType: 1020 })
            })
            this.formData.ProcedureTag = json
            url1 = doc.formData.ProcedureId
              ? "/api/ProcessMgmt/UpdateProcedure"
              : "/api/ProcessMgmt/CreateProcedure";
            type = doc.formData.ProcedureId ? 'edit' : 'add'
          }
          if (this.editType == "UnitProcedure") {
            let json = []
            this.formData.InTagList.forEach(item => {
              json.push({ ProcedureTagId: item.ProcedureTagId, ProcedureModelType: 1020, TagId: item.TagId, InOutType: 1010 })
            })
            this.formData.OutTagList.forEach(item => {
              json.push({ ProcedureTagId: item.ProcedureTagId, ProcedureModelType: 1020, TagId: item.TagId, InOutType: 1020 })
            })
            this.formData.ProcedureTag = json
            url1 = doc.formData.UnitProcedureId
              ? "/api/ProcessMgmt/UpdateUnitProcedure"
              : "/api/ProcessMgmt/CreateUnitProcedure";
            type = doc.formData.UnitProcedureId ? 'edit' : 'add'
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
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
        if (type == "Procedure") {
          this.dialogName = this.$t('UI.新增程式');
          this.formData = {
            WorkCenterId: this.FilterID,
            Memo: "",
            InTagList: [],
            OutTagList: []
          }
        }
        if (type == "UnitProcedure") {
          this.dialogName = this.$t('UI.新增单元程式');
          this.formData = {
            WorkUnitId: this.FilterID,
            Memo: "",
            InTagList: [],
            OutTagList: []
          }
        }
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
/* 程式卡片网格 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr); /* 5列布局 */
  gap: 20px;
  flex: 1;
  overflow-y: auto; /* 内容超出时滚动 */
  /* padding: 10px; */
  height: 100%;
}

/* 单个程式卡片 */
.program-card {
  height: 100px;
  display: flex;
  flex-direction: column;
  cursor: pointer;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 500;
}
.setting-icon {
  cursor: pointer;
  font-size: 18px;
}
.setting-icon[disabled="true"] {
  opacity: 0.6;
  cursor: not-allowed;
  pointer-events: none;
  color: #c0c4cc;
  transition: all 0.2s ease;
}
.card-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  margin-top: 20px;
}
.io-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 8px;
  font-size: 13px;
}
.io-info .el-icon {
  font-size: 16px;
}
</style>
