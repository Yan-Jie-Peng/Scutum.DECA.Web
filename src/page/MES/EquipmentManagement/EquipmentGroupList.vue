<template>
  <div v-dialogDrag style="height:100%">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn ">
        <el-tooltip content="编辑设备组" placement="top">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Edit')">编辑</el-button>
        </el-tooltip>
        <el-row class="t-search-container">

        </el-row>

      </div>
    </div>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight - 60 + 'px' }">
      <el-table :height="$store.state.maxTableHeight - 60" :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
        <!-- <el-table-column prop="WorkCenterName" :label="$t('UI.Ctl_WorkCenter_Title')">
        </el-table-column> -->
        <!-- <el-table-column prop="EquipmentGroupName" :label="$t('UI.Ctl_Equipment_Group')">
        </el-table-column> -->
        <el-table-column prop="EquipmentCode" :label="$t('UI.Ctl_Equipment_Code_Title')">
        </el-table-column>
        <el-table-column prop="EquipmentName" :label="$t('UI.Ctl_Equipment_Name_Title')">
        </el-table-column>
        <el-table-column prop="EquipmentSpec" :label="$t('UI.Ctl_Equipment_Spec_Title')">
        </el-table-column>
        <!-- <el-table-column prop="ProductionDate" :formatter="DateTimeFormat" :label="$t('UI.Ctl_Equipment_ProductionDate_Title')">
        </el-table-column> -->
        <!-- <el-table-column prop="LifeCircleYear" :label="$t('UI.Ctl_Equipment_LifeCircleYear_Title')">
        </el-table-column> -->
        <!-- <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
        </el-table-column> -->
      </el-table>
    </div>

    <!-- 弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" title="设备组" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_SN')" prop="SN">
              <el-input-number v-model="formData.SN" :placeholder="$t('UI.Ctl_InputText_Title')" :min="1">
              </el-input-number>
            </el-form-item>
          </el-col>
          <!-- 生产中心 -->
          <!-- <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_WorkCenter_Title')" prop="WorkCenterId">
              <el-select disabled v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="selectWorkCenter(formData.WorkCenterId)">
                <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_EquipmentGroupCode')" prop="EquipmentGroupCode">
              <el-input v-model="formData.EquipmentGroupCode" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_EquipmentGroupName')" prop="EquipmentGroupName">
              <el-input v-model="formData.EquipmentGroupName" :placeholder="$t('UI.Ctl_InputText_Title')">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_Memo_Title')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formData.Memo" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName">
        <el-tab-pane label="设备" name="first">
          <el-container style="height: 400px; border: 1px solid #eee;">
            <el-aside style="border-right:1px solid #eee;width:50%">
              <div style="margin-top: 15px">
                <el-input placeholder="搜索设备编码" v-model="searchValue" class="aside-input-search" @keyup.enter="searchEquipment">
                  <template #prefix>
                    <i class="el-input__icon el-icon-search"></i>
                  </template>
                  <template #suffix>
                    <span class="aside-sousuo" @click="searchEquipment">搜索</span>
                  </template>
                </el-input>
              </div>
              <ul class="aside-ul" style="height:290px;margin-top:10px;overflow:auto" v-loading="loadingEquipmentList">
                <li :class="
                    hasCheckList(item)
                      ? 'aside-li aside-li-checked'
                      : 'aside-li '
                  " v-for="(item, index) in EquipmentListForSelect" :key="index" @click="selectEquipmentDialog(item)">
                  <div class="aside-li-div">
                    {{ item.EquipmentCode }}
                  </div>
                  <div class="aside-li-div">
                    {{ item.EquipmentName }}
                  </div>
                </li>
              </ul>
              <div class="pagination">
                <el-pagination small :current-page="EquipmentPageIndex" :page-size="EquipmentPageSize" layout="prev, pager, next" :total="EquipmentTotalCount" @current-change="handleCurrentChangeEquipment"></el-pagination>
              </div>
            </el-aside>
            <el-main style="width:50%">
              <div style="fontSize:12px;color:#333333">
                已选：{{ checkList.length }}台设备
              </div>
              <div class="main-ul-out">
                <ul class="main-checked-ul">
                  <el-radio-group v-model="radioValue">
                    <li class="main-checked-li" v-for="(item, index) in checkList" :key="index">
                      <div class="main-checked-name">
                        <span style="width:120px;display:inline-block;white-space:nowrap;">{{ item.EquipmentCode }} </span>
                      </div>
                      <div class="main-checked-code">{{ item.EquipmentName }}</div>
                      <i class="el-icon-close" style="right:-4px" @click="deleteEquipment(item, index)"></i>
                    </li>
                  </el-radio-group>
                </ul>
              </div>
            </el-main>
          </el-container>
          <!-- <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
            <el-table-column prop="EquipmentCode" :label="$t('UI.Ctl_Equipment_Code_Title')">
              <template #default="scope">
                <el-select v-model="scope.row.EquipmentCode" filterable clearable :placeholder="$t('UI.Ctl_Sales_PleaseChoose')" v-on:change="SelectEquipment(scope.row.EquipmentCode,scope.$index,scope.row)">
                  <el-option v-for="(item,index) in EquipmentListForSelect" :key="index" :value="item.EquipmentCode" :label="item.EquipmentCode">
                    <span style="float: left">{{ item.EquipmentCode }}</span>
                    <span style="        float: right;   color: #8492a6; font-size: 13px ">{{ item.EquipmentName }}</span>
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="EquipmentName" :label="$t('UI.Ctl_Equipment_Name_Title')">
              <template #default="scope">
                {{scope.row.EquipmentName}}
              </template>
            </el-table-column>

            <el-table-column prop="WorkCenterName" label="生产中心">
              <template #default="scope">
                {{scope.row.WorkCenterName}}
              </template>
            </el-table-column>

            <el-table-column prop="EqClassName" label="分类名称">
              <template #default="scope">
                {{scope.row.EqClassName}}
              </template>
            </el-table-column>
            <el-table-column prop="EquipmentSpec" :label="$t('UI.Ctl_Equipment_Spec_Title')">
              <template #default="scope">
                {{scope.row.EquipmentSpec}}
              </template>
            </el-table-column>
           
            <el-table-column align="center" width="60">
              <template #header>
                <el-tooltip content="添加" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table> -->
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{
            $t("UI.Func_Save_Title")
          }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "",
  data() {
    return {
      suffix: 'Equipment:EquipmentGroup:',
      loadingEquipmentList: false,
      checkList: [],
      searchValue: "",
      EquipmentPageIndex: 1,
      EquipmentPageSize: 10,
      EquipmentTotalCount: 0,
      DetailItems: [],
      activeName: "first",
      edit_loading: false,
      EquipmentGroupList: [],
      ruleForm: {
        SN: [
          { required: true, message: "请填写序号", trigger: "change" }
        ],
        // WorkCenterId: [
        //   { required: true, message: "请选择生产中心", trigger: "change" }
        // ],
        EquipmentGroupCode: [
          { required: true, message: "请填写编码", trigger: "change" }
        ],
        EquipmentGroupName: [{ required: true, message: "请填写名称", trigger: "change" }]
      },
      importVisible: false,

      InventoryId: "",
      SearchInvList: [],
      SearchParamsList: [],
      loading: true,
      searchData: {
        optionValue: "UnitCode", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      formData: {},
      InventoryClassList: [],
      dataList: [],
      classItems: [],
      EquipmentListForSelect: [],
      WorkCenterList: [],
    };
  },
  props: ["EquipmentGroupId", "WorkCenterId", "$store.state.maxTableHeight"],
  created() { },
  computed: {},
  mounted() {
    this.InitData();
    this.InitGroup();
    this.InitWorkCenterList()
  },
  watch: {},
  methods: {
    //弹出框列表分页导航
    handleCurrentChangeEquipment(val) {
      this.EquipmentPageIndex = val;
      this.initEquipmentListForSelectPagination();
    },
    searchEquipment() {
      this.EquipmentPageIndex = 1;
      this.initEquipmentListForSelectPagination();
    },

    //左侧选中
    hasCheckList(item) {
      let arr = this.checkList.filter(item0 => {
        return item0.EquipmentId == item.EquipmentId;
      });
      if (arr.length == 0) {
        return false;
      } else {
        return true;
      }
    },

    //选择
    selectEquipmentDialog(item) {
      let arr = this.checkList.filter(item0 => {
        return item0.EquipmentId == item.EquipmentId;
      });
      if (arr.length == 0) {
        this.checkList.unshift(JSON.parse(JSON.stringify(item)));
      } else {
        for (let i = 0; i < this.checkList.length; i++) {
          if (this.checkList[i].EquipmentId == item.EquipmentId) {
            this.checkList.splice(i, 1);
          }
        }
      }
    },
    //删除用户
    deleteEquipment(item, index) {
      if (item.EquipmentId == this.radioValue) {
        this.radioValue = "";
      }
      this.checkList.splice(index, 1);
    },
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
    // 监听生产中心下拉框的选择
    selectWorkCenter(WorkCenterId) {
      this.DetailItems = []
      this.checkList = []
      this.EquipmentListForSelect = []
      if (WorkCenterId) {
        // this.initEquipmentListForSelect(WorkCenterId);
        this.EquipmentPageIndex = 1
        this.EquipmentTotalCount = 0
        this.initEquipmentListForSelectPagination()
      }
    },
    //获取设备
    initEquipmentListForSelect(WorkCenterId) {
      var doc = this;
      var url = '/api/Equipment/GetList';
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: 'WorkCenterId', FieldValues: [WorkCenterId], Operator: 'Equals' });
      filters.push({ FieldName: 'EqClassCode', FieldValues: [this.$store.state.ProductionLineClass], Operator: 'DoesNotEqual' });
      filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EquipmentListForSelect = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    //列表-翻頁
    initEquipmentListForSelectPagination() {
      // if (!this.formData.WorkCenterId) {
      //   this.$message.error("请选择生产中心");
      //   return
      // }
      this.loadingEquipmentList = true
      var sortFilter = {
        pageCondition: {
          PageIndex: this.EquipmentPageIndex,
          PageSize: this.EquipmentPageSize
        }
      };
      var filters = [];
      if (this.searchValue) {
        filters.push({
          FieldName: "EquipmentCode",
          FieldValues: [this.searchValue],
          Operator: "Contains"
        });
      }
      // filters.push({ FieldName: 'WorkCenterId', FieldValues: [this.formData.WorkCenterId], Operator: 'Equals' });
      filters.push({ FieldName: 'EqClassCode', FieldValues: [this.$store.state.ProductionLineClass], Operator: 'DoesNotEqual' });
      filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/Equipment/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loadingEquipmentList = false
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.EquipmentTotalCount = result.TotalCount;
            this.EquipmentListForSelect = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
    },
    //选择设备
    SelectEquipment: function (data, index, row) {
      var equipmentCode = row.EquipmentCode;
      var equipment = this.EquipmentListForSelect.filter(function (a) {
        return a.EquipmentCode == equipmentCode;
      });
      row = {}
      if (equipment.length > 0) {
        row.EquipmentCode = equipment[0].EquipmentCode;
        row.EquipmentName = equipment[0].EquipmentName;
        row.EquipmentId = equipment[0].EquipmentId;
        row.InventoryCode = equipment[0].InventoryCode;
        row.EquipmentType = equipment[0].EquipmentTypeId;
        row.EquipmentSpec = equipment[0].EquipmentSpec;
        row.Manufacturer = equipment[0].Manufacturer;
        row.ProductionDate = equipment[0].ProductionDate;
        // row.LifeCircleYear = equipment[0].LifeCircleYear;
        row.EqClassName = equipment[0].EqClassName;
        row.WorkCenterName = equipment[0].WorkCenterName;
        row.Memo = equipment[0].Memo;
        row.ProductionDate = equipment[0].ProductionDate;
      }
      this.DetailItems[index] = row

    },
    InitGroup: function () {
      var doc = this;
      var url = "/api/EquipmentGroup/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.showSetting = true;
        if (res.status == 200) {
          doc.EquipmentGroupList = JSON.parse(res.data).Collection;

        }
      });
    },

    addDetail: function () {
      if (!this.formData.WorkCenterId) {
        this.$message.warning('请先选择生产中心');
        return
      }
      var d = {
        Memo: ""
      };
      this.DetailItems.push(d);
    },
    //保存
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(validate => {
        if (validate) {
          let arr = []
          this.checkList.forEach(item => {
            arr.push(item.EquipmentId)
          })
          if (new Set(arr).size !== arr.length) {
            this.$message.warning("同一个设备组里面不允许有重复的设备")
            return
          }
          let URL = "/api/EquipmentGroup/Update"
          let flag = true
          for (let i = 0; i < doc.checkList.length; i++) {
            if (doc.checkList[i].EquipmentCode == undefined) {
              flag = false

            }
          }
          if (!flag) {
            this.$message.warning("请选择设备")
            return
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.formData.EquipmentGroupEquipment = doc.checkList;
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            if (res.status == 200) {
              doc.editVisible = false;
              doc.$message.success("保存成功")
              doc.InitData();
              this.$emit('initEquipmentGroup')
            } else {
              doc.edit_loading = false
              doc.$message.error(this.resMessage(res));
            }
          });
        }
      });
    },
    handleDelete(index, row) {
      let doc = this;
      doc.$confirmMsg(function () {
        doc.DetailItems.splice(index, 1)
      });
    },
    handleAdd() {
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.formData.EquipmentGroupId = this.EquipmentGroupId;
        this.formData.WorkCenterId = this.WorkCenterId;
        // this.DetailItems = JSON.parse(JSON.stringify(this.dataList))
        this.checkList = JSON.parse(JSON.stringify(this.dataList))
        this.formData = JSON.parse(JSON.stringify(this.formData))
        this.$refs.form.resetFields();
      });
    },

    InitData: function () {
      var doc = this;
      doc.loading = true;
      var url = "/api/EquipmentGroup/GetById";
      this.$http.get(url, { 'id': this.EquipmentGroupId }).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.dataList = JSON.parse(res.data).EquipmentGroupEquipment;
          doc.formData = JSON.parse(res.data)
          // this.initEquipmentListForSelect(doc.formData.WorkCenterId)
          this.initEquipmentListForSelectPagination(doc.formData.WorkCenterId)
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    }
  }
};
</script>
<style scoped>
.description {
  padding: 10px 0;
}
>>> .el-descriptions--small td {
  width: 25%;
  border-bottom: none;
}
>>> .el-input--small .el-input__suffix {
  right: 4px !important;
}
>>> .el-input__suffix {
  height: auto;
  top: 3px;
  bottom: 3px;
}
.aside-sousuo {
  line-height: 17px;
}
>>> .el-input--small.el-input--suffix .el-input__inner {
  padding-right: 76px;
}
>>> .el-radio-group {
  display: inline-block;
}
.aside-li {
  height: 40px;
  padding-top: 6px;
  box-sizing: border-box;
}
.aside-li-div {
  line-height: 15px;
}
.aside-li .aside-li-div:nth-child(2) {
  font-size: 11px;
  color: #999999;
}
</style>
