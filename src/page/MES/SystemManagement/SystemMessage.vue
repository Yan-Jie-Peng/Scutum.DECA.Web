<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" v-has="suffix+'allRead'">{{ $t('UI.全部已读') }}</el-button>
          <el-row class="t-search-container">
            <div style="margin-right:8px">
              <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate">
              </el-date-picker>
            </div>
            <div class="t-search-out2">
              <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="MessageContent" :label="$t('UI.消息内容')" width="600px">
          </el-table-column>
          <el-table-column prop="SourceCode" :label="$t('UI.事件编码')">
          </el-table-column>
          <el-table-column prop="CreateDateTime" :label="$t('UI.发送时间')" width="150px">
            <template #default="scope">
              <div>{{$moment(scope.row.CreateDateTime).format("YYYY-MM-DD HH:mm:ss")}}</div>
            </template>
          </el-table-column>
          <el-table-column prop="IsRead" :label="$t('UI.是否已读')">
            <template #default="scope">
              <div v-if="scope.row.IsRead" style="color:#00b100">{{ $t('UI.是') }}</div>
              <div v-else style="color:#ff0000">{{ $t('UI.否') }}</div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" v-has="suffix+'read'">{{ $t('UI.标为已读') }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

  </div>
</template>
<script>
import bus from '../../../assets/js/bus'
export default {
  name: "SystemMessage",
  data() {
    return {
      suffix: 'System:SystemMessage:',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.消息内容'),
          value: "MessageContent"
        },

      ],
      edit_loading: false, //防止重复提交
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "MessageContent",
        PageIndex: 1,
        PageSize: 20,
        DataRange: []
      },

      tableData: [],

      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  mounted() {
    let data0 = this.$moment().subtract(1, 'days').format("YYYY-MM-DD");
    let data1 = this.$moment().format("YYYY-MM-DD");
    this.searchData.DataRange = [data0, data1]
    this.getData();
  },
  methods: {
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
        sortConditions: [{ FieldName: "CreateDateTime", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.MessageContent && this.searchData.MessageContent != "") {
        filters.push({
          FieldName: "MessageContent",
          FieldValues: [this.searchData.MessageContent],
          Operator: "Contains"
        });
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({
          FieldName: "CreateDateTime",
          FieldValues: [this.$moment(this.searchData.DataRange[0]).format(
            "YYYY-MM-DD"
          )],
          Operator: "IsGreaterThanOrEqaulTo"
        });
        filters.push({
          FieldName: "CreateDateTime",
          FieldValues: [this.$moment(this.searchData.DataRange[1])
            .add(1, "day")
            .format("YYYY-MM-DD")],
          Operator: "IsLessThan"
        });
      }
      filters.push({
        FieldName: 'UserId',
        FieldValues: [this.$store.state.UserId],
        Operator: 'Equals',
      });
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/SystemMessage/GetList", JSON.stringify(sortFilter))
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
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/SystemMessage/DeleteById";
        doc.$http.get(url, { id: row.SystemMessageId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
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
      this.$confirm(this.$t('UI.确定标为已读吗?'), this.$t('UI.提示'), {
        type: 'warning',
      })
        .then(() => {
          var url = '/api/SystemMessage/Read';
          doc.$http.get(url, { 'id': row.SystemMessageId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.已读成功'));
              doc.getData()
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
        })
        .catch(() => { })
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
      var doc = this;
      this.$confirm(this.$t('UI.确定全部已读吗?'), this.$t('UI.提示'), {
        type: 'warning',
      })
        .then(() => {
          var url = '/api/SystemMessage/AllRead';
          doc.$http.get(url, { 'userid': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.全部已读'));
              bus.$emit('update-message')
              doc.getData()
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
        })
        .catch(() => { })
    }
  }
};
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
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
</style>
