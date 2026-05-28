<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar :title="$t('UI.通道列表')" v-model:quickValue="ChannelName" :quick-placeholder="$t('UI.通道名称')" :show-query="false" @quick-apply="refershChannel" @quick-blur="refershChannel" @refresh="refershChannel">
          </SearchToolbar>
          <el-tree class="custom-tree" ref="tree" :indent="0" :data="treeData" default-expand-all :expand-on-click-node="false" :highlight-current="true" v-loading="loading" :style="{width:'250px',height:$store.state.maxTableHeight + 48 + 'px','box-sizing':'border-box','overflow-y':'auto','margin-top':'10px'}" node-key="id" :current-node-key="currentNodeKey" @node-click="clickNode">
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span class="label-con">
                  <i :class="{
                'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0), // 节点收缩且有子节点
                'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0), // 节点展开且有子节点
                'tree-node-icon ': true
              }" @click.stop="clickIcon(node)" />
                  <span class="tree-node-label" v-if="node.level==1">{{ node.data.DisplayName }} ({{node.data.children.length}})</span>
                  <span class="tree-node-label" v-else-if="node.level==2">{{ node.data.ChannelName }}</span>
                  <span class="tree-node-label" v-else-if="node.level==3">{{ node.data.DeviceName }}</span>
                  <span class="tree-node-label" v-else-if="node.level==4">{{ node.data.DisplayName }}</span>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="right-panel">
          <div v-if="operationType=='Tag'">
            <MonitorList :DeviceTagType="DeviceTagType" v-if="operationType=='Tag'" :DeviceTagTypeValue="DeviceTagTypeValue" :DeviceId="DeviceId" :ValueTypeList="ValueTypeList" :TagTypeList="TagTypeList"> </MonitorList>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import MonitorList from "./MonitorList"
import bus from "@/assets/js/bus"
let timerS;
export default {
  name: 'DataMonitor',
  data() {
    return {
      suffix: 'IOT.DataMonitor.',
      loading: true,
      activeName: "0",
      ChannelList: [],
      classItems: [],
      editVisible: false,
      DetailItems: [],
      showSetting: false,
      listVisible: true,
      edit_loading: false,
      formData: {},
      ruleForm: {
        ChannelName: [
          { required: true, message: this.$t('UI.请输入通道名称'), trigger: "change" },
        ],
        ChannelTypeId: [
          { required: true, message: this.$t('UI.请输入通讯协议'), trigger: "change" },
        ],
      },

      allTagValueGoodObj: {
        // "OPCUA.D1001.111": "111",
        // "OPCUA.Device003.Alarm2": 0
      },
      allTagStatusGoodObj: {
        // "OPCUA.Device003.Alarm2": "good"
      },
      allTagTimeGoodObj: {
        // "OPCUA.Device003.Alarm2": "2020/10/10"
      },
      signalrStop: false,
      TagTypeList: [],
      ValueTypeList: [],
      loadingBtn: false,
      ChannelName: "",
      treeData: [],
      currentNodeKey: "",
      clickType: "",
      clickId: "",
      DeviceId: "",
      DeviceTagType: "",
      DeviceTagTypeValue: "",
      CommPortocol: "",
      operationType: ""
    }
  },
  created() { },
  components: { MonitorList },
  mounted() {
    // bus.$on("signalrBad", this.signalrBad)
    // this.start()
    this.getData()
    this.getValueType()
    // bus.$on('startS', () => {
    //   this.start()
    // })
    // bus.$on('offS', () => {
    //   this.signalr.off("DynamicTag");
    //   this.signalr.stop().then(e => {
    //     console.log(this.$t('UI.已断开'))
    //     this.signalrStop = true
    //   })
    // })
  },
  activated() {
    if (this.DeviceId) {
      this.getTagInterval(this.DeviceId)
    }
  },
  deactivated() {
    if (timerS) {
      clearTimeout(timerS)
    }
  },
  unmounted() {
    // bus.$off("signalrBad", this.signalrBad)
    // let doc = this
    // if (this.signalr) {//
    //   this.signalr.off("DynamicTag");
    //   this.signalr.stop().then(e => {
    //     console.log(this.$t('UI.已断开'))
    //     doc.signalrStop = true
    //   })
    // }
    if (timerS) {
      clearTimeout(timerS)
    }
  },
  methods: {
    clickIcon(node) {
      node.expanded = !node.expanded
    },
    clickNode(data, node) {
      console.log(node)
      this.edit_loading = false
      this.operationType = ""
      this.currentNodeKey = node.data.id
      this.$nextTick(() => {
        if (node.level == 4) {
          this.operationType = "Tag"
          this.DeviceId = node.data.DeviceId
          this.DeviceTagType = node.data.EnumValue
          this.DeviceTagTypeValue = node.data.EnumString
          this.CommPortocol = node.data.CommPortocol
          this.getTagInterval(this.DeviceId)
        }
      })
    },
    refershChannel() {
      this.operationType = ""
      this.currentNodeKey = ""
      this.getData()
    },
    getData() {
      this.loading = true
      Promise.all([this.getChannelType(), this.getChannel(), this.getDevice(), this.getTagType()]).then(([r1, r2, r3, r4]) => {
        this.loading = false
        r1.forEach(item1 => {
          item1.id = "ChannelType" + item1.EnumValue
          let arr2 = r2.filter(r2 => { return r2.ChannelType == item1.EnumValue })
          arr2.forEach(item2 => {
            item2.id = "Channel" + item2.ChannelId
            item2.parentId = item1.id
            let arr3 = r3.filter(a3 => { return a3.ChannelId == item2.ChannelId })
            arr3.forEach(item3 => {
              item3.id = "Device" + item3.DeviceId
              item3.parentId = item2.id
              r4.forEach(item4 => {
                item4.id = "TagType" + item3.DeviceId + '-' + item4.EnumValue
                item4.DeviceId = item3.DeviceId
                item4.CommPortocol = item3.CommPortocol
              })
              item3.children = JSON.parse(JSON.stringify(r4))
            })
            item2.children = arr3
          });
          item1.children = arr2
        })
        this.treeData = JSON.parse(JSON.stringify(r1))
        console.log(this.treeData)
        // if (r1.length > 0) {
        //   this.currentNodeKey = r1[0].id
        //   this.$nextTick(() => {
        //     this.$refs.tree.setCurrentKey(this.currentNodeKey); //一定要加这个选中了否则样式没有出来
        //   });
        // }
      })
    },
    //点位类型
    getTagType() {
      return new Promise((resolve, reject) => {
        var sortFilter = {}
        var url = "/api/Iot/GetTagTypeList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.TagTypeList = JSON.parse(res.data);
            resolve(JSON.parse(res.data))
          } else {
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    //设备类型
    getDeviceType() {
      return new Promise((resolve, reject) => {
        var sortFilter = {}
        var filters = []
        if (this.formData.ChannelTypeId) {
          filters.push({
            FieldName: "ChannelType",
            FieldValues: [this.formData.ChannelTypeId],
            Operator: "Equals"
          })
        }
        sortFilter.filterConditions = filters;
        var url = "/api/Iot/GetDeviceTypeList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.DeviceTypeList = JSON.parse(res.data).Collection;
            resolve()
          } else {
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    //设备
    getDevice() {
      return new Promise((resolve, reject) => {
        var sortFilter = {
          sortConditions: [{ FieldName: "DeviceName", Operator: "ASC" }]
        }
        var url = "/api/Iot/GetDeviceList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.DeviceList = JSON.parse(res.data).Collection;
            resolve(JSON.parse(res.data).Collection)
          } else {
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    //通道类型
    getChannelType() {
      return new Promise((resolve, reject) => {
        var sortFilter = {}
        var url = "/api/Iot/GetChannelTypeList";
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            this.ChannelTypeList = JSON.parse(res.data);
            resolve(JSON.parse(res.data))
          } else {
            this.$message.error(this.resMessage(res))
          }
        });
      })
    },
    getValueType() {
      var sortFilter = {}
      var url = "/api/SystemMgmt/GetValueTypeList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.ValueTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getChannel: function () {
      var doc = this;
      var url = '/api/Iot/GetChannelList';
      var sortFilter = {
        sortConditions: [{ FieldName: "ChannelName", Operator: "ASC" }],
      };
      var filters = []
      if (this.ChannelName) {
        filters.push({
          FieldName: "ChannelName",
          FieldValues: [this.ChannelName],
          Operator: "Contains"
        })
      }
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          this.loading = false
          this.showSetting = true
          if (res.status == 200) {
            doc.ChannelList = JSON.parse(res.data).Collection;
            resolve(JSON.parse(res.data).Collection)
          }
        });
      })
    },
    getTagInterval(deviceId) {
      this.getTagByDevice(deviceId)
      if (timerS) {
        clearTimeout(timerS)
      }
      timerS = setTimeout(() => { this.getTagInterval(deviceId) }, 5000)
    },
    getTagByDevice(deviceId) {
      var url = "/api/Iot/GetNewestTagList?deviceId=" + deviceId;
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.$store.commit("setTagValue", result)
          // result.forEach(item => {
          //   // if (item.Status == "Good") {
          //   this.allTagValueGoodObj[item.TagFullName] = item.RealtimeValue
          //   this.allTagStatusGoodObj[item.TagFullName] = item.Status
          //   this.allTagTimeGoodObj[item.TagFullName] = item.Time
          //   // this.allTagValueGoodObj['Mqtt_QH.EBOX0056230507.A19'] = 12
          //   // } else {
          //   //   this.allTagValueGoodObj[item.TagFullName] = "-"
          //   //   this.allTagStatusGoodObj[item.TagFullName] = "-"
          //   //   this.allTagTimeGoodObj[item.TagFullName] = "-"
          //   // }
          // })
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
  },
}
</script>
<style scoped>
>>> .el-tabs--top {
  height: 100%;
}
>>> .el-tabs__content {
  height: 100%;
}
>>> .el-tab-pane {
  height: 100%;
}
>>> .el-tabs__nav-wrap {
  width: 100%;
}
/* >>> .el-button:active {
  border: none;
} */

.reconnet {
  position: absolute;
  right: 30px;
  top: 26px;
  cursor: pointer;
}
</style>

