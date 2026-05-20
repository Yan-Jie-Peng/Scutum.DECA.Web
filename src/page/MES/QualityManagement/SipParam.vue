<template>
  <div v-dialogDrag>
    <div class="container">
      <ParamManagementList :isTab="false" ParamBizType="Sip" ParamBizTypeName="Sip" :ValueTypeList="ValueTypeList" :classItems="classItems" :suffix="suffix"></ParamManagementList>
    </div>
  </div>
</template>

<script>
import ParamManagementList from '../SystemManagement/ParamManagementList.vue';
export default {
  name: 'ParamManagement',
  components: { ParamManagementList },
  data() {
    return {
      suffix: "QCM.SipParam.",
      classItems: [
        {
          label: "Sip",
          value: "Sip"
        },
      ],
      tabClicks: ["Sip"],
      activeName: "Sip",
      ValueTypeList: []
    };
  },

  mounted() {
    this.InitValueType()
    // this.InitClass()
  },
  methods: {
    InitClass() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "ParamBizType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.classItems = result
        }
      });
    },
    InitValueType: function () {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "ValueType" };
      this.$http.get(url, filter).then(res => {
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