<template>
  <Order :control-plan-stage="1000" :title="$t('UI.IQC来料检验')" suffix="QCM.IQCOrder." />
</template>

<script>
import Order from "./Order.vue";

export default {
  name: "IQCOrder",
  components: { Order }
};
</script>
