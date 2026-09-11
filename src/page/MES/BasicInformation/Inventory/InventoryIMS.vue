<template>
  <div v-dialogDrag class="view">
    <div class="container" v-loading="loading">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar :title="$t('UI.存货分类')" :show-quick="false" :show-query="false" :show-refresh="false">
            <template #actions>
              <el-button class="add-action-btn" @click="addDetail()" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加分类') }}</el-button>
            </template>
          </SearchToolbar>
          <el-tree class="custom-tree" ref="tree" :indent="0" :data="classItems" default-expand-all :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'250px',height:$store.state.maxTableHeight + 48 + 'px','box-sizing':'border-box',overflow:'auto','margin-top':'10px'}" node-key="InventoryClassId" :current-node-key="currentNodeKey" @node-click="clickNode">
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span class="label-con">
                  <i :class="{
                'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0), // 节点收缩且有子节点
                'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0), // 节点展开且有子节点
                'tree-node-icon': true
              }" @click.stop="clickIcon(node)" />
                  <span>
                    {{ node.data.InventoryClassName }}
                  </span>
                </span>
                <span class="btn-con">
                  <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(node)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                  <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow(node)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="right-panel" v-show="InventoryClassId && !hasChildren">
          <InventoryList
            v-if="listMounted"
            ref="inventoryList"
            :InventoryClassId="InventoryClassId"
            :InventoryClassList="classItems"
          />
        </div>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.存货分类')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.父类') + ':'" prop="ParentId">
              <el-tree-select v-model="formData.ParentId" :props="{ value: 'InventoryClassId', label: 'InventoryClassName',children: 'children'}" :data="ParentList" check-strictly filterable node-key="InventoryClassId" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="InventoryClassCode">
              <el-input v-model="formData.InventoryClassCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="InventoryClassName">
              <el-input v-model="formData.InventoryClassName">
              </el-input>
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
  </div>
</template>

<script>
import InventoryList from "./InventoryList"
import bus from '@/assets/js/bus'
export default {
  name: 'Inventory',
  data() {
    return {
      suffix: 'BAS.Inventory.',
      loadingERPSync: false,
      dialogLoading: false,
      loading: true,
      activeName: "",
      InventoryClassList: [],
      classItems: [],
      SearchParamsList: [],
      editVisible: false,
      showSetting: false,
      InventoryClassGrade: [],
      ClassGrade: [],
      ParentList: [],
      loadingInventory: true,
      tabList: [],
      listVisible: true,
      edit_loading: false,
      formData: {},
      ruleForm: {
        InventoryClassGrade: [
          { required: true, message: this.$t('UI.请选择分类等级'), trigger: "change" }
        ],
        InventoryClassCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        InventoryClassName: [
          { required: true, message: this.$t('UI.请选择名称'), trigger: "change" }
        ]
      },
      searchData: {
        InventoryClassId: "",
        PageIndex: 1,
        PageSize: 20
      },
      searchDataM: {
        InventoryClassId: "",
        PageIndex: 1,
        PageSize: 20
      },
      TotalCount: 0,
      TotalCountM: 0,
      SearchInvClassList: [],
      InventoryClassId: "",
      currentNodeKey: "",
      hasChildren: false,
      listMounted: false,
    }
  },
  created() {
    bus.$on('update-inventoryclass', msg => {
      this.InitInventoryClass()
    })
    bus.$on('update-inventory', () => {
      if (this.$refs.inventoryList) {
        this.$refs.inventoryList.firstInit()
      }
    })
  },
  components: { InventoryList },
  mounted() {
    this.InitInventoryClass()
  },
  methods: {
    clickIcon(node) {
      node.expanded = !node.expanded;
    },
    clickNode(data, node) {
      this.currentNodeKey = node.data.InventoryClassId
      this.InventoryClassId = node.data.InventoryClassId
      this.hasChildren = !!node.data.hasChildren
      if (!this.hasChildren) {
        this.listMounted = true
      }
    },
    handleEdit(node) {
      this.editVisible = true;
      this.edit_loading = false;
      this.$nextTick(function () {
        this.formData = JSON.parse(JSON.stringify(node.data));
        let json = (this.InventoryClassList || []).filter(a => { return a.InventoryClassId != node.data.InventoryClassId });
        this.ParentList = [];
        this.GetTreeNoData(json, 0).then((res) => {
          this.ParentList = Array.isArray(res) ? res : [];
        }).catch(() => {
          this.ParentList = [];
        });
      });
    },
    handleSave() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (doc.formData.ParentId == "") {
            doc.formData.ParentId = 0;
          }
          let url1 = doc.formData.InventoryClassId ? '/api/MasterData/UpdateInventoryClass' : '/api/MasterData/CreateInventoryClass';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.InventoryClassId) {
                doc.searchData.PageIndex = 1;
              }
              doc.InitInventoryClass();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    deleteRow(node) {
      let doc = this
      doc.$confirmMsg(function () {
        var url = '/api/MasterData/DeleteInventoryClassById';
        doc.$http.get(url, { 'id': node.data.InventoryClassId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"))
            doc.InitInventoryClass();
            if (doc.currentNodeKey == node.data.InventoryClassId) {
              doc.currentNodeKey = ""
              doc.InventoryClassId = ""
            }
          }
          else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      });
    },
    addDetail() {
      this.editVisible = true;
      this.edit_loading = false;
      this.GetTreeNoData(this.InventoryClassList || [], 0).then((res) => {
        this.ParentList = Array.isArray(res) ? res : [];
      }).catch(() => {
        this.ParentList = [];
      });
      this.$nextTick(function () {
        this.formData = {
          InventoryClassGrade: 1,
          ParentId: '',
          InventoryClassCode: '',
          InventoryClassName: '',
          Memo: ''
        }
        this.$refs.formData.resetFields();
      });
    },
    InitInventoryClass: function () {
      var doc = this;
      var url = '/api/MasterData/GetInventoryClassList';
      var sortFilter = {
        // pageCondition: {
        //   PageIndex: this.searchData.PageIndex,
        //   PageSize: this.searchData.PageSize
        // }
      }
      var filters = [];
      if (this.searchData.InventoryClassId != "") {
        filters.push({
          FieldName: "InventoryClassId",
          FieldValues: [doc.searchData.InventoryClassId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters
      doc.classItems = []
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        this.showSetting = true
        if (res.status == 200) {
          doc.TotalCount = res.data.TotalCount;
          doc.classItems = res.data.Collection;
          doc.InventoryClassList = res.data.Collection;
          doc.classItems = doc.GetTree(doc.classItems, 0);
          if (doc.classItems.length > 0) {
            // let n = (doc.classItems[0].InventoryClassId).toString()
            // this.tabList = [n]
            // this.activeName = n
            if (doc.currentNodeKey == "") {
              const first = doc.classItems[0]
              this.currentNodeKey = first.InventoryClassId
              this.InventoryClassId = first.InventoryClassId
              this.hasChildren = !!first.hasChildren
              if (!this.hasChildren) {
                this.listMounted = true
              }
            }
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
            });
          }
        }
      });

    },
    GetTree: function (data, parentid) {//循环获取父节点
      var doc = this;
      var tree = [];
      var json = {};
      var children = data.filter(function (a) { return a.ParentId == parentid });
      for (var i in children) {
        json = {};
        json.InventoryClassId = children[i].InventoryClassId;
        json.InventoryClassCode = children[i].InventoryClassCode;
        json.InventoryClassName = children[i].InventoryClassName;
        json.ParentId = children[i].ParentId;
        json.Memo = children[i].Memo;
        json.children = doc.GetTree(data, children[i].InventoryClassId);
        json.hasChildren = json.children.length > 0;
        tree.push(json);
      }
      return tree;
    },
    GetTreeNoData: async function (data, parentid) {//循环获取父节点
      var doc = this;
      if (!Array.isArray(data)) return [];
      var tree = [];
      var children = data.filter(function (a) { return a.ParentId == parentid });
      for (var i in children) {
        var res = await doc.getInventoryList(children[i].InventoryClassId);
        if (res && res.length == 0) {
          var json = {};
          json.InventoryClassId = children[i].InventoryClassId;
          json.InventoryClassCode = children[i].InventoryClassCode;
          json.InventoryClassName = children[i].InventoryClassName;
          json.ParentId = children[i].ParentId;
          json.Memo = children[i].Memo;
          json.children = await doc.GetTreeNoData(data, children[i].InventoryClassId);
          json.hasChildren = json.children && json.children.length > 0;
          tree.push(json);
        }
      }
      return tree;
    },
    getInventoryList(InventoryClassId) {
      var doc = this;
      var url = '/api/MasterData/GetInventoryList';
      var sortFilter = {
        filterConditions: [
          { FieldName: 'InventoryClassId', FieldValues: [InventoryClassId], Operator: 'Equals' }
        ]
      }
      return new Promise((resolve, reject) => {
        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            resolve(res.data.Collection);
          } else {
            doc.$message.error(doc.resMessage(res));
            reject();
          }
        });
      });
    },
  }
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
.container1 {
  position: relative;
}
.container1 .setBtn {
  top: 6px;
  right: 0 !important;
}
.left-search i {
  position: absolute;
  text-align: center;
  right: 0;
  top: 0;
  cursor: pointer;
  width: 20px;
  height: 28px;
  line-height: 28px;
  font-size: 14px;
}
</style>

