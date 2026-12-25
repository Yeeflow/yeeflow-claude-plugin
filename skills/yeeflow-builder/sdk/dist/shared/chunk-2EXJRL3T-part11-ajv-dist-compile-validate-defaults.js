import "./chunk-2EXJRL3T-part10-ajv-dist-compile-validate-dataType.js";
import { __commonJS, __template } from "./chunk-2EXJRL3T-part0.js";
import { require_codegen } from "./chunk-2EXJRL3T-part3-ajv-dist-compile-codegen-index.js";
import { require_util } from "./chunk-2EXJRL3T-part4-ajv-dist-compile-util.js";


// node_modules/ajv/dist/compile/validate/defaults.js
var require_defaults = __commonJS({
  "node_modules/ajv/dist/compile/validate/defaults.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.assignDefaults = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    function assignDefaults(it, ty) {
      const { properties: properties2, items } = it.schema;
      if (ty === "object" && properties2) {
        for (const key2 in properties2) {
          assignDefault(it, key2, properties2[key2].default);
        }
      } else if (ty === "array" && Array.isArray(items)) {
        items.forEach(function(sch, i) {
          return assignDefault(it, i, sch.default);
        });
      }
    }
    exports.assignDefaults = assignDefaults;
    var _a3, _b, _c, _d;
    function assignDefault(it, prop, defaultValue2) {
      const { gen, compositeRule, data: data2, opts } = it;
      if (defaultValue2 === void 0)
        return;
      const childData = (0, codegen_1._)(_a3 || (_a3 = __template(["", "", ""])), data2, (0, codegen_1.getProperty)(prop));
      if (compositeRule) {
        (0, util_1.checkStrictMode)(it, "default is ignored for: ".concat(childData));
        return;
      }
      let condition = (0, codegen_1._)(_b || (_b = __template(["", " === undefined"])), childData);
      if (opts.useDefaults === "empty") {
        condition = (0, codegen_1._)(_c || (_c = __template(["", " || ", " === null || ", ' === ""'])), condition, childData, childData);
      }
      gen.if(condition, (0, codegen_1._)(_d || (_d = __template(["", " = ", ""])), childData, (0, codegen_1.stringify)(defaultValue2)));
    }
  }
});
export { require_defaults };
