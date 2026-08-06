<template>
  <Order
    :control-plan-stage="1000"
    :title="$t('UI.IQC来料检验')"
    suffix="QCM.IQCOrder."
    :ui-table-code="UI_TABLE_CODE"
    :default-columns="DEFAULT_COLUMNS"
  />
</template>

<script>
import Order from "./Order.vue";
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/iqcOrder'

export default {
  name: "IQCOrder",
  components: { Order },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
    }
  },
};
</script>
