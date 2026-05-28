<template>
  <div class="divInput" ref="divInput" tabindex="0" @blur="blurDiv">
    <div class="input" @click="openValue">
      <input ref="inputInput" @blur="blurInput" tabindex="1" v-model="labelName" type="text" :placeholder="placeholder" :disabled='disabled&&!filterable' :style="{cursor:disabled?'pointer':'auto'}" @input="changeInput">
      <i class="el-icon-close" @click.stop="clear" v-show="modelValue.length>0"></i>

      <i class=" s-iconfont s-icon-xiala" :style="{transform: transforms}"></i>
    </div>
    <div class="list" v-show="show" :style="{right:listPosition=='left'?'auto':0}">
      <ul :style="{overflowY:newOptionData.length<=18?'auto':'scroll'}" @scroll="focusDiv" v-if="newOptionData.length>0">
        <li @click="getvalue(index,item)" v-for="(item,index) in newOptionData" :key="item.index" :class="modelValue.indexOf(item[value])>-1?'checked':''">{{ labelText(item) }}</li>
      </ul>
      <ul v-else>
        <li>{{ $t('UI.暂无数据') }}</li>
      </ul>
      <div class="sure" @click="sureClick">{{ $t('UI.确定') }}</div>

    </div>
  </div>
</template>

<script>
let timer, timer1, timer2, timer0;
export default {
  name: '',
  data() {
    return {
      flag0: true,
      flag1: true,
      blurFlag: true,
      show: false,
      labelName: "",
      transforms: "rotateZ(0deg)",
      inputValue: '',
      newOptionData: this.optionData
    }
  },
  created() { },
  watch: {
    'modelValue': {
      deep: true,
      handler: function (newv, oldV) {
        let arr = []
        this.newOptionData.forEach(item1 => {
          if (newv.indexOf(item1[this.value]) > -1) {
            arr.push(this.labelText(item1))
          }
        })
        if (arr.length > 0) {
          this.labelName = arr.join(",")
        } else {
          this.labelName = ""

        }

      }
    },
    'optionData': {
      deep: true,
      handler: function (newv, oldV) {
        this.newOptionData = newv
      }

    },
    'show': {
      handler: function (newv, oldV) {
        if (!newv) {
          this.flag0 = true
          this.flag1 = true
        }
      },

    }


  },
  props: {
    listPosition: {//ul下拉框左对齐还是右对齐显示。默认左对齐.  left左对齐。right右对齐
      default: function () {
        return "left"
      }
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
    labelArray: {//label不是单个的字段，是多个字段加特殊符号组成
      default: function () {
        return []
      },
      type: Array
    },
    placeholder: {},
    modelValue: {
      type: Array,
      default: []
    },
    // 是否可搜索
    filterable: {
      type: Boolean,
      default: function () {
        return false
      }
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
    }
  },
  computed: {},
  mounted() {
    this.optionData.forEach(item => {
      if (item[this.value] == this.modelValue) {
        this.labelName = item[this.label]
      }
    });
  },

  methods: {
    blurDiv() {
      let self = this
      setTimeout(function () {
        if ((self.disabled && !self.filterable) || !self.blurFlag) {
          self.show = false
          self.blurFlag = true
          self.transforms = "rotateZ(0deg)"
        } else {
          // if (timer0) {
          //   clearTimeout(timer0)
          // }
          // timer0 = setTimeout(function () {
          //   if (self.flag1 || !self.flag0) {
          //     self.show = false
          //   }
          // }, 400)
          // this.transforms = "rotateZ(0deg)"
        }
      }, 400)

    },
    focusDiv() {
      let self = this
      this.flag0 = false
      if (timer1) {
        clearTimeout(timer1)
      }
      timer1 = setTimeout(function () {
        self.show = true
      }, 400)
      this.transforms = "rotateZ(180deg)"
    },
    blurInput() {
      let self = this
      if (timer2) {
        clearTimeout(timer2)
      }
      timer2 = setTimeout(function () {
        if (self.blurFlag && self.flag0) {
          self.show = false
          self.transforms = "rotateZ(0deg)"

        }
      }, 400)

    },
    labelText(item) {
      if (this.labelArray.length == 0) {
        return item[this.label]
      } else {
        let text = ""
        for (let i = 0; i < this.labelArray.length; i++) {
          if (item[this.labelArray[i]] != undefined) {
            text = text + item[this.labelArray[i]]
          } else {
            text = text + this.labelArray[i]
          }
        }
        return text
      }
    },
    deleteInput() {

    },
    clear() {
      this.$emit("update:modelValue", []);
      this.$emit("changeSelect", [])
      this.labelName = ""
      this.newOptionData = this.optionData
      this.newOptionData.forEach(item0 => {
        item0.checked = false
      })
    },
    changeInput() {
      if (this.filterable) {
        if (timer) {
          clearTimeout(timer)
        }
        let self = this
        timer = setTimeout(function () {
          let newarr = JSON.parse(JSON.stringify(self.optionData))
          let arr = newarr.filter(function (item) {
            if (self.labelArray.length == 0) {
              return item[self.label].toLowerCase().indexOf(self.labelName.toLowerCase()) > -1;
            } else {
              let text = ""
              for (let i = 0; i < self.labelArray.length; i++) {
                if (item[self.labelArray[i]] != undefined) {
                  text = text + item[self.labelArray[i]]
                } else {
                  text = text + self.labelArray[i]
                }
              }
              return text.toLowerCase().indexOf(self.labelName.toLowerCase()) > -1
            }
          });
          self.newOptionData = arr
        }, 100)
      }
    },
    openValue() {
      this.blurFlag = true
      if (this.disabled && !this.filterable) {
        this.$refs.divInput.focus()
      } else {
        this.$refs.inputInput.focus()
      }
      this.show = !this.show;
      if (this.show) {
        this.flag1 = false
      }
      if (this.show) {
        this.transforms = "rotateZ(180deg)"
      } else {
        this.transforms = "rotateZ(0deg)"
      }
    },
    getvalue(index, item, n) {
      this.$refs.divInput.focus()
      this.blurFlag = false
      this.$refs.divInput.focus()
      if (item.checked) {
        item.checked = false
      } else {
        item.checked = true
      }
      let arr = []
      this.newOptionData.forEach(item0 => {
        if (item0.checked) {
          arr.push(item0[this.value])
        }
      })
      this.$emit("update:modelValue", arr);
    },
    unchecked(item) {
      if (item.checked) {
        item.checked = false
      }
      let arr = []
      this.newOptionData.forEach(item0 => {
        if (item0.checked) {
          arr.push(item0[this.value])
        }
      })
      this.$emit("update:modelValue", arr);
    },
    sureClick() {
      this.show = false
      this.transforms = "rotateZ(0deg)"
      this.$emit("changeSelect", this.modelValue)
    }
  },
}
</script>
<style scoped>
.divInput {
  position: relative;
  width: 100%;
  font-size: 14px;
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
  border: 1px solid #adb0b8;
  border-radius: 4px;
  color: #606266;
  position: relative;
  box-sizing: border-box;
}
.input input {
  border: none;
  outline: none;
  width: calc(100% - 40px);
}
.s-icon-xiala {
  position: absolute;
  right: 10px;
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
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
ul {
  max-height: 200px;
  padding-bottom: 30px;
}
.list ul li:hover {
  color: var(--color-theme2);
  background-color: #f5f5f5;
}
.checked:hover {
  background-color: var(--color-theme2) !important;
  color: #ffffff !important;
}
input:disabled {
  background-color: #ffffff;
}
.divInput .el-icon-close {
  position: absolute;
  right: 20px;
  width: 18px;
  text-align: center;
  line-height: 28px;
  cursor: pointer;
  opacity: 0;
}
.divInput .el-icon-close:hover {
  color: #000000;
}
.input:hover .el-icon-close {
  opacity: 1;
}
.sure {
  position: absolute;
  bottom: 0;
  width: 100%;
  left: 0;
  text-align: center;
  font-size: 13px;
  color: #333333;
  background-color: #ffffff;
  line-height: 30px;
  box-shadow: 0 -1px 1px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  background-color: #eeeeee;
}
.sure:hover {
  color: var(--color-theme2);
}
</style>

