<template>
  <div class="column-set-container">
    <div class="column-set-btn" @click="showSetDialog">
      <el-tooltip :content="$t('UI.表头设置')" placement="top">
        <i class="scutumfont scutum-scc-parameter"></i>
      </el-tooltip>
    </div>
    <el-dialog :title="$t('UI.选择表头显示内容')" class="dialog-medium" v-model="innerVisible" v-dialogDrag top="100px" :append-to-body="true">
      <el-container :style="{height:$store.state.maxTableHeight -180+'px','padding-top':'18px','border-top':'1px solid #e5e5e5'}">
        <el-container>
          <el-main class="column-set-el-main">
            <div class="title-column-set">{{ $t('UI.可选属性') }}<span>（{{ $t('UI.共') }}{{ dataLeft1.length + dataLeft2.length }}{{ $t('UI.个') }}）</span></div>
            <div class="column-set-content">
              <el-input :placeholder="$t('UI.搜索可选属性')" v-model="searchValueLeft" @change="changeSearchLeft" :prefix-icon="Search" style="width:50%;margin-bottom:16px"></el-input>
              <el-collapse expand-icon-position="right" v-model="activeCollapse" class="column-set-content-collapse">
                <el-collapse-item :title="$t('UI.项目自定义属性')" name="1">
                  <div v-show="filterdataLeft1.length>0">
                    <el-checkbox v-model="checkAll1" :indeterminate="isIndeterminate1" @change="handleCheckAllChange1">{{ $t('UI.全选') }}</el-checkbox>
                    <el-checkbox-group v-model="checkedDatas1" @change="handleCheckedItemsChange1">
                      <el-checkbox v-for="(item,index) in filterData1(dataLeft1)" :key="index" :label="item.name" :value="item.value">
                        {{ item.name }}
                      </el-checkbox>
                    </el-checkbox-group>
                  </div>
                  <div v-show="filterdataLeft1.length==0" class="no-text">{{ $t('UI.没有项目自定义属性') }}</div>
                </el-collapse-item>
                <el-collapse-item :title="$t('UI.项目系统属性')" name="2">
                  <div v-show="filterdataLeft2.length>0">
                    <el-checkbox v-model="checkAll2" :indeterminate="isIndeterminate2" @change="handleCheckAllChange2">{{ $t('UI.全选') }}</el-checkbox>
                    <el-checkbox-group v-model="checkedDatas2" @change="handleCheckedItemsChange2">
                      <el-checkbox v-for="(item,index) in filterData2(dataLeft2)" :key="index" :label="item.name" :value="item.value">
                        {{ item.name }}
                      </el-checkbox>
                    </el-checkbox-group>
                  </div>
                  <div v-show="filterdataLeft2.length==0" class="no-text">{{ $t('UI.没有项目系统属性') }}</div>
                </el-collapse-item>
              </el-collapse>
            </div>
          </el-main>
          <el-aside width="300px">
            <div class="title-column-set">{{ $t('UI.已选属性') }}<span>（{{ $t('UI.共') }}{{ rightDataList.length }}{{ $t('UI.个') }}）</span></div>
            <div class="column-set-content">
              <el-input :placeholder="$t('UI.搜索已选属性')" v-model="searchValueRight" @change="changeSearchRight" :prefix-icon="Search" style="width:100%;margin-bottom:16px"></el-input>
              <div style="position: relative;width: 100%;height: calc(100% - 44px);overflow: auto;">
                <draggable :list="filterDataRight(rightDataList)" item-key="index" class="list-group" :scroll="true" animation="500" @choose="choose">
                  <template #item="{ element,index }">
                    <div class="list-group-item">
                      <i class="s-iconfont s-icon-gengduo3 handle"></i>
                      <span class="text">{{ element.name }}</span>
                      <el-tooltip :content="$t('UI.移除')" placement="top">
                        <i class="scutumfont scutum-delete" @click.stop="rightToDelete(element)"></i>
                      </el-tooltip>
                      <el-tooltip :content="$t('UI.置顶')" placement="top">
                        <i class="s-iconfont s-icon-zhiding" @click.stop="rightToTop(element)"> </i>

                      </el-tooltip>
                    </div>
                  </template>
                </draggable>
              </div>
            </div>
          </el-aside>
        </el-container>
      </el-container>
      <template #footer>
        <span class="dialog-footer" style="position:relative;;display:flex;justify-content:right;">
          <el-button class="dialog-footer-cancel" style="position:absolute;left:10px;top:0">{{ $t('UI.恢复默认值') }}</el-button>
          <el-button type="info" class="dialog-footer-sure" @click="saveSet">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="innerVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>

import draggable from "vuedraggable";
import {
  Search
} from '@element-plus/icons-vue'
export default {
  name: '',
  components: {
    draggable,
  },
  data() {
    return {
      activeCollapse: ['1', '2'],
      innerVisible: false,
      Search: Search,
      checkAll1: false,
      isIndeterminate1: false,
      searchValueLeft: "",
      searchValueChangeLeft: "",
      searchValueRight: "",
      searchValueChangeRight: "",
      filterdataLeft1: [],
      dataLeft1: [
        { name: this.$t('UI.A字段1'), value: "prop1" },
        { name: this.$t('UI.A字段2'), value: "prop2" },
        { name: this.$t('UI.A字段3'), value: "prop3" },
        { name: this.$t('UI.A字段4'), value: "prop4" },
      ],
      checkedDatas1: [],
      checkAll2: false,
      isIndeterminate2: false,
      dataLeft2: [

        { name: this.$t('UI.B字段1'), value: "prop5" },
        { name: this.$t('UI.B字段2'), value: "prop6" },
        { name: this.$t('UI.B字段3'), value: "prop7" },
        { name: this.$t('UI.B字段4'), value: "prop8" },
        { name: this.$t('UI.B字段5'), value: "prop9" },
        { name: this.$t('UI.B字段6'), value: "prop10" },
        { name: this.$t('UI.B字段7'), value: "prop11" },
        { name: this.$t('UI.B字段8'), value: "prop12" },
        { name: this.$t('UI.B字段9'), value: "prop13" },
        { name: this.$t('UI.B字段10'), value: "prop14" },
        { name: this.$t('UI.B字段11'), value: "prop15" },

      ],
      filterdataLeft2: [],
      filterdataLeftRight: [],
      checkedDatas2: [],
      rightDataList: [

      ],
      selectIndex: -1,
    }
  },
  created() { },
  computed: {},
  mounted() { },
  watch: {
    checkedDatas1: {
      handler(newv, oldv) {
        this.changeRight()
      },
      deep: true
    },
    checkedDatas2: {
      handler(newv, oldv) {
        this.changeRight()
      },
      deep: true
    },
  },
  methods: {

    //拖动表格宽度
    refreshDrag(newWidth, oldWidth, column, event) {
      // console.log(newWidth)
      // console.log(oldWidth)
      // console.log(column)
      // let arr = JSON.parse(JSON.stringify(this.headerList))
      // arr.forEach(item => {
      //   if (item.labelProp == column.property) {
      //     item.width = newWidth
      //   }
      // })
      // let list1 = arr
      // this.saveColums(list1)
    },
    filterData1(data) {
      let list = this.dataLeft1
      if (this.searchValueChangeLeft) {
        list = list.filter(a => {
          return a.name.indexOf(this.searchValueChangeLeft) > -1
        })
      }
      this.filterdataLeft1 = list
      return list
    },
    filterData2(data) {
      let list = this.dataLeft2
      if (this.searchValueChangeLeft) {
        list = list.filter(a => {
          return a.name.indexOf(this.searchValueChangeLeft) > -1
        })
      }
      this.filterdataLeft2 = list
      return list
    },
    filterDataRight(rightDataList) {
      let list = this.rightDataList
      if (this.searchValueChangeRight) {
        list = list.filter(a => {
          return a.name.indexOf(this.searchValueChangeRight) > -1
        })
      }
      this.filterdataLeftRight = list
      return list
    },
    changeSearchLeft() {
      this.searchValueChangeLeft = this.searchValueLeft
    },
    changeSearchRight() {
      this.searchValueChangeRight = this.searchValueRight
    },
    //全选自定义属性
    handleCheckAllChange1(val) {
      this.isIndeterminate1 = false
      let allvalues = this.dataLeft1.map(a => {
        return a.value
      })
      this.checkedDatas1 = val ? allvalues : []
    },
    //选择自定义属性
    handleCheckedItemsChange1(value) {
      this.isIndeterminate1 = value.length > 0 && value.length < this.dataLeft1.length ? true : false
      this.checkAll1 = value.length == this.dataLeft1.length
    },
    //全选系统属性
    handleCheckAllChange2(val) {
      this.isIndeterminate2 = false
      let allvalues = this.dataLeft2.map(a => {
        return a.value
      })
      this.checkedDatas2 = val ? allvalues : []
    },
    //选择系统属性
    handleCheckedItemsChange2(value) {
      this.isIndeterminate2 = value.length > 0 && value.length < this.dataLeft2.length ? true : false
      this.checkAll2 = value.length == this.dataLeft2.length
    },
    //更新右边的数据
    changeRight() {
      let newArr0 = this.checkedDatas1.concat(this.checkedDatas2)
      let newArr1 = this.dataLeft1.concat(this.dataLeft2)
      let newArr2 = []
      newArr1.forEach(item => {
        if (newArr0.indexOf(item.value) > -1) {
          newArr2.push(item)
        }
      })
      let array1 = JSON.parse(JSON.stringify(this.rightDataList))
      let combinedArray = array1.reduce((acc, item) => {
        if (newArr2.some(item2 => item2.value === item.value)) {
          acc.push(item); // 如果在newArr2中存在，则添加到结果数组
        }
        return acc;
      }, []).concat(newArr2.filter(item => !array1.some(item2 => item2.value === item.value))); // 添加不存在的对象
      this.rightDataList = combinedArray
    },
    //置顶右边的数据
    rightToTop(item) {
      let list = this.rightDataList
      let index = list.findIndex(a => {
        return a.value == item.value
      })
      list.splice(index, 1)
      this.rightDataList = list
      this.rightDataList.unshift(item)
    },
    //移出右边的数据
    rightToDelete(item) {
      let index = this.rightDataList.findIndex(a => {
        return a.value == item.value
      })
      let index1 = this.checkedDatas1.findIndex(a => {
        return a == item.value
      })
      let index2 = this.checkedDatas2.findIndex(a => {
        return a == item.value
      })
      if (index1 > -1) {
        this.checkedDatas1.splice(index1, 1)
        this.handleCheckedItemsChange1(this.checkedDatas1)
      } else if (index2 > -1) {
        this.checkedDatas2.splice(index2, 1)
        this.handleCheckedItemsChange2(this.checkedDatas2)
      }
      this.rightDataList.splice(index, 1)
    },
    choose(e) {
      // this.selectIndex = e.item.__draggable_context.index;
      // this.$el
      //   .querySelector(`#${"tab-" + e.item.__draggable_context.index}`)
      //   .scrollIntoView({
      //     behavior: "smooth", // 平滑过渡
      //     block: "start", // 上边框与视窗顶部平齐。默认值
      //   });
    },
    showSetDialog() {
      this.searchValueLeft = ""
      this.searchValueChangeLeft = ""
      this.searchValueRight = ""
      this.searchValueChangeRight = ""
      this.innerVisible = true
    },
    saveSet() {

    }
  },
}
</script>

<style scoped lang="less">
.column-set-container {
  .column-set-btn {
    position: absolute;
    right: 0px;
    width: 36px;
    text-align: center;
    top: 4px;
    z-index: 4;
    border-left: 1px solid #eaeaea;
    cursor: pointer;
  }
  .scutum-scc-parameter {
    font-size: 19px;
  }
}
.title-column-set {
  font-size: 16px;
  color: #000;
  margin-bottom: 10px;
}
.title-column-set span {
  font-size: 14px;
  color: #999;
  font-weight: normal;
}
.column-set-content {
  position: relative;
  width: 100%;
  height: calc(100% - 44px);
  padding: 16px;
  margin-top: 10px;
  border: 1px solid #e5e5e5;
  border-radius: 3px;
  box-sizing: border-box;
}
::v-deep.column-set-el-main {
  padding: 0 10px 0 0;
}
:v-deep .el-divider--horizontal {
  margin: 16px 0;
}
.no-text {
  font-size: 12px;
  color: #999;
  text-align: center;
}
.list-group {
  padding-left: 2px;
  padding-right: 2px;
  box-sizing: border-box;
}
.list-group-item {
  position: relative;
  height: 30px;
  line-height: 30px;
  padding: 0 4px;
  width: 100%;
  box-sizing: border-box;
  cursor: move;
  color: #000;
  .scutum-delete,
  .s-icon-zhiding {
    position: absolute;
    display: inline-block;
    width: 30px;
    text-align: center;
    color: #333;
    cursor: pointer;
    &:hover {
      color: var(--color-theme1);
    }
  }
  .scutum-delete {
    right: 10px;
  }
  .s-icon-zhiding {
    right: 40px;
  }
  &.sortable-chosen {
    //拖拽时候的样式
    box-shadow: 2px 2px 2px rgba(0, 0, 0, 0.1);
    border: 1px solid #f4f4f4;
    &:hover {
      background-color: #fff;
    }
  }
}
.list-group-item .handle {
  margin-right: 10px;
  color: #333;
}
.list-group-item:hover {
  background-color: #f4f4f4;
}
</style>
<style>
.column-set-content-collapse {
  height: calc(100% - 38px);
  overflow: auto;
}
.column-set-content-collapse .el-collapse-item__header {
  padding-left: 20px;
  position: relative;
  font-size: 14px;
}
.column-set-content-collapse .el-collapse-item__arrow {
  position: absolute;
  left: 0px;
}
.column-set-content-collapse .el-checkbox {
  width: 25%;
  margin-right: 0;
  margin-bottom: 4px;
}
.column-set-content-collapse
  .el-checkbox.el-checkbox--small
  .el-checkbox__label {
  overflow: hidden;
  text-overflow: ellipsis;
  color: #000;
}
.column-set-content-collapse .el-collapse-item__content {
  padding-bottom: 12px;
}
.column-set-content-collapse .el-checkbox__input.is-checked .el-checkbox__inner,
.column-set-content-collapse
  .el-checkbox__input.is-indeterminate
  .el-checkbox__inner {
  background-color: #1a70f3;
  border-color: #1a70f3;
}
</style>
