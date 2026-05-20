<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <el-tabs v-model="activeName">
        <el-tab-pane :label="item.DictionaryIndexName" :name="index+''" v-for="(item,index) in classItems" :key="item.DictionaryIndexId">
          <DictionaryList type="true" :DictionaryIndexId="item.DictionaryIndexId" :DictionaryIndexList="UnitGroupList"></DictionaryList>
        </el-tab-pane>
        <div style="font-size:14px;color:#909399;text-align:center;margin-top:50px" v-if="classItems.length==0&&!loading">暂无数据</div>
      </el-tabs>
      <i class="s-iconfont s-icon-shezhi setBtn" v-if="showSetting" style="fontSize:16px;" @click="showClass"></i>
    </div>

    <!-- 弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" title="分类" v-model="editVisible" :close-on-click-modal="false">
      <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible&&listVisible">
        <el-table-column prop="DictionaryIndexCode" :label="$t('UI.Ctl_DictionaryIndex_Grade_Title')" width="150px">
          <template #default="scope">
            <el-select :disabled="!scope.row.isEdit" v-model="scope.row.DictionaryGrade" :placeholder="$t('UI.Ctl_Select_Title')" filterable clearable style="display:inline-block">
              <el-option value="System" :label="$t('UI.Ctl_DictionaryIndex_System_Title')"></el-option>
              <el-option value="User" :label="$t('UI.Ctl_DictionaryIndex_User_Title')"></el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="DictionaryIndexCode" :label="$t('UI.Ctl_DictionaryIndex_Code_Title')" width="150px">
          <template #default="scope">
            <el-input v-model="scope.row.DictionaryIndexCode" :disabled="!scope.row.isEdit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column prop="DictionaryIndexName" :label="$t('UI.Ctl_DictionaryIndex_Name_Title')" width="150px">
          <template #default="scope">
            <el-input v-model="scope.row.DictionaryIndexName" :disabled="!scope.row.isEdit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
          <template #default="scope">
            <el-input v-model="scope.row.Memo" :disabled="!scope.row.isEdit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column align="center" width="100">
          <template #header>
            <el-tooltip content="添加" placement="right">
              <el-button circle icon="el-icon-plus" @click="addDetail()" :disabled="DisabledBtn(suffix+'Add')"></el-button>
            </el-tooltip>
          </template>
          <template #default="scope">
            <!-- <el-tooltip content="保存" placement="right">
              <el-button circle v-show="scope.row.isEdit" type="success" icon="el-icon-document-checked" @click="handleSave(scope.$index, scope.row)"></el-button>
            </el-tooltip> -->
            <el-tooltip content="编辑" placement="right">
              <el-button circle v-show="!scope.row.isEdit" icon="el-icon-edit-outline" class="itemBtn" @click="handleEdit(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
              <el-button circle v-show="!scope.row.isEdit||!scope.row.InventoryClassId" class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
            </el-tooltip>
            <!-- <el-tooltip content="取消" placement="right">
              <el-button circle v-show="scope.row.isEdit&&scope.row.InventoryClassId" icon="el-icon-circle-close" @click="handleCancel(scope.$index, scope.row)"></el-button>
            </el-tooltip> -->
          </template>
        </el-table-column>
      </el-table>
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm" v-if="!listVisible">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_DictionaryIndex_Grade_Title')" prop="DictionaryGrade">
              <el-select v-model="formData.DictionaryGrade" :placeholder="$t('UI.Ctl_Select_Title')" filterable clearable style="display:inline-block">
                <el-option value="System" :label="$t('UI.Ctl_DictionaryIndex_System_Title')"></el-option>
                <el-option value="User" :label="$t('UI.Ctl_DictionaryIndex_User_Title')"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="编码:" prop="DictionaryIndexCode">
              <el-input v-model="formData.DictionaryIndexCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="名称:" prop="DictionaryIndexName">
              <el-input v-model="formData.DictionaryIndexName">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer v-if="!listVisible">
        <span class="dialog-footer">
          <el-button type="info" @click="handleSave" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="listVisible = true" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import DictionaryList from "./DictionaryList"
export default {
  name: 'Dictionary',
  data() {
    return {
      suffix: 'SYS.Dictionary.',
      loading: true,
      activeName: "0",
      UnitGroupList: [],
      classItems: [],
      SearchParamsList: [],
      editVisible: false,
      DetailItems: [],
      showSetting: false,
      ClassGrade: [],
      ParentList: [],
      listVisible: true,
      edit_loading: false,
      formData: {},
      ruleForm: {
        DictionaryGrade: [
          { required: true, message: "请选择等级", trigger: "change" }
        ],
        DictionaryIndexCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        DictionaryIndexName: [
          { required: true, message: "请选择名称", trigger: "change" }
        ]
      }
    }
  },
  created() { },
  components: { DictionaryList },
  mounted() {
    this.InitUnitGroup()
  },
  methods: {
    handleEdit(index, row) {
      // row.isEdit = true
      this.listVisible = false;
      this.edit_loading = false
      this.$nextTick(function () {
        this.formData = JSON.parse(JSON.stringify(row));
      });
    },
    handleCancel(index, row) {
      row.isEdit = false
    },
    handleSave() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.DictionaryIndexId ? '/api/Dictionary/UpdateIndex' : '/api/Dictionary/CreateIndex';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.listVisible = true;
              doc.InitUnitGroup();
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
        if (row.DictionaryIndexId) {
          var url = '/api/Dictionary/DeleteIndexById';
          doc.$http.get(url, { "ID": row.DictionaryIndexId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"))
              doc.InitUnitGroup();
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          })
        } else {
          doc.DetailItems.splice(index, 1);

        }

      });
    },
    addDetail() {
      // this.DetailItems.push({ isEdit: true })
      this.listVisible = false;
      this.edit_loading = false
      this.$nextTick(function () {
        this.formData = {
          DictionaryGrade: '',
          DictionaryIndexCode: '',
          DictionaryIndexName: '',
          Memo: ''
        }
        this.$refs.formData.resetFields();
      });

    },
    showClass() {
      this.editVisible = true
      this.DetailItems = JSON.parse(JSON.stringify(this.classItems))
    },
    InitUnitGroup: function () {
      var doc = this;
      var url = '/api/Dictionary/GetIndexList';
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        this.loading = false
        this.showSetting = true
        if (res.status == 200) {
          doc.classItems = JSON.parse(res.data).Collection;
          doc.UnitGroupList = JSON.parse(res.data).Collection;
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
>>> .el-button:active {
  border: none;
}
</style>

