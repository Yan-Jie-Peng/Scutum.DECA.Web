<template>
  <WorkOrderScutum
    ref="scutum"
    embed-mode
    :fixed-mfg-order-id="mfgOrderId"
    :fixed-mfg-order-no="mfgOrderNo"
    :embed-table-max-height="tableMaxHeight"
  />
</template>

<script>
import WorkOrderScutum from './WorkOrderScutum.vue';

export default {
  name: 'WorkOrderEmbed',
  components: { WorkOrderScutum },
  props: {
    mfgOrderId: {
      type: [Number, String],
      required: true,
    },
    mfgOrderNo: {
      type: String,
      default: '',
    },
    tableMaxHeight: {
      type: Number,
      default: 400,
    },
  },
  methods: {
    refresh() {
      this.$refs.scutum?.refreshEmbedList();
    },
  },
};
</script>
