<template>
  <div>
    <el-tabs v-model="activeName" type="card" @tab-click="handleClick">
      <el-tab-pane :label="item.EnergyName" :name="item.EnergyId+''" v-for="(item,index) in EnergyList" :key="index">
      </el-tab-pane>
    </el-tabs>
    <el-container :style="{height: $store.state.maxTableHeight+'px',border:' 1px solid #dcdcdc'}">
      <el-aside style="position: relative;width:50%;border-right: 1px solid #dcdcdc;padding:10px 0">
        <el-tabs v-model="activeName1" style="padding:0 20px">
          <el-tab-pane name="first" :label="$t('UI.能源阶段')">
          </el-tab-pane>
        </el-tabs>
        <el-button type="primary" class="add-btn" @click="add1">{{ $t('UI.添加') }}</el-button>
        <div class="el-content">
          <!-- <el-table stripe :max-height="$store.state.maxTableHeight - 140" :data="[{}]" border row-class-name="tree-table-row" header-cell-class-name="table-header">
            <el-table-column label="阶段名">
            </el-table-column>
          </el-table>
          <el-tree ref="tree" :data="dataList" node-key="EnergyPhaseId" :props="defaultProps" :highlight-current="true" :expand-on-click-node="false" :check-on-click-node="false" @node-click="clickNode" :check-strictly="true" :default-checked-keys="defaultCheckList" :default-expanded-keys="defaultExpandedKeys" @node-expand="handleNodeExpand" @node-collapse="handleNodeCollapse">
            <span class="custom-tree-node" slot-scope="{ node, data }" style="position:relative;width:100%">
              <span>{{ node.label }}</span>
              <span style="position:absolute;right:10px;top:0px;height:100%" @click.stop>
                <div style="display:flex;height:100%;align-items:center">
                  <div class="actionBtn actionBtnBlue" @click.stop="() => edit1(data)">
                    <span>{{$t("UI.编辑")}}</span>
                  </div>
                  <div class="actionBtn actionBtnRed" @click="() => delete1(node, data)">
                    <span>删除</span>
                  </div>
                </div>
              </span>
            </span>
          </el-tree> -->
          <el-table :height="$store.state.maxTableHeight - 100" :data="dataList" :tree-props="{children: 'children', hasChildren: 'hasChildren'}" row-key="EnergyPhaseId" border row-class-name="tree-table-row" header-cell-class-name="table-header" default-expand-all @row-click="clickNode" :row-style="rowStyle">
            <el-table-column :label="$t('UI.序号')">
              <template #default="{$index}">{{ $index + 1 }}</template>
            </el-table-column>
            <el-table-column :label="$t('UI.阶段名')" prop="PhaseName">
            </el-table-column>
            <el-table-column :label="$t('UI.操作')" width="100" align="center">
              <template #default="scope">
                <div style="display:flex">
                  <div class="actionBtn actionBtnBlue" @click.stop="edit1(scope.row)">
                    <span>{{$t("UI.编辑")}}</span>
                  </div>
                  <div class="actionBtn actionBtnRed" @click.stop="delete1(scope.row)">
                    <span>{{ $t('UI.删除') }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-aside>
      <el-main style="position: relative;width:50%;padding:10px 0">
        <el-tabs v-model="activeName1" style="padding:0 20px">
          <el-tab-pane name="first">
            <template #label>
              <span>{{ $t('UI.计量仪表') }}<span v-if="clickName">【{{clickName}}】</span></span>
            </template>
          </el-tab-pane>
        </el-tabs>
        <!-- <el-button type="primary" class="add-btn" @click="add2" v-if="clickId">添加</el-button> -->
        <div class="el-content">
          <el-table :height="$store.state.maxTableHeight - 100" :data="dataList2" border ref="multipleTable" header-cell-class-name="table-header">
            <el-table-column :label="$t('UI.序号')">
              <template #default="{$index}">{{ $index + 1 }}</template>
            </el-table-column>
            <el-table-column prop="GaugeName" :label="$t('UI.计量仪表')">
              <template #default="scope">
                <div v-if="scope.row.canEdit">
                  <el-select v-model="scope.row.GaugeId" placeholder="" :clearable="false" @change="changeGaugeId(scope.row)">
                    <el-option v-for="(item, index) in GaugeList" :key="index" :label="item.GaugeName" :value="item.GaugeId"></el-option>
                  </el-select>
                </div>
                <div v-else>{{scope.row.GaugeName}}</div>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.操作')" width="100" align="center">
              <template #header>
                <div v-if="clickId">
                  <el-tooltip :content="$t('UI.添加')" placement="left">
                    <el-button circle icon="el-icon-plus" @click="add2()"></el-button>
                  </el-tooltip>
                </div>
                <div v-else>{{ $t('UI.操作') }}</div>

              </template>
              <template #default="scope">
                <div style="display:flex">
                  <div class="actionBtn actionBtnBlue" v-if="!scope.row.canEdit" @click="edit2(scope.$index, scope.row)">
                    <span>{{$t("UI.编辑")}}</span>
                  </div>
                  <div class="actionBtn actionBtnBlue" v-else-if="scope.row.EnergyPhaseGaugeId" @click="scope.row.canEdit=false">
                    <span>{{ $t('UI.取消') }}</span>
                  </div>
                  <div class="actionBtn actionBtnRed" @click="delete2(scope.$index, scope.row)">
                    <span>{{ $t('UI.删除') }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-main>
    </el-container>
    <!--添加能源阶段 弹出框 -->
    <el-dialog draggable custom-class="diglog-small" :append-to-body="true" :title="dialogName1" v-model="editVisible1" :close-on-click-modal="false">
      <el-form ref="formData1" :model="formData1" label-width="100px" :rules="ruleForm1">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.能源介质')" prop="EnergyId">
              <el-select v-model="formData1.EnergyId" placeholder="" class="search-input" clearable>
                <el-option v-for="(item, index) in EnergyList" :key="index" :label="item.EnergyName" :value="item.EnergyId"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.父级')" prop="ParentName">
              <el-cascader v-model="formData1.ParentId" :options="dataList" @change="handleChange" :show-all-levels="false" :props="{ checkStrictly: true,label:'PhaseName',value:'EnergyPhaseId',emitPath:false }"></el-cascader>
              <!-- <el-select v-model="formData1.ParentId" placeholder="" class="search-input" clearable>
                  <el-option v-for="(item, index) in ParentSelect" :key="index" :label="item.PhaseName" :value="item.EnergyPhaseId"></el-option>
                </el-select> -->
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.阶段名') + ':'" prop="PhaseName">
              <el-input v-model="formData1.PhaseName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData1.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit1" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible1 = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!--添加计量仪表 弹出框 -->
    <!-- <div class="edit-container" v-if="editVisible2">
      <span class="edit-container-head">
        {{dialogName2}}
      </span>
      <span class="edit-container-footer">
        <el-button @click="saveEdit2" type="primary" v-show="clickId!=''" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确 定") }}</el-button>
        <el-button type="info" @click="editVisible2 = false" class="dialog-footer-cancel">{{ $t("UI.取 消") }}</el-button>
      </span>
      <div class="edit-content">
        <el-form ref="formData2" :model="formData2" label-width="100px" :rules="ruleForm2">
          <el-row :gutter="10">
            <el-col :span="24">
              <el-form-item label="仪表" prop="GaugeId">
                <el-select v-model="formData2.GaugeId" placeholder="" class="search-input" clearable>
                  <el-option v-for="(item, index) in GaugeList" :key="index" :label="item.GaugeName" :value="item.GaugeId"></el-option>
                </el-select>
              </el-form-item>
            </el-col>

          </el-row>

        </el-form>
      </div>
    </div> -->
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      clickId: "",
      clickName: "",
      EnergyList: [],
      activeName: "0",
      activeName1: 'first',
      editVisible1: false,
      dialogName1: "",
      editVisible2: false,
      dialogName2: "",
      edit_loading: false,
      formData1: {},
      formData2: {},
      ParentSelect: [],
      defaultExpandedKeys: [],
      dataList2: [],
      dataList: [],
      GaugeList: [],
      defaultProps: {
        children: 'children',
        label: 'PhaseName',
      },
      defaultCheckList: [],
      ruleForm1: {
        EnergyId: [
          { required: true, message: this.$t('UI.请选择能源介质'), trigger: "change" }
        ],
        PhaseName: [
          { required: true, message: this.$t('UI.请输入阶段名称'), trigger: "change" }
        ],
      },
      ruleForm2: {
        GaugeId: [
          { required: true, message: this.$t('UI.请选择计量仪表'), trigger: "change" }
        ],
      }
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.InitEnergyList()
    this.InitGaugeList()
  },
  methods: {

    rowStyle: function ({ row, rowIndex }) {
      if (row.EnergyPhaseId == this.clickId) {
        return { background: "#c0c0c0 !important" }
      }
    },
    // 树节点展开
    handleNodeExpand(data) {
      // 保存当前展开的节点
      let flag = false
      this.defaultExpandedKeys.some(item => {
        if (item === data.EnergyPhaseId) { // 判断当前节点是否存在， 存在不做处理
          flag = true
          return true
        }
      })
      if (!flag) { // 不存在则存到数组里
        this.defaultExpandedKeys.push(data.EnergyPhaseId)
      }
    },
    // 树节点关闭
    handleNodeCollapse(data) {
      let index = this.defaultExpandedKeys.indexOf(data.EnergyPhaseId)
      if (index > -1) {
        this.defaultExpandedKeys.splice(index, 1)
      }
    },
    handleChange(e) {

    },
    InitEnergyList: function () {
      var doc = this;
      var url = "/api/EnergyMgmt/GetEnergyList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.success == true) {
          doc.EnergyList = JSON.parse(res.result);
          if (this.EnergyList.length > 0) {
            this.activeName = this.EnergyList[0].EnergyId + ''
            this.getDataPhase()
          }
        }
      });
    },
    InitGaugeList() {
      var doc = this;
      var url = "/api/Gauge/GetList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.success == true) {
          doc.GaugeList = JSON.parse(res.result);

        }
      });
    },
    getDataPhase() {
      this.ParentSelect = []
      // this.dataList = []
      var sortFilter = {
        Sortings: { ["EnergyPhaseId"]: "ASC" },
      };
      var filters = [];
      filters.push({
        FieldName: "EnergyId",
        Value: parseInt(this.activeName),
        Operator: "Equals"
      });

      sortFilter.Filters = filters;
      this.loading = true;
      this.$http
        .post("/api/EnergyPhase/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 1) {
            let result = JSON.parse(res.result);
            this.ParentSelect = result
            let data = this.buildTree(result, 0)
            this.dataList = data
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    buildTree(array, ParentId = null) {
      let tree = []
      for (let item of array) {
        if (item.ParentId === ParentId) {
          let children = this.buildTree(array, item.EnergyPhaseId)
          if (children.length) {
            item.children = children
          }
          tree.push(item)
        }
      }
      return tree
    },
    handleClick() {
      this.$nextTick(function () {
        this.clickId = ""
        this.clickName = ""
        this.defaultExpandedKeys = []
        this.defaultCheckList = []
        this.dataList2 = []
        this.getDataPhase()
      })
    },
    add1() {
      this.editVisible1 = true
      this.dialogName1 = this.$t('UI.新增阶段')
      this.$nextTick(function () {
        this.formData1 = {
          EnergyId: parseInt(this.activeName),
          PhaseName: "",
        }
        this.$refs.formData1.resetFields();
      })
    },
    edit1(data) {
      this.dialogName1 = this.$t('UI.编辑阶段')
      this.formData1 = JSON.parse(JSON.stringify(data))
      delete this.formData1.children
      this.editVisible1 = true

    },
    delete1(data) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/EnergyPhase/Delete";
        doc.$http.get(url, { id: data.EnergyPhaseId }).then(res => {
          if (res.status == 1) {
            doc.$message.success(doc.$t("UI.删除成功"));
            let index = doc.defaultExpandedKeys.indexOf(data.EnergyPhaseId)
            if (index > -1) {
              doc.defaultExpandedKeys.splice(index, 1)
            }
            doc.getDataPhase();
            if (data.EnergyPhaseId == doc.clickId) {
              doc.clickId = ""
              doc.clickName = ""
              doc.dataList2 = []
            }
          } else {
            doc.$message.error(this.resMessage(res));
          }
        });
      });
    },
    saveEdit1() {
      this.$refs["formData1"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData1.EnergyPhaseId
            ? "/api/EnergyPhase/Update"
            : "/api/EnergyPhase/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData1)).then(res => {
            if (res.success == true) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.edit_loading = false;
              this.editVisible1 = false

              doc.getDataPhase();
            } else {
              doc.edit_loading = false
              doc.$message.error(this.resMessage(res));
            }
          });
        }
      });
    },
    //点击节点菜单
    clickNode(data) {
      // this.$refs.tree.setCheckedKeys([])
      this.clickId = data.EnergyPhaseId
      this.clickName = data.PhaseName
      this.defaultCheckList = [data.EnergyPhaseId]
      this.$http.get("/api/EnergyPhase/GetById?id=" + data.EnergyPhaseId).then(res => {
        if (res.success) {
          let result = JSON.parse(res.result)
          this.dataList2 = result.EnergyPhaseGauge
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    add2() {
      // this.editVisible2 = true
      // this.dialogName2 = this.$t('UI.新增计量仪表')
      // this.formData2 = {
      // }
      this.dataList2.push({
        GaugeId: "",
        canEdit: true
      })
    },
    edit2(index, row) {
      // this.editVisible2 = true
      // this.dialogName2 = this.$t('UI.编辑计量仪表')
      // this.formData2 = JSON.parse(JSON.stringify(row))
      row.canEdit = true
    },
    delete2(index, row) {
      var doc = this;
      if (row.EnergyPhaseGaugeId) {
        doc.$confirmMsg(function () {
          var url = "/api/EnergyPhase/DeleteGauge";
          doc.$http.get(url, { energyPhaseId: row.EnergyPhaseId, gaugeId: row.GaugeId }).then(res => {
            if (res.status == 1) {
              doc.$message.success(doc.$t("UI.删除成功"));
              doc.getEnergyPhaseById()
            } else {
              doc.$message.error(this.resMessage(res));
            }
          });
        });
      } else {
        this.dataList2.splice(index, 1)
      }

    },
    saveEdit2() {
      this.$refs["formData2"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData2.EnergyPhaseGaugeId
            ? "/api/EnergyPhase/UpdateGauge?energyPhaseGaugeId=" + this.formData2.EnergyPhaseGaugeId + "&gaugeId=" + this.formData2.GaugeId
            : "/api/EnergyPhase/CreateGauge?energyPhaseId=" + this.clickId + "&gaugeId=" + this.formData2.GaugeId;
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.get(url1).then(res => {
            if (res.success == true) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.edit_loading = false;
              doc.getEnergyPhaseById()

            } else {
              doc.edit_loading = false
              doc.$message.error(this.resMessage(res));
            }
          });
        }
      });
    },
    changeGaugeId(row) {
      if (!row.GaugeId) {
        return
      }
      let doc = this;
      let url1 = row.EnergyPhaseGaugeId
        ? "/api/EnergyPhase/UpdateGauge?energyPhaseGaugeId=" + row.EnergyPhaseGaugeId + "&gaugeId=" + row.GaugeId
        : "/api/EnergyPhase/CreateGauge?energyPhaseId=" + this.clickId + "&gaugeId=" + row.GaugeId;
      this.$http.get(url1).then(res => {
        if (res.success == true) {
          doc.$message.success(doc.$t("UI.保存成功"));
          row.canEdit = false
          this.getEnergyPhaseById()

        } else {
          doc.edit_loading = false
          doc.$message.error(this.resMessage(res));
        }
      });
    },
    getEnergyPhaseById() {
      this.$http.get("/api/EnergyPhase/GetById?id=" + this.clickId).then(res => {
        if (res.success) {
          let result = JSON.parse(res.result)
          this.dataList2 = result.EnergyPhaseGauge
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    }
  },
}
</script>

<style scoped>
.el-content {
  position: relative;
  width: 100%;
  height: calc(100% - 60px);
  overflow: auto;
}
.el-content::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 6px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 6px;
}
.add-btn {
  position: absolute;
  right: 20px;
  top: 10px;
}
>>> .el-tree--highlight-current
  .el-tree-node.is-current
  > .el-tree-node__content,
>>> .is-checked > .el-tree-node__content {
  background-color: #cecece;
}
>>> .custom-current-class {
  background-color: #cecece;
}
.custom-tree-node {
  line-height: 44px;
  font-size: 14px;
}
>>> .el-tree-node__content {
  height: 44px;
}
>>> .el-tree {
  max-height: calc(100% - 43px);
  overflow: auto;
}
>>> .el-tree::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 6px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 6px;
}
>>> .tree-table-row {
  cursor: pointer;
}
</style>
<style>
</style>
