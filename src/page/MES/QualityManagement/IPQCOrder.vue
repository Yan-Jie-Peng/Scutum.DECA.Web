<template>
  <Order
    :control-plan-stage="2000"
    :title="$t('UI.IPQC过程检验')"
    suffix="QCM.IPQCOrder."
    :ui-table-code="UI_TABLE_CODE"
    :default-columns="DEFAULT_COLUMNS"
  />
</template>

<script>
import Order from "./Order.vue";
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/ipqcOrder'

export default {
  name: "IPQCOrder",
  components: { Order },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
    }
  },
};
</script>
