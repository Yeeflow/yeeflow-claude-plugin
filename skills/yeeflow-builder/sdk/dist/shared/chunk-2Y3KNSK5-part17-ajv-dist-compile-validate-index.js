import "./chunk-2Y3KNSK5-part16-ajv-dist-compile-resolve.js";
import { __commonJS, __template } from "./chunk-2Y3KNSK5-part0.js";
import { require_boolSchema } from "./chunk-2Y3KNSK5-part7-ajv-dist-compile-validate-boolSchema.js";
import { require_dataType } from "./chunk-2Y3KNSK5-part10-ajv-dist-compile-validate-dataType.js";
import { require_applicability } from "./chunk-2Y3KNSK5-part9-ajv-dist-compile-validate-applicability.js";
import { require_defaults } from "./chunk-2Y3KNSK5-part11-ajv-dist-compile-validate-defaults.js";
import { require_keyword } from "./chunk-2Y3KNSK5-part13-ajv-dist-compile-validate-keyword.js";
import { require_subschema } from "./chunk-2Y3KNSK5-part14-ajv-dist-compile-validate-subschema.js";
import { require_codegen } from "./chunk-2Y3KNSK5-part3-ajv-dist-compile-codegen-index.js";
import { require_names } from "./chunk-2Y3KNSK5-part5-ajv-dist-compile-names.js";
import { require_resolve } from "./chunk-2Y3KNSK5-part16-ajv-dist-compile-resolve.js";
import { require_util } from "./chunk-2Y3KNSK5-part4-ajv-dist-compile-util.js";
import { require_errors } from "./chunk-2Y3KNSK5-part6-ajv-dist-compile-errors.js";


// node_modules/ajv/dist/compile/validate/index.js
var require_validate = __commonJS({
  "node_modules/ajv/dist/compile/validate/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.getData = exports.KeywordCxt = exports.validateFunctionCode = void 0;
    var boolSchema_1 = require_boolSchema();
    var dataType_1 = require_dataType();
    var applicability_1 = require_applicability();
    var dataType_2 = require_dataType();
    var defaults_1 = require_defaults();
    var keyword_1 = require_keyword();
    var subschema_1 = require_subschema();
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var resolve_1 = require_resolve();
    var util_1 = require_util();
    var errors_1 = require_errors();
    function validateFunctionCode(it) {
      if (isSchemaObj(it)) {
        checkKeywords(it);
        if (schemaCxtHasRules(it)) {
          topSchemaObjCode(it);
          return;
        }
      }
      validateFunction(it, function() {
        return (0, boolSchema_1.topBoolOrEmptySchema)(it);
      });
    }
    exports.validateFunctionCode = validateFunctionCode;
    var _a3, _b, _c;
    function validateFunction({ gen, validateName, schema: schema3, schemaEnv, opts }, body) {
      if (opts.code.es5) {
        gen.func(validateName, (0, codegen_1._)(_a3 || (_a3 = __template(["", ", ", ""])), names_1.default.data, names_1.default.valCxt), schemaEnv.$async, function() {
          gen.code((0, codegen_1._)(_b || (_b = __template(['"use strict"; ', ""])), funcSourceUrl(schema3, opts)));
          destructureValCxtES5(gen, opts);
          gen.code(body);
        });
      } else {
        gen.func(validateName, (0, codegen_1._)(_c || (_c = __template(["", ", ", ""])), names_1.default.data, destructureValCxt(opts)), schemaEnv.$async, function() {
          return gen.code(funcSourceUrl(schema3, opts)).code(body);
        });
      }
    }
    var _d, _e;
    function destructureValCxt(opts) {
      return (0, codegen_1._)(_e || (_e = __template(["{", '="", ', ", ", ", ", "=", "", "}={}"])), names_1.default.instancePath, names_1.default.parentData, names_1.default.parentDataProperty, names_1.default.rootData, names_1.default.data, opts.dynamicRef ? (0, codegen_1._)(_d || (_d = __template([", ", "={}"])), names_1.default.dynamicAnchors) : codegen_1.nil);
    }
    var _f, _g, _h, _i, _j, _k, _l, _m, _n;
    function destructureValCxtES5(gen, opts) {
      gen.if(names_1.default.valCxt, function() {
        gen.var(names_1.default.instancePath, (0, codegen_1._)(_f || (_f = __template(["", ".", ""])), names_1.default.valCxt, names_1.default.instancePath));
        gen.var(names_1.default.parentData, (0, codegen_1._)(_g || (_g = __template(["", ".", ""])), names_1.default.valCxt, names_1.default.parentData));
        gen.var(names_1.default.parentDataProperty, (0, codegen_1._)(_h || (_h = __template(["", ".", ""])), names_1.default.valCxt, names_1.default.parentDataProperty));
        gen.var(names_1.default.rootData, (0, codegen_1._)(_i || (_i = __template(["", ".", ""])), names_1.default.valCxt, names_1.default.rootData));
        if (opts.dynamicRef)
          gen.var(names_1.default.dynamicAnchors, (0, codegen_1._)(_j || (_j = __template(["", ".", ""])), names_1.default.valCxt, names_1.default.dynamicAnchors));
      }, function() {
        gen.var(names_1.default.instancePath, (0, codegen_1._)(_k || (_k = __template(['""']))));
        gen.var(names_1.default.parentData, (0, codegen_1._)(_l || (_l = __template(["undefined"]))));
        gen.var(names_1.default.parentDataProperty, (0, codegen_1._)(_m || (_m = __template(["undefined"]))));
        gen.var(names_1.default.rootData, names_1.default.data);
        if (opts.dynamicRef)
          gen.var(names_1.default.dynamicAnchors, (0, codegen_1._)(_n || (_n = __template(["{}"]))));
      });
    }
    function topSchemaObjCode(it) {
      const { schema: schema3, opts, gen } = it;
      validateFunction(it, function() {
        if (opts.$comment && schema3.$comment)
          commentKeyword(it);
        checkNoDefault(it);
        gen.let(names_1.default.vErrors, null);
        gen.let(names_1.default.errors, 0);
        if (opts.unevaluated)
          resetEvaluated(it);
        typeAndKeywords(it);
        returnResults(it);
      });
      return;
    }
    var _o, _p, _q, _r, _s, _t, _u;
    function resetEvaluated(it) {
      const { gen, validateName } = it;
      it.evaluated = gen.const("evaluated", (0, codegen_1._)(_o || (_o = __template(["", ".evaluated"])), validateName));
      gen.if((0, codegen_1._)(_p || (_p = __template(["", ".dynamicProps"])), it.evaluated), function() {
        return gen.assign((0, codegen_1._)(_q || (_q = __template(["", ".props"])), it.evaluated), (0, codegen_1._)(_r || (_r = __template(["undefined"]))));
      });
      gen.if((0, codegen_1._)(_s || (_s = __template(["", ".dynamicItems"])), it.evaluated), function() {
        return gen.assign((0, codegen_1._)(_t || (_t = __template(["", ".items"])), it.evaluated), (0, codegen_1._)(_u || (_u = __template(["undefined"]))));
      });
    }
    var _v;
    function funcSourceUrl(schema3, opts) {
      const schId = typeof schema3 == "object" && schema3[opts.schemaId];
      return schId && (opts.code.source || opts.code.process) ? (0, codegen_1._)(_v || (_v = __template(["/*# sourceURL=", " */"])), schId) : codegen_1.nil;
    }
    function subschemaCode(it, valid) {
      if (isSchemaObj(it)) {
        checkKeywords(it);
        if (schemaCxtHasRules(it)) {
          subSchemaObjCode(it, valid);
          return;
        }
      }
      (0, boolSchema_1.boolOrEmptySchema)(it, valid);
    }
    function schemaCxtHasRules({ schema: schema3, self }) {
      if (typeof schema3 == "boolean")
        return !schema3;
      for (const key2 in schema3)
        if (self.RULES.all[key2])
          return true;
      return false;
    }
    function isSchemaObj(it) {
      return typeof it.schema != "boolean";
    }
    var _w;
    function subSchemaObjCode(it, valid) {
      const { schema: schema3, gen, opts } = it;
      if (opts.$comment && schema3.$comment)
        commentKeyword(it);
      updateContext(it);
      checkAsyncSchema(it);
      const errsCount = gen.const("_errs", names_1.default.errors);
      typeAndKeywords(it, errsCount);
      gen.var(valid, (0, codegen_1._)(_w || (_w = __template(["", " === ", ""])), errsCount, names_1.default.errors));
    }
    function checkKeywords(it) {
      (0, util_1.checkUnknownRules)(it);
      checkRefsAndKeywords(it);
    }
    function typeAndKeywords(it, errsCount) {
      if (it.opts.jtd)
        return schemaKeywords(it, [], false, errsCount);
      const types2 = (0, dataType_1.getSchemaTypes)(it.schema);
      const checkedTypes = (0, dataType_1.coerceAndCheckDataType)(it, types2);
      schemaKeywords(it, types2, !checkedTypes, errsCount);
    }
    function checkRefsAndKeywords(it) {
      const { schema: schema3, errSchemaPath, opts, self } = it;
      if (schema3.$ref && opts.ignoreKeywordsWithRef && (0, util_1.schemaHasRulesButRef)(schema3, self.RULES)) {
        self.logger.warn('$ref: keywords ignored in schema at path "'.concat(errSchemaPath, '"'));
      }
    }
    function checkNoDefault(it) {
      const { schema: schema3, opts } = it;
      if (schema3.default !== void 0 && opts.useDefaults && opts.strictSchema) {
        (0, util_1.checkStrictMode)(it, "default is ignored in the schema root");
      }
    }
    function updateContext(it) {
      const schId = it.schema[it.opts.schemaId];
      if (schId)
        it.baseId = (0, resolve_1.resolveUrl)(it.opts.uriResolver, it.baseId, schId);
    }
    function checkAsyncSchema(it) {
      if (it.schema.$async && !it.schemaEnv.$async)
        throw new Error("async schema in sync schema");
    }
    var _x, _y, _z;
    function commentKeyword({ gen, schemaEnv, schema: schema3, errSchemaPath, opts }) {
      const msg = schema3.$comment;
      if (opts.$comment === true) {
        gen.code((0, codegen_1._)(_x || (_x = __template(["", ".logger.log(", ")"])), names_1.default.self, msg));
      } else if (typeof opts.$comment == "function") {
        const schemaPath = (0, codegen_1.str)(_y || (_y = __template(["", "/$comment"])), errSchemaPath);
        const rootName = gen.scopeValue("root", { ref: schemaEnv.root });
        gen.code((0, codegen_1._)(_z || (_z = __template(["", ".opts.$comment(", ", ", ", ", ".schema)"])), names_1.default.self, msg, schemaPath, rootName));
      }
    }
    var _A, _B, _C, _D;
    function returnResults(it) {
      const { gen, schemaEnv, validateName, ValidationError, opts } = it;
      if (schemaEnv.$async) {
        gen.if((0, codegen_1._)(_A || (_A = __template(["", " === 0"])), names_1.default.errors), function() {
          return gen.return(names_1.default.data);
        }, function() {
          return gen.throw((0, codegen_1._)(_B || (_B = __template(["new ", "(", ")"])), ValidationError, names_1.default.vErrors));
        });
      } else {
        gen.assign((0, codegen_1._)(_C || (_C = __template(["", ".errors"])), validateName), names_1.default.vErrors);
        if (opts.unevaluated)
          assignEvaluated(it);
        gen.return((0, codegen_1._)(_D || (_D = __template(["", " === 0"])), names_1.default.errors));
      }
    }
    var _E, _F;
    function assignEvaluated({ gen, evaluated, props, items }) {
      if (props instanceof codegen_1.Name)
        gen.assign((0, codegen_1._)(_E || (_E = __template(["", ".props"])), evaluated), props);
      if (items instanceof codegen_1.Name)
        gen.assign((0, codegen_1._)(_F || (_F = __template(["", ".items"])), evaluated), items);
    }
    var _G;
    function schemaKeywords(it, types2, typeErrors, errsCount) {
      const { gen, schema: schema3, data: data2, allErrors, opts, self } = it;
      const { RULES } = self;
      if (schema3.$ref && (opts.ignoreKeywordsWithRef || !(0, util_1.schemaHasRulesButRef)(schema3, RULES))) {
        gen.block(function() {
          return keywordCode(it, "$ref", RULES.all.$ref.definition);
        });
        return;
      }
      if (!opts.jtd)
        checkStrictTypes(it, types2);
      gen.block(function() {
        for (const group2 of RULES.rules)
          groupKeywords(group2);
        groupKeywords(RULES.post);
      });
      function groupKeywords(group2) {
        if (!(0, applicability_1.shouldUseGroup)(schema3, group2))
          return;
        if (group2.type) {
          gen.if((0, dataType_2.checkDataType)(group2.type, data2, opts.strictNumbers));
          iterateKeywords(it, group2);
          if (types2.length === 1 && types2[0] === group2.type && typeErrors) {
            gen.else();
            (0, dataType_2.reportTypeError)(it);
          }
          gen.endIf();
        } else {
          iterateKeywords(it, group2);
        }
        if (!allErrors)
          gen.if((0, codegen_1._)(_G || (_G = __template(["", " === ", ""])), names_1.default.errors, errsCount || 0));
      }
    }
    function iterateKeywords(it, group2) {
      const { gen, schema: schema3, opts: { useDefaults } } = it;
      if (useDefaults)
        (0, defaults_1.assignDefaults)(it, group2.type);
      gen.block(function() {
        for (const rule of group2.rules) {
          if ((0, applicability_1.shouldUseRule)(schema3, rule)) {
            keywordCode(it, rule.keyword, rule.definition, group2.type);
          }
        }
      });
    }
    function checkStrictTypes(it, types2) {
      if (it.schemaEnv.meta || !it.opts.strictTypes)
        return;
      checkContextTypes(it, types2);
      if (!it.opts.allowUnionTypes)
        checkMultipleTypes(it, types2);
      checkKeywordTypes(it, it.dataTypes);
    }
    function checkContextTypes(it, types2) {
      if (!types2.length)
        return;
      if (!it.dataTypes.length) {
        it.dataTypes = types2;
        return;
      }
      types2.forEach(function(t) {
        if (!includesType(it.dataTypes, t)) {
          strictTypesError(it, 'type "'.concat(t, '" not allowed by context "').concat(it.dataTypes.join(","), '"'));
        }
      });
      narrowSchemaTypes(it, types2);
    }
    function checkMultipleTypes(it, ts) {
      if (ts.length > 1 && !(ts.length === 2 && ts.includes("null"))) {
        strictTypesError(it, "use allowUnionTypes to allow union type keyword");
      }
    }
    function checkKeywordTypes(it, ts) {
      const rules2 = it.self.RULES.all;
      for (const keyword in rules2) {
        const rule = rules2[keyword];
        if (typeof rule == "object" && (0, applicability_1.shouldUseRule)(it.schema, rule)) {
          const { type: type2 } = rule.definition;
          if (type2.length && !type2.some(function(t) {
            return hasApplicableType(ts, t);
          })) {
            strictTypesError(it, 'missing type "'.concat(type2.join(","), '" for keyword "').concat(keyword, '"'));
          }
        }
      }
    }
    function hasApplicableType(schTs, kwdT) {
      return schTs.includes(kwdT) || kwdT === "number" && schTs.includes("integer");
    }
    function includesType(ts, t) {
      return ts.includes(t) || t === "integer" && ts.includes("number");
    }
    function narrowSchemaTypes(it, withTypes) {
      const ts = [];
      for (const t of it.dataTypes) {
        if (includesType(withTypes, t))
          ts.push(t);
        else if (withTypes.includes("integer") && t === "number")
          ts.push("integer");
      }
      it.dataTypes = ts;
    }
    function strictTypesError(it, msg) {
      const schemaPath = it.schemaEnv.baseId + it.errSchemaPath;
      msg += ' at "'.concat(schemaPath, '" (strictTypes)');
      (0, util_1.checkStrictMode)(it, msg, it.opts.strictTypes);
    }
    var _H, _I, _J, _K;
    var KeywordCxt = class {
      constructor(it, def, keyword) {
        (0, keyword_1.validateKeywordUsage)(it, def, keyword);
        this.gen = it.gen;
        this.allErrors = it.allErrors;
        this.keyword = keyword;
        this.data = it.data;
        this.schema = it.schema[keyword];
        this.$data = def.$data && it.opts.$data && this.schema && this.schema.$data;
        this.schemaValue = (0, util_1.schemaRefOrVal)(it, this.schema, keyword, this.$data);
        this.schemaType = def.schemaType;
        this.parentSchema = it.schema;
        this.params = {};
        this.it = it;
        this.def = def;
        if (this.$data) {
          this.schemaCode = it.gen.const("vSchema", getData(this.$data, it));
        } else {
          this.schemaCode = this.schemaValue;
          if (!(0, keyword_1.validSchemaType)(this.schema, def.schemaType, def.allowUndefined)) {
            throw new Error("".concat(keyword, " value must be ").concat(JSON.stringify(def.schemaType)));
          }
        }
        if ("code" in def ? def.trackErrors : def.errors !== false) {
          this.errsCount = it.gen.const("_errs", names_1.default.errors);
        }
      }
      result(condition, successAction, failAction) {
        this.failResult((0, codegen_1.not)(condition), successAction, failAction);
      }
      failResult(condition, successAction, failAction) {
        this.gen.if(condition);
        if (failAction)
          failAction();
        else
          this.error();
        if (successAction) {
          this.gen.else();
          successAction();
          if (this.allErrors)
            this.gen.endIf();
        } else {
          if (this.allErrors)
            this.gen.endIf();
          else
            this.gen.else();
        }
      }
      pass(condition, failAction) {
        this.failResult((0, codegen_1.not)(condition), void 0, failAction);
      }
      fail(condition) {
        if (condition === void 0) {
          this.error();
          if (!this.allErrors)
            this.gen.if(false);
          return;
        }
        this.gen.if(condition);
        this.error();
        if (this.allErrors)
          this.gen.endIf();
        else
          this.gen.else();
      }
      fail$data(condition) {
        if (!this.$data)
          return this.fail(condition);
        const { schemaCode } = this;
        this.fail((0, codegen_1._)(_H || (_H = __template(["", " !== undefined && (", ")"])), schemaCode, (0, codegen_1.or)(this.invalid$data(), condition)));
      }
      error(append2, errorParams, errorPaths) {
        if (errorParams) {
          this.setParams(errorParams);
          this._error(append2, errorPaths);
          this.setParams({});
          return;
        }
        this._error(append2, errorPaths);
      }
      _error(append2, errorPaths) {
        ;
        (append2 ? errors_1.reportExtraError : errors_1.reportError)(this, this.def.error, errorPaths);
      }
      $dataError() {
        (0, errors_1.reportError)(this, this.def.$dataError || errors_1.keyword$DataError);
      }
      reset() {
        if (this.errsCount === void 0)
          throw new Error('add "trackErrors" to keyword definition');
        (0, errors_1.resetErrorsCount)(this.gen, this.errsCount);
      }
      ok(cond) {
        if (!this.allErrors)
          this.gen.if(cond);
      }
      setParams(obj5, assign2) {
        if (assign2)
          Object.assign(this.params, obj5);
        else
          this.params = obj5;
      }
      block$data(valid, codeBlock, $dataValid = codegen_1.nil) {
        var _this = this;
        this.gen.block(function() {
          _this.check$data(valid, $dataValid);
          codeBlock();
        });
      }
      check$data(valid = codegen_1.nil, $dataValid = codegen_1.nil) {
        if (!this.$data)
          return;
        const { gen, schemaCode, schemaType, def } = this;
        gen.if((0, codegen_1.or)((0, codegen_1._)(_I || (_I = __template(["", " === undefined"])), schemaCode), $dataValid));
        if (valid !== codegen_1.nil)
          gen.assign(valid, true);
        if (schemaType.length || def.validateSchema) {
          gen.elseIf(this.invalid$data());
          this.$dataError();
          if (valid !== codegen_1.nil)
            gen.assign(valid, false);
        }
        gen.else();
      }
      invalid$data() {
        const { gen, schemaCode, schemaType, def, it } = this;
        return (0, codegen_1.or)(wrong$DataType(), invalid$DataSchema());
        function wrong$DataType() {
          if (schemaType.length) {
            if (!(schemaCode instanceof codegen_1.Name))
              throw new Error("ajv implementation error");
            const st = Array.isArray(schemaType) ? schemaType : [schemaType];
            return (0, codegen_1._)(_J || (_J = __template(["", ""])), (0, dataType_2.checkDataTypes)(st, schemaCode, it.opts.strictNumbers, dataType_2.DataType.Wrong));
          }
          return codegen_1.nil;
        }
        function invalid$DataSchema() {
          if (def.validateSchema) {
            const validateSchemaRef = gen.scopeValue("validate$data", { ref: def.validateSchema });
            return (0, codegen_1._)(_K || (_K = __template(["!", "(", ")"])), validateSchemaRef, schemaCode);
          }
          return codegen_1.nil;
        }
      }
      subschema(appl, valid) {
        const subschema = (0, subschema_1.getSubschema)(this.it, appl);
        (0, subschema_1.extendSubschemaData)(subschema, this.it, appl);
        (0, subschema_1.extendSubschemaMode)(subschema, appl);
        const nextContext = { ...this.it, ...subschema, items: void 0, props: void 0 };
        subschemaCode(nextContext, valid);
        return nextContext;
      }
      mergeEvaluated(schemaCxt, toName) {
        const { it, gen } = this;
        if (!it.opts.unevaluated)
          return;
        if (it.props !== true && schemaCxt.props !== void 0) {
          it.props = util_1.mergeEvaluated.props(gen, schemaCxt.props, it.props, toName);
        }
        if (it.items !== true && schemaCxt.items !== void 0) {
          it.items = util_1.mergeEvaluated.items(gen, schemaCxt.items, it.items, toName);
        }
      }
      mergeValidEvaluated(schemaCxt, valid) {
        var _this = this;
        const { it, gen } = this;
        if (it.opts.unevaluated && (it.props !== true || it.items !== true)) {
          gen.if(valid, function() {
            return _this.mergeEvaluated(schemaCxt, codegen_1.Name);
          });
          return true;
        }
      }
    };
    exports.KeywordCxt = KeywordCxt;
    function keywordCode(it, keyword, def, ruleType) {
      const cxt = new KeywordCxt(it, def, keyword);
      if ("code" in def) {
        def.code(cxt, ruleType);
      } else if (cxt.$data && def.validate) {
        (0, keyword_1.funcKeywordCode)(cxt, def);
      } else if ("macro" in def) {
        (0, keyword_1.macroKeywordCode)(cxt, def);
      } else if (def.compile || def.validate) {
        (0, keyword_1.funcKeywordCode)(cxt, def);
      }
    }
    var JSON_POINTER = /^\/(?:[^~]|~0|~1)*$/;
    var RELATIVE_JSON_POINTER = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
    var _L, _M;
    function getData($data, { dataLevel, dataNames, dataPathArr }) {
      let jsonPointer2;
      let data2;
      if ($data === "")
        return names_1.default.rootData;
      if ($data[0] === "/") {
        if (!JSON_POINTER.test($data))
          throw new Error("Invalid JSON-pointer: ".concat($data));
        jsonPointer2 = $data;
        data2 = names_1.default.rootData;
      } else {
        const matches6 = RELATIVE_JSON_POINTER.exec($data);
        if (!matches6)
          throw new Error("Invalid JSON-pointer: ".concat($data));
        const up = +matches6[1];
        jsonPointer2 = matches6[2];
        if (jsonPointer2 === "#") {
          if (up >= dataLevel)
            throw new Error(errorMsg("property/index", up));
          return dataPathArr[dataLevel - up];
        }
        if (up > dataLevel)
          throw new Error(errorMsg("data", up));
        data2 = dataNames[dataLevel - up];
        if (!jsonPointer2)
          return data2;
      }
      let expr = data2;
      const segments = jsonPointer2.split("/");
      for (const segment of segments) {
        if (segment) {
          data2 = (0, codegen_1._)(_L || (_L = __template(["", "", ""])), data2, (0, codegen_1.getProperty)((0, util_1.unescapeJsonPointer)(segment)));
          expr = (0, codegen_1._)(_M || (_M = __template(["", " && ", ""])), expr, data2);
        }
      }
      return expr;
      function errorMsg(pointerType, up) {
        return "Cannot access ".concat(pointerType, " ").concat(up, " levels up, current level is ").concat(dataLevel);
      }
    }
    exports.getData = getData;
  }
});
export { require_validate };
