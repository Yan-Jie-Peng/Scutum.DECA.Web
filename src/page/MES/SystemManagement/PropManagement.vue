<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.属性')" :show-quick="false" :show-query="false" :show-refresh="false"></SearchToolbar>
      <el-tabs v-model="activeName" @tab-click="clickTab">
        <el-tab-pane :label="item.label" :name="item.label" v-for="item in classItems" :key="item.value">
          <PropManagementList type="true" v-if="tabClicks.indexOf(item.label+'')>-1" :ref="'prop'+item.value" :PropBizType="item.value" :ValueTypeList="ValueTypeList" :classItems="classItems"></PropManagementList>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import PropManagementList from './PropManagementList.vue';
export default {
  name: 'PropManagement',
  components: { PropManagementList },
  data() {
    return {
      classItems: [
        {
          label: "Sip",
          value: 1010
        },
        {
          label: this.$t('UI.设备'),
          value: 1020
        }, {
          label: this.$t('UI.仪表'),
          value: 1030
        }, {
          label: this.$t('UI.存货'),
          value: 1040
        }, {
          label: this.$t('UI.订单'),
          value: 1050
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