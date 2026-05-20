<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <el-tabs v-model="activeName">
        <el-tab-pane :label="getIndex(item)" :name="index+''" v-for="(item,index) in classItems" :key="item.SystemDictionaryIndexId">
          <SystemDictionaryList type="true" :SystemDictionaryIndexId="item.SystemDictionaryIndexId"></SystemDictionaryList>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import SystemDictionaryList from "./SystemDictionaryList"
export default {
  name: 'SystemDictionary',
  data() {
    return {
      suffix: 'System:SystemDictionary:',
      loading: true,
      activeName: "0",
      classItems: [],
      editVisible: false,
      DetailItems: [],
      showSetting: false,
      listVisible: true,
      edit_loading: false,
      formData: {},
      ruleForm: {
      }
    }
  },
  created() { },
  components: { SystemDictionaryList },
  mounted() {
    this.InitData()
  },
  methods: {
    getIndex(item) {
      if (item) {
        // let str = this.$t('SystemDictionaryIndex.' + item.SystemDictionaryIndexId.toString())
        // return str ? str : item.SystemDictionaryIndexName
        return item.SystemDictionaryIndexName
      }
    },
    InitData: function () {
      var doc = this;
      var url = '/api/SystemMgmt/GetIndexList';
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        this.showSetting = true
        if (res.status == 200) {
          doc.classItems = JSON.parse(res.data).Collection;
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

