<template>
  <div class="divInput" ref="divInput" @blur="blurDiv" tabindex="0">
    <div class='select-out' :style="{width:selectWidth+'px'}" v-show="!hiddenSelect">
      <div class="input" @click="openValue">
        <span v-if="disabled" :style="{cursor:'pointer'}">{{labelName}}</span>
        <input v-else :value="labelName" type="text" :placeholder="placeholder" :disabled='disabled' :style="{cursor:disabled?'pointer':'auto'}">
        <i class=" s-iconfont s-icon-xiala" :style="{transform: transforms}"></i>
      </div>
      <div class="list" v-show="show">
        <ul>
          <li @click="getvalue(index,item)" v-for="(item,index) in optionData" :key="item.index" :class="modelValue==item[value]?'checked':''">{{ item[label] }}</li>
        </ul>
      </div>
    </div>
    <div :class="hiddenSelect?'input-out input-out-hidden':'input-out'" :style="{width:inputWidth+'px'}">
      <input class='select-input' v-model='inputSearch' @keyup.enter="toSearch" @change="changeInputSearch" :placeholder="placeholder">
      <i class="el-icon-circle-close" v-show="inputSearch!=''" @click="deleteInput"></i>
      <i class="el-icon-search" @click='toSearch'></i>
    </div>
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      isSearching: false,
      show: false,
      labelName: "",
      valueIn: '',
      inputSearch: "",
      transforms: "rotateZ(0deg)",
      newOptionData: this.optionData
    }
  },
  created() { },
  watch: {
    modelValue(newv) {
      this.valueIn = newv
      this.newOptionData.forEach(item => {
        if (item[this.value] == newv) {
          this.labelName = item[this.label]
        }
      });
    },
    'optionData': {
      deep: true,
      handler: function (newv, oldV) {
        this.newOptionData = newv
      }

    }
  },
  props: {

    placeholder: {
      default: ""
    },
    value: {
      default: function () {
        return "value"
      }
    },
    label: {
      default: function () {
        return "label"
      }
    },
    modelValue: {
      type: String
    },

    disabled: {
      type: Boolean,
      default: function () {
        return true
      }
    },
    //下拉选项的值  数组格式[{label: "aa", value: 1 }, { label: "bb",value: 2 }]
    optionData: {
      type: Array,
      default: function () {
        return [{ label: this.$t('UI.无'), value: "" }]
      }
    },
    selectWidth: {//下拉的宽度，默认110px
      default: 110
    },
    inputWidth: {//input的宽度，默认1500px
      default: 150
    },
    hiddenSelect: {
      default: false
    }
  },
  computed: {},
  mounted() {
    this.valueIn = this.modelValue
    this.newOptionData.forEach(item => {
      if (item[this.value] == this.modelValue) {
        this.labelName = item[this.label]
      }
    });
  },
  methods: {

    blurDiv() {
      this.show = false
      this.transforms = "rotateZ(0deg)"
    },
    deleteInput() {
      this.inputSearch = ""
      this.toSearch()


    },
    openValue() {
      this.$refs.divInput.focus()
      this.show = !this.show;
      if (this.show) {
        this.transforms = "rotateZ(180deg)"
      } else {
        this.transforms = "rotateZ(0deg)"
      }
    },
    getvalue(index, item) {
      this.$emit("update:modelValue", item[this.value]);
      this.labelName = item[this.label]
      this.show = false;
      this.transforms = "rotateZ(0deg)"
    },
    toSearch() {
      // let self = this
      // if (this.isSearching) {
      //   return
      // }
      // this.isSearching = true
      this.$emit("search", this.valueIn, this.inputSearch)
      // setTimeout(function () {
      //   self.isSearching = false
      // }, 400)
    },
    changeInputSearch() {
      // let self = this
      // setTimeout(function () {
      //   self.toSearch()
      // }, 300)
    }
  },
}
</script>
<style scoped>
.divInput {
  position: relative;
  width: 100%;
  height: 28px;
  font-size: 14px;
  border: 1px solid #adb0b8;
  border-radius: 4px;
  box-sizing: border-box;
  background-color: #ffffff;
}
ul li {
  list-style: none;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
}
.checked {
  background-color: var(--color-theme2);
  color: #ffffff;
}
.input {
  width: 100%;
  height: 28px;
  line-height: 28px;
  padding-left: 10px;
  color: #606266;
  position: relative;
  box-sizing: border-box;
}
.input input {
  border: none;
  outline: none;
  width: calc(100% - 18px);
}
.s-icon-xiala {
  position: absolute;
  right: 2px;
  line-height: 28px;
  color: #5a5a68;
  font-size: 12px;
}
.list {
  position: absolute;
  min-width: 100%;
  border: 1px solid #cccccc;
  overflow: hidden;
  z-index: 100;
  background-color: #ffffff;
  box-sizing: border-box;
}
.list ul li {
  min-width: 100%;
  height: 28px;
  cursor: pointer;
  line-height: 28px;
  padding-left: 10px;
  box-sizing: border-box;
}
.list ul li:hover {
  color: var(--color-theme2);
  background-color: #f5f5f5;
}
.checked:hover {
  background-color: var(--color-theme2) !important;
  color: #ffffff !important;
}
.select-out,
.input-out {
  position: relative;
  float: left;
}
.select-out {
  width: 110px;
}
.input-out:before {
  position: absolute;
  left: -1px;
  width: 1px;
  height: 14px;
  top: 7px;
  background-color: #dddee4;
  content: "";
}
.input-out-hidden {
  width: 100% !important;
}
.input-out-hidden:before {
  display: none;
}
.input-out {
  width: 150px;
  float: right;
  height: 28px;
  line-height: 26px;
}
.select-input {
  position: relative;
  height: 22px;
  width: calc(100% - 42px);
  border: none;
  font-size: 12px;
  padding: 0 5px;
  box-sizing: border-box;
}
.el-icon-search {
  position: absolute;
  text-align: center;
  right: 0;
  top: 0;
  cursor: pointer;
  width: 20px;
  height: 28px;
  line-height: 28px;
  font-size: 14px;
}
.el-icon-search:hover {
  font-weight: bold;
  color: #000000;
}
.divInput .el-icon-circle-close {
  position: absolute;
  text-align: center;
  right: 26px;
  top: 0;
  cursor: pointer;
  width: 20px;
  height: 28px;
  line-height: 28px;
  color: #a8abb2;
}
.divInput .el-icon-circle-close:hover,
.el-icon-search:hover {
  color: var(--color-theme2);
}
.divInput .el-icon-circle-close:after {
  position: absolute;
  content: "";
  right: -3px;
  top: 8px;
  bottom: 8px;
  width: 1px;
  background-color: #f5f5f5;
}
input:disabled {
  background-color: #ffffff;
}
</style>

