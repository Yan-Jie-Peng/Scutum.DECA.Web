<template>
  <div v-dialogDrag style="height:100%">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn ">
        <el-row class="t-search-container">
          <div class="t-search-out2">
            <newOptionInput v-model="searchData.optionValue" @search="toSearch" :optionData="optionData0" ref="newOptionInput1"></newOptionInput>
          </div>
          <div class="t-refresh-out" @click="refreshSearch">
            查询
          </div>
        </el-row>
      </div>
    </div>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
      <el-table :height="$store.state.maxTableHeight" :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
        <el-table-column type="index" :label="$t('UI.Ctl_NO_Title')" width="50px">
        </el-table-column>
        <el-table-column prop="SystemDictionaryIndexId" :label="$t('UI.Ctl_SystemDictionary_Index_Title')">
          <template #default={row}>{{getIndex(row)}}</template>
        </el-table-column>
        <el-table-column prop="SystemDictionaryKey" :label="$t('UI.Ctl_SystemDictionary_Key_Title')">
        </el-table-column>
        <el-table-column prop="SystemDictionaryValue" :label="$t('UI.Ctl_SystemDictionary_Value_Title')">
          <template #default={row}>{{getValue(row)}}</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  name: "",
  data() {
    return {
      suffix: 'System:SystemDictionary:',
      edit_loading: false,
      ruleForm: {
      },
      importVisible: false,
      optionData0: [
        {
          label: this.$t('UI.Ctl_SystemDictionary_Key_Title'),
          value: "SystemDictionaryKey"
        },
        {
          label: this.$t('UI.Ctl_SystemDictionary_Value_Title'),
          value: "SystemDictionaryValue"
        }
      ],
      InventoryId: "",
      SearchInvList: [],
      SearchParamsList: [],
      loading: true,
      searchData: {
        optionValue: "SystemDictionaryKey", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InventoryClassList: [],
      dataList: [],
      classItems: []
    };
  },
  props: ["SystemDictionaryIndexId"],
  created() { },
  computed: {},
  mounted() {
    this.InitData();
  },
  watch: {},
  methods: {
    getIndex(row) {
      if (row) {
        // let str = this.$t('SystemDictionaryIndex.' + row.SystemDictionaryIndexId.toString())
        // return str ? str : row.SystemDictionaryIndexName
        return row.SystemDictionaryIndexName
      }
    },
    getValue(row) {
      if (row) {
        // let str = this.$t('SystemDictionary.' + row.SystemDictionaryKey.toString())
        // return str ? str : row.SystemDictionaryValue
        return row.SystemDictionaryValue
      }
    },
    //触发搜索
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.InitData();
    },
    //搜索
    refreshSearch() {
      this.InitData();
    },

    InitData: function () {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var doc = this;
      doc.loading = true;
      var url = "/api/SystemMgmt/GetList";
      var sortFilter = {}
      var filters = [];
      if (doc.searchData.SystemDictionaryKey && doc.searchData.SystemDictionaryKey != "") {
        filters.push({
          FieldName: "SystemDictionaryKey",
          FieldValues: [doc.searchData.SystemDictionaryKey],
          Operator: "Contains"
        });
      }
      if (
        doc.searchData.SystemDictionaryValue &&
        doc.searchData.SystemDictionaryValue != ""
      ) {
        filters.push({
          FieldName: "SystemDictionaryValue",
          FieldValues: [doc.searchData.SystemDictionaryValue],
          Operator: "Contains"
        });
      }

      if (doc.SystemDictionaryIndexId != "") {
        filters.push({
          FieldName: "SystemDictionaryIndexId",
          FieldValues: [doc.SystemDictionaryIndexId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.dataList = JSON.parse(res.data).Collection;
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
</style>
