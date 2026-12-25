import "./chunk-HJVRP5CM-part11-ajv-dist-compile-validate-defaults.js";
import { __commonJS, __template } from "./chunk-HJVRP5CM-part0.js";
import { require_codegen } from "./chunk-HJVRP5CM-part3-ajv-dist-compile-codegen-index.js";
import { require_util } from "./chunk-HJVRP5CM-part4-ajv-dist-compile-util.js";
import { require_names } from "./chunk-HJVRP5CM-part5-ajv-dist-compile-names.js";


// node_modules/ajv/dist/vocabularies/code.js
var require_code2 = __commonJS({
  "node_modules/ajv/dist/vocabularies/code.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateUnion = exports.validateArray = exports.usePattern = exports.callValidateCode = exports.schemaProperties = exports.allSchemaProperties = exports.noPropertyInData = exports.propertyInData = exports.isOwnProperty = exports.hasPropFunc = exports.reportMissingProp = exports.checkMissingProp = exports.checkReportMissingProp = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var names_1 = require_names();
    var util_2 = require_util();
    var _a3;
    function checkReportMissingProp(cxt, prop) {
      const { gen, data: data2, it } = cxt;
      gen.if(noPropertyInData(gen, data2, prop, it.opts.ownProperties), function() {
        cxt.setParams({ missingProperty: (0, codegen_1._)(_a3 || (_a3 = __template(["", ""])), prop) }, true);
        cxt.error();
      });
    }
    exports.checkReportMissingProp = checkReportMissingProp;
    var _b;
    function checkMissingProp({ gen, data: data2, it: { opts } }, properties2, missing2) {
      return (0, codegen_1.or)(...properties2.map(function(prop) {
        return (0, codegen_1.and)(noPropertyInData(gen, data2, prop, opts.ownProperties), (0, codegen_1._)(_b || (_b = __template(["", " = ", ""])), missing2, prop));
      }));
    }
    exports.checkMissingProp = checkMissingProp;
    function reportMissingProp(cxt, missing2) {
      cxt.setParams({ missingProperty: missing2 }, true);
      cxt.error();
    }
    exports.reportMissingProp = reportMissingProp;
    var _c;
    function hasPropFunc(gen) {
      return gen.scopeValue("func", {
        // eslint-disable-next-line @typescript-eslint/unbound-method
        ref: Object.prototype.hasOwnProperty,
        code: (0, codegen_1._)(_c || (_c = __template(["Object.prototype.hasOwnProperty"])))
      });
    }
    exports.hasPropFunc = hasPropFunc;
    var _d;
    function isOwnProperty(gen, data2, property2) {
      return (0, codegen_1._)(_d || (_d = __template(["", ".call(", ", ", ")"])), hasPropFunc(gen), data2, property2);
    }
    exports.isOwnProperty = isOwnProperty;
    var _e, _f;
    function propertyInData(gen, data2, property2, ownProperties) {
      const cond = (0, codegen_1._)(_e || (_e = __template(["", "", " !== undefined"])), data2, (0, codegen_1.getProperty)(property2));
      return ownProperties ? (0, codegen_1._)(_f || (_f = __template(["", " && ", ""])), cond, isOwnProperty(gen, data2, property2)) : cond;
    }
    exports.propertyInData = propertyInData;
    var _g;
    function noPropertyInData(gen, data2, property2, ownProperties) {
      const cond = (0, codegen_1._)(_g || (_g = __template(["", "", " === undefined"])), data2, (0, codegen_1.getProperty)(property2));
      return ownProperties ? (0, codegen_1.or)(cond, (0, codegen_1.not)(isOwnProperty(gen, data2, property2))) : cond;
    }
    exports.noPropertyInData = noPropertyInData;
    function allSchemaProperties(schemaMap) {
      return schemaMap ? Object.keys(schemaMap).filter(function(p) {
        return p !== "__proto__";
      }) : [];
    }
    exports.allSchemaProperties = allSchemaProperties;
    function schemaProperties(it, schemaMap) {
      return allSchemaProperties(schemaMap).filter(function(p) {
        return !(0, util_1.alwaysValidSchema)(it, schemaMap[p]);
      });
    }
    exports.schemaProperties = schemaProperties;
    var _h, _i, _j, _k;
    function callValidateCode({ schemaCode, data: data2, it: { gen, topSchemaRef, schemaPath, errorPath }, it }, func, context3, passSchema) {
      const dataAndSchema = passSchema ? (0, codegen_1._)(_h || (_h = __template(["", ", ", ", ", "", ""])), schemaCode, data2, topSchemaRef, schemaPath) : data2;
      const valCxt = [
        [names_1.default.instancePath, (0, codegen_1.strConcat)(names_1.default.instancePath, errorPath)],
        [names_1.default.parentData, it.parentData],
        [names_1.default.parentDataProperty, it.parentDataProperty],
        [names_1.default.rootData, names_1.default.rootData]
      ];
      if (it.opts.dynamicRef)
        valCxt.push([names_1.default.dynamicAnchors, names_1.default.dynamicAnchors]);
      const args = (0, codegen_1._)(_i || (_i = __template(["", ", ", ""])), dataAndSchema, gen.object(...valCxt));
      return context3 !== codegen_1.nil ? (0, codegen_1._)(_j || (_j = __template(["", ".call(", ", ", ")"])), func, context3, args) : (0, codegen_1._)(_k || (_k = __template(["", "(", ")"])), func, args);
    }
    exports.callValidateCode = callValidateCode;
    var _l;
    var newRegExp = (0, codegen_1._)(_l || (_l = __template(["new RegExp"])));
    var _m;
    function usePattern({ gen, it: { opts } }, pattern) {
      const u = opts.unicodeRegExp ? "u" : "";
      const { regExp } = opts.code;
      const rx = regExp(pattern, u);
      return gen.scopeValue("pattern", {
        key: rx.toString(),
        ref: rx,
        code: (0, codegen_1._)(_m || (_m = __template(["", "(", ", ", ")"])), regExp.code === "new RegExp" ? newRegExp : (0, util_2.useFunc)(gen, regExp), pattern, u)
      });
    }
    exports.usePattern = usePattern;
    var _n;
    function validateArray(cxt) {
      const { gen, data: data2, keyword, it } = cxt;
      const valid = gen.name("valid");
      if (it.allErrors) {
        const validArr = gen.let("valid", true);
        validateItems(function() {
          return gen.assign(validArr, false);
        });
        return validArr;
      }
      gen.var(valid, true);
      validateItems(function() {
        return gen.break();
      });
      return valid;
      function validateItems(notValid) {
        const len = gen.const("len", (0, codegen_1._)(_n || (_n = __template(["", ".length"])), data2));
        gen.forRange("i", 0, len, function(i) {
          cxt.subschema({
            keyword,
            dataProp: i,
            dataPropType: util_1.Type.Num
          }, valid);
          gen.if((0, codegen_1.not)(valid), notValid);
        });
      }
    }
    exports.validateArray = validateArray;
    var _o;
    function validateUnion(cxt) {
      const { gen, schema: schema3, keyword, it } = cxt;
      if (!Array.isArray(schema3))
        throw new Error("ajv implementation error");
      const alwaysValid = schema3.some(function(sch) {
        return (0, util_1.alwaysValidSchema)(it, sch);
      });
      if (alwaysValid && !it.opts.unevaluated)
        return;
      const valid = gen.let("valid", false);
      const schValid = gen.name("_valid");
      gen.block(function() {
        return schema3.forEach(function(_sch, i) {
          const schCxt = cxt.subschema({
            keyword,
            schemaProp: i,
            compositeRule: true
          }, schValid);
          gen.assign(valid, (0, codegen_1._)(_o || (_o = __template(["", " || ", ""])), valid, schValid));
          const merged = cxt.mergeValidEvaluated(schCxt, schValid);
          if (!merged)
            gen.if((0, codegen_1.not)(valid));
        });
      });
      cxt.result(valid, function() {
        return cxt.reset();
      }, function() {
        return cxt.error(true);
      });
    }
    exports.validateUnion = validateUnion;
  }
});
export { require_code2 };
