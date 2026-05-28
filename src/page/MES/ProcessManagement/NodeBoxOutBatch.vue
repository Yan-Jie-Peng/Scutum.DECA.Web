<template>
  <div class="node-box-out-batch-out" v-if="list&&list.length>0">
    <div class="node-box-out-batch" :style="{'z-index':list.length>1?1:'auto'}" v-if="list&&list.length>0">
      <div :class="list.length==1?'node-box-out1':'node-box-out'" v-for="item1,index1 in list" :key="index1">
        <div class="line-leftTop-hide" v-if="index1==0"></div>
        <div class="line-leftBottom-hide" v-if="index1==0"></div>
        <div class="line-rightTop-hide" v-if="index1==list.length-1"></div>
        <div class="line-rightBottom-hide" v-if="index1==list.length-1"></div>
        <div class="line" v-if="!showLine(item1)"></div>
        <!-- v-if="!(list.length==1&&(!item1.nodeList||item1.nodeList&&item1.nodeList.length==0)&&(upList&&upIndex+1==upList.length))" -->
        <!-- node-box-new -->
        <div :class="currentNode==item1[id]&&item1.isNew&&configType=='Operation'?'node-box-current node-box':currentNode==item1[id]&&!item1.isNew&&configType=='Operation'?'node-box-current node-box':currentNode!=item1[id]&&item1.isNew&&configType=='Operation'?'node-box':'node-box'" @click.stop="clickNode('Operation',item1)">
          <div class="node-box-label">
            <!-- {{item1[label]}} -->
            <el-input v-model="item1[label]" :readonly="!canAdd"></el-input>
            <el-tooltip :content="$t('UI.添加工步')" placement='left' :teleported="false" v-if="canAdd">
              <i class='el-icon-plus node-btn-leftTop' @click.stop="handleAddStep(item1)"></i>
            </el-tooltip>
            <div class="node-box-children-con" v-if="item1.OperationStep&&item1.OperationStep.length>0">
              <div :class="currentNode == items.StepId&&configType=='Step' ? 'node-box-children current-node-box-children':'node-box-children'" v-for="items,indexs in item1.OperationStep" :key="items.StepId || 'step_' + index1 + '_' + indexs" @click.stop="clickNode('Step',items)">
                <el-input v-model="items.StepName" :readonly="!canAdd"></el-input>
                <div v-if="currentNode == items.StepId&&configType=='Step'&&canAdd"><i class="el-icon-top" @click="upStep(item1, indexs)"></i></div>
                <div v-if="currentNode == items.StepId&&configType=='Step'&&canAdd"><i class="el-icon-bottom" @click="downStep(item1, indexs)"></i></div>
              </div>
            </div>
          </div>
          <div class="node-btn" v-if="canAdd">
            <el-tooltip :content="$t('UI.添加工序')" placement='right' :teleported="false">
              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAdd(data,'bottom',item1)"></el-button>
            </el-tooltip>
          </div>
          <div class="node-btn-right" v-if="canAdd">
            <el-tooltip :content="$t('UI.添加工序')" placement='top' :teleported="false">
              <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAdd(data,'right',item1,list)"></el-button>
            </el-tooltip>
          </div>
        </div>
        <div class="node-line-con">
        </div>
        <template v-for="itemn,indexn in item1.nodeList" :key="indexn">
          <NodeBoxOutBatch :list="itemn" :data="data" :currentNode="currentNode" :upIndex="indexn" :upList="item1.nodeList" :lastChild="item1.lastChildStr" :canAdd="canAdd" :showLine="showLine" :configType="configType" :isLastPath="isLastPath && index1 === list.length - 1 && indexn === item1.nodeList.length - 1" :isRoot="false" :hasLongLength="list.length>1||hasLongLength" next="" label="OperationName" id="OperationId" @clickNode="clickNode" @handleAdd="handleAdd" @handleAddStep="handleAddStep">
          </NodeBoxOutBatch>
        </template>
      </div>
      <div class="node-btn-all" v-if="list&&list.length>1&&canAdd">
        <el-tooltip :content="$t('UI.添加工序')" placement='right' :teleported="false">
          <el-button icon='el-icon-plus' circle size="small" @click.stop="handleAdd(data,'all',null,null,upIndex,upList,lastChild)"></el-button>
        </el-tooltip>
      </div>
    </div>
    <!-- 分支长度>1时显示下方线；根最后分支用 hideBottomLine 隐藏；嵌套里处于最后路径的也用 isLastPath 隐藏 -->
    <div class="batch-batch-line-con" v-if="(list&&list.length>1) && !hideBottomLine && !(isLastPath && isRoot === false&&!hasLongLength)">
      <div class="line"></div>
    </div>
  </div>
</template>

<script>
import NodeBoxOutBatch from "./NodeBoxOutBatch"
export default {
  name: '',
  data() {
    return {
    }
  },
  props: ["list", "data", "next", "label", "id", "currentNode", "upList", "upIndex", "lastChild", "canAdd", "showLine", "configType", "hideBottomLine", "isLastPath", "isRoot", "hasLongLength"],
  created() { },
  components: { NodeBoxOutBatch },
  computed: {},
  mounted() {
  },
  methods: {
    upStep(item, index) {
      if (index <= 0) return

      // 交换位置
      const temp = item.OperationStep[index]
      item.OperationStep[index] = item.OperationStep[index - 1]
      item.OperationStep[index - 1] = temp
    },
    downStep(item, index) {
      if (index >= item.OperationStep.length - 1) return

      // 交换位置
      const temp = item.OperationStep[index]
      item.OperationStep[index] = item.OperationStep[index + 1]
      item.OperationStep[index + 1] = temp
    },
    clickNode(type, item) {
      this.$emit('clickNode', type, item)
    },
    handleAdd(data, position, item, list, upIndex, upList, lastChild) {
      this.$emit('handleAdd', data, position, item, list, upIndex, upList, lastChild)
    },
    handleAddStep(item) {
      this.$emit('handleAddStep', item)
    },
  },
}
</script>
<style scoped>
/* .node-box-routing > .node-box-out-batch-out {
  background: #2323bd;
} */
.node-box-out-batch-out {
  /* width: 100%; */
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  position: relative;
}
.node-box-out {
  position: relative;
  /* width: 100%; */
  justify-content: flex-start;
  align-items: center;
  flex-wrap: wrap;
  display: inline-flex;
  flex-direction: column;
}
.node-box-out >>> .el-popper {
  min-width: 100px;
}
.node-box-out-batch {
  position: relative;
  display: inline-flex;
  border-top: 1px solid #8076a3;
  border-bottom: 1px solid #8076a3;
  background: #ffffff;
}
.node-box-out-batch .node-box-out {
  position: relative;
  padding: 40px 30px 0;
  box-sizing: border-box;
}
.node-box-out-batch .node-box-out1 {
  position: relative;
  box-sizing: border-box;
}
.node-box-out-batch .node-box-out1 .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.node-box-out-batch .node-box-out .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
  z-index: 1;
}
.batch-batch-line-con {
  position: relative;
  height: 40px;
  width: 100%;
}
.batch-batch-line-con .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.line-leftTop-hide {
  position: absolute;
  top: -1px;
  left: 0px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-rightTop-hide {
  position: absolute;
  top: -1px;
  right: -1px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-leftBottom-hide {
  position: absolute;
  bottom: -1px;
  left: 0px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.line-rightBottom-hide {
  position: absolute;
  bottom: -1px;
  right: -1px;
  width: 50%;
  height: 4px;
  background: #ffffff;
}
.node-box {
  position: relative;
  width: 140px;
  /* padding: 0px 20px; */
  min-height: 40px;
  line-height: 40px;
  /* border: 1px solid #8076a3; */
  border-radius: 6px;
  z-index: 1;
  /* background: #e9e9f9; */
  background: #7eb75b;
  text-align: center;
  box-sizing: border-box;
  cursor: pointer;
  margin: 0 auto;
}
.node-box1 {
  background: #8076a3;
  color: #ffffff;
  border-radius: 20px;
}
.node-box-new {
  background: #f6f6f9;
  border: 1px solid #c6c2d3;
}
.node-box-current:before {
  position: absolute;
  content: "";
  border: 2px dashed var(--color-theme1);
  width: calc(100% + 10px);
  height: calc(100% + 10px);
  top: -5px;
  left: -5px;
  box-sizing: border-box;
  border-radius: 8px;
}
.node-box-label {
  font-size: 16px;
  min-height: 40px;
  padding: 0 10px;
}
>>> .node-box-label .el-input {
  height: 40px;
  line-height: 40px;
}
>>> .node-box-label .el-input__wrapper {
  background-color: transparent;
  height: 40px;
  line-height: 40px;
  box-shadow: none;
}
>>> .node-box-label .el-input__inner {
  text-align: center;
  color: #ffffff;
}
.node-line-con {
  width: 120px;
  min-height: 40px;
  padding-bottom: 12px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.node-box-routing > .node-box-out-batch > .node-line-con:last-child {
  display: none;
}
.node-line-con .line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #8076a3;
}
.node-btn {
  display: none;
  position: absolute;
  width: 100%;
  left: 0;
}
.node-btn-right {
  position: absolute;
  right: -40px;
  top: 0;
  padding-left: 30px;
  padding-right: 10px;
  display: none;
  z-index: 1;
}
.node-btn-leftTop {
  position: absolute;
  left: 0px;
  top: 0;
  padding: 4px;
  display: none;
  z-index: 1;
}
.node-btn-all {
  position: absolute;
  bottom: -12px;
  left: calc(50% - 12px);
  display: none;
  z-index: 1;
  /* width: 100%; */
}
.node-btn .el-button,
.node-btn-right .el-button,
.node-btn-all .el-button {
  border: 1px solid #8076a3;
  background: #8076a3;
}
>>> .node-btn .el-button .el-icon,
>>> .node-btn-right .el-button .el-icon,
>>> .node-btn-all .el-button .el-icon {
  color: #ffffff;
}
.node-box:hover .node-btn,
.node-box:hover .node-btn-right,
.node-box:hover .node-btn-leftTop {
  display: block;
}
.node-box-out-batch:hover > .node-btn-all {
  display: block;
}
/* 浅蓝 = 子级 node-box-out-batch-out（红框的 nodeList），标在浅蓝根节点上，并隐藏其下面的线 */
.node-box-children-con {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-bottom: 10px;
}

.node-box-children {
  height: 30px;
  line-height: 30px;
  /* border: 1px solid #8076a3; */
  border-radius: 4px;
  background: #e1d434;
  position: relative;
}
.node-box-children + .node-box-children {
  margin-top: 8px;
}
>>> .node-box-children .el-input {
  height: 30px !important;
  line-height: 30px !important;
}
>>> .node-box-children .el-input__wrapper {
  background-color: transparent;
  height: 30px !important;
  line-height: 30px !important;
  box-shadow: none;
}
>>> .node-box-children .el-input__inner {
  text-align: center;
  color: #ffffff !important;
}
.current-node-box-children {
  position: relative;
}
.current-node-box-children:before {
  position: absolute;
  content: "";
  border: 2px dashed var(--color-theme1);
  width: calc(100% + 10px);
  height: calc(100% + 10px);
  top: -5px;
  left: -5px;
  box-sizing: border-box;
  border-radius: 8px;
}
.el-icon-top {
  cursor: pointer;
  position: absolute;
  top: 0;
  left: 0;
  line-height: 30px;
}
.el-icon-bottom {
  cursor: pointer;
  position: absolute;
  bottom: 0;
  right: 0;
  line-height: 30px;
}
</style>