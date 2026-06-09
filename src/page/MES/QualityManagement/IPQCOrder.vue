<template>
  <Order :control-plan-stage="2000" :title="$t('UI.IPQC过程检验')" suffix="QCM.IPQCOrder." />
</template>

<script>
import Order from "./Order.vue";

export default {
  name: "IPQCOrder",
  components: { Order }
};
</script>
