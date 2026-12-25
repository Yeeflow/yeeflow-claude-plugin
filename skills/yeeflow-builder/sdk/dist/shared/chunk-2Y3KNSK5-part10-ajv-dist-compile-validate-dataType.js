import "./chunk-2Y3KNSK5-part9-ajv-dist-compile-validate-applicability.js";
import { __commonJS, __template } from "./chunk-2Y3KNSK5-part0.js";
import { require_rules } from "./chunk-2Y3KNSK5-part8-ajv-dist-compile-rules.js";
import { require_applicability } from "./chunk-2Y3KNSK5-part9-ajv-dist-compile-validate-applicability.js";
import { require_errors } from "./chunk-2Y3KNSK5-part6-ajv-dist-compile-errors.js";
import { require_codegen } from "./chunk-2Y3KNSK5-part3-ajv-dist-compile-codegen-index.js";
import { require_util } from "./chunk-2Y3KNSK5-part4-ajv-dist-compile-util.js";


// node_modules/ajv/dist/compile/validate/dataType.js
var require_dataType = __commonJS({
  "node_modules/ajv/dist/compile/validate/dataType.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.reportTypeError = exports.checkDataTypes = exports.checkDataType = exports.coerceAndCheckDataType = exports.getJSONTypes = exports.getSchemaTypes = exports.DataType = void 0;
    var rules_1 = require_rules();
    var applicability_1 = require_applicability();
    var errors_1 = require_errors();
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var DataType;
    (function(DataType2) {
      DataType2[DataType2["Correct"] = 0] = "Correct";
      DataType2[DataType2["Wrong"] = 1] = "Wrong";
    })(DataType || (exports.DataType = DataType = {}));
    function getSchemaTypes(schema3) {
      const types2 = getJSONTypes(schema3.type);
      const hasNull = types2.includes("null");
      if (hasNull) {
        if (schema3.nullable === false)
          throw new Error("type: null contradicts nullable: false");
      } else {
        if (!types2.length && schema3.nullable !== void 0) {
          throw new Error('"nullable" cannot be used without "type"');
        }
        if (schema3.nullable === true)
          types2.push("null");
      }
      return types2;
    }
    exports.getSchemaTypes = getSchemaTypes;
    function getJSONTypes(ts) {
      const types2 = Array.isArray(ts) ? ts : ts ? [ts] : [];
      if (types2.every(rules_1.isJSONType))
        return types2;
      throw new Error("type must be JSONType or JSONType[]: " + types2.join(","));
    }
    exports.getJSONTypes = getJSONTypes;
    function coerceAndCheckDataType(it, types2) {
      const { gen, data: data2, opts } = it;
      const coerceTo = coerceToTypes(types2, opts.coerceTypes);
      const checkTypes = types2.length > 0 && !(coerceTo.length === 0 && types2.length === 1 && (0, applicability_1.schemaHasRulesForType)(it, types2[0]));
      if (checkTypes) {
        const wrongType = checkDataTypes(types2, data2, opts.strictNumbers, DataType.Wrong);
        gen.if(wrongType, function() {
          if (coerceTo.length)
            coerceData(it, types2, coerceTo);
          else
            reportTypeError(it);
        });
      }
      return checkTypes;
    }
    exports.coerceAndCheckDataType = coerceAndCheckDataType;
    var COERCIBLE = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
    function coerceToTypes(types2, coerceTypes) {
      return coerceTypes ? types2.filter(function(t) {
        return COERCIBLE.has(t) || coerceTypes === "array" && t === "array";
      }) : [];
    }
    var _a3, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t;
    function coerceData(it, types2, coerceTo) {
      const { gen, data: data2, opts } = it;
      const dataType = gen.let("dataType", (0, codegen_1._)(_a3 || (_a3 = __template(["typeof ", ""])), data2));
      const coerced = gen.let("coerced", (0, codegen_1._)(_b || (_b = __template(["undefined"]))));
      if (opts.coerceTypes === "array") {
        gen.if((0, codegen_1._)(_c || (_c = __template(["", " == 'object' && Array.isArray(", ") && ", ".length == 1"])), dataType, data2, data2), function() {
          return gen.assign(data2, (0, codegen_1._)(_d || (_d = __template(["", "[0]"])), data2)).assign(dataType, (0, codegen_1._)(_e || (_e = __template(["typeof ", ""])), data2)).if(checkDataTypes(types2, data2, opts.strictNumbers), function() {
            return gen.assign(coerced, data2);
          });
        });
      }
      gen.if((0, codegen_1._)(_f || (_f = __template(["", " !== undefined"])), coerced));
      for (const t of coerceTo) {
        if (COERCIBLE.has(t) || t === "array" && opts.coerceTypes === "array") {
          coerceSpecificType(t);
        }
      }
      gen.else();
      reportTypeError(it);
      gen.endIf();
      gen.if((0, codegen_1._)(_g || (_g = __template(["", " !== undefined"])), coerced), function() {
        gen.assign(data2, coerced);
        assignParentData(it, coerced);
      });
      function coerceSpecificType(t) {
        switch (t) {
          case "string":
            gen.elseIf((0, codegen_1._)(_h || (_h = __template(["", ' == "number" || ', ' == "boolean"'])), dataType, dataType)).assign(coerced, (0, codegen_1._)(_i || (_i = __template(['"" + ', ""])), data2)).elseIf((0, codegen_1._)(_j || (_j = __template(["", " === null"])), data2)).assign(coerced, (0, codegen_1._)(_k || (_k = __template(['""']))));
            return;
          case "number":
            gen.elseIf((0, codegen_1._)(_l || (_l = __template(["", ' == "boolean" || ', " === null\n              || (", ' == "string" && ', " && ", " == +", ")"])), dataType, data2, dataType, data2, data2, data2)).assign(coerced, (0, codegen_1._)(_m || (_m = __template(["+", ""])), data2));
            return;
          case "integer":
            gen.elseIf((0, codegen_1._)(_n || (_n = __template(["", ' === "boolean" || ', " === null\n              || (", ' === "string" && ', " && ", " == +", " && !(", " % 1))"])), dataType, data2, dataType, data2, data2, data2, data2)).assign(coerced, (0, codegen_1._)(_o || (_o = __template(["+", ""])), data2));
            return;
          case "boolean":
            gen.elseIf((0, codegen_1._)(_p || (_p = __template(["", ' === "false" || ', " === 0 || ", " === null"])), data2, data2, data2)).assign(coerced, false).elseIf((0, codegen_1._)(_q || (_q = __template(["", ' === "true" || ', " === 1"])), data2, data2)).assign(coerced, true);
            return;
          case "null":
            gen.elseIf((0, codegen_1._)(_r || (_r = __template(["", ' === "" || ', " === 0 || ", " === false"])), data2, data2, data2));
            gen.assign(coerced, null);
            return;
          case "array":
            gen.elseIf((0, codegen_1._)(_s || (_s = __template(["", ' === "string" || ', ' === "number"\n              || ', ' === "boolean" || ', " === null"])), dataType, dataType, dataType, data2)).assign(coerced, (0, codegen_1._)(_t || (_t = __template(["[", "]"])), data2));
        }
      }
    }
    var _u, _v;
    function assignParentData({ gen, parentData, parentDataProperty }, expr) {
      gen.if((0, codegen_1._)(_u || (_u = __template(["", " !== undefined"])), parentData), function() {
        return gen.assign((0, codegen_1._)(_v || (_v = __template(["", "[", "]"])), parentData, parentDataProperty), expr);
      });
    }
    var _w, _x, _y, _z, _A, _B, _C;
    function checkDataType(dataType, data2, strictNums, correct = DataType.Correct) {
      const EQ = correct === DataType.Correct ? codegen_1.operators.EQ : codegen_1.operators.NEQ;
      let cond;
      switch (dataType) {
        case "null":
          return (0, codegen_1._)(_w || (_w = __template(["", " ", " null"])), data2, EQ);
        case "array":
          cond = (0, codegen_1._)(_x || (_x = __template(["Array.isArray(", ")"])), data2);
          break;
        case "object":
          cond = (0, codegen_1._)(_y || (_y = __template(["", " && typeof ", ' == "object" && !Array.isArray(', ")"])), data2, data2, data2);
          break;
        case "integer":
          cond = numCond((0, codegen_1._)(_z || (_z = __template(["!(", " % 1) && !isNaN(", ")"])), data2, data2));
          break;
        case "number":
          cond = numCond();
          break;
        default:
          return (0, codegen_1._)(_A || (_A = __template(["typeof ", " ", " ", ""])), data2, EQ, dataType);
      }
      return correct === DataType.Correct ? cond : (0, codegen_1.not)(cond);
      function numCond(_cond = codegen_1.nil) {
        return (0, codegen_1.and)((0, codegen_1._)(_B || (_B = __template(["typeof ", ' == "number"'])), data2), _cond, strictNums ? (0, codegen_1._)(_C || (_C = __template(["isFinite(", ")"])), data2) : codegen_1.nil);
      }
    }
    exports.checkDataType = checkDataType;
    var _D, _E;
    function checkDataTypes(dataTypes, data2, strictNums, correct) {
      if (dataTypes.length === 1) {
        return checkDataType(dataTypes[0], data2, strictNums, correct);
      }
      let cond;
      const types2 = (0, util_1.toHash)(dataTypes);
      if (types2.array && types2.object) {
        const notObj = (0, codegen_1._)(_D || (_D = __template(["typeof ", ' != "object"'])), data2);
        cond = types2.null ? notObj : (0, codegen_1._)(_E || (_E = __template(["!", " || ", ""])), data2, notObj);
        delete types2.null;
        delete types2.array;
        delete types2.object;
      } else {
        cond = codegen_1.nil;
      }
      if (types2.number)
        delete types2.integer;
      for (const t in types2)
        cond = (0, codegen_1.and)(cond, checkDataType(t, data2, strictNums, correct));
      return cond;
    }
    exports.checkDataTypes = checkDataTypes;
    var _F, _G;
    var typeError = {
      message: function({ schema: schema3 }) {
        return "must be ".concat(schema3);
      },
      params: function({ schema: schema3, schemaValue: schemaValue2 }) {
        return typeof schema3 == "string" ? (0, codegen_1._)(_F || (_F = __template(["{type: ", "}"])), schema3) : (0, codegen_1._)(_G || (_G = __template(["{type: ", "}"])), schemaValue2);
      }
    };
    function reportTypeError(it) {
      const cxt = getTypeErrorContext(it);
      (0, errors_1.reportError)(cxt, typeError);
    }
    exports.reportTypeError = reportTypeError;
    function getTypeErrorContext(it) {
      const { gen, data: data2, schema: schema3 } = it;
      const schemaCode = (0, util_1.schemaRefOrVal)(it, schema3, "type");
      return {
        gen,
        keyword: "type",
        data: data2,
        schema: schema3.type,
        schemaCode,
        schemaValue: schemaCode,
        parentSchema: schema3,
        params: {},
        it
      };
    }
  }
});
export { require_dataType };
