<template>
  <div :style="`--DefaultEdgeLineColor: ${DefaultEdgeLineColor}`">
    <canvas :ref="'valveTable-'+randomTime" :width="canvasWidth" :height="canvasHeight"></canvas>
  </div>
</template>

<script>
import 'element-plus/dist/index.css'
// import { ElButton } from 'element-plus'
// import { ElInput } from 'element-plus'
import store from '@/store'
let timer0;
export default {
  name: "",
  inject: ["getGraph", "getNode"],
  data() {
    return {
      first: true,
      canvasWidth: 0,
      canvasHeight: 0,
      randomTime: "",
      dotcircleR: 6,//入口和出口的圆点半径
      dotRecW: 12,//交接点矩形宽度
      dotRecH: 12,//交接点矩形高度
      circleR: 6,//入口和出口的圆点半径
      itemWidth: 40,//表格一格的宽度
      itemHeight: 40,//表格一格的高度
      offsetFlow: 0,//流动的蚂蚁线-向上流,向右流
      DefaultEdgeLineColor: store.state.DefaultEdgeLineColor,
      lineWidth: 2,//线宽度
      trNum: 2,
      tdNum: 2,
      trNumAll: 4,
      tdNumAll: 4,
      routeList: [
        // {
        //   inDot: [1, 0],
        //   outDot: [6, 1],
        //   centerDot: [[1, 2], [2, 2], [2, 1],]
        // },

        // {
        //   inDot: [4, 4],
        //   outDot: [6, 3],
        //   centerDot: [[4, 2], [3, 2], [3, 3]]
        // },
      ]
    };
  },
  components: {},
  mounted() {
    this.randomTime = Date.now()
    const self = this;
    const node = this.getNode();
    this.trNum = node.data.trNum
    this.tdNum = node.data.tdNum
    this.itemWidth = node.data.itemWidth
    this.itemHeight = node.data.itemHeight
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
    self.$nextTick(function () {
      if (timer0) {
        clearTimeout(timer0)
      }
      self.calculateFlow()
    })
    // 监听数据改变事件
    node.on("change:data", ({ current }) => {
      self.trNum = current.trNum
      self.tdNum = current.tdNum
      self.trNumAll = self.trNum + 2//加上进出口
      self.tdNumAll = self.tdNum + 2//加上进出口
      self.itemWidth = current.itemWidth
      self.itemHeight = current.itemHeight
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
      this.canvasWidth = 0
      this.canvasHeight = 0
      this.$nextTick(function () {
        this.canvasWidth = (this.tdNumAll - 1) * this.itemWidth + this.circleR * 2 + this.lineWidth * 2
        this.canvasHeight = (this.trNumAll - 1) * this.itemHeight + this.circleR * 2 + this.lineWidth * 2
        self.$nextTick(function () {
          if (timer0) {
            clearTimeout(timer0)
          }
          self.first = true
          self.calculateFlow()
        })
      })

    });
  },
  methods: {
    calculateFlow() {
      if (this.offsetFlow < -10) {
        this.offsetFlow = 0;
      }
      this.offsetFlow-- //top,right
      // this.drawLine(ctx, 20, 30, 100, 30)
      // this.drawDashLine(ctx, 20, 20, 100, 20, this.offset)
      // this.drawRect(ctx, 10, 40, 50, 60)
      // this.drawArc(ctx, 50, 50, 10)
      this.drawTable()
      if (timer0) {
        clearTimeout(timer0)
      }
      timer0 = setTimeout(() => {//定时器是为了绘制流动的蚂蚁线
        this.calculateFlow()
      }, 30)

    },
    drawTable() {
      let canvas = this.$refs['valveTable-' + this.randomTime]
      let ctx = canvas.getContext("2d");
      let tableHeight = canvas.height
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (this.first) {
        ctx.translate(this.circleR + this.lineWidth, -this.circleR - this.lineWidth);
        this.first = false
      }
      //1、先画直线
      for (let x = 0; x < this.tdNumAll; x++) {
        for (let y = 0; y < this.trNumAll; y++) {
          //入口和出口的点
          if (x == 0 || x == this.tdNumAll - 1 || y == 0 || y == this.trNumAll - 1) {
            // if ((x == 0 && y == 0) || (x == 0 && y == this.trNumAll - 1) || (x == this.tdNumAll - 1 && y == 0) || (x == this.tdNumAll - 1 && y == this.trNumAll - 1)) {//除去4个角
            // } else {
            //   this.drawArc(ctx, this.itemWidth * x, tableHeight - (this.itemHeight * y), this.circleR)
            // }
          } else {
            //画中间连接的阀阵点
            // this.drawRect(ctx, this.itemWidth * x - this.dotRecW / 2, tableHeight - (this.itemHeight * y + this.dotRecH / 2), this.dotRecW, this.dotRecH, "", "", "")
            //绘制阀点水平线
            if (x != this.tdNumAll - 2) {//最右边的不要画
              this.drawLine(ctx,
                x * this.itemWidth + (this.dotRecW / 2),
                tableHeight - (y * this.itemHeight),
                (x + 1) * this.itemWidth - (this.dotRecW / 2),
                tableHeight - (y * this.itemHeight)  ,
              )
            }
            ////绘制阀点垂直线
            if (y != this.trNumAll - 2) {//最上边的不要画
              this.drawLine(ctx,
                x * this.itemWidth,
                tableHeight - (y * this.itemHeight + this.dotRecH / 2),
                x * this.itemWidth,
                tableHeight - ((y + 1) * this.itemHeight - this.dotRecH / 2) ,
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
            if (centerDot.length == 0 && ((routDots[i][0] == 0 && routDots[i + 1][0] == 0) || (routDots[i][0] == this.tdNumAll - 1 && routDots[i + 1][0] == this.tdNumAll - 1)) || (routDots[i][1] == 0 && routDots[i + 1][1] == 0 || (routDots[i][1] == this.trNumAll - 1 && routDots[i + 1][1] == this.trNumAll - 1))) {
              bool = false
            }
          }
        }
        if (bool) {
          for (let i = 0; i < routDots.length; i++) {
            if (i != routDots.length - 1) {
              // routDots.forEach(a => {
              //   if (xAll.indexOf(a[0]) < 0) {
              //     xAll.push(a[0])
              //   }
              //   if (yAll.indexOf(a[1]) < 0) {
              //     yAll.push(a[1])
              //   }
              // })
              this.drawDashLine(ctx,
                routDots[i][0] * this.itemWidth,
                tableHeight - (routDots[i][1] * this.itemHeight),
                routDots[i + 1][0] * this.itemWidth,
                tableHeight - (routDots[i + 1][1] * this.itemHeight)
              )
            }
          }
        }
        // //找出x坐标一样的
        // for (let i = 0; i < xAll.length; i++) {
        //   let arrx = []
        //   for (let j = 0; j < routDots.length; j++) {
        //     if (routDots[j][0] == xAll[i]) {
        //       arrx.push(routDots[j])
        //     }
        //   }
        //   this.drawDLine(arrx, ctx, tableHeight)
        // }
        // //找出y坐标一样的
        // for (let i = 0; i < yAll.length; i++) {
        //   let arry = []
        //   for (let j = 0; j < routDots.length; j++) {
        //     if (routDots[j][1] == yAll[i]) {
        //       arry.push(routDots[j])
        //     }
        //   }
        //   this.drawDLine(arry, ctx, tableHeight)
        // }

      })
      //3、再画点
      for (let x = 0; x < this.tdNumAll; x++) {
        for (let y = 0; y < this.trNumAll; y++) {
          //入口和出口的点
          if (x == 0 || x == this.tdNumAll - 1 || y == 0 || y == this.trNumAll - 1) {
            if ((x == 0 && y == 0) || (x == 0 && y == this.trNumAll - 1) || (x == this.tdNumAll - 1 && y == 0) || (x == this.tdNumAll - 1 && y == this.trNumAll - 1)) {//除去4个角
            } else {
              this.drawArc(ctx, this.itemWidth * x, tableHeight - (this.itemHeight * y), this.circleR)
            }
          } else {
            //画中间连接的阀阵点
            this.drawRect(ctx, this.itemWidth * x - this.dotRecW / 2, tableHeight - (this.itemHeight * y + this.dotRecH / 2), this.dotRecW, this.dotRecH, "", "", "")
            //绘制阀点水平线
            // if (x != this.tdNumAll - 2) {//最右边的不要画
            //   this.drawLine(ctx,
            //     x * this.itemWidth + (this.dotRecW / 2),
            //     tableHeight - (y * this.itemHeight),
            //     (x + 1) * this.itemWidth - (this.dotRecW / 2),
            //     tableHeight - (y * this.itemHeight)  ,
            //   )
            // }
            // ////绘制阀点垂直线
            // if (y != this.trNumAll - 2) {//最上边的不要画
            //   this.drawLine(ctx,
            //     x * this.itemWidth,
            //     tableHeight - (y * this.itemHeight + this.dotRecH / 2),
            //     x * this.itemWidth,
            //     tableHeight - ((y + 1) * this.itemHeight - this.dotRecH / 2) ,
            //   )
            // }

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
          this.drawArc(ctx, this.itemWidth * inDot[0], tableHeight - (this.itemHeight * inDot[1]), this.circleR, '', "#35e24d")
        }
        if ((outDot[0] == 0 && outDot[1] == 0) || (outDot[0] == 0 && outDot[1] == this.trNumAll - 1) || (outDot[0] == this.tdNumAll - 1 && outDot[1] == 0) || (outDot[0] == this.tdNumAll - 1 && outDot[1] == this.trNumAll - 1)) {//除去4个角
        } else {
          this.drawArc(ctx, this.itemWidth * outDot[0], tableHeight - (this.itemHeight * outDot[1]), this.circleR, '', "#35e24d")
        }
        let centerDot = item0.centerDot
        centerDot.forEach((item2, index2) => {
          if (item2[0] == null || item2[1] == null || item2[0] == undefined || item2[1] == undefined) {
            return
          }
          if (item2[0] == 0 || item2[0] == this.tdNumAll - 1 || item2[1] == 0 || item2[1] == this.trNumAll - 1) {//不能画在边缘上面
            return
          }
          this.drawRect(ctx, this.itemWidth * item2[0] - this.dotRecW / 2, tableHeight - (this.itemHeight * item2[1] + this.dotRecH / 2), this.dotRecW, this.dotRecH, "", "#35e24d", "")
        })

      })
    },
    //绘制流动的虚线
    drawDashLine(ctx, sx, sy, ex, ey) {
      if (sx == ex) {//竖直线
        ctx.clearRect(sx - 2 * this.lineWidth, sy, ex - sx + 3 * this.lineWidth, ey - sy);
      }
      if (sy == ey) {//水平线
        ctx.clearRect(sx, sy - 2 * this.lineWidth, ex - sx, ey - sy + 3 * this.lineWidth);
      }
      if (sx != ex && sy != ey) {//如果两个点不在一条直线上，则不画线
        return
      }
      ctx.beginPath()
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = this.offsetFlow;
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineWidth = this.lineWidth;
      ctx.strokeStyle = this.DefaultEdgeLineColor;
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
      ctx.strokeStyle = borderColor ? borderColor : this.DefaultEdgeLineColor
      ctx.stroke();
      ctx.closePath()
    },
    //绘制矩形
    drawRect(ctx, sx, sy, width, height, borderWidth, borderColor, fillColor) {//width 矩形的宽度
      ctx.clearRect(sx - this.lineWidth, sy - this.lineWidth, width + this.lineWidth, height + this.lineWidth);
      ctx.beginPath();
      ctx.setLineDash([]);
      borderWidth = borderWidth ? borderWidth : this.lineWidth
      borderColor = borderColor ? borderColor : this.DefaultEdgeLineColor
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
      borderColor = borderColor ? borderColor : this.DefaultEdgeLineColor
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
@centerWidth: 12px;
@centerHeight: 16px;
@lineWidth: 2px;
@itemWidth: 60px;
@itemHeight: 50px;
@borderDefultColor: var(--DefaultEdgeLineColor);
</style>