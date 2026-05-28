<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <el-tabs v-model="activeName" type="card" v-if="classItems.length>0">
        <el-tab-pane :label="item.EquipmentGroupName" :name="index+''" v-for="(item,index) in classItems" :key="index">
          <EquipmentGroupList type="true" :EquipmentGroupId="item.EquipmentGroupId" :WorkCenterId="item.WorkCenterId" @initEquipmentGroup="initEquipmentGroup"></EquipmentGroupList>
        </el-tab-pane>
      </el-tabs>
      <div v-else style="line-height: 60px; width: 100%;text-align:center; color: var(--el-text-color-secondary);font-size:12px">{{ $t('UI.暂无设备组数据') }}</div>
      <el-tooltip :content="$t('UI.设备组')" placement="top">
        <i class="s-iconfont s-icon-shezhi setBtn" v-if="showSetting" style="fontSize:16px;" @click="showClass"></i>
      </el-tooltip>
    </div>

    <!-- 设备组弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.设备组')" v-model="editVisible" :close-on-click-modal="false">
      <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible&&listVisible">
        <el-table-column prop="SN" :label="$t('UI.序号')" width="150px">
          <template #default="scope">
            <el-input-number v-model="scope.row.SN" :disabled="!scope.row.isEdit" :min="1">
            </el-input-number>
          </template>
        </el-table-column>
        <!-- <el-table-column prop="WorkCenterId" label="生产中心" width="150px">
          <template #default="scope">
            <el-select v-model="scope.row.WorkCenterId" filterable clearable :disabled="!scope.row.isEdit">
              <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
            </el-select>
          </template>
        </el-table-column> -->
        <el-table-column prop="EquipmentGroupCode" :label="$t('UI.编码')" width="150px">
          <template #default="scope">
            <el-input v-model="scope.row.EquipmentGroupCode" :disabled="!scope.row.isEdit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column prop="EquipmentGroupName" :label="$t('UI.名称')" width="150px">
          <template #default="scope">
            <el-input v-model="scope.row.EquipmentGroupName" :disabled="!scope.row.isEdit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column prop="Memo" :label="$t('UI.备注')">
          <template #default="scope">
            <el-input v-model="scope.row.Memo" :disabled="!scope.row.isEdit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column align="center" width="100">
          <template #header>
            <el-tooltip :content="$t('UI.添加设备组')" placement="right">
              <el-button :disabled="DisabledBtn(suffix+'Add')" circle icon="el-icon-plus" @click="addDetail()"></el-button>
            </el-tooltip>
          </template>
          <template #default="scope">

            <!-- <el-tooltip content="保存" placement="right">
              <el-button circle v-show="scope.row.isEdit" class="itemBtn" icon="el-icon-document-checked" @click="handleSave(scope.$index, scope.row)"></el-button>
            </el-tooltip> -->
            <!-- <el-tooltip content="编辑" placement="right">
              <el-button circle v-has="'1090202000'" v-show="!scope.row.isEdit" class="itemBtn" icon="el-icon-edit-outline" @click="handleEdit(scope.$index, scope.row)"></el-button>
            </el-tooltip> -->
            <el-tooltip :content="$t('UI.删除设备组')" placement="right">
              <el-button circle :disabled="DisabledBtn(suffix+'Delete')" v-show="!scope.row.isEdit||!scope.row.EquipmentGroupId" class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
            </el-tooltip>
            <!-- <el-tooltip content="取消" placement="right">
              <el-button circle v-show="scope.row.isEdit&&scope.row.EquipmentGroupId" class="itemBtn" icon="el-icon-circle-close" @click="handleCancel(scope.$index, scope.row)"></el-button>
            </el-tooltip> -->
          </template>
        </el-table-column>
      </el-table>
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm" v-if="!listVisible">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.序号') + ':'" prop="SN">
              <el-input-number v-model="formData.SN" :min="1">
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 中心 -->
        <!-- <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.生产中心')" prop="WorkCenterId">
              <el-select v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.请选择')" disabled>
                <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row> -->
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.编码') + ':'" prop="EquipmentGroupCode">
              <el-input v-model="formData.EquipmentGroupCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="EquipmentGroupName">
              <el-input v-model="formData.EquipmentGroupName">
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
      <template #footer v-if="!listVisible">
        <span class="dialog-footer">
          <el-button type="info" @click="handleSave" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="listVisible = true" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import EquipmentGroupList from "./EquipmentGroupList"
export default {
  name: 'EquipmentGroup',
  data() {
    return {
      suffix: 'Equipment:EquipmentGroup:',
      edit_loading: false,
      loading: true,
      activeName: "0",
      classItems: [],
      SearchParamsList: [],
      editVisible: false,
      DetailItems: [],
      showSetting: false,
      ClassGrade: [],
      ParentList: [],
      listVisible: true,
      formData: {},
      ruleForm: {
        // WorkCenterId: [
        //   { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        // ],
        EquipmentGroupCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        EquipmentGroupName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ]
      },
      WorkCenterList: [],
    }
  },
  created() { },
  props: ['WorkCenterId'],
  components: { EquipmentGroupList },
  mounted() {
    this.InitData()
    // this.InitWorkCenterList()
  },
  methods: {
    // 初始化生产中心
    InitWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
        }
      });
    },
    initEquipmentGroup() {
      this.InitData()
    },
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

          if (this.formData.SN == undefined || this.formData.SN.toString().trim() == "") {
            this.$message.warning(this.$t("UI.序号不能为空"))
            return;
          }
          let url1 = doc.formData.EquipmentGroupId ? '/api/EquipmentGroup/Update' : '/api/EquipmentGroup/Create';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.listVisible = true;
              doc.InitData();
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
        if (row.EquipmentGroupId) {
          var url = '/api/EquipmentGroup/DeleteById';
          doc.$http.get(url, { 'id': row.EquipmentGroupId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"))
              doc.InitData();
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
          SN: '',
          // WorkCenterId: this.WorkCenterId,
          EquipmentGroupCode: '',
          EquipmentGroupName: '',
          Memo: ''
        }
        this.$refs.formData.resetFields();
      });
    },
    showClass() {
      this.editVisible = true
      this.DetailItems = JSON.parse(JSON.stringify(this.classItems))
    },
    InitData: function () {
      var doc = this;
      var url = '/api/EquipmentGroup/GetList';
      var sortFilter = {}
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        this.showSetting = true
        if (res.status == 200) {
          doc.classItems = JSON.parse(res.data).Collection;
          doc.DetailItems = JSON.parse(JSON.stringify(this.classItems))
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
>>> .el-input-number__decrease,
>>> .el-input-number__increase {
  height: 22px;
  line-height: 22px;
  top: 4px !important;
}
</style>

