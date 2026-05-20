export function jsonToString(json) {//对象中有对自身的循环引用,JSON.stringify会报错，采用这种写法避免
  var cache = [];
  var json_str = JSON.stringify(json, function (key, value) {
    if (typeof value === 'object' && value !== null) {
      if (cache.indexOf(value) !== -1) {
        return;
      }
      cache.push(value);
    }
    return value;
  });
  cache = null;	//释放cache
  return json_str
}