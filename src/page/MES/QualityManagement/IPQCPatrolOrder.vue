<template>
  <Order
    :control-plan-stage="2000"
    :insp-type="1100"
    :title="$t('UI.巡检')"
    suffix="QCM.IPQCPatrolOrder."
    :ui-table-code="UI_TABLE_CODE"
    :default-columns="DEFAULT_COLUMNS"
  />
</template>

<script>
import Order from "./Order.vue";
import { UI_TABLE_CODE, FIRST_ARTICLE_COLUMNS } from '@/config/uiTable/ipqcOrder'

export default {
  name: "IPQCPatrolOrder",
  components: { Order },
  data() {
    return {
      UI_TABLE_CODE,
      // 与首件检同一套列（含 SIP 版本）
      DEFAULT_COLUMNS: FIRST_ARTICLE_COLUMNS,
    }
  },
};
</script>
