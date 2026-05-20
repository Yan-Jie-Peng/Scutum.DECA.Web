<template>
  <div v-dialogDrag>
    <div class="container container1" v-loading="loading">
      <el-tabs v-model="activeName" @tab-click="clickTab">
        <el-tab-pane :label="item.WarehouseName" :name="item.WarehouseId+''" v-for="(item,index) in classItems" :key="item.WarehouseId">
          <WarehouseLocationList type="true" :WarehouseId="item.WarehouseId" v-if="tabClicks.indexOf(item.WarehouseId+'')>-1" :ref="'WarehouseLocation'+item.WarehouseId" :WarehouseList="classItems"></WarehouseLocationList>
        </el-tab-pane>
        <div style="font-size:14px;color:#909399;text-align:center;margin-top:50px" v-if="classItems.length==0&&!loading">暂无数据</div>
      </el-tabs>
      <!-- <el-tooltip content="仓库设置" placement="top">
        <i class="s-iconfont s-icon-shezhi setBtn" v-if="showSetting" :style="{fontSize:'16px',right:'30px'}" @click="showClass"></i>
      </el-tooltip> -->
    </div>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" title="仓库" v-model="editVisible" :close-on-click-modal="false">
      <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible&&listVisible">
        <!-- <el-table-column prop="WorkCenterName" :label="$t('UI.Ctl_WorkCenter_Title')">
        </el-table-column> -->
        <el-table-column prop="WarehouseCode" :label="$t('UI.Ctl_Warehouse_Code_Title')">
        </el-table-column>
        <el-table-column prop="WarehouseName" :label="$t('UI.Ctl_Warehouse_Name_Title')">
        </el-table-column>
        <el-table-column prop="IsNoticeRole" :label="$t('UI.Ctl_Warehouse_HasPosition_Title')">
          <template #default="{row}">
            <el-tag v-if="row.HasPosition" class="trueTag">·</el-tag>
            <el-tag v-else class="falseTag">·</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="IsNoticeRole" :label="$t('UI.Ctl_Warehouse_AllowMinusStock_Title')">
          <template #default="{row}">
            <el-tag v-if="row.AllowMinusStock" class="trueTag">·</el-tag>
            <el-tag v-else class="falseTag">·</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="AreaName" :label="$t('UI.Ctl_Area_Name_Title')">
        </el-table-column>

        <el-table-column align="center" width="100" fixed="right">
          <template #header>
            <el-tooltip content="添加" placement="right">
              <el-button circle icon="el-icon-plus" @click="addDetail()" :disabled="DisabledBtn(suffix+'Add')"></el-button>
            </el-tooltip>
          </template>
          <template #default="scope">
            <!-- <el-tooltip content="保存" placement="right">
              <el-button circle v-show="scope.row.isEdit" class="itemBtn" icon="el-icon-document-checked" @click="handleSave(scope.$index, scope.row)"></el-button>
            </el-tooltip> -->
            <el-tooltip content="编辑" placement="right">
              <el-button circle v-show="!scope.row.isEdit" :disabled="DisabledBtn(suffix+'Edit')" class="itemBtn" icon="el-icon-edit-outline" @click="handleEdit(scope.$index, scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
              <el-button circle v-show="!scope.row.isEdit||!scope.row.WarehouseId" :disabled="DisabledBtn(suffix+'Delete')" class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm" v-if="!listVisible">

        <!-- <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_WorkCenter_Title') + ':'" prop="WorkCenterId">
              <el-select v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row> -->
        <el-col :span="24">
          <el-form-item :label="$t('UI.Ctl_Area_ID_Title') + ':'" prop="AreaId">
            <el-select v-model="formData.AreaId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
              <el-option v-for="(item, index) in AreaList" :key="index" :value="item.AreaId" :label="item.AreaName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Warehouse_Code_Title') + ':'" prop="WarehouseCode">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.WarehouseCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Warehouse_Name_Title') + ':'" prop="WarehouseName">
              <el-input v-model="formData.WarehouseName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_Warehouse_HasPosition_Title') + ':'" prop="HasPosition">
              <el-switch v-model="formData.HasPosition">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_Warehouse_AllowMinusStock_Title') + ':'" prop="AllowMinusStock">
              <el-switch v-model="formData.AllowMinusStock">
              </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'" prop="Memo">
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
import WarehouseLocationList from "./WarehouseLocationList"
import bus from '@/assets/js/bus'
export default {
  name: 'WarehouseLocation',
  data() {
    return {
      suffix: 'WHM.WarehousePosition.',
      WorkCenterList: [],
      showTab: false,
      tabClicks: [],
      activeName1: "first",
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
      EquipmentId: "",
      ruleForm: {
        AreaId: [
          { required: true, message: this.$t('UI.Msg_Area_ID'), trigger: "change" }
        ],
        // WorkCenterId: [
        //   { required: true, message: "请选择生产中心", trigger: "change" }
        // ],
        WarehouseCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        WarehouseName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
      },
      AreaList: []
    }
  },
  components: { WarehouseLocationList },
  created() { },
  computed: {},
  mounted() {
    this.getAreaList()
    this.InitClass()
    // this.InitWorkCenterList();
  },
  methods: {
    getAreaList() {
      this.$http
        .post("/api/FactoryModel/GetAreaList", JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.AreaList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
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
    clickTab() {
      this.$nextTick(function () {
        if (this.tabClicks.indexOf(this.activeName) == -1) {
          this.tabClicks.push(this.activeName)
        }
      })
    },

    InitClass() {
      var doc = this;
      var url = '/api/Warehouse/GetList';
      var sortFilter = { sortConditions: [] }
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        this.showSetting = true
        if (res.status == 200) {
          doc.classItems = JSON.parse(res.data).Collection;
          this.activeName = doc.classItems.length > 0 ? doc.classItems[0].WarehouseId + "" : ""
          this.clickTab()

          this.DetailItems = JSON.parse(JSON.stringify(this.classItems))
          this.$nextTick(function () {
            bus.$on('update-equipment', WarehouseId => {
              this.$refs['Equipment' + WarehouseId].firstInit()
            })
          })
          this.showTab = false
          this.$nextTick(function () {
            this.showTab = true
          })
        } else {
          this.$message.error(this.resMessage(res));
        }
      });

    },
    showClass() {
      this.editVisible = true

    },
    toRecycle() {
      this.toolVisible = false
      this.$router.push('/WarehouseLocationRecycle')
    },
    addDetail() {
      // this.DetailItems.push({ isEdit: true })
      this.listVisible = false;
      this.edit_loading = false
      this.$nextTick(function () {
        this.formData = {
          HasPosition: false,
          AllowMinusStock: false,
          Memo: ""
        }
        this.$refs.formData.resetFields();
      });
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

          if (this.formData.ParentId == "") {
            this.formData.ParentId = 0;
          }
          let url1 = doc.formData.WarehouseId ? '/api/Warehouse/Update' : '/api/Warehouse/Create';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.listVisible = true;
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
        if (row.WarehouseId) {
          var url = '/api/Warehouse/DeleteById';
          doc.$http.get(url, { 'id': row.WarehouseId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"))
              doc.InitClass();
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
  },
}
</script>
<style scoped>
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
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
.container1 >>> .el-tabs__header {
  padding-right: 40px;
}
.container2 >>> .el-tabs__header {
  padding-right: 40px;
}
</style>

