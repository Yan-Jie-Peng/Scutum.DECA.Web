<template>
  <MoldStockRecordList type="in" :suffix="suffix"></MoldStockRecordList>
</template>

<script>
import MoldStockRecordList from './MoldStockRecordList.vue'
export default {
  name: 'MoldStockRecordIn',
  components: { MoldStockRecordList },
  data() {
    return {
      suffix: 'MLD.MoldStockIn.',
    }
  },
  created() { },
  computed: {},
  mounted() { },
  methods: {},
}
</script>

<style scoped></style>
