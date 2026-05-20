<template>
  <div>
    <div class="container" v-loading="loading">
      <!-- <el-tabs v-model="activeName">
        <el-tab-pane :label="item.WorkCenterName" :name="index+''" v-for="(item,index) in Items" :key="index">
          <EquipmentInspectionOrderPlanListCalendar type="true" :ref="'tab'+item.WorkCenterId" :WorkCenterId="item.WorkCenterId"></EquipmentInspectionOrderPlanListCalendar>
        </el-tab-pane>
      </el-tabs> -->
      <EquipmentInspectionOrderPlanListCalendar type="true"></EquipmentInspectionOrderPlanListCalendar>
    </div>

  </div>
</template>

<script>
import EquipmentInspectionOrderPlanListCalendar from "./EquipmentInspectionOrderPlanListCalendar"
export default {
  name: 'EquipmentInspectionOrderPlan',
  data() {
    return {
      activeName: "0",
      Items: [],
      loading: false
    }
  },
  components: { EquipmentInspectionOrderPlanListCalendar },
  created() { },
  computed: {},
  mounted() {
    // this.getWorkCenter()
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
<style scoped>
.device {
  color: #f24246;
  float: left;
  margin: 2px;
  height: 16px;
  line-height: 16px;
}

.nowork {
  position: absolute;
  bottom: 4px;
  left: 4px;
  right: 4px;
  height: 20px;
  line-height: 20px;
  color: #ffffff;
  text-align: center;
  font-size: 14px;
  background-color: #95cad3;
  clear: both;
}
</style>

