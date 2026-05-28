<template>
  <div v-dialogDrag>
    <div class="container container1" v-loading="loading">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar :title="$t('UI.单位组列表')" :show-quick="false" :show-query="false" :show-refresh="false">
            <template #actions>
              <el-button class="add-action-btn" @click="addDetail()" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加单位组') }}</el-button>
            </template>
          </SearchToolbar>
          <el-tree class="custom-tree" ref="tree" :indent="0" :data="classItems" default-expand-all :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'250px',height:$store.state.maxTableHeight + 48 + 'px','box-sizing':'border-box',overflow:'auto','margin-top':'10px'}" node-key="UnitGroupId" :current-node-key="currentNodeKey" @node-click="clickNode">
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span class="label-con">
                  <i :class="{
                    'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0), // 节点收缩且有子节点
                    'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0), // 节点展开且有子节点
                    'tree-node-icon': true
                  }" @click.stop="clickIcon(node)" />
                  <span>
                    {{ node.data.UnitGroupName }}
                  </span>
                </span>
                <span class="btn-con">
                  <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(node.data)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                  <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow(node.data)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="right-panel">
          <UnitList v-if="UnitGroupId" :UnitGroupId="UnitGroupId" :ref="'Unit'+UnitGroupId" :IsFixedExchangeRate="IsFixedExchangeRate" :UnitGroupList="classItems"></UnitList>
        </div>
      </div>
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.单位组')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.单位组编码') + ':'" prop="UnitGroupCode">
              <el-input v-model="formData.UnitGroupCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.单位组名称') + ':'" prop="UnitGroupName">
              <el-input v-model="formData.UnitGroupName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.固定转换率') + ':'" prop="IsFixedExchangeRate">
              <el-switch v-model="formData.IsFixedExchangeRate"></el-switch>
            </el-form-item>
          </el-col>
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
import UnitList from "./UnitList"
import bus from '@/assets/js/bus'
export default {
  name: 'Unit',
  data() {
    return {
      suffix: 'BAS.Unit.',
      loadingERPSync: false,
      showTab: false,
      tabClicks: [],
      activeName1: "first",
      EquipmentRunningStatus: [],
      EquipmentRunningHistory: [],
      searchDataChart: {
        DataRangeChart: [this.$moment().subtract(7, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
      },
      dialogVitaVisible: false,
      toolVisible: false,
      loading: true,
      Parents: [],
      editVisible: false,
      DetailItems: [],
      activeName: "0",
      classItems: [],
      showSetting: false,
      listVisible: true,
      edit_loading: false,
      formData: {},
      ruleForm: {
        UnitGroupCode: [
          { required: true, message: this.$t('UI.请输入单位组编码'), trigger: "change" }
        ],
        UnitGroupName: [
          { required: true, message: this.$t('UI.请输入单位组名称'), trigger: "change" }
        ]
      },
      UnitGroupId: "",
      IsFixedExchangeRate: false,
      currentNodeKey: "",
      hasChildren: false,
    }
  },
  components: { UnitList },
  created() { },
  computed: {},
  mounted() {
    this.InitClass()
  },
  methods: {
    clickIcon(node) {
      node.expanded = !node.expanded;
    },
    clickNode(data, node) {
      this.UnitGroupId = ""
      this.$nextTick(() => {
        this.currentNodeKey = node.data.UnitGroupId
        this.UnitGroupId = node.data.UnitGroupId
        this.IsFixedExchangeRate = node.data.IsFixedExchangeRate
        this.hasChildren = node.data.hasChildren;
      })
    },
    InitClass() {
      var doc = this;
      var url = '/api/MasterData/GetUnitGroupList';
      var sortFilter = { sortConditions: [{ FieldName: "UnitGroupId", Operator: "ASC" }] }
      var filters = [];
      sortFilter.filterConditions = filters
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        this.showSetting = true
        if (res.status == 200) {
          doc.classItems = JSON.parse(res.data).Collection;
          this.activeName = doc.classItems.length > 0 ? doc.classItems[0].UnitGroupId + "" : ""
          this.DetailItems = JSON.parse(JSON.stringify(this.classItems))
          if (doc.classItems.length > 0) {
            if (doc.currentNodeKey == "") {
              this.currentNodeKey = doc.classItems[0].UnitGroupId
              this.UnitGroupId = doc.classItems[0].UnitGroupId
            }
            this.$nextTick(() => {
              this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
            });
          }
        } else {
          this.$message.error(this.resMessage(res));
        }
      });

    },
    addDetail() {
      this.editVisible = true;
      this.edit_loading = false;
      this.$nextTick(function () {
        this.formData = {
          UnitGroupCode: '',
          UnitGroupName: '',
          Memo: ''
        }
        this.$refs.formData.resetFields();
      });
    },

    handleEdit(row) {
      this.editVisible = true;
      this.edit_loading = false;
      this.$nextTick(function () {
        this.formData = JSON.parse(JSON.stringify(row));
      });
    },

    deleteRow(row) {
      let doc = this
      doc.$confirmMsg(function () {
        if (row.UnitGroupId) {
          var url = '/api/MasterData/DeleteGroupById';
          doc.$http.get(url, { 'id': row.UnitGroupId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"))
              doc.InitClass();
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          })
        }
      });
    },
    handleSave() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.UnitGroupId ? '/api/MasterData/UpdateGroup' : '/api/MasterData/CreateGroup';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitClass();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });

    },
    handleDelete(index, row) {
      let doc = this
      doc.$confirmMsg(function () {
        var url = '/api/MasterData/DeleteGroupById';
        doc.$http.get(url, { 'id': row.data.UnitGroupId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"))
            doc.InitClass();
            if (doc.currentNodeKey == row.data.UnitGroupId) {
              doc.currentNodeKey = ""
              doc.UnitGroupId = ""
            }
          }
          else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      });
    },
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
</style>

