<template>
  <div>
    <antvShow ref="antvShow"></antvShow>
  </div>
</template>

<script>
import antvShow from "./antvShow.vue"
export default {
  name: '',
  data() {
    return {
      EnergyScadaViewId: ""
    }
  },
  components: { antvShow },
  created() { },
  computed: {},
  mounted() {
    this.EnergyScadaViewId = this.$route.query.id
    this.drawAntv()
  },
  methods: {

    drawAntv() {
      this.$refs.antvShow.drawAntv(this.EnergyScadaViewId)
      this.$refs.antvShow.closeVoiceAll()
    },
  },
}
</script>

<style scoped></style>
