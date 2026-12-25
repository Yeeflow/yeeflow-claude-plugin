import "./chunk-2EXJRL3T-part12.js";
import { __commonJS, __template } from "./chunk-2EXJRL3T-part0.js";
import { require_codegen } from "./chunk-2EXJRL3T-part3-ajv-dist-compile-codegen-index.js";
import { require_names } from "./chunk-2EXJRL3T-part5-ajv-dist-compile-names.js";
import { require_code2 } from "./chunk-2EXJRL3T-part12.js";
import { require_errors } from "./chunk-2EXJRL3T-part6-ajv-dist-compile-errors.js";


// node_modules/ajv/dist/compile/validate/keyword.js
var require_keyword = __commonJS({
  "node_modules/ajv/dist/compile/validate/keyword.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateKeywordUsage = exports.validSchemaType = exports.funcKeywordCode = exports.macroKeywordCode = void 0;
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var code_1 = require_code2();
    var errors_1 = require_errors();
    function macroKeywordCode(cxt, def) {
      const { gen, keyword, schema: schema3, parentSchema, it } = cxt;
      const macroSchema = def.macro.call(it.self, schema3, parentSchema, it);
      const schemaRef = useKeyword(gen, keyword, macroSchema);
      if (it.opts.validateSchema !== false)
        it.self.validateSchema(macroSchema, true);
      const valid = gen.name("valid");
      cxt.subschema({
        schema: macroSchema,
        schemaPath: codegen_1.nil,
        errSchemaPath: "".concat(it.errSchemaPath, "/").concat(keyword),
        topSchemaRef: schemaRef,
        compositeRule: true
      }, valid);
      cxt.pass(valid, function() {
        return cxt.error(true);
      });
    }
    exports.macroKeywordCode = macroKeywordCode;
    var _a3, _b, _c, _d, _e, _f;
    function funcKeywordCode(cxt, def) {
      var _a4;
      const { gen, keyword, schema: schema3, parentSchema, $data, it } = cxt;
      checkAsyncKeyword(it, def);
      const validate2 = !$data && def.compile ? def.compile.call(it.self, schema3, parentSchema, it) : def.validate;
      const validateRef = useKeyword(gen, keyword, validate2);
      const valid = gen.let("valid");
      cxt.block$data(valid, validateKeyword);
      cxt.ok((_a4 = def.valid) !== null && _a4 !== void 0 ? _a4 : valid);
      function validateKeyword() {
        if (def.errors === false) {
          assignValid();
          if (def.modifying)
            modifyData(cxt);
          reportErrs(function() {
            return cxt.error();
          });
        } else {
          const ruleErrs = def.async ? validateAsync() : validateSync();
          if (def.modifying)
            modifyData(cxt);
          reportErrs(function() {
            return addErrs(cxt, ruleErrs);
          });
        }
      }
      function validateAsync() {
        const ruleErrs = gen.let("ruleErrs", null);
        gen.try(function() {
          return assignValid((0, codegen_1._)(_a3 || (_a3 = __template(["await "]))));
        }, function(e) {
          return gen.assign(valid, false).if((0, codegen_1._)(_b || (_b = __template(["", " instanceof ", ""])), e, it.ValidationError), function() {
            return gen.assign(ruleErrs, (0, codegen_1._)(_c || (_c = __template(["", ".errors"])), e));
          }, function() {
            return gen.throw(e);
          });
        });
        return ruleErrs;
      }
      function validateSync() {
        const validateErrs = (0, codegen_1._)(_d || (_d = __template(["", ".errors"])), validateRef);
        gen.assign(validateErrs, null);
        assignValid(codegen_1.nil);
        return validateErrs;
      }
      function assignValid(_await = def.async ? (0, codegen_1._)(_e || (_e = __template(["await "]))) : codegen_1.nil) {
        const passCxt = it.opts.passContext ? names_1.default.this : names_1.default.self;
        const passSchema = !("compile" in def && !$data || def.schema === false);
        gen.assign(valid, (0, codegen_1._)(_f || (_f = __template(["", "", ""])), _await, (0, code_1.callValidateCode)(cxt, validateRef, passCxt, passSchema)), def.modifying);
      }
      function reportErrs(errors) {
        var _a5;
        gen.if((0, codegen_1.not)((_a5 = def.valid) !== null && _a5 !== void 0 ? _a5 : valid), errors);
      }
    }
    exports.funcKeywordCode = funcKeywordCode;
    var _g;
    function modifyData(cxt) {
      const { gen, data: data2, it } = cxt;
      gen.if(it.parentData, function() {
        return gen.assign(data2, (0, codegen_1._)(_g || (_g = __template(["", "[", "]"])), it.parentData, it.parentDataProperty));
      });
    }
    var _h, _i, _j;
    function addErrs(cxt, errs) {
      const { gen } = cxt;
      gen.if((0, codegen_1._)(_h || (_h = __template(["Array.isArray(", ")"])), errs), function() {
        gen.assign(names_1.default.vErrors, (0, codegen_1._)(_i || (_i = __template(["", " === null ? ", " : ", ".concat(", ")"])), names_1.default.vErrors, errs, names_1.default.vErrors, errs)).assign(names_1.default.errors, (0, codegen_1._)(_j || (_j = __template(["", ".length"])), names_1.default.vErrors));
        (0, errors_1.extendErrors)(cxt);
      }, function() {
        return cxt.error();
      });
    }
    function checkAsyncKeyword({ schemaEnv }, def) {
      if (def.async && !schemaEnv.$async)
        throw new Error("async keyword in sync schema");
    }
    function useKeyword(gen, keyword, result2) {
      if (result2 === void 0)
        throw new Error('keyword "'.concat(keyword, '" failed to compile'));
      return gen.scopeValue("keyword", typeof result2 == "function" ? { ref: result2 } : { ref: result2, code: (0, codegen_1.stringify)(result2) });
    }
    function validSchemaType(schema3, schemaType, allowUndefined = false) {
      return !schemaType.length || schemaType.some(function(st) {
        return st === "array" ? Array.isArray(schema3) : st === "object" ? schema3 && typeof schema3 == "object" && !Array.isArray(schema3) : typeof schema3 == st || allowUndefined && typeof schema3 == "undefined";
      });
    }
    exports.validSchemaType = validSchemaType;
    function validateKeywordUsage({ schema: schema3, opts, self, errSchemaPath }, def, keyword) {
      if (Array.isArray(def.keyword) ? !def.keyword.includes(keyword) : def.keyword !== keyword) {
        throw new Error("ajv implementation error");
      }
      const deps = def.dependencies;
      if (deps === null || deps === void 0 ? void 0 : deps.some(function(kwd) {
        return !Object.prototype.hasOwnProperty.call(schema3, kwd);
      })) {
        throw new Error("parent schema must have dependencies of ".concat(keyword, ": ").concat(deps.join(",")));
      }
      if (def.validateSchema) {
        const valid = def.validateSchema(schema3[keyword]);
        if (!valid) {
          const msg = 'keyword "'.concat(keyword, '" value is invalid at path "').concat(errSchemaPath, '": ') + self.errorsText(def.validateSchema.errors);
          if (opts.validateSchema === "log")
            self.logger.error(msg);
          else
            throw new Error(msg);
        }
      }
    }
    exports.validateKeywordUsage = validateKeywordUsage;
  }
});
export { require_keyword };
