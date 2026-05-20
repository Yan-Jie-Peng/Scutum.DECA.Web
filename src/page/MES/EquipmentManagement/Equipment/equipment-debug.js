/* eslint-disable */
export const customPrintJson = {
  panels: [

    {
      index: 0,
      width: 210,
      height: 296.6,
      paperHeader: 20,
      paperFooter: 780,
      printElements: [
        // { "options": { "left": 76.5, "top": 55.5, "height": 100, "width": 100, }, "printElementType": { "title": "", "type": "html", formatter: "" } },
        // { "options": { "left": 76.5, "top": 55.5, "height": 100, "width": 100, "src": "http://121.41.237.41:10086/Files/2025-06-26/1212630.png" }, "printElementType": { "title": "图片", "type": "image" } },
        // {
        // 	options: {
        // 		left: 175.5,
        // 		top: 100,
        // 		// height: 27,
        // 		width: 259,
        // 		title: "拖拽配置打印模板",
        // 		fontSize: 15,
        // 		// fontWeight: "600",
        // 		// textAlign: "center",
        //     // lineHeight: 26,
        //     // styler:function(value,options,target,templateData){ return {color:'red'} },
        //     // formatter:function(title,value,options,templateData,target){ return value=='12345'?'测试':value; },//格式化函数
        // 	},
        // 	printElementType: { title: "自定义文本", type: "text" }
        // },
        // {
        // 	options: {
        // 		left: 10.5,
        // 		top: 25.5,
        // 		height: 13,
        // 		width: 52,
        // 		title: "页眉",
        // 		textAlign: "center"
        // 	},
        // 	printElementType: { title: "自定义文本", type: "text" }
        // },
        // {
        // 	options: {
        // 		left: 525,
        // 		top: 784.5,
        // 		height: 13,
        // 		width: 63,
        // 		title: "页尾",
        // 		textAlign: "center"
        // 	},
        // 	printElementType: { title: "自定义文本", type: "text" }
        // },


        {
          "options": { "left": 10 * 2.54, "top": 40, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "EquimentName" },
          "printElementType": { "title": "设备名称", "type": "text" }
        },
        {
          "options": { "left": 80 * 2.54, "top": 40, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "EquimentSpec" },
          "printElementType": { "title": "设备规格", "type": "text" }
        },
        {
          "options": { "left": 150 * 2.54, "top": 40, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "ProductName" },
          "printElementType": { "title": "产品名称", "type": "text" }
        },
        {
          "options": { "left": 10 * 2.54, "top": 65, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "ProductSpc" },
          "printElementType": { "title": "产品规格", "type": "text" }
        },
        {
          "options": { "left": 80 * 2.54, "top": 65, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "MoldName" },
          "printElementType": { "title": "模具名称", "type": "text" }
        },
        {
          "options": { "left": 150 * 2.54, "top": 65, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "IsAcceptable" },
          "printElementType": { "title": "合格状态", "type": "text" }
        },
        {
          "options": { "left": 10 * 2.54, "top": 90, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "OperateUserName" },
          "printElementType": { "title": "调机员", "type": "text" }
        },
        {
          "options": { "left": 80 * 2.54, "top": 90, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "OperateDateTime" },
          "printElementType": { "title": "调机时间", "type": "text" }
        },
        {
          "options": { "left": 150 * 2.54, "top": 90, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "Memo" },
          "printElementType": { "title": "备注", "type": "text" }
        },
        {
          "options": { "left": 10 * 2.54, "top": 115, "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "" },
          "printElementType": { "title": "调机详情", "type": "text" }
        },

        {
          "options": {
            "left": 10 * 2.54, "top": 140, "width": 200 * 2.54, "height": 20, "field": "DataInfo", "textAlign": "center",
            "columns": [
              [{ "title": "姓名", "field": "name", "width": 70 * 2.54, "colspan": 1, "rowspan": 1, "checked": true },
              { "title": "性别", "field": "gender", "width": 70 * 2.54, "colspan": 1, "rowspan": 1, "checked": true },
              { "title": "数量", "field": "count", "width": 70 * 2.54, "colspan": 1, "rowspan": 1, "checked": true }]]
          },
          "printElementType": { "title": "表格", "type": "tableCustom" }
        },
        // {
        //   "options": {
        //     "left": 10 * 2.54, "width": 200 * 2.54, "field": "imgUrl1", "top": 170,
        //   },
        //   "printElementType": { "title": "图片", "type": "image" }
        // },
        // {
        //   "options": {
        //     "left": 10 * 2.54, "top": 190, "width": 200 * 2.54, "height": 10, "field": "", "textAlign": "center",
        //     "tableBorder": "noBorder", "tableHeaderBorder": "noBorder", "tableHeaderCellBorder": "noBorder", "tableHeaderRowHeight": 6, "tableHeaderBackground": "#fff",
        //     "columns": [
        //       [{},
        //       ]]
        //   },
        //   "printElementType": { "title": "表格", "type": "tableCustom" }
        // },
        // {
        //   "options": {
        //     "left": 10 * 2.54, "width": 200 * 2.54, "field": "imgUrl2", "top": 210
        //   },
        //   "printElementType": { "title": "图片", "type": "image" }
        // },
        // {
        //   "options": {
        //     "left": 10 * 2.54, "top": 220, "width": 200 * 2.54, "height": 10, "field": "", "textAlign": "center",
        //     "tableBorder": "noBorder", "tableHeaderBorder": "noBorder", "tableHeaderCellBorder": "noBorder", "tableHeaderRowHeight": 6, "tableHeaderBackground": "#fff",
        //     "columns": [
        //       [{},
        //       ]]
        //   },
        //   "printElementType": { "title": "表格", "type": "tableCustom" }
        // },
        // {
        //   "options": {
        //     "left": 10 * 2.54, "width": 200 * 2.54, "field": "imgUrl3", "top": 250
        //   },
        //   "printElementType": { "title": "图片", "type": "image" }
        // },
      ],
      // paperNumberLeft: 565.5,
      // paperNumberTop: 819
    },
    {
      index: 1,
      width: 210,
      height: 296.6,
      paperHeader: 20,
      paperFooter: 780,
      printElements: [
        {
          "options": {
            "left": 10 * 2.54, "top": 20, "width": 200 * 2.54, "height": 5, "field": "", "textAlign": "center",
            "tableBorder": "noBorder", "tableHeaderBorder": "noBorder", "tableHeaderCellBorder": "noBorder", "tableHeaderBackground": "#fff",
            "columns": [
              [{ "title": "", "field": "name", "width": 70 * 2.54, "colspan": 1, "rowspan": 1, "checked": true },
              ]]
          },
          "printElementType": { "title": "表格", "type": "tableCustom" }
        },
        {
          "options": {
            "left": 10 * 2.54, "width": 200 * 2.54, "field": "imgUrl1", "top": 30,
          },
          "printElementType": { "title": "图片", "type": "image" }
        },


        {
          "options": {
            "left": 10 * 2.54, "top": 40, "width": 200 * 2.54, "field": "", "textAlign": "center",
            "tableBorder": "noBorder", "tableHeaderBorder": "noBorder", "tableHeaderCellBorder": "noBorder", "tableHeaderBackground": "#fff",
            "columns": [
              [{ "title": "", "field": "name", "width": 70 * 2.54, "colspan": 1, "rowspan": 1, "checked": true },
              ]]
          },
          "printElementType": { "title": "表格", "type": "tableCustom" }
        },
        {
          "options": {
            "left": 10 * 2.54, "width": 200 * 2.54, "field": "imgUrl3", "top": 50
          },
          "printElementType": { "title": "图片", "type": "image" }
        },


        {
          "options": {
            "left": 10 * 2.54, "top": 60, "width": 200 * 2.54, "height": 5, "field": "", "textAlign": "center",
            "tableBorder": "noBorder", "tableHeaderBorder": "noBorder", "tableHeaderCellBorder": "noBorder", "tableHeaderRowHeight": 5, "tableHeaderBackground": "#fff",
            "columns": [
              [{ "title": "", "field": "name", "width": 70 * 2.54, "colspan": 1, "rowspan": 1, "checked": true },
              ]]
          },
          "printElementType": { "title": "表格", "type": "tableCustom" }
        },
        {
          "options": {
            "left": 10 * 2.54, "width": 200 * 2.54, "field": "imgUrl2", "top": 70
          },
          "printElementType": { "title": "图片", "type": "image" }
        },
      ]
    }

  ]
};
