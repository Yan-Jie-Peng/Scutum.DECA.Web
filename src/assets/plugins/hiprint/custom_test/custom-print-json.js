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
          "options": {
            "left": 69, "top": 72, "height": 145.5, "width": 474, "field": ""
          },
          "printElementType": { "title": "图片", "type": "image" }
        },
        {
          "options": { "left": 238.5, "top": 241.5, "height": 9.75, "width": 120, "fontSize": 12, "field": "Memo" },
          "printElementType": { "title": "", "type": "text" }
        },
        {
          "options": {
            "left": 18, "top": 291, "height": 36, "width": 511.5, "field": "CompanyInfo", "textAlign": "center",
            "columns": [
              [{ "title": "姓名", "field": "name", "width": 216.40384615384616, "colspan": 1, "rowspan": 1, "checked": true },
                { "title": "性别", "field": "gender", "width": 216.40384615384616, "colspan": 1, "rowspan": 1, "checked": true },
                { "title": "数量", "field": "count", "width": 78.6923076923077, "colspan": 1, "rowspan": 1, "checked": true }]]
          },
          "printElementType": { "title": "表格", "type": "tableCustom" }
        }
      ],
      // paperNumberLeft: 565.5,
      // paperNumberTop: 819
    }
  ]
};
