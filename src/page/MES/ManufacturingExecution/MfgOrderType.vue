<template>
  <div v-dialogDrag>
    <div class="">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </div>
      </div>
      <div class="table-main" :style="{ height: 400 + 'px',display:'flex' }">
        <div style="width:250px">
          <el-table height="400" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" @row-click="rowClick" :row-style="rowStyle">
            <el-table-column prop="MfgOrderTypeName" :label="$t('UI.类型名称')">
            </el-table-column>
            <el-table-column :label="$t('UI.操作')" width="100" align="center">
              <template #default="{row,$index}">
                <div class="table-set-btn">
                  <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                  <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div style="width:calc(100% - 215px);padding-left:15px">
          <el-table height="400" :data="MfgOrderPropTmpl" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
            <el-table-column :label="$t('UI.序号')" width="80">
              <template #default="{$index}">{{ $index + 1 }}</template>
            </el-table-column>
            <el-table-column prop="PropName" :label="$t('UI.属性名称')">
            </el-table-column>
            <el-table-column prop="DataSrcType" :label="$t('UI.数据源类型')">
              <template #default="scope">
                <span v-if="scope.row.DataSrcType=='Input'">{{ $t('UI.文本') }}</span>
                <span v-if="scope.row.DataSrcType=='Enum'">{{ $t('UI.枚举') }}</span>
                <span v-if="scope.row.DataSrcType=='Range'">{{ $t('UI.范围') }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="ValueType" :label="$t('UI.值类型')">
              <template #default="scope">
                <!-- {{getValueType(scope.row)}} -->
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.编码') + ':'" prop="MfgOrderTypeCode">
              <el-input v-model="formData.MfgOrderTypeCode" :placeholder="$t('UI.输入文本')">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.名称') + ':'" prop="MfgOrderTypeName">
              <el-input v-model="formData.MfgOrderTypeName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-tabs>
          <el-tab-pane :label="$t('UI.属性模板')">
            <el-table :data="formData.MfgOrderPropTmpl" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
              <el-table-column prop="PropId" :label="$t('UI.属性')">
                <template #default="scope">
                  <el-select v-model="scope.row.PropId" filterable clearable :placeholder="$t('UI.请选择')">
                    <el-option v-for="(item, index) in PropList" :key="index" :value="item.PropId" :label="item.PropName"></el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column prop="Memo" :label="$t('UI.备注')">
                <template #default="scope">
                  <el-input v-model="scope.row.Memo"></el-input>
                </template>
              </el-table-column>
              <el-table-column align="center" width="80" fixed="right">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button circle icon="el-icon-plus" @click="addTmpl()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button circle class="ItemBtn" icon="el-icon-delete" @click="DeleteTmpl(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </el-form>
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
export default {
  name: "MfgOrderType",
  data() {
    return {
      suffix: 'WOM.MfgOrder.',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "MfgOrderTypeCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "MfgOrderTypeName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "",
      activeName: "",
      searchData: {
        optionValue: "MfgOrderTypeCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        MfgOrderTypeCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        MfgOrderTypeName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      PropList: [],
      ValueTypeList: [],
      clickItem: {},
      MfgOrderPropTmpl: []
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.getPropList()
    this.getValueTypeList()
  },
  methods: {
    rowStyle(row, rowIndex) {
      if (this.clickItem.MfgOrderTypeId == row.row.MfgOrderTypeId) {
        return 'background:rgb(122 116 172 / 30%)!important'
      }
    },
    rowClick(row, column, event) {
      this.clickItem = row
      this.MfgOrderPropTmpl = row.MfgOrderPropTmpl
    },
    clickTab() {

    },
    getValueType(row) {
      let obj = this.ValueTypeList.find(a => {
        return a.Key == row.ValueType
      })
      if (obj) {
        return obj.Description
      }
    },
    addTmpl() {
      this.formData.MfgOrderPropTmpl.push({ Memo: "" })
    },
    deleteTmpl() {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.MfgOrderPropTmpl.splice(index, 1);
      });
    },
    getPropList() {
      var doc = this;
      var url = "/api/DigitalEntity/GetPropList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "PropBizType", FieldValues: [1050], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          this.PropList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getValueTypeList: function () {
      var doc = this;
      var url = "/api/SystemMgmt/GetValueTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ValueTypeList = result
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
      var sortFilter = {
        sortConditions: [{ FieldName: "MfgOrderTypeCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      // var filters = [];
      // if (
      //   this.searchData.MfgOrderTypeName &&
      //   this.searchData.MfgOrderTypeName != ""
      // ) {
      //   filters.push({
      //     FieldName: "MfgOrderTypeName",
      //     FieldValues: [this.searchData.MfgOrderTypeName],
      //     Operator: "Contains"
      //   });
      // }
      // if (
      //   this.searchData.MfgOrderTypeCode &&
      //   this.searchData.MfgOrderTypeCode != ""
      // ) {
      //   filters.push({
      //     FieldName: "MfgOrderTypeCode",
      //     FieldValues: [this.searchData.MfgOrderTypeCode],
      //     Operator: "Contains"
      //   });
      // }
      // sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/OrderMgmt/GetMfgOrderTypeList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
            this.clickItem = this.tableData.length > 0 ? this.tableData[0] : {}
            this.MfgOrderPropTmpl = this.tableData.length ? this.tableData[0].MfgOrderPropTmpl : []
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/OrderMgmt/DeleteMfgOrderTypeById";
        doc.$http.get(url, { id: row.MfgOrderTypeId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
            doc.$emit("updateList")
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.MfgOrderTypeId
            ? "/api/OrderMgmt/UpdateMfgOrderType"
            : "/api/OrderMgmt/CreateMfgOrderType";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.getData();
              doc.$emit("updateList")
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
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
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          MfgOrderPropTmpl: []
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
</style>
