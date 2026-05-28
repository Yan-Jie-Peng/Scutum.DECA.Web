<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <!-- <el-tabs v-model="activeName">
        <el-tab-pane :label="item.SubtitleTypeName" :name="index+''" v-for="(item,index) in classItems" :key="item.SubtitleTypeId"> -->
      <SubtitleList type="true" :SubtitleTypeList="SubtitleTypeList" @showSubtitleType="showSubtitleType"></SubtitleList>
      <!-- </el-tab-pane>
        <div style="font-size:14px;color:#909399;text-align:center;margin-top:50px" v-if="classItems.length==0&&!loading">暂无数据</div>
      </el-tabs>
      <i class="s-iconfont s-icon-shezhi setBtn" v-if="showSetting" style="fontSize:16px;" @click="showClass"></i> -->
    </div>

    <!-- 弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.类型')" v-model="editVisible" :close-on-click-modal="false">
      <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible&&listVisible">
        <el-table-column prop="SubtitleTypeName" :label="$t('UI.类型名称')" min-width="120px">
          <template #default="scope">
            <el-input v-model="scope.row.SubtitleTypeName" :disabled="!scope.row.isEdit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column prop="Frequency" :label="$t('UI.播放频率')" min-width="100px">
          <template #default="scope">
            <el-input-number v-model="scope.row.Frequency" autocomplete="off" :placeholder="$t('UI.输入文本')" :min="0" :disabled="!scope.row.isEdit"></el-input-number>
          </template>
        </el-table-column>
        <el-table-column prop="ForeColor" :label="$t('UI.文字颜色')" min-width="100px">
          <template #default="scope">
            <el-color-picker v-model="scope.row.ForeColor" :disabled="!scope.row.isEdit" />
          </template>
        </el-table-column>
        <el-table-column prop="BackColor" :label="$t('UI.背景颜色')" min-width="100px">
          <template #default="scope">
            <el-color-picker v-model="scope.row.BackColor" :disabled="!scope.row.isEdit" />
          </template>
        </el-table-column>
        <!-- <el-table-column prop="IsShowAlways" :label="$t('UI.是否一直显示')" min-width="100px">
          <template #default="scope">
            <el-switch v-model="scope.row.IsShowAlways" :disabled="!scope.row.isEdit"></el-switch>
          </template>
        </el-table-column> -->
        <el-table-column align="center" width="100">
          <template #header>
            <el-tooltip :content="$t('UI.添加')" placement="right">
              <el-button circle icon="el-icon-plus" @click="addDetail()" :disabled="DisabledBtn(suffix+'Add')"></el-button>
            </el-tooltip>
          </template>
          <template #default="scope">
            <!-- <el-tooltip content="保存" placement="right">
              <el-button circle v-show="scope.row.isEdit" type="success" icon="el-icon-document-checked" @click="handleSave(scope.$index, scope.row)"></el-button>
            </el-tooltip> -->
            <el-tooltip :content="$t('UI.编辑')" placement="right">
              <el-button circle v-show="!scope.row.isEdit" icon="el-icon-edit-outline" class="itemBtn" @click="handleEdit(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('UI.删除')" placement="right">
              <el-button circle v-show="!scope.row.isEdit||!scope.row.SubtitleTypeId" class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
            </el-tooltip>
            <!-- <el-tooltip content="取消" placement="right">
              <el-button circle v-show="scope.row.isEdit&&scope.row.SubtitleTypeId" icon="el-icon-circle-close" @click="handleCancel(scope.$index, scope.row)"></el-button>
            </el-tooltip> -->
          </template>
        </el-table-column>
      </el-table>
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm" v-if="!listVisible">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.类型名称') + ':'" prop="SubtitleTypeName">
              <el-input v-model="formData.SubtitleTypeName">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.播放频率') + ':'" prop="Frequency">
              <el-input-number v-model="formData.Frequency" autocomplete="off" :placeholder="$t('UI.输入文本')" :min="0"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.文字颜色') + ':'" prop="ForeColor">
              <el-color-picker v-model="formData.ForeColor" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.背景颜色') + ':'" prop="BackColor">
              <el-color-picker v-model="formData.BackColor" />
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.是否一直显示') + ':'" prop="IsShowAlways">
              <el-switch v-model="formData.IsShowAlways"></el-switch>
            </el-form-item>
          </el-col>
        </el-row> -->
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
import SubtitleList from "./SubtitleList"
export default {
  name: 'Subtitle',
  data() {
    return {
      suffix: 'SYS.Subtitle.',
      loading: true,
      activeName: "0",
      SubtitleTypeList: [],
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
        SubtitleTypeName: [
          { required: true, message: this.$t('UI.请输入类型名称'), trigger: "change" }
        ],
        Frequency: [
          { required: true, message: this.$t('UI.请输入'), trigger: "change" }
        ],
      }
    }
  },
  created() { },
  components: { SubtitleList },
  mounted() {
    this.InitSubtitleType()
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
          doc.formData.ForeColor = doc.formData.ForeColor ? doc.formData.ForeColor : ""
          doc.formData.BackColor = doc.formData.BackColor ? doc.formData.BackColor : ""
          let url1 = doc.formData.SubtitleTypeId ? '/api/Dashboard/UpdateSubtitleType' : '/api/Dashboard/CreateSubtitleType';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.listVisible = true;
              doc.InitSubtitleType();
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
        if (row.SubtitleTypeId) {
          var url = '/api/Dashboard/DeleteSubtitleTypeById';
          doc.$http.get(url, { "ID": row.SubtitleTypeId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"))
              doc.InitSubtitleType();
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
          SubtitleTypeName: '',
          Frequency: 80,
          ForeColor: "",
          BackColor: "",
          IsShowAlways: true
        }
        this.$refs.formData.resetFields();
      });

    },
    showSubtitleType() {
      this.editVisible = true
      this.DetailItems = JSON.parse(JSON.stringify(this.classItems))
    },
    showClass() {
      this.editVisible = true
      this.DetailItems = JSON.parse(JSON.stringify(this.classItems))
    },
    InitSubtitleType: function () {
      var doc = this;
      var url = '/api/Dashboard/GetSubtitleTypeList';
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        this.loading = false
        this.showSetting = true
        if (res.status == 200) {
          doc.classItems = JSON.parse(res.data).Collection;
          doc.SubtitleTypeList = JSON.parse(res.data).Collection;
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

