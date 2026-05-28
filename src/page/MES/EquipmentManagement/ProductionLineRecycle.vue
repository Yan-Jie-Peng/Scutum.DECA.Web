<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTableMain" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')">
          </el-table-column>
          <el-table-column prop="ProductionLineCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="ProductionLineName" :label="$t('UI.名称')">
          </el-table-column>
          <el-table-column prop="ProductionLineType" :label="$t('UI.类型')">
          </el-table-column>
          <el-table-column prop="IsAuto" :label="$t('UI.自动')">
            <template #default="scope">
              <span>{{ scope.row.IsAuto ? "是" : "否" }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="IsEnable" :label="$t('UI.启用')">
            <template #default="scope">
              <span>{{ scope.row.IsEnable ? "是" : "否" }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.备注')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <!-- <el-button text @click="productionLineUnDead($index, row)" class="table-del table-btn" v-has="suffix+'recover'">恢复</el-button> -->
                <el-button text @click="handleShow($index, row)" class="table-del table-btn">{{ $t('UI.查看') }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 查看弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.查看')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterId">
              <el-select v-model="formData.WorkCenterId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item, index) in WorkCenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.编码') + ':'" prop="ProductionLineCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.ProductionLineCode" :disabled="!canEdit">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.名称') + ':'" prop="ProductionLineName">
              <el-input v-model="formData.ProductionLineName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.类型') + ':'" prop="ProductionLineType">
              <el-select v-model="formData.ProductionLineType" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="item in ProductionLineTypeList" :key="item.DictionaryId" :value="item.DictionaryId" :label="item.DictionaryValue"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.自动') + ':'" prop="IsAuto">
              <el-switch v-model="formData.IsAuto" :disabled="!canEdit"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName">
        <el-tab-pane :label="$t('UI.设备')" name="first">
          <el-table :data="formData.ProductionLineEquipment" border header-cell-class-name="table-header" class="table" ref="multipleTable">
            <el-table-column prop="EquipmentCode" :label="$t('UI.设备编码')" width="150px">
              <template #default="scope">
                <el-select v-model="scope.row.EquipmentId" filterable :placeholder="$t('UI.请选择设备')" v-on:change="
                    SelectEquipment(scope.row.EquipmentId, scope.$index)
                  " :disabled="!canEdit">
                  <el-option v-for="item in EquipmentList" :key="item.EquipmentId" :label="item.EquipmentCode" :value="item.EquipmentId">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="EquipmentName" :label="$t('UI.设备名称')" align="center"></el-table-column>
            <el-table-column prop="EqClassName" :label="$t('UI.设备分类')" align="center"></el-table-column>
            <!-- <el-table-column prop="EquipmentTypeName" label="设备类型" align="center"></el-table-column> -->
            <el-table-column prop="EquipmentSpec" :label="$t('UI.设备规格')" align="center"></el-table-column>
            <el-table-column align="center" width="80" v-if="canEdit" fixed="right">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement="left">
                  <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.删除')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import bus from "../../../assets/js/bus";
export default {
  name: "ProductionLineRecycle",
  data() {
    return {
      suffix: 'Factory:ProductionLine:',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "ProductionLineCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "ProductionLineName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.产线'),
      activeName: "first",
      searchData: {
        optionValue: "ProductionLineCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        WorkCenterId: [
          { required: true, message: this.$t('UI.请选择生产中心'), trigger: "change" }
        ],
        ProductionLineCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        ProductionLineName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        ProductionLineType: [
          { required: true, message: this.$t('UI.请输入类型'), trigger: "change" }
        ]
      },
      editVisible: false,
      WorkCenterList: [],
      EquipmentList: [],
      ProductionLineTypeList: [],
      TotalCount: 0,
      formData: {},
      EquipmentTypeList: [],
      ProductionLineClassCodeForm: {},
      ProductionLineTypeForm: {},
      dialogSettingVisible: false
    };
  },
  created() { },
  computed: {},
  components: {},
  mounted() {
    this.InitProductionLineTypeList();
    this.InitWorkCenterList();
    this.InitEquipmentList();
    this.getData();
    bus.$on("update-productionLineRecycle", res => {
      this.getData();
    });
  },
  methods: {
    InitWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
        }
      });
    },
    InitEquipmentList: function () {
      var doc = this;
      var url = "/api/Equipment/GetList";
      var sortFilter = {
        sortConditions: [{ FieldName: "EquipmentCode", Operator: "ASC" }],
      };
      let filters = [];
      filters.push({ FieldName: 'EqClassCode', FieldValues: [this.$store.state.ProductionLineClass], Operator: 'DoesNotEqual' });
      filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      // filters.push({ FieldName: "ProductionAttr", FieldValues: [2], Operator: "Equals" }); //产线只能选择辅机
      // filters.push({ FieldName: "EquipmentStatus", FieldValues: ["500"], Operator: "DoesNotEqual" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EquipmentList = JSON.parse(res.data).Collection;
        }
      });
    },
    InitProductionLineTypeList: function () {
      var doc = this;
      var url = "/api/Dictionary/GetByIndexCode";
      this.$http.get(url, { indexCode: "ProductionLineType" }).then(res => {
        if (res.status == 200) {
          doc.ProductionLineTypeList = JSON.parse(res.data);
        }
      });
    },

    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "ProductionLineCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.ProductionLineName &&
        this.searchData.ProductionLineName != ""
      ) {
        filters.push({
          FieldName: "ProductionLineName",
          FieldValues: [this.searchData.ProductionLineName],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.ProductionLineCode &&
        this.searchData.ProductionLineCode != ""
      ) {
        filters.push({
          FieldName: "ProductionLineCode",
          FieldValues: [this.searchData.ProductionLineCode],
          Operator: "Contains"
        });
      }

      filters.push({ FieldName: "IsDelete", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/ProductionLine/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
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
    productionLineUnDead(index, rows) {
      var doc = this;
      doc
        .$confirm(this.$t('UI.此操作将恢复该产线，是否继续?'), this.$t('UI.提示'), {
          confirmButtonText: this.$t('UI.确定'),
          cancelButtonText: this.$t('UI.取消'),
          type: "warning"
        })
        .then(() => {
          var url = "/api/productionLine/RecoverDeleted";
          doc.$http.get(url, { id: rows.ProductionLineId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.恢复成功'));
              bus.$emit("update-productionLineNum");
              bus.$emit("update-productionLine", rows.ProductionLineType);
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        })
        .catch(() => { });
    },
    handleShow(index, row) {
      this.activeName = "first";
      this.edit_loading = false;
      this.editVisible = true;
      this.$nextTick(function () {
        this.$http
          .get("/api/ProductionLine/GetById", {
            id: row.ProductionLineId
          })
          .then(res => {
            if (res.status == 200) {
              this.formData = JSON.parse(res.data);
              this.formData.ProductionLineEquipment.forEach(item => {
                var equipment = this.EquipmentList.filter(function (a) {
                  return item.EquipmentId == a.EquipmentId;
                });
                if (equipment.length == 1) {
                  item.WorkCenterName = equipment[0].WorkCenterName;
                  item.EqClassName = equipment[0].EqClassName;
                  item.EquipmentName = equipment[0].EquipmentName;
                  item.EquipmentId = equipment[0].EquipmentId;
                  item.EquipmentCode = equipment[0].EquipmentCode;
                  item.EquipmentTypeName = equipment[0].EquipmentTypeName;
                  item.EquipmentSpec = equipment[0].EquipmentSpec;
                }
              });
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(err => { });
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
</style>
