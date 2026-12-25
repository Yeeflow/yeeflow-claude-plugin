import "./chunk-O6GIJIIM-part5-ajv-dist-compile-names.js";
import { __commonJS, __template } from "./chunk-O6GIJIIM-part0.js";
import { require_codegen } from "./chunk-O6GIJIIM-part3-ajv-dist-compile-codegen-index.js";
import { require_util } from "./chunk-O6GIJIIM-part4-ajv-dist-compile-util.js";
import { require_names } from "./chunk-O6GIJIIM-part5-ajv-dist-compile-names.js";


// node_modules/ajv/dist/compile/errors.js
var require_errors = __commonJS({
  "node_modules/ajv/dist/compile/errors.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.extendErrors = exports.resetErrorsCount = exports.reportExtraError = exports.reportError = exports.keyword$DataError = exports.keywordError = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var names_1 = require_names();
    var _a3;
    exports.keywordError = {
      message: function({ keyword }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(['must pass "', '" keyword validation'])), keyword);
      }
    };
    var _b, _c;
    exports.keyword$DataError = {
      message: function({ keyword, schemaType }) {
        return schemaType ? (0, codegen_1.str)(_b || (_b = __template(['"', '" keyword must be ', " ($data)"])), keyword, schemaType) : (0, codegen_1.str)(_c || (_c = __template(['"', '" keyword is invalid ($data)'])), keyword);
      }
    };
    var _d;
    function reportError(cxt, error2 = exports.keywordError, errorPaths, overrideAllErrors) {
      const { it } = cxt;
      const { gen, compositeRule, allErrors } = it;
      const errObj = errorObjectCode(cxt, error2, errorPaths);
      if (overrideAllErrors !== null && overrideAllErrors !== void 0 ? overrideAllErrors : compositeRule || allErrors) {
        addError(gen, errObj);
      } else {
        returnErrors(it, (0, codegen_1._)(_d || (_d = __template(["[", "]"])), errObj));
      }
    }
    exports.reportError = reportError;
    function reportExtraError(cxt, error2 = exports.keywordError, errorPaths) {
      const { it } = cxt;
      const { gen, compositeRule, allErrors } = it;
      const errObj = errorObjectCode(cxt, error2, errorPaths);
      addError(gen, errObj);
      if (!(compositeRule || allErrors)) {
        returnErrors(it, names_1.default.vErrors);
      }
    }
    exports.reportExtraError = reportExtraError;
    var _e, _f;
    function resetErrorsCount(gen, errsCount) {
      gen.assign(names_1.default.errors, errsCount);
      gen.if((0, codegen_1._)(_e || (_e = __template(["", " !== null"])), names_1.default.vErrors), function() {
        return gen.if(errsCount, function() {
          return gen.assign((0, codegen_1._)(_f || (_f = __template(["", ".length"])), names_1.default.vErrors), errsCount);
        }, function() {
          return gen.assign(names_1.default.vErrors, null);
        });
      });
    }
    exports.resetErrorsCount = resetErrorsCount;
    var _g, _h, _i, _j, _k, _l, _m;
    function extendErrors({ gen, keyword, schemaValue: schemaValue2, data: data2, errsCount, it }) {
      if (errsCount === void 0)
        throw new Error("ajv implementation error");
      const err = gen.name("err");
      gen.forRange("i", errsCount, names_1.default.errors, function(i) {
        gen.const(err, (0, codegen_1._)(_g || (_g = __template(["", "[", "]"])), names_1.default.vErrors, i));
        gen.if((0, codegen_1._)(_h || (_h = __template(["", ".instancePath === undefined"])), err), function() {
          return gen.assign((0, codegen_1._)(_i || (_i = __template(["", ".instancePath"])), err), (0, codegen_1.strConcat)(names_1.default.instancePath, it.errorPath));
        });
        gen.assign((0, codegen_1._)(_j || (_j = __template(["", ".schemaPath"])), err), (0, codegen_1.str)(_k || (_k = __template(["", "/", ""])), it.errSchemaPath, keyword));
        if (it.opts.verbose) {
          gen.assign((0, codegen_1._)(_l || (_l = __template(["", ".schema"])), err), schemaValue2);
          gen.assign((0, codegen_1._)(_m || (_m = __template(["", ".data"])), err), data2);
        }
      });
    }
    exports.extendErrors = extendErrors;
    var _n, _o, _p, _q;
    function addError(gen, errObj) {
      const err = gen.const("err", errObj);
      gen.if((0, codegen_1._)(_n || (_n = __template(["", " === null"])), names_1.default.vErrors), function() {
        return gen.assign(names_1.default.vErrors, (0, codegen_1._)(_o || (_o = __template(["[", "]"])), err));
      }, (0, codegen_1._)(_p || (_p = __template(["", ".push(", ")"])), names_1.default.vErrors, err));
      gen.code((0, codegen_1._)(_q || (_q = __template(["", "++"])), names_1.default.errors));
    }
    var _r, _s;
    function returnErrors(it, errs) {
      const { gen, validateName, schemaEnv } = it;
      if (schemaEnv.$async) {
        gen.throw((0, codegen_1._)(_r || (_r = __template(["new ", "(", ")"])), it.ValidationError, errs));
      } else {
        gen.assign((0, codegen_1._)(_s || (_s = __template(["", ".errors"])), validateName), errs);
        gen.return(false);
      }
    }
    var E = {
      keyword: new codegen_1.Name("keyword"),
      schemaPath: new codegen_1.Name("schemaPath"),
      // also used in JTD errors
      params: new codegen_1.Name("params"),
      propertyName: new codegen_1.Name("propertyName"),
      message: new codegen_1.Name("message"),
      schema: new codegen_1.Name("schema"),
      parentSchema: new codegen_1.Name("parentSchema")
    };
    var _t;
    function errorObjectCode(cxt, error2, errorPaths) {
      const { createErrors } = cxt.it;
      if (createErrors === false)
        return (0, codegen_1._)(_t || (_t = __template(["{}"])));
      return errorObject(cxt, error2, errorPaths);
    }
    function errorObject(cxt, error2, errorPaths = {}) {
      const { gen, it } = cxt;
      const keyValues = [
        errorInstancePath(it, errorPaths),
        errorSchemaPath(cxt, errorPaths)
      ];
      extraErrorProps(cxt, error2, keyValues);
      return gen.object(...keyValues);
    }
    var _u;
    function errorInstancePath({ errorPath }, { instancePath }) {
      const instPath = instancePath ? (0, codegen_1.str)(_u || (_u = __template(["", "", ""])), errorPath, (0, util_1.getErrorPath)(instancePath, util_1.Type.Str)) : errorPath;
      return [names_1.default.instancePath, (0, codegen_1.strConcat)(names_1.default.instancePath, instPath)];
    }
    var _v, _w;
    function errorSchemaPath({ keyword, it: { errSchemaPath } }, { schemaPath, parentSchema }) {
      let schPath = parentSchema ? errSchemaPath : (0, codegen_1.str)(_v || (_v = __template(["", "/", ""])), errSchemaPath, keyword);
      if (schemaPath) {
        schPath = (0, codegen_1.str)(_w || (_w = __template(["", "", ""])), schPath, (0, util_1.getErrorPath)(schemaPath, util_1.Type.Str));
      }
      return [E.schemaPath, schPath];
    }
    var _x, _y;
    function extraErrorProps(cxt, { params, message }, keyValues) {
      const { keyword, data: data2, schemaValue: schemaValue2, it } = cxt;
      const { opts, propertyName: propertyName2, topSchemaRef, schemaPath } = it;
      keyValues.push([E.keyword, keyword], [E.params, typeof params == "function" ? params(cxt) : params || (0, codegen_1._)(_x || (_x = __template(["{}"])))]);
      if (opts.messages) {
        keyValues.push([E.message, typeof message == "function" ? message(cxt) : message]);
      }
      if (opts.verbose) {
        keyValues.push([E.schema, schemaValue2], [E.parentSchema, (0, codegen_1._)(_y || (_y = __template(["", "", ""])), topSchemaRef, schemaPath)], [names_1.default.data, data2]);
      }
      if (propertyName2)
        keyValues.push([E.propertyName, propertyName2]);
    }
  }
});
export { require_errors };
