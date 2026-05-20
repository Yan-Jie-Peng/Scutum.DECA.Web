/* eslint-disable */
import { hiprint } from "../hiprint.bundle.js";
let imgs = require("./images/holder.jpg")
export const defaultElementTypeProvider = (function () {
  return function (options) {
    var addElementTypes = function (context) {
      context.addPrintElementTypes("defaultModule", [
        new hiprint.PrintElementTypeGroup("常规", [
          {
            tid: 'defaultModule.qrcode',
            title: '二维码',
            data: '12345',
            type: 'text',
            "options": {
              "height": 50,
              "width": 50,
              "fontSize": 19,
              "fontWeight": "700",
              "textAlign": "center",
              // "lineHeight": 39,
              "hideTitle": true,
              "textType": "qrcode"
            }
          },
          {
            tid: 'defaultModule.barcode',
            title: '条形码',
            data: '12345',
            type: 'text',
            "options": {
              left: 285,
              height: 20,
              width: 100,
              title: "1234",
              textAlign: "center",
              textType: "barcode"
            }
          },
          {
            tid: "defaultModule.text",
            title: "",
            data: "",
            type: "text",
            "options": {
              fontSize: 12
            }
          },
          {
            tid: "defaultModule.image",
            title: "图片",
            data: imgs,
            type: "image",
            "options": {
              height: 100,
              width: 100,
            }
          },
          {
            tid: "defaultModule.longText",
            title: "",
            data: "",
            type: "longText",
            "options": {
              fontSize: 12
            }
          },
          {
            tid: "defaultModule.table",
            field: "table",
            title: "表格",
            type: "table",
            groupFields: ["name"],
            groupFooterFormatter: function (group, option) {
              return "这里自定义统计脚信息";
            },
            columns: [
              [
                {
                  title: "行号",
                  fixed: true,
                  rowspan: 2,
                  field: "id",
                  width: 70
                },
                { title: "人员信息", colspan: 2 },
                { title: "销售统计", colspan: 2 }
              ],
              [
                {
                  title: "姓名",
                  align: "left",
                  field: "name",
                  width: 100
                },
                { title: "性别", field: "gender", width: 100 },
                {
                  title: "销售数量",
                  field: "count",
                  width: 100
                },
                {
                  title: "销售金额",
                  field: "amount",
                  width: 100
                }
              ]
            ]
          },
          {
            tid: "defaultModule.tableCustom",
            title: "表格",
            type: "tableCustom"
          },
          {
            tid: "defaultModule.html",
            title: "html",
            formatter: function (data, options) {
              // return $(
              // 	'div style="height:50pt;width:50pt;background:red;border-radius: 50%;"></div>'
              // );
              return 'div style="height:50pt;width:50pt;background:red;border-radius: 50%;"></div>'
            },
            type: "html"
          },
          {
            tid: "defaultModule.customText",
            title: "自定义文本",
            customText: "自定义文本",
            custom: true,
            type: "text"
          }
        ]),
        new hiprint.PrintElementTypeGroup("辅助", [
          {
            tid: "defaultModule.hline",
            title: "横线",
            type: "hline"
          },
          {
            tid: "defaultModule.vline",
            title: "竖线",
            type: "vline"
          },
          {
            tid: "defaultModule.rect",
            title: "矩形",
            type: "rect"
          },
          {
            tid: "defaultModule.oval",
            title: "椭圆",
            type: "oval"
          },
          {
            tid: "defaultModule.paperHeader",
            title: "页眉线",
            type: "text",
            options: {
              left: 10.5,
              top: 25.5,
              height: 13,
              width: 52,
              textAlign: "center",
              paperFooter: 340,
              paperHeader: 10
            },
          },
        ])
      ]);
    };

    return {
      addElementTypes: addElementTypes
    };
  };
})();
