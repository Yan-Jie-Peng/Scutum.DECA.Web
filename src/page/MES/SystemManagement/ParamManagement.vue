<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.参数')" :show-quick="false" :show-query="false" :show-refresh="false"></SearchToolbar>
      <el-tabs v-model="activeName" @tab-click="clickTab">
        <el-tab-pane :label="item.label" :name="item.label" v-for="item in classItems" :key="item.value">
          <ParamManagementList v-if="tabClicks.indexOf(item.label+'')>-1" :ref="'param'+item.value" :ParamBizType="item.value" :ValueTypeList="ValueTypeList" :classItems="classItems" :suffix="suffix"></ParamManagementList>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import ParamManagementList from './ParamManagementList.vue';
export default {
  name: 'ParamManagement',
  components: { ParamManagementList },
  data() {
    return {
      suffix: "SYS.Param.",
      classItems: [
        {
          label: "Sip",
          value: "Sip"
        },
        {
          label: this.$t('UI.设备'),
          value: "Equipment"
        }, {
          label: this.$t('UI.仪表'),
          value: "Meter"
        }, {
          label: this.$t('UI.工艺'),
          value: "Process"
          // }, {
          //   label: this.$t('UI.存货'),
          //   value: "Inventory"
        }
      ],
      tabClicks: ["Sip"],
      activeName: "Sip",
      ValueTypeList: []
    };
  },

  mounted() {
    this.InitValueType()
  },
  methods: {
    InitValueType: function () {
      var sortFilter = {}
      var url = "/api/SystemMgmt/GetValueTypeList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ValueTypeList = result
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
  },
};
</script>

<style lang="less" scoped>
</style>