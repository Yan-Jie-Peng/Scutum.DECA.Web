<template>
  <div v-dialogDrag>
    <div :class="type=='inside'?'container1 ':'container'" v-loading="loading">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar :title="$t('UI.设备分类列表')" :show-quick="false" :show-query="false" :show-refresh="false">
            <template #actions>
              <el-button class="add-action-btn" @click="addDetail()" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加分类') }}</el-button>
            </template>
          </SearchToolbar>
          <el-tree class="custom-tree" ref="tree" :indent="0" :data="classItems" default-expand-all :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'250px',height:$store.state.maxTableHeight + 48 + 'px','box-sizing':'border-box',overflow:'auto','margin-top':'10px'}" node-key="EqClassId" :current-node-key="currentNodeKey" @node-click="clickNode">
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span class="label-con">
                  <i :class="{
                'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0),
                'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0),
                'tree-node-icon': true
              }" @click.stop="clickIcon(node)" />
                  <span>{{ node.data.EqClassName }}</span>
                </span>
                <span class="btn-con">
                  <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(node)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                  <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow(node)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="right-panel" v-if="!hasChildren">
          <EqList v-if="EqClassId" :EqClassId="EqClassId" :EqClassList="DetailItems" :type="type" :ref="'Eq'+EqClassId" @handleEqVita0="handleEqVita"></EqList>
        </div>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.设备分类')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.父级') + ':'" prop="ParentId">
              <el-tree-select v-model="formData.ParentId" :props="{ value: 'EqClassId', label: 'EqClassName', children: 'children' }" :data="ParentList" check-strictly filterable node-key="EqClassId" clearable :placeholder="$t('UI.请选择')" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码')" prop="EqClassCode">
              <el-input v-model="formData.EqClassCode" :placeholder="$t('UI.请输入')" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称')" prop="EqClassName">
              <el-input v-model="formData.EqClassName" :placeholder="$t('UI.请输入')" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="handleSave" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 设备履历 -->
    <el-dialog :title="$t('UI.设备履历')" v-model="dialogVitaVisible" :close-on-click-modal="false" class="dialog-medium" top="5vh">
      <el-tabs v-model="activeName1" type="border-card" style="position:relative;margin:20px">
        <el-tab-pane :label="$t('UI.设备运行过程')" name="first">
          <div style="padding:10px;width:500px;display:flex">
            <span style="line-height:28px">{{$t("UI.查询日期")}}：</span>
            <el-date-picker style="width:400px" v-model="searchDataChart.DataRangeChart" value-format="YYYY-MM-DD" type="daterange" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')" @change="GetEqRunningStatus(EqId )" :clearable="false">
            </el-date-picker>
          </div>
          <el-table :data="EqRunningStatus" max-height="400" header-cell-class-name="table-header" :empty-text="$t('UI.没有数据')" :row-style="StatusStyle">
            <!-- <el-table-column label="">
              <template #default="scope">
                {{ scope.$index == 0 ? "当前" : "" }}
              </template>
            </el-table-column> -->
            <el-table-column prop="EqRunningStatus" :label="$t('UI.设备状态')">
              <template #default="scope">
                <el-tag :type="
                        scope.row.EqRunningStatus == '3020'
                          ? 'primary'
                          : scope.row.EqRunningStatus == '3010'
                          ? 'success'
                          : scope.row.EqRunningStatus == '3030'
                          ? 'danger'
                          : scope.row.EqRunningStatus == '3040'
                          ? 'warning': 'info'
                      " disable-transitions>{{
                           scope.row.EqRunningStatus == "3020"
                            ? $t('UI.等待')
                            : scope.row.EqRunningStatus == "3010"
                            ? $t('UI.运行')
                            : scope.row.EqRunningStatus == "3030"
                            ? $t('UI.故障')
                            : scope.row.EqRunningStatus == "3040"
                            ? $t('UI.停机'):""
                      }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="StartDateTime" :label="$t('UI.开始时间')" :formatter="DateTimeFormatHMS">
            </el-table-column>
            <el-table-column prop="EndDateTime" :label="$t('UI.结束时间')" :formatter="DateTimeFormatHMS">
            </el-table-column>
            <!-- <el-table-column prop="ChangedTime" label="时间" :formatter="DateTimeFormatHMS">
            </el-table-column> -->
          </el-table>
        </el-tab-pane>
        <!-- <el-tab-pane label="设备运行历史" name="second">
          <el-table :data="EqRunningHistory" max-height="400" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header" :row-style="HistoryStyle">
            <el-table-column label="">
              <template #default="scope">
                {{ scope.$index == 0 ? "当前" : "" }}
              </template>
            </el-table-column>
            <el-table-column prop="EqStatus" label="设备状态">
              <template #default="scope">
                <el-tag :type="
                        scope.row.EqStatus === '100'
                          ? 'primary'
                          : scope.row.EqStatus === '200'
                          ? 'success'
                          : scope.row.EqStatus === '300'
                          ? 'danger'
                          : scope.row.EqStatus === '400'
                          ? 'warning'
                          : scope.row.EqStatus === '310'
                          ? 'info'
                          : ''
                      " disable-transitions>{{
                          scope.row.EqStatus === "100"
                            ? "等待"
                            : scope.row.EqStatus === "200"
                            ? "运行"
                            : scope.row.EqStatus === "300"
                            ? "故障"
                            : scope.row.EqStatus === "400"
                            ? "停机"
                            : scope.row.EqStatus === "310"
                            ? "保养"
                            : scope.row.EqStatus === "500"
                            ? "报废":""
                      }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="BeginTime" label="开始时间" :formatter="DateTimeFormatHMS">
            </el-table-column>
            <el-table-column prop="EndTime" label="结束时间">
              <template #default="scope">
                {{
                      $moment(scope.row.EndTime).format("YYYY-MM-DD HH:mm:ss") <
                      $moment(scope.row.BeginTime).format("YYYY-MM-DD HH:mm:ss")
                        ? ""
                        : $moment(scope.row.EndTime).format(
                            "YYYY-MM-DD HH:mm:ss"
                          )
                    }}
              </template>
            </el-table-column>
            <el-table-column prop="Memo" label="备注"> </el-table-column>
          </el-table>
        </el-tab-pane> -->
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="dialogVitaVisible = false" class="dialog-footer-sure" v-if="canEdit">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogVitaVisible = false" class="btn-close">{{
            $t("UI.关闭")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import EqList from "./EqList"
import bus from '@/assets/js/bus'
export default {
  name: 'Eq',
  data() {
    return {
      suffix: 'EQP.Equipment.',
      AreaList: [],
      WorkCenterList: [],
      tabClicks: [],
      activeName1: "first",
      EqRunningStatus: [],
      EqRunningHistory: [],
      searchDataChart: {
        DataRangeChart: [this.$moment().subtract(7, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
      },
      dialogVitaVisible: false,
      toolVisible: false,
      loading: true,
      editVisible: false,
      DetailItems: [],
      classItems: [],
      ParentList: [],
      showSetting: false,
      edit_loading: false,
      formData: {},
      EqId: "",
      ruleForm: {
        EqClassCode: [
          { required: true, message: this.$t("UI.请输入") + this.$t("UI.编码"), trigger: "change" }
        ],
        EqClassName: [
          { required: true, message: this.$t("UI.请输入") + this.$t("UI.名称"), trigger: "change" }
        ]
      },
      EqClassId: "",
      currentNodeKey: "",
      hasChildren: false,
      treeData: [],
    }
  },
  props: ["type"],
  components: { EqList },
  created() { },
  computed: {},
  async mounted() {
    this.InitClass();
  },
  methods: {
    clickIcon(node) {
      node.expanded = !node.expanded;
    },
    clickNode(data, node) {
      this.EqClassId = "";
      this.$nextTick(() => {
        this.currentNodeKey = node.data.EqClassId;
        this.EqClassId = node.data.EqClassId;
        this.hasChildren = node.data.hasChildren;
      });
    },
    handleEdit(node) {
      this.editVisible = true;
      this.edit_loading = false;
      this.$nextTick(() => {
        this.formData = JSON.parse(JSON.stringify(node.data));
        let json = (this.DetailItems || []).filter(a => a.EqClassId !== node.data.EqClassId);
        this.ParentList = this.GetTree(json, 0);
      });
    },
    addDetail() {
      this.editVisible = true;
      this.edit_loading = false;
      this.ParentList = this.GetTree(this.DetailItems || [], 0);
      this.$nextTick(() => {
        this.formData = {
          ParentId: "",
          EqClassCode: "",
          EqClassName: "",
          Memo: ""
        };
        this.$refs.formData && this.$refs.formData.resetFields();
      });
    },
    handleSave() {
      this.$refs.formData && this.$refs.formData.validate(valid => {
        if (!valid) return;
        let doc = this;
        if (doc.formData.ParentId === "" || doc.formData.ParentId == null) {
          doc.formData.ParentId = 0;
        }
        let url1 = doc.formData.EqClassId ? "/api/MaintMgmt/UpdateEqClass" : "/api/MaintMgmt/CreateEqClass";
        if (doc.edit_loading) return;
        doc.edit_loading = true;
        doc.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
          doc.edit_loading = false;
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            doc.editVisible = false;
            doc.InitClass();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    deleteRow(node) {
      let doc = this;
      doc.$confirmMsg(function () {
        doc.$http.get("/api/MaintMgmt/DeleteEqClassById", { id: node.data.EqClassId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.InitClass();
            if (doc.currentNodeKey == node.data.EqClassId) {
              doc.currentNodeKey = "";
              doc.EqClassId = "";
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    GetTree(data, parentid) {
      var doc = this;
      if (!Array.isArray(data)) return [];
      var tree = [];
      var isRoot = parentid === 0 || parentid === "" || parentid === null;
      var children = data.filter(function (a) {
        return a.ParentId == parentid || (isRoot && (a.ParentId == null || a.ParentId === "" || a.ParentId === 0));
      });
      for (var i in children) {
        var json = {};
        json.EqClassId = children[i].EqClassId;
        json.EqClassCode = children[i].EqClassCode;
        json.EqClassName = children[i].EqClassName;
        json.ParentId = children[i].ParentId;
        json.Memo = children[i].Memo;
        json.children = doc.GetTree(data, children[i].EqClassId);
        json.hasChildren = json.children && json.children.length > 0;
        tree.push(json);
      }
      return tree;
    },
    StatusStyle: function ({ row, rowIndex }) {
      // if (rowIndex == 0) {
      //   return "background:#f0f9eb";
      // }
    },
    HistoryStyle: function ({ row, rowIndex }) {
      if (rowIndex == 0) {
        return "background:#f0f9eb";
      }
    },
    //设备履历
    handleEqVita(index, item) {
      this.activeName1 = "first"
      this.GetEqRunningStatus(item.EqId);
      // this.GetEqRunningHistory(item.EqId);
      this.dialogVitaVisible = true;
    },
    GetEqRunningStatus(EqId) {
      this.EqId = EqId
      var doc = this;
      // var url = "/api/EqRunningStatus/GetSortedList";
      let start = this.searchDataChart.DataRangeChart[0]
      let end = this.searchDataChart.DataRangeChart[1]
      var url = "/api/FactoryModel/GetResume?EqId=" + EqId + "&startDateTime=" + start + "&endDateTime=" + end;
      var sortFilter = {};
      // var filter = [];
      // sortFilter.Sortings = { ["ChangedTime"]: "DESC" };
      // filter.push({
      //   FieldName: "EqId",
      //   Value: EqId,
      //   Operator: "Equals"
      // });
      // sortFilter.filterConditions = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EqRunningStatus = res.data != 'null' ? JSON.parse(res.data).EqRunningStatus.slice(0, 10) : []; //取前十条记录
        }
      });
    },
    // GetEqRunningHistory(EqId) {
    //   var doc = this;
    //   var url = "/api/EqRunningHistory/GetSortedList";
    //   var sortFilter = {};
    //   var filter = [];
    //   sortFilter.Sortings = { ["EndTime"]: "DESC" };
    //   filter.push({
    //     FieldName: "EqId",
    //     Value: EqId,
    //     Operator: "Equals"
    //   });
    //   sortFilter.filterConditions = filter;
    //   this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
    //     if (res.status == 200) {
    //       doc.EqRunningHistory = JSON.parse(res.data).slice(0, 10); //取前十条记录
    //     }
    //   });
    // },
    showClass() {
      this.editVisible = true;
    },

    InitClass() {
      var doc = this;
      var url = '/api/MaintMgmt/GetEqClassList';
      var sortFilter = { sortConditions: [{ FieldName: "EqClassId", Operator: "ASC" }] };
      sortFilter.filterConditions = [];
      doc.classItems = [];
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        doc.showSetting = true;
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection || [];
          doc.DetailItems = result;
          doc.classItems = doc.GetTree(result, 0);
          if (doc.classItems.length > 0 && !doc.currentNodeKey) {
            doc.currentNodeKey = doc.classItems[0].EqClassId;
            doc.EqClassId = doc.classItems[0].EqClassId;
          }
          doc.$nextTick(() => {
            if (doc.$refs.tree && doc.currentNodeKey) {
              doc.$refs.tree.setCurrentKey(doc.currentNodeKey);
            }
          });
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    exportExcel() {
      var doc = this;
      var url = "/api/FactoryModel/GetEqList";
      var sortFilter = {}
      var filters = [];
      filters.push({
        FieldName: "IsEnable",
        FieldValues: [true],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          var aoa = [
            // [
            //   "EqName",
            //   "EqSpec",
            //   "AssetCode",
            //   "ExFactoryCode",
            //   "ExFactoryDate",
            //   "Manufacturer",
            //   "EqPower",
            //   "EqSize",
            //   "EqWeight",
            //   "HasEqManual",
            //   "EqControlSystem",
            //   "MeasuredCT",
            //   "AcceptanceDate",
            //   "WarrantyPeriod",
            // ],
            [
              this.$t("UI.生产中心"),
              this.$t("UI.设备分类"),
              this.$t("UI.设备编码"),
              this.$t("UI.设备名称"),
              this.$t("UI.品牌"),
              this.$t("UI.规格型号"),
              // this.$t('UI.生产厂家'),
              // this.$t('UI.设备功率（单位kw）'),
              // this.$t('UI.设备尺寸（单位mm）'),
              // this.$t('UI.设备重量（单位kg）'),
              // this.$t('UI.是否有设备手册'),
              // this.$t('UI.控制系统'),
              // "实测CT(S)",
              // this.$t('UI.验收时间'),
              // this.$t('UI.质保期（年）'),
              // this.$t('UI.设备状态'),
              // this.$t('UI.处置意见'),
              // this.$t('UI.其他')
            ],
          ];

          for (var i = 0; i < result.length; i++) {
            // result[i].HasEqManual = result[i].HasEqManual ? this.$t('UI.是') : this.$t('UI.否');
            // result[i].ExFactoryDate = result[i].ExFactoryDate ? this.$moment(result[i].ExFactoryDate).format("YYYY-MM-DD") : ""
            // result[i].AcceptanceDate = result[i].AcceptanceDate ? this.$moment(result[i].AcceptanceDate).format("YYYY-MM-DD") : ""
            let arr = [
              result[i].WorkCenterName,
              result[i].EqClassName,
              result[i].EqCode,
              result[i].EqName,
              result[i].EqBrand,
              result[i].EqSpec,
              // result[i].Manufacturer,
              // result[i].EqPower,
              // result[i].EqSize,
              // result[i].EqWeight,
              // result[i].HasEqManual,
              // result[i].EqControlSystem,
              // result[i].MeasuredCT,
              // result[i].AcceptanceDate,
              // result[i].WarrantyPeriod,
              // "",
              // "",
              // "",
            ];
            aoa.push(arr);
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae =
            this.$t("UI.设备") +
            this.$moment(Date.now()).format("YYYYMMDDHHmmss") +
            ".xlsx";
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    }
  },
}
</script>
<style scoped>
.setBtn {
  position: absolute;
  right: 30px;
  top: 26px;
  font-size: 24px !important;
  cursor: pointer;
}
.setBtn >>> .el-icon-setting,
.setBtn >>> .el-icon-setting {
  font-size: 24px;
  color: #333333;
}
.container >>> .el-tabs__header {
  /* padding-right: 30px;  */
}
.container1 {
  position: relative;
}
.container1 .setBtn {
  top: 6px;
  right: 0;
}
.container1 >>> .el-tabs__header {
  /* padding-right: 30px; */
}
</style>

