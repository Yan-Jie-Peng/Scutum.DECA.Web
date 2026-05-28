<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-3-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.添加')}}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-checkbox-group v-model="CheckListList" @change="handleCheckedChange" style="display:inline-block" class="chart-check">
                <el-checkbox label="100" class="checkItem checkItem1" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.新建') }}</el-checkbox>
                <el-checkbox label="200" class="checkItem checkItem2" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{ $t('UI.审核') }}</el-checkbox>
                <!-- <el-checkbox label="300" class="checkItem checkItem3" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">发布</el-checkbox> -->
                <!-- <el-checkbox label="500" class="checkItem checkItem5" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">失效</el-checkbox> -->
              </el-checkbox-group>
            </div>
            <div class="t-search-out1">
              <newOption v-model="searchData.ProductId" :placeholder="$t('UI.产品')" :filterable="true" :optionData="InventoryList" value="InventoryId" label="InventoryName" @changeSelect="refreshSearch"></newOption>
            </div>
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{height:$store.state.maxTableHeight+'px'}">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" row-key="ProcessFlowId" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column type="expand">
            <template #default="props1">
              <el-table :data="props1.row.Process" border header-cell-class-name="table-header">
                <el-table-column :label="$t('UI.工序名称')" prop="ProcessName" min-width="200"> </el-table-column>
                <el-table-column :label="$t('UI.工序编号')" prop="ProcessCode" min-width="400">
                </el-table-column>
              </el-table>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.序号')">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" min-width="120">
          </el-table-column>
          <el-table-column prop="ProductName" :label="$t('UI.产品名称')" min-width="120">
          </el-table-column>
          <el-table-column prop="ProcessFlowName" :label="$t('UI.工艺路线名称')" min-width="120">
          </el-table-column>
          <el-table-column prop="ProcessFlowVersion" :label="$t('UI.版本号')" min-width="80">
          </el-table-column>
          <el-table-column prop="ProcessFlowStatus" :label="$t('UI.状态')" width="80">
            <template #default="{row}">
              <el-tag v-if="row.ProcessFlowStatus=='100'" class="el-tag--100">{{ $t('UI.新建') }}</el-tag>
              <el-tag v-if="row.ProcessFlowStatus=='200'" class="el-tag--200">{{ $t('UI.审核') }}</el-tag>
              <el-tag v-if="row.ProcessFlowStatus=='300'" class="el-tag--300">{{ $t('UI.发布') }}</el-tag>
              <el-tag v-if="row.ProcessFlowStatus=='500'" class="el-tag--500">{{ $t('UI.失效') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="Operator" :label="$t('UI.创建人')" min-width="80">
          </el-table-column>
          <el-table-column prop="OperateDateTime" :label="$t('UI.创建时间')" :formatter="DateTimeFormatHMS" min-width="140">
          </el-table-column>
          <el-table-column prop="Verifier" :label="$t('UI.审核人')" min-width="80">
          </el-table-column>
          <el-table-column prop="VerifyDateTime" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHMS" min-width="140">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleShow($index, row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.ProcessFlowId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.ProcessFlowId)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.撤审')}}</el-button>
                  <!-- <el-button text class="main-operation-button" v-show="PublishVisiable(row)" @click="publish(row.ProcessFlowId)" :disabled="DisabledBtn(suffix+'Publish')">
                    发布</el-button>
                  <el-button text class="main-operation-button" v-show="UnPublishVisiable(row)" @click="unpublish(row.ProcessFlowId)" :disabled="DisabledBtn(suffix+'Publish')">
                    撤销发布</el-button> -->
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination">
        <el-pagination @size-change=" handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount">
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import bus from "../../../assets/js/bus";
export default {
  name: "ProcessFlow",
  data() {
    return {
      suffix: "PRC.ProcessFlow.",
      InventoryList: [],
      loading: false,
      loadingInventory: true,
      loadingPS: false,
      InventoryLabel: [
        "InventoryCode",
        " [ ",
        "InventoryName",
        " ] ",
        " [ ",
        "InventoryExternalCode",
        " ] ",
        " [ ",
        "InventorySpc",
        " ] ",
      ],
      searchData: {
        optionValue: "ProcessFlowName",
        ProductId: "",
        PageIndex: 1,
        PageSize: 20,
      },
      optionData0: [
        {
          label: this.$t('UI.工艺路线名称'),
          value: "ProcessFlowName",
        },
      ],
      TotalCount: 0,
      tableData: [],
      expandedRowKeys: [],
      CheckListList: ["300", "200", "100"],
    };
  },
  components: {},
  created() { },
  mounted() {
    this.getData();
    this.InitInventoryList()
    bus.$on("update-stdflow", () => {
      this.getData();
    });
  },
  methods: {

    //产品
    InitInventoryList: function () {
      this.loadingInventory = true;
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/MasterData/GetInventoryList";
        var sortFilter = {};
        var filters = [];
        filters.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          this.loadingInventory = false;
          if (res.status == 200) {
            doc.InventoryList = JSON.parse(res.data).Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },

    getStep(row) {
      if (row.Process) {
        let arr = row.Process.map((item) => {
          return item.ProcessName;
        });
        return arr.join("->");
      }
    },

    EditVisiable(row) {
      if (row.ProcessFlowStatus == "100") return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.ProcessFlowStatus == "100") return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.ProcessFlowStatus == "100") return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.ProcessFlowStatus == "200") return true;
      else return false;
    },
    PublishVisiable(row) {
      if (row.ProcessFlowStatus == "200") return true;
      else return false;
    },
    UnPublishVisiable(row) {
      if (row.ProcessFlowStatus == "300") return true;
      else return false;
    },
    DefaultVisiable(row) {
      if (row.ProcessFlowStatus == "300") return true;
      else return false;
    },
    handleAdd() {
      bus.$emit("refreshPath", {
        path: "/ProcessFlowSet",
        params: { name: this.$t('UI.新增') },
      });
    },
    //编辑
    handleEdit(index, row) {
      bus.$emit("refreshPath", {
        path: "/ProcessFlowSet",
        params: { id: row.ProcessFlowId },
      });
    },
    handleShow(index, row) {
      bus.$emit("refreshPath", {
        path: "/ProcessFlowSet",
        params: { id: row.ProcessFlowId, show: true },
      });
    },

    //审核
    check: function (val) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/ProcessFlow/Check";
        doc.$http
          .get(url, { id: val, Operator: doc.$store.state.UserName })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //撤审
    uncheck: function (val) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        let url = "/api/ProcessFlow/UnCheck";
        doc.$http
          .get(url, { id: val, Operator: doc.$store.state.UserName })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.撤销审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //发布
    publish: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          var url = "/api/ProcessFlow/Publish";
          doc.$http
            .get(url, { id: val, Operator: doc.$store.state.UserName })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(this.$t('UI.发布成功'));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },
    //撤销发布
    unpublish: function (val) {
      var doc = this;
      this.$confirm(this.$t('UI.确定要撤销发布吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: "warning",
      })
        .then(() => {
          let url = "/api/ProcessFlow/UnPublish";
          doc.$http
            .get(url, { id: val, Operator: doc.$store.state.UserName })
            .then((res) => {
              if (res.status == 200) {
                doc.$message.success(this.$t('UI.撤销发布成功'));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
        })
        .catch(() => { });
    },
    //删除
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/ProcessFlow/DeleteById?id=" + row.ProcessFlowId
        doc.$http.get(url).then((res) => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {

            doc.$message.error(doc.resMessage(res));
          }
        });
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
      this.getData();
    },
    changeSelect0(value, label) {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach((item) => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleCheckedChange() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      this.loading = true;
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "ProcessFlowId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.ProcessFlowName &&
        this.searchData.ProcessFlowName != ""
      ) {
        filters.push({
          FieldName: "ProcessFlowName",
          FieldValues: [this.searchData.ProcessFlowName],
          Operator: "Contains"
        });
      }

      if (
        this.searchData.ProductId &&
        this.searchData.ProductId != ""
      ) {
        filters.push({
          FieldName: "ProductId",
          FieldValues: [this.searchData.ProductId],
          Operator: "Equals"
        });
      }
      if (this.CheckListList.length > 0) {
        filters.push({ FieldName: 'ProcessFlowStatus', FieldValues: this.CheckListList, Operator: 'Or' })
      }
      sortFilter.filterConditions = filters;
      this.$http
        .post(
          "/api/ProcessFlow/GetList",
          JSON.stringify(sortFilter)
        )
        .then((res) => {
          if (res.status == 200) {
            this.loading = false;
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch((e) => {
          this.loading = false;
        });
    },
  },
};
</script>
<style scoped>
>>> .table-row td {
  background: #f2f5fc !important;
}

.checkItem:after {
  position: absolute;
  content: "";
  width: 12px;
  height: 8px;
  top: 9px;
  border-radius: 2px;
  right: -10px;
  background-color: blueviolet;
}
.checkItem >>> .el-checkbox__label {
  padding-left: 7px;
}
.checkItem1:after {
  background-color: rgba(52, 210, 122, 1);
}
.checkItem2:after {
  background-color: rgba(54, 98, 236, 1);
}
.checkItem3:after {
  background-color: rgba(245, 177, 145, 1);
}
.checkItem5:after {
  background-color: rgba(245, 60, 77, 1);
}
</style>
