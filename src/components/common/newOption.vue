<template>
  <div :class="inputDisabled?'divInput divInputDisabled':'divInput'" ref="divInput" tabindex="0" @blur="blurDiv">
    <div class="input" @click="openValue">
      <input ref="inputInput" @blur="blurInput" tabindex="1" v-model="labelName" type="text" :placeholder="loading ? $t('UI.加载中...') : placeholder" :disabled='(disabled&&!filterable)||loading' :readonly="!show||!filterable" :style="{cursor:disabled?'pointer':'auto'}" @input="changeInput" @focus="focusInput">
      <!-- <span ref="inputInput" tabindex="1" style="cursor:pointer" class="inputDiv">
        {{labelName?labelName:placeholder }}
      </span> -->
      <i class="el-icon-close" @click.stop="clear" v-show="modelValue&&modelValue!=''" v-if="!inputDisabled&&isClear"></i>

      <i class=" el-icon-arrow-down" :style="{transform: transforms,fontSize:'15px',color:'#C0C4CC',width:'24px',float:'right',lineHeight:'30px',textAlign:'center'}"></i>
      <!-- <i class=" s-iconfont s-icon-xiala" :style="{transform: transforms}" v-if="!inputDisabled"></i> -->
    </div>
    <div class="list" v-show="show" :style="{right:listPosition=='left'?'auto':0}" v-if="!loading">
      <ul :style="{overflowY:newOptionData.length<=18?'auto':'scroll'}" @scroll="focusDiv" v-if="newOptionData.length>0">
        <li @click="getvalue(index,item)" v-for="(item,index) in newOptionData" :key="item.index" :class="modelValue==item[value]?'checked':''">{{ labelText(item) }}</li>
      </ul>
      <ul v-else>
        <li>{{ $t('UI.暂无数据') }}</li>
      </ul>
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
      show: false,
      labelName: "",
      transforms: "rotateZ(0deg)",
      inputValue: '',
      newOptionData: [],
      // newOptionData: this.optionData
    }
  },
  created() { },
  watch: {
    'modelValue': {
      deep: true,
      handler: function (newv, oldV) {
        let flag = false
        this.optionData.forEach(item => {
          if (item[this.value] == newv) {
            flag = true
            this.labelName = this.labelText(item)
          }
        });
        if (!flag) {
          this.labelName = ""
        }
      }
    },
    'optionData': {
      deep: true,
      handler: function (newv, oldV) {
        if (this.filterable) {
          let arr = Object.assign([], newv)
          if (this.showNumber != '-1') {
            this.newOptionData = arr.splice(0, this.showNumber)//显示结果的前50条数据
          } else {
            this.newOptionData = arr
          }
        } else {
          this.newOptionData = newv
        }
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
    showNumber: {
      default: 50,//默认显示的条数.传-1就是显示所有的
    },
    loading: {//用于下拉数据加载太慢的时候加loading效果
      default: function () {
        return false
      }
    },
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
      default: "",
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
        return false
      }
    },
    inputDisabled: {//是否禁用
      type: Boolean,
      default: function () {
        return false
      }
    },
    isClear: {//是否可以清空选项
      type: Boolean,
      default: function () {
        return true
      },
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
    if (this.filterable) {
      let arr = Object.assign([], this.optionData)
      if (this.showNumber != '-1') {
        this.newOptionData = arr.splice(0, this.showNumber)//显示结果的前50条数据
      } else {
        this.newOptionData = arr
      }
    } else {
      this.newOptionData = JSON.parse(JSON.stringify(this.optionData))
    }
  },

  methods: {
    blurDiv() {
      let self = this
      if (this.disabled && !this.filterable) {
        if (timer0) {
          clearTimeout(timer0)
        }
        timer0 = setTimeout(function () {
          self.show = false
          self.transforms = "rotateZ(0deg)"
        }, 400)
      } else {
        if (timer0) {
          clearTimeout(timer0)
        }
        timer0 = setTimeout(function () {
          if (self.flag1 || !self.flag0) {
            self.show = false
            self.transforms = "rotateZ(0deg)"
          }
        }, 400)
      }


    },
    focusDiv() {
      let self = this
      this.flag0 = false
      if (timer1) {
        clearTimeout(timer1)
      }
      timer1 = setTimeout(function () {
        self.show = true
        self.transforms = "rotateZ(180deg)"
      }, 400)
    },
    focusInput() {
      // this.show = true
      // this.transforms = "rotateZ(180deg)"
    },
    blurInput() {
      let self = this
      if (timer2) {
        clearTimeout(timer2)
      }
      timer2 = setTimeout(function () {
        if (self.flag0) {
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
      this.$emit("update:modelValue", "");
      this.$emit("changeSelect", "", "")
      this.labelName = ""
      if (this.showNumber != '-1') {
        let newOptionData = JSON.parse(JSON.stringify(this.optionData))
        this.newOptionData = newOptionData.splice(0, this.showNumber)//显示查出结果的前50条数据
      } else {
        this.newOptionData = JSON.parse(JSON.stringify(this.optionData))
      }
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
          if (self.showNumber != '-1') {
            self.newOptionData = arr.splice(0, self.showNumber)//显示查出结果的前50条数据
          } else {
            self.newOptionData = arr
          }
        }, 100)
      }
    },
    openValue() {
      if (this.loading || this.inputDisabled) {
        return
      }
      // if (this.disabled && !this.filterable) {
      //   this.$refs.divInput.focus()
      // } else {
      //   this.$refs.inputInput.focus()
      // }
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
    getvalue(index, item) {

      this.$emit("update:modelValue", item[this.value]);
      this.$emit("changeSelect", item[this.value], item[this.label])
      this.labelName = this.labelText(item)
      this.show = false;
      this.transforms = "rotateZ(0deg)"
    },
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
.divInput input {
  width: calc(100% - 40px);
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
}
.inputDiv {
  width: 150px;
  display: inline-block;
  user-select: none;
}
.s-icon-xiala {
  position: absolute;
  right: 10px;
  line-height: 30px;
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
  line-height: 30px;
  cursor: pointer;
  opacity: 0;
}
.divInput .el-icon-close:hover {
  color: #000000;
}
.input:hover .el-icon-close {
  opacity: 1;
}
.divInputDisabled,
.divInputDisabled input {
  background-color: #f5f7fa;
  color: #606266;
}
</style>

