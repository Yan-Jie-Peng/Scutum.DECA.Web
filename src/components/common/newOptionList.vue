<template>
  <div class="divInput" ref="divInputList" tabindex="0" @blur="blurDiv">
    <div :class="disabled?'input-new-list input-new-list-disabled':'input-new-list '" @click="openValue">
      <input ref="inputInput" @blur="blurInput" tabindex="1" v-model="labelName" type="text" :placeholder="loading ? $t('UI.加载中...') : placeholder" :disabled='(disabled)||loading' :readonly="!show" :style="{cursor:disabled?'pointer':'auto'}" @input="changeInput" @focus="focusInput">
      <i class="el-icon-close" @click.stop="clear" v-show="labelName&&labelName!=''&&!disabled"></i>

      <i class=" el-icon-arrow-down" :style="{transform: transforms,fontSize:'15px',color:'#C0C4CC',width:'24px',float:'right',lineHeight:'24px',textAlign:'center'}"></i>
    </div>
    <div class="list" :style="{left:parentLeft+'px',top:parentTop+'px',width:parentWidth+'px'}" v-if="!loading&&show" v-show="noDataText||newOptionData.length>0">
      <ul :style="{overflowY:newOptionData.length<=18?'auto':'scroll'}" @scroll="focusDiv" v-if="newOptionData.length>0">
        <li @click="getvalue(index,item)" v-for="(item,index) in newOptionData" :key="item.index">{{ labelText(item) }}</li>
      </ul>
      <ul v-else-if="noDataText">
        <li>{{noDataText}}</li>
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
      parentLeft: 0,
      parentTop: 0,
      noDataText: ""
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
            this.labelName = this.inputText(item)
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
        if (this.modelValue) {
          this.optionData.forEach(item => {
            if (item[this.value] == this.modelValue) {
              this.getvalue('', item)
            }
          });
        }

        let arr = Object.assign([], newv)
        if (this.showNumber != '-1') {
          this.newOptionData = arr.splice(0, this.showNumber)//显示结果的前n条数据
        } else {
          this.newOptionData = arr
        }
        // this.newOptionData = newv
      }

    },
    'show': {
      handler: function (newv, oldV) {
        if (!newv) {
          this.flag0 = true
          this.flag1 = true
          let arr = Object.assign([], this.optionData)
          if (this.showNumber != '-1') {
            this.newOptionData = arr.splice(0, this.showNumber)//显示结果的前n数据
          } else {
            this.newOptionData = arr
          }
        } else {
          let bottom = this.$refs.divInputList.getBoundingClientRect().bottom
          this.parentLeft = this.$refs.divInputList.getBoundingClientRect().left

          let allHeight = document.documentElement.clientHeight
          let divHeight = this.newOptionData.length * 24 < 302 ? this.newOptionData.length * 24 : 302
          if (bottom + divHeight < allHeight) {
            this.parentTop = bottom
          } else {
            this.parentTop = bottom - divHeight - this.$refs.divInputList.getBoundingClientRect().height
          }
        }
      },

    }


  },
  props: {
    parentWidth: {
      default: 300,
    },
    showNumber: {
      default: 200,//默认显示的条数.传-1就是显示所有的
    },
    loading: {//用于下拉数据加载太慢的时候加loading效果
      default: function () {
        return false
      }
    },
    value: {
      default: function () {
        return "value"
      }
    },
    label: {//
      default: function () {
        return "label"
      }
    },
    labelArray: {//label不是单个的字段，是多个字段加特殊符号组成。显示在下拉框的内容
      default: function () {
        return []
      },
      type: Array
    },
    inputArray: {//label不是单个的字段，是多个字段加特殊符号组成。显示在input里面的内容
      default: function () {
        return []
      },
      type: Array
    },
    placeholder: {},
    modelValue: {//初始值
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
    this.parentLeft = this.$refs.divInputList.getBoundingClientRect().left
    this.parentTop = this.$refs.divInputList.getBoundingClientRect().bottom
    this.optionData.forEach(item => {
      if (item[this.value] == this.modelValue) {
        this.getvalue('', item)
      }
    });
    let arr = Object.assign([], this.optionData)
    if (this.showNumber != '-1') {
      this.newOptionData = arr.splice(0, this.showNumber)//显示结果的前n条数据
    } else {
      this.newOptionData = arr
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
    inputText(item) {
      if (this.inputArray.length == 0) {
        return item[this.label]
      } else {
        let text = ""
        for (let i = 0; i < this.inputArray.length; i++) {
          if (item[this.inputArray[i]] != undefined) {
            text = text + item[this.inputArray[i]]
          } else {
            text = text + this.inputArray[i]
          }
        }
        return text
      }
    },
    deleteInput() {

    },
    clear() {
      // this.$emit("update:modelValue", "");
      this.$emit("changeSelect", "")
      this.labelName = ""
      this.changeInput()
      // this.newOptionData = this.optionData
      // this.newOptionData = []
      // this.noDataText = ""
    },
    changeInput() {
      if (this.filterable) {
        if (timer) {
          clearTimeout(timer)
        }
        // if (this.labelName == "") {//搜索值为空的时候，不显示下拉内容
        //   this.noDataText = ""
        //   this.newOptionData = []
        //   return
        // }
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
            self.newOptionData = arr.splice(0, self.showNumber)//显示查出结果的前n条数据
          } else {
            self.newOptionData = arr
          }
          if (arr.length == 0) {
            self.noDataText = this.$t('UI.暂无数据')
          } else {
            self.noDataText = ""
          }
        }, 200)
      }
    },
    openValue() {
      if (this.loading || this.disabled) {
        return
      }
      if (this.disabled && !this.filterable) {
        this.$refs.divInputList.focus()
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
    getvalue(index, item) {
      // this.$emit("update:modelValue", item[this.value]);
      this.$emit("changeSelect", item[this.value])
      this.labelName = this.inputText(item)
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
ul li {
  list-style: none;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-align: left;
}
.checked {
  background-color: var(--color-theme2);
  color: #ffffff;
}
.input-new-list {
  width: 100%;
  height: 28px;
  line-height: 28px;
  border: 1px solid #adb0b8;
  border-radius: 4px;
  color: #606266;
  position: relative;
  box-sizing: border-box;
  padding-left: 10px;
}
.input-new-list input {
  font-size: 12px;
  color: #606266;
  border: none;
  outline: none;
  height: 100%;
  width: calc(100% - 40px);
  display: block;
  float: left;
}
.s-icon-xiala {
  position: absolute;
  right: 10px;
  line-height: 24px;
  color: #5a5a68;
  font-size: 12px;
}
.list {
  position: fixed;
  /* min-width: 100%; */
  border: 1px solid #cccccc;
  overflow: hidden;
  z-index: 100;
  background-color: #ffffff;
  box-sizing: border-box;
}
.list ul li {
  min-width: 100%;
  height: 24px;
  cursor: pointer;
  line-height: 24px;
  padding-left: 10px;
  box-sizing: border-box;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
ul {
  max-height: 300px;
}
.list ul li:hover {
  color: var(--color-theme2);
  background-color: #f5f5f5;
}
.checked:hover {
  background-color: var(--color-theme2) !important;
  color: #ffffff !important;
}

.divInput .el-icon-close {
  position: absolute;
  right: 26px;
  width: 18px;
  text-align: center;
  line-height: 24px;
  cursor: pointer;
  opacity: 0;
  color: #c0c4cc;
}
.divInput .el-icon-close:hover {
  color: #000000;
}
.input-new-list:hover .el-icon-close {
  opacity: 1;
}
.input-new-list-disabled {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  color: #c0c4cc;
}
.input-new-list-disabled input {
  background-color: #f5f7fa;
  color: #c0c4cc;
}
</style>

