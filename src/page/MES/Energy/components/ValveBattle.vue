<template>
  <div :style="`--DefaultEdgeLineColor: ${DefaultEdgeLineColor}`">
    <canvas :ref="'valveTable-'" :width="canvasWidth" :height="canvasHeight"></canvas>
  </div>
</template>

<script>
import 'element-plus/dist/index.css'
import bus from '../../../../assets/js/bus'
// import { ElButton } from 'element-plus'
// import { ElInput } from 'element-plus'
import store from '@/store'
export default {
  name: "",
  inject: ["getGraph", "getNode"],
  data() {
    return {
      canvas: "",
      ctx: "",
      showBattle: true,
      timer0: "",
      defaultColors: ["#3C3C3C", '#e1e1e1'],//#3C3C3C 对应浅色背景。#1e1e1e对应深色背景
      currentColorIndex: 0,
      first: true,
      canvasWidth: 0,
      canvasHeight: 0,
      randomTime: "",
      circleR: 5,//入口和出口的圆点半径
      itemWidth: 40,//表格一格的宽度
      itemHeight: 40,//表格一格的高度
      offsetFlow: 0,//流动的蚂蚁线-向上流,向右流
      DefaultEdgeLineColor: store.state.DefaultEdgeLineColor,
      trNum: 2,
      tdNum: 2,
      trNumAll: 4,
      tdNumAll: 4,
      dotcircleR: 5,//交接点圆半径
      lineWidth: 2,//线宽度
      colorLine: "#3C3C3C",//内部管线的颜色
      colorFlowLine: "#3C3C3C",//内部流水颜色
      colorValve: "#3C3C3C",//阀门颜色
      lastX: 0,//记录上一次的行列
      lastY: 0,//记录上一次的行列
      routeList: [
        // {
        //   inDot: [1, 0],
        //   outDot: [1, 5],
        //   centerDot: [],
        //   isZanting: true,
        // },

        // {
        //   inDot: [3, 0],
        //   outDot: [3, 5],
        //   // centerDot: [[4, 2], [3, 2], [3, 3]]
        //   centerDot: [[3, 2]]
        // },
      ]
    };
  },
  beforeUnmount() {
    if (this.timer0) {
      clearTimeout(this.timer0)
    }
  },
  components: {},
  mounted() {
    // this.randomTime = Date.now()
    const self = this;
    const node = this.getNode();
    this.trNum = node.data.trNum
    this.tdNum = node.data.tdNum
    this.itemWidth = node.data.itemWidth
    this.itemHeight = node.data.itemHeight
    this.dotcircleR = node.data.dotcircleR
    this.lineWidth = node.data.lineWidth
    this.colorLine = node.data.colorLine
    this.colorFlowLine = node.data.colorFlowLine
    this.colorValve = node.data.colorValve
    this.currentColorIndex = node.data.currentColorIndex ? node.data.currentColorIndex : 0
    if (node.data.routeList == 'none') {
      node.data.routeList = []
    } else {
      node.data.routeList = node.data.routeList && !(node.data.routeList instanceof Array) ? JSON.parse(node.data.routeList) : []
    }

    this.routeList = node.data.routeList.filter(a => {
      return a != null
    })
    this.routeList.forEach((a) => {
      a.centerDot = a.centerDot ? a.centerDot : []
      a.centerDot = a.centerDot.filter(b => {
        return b != null
      })
    })
    node.data.routeList = this.routeList
    this.trNumAll = this.trNum + 2//加上进出口
    this.tdNumAll = this.tdNum + 2//加上进出口
    this.canvasWidth = (this.tdNumAll - 1) * this.itemWidth + this.circleR * 2 + this.lineWidth * 2
    this.canvasHeight = (this.trNumAll - 1) * this.itemHeight + this.circleR * 2 + this.lineWidth * 2
    this.$nextTick(function () {
      let canvas = this.$refs['valveTable-']
      if (canvas) {
        this.canvas = canvas
        this.ctx = canvas.getContext("2d");
      }
      this.calculateFlow()
    })
    // 监听数据改变事件
    node.on("change:data", ({ current }) => {
      // self.randomTime = Date.now()
      if (current.routeList == 'none') {
        current.routeList = []
      } else {
        current.routeList = current.routeList && !(current.routeList instanceof Array) ? JSON.parse(current.routeList) : []

      }

      self.currentColorIndex = current.currentColorIndex ? current.currentColorIndex : 0
      self.trNum = current.trNum
      self.tdNum = current.tdNum
      self.lastX = 0
      self.lastY = 0
      self.trNumAll = self.trNum + 2//加上进出口
      self.tdNumAll = self.tdNum + 2//加上进出口
      self.itemWidth = current.itemWidth
      self.itemHeight = current.itemHeight
      self.dotcircleR = current.dotcircleR
      self.lineWidth = current.lineWidth
      self.colorLine = current.colorLine
      self.colorFlowLine = current.colorFlowLine
      self.colorValve = current.colorValve
      self.routeList = current.routeList.filter(a => {
        return a != null
      })
      self.routeList.forEach((a) => {
        a.centerDot = a.centerDot ? a.centerDot : []
        a.centerDot = a.centerDot.filter(b => {
          return b != null
        })
      })
      current.routeList = self.routeList
      self.canvasWidth = 0
      self.canvasHeight = 0
      self.$nextTick(function () {
        self.canvasWidth = (self.tdNumAll - 1) * self.itemWidth + self.circleR * 2 + self.lineWidth * 2
        self.canvasHeight = (self.trNumAll - 1) * self.itemHeight + self.circleR * 2 + self.lineWidth * 2
        self.$nextTick(function () {
          // let canvas = self.$refs['valveTable-']
          // if (canvas) {
          //   self.canvas = canvas
          //   self.ctx = canvas.getContext("2d");
          // }
          self.calculateFlow()
        })

      })

    });
  },
  methods: {
    setCurrentColor(index) {
      this.currentColorIndex = index
    },
    calculateFlow() {

      if (this.offsetFlow < -1000) {
        this.offsetFlow = 0;
      }
      this.offsetFlow = this.offsetFlow - 2 //top,right
      // this.drawLine(ctx, 20, 30, 100, 30)
      // this.drawDashLine(ctx, 20, 20, 100, 20, this.offset)
      // this.drawRect(ctx, 10, 40, 50, 60)
      // this.drawArc(ctx, 50, 50, 10)
      this.drawTable()
      let allZanTing = true
      this.routeList.forEach(c => {
        if (!c.isZanting) {
          allZanTing = false
        }
      })
      let doc = this
      if (this.routeList.length > 0 && !allZanTing) {
        if (this.timer0) {
          clearTimeout(this.timer0)
        }
        this.timer0 = setTimeout(function () {
          doc.calculateFlow()
        }, 120)
      }
    },
    drawTable() {
      if (!this.ctx) {
        return
      }
      let tableHeight = this.canvas.height
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      // if (this.first) {
      //   ctx.translate(this.circleR + this.lineWidth, -this.circleR - this.lineWidth);
      //   this.first = false
      // }
      if ((this.lastX != this.tdNum || this.lastY != this.trNum)) {
        this.ctx.translate(this.circleR + this.lineWidth, -this.circleR - this.lineWidth);
      }
      this.lastX = this.tdNum
      this.lastY = this.trNum
      //1、先画直线
      for (let x = 0; x < this.tdNumAll; x++) {
        for (let y = 0; y < this.trNumAll; y++) {
          //入口和出口的点
          if (x == 0 || x == this.tdNumAll - 1 || y == 0 || y == this.trNumAll - 1) {
            //
          } else {
            //绘制阀点水平线
            if (x != this.tdNumAll - 2) {//最右边的不要画
              this.drawLine(this.ctx,
                x * this.itemWidth + (this.dotcircleR),
                tableHeight - (y * this.itemHeight),
                (x + 1) * this.itemWidth - (this.dotcircleR),
                tableHeight - (y * this.itemHeight)  ,
              )
            }
            ////绘制阀点垂直线
            if (y != this.trNumAll - 2) {//最上边的不要画
              this.drawLine(this.ctx,
                x * this.itemWidth,
                tableHeight - (y * this.itemHeight + this.dotcircleR),
                x * this.itemWidth,
                tableHeight - ((y + 1) * this.itemHeight - this.dotcircleR) ,
              )
            }

          }
        }
      }
      //2、再画虚线路线
      this.routeList.forEach((item0, index0) => {
        let routDots = []
        let inDot = item0.inDot
        let outDot = item0.outDot
        if (inDot[0] != 0 && inDot[0] != this.tdNumAll - 1 && inDot[1] != 0 && inDot[1] != this.trNumAll - 1) {//入口的横坐标不在最左边或者最右边,纵坐标不在最下面或者最上面
          return
        }
        if (outDot[0] != 0 && outDot[0] != this.tdNumAll - 1 && outDot[1] != 0 && outDot[1] != this.trNumAll - 1) {//出口的横坐标不在最左边或者最右边,纵坐标不在最下面或者最上面
          return
        }
        if (inDot[0] == null || inDot[1] == null || outDot[0] == null || outDot[1] == null || inDot[0] == undefined || inDot[1] == undefined || outDot[0] == undefined || outDot[1] == undefined) {
          return
        }
        routDots.push(inDot)
        let centerDot = item0.centerDot
        centerDot.forEach((item2, index2) => {
          routDots.push(item2)
        })
        routDots.push(outDot)
        //画路线
        // let xAll = []
        // let yAll = []
        let bool = true
        //判断两个点必须在一条直线上
        for (let i = 0; i < routDots.length; i++) {
          if (i != routDots.length - 1) {
            //判断两个点必须在一条直线上
            if (routDots[i][0] != routDots[i + 1][0] && routDots[i][1] != routDots[i + 1][1] && (routDots[i][0] == null || routDots[i][1] == null || routDots[i + 1][0] == null || routDots[i + 1][1] == null) && (routDots[i][0] == undefined || routDots[i][1] == undefined || routDots[i + 1][0] == undefined || routDots[i + 1][1] == undefined)) {
              bool = false
            }
            //判断入口和出口在一条线上，且没有中间阀门点的时候，不画
            // if (centerDot.length == 0 && ((routDots[i][0] == 0 && routDots[i + 1][0] == 0) || (routDots[i][0] == this.tdNumAll - 1 && routDots[i + 1][0] == this.tdNumAll - 1)) || (routDots[i][1] == 0 && routDots[i + 1][1] == 0 || (routDots[i][1] == this.trNumAll - 1 && routDots[i + 1][1] == this.trNumAll - 1))) {
            //   bool = false
            // }
          }
        }
        if (bool) {
          for (let i = 0; i < routDots.length; i++) {
            if (i != routDots.length - 1) {
              this.drawDashLine(this.ctx,
                routDots[i][0] * this.itemWidth,
                tableHeight - (routDots[i][1] * this.itemHeight),
                routDots[i + 1][0] * this.itemWidth,
                tableHeight - (routDots[i + 1][1] * this.itemHeight),
                item0.isZanting
              )
            }
          }
        }
      })
      //3、再画点
      for (let x = 0; x < this.tdNumAll; x++) {
        for (let y = 0; y < this.trNumAll; y++) {
          //入口和出口的点
          if (x == 0 || x == this.tdNumAll - 1 || y == 0 || y == this.trNumAll - 1) {
            //边缘阀不绘制
            // if ((x == 0 && y == 0) || (x == 0 && y == this.trNumAll - 1) || (x == this.tdNumAll - 1 && y == 0) || (x == this.tdNumAll - 1 && y == this.trNumAll - 1)) {//除去4个角
            // } else {
            //   this.drawArc(ctx, this.itemWidth * x, tableHeight - (this.itemHeight * y), this.circleR, '', this.defaultColors[this.currentColorIndex], this.defaultColors[this.currentColorIndex])
            // }
          } else {
            //画中间连接的阀阵点
            this.drawArc(this.ctx, this.itemWidth * x, tableHeight - (this.itemHeight * y), this.dotcircleR, '', this.colorValve, this.colorValve)
          }
        }
      }
      //4、再把打开的阀门标颜色
      this.routeList.forEach((item0, index0) => {
        let inDot = item0.inDot
        let outDot = item0.outDot
        if (inDot[0] != 0 && inDot[0] != this.tdNumAll - 1 && inDot[1] != 0 && inDot[1] != this.trNumAll - 1) {//入口的横坐标不在最左边或者最右边,纵坐标不在最下面或者最上面
          return
        }
        if (outDot[0] != 0 && outDot[0] != this.tdNumAll - 1 && outDot[1] != 0 && outDot[1] != this.trNumAll - 1) {//出口的横坐标不在最左边或者最右边,纵坐标不在最下面或者最上面
          return
        }
        if (inDot[0] == null || inDot[1] == null || outDot[0] == null || outDot[1] == null || inDot[0] == undefined || inDot[1] == undefined || outDot[0] == undefined || outDot[1] == undefined) {
          return
        }

        //把打开的出入口标颜色
        //把打开的阀阵点标颜色
        if ((inDot[0] == 0 && inDot[1] == 0) || (inDot[0] == 0 && inDot[1] == this.trNumAll - 1) || (inDot[0] == this.tdNumAll - 1 && inDot[1] == 0) || (inDot[0] == this.tdNumAll - 1 && inDot[1] == this.trNumAll - 1)) {//除去4个角
        } else {
          //边缘阀不画
          // this.drawArc(ctx, this.itemWidth * inDot[0], tableHeight - (this.itemHeight * inDot[1]), this.circleR, '', '#DC3040', "#DC3040")
        }
        if ((outDot[0] == 0 && outDot[1] == 0) || (outDot[0] == 0 && outDot[1] == this.trNumAll - 1) || (outDot[0] == this.tdNumAll - 1 && outDot[1] == 0) || (outDot[0] == this.tdNumAll - 1 && outDot[1] == this.trNumAll - 1)) {//除去4个角
        } else {
          //边缘阀不画
          // this.drawArc(ctx, this.itemWidth * outDot[0], tableHeight - (this.itemHeight * outDot[1]), this.circleR, '', '#DC3040', "#DC3040")
        }
        let centerDot = item0.centerDot
        centerDot.forEach((item2, index2) => {
          if (item2[0] == null || item2[1] == null || item2[0] == undefined || item2[1] == undefined) {
            return
          }
          if (item2[0] == 0 || item2[0] == this.tdNumAll - 1 || item2[1] == 0 || item2[1] == this.trNumAll - 1) {//不能画在边缘上面
            return
          }
          this.drawArc(this.ctx, this.itemWidth * item2[0], tableHeight - (this.itemHeight * item2[1]), this.dotcircleR, '', '#DC3040', "#DC3040")
        })

      })
    },
    //绘制流动的虚线
    drawDashLine(ctx, sx, sy, ex, ey, isZanting) {
      if (sx == ex) {//竖直线
        ctx.clearRect(sx - 2 * this.lineWidth, sy, ex - sx + 3 * this.lineWidth, ey - sy);
      }
      if (sy == ey) {//水平线
        ctx.clearRect(sx, sy - 2 * this.lineWidth, ex - sx, ey - sy + 3 * this.lineWidth);
      }
      if (sx != ex && sy != ey) {//如果两个点不在一条直线上，则不画线
        return///////////////////////////////////////////////
      }
      ctx.beginPath()
      ctx.setLineDash([5, 5]);
      if (isZanting) {
        ctx.lineDashOffset = -5;
      } else {
        ctx.lineDashOffset = this.offsetFlow;
      }
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineWidth = this.lineWidth;
      // ctx.strokeStyle = this.defaultColors[this.currentColorIndex];
      ctx.strokeStyle = this.colorFlowLine;
      ctx.stroke();
      ctx.closePath()
    },
    //绘制直线
    drawLine(ctx, sx, sy, ex, ey, borderColor) {
      if (sx == ex) {//竖直线
        ctx.clearRect(sx - this.lineWidth, sy, ex - sx + this.lineWidth, ey - sy);
      }
      if (sy == ey) {//水平线
        ctx.clearRect(sx, sy - this.lineWidth, ex - sx, ey - sy + this.lineWidth);
      }
      ctx.beginPath()
      ctx.setLineDash([]);
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineWidth = this.lineWidth;
      // ctx.strokeStyle = this.defaultColors[this.currentColorIndex];
      ctx.strokeStyle = this.colorLine;
      ctx.stroke();
      ctx.closePath()
    },
    //绘制矩形
    drawRect(ctx, sx, sy, width, height, borderWidth, borderColor, fillColor) {//width 矩形的宽度
      ctx.clearRect(sx - this.lineWidth, sy - this.lineWidth, width + this.lineWidth, height + this.lineWidth);
      ctx.beginPath();
      ctx.setLineDash([]);
      borderWidth = borderWidth ? borderWidth : this.lineWidth
      borderColor = borderColor ? borderColor : this.defaultColors[this.currentColorIndex];
      ctx.lineWidth = borderWidth;
      ctx.strokeStyle = borderColor;
      ctx.rect(sx, sy, width, height);
      if (fillColor) {
        ctx.fillStyle = fillColor;
        ctx.fill();
      }
      ctx.stroke();
      ctx.closePath();
    },
    //绘制圆形
    drawArc(ctx, x, y, r, borderWidth, borderColor, fillColor) {//x  圆心位置的X坐标；y  圆心位置的Y坐标；r 半径
      ctx.beginPath();
      ctx.setLineDash([]);
      borderWidth = borderWidth ? borderWidth : this.lineWidth
      borderColor = borderColor ? borderColor : this.colorValve;
      ctx.lineWidth = borderWidth;
      ctx.strokeStyle = borderColor;
      ctx.clearRect(x - r - borderWidth, y - r - borderWidth, r * 2 + 2 * borderWidth, r * 2 + 2 * borderWidth);
      ctx.arc(x, y, r, 0, 2 * Math.PI)//0 起始角，以弧度计，（弧的圆形的三点钟位置是 0 度）； 1 * Math.PI 结束角，以弧度计；true规定应该逆时针还是顺时针绘图，false = 顺时针，true = 逆时针
      if (fillColor) {
        ctx.fillStyle = fillColor;
        ctx.fill();
      }
      ctx.stroke()
      ctx.closePath()
    },
    add() {
      const node = this.getNode();
      const { num } = node.getData();
      node.setData({
        num: num + 1,
      });
    },
  },
};
</script>
<style scoped lang="less">
</style>