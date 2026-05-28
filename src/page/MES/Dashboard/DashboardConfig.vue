<template>
  <div v-dialogDrag>
    <div class="container container-board">
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/Dashboard' }">{{ $t('UI.大屏看板') }}</el-breadcrumb-item>
          <el-breadcrumb-item>
            {{ DashboardUrlName }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="board-out-config" :style="{width: '3840px',height: '2160px',transform: 'scale('+xScaleIn +','+yScaleIn +')','transform-origin': '0px 0px','background-image':getImg(DashboardBackgroundImage)}">
        <div class="main-config">
          <div class="main-head">
            <el-input type="text" v-model="DashboardName" class="dashboard-name" :placeholder="$t('UI.点击设置标题')"></el-input>
          </div>

          <el-upload ref="upload" class="upload-demo" :limit="1" :auto-upload="false" :on-exceed="handleExceed" :show-file-list="false" accept=".jpg,.jpeg,.png" :on-change="onChange" :http-request="{}">
            <template #trigger>
              <div class="set-backImg active-btn">
                <div style="width: 100%;font-size: 35px;color: #000;text-align: center;padding-bottom: 5px;font-weight:bold">{{ $t('UI.背景图') }}</div>
              </div>
            </template>
          </el-upload>
          <div class="main-right">
            <div @click="chooseCard" class="active-btn" style="width: 100%;height:calc(33% - 25px);background-color: #EBBB8D;display: flex;align-items: center;justify-content: center;">
              <div style="font-size: 72px;width: 72px;line-height: 75px; color: #26293E;font-weight: bold;">{{ $t('UI.选择卡片') }}</div>
            </div>
            <div @click="saveCard" class="active-btn" style="width: 100%;height:calc(33% - 25px);margin-top:50px;background-color: #EBBB8D;display: flex;align-items: center;justify-content: center;" v-if="!DisabledBtn(suffix+'Edit')">
              <div style="font-size: 72px;width: 72px;line-height: 75px; color: #26293E;font-weight: bold;">{{ $t('UI.保存') }}</div>
            </div>
            <div @click="doReset" class="active-btn" style="width: 100%;height:calc(33% - 25px);margin-top:50px; background-color:#968C81;display: flex;align-items: center;justify-content: center;">
              <div style="font-size: 72px;width: 72px;line-height: 120px; color: #FFFFFF;font-weight: bold;">{{ $t('UI.重置') }}</div>
            </div>
          </div>
          <div class="main-center" :style="`--spacing: ${spacing};--XNum: ${XNum};--YNum:${YNum};--blockWidth:${blockWidth};--blockHeight:${blockHeight}`">
            <!-- 格子 -->
            <div v-for="(item,index) in blockList" :key="index" v-show="showBlock(item)" class="main-block active-btn" :checked="getIsChecked(item)" @click="clickBlock(item)" :style="{left:item.x*blockWidth+spacing*item.x+'px',top:item.y*blockHeight+spacing*item.y+'px',width:blockWidth+'px',height:blockHeight+'px'}"></div>
            <!-- 选择了卡片 -->
            <div v-for="(item,index) in choosedCardList" :key="'-'+index" class="choosed-block active-btn" :style="getChoosedCardPosition(item)" @click="actionCard(item,index)">
              <img :src="item.CardImage?baseURL+item.CardImage:defaultImg" class="icon-img" />
            </div>
          </div>
        </div>
        <div class="card-pop-container" v-if="showCardPop">
          <div class="card-pop-head">
            <div @click="backCardPop" class="active-btn back-card-pop">{{ $t('UI.返回') }}</div>
          </div>
          <div class="card-container">
            <div class="card-item active-btn" v-for="(item,index) in allCardList" :key="index" @click="selectCard(item)">
              <div class="card-item-img">
                <img :src="item.CardImage?baseURL+item.CardImage:defaultImg" class="icon-img" />
              </div>
              <div class="card-item-name">{{item.CardName}}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>
<script>
import dashboardType from "./dashboardType.json"
let defaultImg = require("@/assets/img/default.png")
let timerResize;
export default {
  name: "DashboardConfig",
  data() {
    return {
      suffix: 'SYS.Dashboard.',
      DashboardUrlName: "",
      showBoard: true,
      baseURL: "",
      defaultImg: defaultImg,
      // defaultUrl:"@/common/images/default.png",
      type: "",
      message: "",
      windowWidth: 0,
      windowHeight: 0,
      xScaleIn: 0,
      yScaleIn: 0,
      blockList: [],
      spacing: 36, //方块的间距
      XNum: 10,
      YNum: 6,
      blockAllWidth: 3282, //方块区域的总宽度
      blockAllHeight: 1596, //方块区域的总高度
      blockWidth: 0, //方块宽
      blockHeight: 0, //方块高
      clickedBlock: [],
      currentClickBlock: [], //当前点击的区域块
      currentClickBlockObj: {},
      showCardPop: false,
      allCardList: [],
      choosedCardList: [], //选中的卡片设置
      DashboardType: "", //看板类型
      DashboardName: "", //看板标题
      DashboardBackgroundImage: "", //看板背景
      DashboardId: 0,
    };
  },
  created() { },
  components: {},
  mounted() {
    this.baseURL = (this.$store.state.baseFileURL).slice(0, this.$store.state.baseFileURL.length - 1)
    this.blockWidth = (this.blockAllWidth - (this.XNum - 1) * this.spacing) / this.XNum
    this.blockHeight = (this.blockAllHeight - (this.YNum - 1) * this.spacing) / this.YNum
    let obj = dashboardType.find(a => {
      return a.name == this.$route.query.name
    })
    this.DashboardId = this.$route.query.id
    this.DashboardUrlName = this.$route.query.name
    this.DashboardType = obj ? obj.type : ""
    this.getCurrentDashboard()

    this.getCardList()
    this.setSize()
    let arr = []
    for (let x = 0; x <= this.XNum - 1; x++) {
      for (let y = 0; y <= this.YNum - 1; y++) {
        arr.push({ x: x, y: y, checked: false })
      }
    }
    this.blockList = arr
    let doc = this
    window.addEventListener("resize", function () {
      if (timerResize) {
        clearTimeout(timerResize)
      }
      timerResize = setTimeout(() => {
        doc.setSize()

      }, 100)
    })
  },
  methods: {
    handleExceed(file, uploadFiles) {//覆盖之前的图
      this.onChange({ raw: file[0] })
    },
    //上传图片
    onChange(file, fileList) {
      this.$uploadAttachment(file, "dashboard").then(res => {
        this.DashboardBackgroundImage = res
      }).catch(() => {
        this.$message.error(this.$t('UI.上传失败，请重新上传'));
      })
    },
    takePhoto() {

    },
    setSize() {
      let width = document.querySelector('.container-board').offsetWidth - 60
      let height = document.querySelector('.container-board').offsetHeight - 60 - 47
      this.xScaleIn = width / 3840
      this.yScaleIn = height / 2160
    },
    getImg(img) {
      if (img) {
        let OriginalImageUrl = this.$getPathByServerPath(img)
        return "url(" + OriginalImageUrl + ")"
      }
    },

    guid() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0,
          v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    },
    //获取当前的看板设置
    getCurrentDashboard() {
      this.$http.get('/api/Dashboard/GetDashboardById', { id: this.DashboardId }).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.DashboardBackgroundImage = result.BackgroundImage
          if (result.DashboardName) {
            this.DashboardName = result.DashboardName
          }
          let arr = []
          result.DashboardCardCfg.forEach(item => {
            let obj0 = {
              CardAddress: item.CardAddress,
              CardImage: item.CardImage,
              CardName: item.CardName,
              CardSN: item.CardSN,
              DashboardCardId: item.DashboardCardId,
              IsVisible: true,
              Memo: "",
              minX: item.XPoint,
              maxX: item.XPoint + item.Width,
              minY: item.YPoint,
              maxY: item.YPoint + item.Height,
            }
            arr.push(obj0)
          })
          this.choosedCardList = arr
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
      // var sortFilter = {};
      // var filters = [];
      // filters.push({
      //   FieldName: 'DashboardType',
      //   FieldValues: [this.DashboardType],
      //   Operator: 'Equals'
      // });
      // sortFilter.FilterConditions = filters;
      // this.$http
      //   .post('/api/Dashboard/GetDashboardCardList', JSON.stringify(sortFilter))
      //   .then(res => {

      //     if (res.status == 200) {
      //       let result = JSON.parse(res.data).Collection
      //       if (result.length > 0) {
      //         let obj = result[0]
      //         this.DashboardId = obj.DashboardId
      //         this.DashboardBackgroundImage = obj.BackgroundImage
      //         if (obj.DashboardName) {
      //           this.DashboardName = obj.DashboardName
      //         }
      //         let arr = []
      //         obj.DashboardCardCfg.forEach(item => {
      //           let obj0 = {
      //             CardAddress: item.CardAddress,
      //             CardImage: item.CardImage,
      //             CardName: item.CardName,
      //             CardSN: item.CardSN,
      //             DashboardCardId: item.DashboardCardId,
      //             IsVisible: true,
      //             Memo: "",
      //             minX: item.XPoint,
      //             maxX: item.XPoint + item.Width,
      //             minY: item.YPoint,
      //             maxY: item.YPoint + item.Height,
      //           }
      //           arr.push(obj0)
      //         })
      //         this.choosedCardList = arr
      //       }
      //     } else {
      //       this.$message.error(this.resMessage(res));

      //     }
      //   })
    },
    //获取所有的卡片
    getCardList() {
      let sortFilter = {
        filterConditions: [{
          fieldName: "IsVisible",
          fieldValues: [true],
          Operator: "Equals",

        }],
        sortConditions: [{
          "fieldName": "CardSN",
          "operator": "ASC"

        }]
      }
      this.$http.post("/api/Dashboard/GetDashboardCardList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.allCardList = result
        } else {
          this.type = "error";
          this.message = this.resMessage(res)
          this.$refs.popup.open()
        }
      })
    },
    //判断当前方块的颜色
    getIsChecked(item) {
      if (this.currentClickBlockObj.minX == undefined) {
        return -1
      }
      if (item.x >= this.currentClickBlockObj.minX && item.y >= this.currentClickBlockObj.minY && item.x <= this.currentClickBlockObj.maxX && item.y <= this.currentClickBlockObj.maxY) {
        return 1
      } else {
        return -1
      }
    },
    //点击方块
    clickBlock(item) {
      if (this.currentClickBlock.length > 0 && this.currentClickBlock[0].x == item.x && this.currentClickBlock[0].y == item.y) {
        this.currentClickBlock = []
      } else {
        if (this.currentClickBlock.length < 2) {
          this.currentClickBlock.push(item)
        } else {
          this.currentClickBlock[1] = item
        }
      }
      if (this.currentClickBlock.length > 0) {
        let minX = this.currentClickBlock[0].x;
        let minY = this.currentClickBlock[0].y;
        let maxX = this.currentClickBlock[0].x;
        let maxY = this.currentClickBlock[0].y;
        this.currentClickBlock.forEach(a => {
          if (a.x < minX) {
            minX = a.x
          }
          if (a.x > maxX) {
            maxX = a.x
          }
          if (a.y < minY) {
            minY = a.y
          }
          if (a.y > maxY) {
            maxY = a.y
          }
        })
        this.currentClickBlockObj.minX = minX
        this.currentClickBlockObj.minY = minY
        this.currentClickBlockObj.maxX = maxX
        this.currentClickBlockObj.maxY = maxY
      } else {
        this.currentClickBlockObj = {}
      }
    },
    //重置
    doReset() {
      this.currentClickBlock = []
      this.currentClickBlockObj = {}
      this.choosedCardList = []
    },
    //选择卡片，弹出框
    chooseCard() {
      this.showCardPop = true
    },
    //卡片点击返回
    backCardPop() {
      this.showCardPop = false
      this.currentClickBlock = []
      this.currentClickBlockObj = {}
    },
    //选择卡片
    selectCard(item) {
      let hasObj = this.choosedCardList.find(a => {
        return a.CardAddress == item.CardAddress
      })
      if (hasObj) {
        this.$message.warning(this.$t('UI.不可以选择重复的卡片'))
        return
      }
      if (this.currentClickBlockObj.minX == undefined) {
        //
      } else {
        let obj = {
          minX: this.currentClickBlockObj.minX,
          minY: this.currentClickBlockObj.minY,
          maxX: this.currentClickBlockObj.maxX,
          maxY: this.currentClickBlockObj.maxY,
        }
        Object.assign(obj, item)
        this.choosedCardList.push(obj)
      }
      this.showCardPop = false
      this.currentClickBlock = []
      this.currentClickBlockObj = {}
    },
    //保存卡片
    saveCard() {
      // if (this.choosedCardList.length == 0) {
      //   this.$message.warning(this.$t('UI.还未选择卡片'));
      //   return
      // }
      let arr = []
      this.choosedCardList.forEach(item => {
        let obj = {
          dashboardCardId: item.DashboardCardId,
          cardName: item.CardName,
          XPoint: item.minX,
          Width: (item.maxX - item.minX),
          YPoint: item.minY,
          Height: (item.maxY - item.minY),
          cardAddress: item.CardAddress,
          cardSN: item.CardSN,
          cardImage: item.CardImage,
          isVisible: item.IsVisible,
          Memo: ""
        }
        arr.push(obj)
      })
      let data = {
        DashboardId: this.DashboardId,
        Memo: "",
        dashboardType: this.DashboardType,
        dashboardName: this.DashboardName,
        backgroundImage: this.DashboardBackgroundImage,
        DashboardCardCfg: arr
      }
      let url = this.DashboardId ? "/api/Dashboard/UpdateDashboard" : "/api/Dashboard/CreateDashboard"
      this.$http.post(url, JSON.stringify(data)).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.保存成功'));
          this.getCurrentDashboard()
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    //卡片位置
    getChoosedCardPosition(item) {
      let minX = item.minX
      let minY = item.minY
      let maxX = item.maxX
      let maxY = item.maxY
      let left = item.minX * this.blockWidth + this.spacing * item.minX + 'px'
      let top = item.minY * this.blockHeight + this.spacing * item.minY + 'px'
      let width = (maxX - minX) * this.spacing + (maxX - minX + 1) * this.blockWidth + 'px'
      let height = (maxY - minY) * this.spacing + (maxY - minY + 1) * this.blockHeight + 'px'
      return {
        left: left,
        top: top,
        width: width,
        height: height
      }
    },
    //格子是否显示。被选中卡片覆盖的格子不显示
    showBlock(item) {
      let bool = true
      this.choosedCardList.forEach(a => {
        if (item.x >= a.minX && item.y >= a.minY && item.x <= a.maxX && item.y <= a.maxY) {
          bool = false
        }
      })
      return bool
    },
    //点击已配置的卡片图片
    actionCard(item, index) {
      this.choosedCardList.splice(index, 1)
    }
  }
};
</script>
<style lang="less" scoped>
@spacing: var(--spacing); // 看板的每一块的间隔
@marginWidth: 36px;
@XNum: var(--XNum);
@YNum: var(--YNum);

.board-out-config {
  position: absolute;
  // background-color: #26293e;
  background-color: #f3f4f7;
  border: 1px solid #dcdfe6;
  padding: 200px 120px 218px 120px;
  box-sizing: border-box;
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
}

.main-config {
  position: relative;
  width: 100%;
  height: 100%;
}

.main-head {
  position: absolute;
  left: 0;
  right: 500px;
  // right: 320px;
  top: 0;
  height: 109.4px;
  background-color: #43475d;
}
.upload-demo {
  position: absolute;
  right: 320px;
  top: 0;
  height: 109.4px;
  width: 150px;
  background-color: #ebbb8d;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  align-items: center;
}
.upload-demo /deep/.el-upload {
  width: 100%;
  height: 100%;
}
.set-backImg {
}

.dashboard-name {
  height: 100%;
  width: 100%;
  margin: auto;
  font-size: 40px;
  color: #fff;
  text-align: center;
}
.dashboard-name /deep/.el-input__wrapper,
.dashboard-name /deep/.el-input__inner {
  height: 100% !important;
  text-align: center;
}
.dashboard-name /deep/.el-input__inner::placeholder {
  font-size: 40px;
}
.main-right {
  position: absolute;
  right: 0;
  width: 272px;
  top: 0;
  bottom: 0;
}

.main-center {
  position: absolute;
  left: 0;
  right: 320px;
  top: 145.4px;
  bottom: 0;
}

.main-block {
  position: absolute;
  background-color: #43475d;
}

.main-block[checked="1"] {
  background-color: #9cd552;
}

.choosed-block {
  position: absolute;
}

.card-pop-container {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: rgba(33, 34, 36, 0.7);
}

.card-pop-head {
  position: absolute;
  padding-right: 120px;
  box-sizing: border-box;
  height: 180px;
  left: 0;
  right: 0;
  top: 800px;
  display: flex;
  align-items: center;
  background-color: #22232a;
}

.back-card-pop {
  position: absolute;
  right: 120px;
  width: 272px;
  height: 80px;
  line-height: 80px;
  background-color: #ebbb8d;
  font-size: 40px;
  color: #26293e;
  font-weight: bold;
  text-align: center;
}

.card-container {
  position: absolute;
  width: 100%;
  left: 0;
  bottom: 0;
  top: 980px;
  overflow: auto;
  padding: 0 86px 0 86px;
  box-sizing: border-box;
  background-color: #22232a;
}

.card-container::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 0px;
  /*高宽分别对应横竖滚动条的尺寸*/
  height: 0px;
}

.card-item {
  position: relative;
  width: calc((100% - 64px * 4) / 4);
  margin: 0 32px 60px 32px;
  height: 556px;
  float: left;
}

.card-item-img {
  position: relative;
  width: 100%;
  height: 480px;
  background-color: #4d505e;
  margin-bottom: 16px;
}

.icon-img {
  width: 100%;
  height: 100%;
}

.card-item-name {
  position: relative;
  width: 100%;
  height: 60px;
  background-color: rgba(77, 80, 94, 0.5);
  font-size: 36px;
  line-height: 60px;
  text-align: center;
  color: #fff;
}

.card-item:hover .card-item-name {
  color: #22232a;
  background-color: #9cd552;
}

.card-item:active .card-item-name {
  color: #22232a;
  background-color: #9cd552;
}
.active-btn {
  cursor: pointer;
}
</style>
