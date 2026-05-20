// 基本设置
import store from '../store'

let defaultLineAttrs0= {//默认线条样式
  line: {
    connection: true,
    strokeWidth: 0,
    stroke: '#EB6B1C',
    targetMarker: ""
  },
  outline: {
    connection: true,
    strokeWidth: 4,
    stroke: '#F8F9A9',
  },
}
let defaultLineAttrs1 = JSON.parse(JSON.stringify(defaultLineAttrs0))
export const defaultLineAttrs=defaultLineAttrs0//线条的默认样式
export const configSetting = (Shape) => {
  return {
    grid: true,
    autoResize: true,
    translating: { restrict: true },
    mousewheel: {
      enabled: true,
      zoomAtMousePosition: true,
      modifiers: 'ctrl',
      // minScale: 0.2,
      // maxScale: 10,
    },
    connecting: {
      router: {
        name: 'normal',//manhattan
        args: {
          padding: 1,
        },
      },
      connector: {
        // name: 'rounded',
        name: 'normal',
        args: {
          // radius: 1,
        },
      },
      anchor: 'center',
      // connectionPoint: 'anchor',
      connectionPoint: {
        name: "anchor",
        args: {
          sticky: true,
        },
      },
      allowBlank: false,
      snap: {
        radius: 8,
      },
      createEdge() {
        return new Shape.Edge({
          shape: 'double-edge',
          markup: [
            {
              tagName: 'path',
              selector: 'outline',
              attrs: {
                fill: 'none',
              },
            },
            {
              tagName: 'path',
              selector: 'line',
              attrs: {
                fill: 'none',
                cursor: 'pointer',
              },
            },
          ],
          // attrs: {
          //   line: {
          //     strokeWidth: 2,
          //     stroke: DefaultEdgeLineColor,
          //     targetMarker:"",//隐藏箭头
             
          //   },
          // },
          attrs:defaultLineAttrs1,
          zIndex: 1,
        })
      },
      validateConnection({ targetMagnet }) {
        return !!targetMagnet
      },
    },
    onToolItemCreated({ tool }) {
      const handle = tool
      const options = handle.options
      if (options && options.index % 2 === 1) {
        tool.setAttrs({ fill: 'red' })
      }
    },
    highlighting: {
      magnetAdsorbed: {
        name: 'stroke',
        args: {
          attrs: {
            fill: '#5F95FF',
            stroke: '#5F95FF',
          },
        },
      },
    },
    resizing: { 
      enabled: function () {
        if (store.state.disabledAntv) {
          return false
        }
        return true
      }
     },
    rotating:{ 
      enabled: function () {
        if (store.state.disabledAntv) {
          return false
        }
        return true
      }
     },
    // selecting: {
    //   enabled: true,
    //   rubberband: true,//是否启用框选
    //   showNodeSelectionBox: true,
    //   showEdgeSelectionBox: false,
    //   rubberEdge:true,//框选线条
    // },
    snapline: true,
    keyboard: true,
    clipboard: true
  }
}

// 节点连接装设置
export const configNodePorts = () => {
  return {
    groups: {
      top: {
        position: 'top',
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      right: {
        position: 'right',
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      bottom: {
        position: 'bottom',
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      left: {
        position: 'left',
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      leftEllipse: {
        position: {
          name: 'ellipse',
          args: {
            start: 300,
            step:30,
          },
        },
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      rightEllipse: {
        position: {
          name: 'ellipse',
          args: {
            start: 120,
            step:30,
          },
        },
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      topEllipse: {
        position: {
          name: 'ellipse',
          args: {
            start: 30,
            step:30,
          },
        },
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      bottomEllipse: {
        position: {
          name: 'ellipse',
          args: {
            start: 210,
            step:30,
          },
        },
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
    },
    items: [
      {
        group: 'top',
      },
      {
        group: 'right',
      },
      {
        group: 'bottom',
      },
      {
        group: 'left',
      },
    ]
  }
}

// 连线 label 设置
export const configEdgeLabel = (labelText, fontColor, fill, stroke,position) => {
  // if(!labelText) return { attrs: { labelText: { text: '' }, labelBody: { fill: '', stroke: '' } } }
  if(!labelText) return { attrs: { label: { text: '',fill: '#333'} ,body:{fill: '', stroke: ''}} }
  return {
    //   markup: [
    //     {
    //       tagName: 'rect',
    //       selector: 'labelBody',
    //     },
    //     {
    //       tagName: 'text',
    //       selector: 'labelText',
    //     },
    // ],
       markup: [
        {
          tagName: 'rect',
          selector: 'body',
        },
        {
          tagName: 'text',
          selector: 'label',
        },
    ],
    position:position,
    attrs: {
      label: {
              text: labelText || '',
              fill: fontColor || '#333',
      },
      body: {
            stroke: stroke || '#fff',
            fill: fill || '#fff',
            ref: 'label',
          // refX: -8,
          // refY: -5,
          // refWidth: '100%',
          // refHeight: '100%',
          // refWidth2: 16,
          // refHeight2: 10,
      }
        // labelText: {
        //   text: labelText || '',
        //   fill: fontColor || 'none',
        //   textAnchor: 'middle',
        //   textVerticalAnchor: 'middle',
        // },
        // labelBody: {
        //   ref: 'labelText',
        //   refX: -8,
        //   refY: -5,
        //   refWidth: '100%',
        //   refHeight: '100%',
        //   refWidth2: 16,
        //   refHeight2: 10,
        //   stroke: stroke || 'none',
        //   fill: fill || '#fff',
        //   strokeWidth: 2,
        //   rx: 5,
        //   ry: 5,
        // },
      }
    }
}

// 键盘事件
export const graphBindKey = (graph) => {
    graph.bindKey(['meta+c', 'ctrl+c'], () => {
      const cells = graph.getSelectedCells()
      if (cells.length) {
        graph.copy(cells)
      }
      return false
    })
    graph.bindKey(['meta+x', 'ctrl+x'], () => {
      const cells = graph.getSelectedCells()
      if (cells.length) {
        graph.cut(cells)
      }
      return false
    })
    graph.bindKey(['meta+v', 'ctrl+v'], () => {
      if (!graph.isClipboardEmpty()) {
        const cells0 = graph.getSelectedCells()
        if (cells0.length) {
          const cells = graph.paste({ offset: 32, edgeProps: { zIndex: 1 } })//复制粘贴的时候，线的层级为1
          cells0.forEach((item, index) => {
            if (item.shape.indexOf('edge') == -1) {//复制的时候，节点的层级和之前的节点一样
            cells[index].zIndex= cells0[index].zIndex
            }
          })
        graph.cleanSelection()
        graph.select(cells)
        }
      }
      return false
    })
    //undo redo
    graph.bindKey(['meta+z', 'ctrl+z'], () => {
      if (graph.canUndo()) {
        graph.undo()
      }
      return false
    })
    graph.bindKey(['meta+y', 'ctrl+y'], () => {
      if (graph.canRedo()) {
        graph.redo()
      }
      return false
    })
    // select all
    graph.bindKey(['meta+a', 'ctrl+a'], () => {
      // const nodes = graph.getNodes()//选中节点，不选中线
      const nodes = graph.getCells()
      if (nodes) {
        graph.select(nodes)
      }
    })
    //delete
    /*
    graph.bindKey('delete', () => {
      const cells = graph.getSelectedCells()
      if (cells.length) {
        graph.removeCells(cells)
      }
    })
    */
    // zoom
    // graph.bindKey(['ctrl+1', 'meta+1'], () => {
    //   const zoom = graph.zoom()
    //   if (zoom < 1.5) {
    //     graph.zoom(0.1)
    //   }
    // })
    // graph.bindKey(['ctrl+2', 'meta+2'], () => {
    //   const zoom = graph.zoom()
    //   if (zoom > 0.5) {
    //     graph.zoom(-0.1)
    //   }
    // })
    return graph
}