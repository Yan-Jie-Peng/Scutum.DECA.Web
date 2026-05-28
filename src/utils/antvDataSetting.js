
// 节点预设类型 （0椭圆形: defaultOval, 1方形: defaultSquare, 2圆角矩形: defaultYSquare, 3菱形: defaultRhombus, 4平行四边形: defaultRhomboid, 5圆形: defaultCircle, 6图片: otherImage)
let famenWidth = 25
let famenHeight = 25

let bengWidth = 70
let bengHeight = 70
let MeterWidth = 50//仪表
let MeterHeight = 50//仪表
let circuitWidth = 50//电路图
let circuitHeight = 50
export const configNodeShape = (type) => {
  const nodeShapeList = [
    // -----------start-形状
    {
      label: "",//文字
      data: {
        attributes: {
          type: 'defaultText1',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.标准'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/Text.png"),
          name: i18n.global.t('UI.文本')
        }
      },
      shape: 'rect',
      width: 100,
      height: 20,
      attrs: {
        text: {
          text: i18n.global.t('UI.文本'),
          fontSize: 16,
          fill: '#000'
        },
        body: {
          fill: 'none',
          stroke: 'none'
        },
      },
    },
    {
      label: "",//方块
      data: {
        attributes: {
          type: 'defaultText2',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.标准'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/Block.png"),
          name: i18n.global.t('UI.方块')
        }
      },
      width: 45,
      height: 45,
      attrs: {
        text: {
          text: i18n.global.t('UI.文本'),
          fontSize: 16,
          fill: '#333'
        },
        body: {
          fill: '#fff',
          stroke: '#333'
        }
      },
    },
    {
      label: "",//便签
      data: {
        attributes: {
          type: 'defaultText3',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.标准'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/StickyNote.png"),
          name: i18n.global.t('UI.便签')
        }
      },
      width: 45,
      height: 45,
      attrs: {
        text: {
          text: i18n.global.t('UI.文本'),
          fontSize: 16,
          fill: '#333'
        },
        body: {
          fill: '#ffeca9',
          stroke: '#ffeca9'
        }
      },
    },
    {
      label: "",//热区
      data: {
        attributes: {
          type: 'defaultText4',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.标准'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/Hotspot.png"),
          name: i18n.global.t('UI.热区')
        },
        parameters: {
        }
      },
      width: 100,
      height: 100,
      attrs: {
        text: {
          text: '',
          fontSize: 16,
          fill: '#333'
        },
        body: {
          fill: 'rgba(1,146,129,0.4)',
          stroke: 'rgba(1,146,129,0.4)'
        }
      },
    }, {
      label: '',//直线
      data: {
        attributes: {
          type: 'defaultLineHorizontal',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.标准'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/Line.png"),
          name: i18n.global.t('UI.直线')
        }
      },
    },
    // 几何图形 
    {
      label: "",//矩形
      data: {
        attributes: {
          type: 'defaultSquare',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.几何图形'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/Rectangle1.png"),
          name: i18n.global.t('UI.矩形')
        }
      },
      shape: 'rect',
      width: 65,
      height: 45,
      attrs: {
        text: {
          text: '',
          fontSize: 16,
          fill: '#333'
        },
        body: {
          fill: '#fff',
          stroke: '#333'
        }
      },
    },
    {
      label: "",//矩形
      data: {
        attributes: {
          type: 'defaultYSquare',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.几何图形'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/Rectangle2.png"),
          name: i18n.global.t('UI.圆角矩形')
        }
      },
      shape: 'rect',
      width: 65,
      height: 45,
      attrs: {
        body: {
          rx: 6,
          ry: 6,
          fill: '#fff',
          stroke: '#333'
        },
        text: {
          text: '',
          fontSize: 16,
          fill: '#333'
        }
      },
    },
    {
      label: "",//圆形
      data: {
        attributes: {
          type: 'defaultCircle',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.几何图形'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/Circle.png"),
          name: i18n.global.t('UI.圆形')
        }
      },
      shape: 'circle',
      width: 45,
      height: 45,
      attrs: {
        text: {
          text: '',
          fontSize: 16,
          fill: '#333'
        },
        body: {
          fill: '#fff',
          stroke: '#333'
        }
      }
    },
    {
      label: "",//三角形
      data: {
        attributes: {
          type: 'defaultTriangle',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.几何图形'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/IsoscelesTriangle.png"),
          name: i18n.global.t('UI.三角形')
        }
      },
      shape: 'polygon',
      width: 45,
      height: 45,
      attrs: {
        body: {
          refPoints: '0,10 10,0 20,10 10,10',
          fill: '#fff',
          stroke: '#333'
        },
        text: {
          text: '',
          fontSize: 16,
          fill: '#333'
        }
      },
    },
    {
      label: "",//菱形
      data: {
        attributes: {
          type: 'defaultRhombus',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.几何图形'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/lingxing.png"),
          name: i18n.global.t('UI.菱形')
        }
      },
      shape: 'polygon',
      width: 100,
      height: 45,
      attrs: {
        body: {
          refPoints: '0,10 10,0 20,10 10,20',
          fill: '#fff',
          stroke: '#333'
        },
        text: {
          text: '',
          fontSize: 16,
          fill: '#333'
        }
      },
    },
    {
      label: "",//五角星
      data: {
        attributes: {
          type: 'defaultStar',
          categoryA: i18n.global.t('UI.形状'),
          categoryB: i18n.global.t('UI.几何图形'),
          imgIcon: require("../assets/img/Configuration/xingzhuang/xingxing.png"),
          name: i18n.global.t('UI.五角星')
        }
      },
      shape: 'polygon',
      width: 45,
      height: 45,
      points:
        '26.934,1.318 35.256,18.182 53.867,20.887 40.4,34.013 43.579,52.549 26.934,43.798 10.288,52.549 13.467,34.013 0,20.887 18.611,18.182',
      attrs: {
        body: {
          fill: '#fff',
          stroke: '#333'
        },
        text: {
          text: '',
          fontSize: 16,
          fill: '#333'
        }
      },
    },
    //------- end-形状

    //--------start-产品
    // {
    //   label: "",//不锈钢
    //   data: {
    //     attributes: {
    //     type: 'bu-xiu-gang-Image',
    //       categoryA: i18n.global.t('UI.产品'),
    //       categoryB: i18n.global.t('UI.酒罐'),
    //       imgIcon: require("../assets/img/Valve9.svg"),
    //       name:i18n.global.t('UI.不锈钢')
    //     }
    //   },
    //   shape: 'image',
    //   width: 100,
    //   height: 100,
    //   attrs: {
    //       image: {
    //         xlinkHref: require("../assets/img/Valve9.svg"),
    //     },
    //     text: {
    //       fontSize: 16,
    //       fill: '#fff',
    //       text: ''
    //     },
    //   },
    // },
    // {
    //   label: "",//陶坛
    //   data: {
    //     attributes: {
    //     type: 'bu-xiu-gang-Image',
    //       categoryA: i18n.global.t('UI.产品'),
    //       categoryB: i18n.global.t('UI.酒罐'),
    //       imgIcon: require("../assets/img/Valve9.svg"),
    //       name:i18n.global.t('UI.陶坛')
    //     }
    //   },
    //   shape: 'image',
    //   width: 100,
    //   height: 100,
    //   attrs: {
    //       image: {
    //         xlinkHref: require("../assets/img/Valve9.svg"),
    //     },
    //     text: {
    //       fontSize: 16,
    //       fill: '#fff',
    //       text: ''
    //     },
    //   },
    // },
    //---------end-产品


    //-------start-组态
    {
      label: "",//水平管线
      data: {
        attributes: {
          type: 'EdgeLineHorizontal',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.动态图形'),
          imgIcon: require("../assets/img/Configuration/zutai/shuipingguanxian.png"),
          name: i18n.global.t('UI.水平管线')
        }
      },
    },
    {
      label: "",//垂直管线
      data: {
        attributes: {
          type: 'EdgeLineVertical',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.动态图形'),
          imgIcon: require("../assets/img/Configuration/zutai/chuizhiguanxian.png"),
          name: i18n.global.t('UI.垂直管线')
        }
      },
    },
    {
      label: "",//液位
      data: {
        attributes: {
          type: 'vueComponentProgressLevel',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.动态图形'),
          imgIcon: require("../assets/img/Configuration/zutai/yeweiji.png"),
          name: i18n.global.t('UI.液位')
        },
        percentage: 50,
        strokeWidth: 7,
        lineColor: "#E0DDDD",
        inColor: "#1D6F1E",
        pointId: "",
        groupItemName: "",
        defineList: [//值定义
          // {
          //   operator: '=',
          //   value: undefined,
          //   color: "#409eff"
          // }
        ]
      },
    },
    // {
    //   label: "",//进度条
    //   data: {
    //     attributes: {
    //     type: 'vueComponentProgressBar',
    //       categoryA: i18n.global.t('UI.组态'),
    //       categoryB: i18n.global.t('UI.动态图形'),
    //       imgIcon: require("../assets/img/Configuration/zutai/jindutiao.png"),
    //       name:i18n.global.t('UI.进度条')
    //     },
    //     percentage: 50,
    //     strokeWidth: 10,
    //     lineColor: "#fff",
    //     inColor: "#409eff",
    //     showText: true,
    //     textInside:false
    //   },
    // },
    {
      label: "",//气动阀
      data: {
        attributes: {
          type: 'fa1-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.阀门'),
          imgIcon: require("../assets/img/Configuration/zutai/famen1.png"),
          name: i18n.global.t('UI.阀门1')
        },
        // parameters: {
        //   basics: {//基础
        //     // id: "",
        //     // code: "",
        //     // name:""
        //   },
        //   status: {//状态
        //     // pointId: "",
        //     // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
        //     // defaultType:[],//选中--去掉了。回显的时候用到
        //     // defineList: [
        //     //   {
        //     //     operator: "",// ==
        //     //     value: "", // 1024
        //     //     type: "",//空闲
        //     //     imgUrl:""
        //     //   }
        //     // ]
        //   },
        //   modes: {//模式
        //     // pointId: "",
        //     // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
        //     // defaultType:[].//回显的时候用到
        //   },
        //   controls: {//运行控制
        //     // openPointId: "",//开
        //     // openGroupItemName:'',//开点位的GroupName+'.'+点位的ItemName
        //     // openInPlacePointId: "",//开到位
        //     // openInPlaceGroupItemName:'',//开到位点位的GroupName+'.'+点位的ItemName
        //     // closePointId: "",//关
        //     // closeGroupItemName:'',//关点位的GroupName+'.'+点位的ItemName
        //     // closeInPlacePointId: "",//关到位
        //     // closeInPlaceGroupItemName:'',//关到位点位的GroupName+'.'+点位的ItemName

        //   },
        //   controlsFeedback: {//控制反馈
        //     // openPointId: "",//开
        //     // openGroupItemName:'',//开点位的GroupName+'.'+点位的ItemName
        //     // openInPlacePointId: "",//开到位
        //     // openInPlaceGroupItemName:'',//开到位点位的GroupName+'.'+点位的ItemName
        //     // closePointId: "",//关
        //     // closeGroupItemName:'',//关点位的GroupName+'.'+点位的ItemName
        //     // closeInPlacePointId: "",//关到位
        //     // closeInPlaceGroupItemName:'',//关到位点位的GroupName+'.'+点位的ItemName
        //   },
        //   delays: {//控制延迟
        //     // openPointId: "",
        //     // openGroupItemName:'',//开点位的GroupName+'.'+点位的ItemName
        //     // openTime:"",
        //     // closePointId: "",
        //     // closeGroupItemName:'',//关点位的GroupName+'.'+点位的ItemName
        //     // closeTime:"",
        //   },
        //   machineRate: {//电机频率
        //     // settingPointId: "",//设定点位
        //     // settingGroupItemName:'',//点位的GroupName+'.'+点位的ItemName
        //     // settingPointData:"",//频率设定-回显用到
        //     // feedbackPointId:"",//反馈点位
        //     // feedbackGroupItemName:'',//点位的GroupName+'.'+点位的ItemName
        //     // feedbackPointData:"",//实际频率-回显用到
        //   },
        //   faultShield: {//故障屏蔽
        //     // pointId:"",
        //     // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
        //     // defaultType:[],//回显用
        //   },
        //   faultFeedback: {//故障反馈
        //     // pointId:"",
        //     // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
        //     // defaultType:[],//回显用
        //   },
        //   alarms: [//报警
        //     // {
        //     //   pointId: "",
        //     // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
        //     //   name: "",
        //     //   operator: "",// ==
        //     //   value: "", // true
        //     //   checked:false,//选中
        //     // }
        //   ],
        //   analogSimulation: {//模拟仿真
        //       // pointId:""
        //     // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
        //   },
        //   infoStatistics: [//信息统计
        //   // {
        //   //   pointId: "",
        //     // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
        //   //   name: "",//信息名称
        //   //   unit:"",//单位
        //   // }
        //   ],
        //   // routes: [//只有路线才有。这里写做示例
        //   //   {
        //   //     RouteId: 1,
        //   //     RouteCode:123,
        //   //     RouteName: i18n.global.t('UI.路线1'),
        //   // outcolor: "",//管线颜色-默认是原来线条的颜色，可以给不同的路线配置不同的颜色,
        //   // color: "",//流水颜色-默认是原来线条的颜色，可以给不同的路线配置不同的颜色,
        //   // reverseDirection:false,//是否反向，默认是false
        //   //   }
        //   // ],
        // },
        // actions:[],//动作
      },
      shape: 'image',
      zIndex: 3,
      width: famenWidth,
      height: famenHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/famen1.png"),
          // refX: 30, //图片偏移
          // refY: 30,
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//电动阀
      data: {
        attributes: {
          type: 'fa2-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.阀门'),
          imgIcon: require("../assets/img/Configuration/zutai/famen2.png"),
          name: i18n.global.t('UI.阀门2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: famenWidth,
      height: famenHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/famen2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//电磁阀
      data: {
        attributes: {
          type: 'fa3-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.阀门'),
          imgIcon: require("../assets/img/Configuration/zutai/famen3.png"),
          name: i18n.global.t('UI.阀门3')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: famenWidth,
      height: famenHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/famen3.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//调节阀
      data: {
        attributes: {
          type: 'fa4-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.阀门'),
          imgIcon: require("../assets/img/Configuration/zutai/famen4.png"),
          name: i18n.global.t('UI.阀门4')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: famenWidth,
      height: famenHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/famen4.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      },
    },
    {
      label: "",//调节阀
      data: {
        attributes: {
          type: 'fa5-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.阀门'),
          imgIcon: require("../assets/img/Configuration/zutai/famen5.png"),
          name: i18n.global.t('UI.阀门5')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: famenWidth,
      height: famenHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/famen5.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      },
    },
    //泵
    {
      label: "",//变频
      data: {
        attributes: {
          type: 'beng1-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng1.png"),
          name: i18n.global.t('UI.泵1')
        },
      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng1.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//伺服
      data: {
        attributes: {
          type: 'beng2-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng2.png"),
          name: i18n.global.t('UI.泵2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//正反转
      data: {
        attributes: {
          type: 'beng3-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng3.png"),
          name: i18n.global.t('UI.泵3')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng3.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//工频
      data: {
        attributes: {
          type: 'beng4-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng4.png"),
          name: i18n.global.t('UI.泵4')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng4.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//软启
      data: {
        attributes: {
          type: 'beng5-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng5.png"),
          name: i18n.global.t('UI.泵5')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng5.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'beng6-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng6.png"),
          name: i18n.global.t('UI.泵6')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng6.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",
      data: {
        attributes: {
          type: 'beng7-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng7.png"),
          name: i18n.global.t('UI.泵7')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng7.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'beng8-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng8.png"),
          name: i18n.global.t('UI.泵8')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng8.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'beng9-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.泵'),
          imgIcon: require("../assets/img/Configuration/zutai/beng9.png"),
          name: i18n.global.t('UI.泵9')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: bengWidth,
      height: bengHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/beng9.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    // 流量计
    {
      label: "",//流量计
      data: {
        attributes: {
          type: 'liu-liang-ji1',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.流量计'),
          imgIcon: require("../assets/img/Configuration/zutai/liuliangji1.png"),
          name: i18n.global.t('UI.流量计1')
        },
        parameters: {
          flowBasics: [
            // {
            //   // labelName: "",//名字，如瞬时流量
            //   // unitName: "",//单位，如m
            //     // pointId:""
            // // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
            // // checked:false,//选中的会在组态呈现

            // }
          ]
        }
      },
      zIndex: 3,
      width: 220,
      height: 150,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/liuliangji1.png"),
        },
      }
    },
    {
      label: "",//流量计
      data: {
        attributes: {
          type: 'liu-liang-ji2',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.流量计'),
          imgIcon: require("../assets/img/Configuration/zutai/liuliangji2.png"),
          name: i18n.global.t('UI.流量计2')
        },
        parameters: {
          flowBasics: [
            // {
            //   // labelName: "",//名字，如瞬时流量
            //   // unitName: "",//单位，如m
            //     // pointId:""
            // // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
            // // checked:false,//选中的会在组态呈现

            // }
          ]
        }
      },
      zIndex: 3,
      width: 220,
      height: 150,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/liuliangji2.png"),
        },
      }
    },
    {
      label: "",//流量计
      data: {
        attributes: {
          type: 'liu-liang-ji3',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.流量计'),
          imgIcon: require("../assets/img/Configuration/zutai/liuliangji3.png"),
          name: i18n.global.t('UI.流量计3')
        },
        parameters: {
          flowBasics: [
            // {
            //   // labelName: "",//名字，如瞬时流量
            //   // unitName: "",//单位，如m
            //     // pointId:""
            // // groupItemName:"",//点位的GroupName+'.'+点位的ItemName
            // // checked:false,//选中的会在组态呈现

            // }
          ]
        }
      },
      zIndex: 3,
      width: 220,
      height: 150,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/liuliangji3.png"),
        },
      }
    },
    //网络
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'cpu-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.网络'),
          imgIcon: require("../assets/img/Configuration/zutai/CPU.png"),
          name: "CPU"
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/CPU.png"),
        },
      }
    },
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'tongxun-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.网络'),
          imgIcon: require("../assets/img/Configuration/zutai/tongxunmokuai.png"),
          name: i18n.global.t('UI.通讯模块')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/tongxunmokuai.png"),
        },
      }
    },
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'bianpinqi-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.网络'),
          imgIcon: require("../assets/img/Configuration/zutai/bianpinqi.png"),
          name: i18n.global.t('UI.变频器')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/bianpinqi.png"),
        },
      }
    },
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'jiaohuanji-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.网络'),
          imgIcon: require("../assets/img/Configuration/zutai/jiaohuanji.png"),
          name: i18n.global.t('UI.交换机')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/jiaohuanji.png"),
        },
      }
    },
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'wangguan-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.网络'),
          imgIcon: require("../assets/img/Configuration/zutai/wangguan.png"),
          name: i18n.global.t('UI.网关')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/wangguan.png"),
        },
      }
    },
    //辅助
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'wantou-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.辅助'),
          imgIcon: require("../assets/img/Configuration/zutai/wantou.png"),
          name: i18n.global.t('UI.弯头')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/wantou.png"),
        },
      }
    },
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'zhitong1-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.辅助'),
          imgIcon: require("../assets/img/Configuration/zutai/zhitong1.png"),
          name: i18n.global.t('UI.直通1')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/zhitong1.png"),
        },
      }
    },
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'zhitong2-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.辅助'),
          imgIcon: require("../assets/img/Configuration/zutai/zhitong2.png"),
          name: i18n.global.t('UI.直通2')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/zhitong2.png"),
        },
      }
    },
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'santong-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.辅助'),
          imgIcon: require("../assets/img/Configuration/zutai/santong.png"),
          name: i18n.global.t('UI.三通')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/santong.png"),
        },
      }
    },
    {
      label: "",
      shape: 'image',
      data: {
        attributes: {
          type: 'sitong-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.辅助'),
          imgIcon: require("../assets/img/Configuration/zutai/sitong.png"),
          name: i18n.global.t('UI.四通')
        },
      },
      zIndex: 3,
      width: 50,
      height: 50,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/zutai/sitong.png"),
        },
      }
    },
    //-------end-组态

    //-------start-产品
    {
      label: "",//
      data: {
        attributes: {
          type: 'meter1-Image',
          categoryA: i18n.global.t('UI.产品'),
          categoryB: i18n.global.t('UI.能源仪表'),
          imgIcon: require("../assets/img/Configuration/meter/仪表1.png"),
          name: i18n.global.t('UI.仪表1')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: MeterWidth,
      height: MeterHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/meter/仪表1.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'meter2-Image',
          categoryA: i18n.global.t('UI.产品'),
          categoryB: i18n.global.t('UI.能源仪表'),
          imgIcon: require("../assets/img/Configuration/meter/仪表2.png"),
          name: i18n.global.t('UI.仪表2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: MeterWidth,
      height: MeterHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/meter/仪表2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },

    //-------end-产品

    //-------start-通用
    {
      label: "",//iframe
      data: {
        attributes: {
          type: 'vueComponentIframe',
          categoryA: i18n.global.t('UI.通用'),
          categoryB: i18n.global.t('UI.全部'),
          imgIcon: require("../assets/img/Configuration/tongyong/iframe.png"),
          name: "iframe"
        },

        href: "",
        notShow: true

      },
    },
    {
      label: "",//Time
      data: {
        attributes: {
          type: 'vueComponentDateTime',
          categoryA: i18n.global.t('UI.通用'),
          categoryB: i18n.global.t('UI.全部'),
          imgIcon: require("../assets/img/Configuration/tongyong/date.png"),
          name: i18n.global.t('UI.时间')
        },
        fontSize: 16,
        fontColor: "#333",
        formatData: "YYYY-MM-DD HH:mm:ss"
      },
    },
    {
      label: '',//图片
      data: {
        attributes: {
          type: 'defaultImage',
          categoryA: i18n.global.t('UI.通用'),
          categoryB: i18n.global.t('UI.全部'),
          imgIcon: require("../assets/img/Configuration/tongyong/defaultImg1.png"),
          name: i18n.global.t('UI.图片')
        }
      },
      shape: 'image',
      zIndex: 3,
      width: 80,
      height: 80,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/tongyong/defaultImg1.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    // {
    //   label: "",//Time
    //   data: {
    //     attributes: {
    //     type: 'vueComponentValveBattle',
    //       categoryA: i18n.global.t('UI.通用'),
    //       categoryB: i18n.global.t('UI.全部'),
    //       imgIcon: require("../assets/img/Configuration/tongyong/date.png"),
    //       name:i18n.global.t('UI.阀阵')
    //     },
    //     trNum: 2,//传给子组件的参数
    //     tdNum: 2,
    //     itemWidth: 64,
    //     itemHeight: 54,
    //     routeList: '[ ]'
    //   },
    // },
    //-------end-通用

    //-------start-电路图
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit1-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/AC_source.png"),
          name: "AC source"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/AC_source.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit2-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/Constant_source.png"),
          name: "Constant source"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/Constant_source.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit3-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/DC_source.png"),
          name: "DC source"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/DC_source.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit4-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/Equipotential.png"),
          name: "Equipotential"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/Equipotential.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit5-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/Junction_box.png"),
          name: "Junction box"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/Junction_box.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit6-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/Oscillator.png"),
          name: "Oscillator"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/Oscillator.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit7-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/Protected_earth_electrode.png"),
          name: "Protected earth electrode"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/Protected_earth_electrode.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit8-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/安倍表转换开关.png"),
          name: i18n.global.t('UI.安倍表转换开关')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/安倍表转换开关.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit9-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/半电感器.png"),
          name: i18n.global.t('UI.半电感器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/半电感器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit10-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/保险丝(IEC).png"),
          name: "保险丝(IEC)"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/保险丝(IEC).png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit11-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/保险丝(IEEE).png"),
          name: "保险丝(IEEE)"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/保险丝(IEEE).png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit12-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/保险丝(obsolete).png"),
          name: "保险丝(obsolete)"
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/保险丝(obsolete).png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit13-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/保险丝.png"),
          name: i18n.global.t('UI.保险丝')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/保险丝.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit14-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/保险丝2.png"),
          name: i18n.global.t('UI.保险丝2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/保险丝2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit15-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/保险丝3.png"),
          name: i18n.global.t('UI.保险丝3')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/保险丝3.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit16-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/爆炸导火管.png"),
          name: i18n.global.t('UI.爆炸导火管')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/爆炸导火管.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit17-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/材料.png"),
          name: i18n.global.t('UI.材料')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/材料.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit18-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/传感器.png"),
          name: i18n.global.t('UI.传感器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/传感器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit19-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/传感器2.png"),
          name: i18n.global.t('UI.传感器2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/传感器2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit20-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/磁芯.png"),
          name: i18n.global.t('UI.磁芯')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/磁芯.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit21-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/导火管点火器.png"),
          name: i18n.global.t('UI.导火管点火器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/导火管点火器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit22-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/灯.png"),
          name: i18n.global.t('UI.灯')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/灯.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit23-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/灯2.png"),
          name: i18n.global.t('UI.灯2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/灯2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit24-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/灯3.png"),
          name: i18n.global.t('UI.灯3')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/灯3.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit25-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/灯4.png"),
          name: i18n.global.t('UI.灯4')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/灯4.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit26-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/点火塞.png"),
          name: i18n.global.t('UI.点火塞')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/点火塞.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit27-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电池.png"),
          name: i18n.global.t('UI.电池')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电池.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit28-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电动机.png"),
          name: i18n.global.t('UI.电动机')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电动机.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit29-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电感器.png"),
          name: i18n.global.t('UI.电感器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电感器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit30-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电极.png"),
          name: i18n.global.t('UI.电极')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电极.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit31-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电铃.png"),
          name: i18n.global.t('UI.电铃')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电铃.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit32-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电流变换器.png"),
          name: i18n.global.t('UI.电流变换器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电流变换器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit33-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电流表.png"),
          name: i18n.global.t('UI.电流表')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电流表.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit34-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电容器.png"),
          name: i18n.global.t('UI.电容器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电容器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit35-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电容器2.png"),
          name: i18n.global.t('UI.电容器2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电容器2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit36-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电容器3.png"),
          name: i18n.global.t('UI.电容器3')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电容器3.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit37-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电容器4.png"),
          name: i18n.global.t('UI.电容器4')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电容器4.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit38-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电位计电阻器.png"),
          name: i18n.global.t('UI.电位计电阻器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电位计电阻器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit39-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电压表.png"),
          name: i18n.global.t('UI.电压表')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电压表.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit40-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电泳保护器.png"),
          name: i18n.global.t('UI.电泳保护器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电泳保护器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit41-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电泳保护器2.png"),
          name: i18n.global.t('UI.电泳保护器2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电泳保护器2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit42-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电源.png"),
          name: i18n.global.t('UI.电源')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电源.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit43-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电源变压器.png"),
          name: i18n.global.t('UI.电源变压器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电源变压器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit44-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/电阻器.png"),
          name: i18n.global.t('UI.电阻器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/电阻器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit45-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/断路器.png"),
          name: i18n.global.t('UI.断路器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/断路器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit46-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/二极管.png"),
          name: i18n.global.t('UI.二极管')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/二极管.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit47-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/二极管LED.png"),
          name: i18n.global.t('UI.二极管LED')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/二极管LED.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit48-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/发电机.png"),
          name: i18n.global.t('UI.发电机')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/发电机.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit49-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/蜂鸣器.png"),
          name: i18n.global.t('UI.蜂鸣器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/蜂鸣器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit50-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/伏特表转换开关.png"),
          name: i18n.global.t('UI.伏特表转换开关')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/伏特表转换开关.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit51-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/感应链接导火管.png"),
          name: i18n.global.t('UI.感应链接导火管')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/感应链接导火管.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit52-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/各种连接点.png"),
          name: i18n.global.t('UI.各种连接点')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/各种连接点.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit53-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/赫兹.png"),
          name: i18n.global.t('UI.赫兹')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/赫兹.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit54-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/环形天线.png"),
          name: i18n.global.t('UI.环形天线')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/环形天线.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit55-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/回路天线2.png"),
          name: i18n.global.t('UI.回路天线2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/回路天线2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit56-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/机壳.png"),
          name: i18n.global.t('UI.机壳')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/机壳.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit57-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/计时器.png"),
          name: i18n.global.t('UI.计时器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/计时器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit58-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/加热器.png"),
          name: i18n.global.t('UI.加热器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/加热器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit59-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/交替电阻器.png"),
          name: i18n.global.t('UI.交替电阻器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/交替电阻器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit60-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/交替脉冲.png"),
          name: i18n.global.t('UI.交替脉冲')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/交替脉冲.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit61-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/阶跃函数.png"),
          name: i18n.global.t('UI.阶跃函数')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/阶跃函数.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit62-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/接地.png"),
          name: i18n.global.t('UI.接地')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/接地.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit63-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/接地保护.png"),
          name: i18n.global.t('UI.接地保护')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/接地保护.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit64-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/晶体.png"),
          name: i18n.global.t('UI.晶体')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/晶体.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit65-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/锯齿波.png"),
          name: i18n.global.t('UI.锯齿波')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/锯齿波.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit66-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/开关.png"),
          name: i18n.global.t('UI.开关')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/开关.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit67-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/可变电阻器.png"),
          name: i18n.global.t('UI.可变电阻器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/可变电阻器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit68-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/扩音器.png"),
          name: i18n.global.t('UI.扩音器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/扩音器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit69-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/扩音器2.png"),
          name: i18n.global.t('UI.扩音器2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/扩音器2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit70-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/理想电源.png"),
          name: i18n.global.t('UI.理想电源')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/理想电源.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit71-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/脉冲.png"),
          name: i18n.global.t('UI.脉冲')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/脉冲.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit72-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/霓虹灯.png"),
          name: i18n.global.t('UI.霓虹灯')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/霓虹灯.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit73-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/配电板.png"),
          name: i18n.global.t('UI.配电板')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/配电板.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit74-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/普通组件.png"),
          name: i18n.global.t('UI.普通组件')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/普通组件.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit75-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/潜在转换.png"),
          name: i18n.global.t('UI.潜在转换')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/潜在转换.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit76-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/热电堆.png"),
          name: i18n.global.t('UI.热电堆')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/热电堆.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit77-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/热电偶.png"),
          name: i18n.global.t('UI.热电偶')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/热电偶.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit78-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/热元件.png"),
          name: i18n.global.t('UI.热元件')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/热元件.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit79-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/拾音头.png"),
          name: i18n.global.t('UI.拾音头')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/拾音头.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit80-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/衰减器.png"),
          name: i18n.global.t('UI.衰减器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/衰减器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit81-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/天线.png"),
          name: i18n.global.t('UI.天线')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/天线.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit82-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/天线2.png"),
          name: i18n.global.t('UI.天线2')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/天线2.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit83-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/铁芯.png"),
          name: i18n.global.t('UI.铁芯')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/铁芯.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit84-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/同轴阀.png"),
          name: i18n.global.t('UI.同轴阀')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/同轴阀.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit85-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/温度计.png"),
          name: i18n.global.t('UI.温度计')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/温度计.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit86-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/无功计.png"),
          name: i18n.global.t('UI.无功计')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/无功计.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit87-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/信号接地.png"),
          name: i18n.global.t('UI.信号接地')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/信号接地.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit88-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/蓄电池.png"),
          name: i18n.global.t('UI.蓄电池')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/蓄电池.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit89-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/延迟元件.png"),
          name: i18n.global.t('UI.延迟元件')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/延迟元件.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit90-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/扬声器.png"),
          name: i18n.global.t('UI.扬声器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/扬声器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit91-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/遥控站.png"),
          name: i18n.global.t('UI.遥控站')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/遥控站.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit92-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/仪表板.png"),
          name: i18n.global.t('UI.仪表板')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/仪表板.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit93-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/荧光灯.png"),
          name: i18n.global.t('UI.荧光灯')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/荧光灯.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit94-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/永磁体.png"),
          name: i18n.global.t('UI.永磁体')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/永磁体.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit95-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/预设电位计.png"),
          name: i18n.global.t('UI.预设电位计')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/预设电位计.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit96-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/预设电阻器.png"),
          name: i18n.global.t('UI.预设电阻器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/预设电阻器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit97-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/元件.png"),
          name: i18n.global.t('UI.元件')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/元件.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit98-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/照明灯泡.png"),
          name: i18n.global.t('UI.照明灯泡')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/照明灯泡.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit99-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/直接线盒.png"),
          name: i18n.global.t('UI.直接线盒')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/直接线盒.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit100-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/指示器.png"),
          name: i18n.global.t('UI.指示器')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/指示器.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    {
      label: "",//
      data: {
        attributes: {
          type: 'circuit101-Image',
          categoryA: i18n.global.t('UI.组态'),
          categoryB: i18n.global.t('UI.电路图'),
          imgIcon: require("../assets/img/Configuration/circuits/转换开关.png"),
          name: i18n.global.t('UI.转换开关')
        },

      },
      shape: 'image',
      zIndex: 3,
      width: circuitWidth,
      height: circuitHeight,
      attrs: {
        image: {
          xlinkHref: require("../assets/img/Configuration/circuits/转换开关.png"),
        },
        text: {
          fontSize: 14,
          fill: '#fff',
          text: ''
        },
      }
    },
    //-------start-电路图
  ]
  if (type) {
    const obj = nodeShapeList.find(item => { return item.data.attributes.type === type })
    return obj || nodeShapeList
  }
  return nodeShapeList
}
