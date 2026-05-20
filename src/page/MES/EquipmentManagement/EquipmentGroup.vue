<template>
  <div>
    <div class="container" v-loading="loading">
      <!-- <el-tabs v-model="activeName">
        <el-tab-pane :label="item.WorkCenterName" :name="index+''" v-for="(item,index) in Items" :key="index">
          <EquipmentGroupCenter type="true" :ref="'tab'+item.WorkCenterId" :WorkCenterId="item.WorkCenterId"></EquipmentGroupCenter>
        </el-tab-pane>
      </el-tabs> -->
      <EquipmentGroupCenter type="true"></EquipmentGroupCenter>
    </div>

  </div>
</template>

<script>
import EquipmentGroupCenter from "./EquipmentGroupCenter"
export default {
  name: 'EquipmentGroup',
  data() {
    return {
      loading: false,
      Items: []
    }
  },
  components: { EquipmentGroupCenter },
  created() { },
  computed: {},
  mounted() {
    this.getWorkCenter()
  },
  methods: {
    getWorkCenter() {
      this.$http
        .post("/api/FactoryModel/GetWorkCenterList", "{}")
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.Items = result
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
  },
}
</script>

<style scoped></style>
