import "./chunk-2Y3KNSK5-part26-ajv-dist-core.js";
import { __commonJS, __template } from "./chunk-2Y3KNSK5-part0.js";
import { require_ref_error } from "./chunk-2Y3KNSK5-part19-ajv-dist-compile-ref_error.js";
import { require_code2 } from "./chunk-2Y3KNSK5-part12.js";
import { require_codegen } from "./chunk-2Y3KNSK5-part3-ajv-dist-compile-codegen-index.js";
import { require_names } from "./chunk-2Y3KNSK5-part5-ajv-dist-compile-names.js";
import { require_compile } from "./chunk-2Y3KNSK5-part20-ajv-dist-compile-index.js";
import { require_util } from "./chunk-2Y3KNSK5-part4-ajv-dist-compile-util.js";
import { require_fast_deep_equal } from "./chunk-2Y3KNSK5-part15.js";
import { require_dataType } from "./chunk-2Y3KNSK5-part10-ajv-dist-compile-validate-dataType.js";
import { require_validate } from "./chunk-2Y3KNSK5-part17-ajv-dist-compile-validate-index.js";
import { require_core } from "./chunk-2Y3KNSK5-part26-ajv-dist-core.js";
import { require_validation_error } from "./chunk-2Y3KNSK5-part18.js";


// node_modules/ajv/dist/vocabularies/core/id.js
var require_id = __commonJS({
  "node_modules/ajv/dist/vocabularies/core/id.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var def = {
      keyword: "id",
      code() {
        throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/core/ref.js
var require_ref = __commonJS({
  "node_modules/ajv/dist/vocabularies/core/ref.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.callRef = exports.getValidate = void 0;
    var ref_error_1 = require_ref_error();
    var code_1 = require_code2();
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var compile_1 = require_compile();
    var util_1 = require_util();
    var _a3;
    var def = {
      keyword: "$ref",
      schemaType: "string",
      code(cxt) {
        const { gen, schema: $ref, it } = cxt;
        const { baseId, schemaEnv: env, validateName, opts, self } = it;
        const { root } = env;
        if (($ref === "#" || $ref === "#/") && baseId === root.baseId)
          return callRootRef();
        const schOrEnv = compile_1.resolveRef.call(self, root, baseId, $ref);
        if (schOrEnv === void 0)
          throw new ref_error_1.default(it.opts.uriResolver, baseId, $ref);
        if (schOrEnv instanceof compile_1.SchemaEnv)
          return callValidate(schOrEnv);
        return inlineRefSchema(schOrEnv);
        function callRootRef() {
          if (env === root)
            return callRef(cxt, validateName, env, env.$async);
          const rootName = gen.scopeValue("root", { ref: root });
          return callRef(cxt, (0, codegen_1._)(_a3 || (_a3 = __template(["", ".validate"])), rootName), root, root.$async);
        }
        function callValidate(sch) {
          const v = getValidate(cxt, sch);
          callRef(cxt, v, sch, sch.$async);
        }
        function inlineRefSchema(sch) {
          const schName = gen.scopeValue("schema", opts.code.source === true ? { ref: sch, code: (0, codegen_1.stringify)(sch) } : { ref: sch });
          const valid = gen.name("valid");
          const schCxt = cxt.subschema({
            schema: sch,
            dataTypes: [],
            schemaPath: codegen_1.nil,
            topSchemaRef: schName,
            errSchemaPath: $ref
          }, valid);
          cxt.mergeEvaluated(schCxt);
          cxt.ok(valid);
        }
      }
    };
    var _b;
    function getValidate(cxt, sch) {
      const { gen } = cxt;
      return sch.validate ? gen.scopeValue("validate", { ref: sch.validate }) : (0, codegen_1._)(_b || (_b = __template(["", ".validate"])), gen.scopeValue("wrapper", { ref: sch }));
    }
    exports.getValidate = getValidate;
    var _c, _d, _e, _f, _g, _h, _i;
    function callRef(cxt, v, sch, $async) {
      const { gen, it } = cxt;
      const { allErrors, schemaEnv: env, opts } = it;
      const passCxt = opts.passContext ? names_1.default.this : codegen_1.nil;
      if ($async)
        callAsyncRef();
      else
        callSyncRef();
      function callAsyncRef() {
        if (!env.$async)
          throw new Error("async schema referenced by sync schema");
        const valid = gen.let("valid");
        gen.try(function() {
          gen.code((0, codegen_1._)(_c || (_c = __template(["await ", ""])), (0, code_1.callValidateCode)(cxt, v, passCxt)));
          addEvaluatedFrom(v);
          if (!allErrors)
            gen.assign(valid, true);
        }, function(e) {
          gen.if((0, codegen_1._)(_d || (_d = __template(["!(", " instanceof ", ")"])), e, it.ValidationError), function() {
            return gen.throw(e);
          });
          addErrorsFrom(e);
          if (!allErrors)
            gen.assign(valid, false);
        });
        cxt.ok(valid);
      }
      function callSyncRef() {
        cxt.result((0, code_1.callValidateCode)(cxt, v, passCxt), function() {
          return addEvaluatedFrom(v);
        }, function() {
          return addErrorsFrom(v);
        });
      }
      function addErrorsFrom(source2) {
        const errs = (0, codegen_1._)(_e || (_e = __template(["", ".errors"])), source2);
        gen.assign(names_1.default.vErrors, (0, codegen_1._)(_f || (_f = __template(["", " === null ? ", " : ", ".concat(", ")"])), names_1.default.vErrors, errs, names_1.default.vErrors, errs));
        gen.assign(names_1.default.errors, (0, codegen_1._)(_g || (_g = __template(["", ".length"])), names_1.default.vErrors));
      }
      function addEvaluatedFrom(source2) {
        var _a4;
        if (!it.opts.unevaluated)
          return;
        const schEvaluated = (_a4 = sch === null || sch === void 0 ? void 0 : sch.validate) === null || _a4 === void 0 ? void 0 : _a4.evaluated;
        if (it.props !== true) {
          if (schEvaluated && !schEvaluated.dynamicProps) {
            if (schEvaluated.props !== void 0) {
              it.props = util_1.mergeEvaluated.props(gen, schEvaluated.props, it.props);
            }
          } else {
            const props = gen.var("props", (0, codegen_1._)(_h || (_h = __template(["", ".evaluated.props"])), source2));
            it.props = util_1.mergeEvaluated.props(gen, props, it.props, codegen_1.Name);
          }
        }
        if (it.items !== true) {
          if (schEvaluated && !schEvaluated.dynamicItems) {
            if (schEvaluated.items !== void 0) {
              it.items = util_1.mergeEvaluated.items(gen, schEvaluated.items, it.items);
            }
          } else {
            const items = gen.var("items", (0, codegen_1._)(_i || (_i = __template(["", ".evaluated.items"])), source2));
            it.items = util_1.mergeEvaluated.items(gen, items, it.items, codegen_1.Name);
          }
        }
      }
    }
    exports.callRef = callRef;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/core/index.js
var require_core2 = __commonJS({
  "node_modules/ajv/dist/vocabularies/core/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var id_1 = require_id();
    var ref_1 = require_ref();
    var core = [
      "$schema",
      "$id",
      "$defs",
      "$vocabulary",
      { keyword: "$comment" },
      "definitions",
      id_1.default,
      ref_1.default
    ];
    exports.default = core;
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitNumber.js
var require_limitNumber = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitNumber.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var ops = codegen_1.operators;
    var KWDs = {
      maximum: { okStr: "<=", ok: ops.LTE, fail: ops.GT },
      minimum: { okStr: ">=", ok: ops.GTE, fail: ops.LT },
      exclusiveMaximum: { okStr: "<", ok: ops.LT, fail: ops.GTE },
      exclusiveMinimum: { okStr: ">", ok: ops.GT, fail: ops.LTE }
    };
    var _a3, _b;
    var error2 = {
      message: function({ keyword, schemaCode }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must be ", " ", ""])), KWDs[keyword].okStr, schemaCode);
      },
      params: function({ keyword, schemaCode }) {
        return (0, codegen_1._)(_b || (_b = __template(["{comparison: ", ", limit: ", "}"])), KWDs[keyword].okStr, schemaCode);
      }
    };
    var _c;
    var def = {
      keyword: Object.keys(KWDs),
      type: "number",
      schemaType: "number",
      $data: true,
      error: error2,
      code(cxt) {
        const { keyword, data: data2, schemaCode } = cxt;
        cxt.fail$data((0, codegen_1._)(_c || (_c = __template(["", " ", " ", " || isNaN(", ")"])), data2, KWDs[keyword].fail, schemaCode, data2));
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/multipleOf.js
var require_multipleOf = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/multipleOf.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var _a3, _b;
    var error2 = {
      message: function({ schemaCode }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must be multiple of ", ""])), schemaCode);
      },
      params: function({ schemaCode }) {
        return (0, codegen_1._)(_b || (_b = __template(["{multipleOf: ", "}"])), schemaCode);
      }
    };
    var _c, _d, _e;
    var def = {
      keyword: "multipleOf",
      type: "number",
      schemaType: "number",
      $data: true,
      error: error2,
      code(cxt) {
        const { gen, data: data2, schemaCode, it } = cxt;
        const prec = it.opts.multipleOfPrecision;
        const res = gen.let("res");
        const invalid13 = prec ? (0, codegen_1._)(_c || (_c = __template(["Math.abs(Math.round(", ") - ", ") > 1e-", ""])), res, res, prec) : (0, codegen_1._)(_d || (_d = __template(["", " !== parseInt(", ")"])), res, res);
        cxt.fail$data((0, codegen_1._)(_e || (_e = __template(["(", " === 0 || (", " = ", "/", ", ", "))"])), schemaCode, res, data2, schemaCode, invalid13));
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/runtime/ucs2length.js
var require_ucs2length = __commonJS({
  "node_modules/ajv/dist/runtime/ucs2length.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    function ucs2length(str4) {
      const len = str4.length;
      let length2 = 0;
      let pos = 0;
      let value;
      while (pos < len) {
        length2++;
        value = str4.charCodeAt(pos++);
        if (value >= 55296 && value <= 56319 && pos < len) {
          value = str4.charCodeAt(pos);
          if ((value & 64512) === 56320)
            pos++;
        }
      }
      return length2;
    }
    exports.default = ucs2length;
    ucs2length.code = 'require("ajv/dist/runtime/ucs2length").default';
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitLength.js
var require_limitLength = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitLength.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var ucs2length_1 = require_ucs2length();
    var _a3, _b;
    var error2 = {
      message({ keyword, schemaCode }) {
        const comp = keyword === "maxLength" ? "more" : "fewer";
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must NOT have ", " than ", " characters"])), comp, schemaCode);
      },
      params: function({ schemaCode }) {
        return (0, codegen_1._)(_b || (_b = __template(["{limit: ", "}"])), schemaCode);
      }
    };
    var _c, _d, _e;
    var def = {
      keyword: ["maxLength", "minLength"],
      type: "string",
      schemaType: "number",
      $data: true,
      error: error2,
      code(cxt) {
        const { keyword, data: data2, schemaCode, it } = cxt;
        const op = keyword === "maxLength" ? codegen_1.operators.GT : codegen_1.operators.LT;
        const len = it.opts.unicode === false ? (0, codegen_1._)(_c || (_c = __template(["", ".length"])), data2) : (0, codegen_1._)(_d || (_d = __template(["", "(", ")"])), (0, util_1.useFunc)(cxt.gen, ucs2length_1.default), data2);
        cxt.fail$data((0, codegen_1._)(_e || (_e = __template(["", " ", " ", ""])), len, op, schemaCode));
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/pattern.js
var require_pattern = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/pattern.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var util_1 = require_util();
    var codegen_1 = require_codegen();
    var _a3, _b;
    var error2 = {
      message: function({ schemaCode }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(['must match pattern "', '"'])), schemaCode);
      },
      params: function({ schemaCode }) {
        return (0, codegen_1._)(_b || (_b = __template(["{pattern: ", "}"])), schemaCode);
      }
    };
    var _c, _d, _e, _f;
    var def = {
      keyword: "pattern",
      type: "string",
      schemaType: "string",
      $data: true,
      error: error2,
      code(cxt) {
        const { gen, data: data2, $data, schema: schema3, schemaCode, it } = cxt;
        const u = it.opts.unicodeRegExp ? "u" : "";
        if ($data) {
          const { regExp } = it.opts.code;
          const regExpCode = regExp.code === "new RegExp" ? (0, codegen_1._)(_c || (_c = __template(["new RegExp"]))) : (0, util_1.useFunc)(gen, regExp);
          const valid = gen.let("valid");
          gen.try(function() {
            return gen.assign(valid, (0, codegen_1._)(_d || (_d = __template(["", "(", ", ", ").test(", ")"])), regExpCode, schemaCode, u, data2));
          }, function() {
            return gen.assign(valid, false);
          });
          cxt.fail$data((0, codegen_1._)(_e || (_e = __template(["!", ""])), valid));
        } else {
          const regExp = (0, code_1.usePattern)(cxt, schema3);
          cxt.fail$data((0, codegen_1._)(_f || (_f = __template(["!", ".test(", ")"])), regExp, data2));
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitProperties.js
var require_limitProperties = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitProperties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var _a3, _b;
    var error2 = {
      message({ keyword, schemaCode }) {
        const comp = keyword === "maxProperties" ? "more" : "fewer";
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must NOT have ", " than ", " properties"])), comp, schemaCode);
      },
      params: function({ schemaCode }) {
        return (0, codegen_1._)(_b || (_b = __template(["{limit: ", "}"])), schemaCode);
      }
    };
    var _c;
    var def = {
      keyword: ["maxProperties", "minProperties"],
      type: "object",
      schemaType: "number",
      $data: true,
      error: error2,
      code(cxt) {
        const { keyword, data: data2, schemaCode } = cxt;
        const op = keyword === "maxProperties" ? codegen_1.operators.GT : codegen_1.operators.LT;
        cxt.fail$data((0, codegen_1._)(_c || (_c = __template(["Object.keys(", ").length ", " ", ""])), data2, op, schemaCode));
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/required.js
var require_required = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/required.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var _a3, _b;
    var error2 = {
      message: function({ params: { missingProperty } }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must have required property '", "'"])), missingProperty);
      },
      params: function({ params: { missingProperty } }) {
        return (0, codegen_1._)(_b || (_b = __template(["{missingProperty: ", "}"])), missingProperty);
      }
    };
    var def = {
      keyword: "required",
      type: "object",
      schemaType: "array",
      $data: true,
      error: error2,
      code(cxt) {
        const { gen, schema: schema3, schemaCode, data: data2, $data, it } = cxt;
        const { opts } = it;
        if (!$data && schema3.length === 0)
          return;
        const useLoop = schema3.length >= opts.loopRequired;
        if (it.allErrors)
          allErrorsMode();
        else
          exitOnErrorMode();
        if (opts.strictRequired) {
          const props = cxt.parentSchema.properties;
          const { definedProperties } = cxt.it;
          for (const requiredKey of schema3) {
            if ((props === null || props === void 0 ? void 0 : props[requiredKey]) === void 0 && !definedProperties.has(requiredKey)) {
              const schemaPath = it.schemaEnv.baseId + it.errSchemaPath;
              const msg = 'required property "'.concat(requiredKey, '" is not defined at "').concat(schemaPath, '" (strictRequired)');
              (0, util_1.checkStrictMode)(it, msg, it.opts.strictRequired);
            }
          }
        }
        function allErrorsMode() {
          if (useLoop || $data) {
            cxt.block$data(codegen_1.nil, loopAllRequired);
          } else {
            for (const prop of schema3) {
              (0, code_1.checkReportMissingProp)(cxt, prop);
            }
          }
        }
        function exitOnErrorMode() {
          const missing2 = gen.let("missing");
          if (useLoop || $data) {
            const valid = gen.let("valid", true);
            cxt.block$data(valid, function() {
              return loopUntilMissing(missing2, valid);
            });
            cxt.ok(valid);
          } else {
            gen.if((0, code_1.checkMissingProp)(cxt, schema3, missing2));
            (0, code_1.reportMissingProp)(cxt, missing2);
            gen.else();
          }
        }
        function loopAllRequired() {
          gen.forOf("prop", schemaCode, function(prop) {
            cxt.setParams({ missingProperty: prop });
            gen.if((0, code_1.noPropertyInData)(gen, data2, prop, opts.ownProperties), function() {
              return cxt.error();
            });
          });
        }
        function loopUntilMissing(missing2, valid) {
          cxt.setParams({ missingProperty: missing2 });
          gen.forOf(missing2, schemaCode, function() {
            gen.assign(valid, (0, code_1.propertyInData)(gen, data2, missing2, opts.ownProperties));
            gen.if((0, codegen_1.not)(valid), function() {
              cxt.error();
              gen.break();
            });
          }, codegen_1.nil);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitItems.js
var require_limitItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var _a3, _b;
    var error2 = {
      message({ keyword, schemaCode }) {
        const comp = keyword === "maxItems" ? "more" : "fewer";
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must NOT have ", " than ", " items"])), comp, schemaCode);
      },
      params: function({ schemaCode }) {
        return (0, codegen_1._)(_b || (_b = __template(["{limit: ", "}"])), schemaCode);
      }
    };
    var _c;
    var def = {
      keyword: ["maxItems", "minItems"],
      type: "array",
      schemaType: "number",
      $data: true,
      error: error2,
      code(cxt) {
        const { keyword, data: data2, schemaCode } = cxt;
        const op = keyword === "maxItems" ? codegen_1.operators.GT : codegen_1.operators.LT;
        cxt.fail$data((0, codegen_1._)(_c || (_c = __template(["", ".length ", " ", ""])), data2, op, schemaCode));
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/runtime/equal.js
var require_equal = __commonJS({
  "node_modules/ajv/dist/runtime/equal.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var equal8 = require_fast_deep_equal();
    equal8.code = 'require("ajv/dist/runtime/equal").default';
    exports.default = equal8;
  }
});

// node_modules/ajv/dist/vocabularies/validation/uniqueItems.js
var require_uniqueItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/uniqueItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var dataType_1 = require_dataType();
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var equal_1 = require_equal();
    var _a3, _b;
    var error2 = {
      message: function({ params: { i, j } }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must NOT have duplicate items (items ## ", " and ", " are identical)"])), j, i);
      },
      params: function({ params: { i, j } }) {
        return (0, codegen_1._)(_b || (_b = __template(["{i: ", ", j: ", "}"])), i, j);
      }
    };
    var _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q;
    var def = {
      keyword: "uniqueItems",
      type: "array",
      schemaType: "boolean",
      $data: true,
      error: error2,
      code(cxt) {
        const { gen, data: data2, $data, schema: schema3, parentSchema, schemaCode, it } = cxt;
        if (!$data && !schema3)
          return;
        const valid = gen.let("valid");
        const itemTypes = parentSchema.items ? (0, dataType_1.getSchemaTypes)(parentSchema.items) : [];
        cxt.block$data(valid, validateUniqueItems, (0, codegen_1._)(_c || (_c = __template(["", " === false"])), schemaCode));
        cxt.ok(valid);
        function validateUniqueItems() {
          const i = gen.let("i", (0, codegen_1._)(_d || (_d = __template(["", ".length"])), data2));
          const j = gen.let("j");
          cxt.setParams({ i, j });
          gen.assign(valid, true);
          gen.if((0, codegen_1._)(_e || (_e = __template(["", " > 1"])), i), function() {
            return (canOptimize() ? loopN : loopN2)(i, j);
          });
        }
        function canOptimize() {
          return itemTypes.length > 0 && !itemTypes.some(function(t) {
            return t === "object" || t === "array";
          });
        }
        function loopN(i, j) {
          const item3 = gen.name("item");
          const wrongType = (0, dataType_1.checkDataTypes)(itemTypes, item3, it.opts.strictNumbers, dataType_1.DataType.Wrong);
          const indices = gen.const("indices", (0, codegen_1._)(_f || (_f = __template(["{}"]))));
          gen.for((0, codegen_1._)(_g || (_g = __template([";", "--;"])), i), function() {
            gen.let(item3, (0, codegen_1._)(_h || (_h = __template(["", "[", "]"])), data2, i));
            gen.if(wrongType, (0, codegen_1._)(_i || (_i = __template(["continue"]))));
            if (itemTypes.length > 1)
              gen.if((0, codegen_1._)(_j || (_j = __template(["typeof ", ' == "string"'])), item3), (0, codegen_1._)(_k || (_k = __template(["", ' += "_"'])), item3));
            gen.if((0, codegen_1._)(_l || (_l = __template(["typeof ", "[", '] == "number"'])), indices, item3), function() {
              gen.assign(j, (0, codegen_1._)(_m || (_m = __template(["", "[", "]"])), indices, item3));
              cxt.error();
              gen.assign(valid, false).break();
            }).code((0, codegen_1._)(_n || (_n = __template(["", "[", "] = ", ""])), indices, item3, i));
          });
        }
        function loopN2(i, j) {
          const eql = (0, util_1.useFunc)(gen, equal_1.default);
          const outer = gen.name("outer");
          gen.label(outer).for((0, codegen_1._)(_o || (_o = __template([";", "--;"])), i), function() {
            return gen.for((0, codegen_1._)(_p || (_p = __template(["", " = ", "; ", "--;"])), j, i, j), function() {
              return gen.if((0, codegen_1._)(_q || (_q = __template(["", "(", "[", "], ", "[", "])"])), eql, data2, i, data2, j), function() {
                cxt.error();
                gen.assign(valid, false).break(outer);
              });
            });
          });
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/const.js
var require_const = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/const.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var equal_1 = require_equal();
    var _a3;
    var error2 = {
      message: "must be equal to constant",
      params: function({ schemaCode }) {
        return (0, codegen_1._)(_a3 || (_a3 = __template(["{allowedValue: ", "}"])), schemaCode);
      }
    };
    var _b, _c;
    var def = {
      keyword: "const",
      $data: true,
      error: error2,
      code(cxt) {
        const { gen, data: data2, $data, schemaCode, schema: schema3 } = cxt;
        if ($data || schema3 && typeof schema3 == "object") {
          cxt.fail$data((0, codegen_1._)(_b || (_b = __template(["!", "(", ", ", ")"])), (0, util_1.useFunc)(gen, equal_1.default), data2, schemaCode));
        } else {
          cxt.fail((0, codegen_1._)(_c || (_c = __template(["", " !== ", ""])), schema3, data2));
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/enum.js
var require_enum = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/enum.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var equal_1 = require_equal();
    var _a3;
    var error2 = {
      message: "must be equal to one of the allowed values",
      params: function({ schemaCode }) {
        return (0, codegen_1._)(_a3 || (_a3 = __template(["{allowedValues: ", "}"])), schemaCode);
      }
    };
    var _b, _c, _d;
    var def = {
      keyword: "enum",
      schemaType: "array",
      $data: true,
      error: error2,
      code(cxt) {
        const { gen, data: data2, $data, schema: schema3, schemaCode, it } = cxt;
        if (!$data && schema3.length === 0)
          throw new Error("enum must have non-empty array");
        const useLoop = schema3.length >= it.opts.loopEnum;
        let eql;
        const getEql = function() {
          return eql !== null && eql !== void 0 ? eql : eql = (0, util_1.useFunc)(gen, equal_1.default);
        };
        let valid;
        if (useLoop || $data) {
          valid = gen.let("valid");
          cxt.block$data(valid, loopEnum);
        } else {
          if (!Array.isArray(schema3))
            throw new Error("ajv implementation error");
          const vSchema = gen.const("vSchema", schemaCode);
          valid = (0, codegen_1.or)(...schema3.map(function(_x, i) {
            return equalCode(vSchema, i);
          }));
        }
        cxt.pass(valid);
        function loopEnum() {
          gen.assign(valid, false);
          gen.forOf("v", schemaCode, function(v) {
            return gen.if((0, codegen_1._)(_b || (_b = __template(["", "(", ", ", ")"])), getEql(), data2, v), function() {
              return gen.assign(valid, true).break();
            });
          });
        }
        function equalCode(vSchema, i) {
          const sch = schema3[i];
          return typeof sch === "object" && sch !== null ? (0, codegen_1._)(_c || (_c = __template(["", "(", ", ", "[", "])"])), getEql(), data2, vSchema, i) : (0, codegen_1._)(_d || (_d = __template(["", " === ", ""])), data2, sch);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/index.js
var require_validation = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var limitNumber_1 = require_limitNumber();
    var multipleOf_1 = require_multipleOf();
    var limitLength_1 = require_limitLength();
    var pattern_1 = require_pattern();
    var limitProperties_1 = require_limitProperties();
    var required_1 = require_required();
    var limitItems_1 = require_limitItems();
    var uniqueItems_1 = require_uniqueItems();
    var const_1 = require_const();
    var enum_1 = require_enum();
    var validation2 = [
      // number
      limitNumber_1.default,
      multipleOf_1.default,
      // string
      limitLength_1.default,
      pattern_1.default,
      // object
      limitProperties_1.default,
      required_1.default,
      // array
      limitItems_1.default,
      uniqueItems_1.default,
      // any
      { keyword: "type", schemaType: ["string", "array"] },
      { keyword: "nullable", schemaType: "boolean" },
      const_1.default,
      enum_1.default
    ];
    exports.default = validation2;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/additionalItems.js
var require_additionalItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/additionalItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateAdditionalItems = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var _a3, _b;
    var error2 = {
      message: function({ params: { len } }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must NOT have more than ", " items"])), len);
      },
      params: function({ params: { len } }) {
        return (0, codegen_1._)(_b || (_b = __template(["{limit: ", "}"])), len);
      }
    };
    var def = {
      keyword: "additionalItems",
      type: "array",
      schemaType: ["boolean", "object"],
      before: "uniqueItems",
      error: error2,
      code(cxt) {
        const { parentSchema, it } = cxt;
        const { items } = parentSchema;
        if (!Array.isArray(items)) {
          (0, util_1.checkStrictMode)(it, '"additionalItems" is ignored when "items" is not an array of schemas');
          return;
        }
        validateAdditionalItems(cxt, items);
      }
    };
    var _c, _d, _e;
    function validateAdditionalItems(cxt, items) {
      const { gen, schema: schema3, data: data2, keyword, it } = cxt;
      it.items = true;
      const len = gen.const("len", (0, codegen_1._)(_c || (_c = __template(["", ".length"])), data2));
      if (schema3 === false) {
        cxt.setParams({ len: items.length });
        cxt.pass((0, codegen_1._)(_d || (_d = __template(["", " <= ", ""])), len, items.length));
      } else if (typeof schema3 == "object" && !(0, util_1.alwaysValidSchema)(it, schema3)) {
        const valid = gen.var("valid", (0, codegen_1._)(_e || (_e = __template(["", " <= ", ""])), len, items.length));
        gen.if((0, codegen_1.not)(valid), function() {
          return validateItems(valid);
        });
        cxt.ok(valid);
      }
      function validateItems(valid) {
        gen.forRange("i", items.length, len, function(i) {
          cxt.subschema({ keyword, dataProp: i, dataPropType: util_1.Type.Num }, valid);
          if (!it.allErrors)
            gen.if((0, codegen_1.not)(valid), function() {
              return gen.break();
            });
        });
      }
    }
    exports.validateAdditionalItems = validateAdditionalItems;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/items.js
var require_items = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/items.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateTuple = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var code_1 = require_code2();
    var def = {
      keyword: "items",
      type: "array",
      schemaType: ["object", "array", "boolean"],
      before: "uniqueItems",
      code(cxt) {
        const { schema: schema3, it } = cxt;
        if (Array.isArray(schema3))
          return validateTuple(cxt, "additionalItems", schema3);
        it.items = true;
        if ((0, util_1.alwaysValidSchema)(it, schema3))
          return;
        cxt.ok((0, code_1.validateArray)(cxt));
      }
    };
    var _a3, _b;
    function validateTuple(cxt, extraItems, schArr = cxt.schema) {
      const { gen, parentSchema, data: data2, keyword, it } = cxt;
      checkStrictTuple(parentSchema);
      if (it.opts.unevaluated && schArr.length && it.items !== true) {
        it.items = util_1.mergeEvaluated.items(gen, schArr.length, it.items);
      }
      const valid = gen.name("valid");
      const len = gen.const("len", (0, codegen_1._)(_a3 || (_a3 = __template(["", ".length"])), data2));
      schArr.forEach(function(sch, i) {
        if ((0, util_1.alwaysValidSchema)(it, sch))
          return;
        gen.if((0, codegen_1._)(_b || (_b = __template(["", " > ", ""])), len, i), function() {
          return cxt.subschema({
            keyword,
            schemaProp: i,
            dataProp: i
          }, valid);
        });
        cxt.ok(valid);
      });
      function checkStrictTuple(sch) {
        const { opts, errSchemaPath } = it;
        const l = schArr.length;
        const fullTuple = l === sch.minItems && (l === sch.maxItems || sch[extraItems] === false);
        if (opts.strictTuples && !fullTuple) {
          const msg = '"'.concat(keyword, '" is ').concat(l, "-tuple, but minItems or maxItems/").concat(extraItems, ' are not specified or different at path "').concat(errSchemaPath, '"');
          (0, util_1.checkStrictMode)(it, msg, opts.strictTuples);
        }
      }
    }
    exports.validateTuple = validateTuple;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/prefixItems.js
var require_prefixItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/prefixItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var items_1 = require_items();
    var def = {
      keyword: "prefixItems",
      type: "array",
      schemaType: ["array"],
      before: "uniqueItems",
      code: function(cxt) {
        return (0, items_1.validateTuple)(cxt, "items");
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/items2020.js
var require_items2020 = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/items2020.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var code_1 = require_code2();
    var additionalItems_1 = require_additionalItems();
    var _a3, _b;
    var error2 = {
      message: function({ params: { len } }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must NOT have more than ", " items"])), len);
      },
      params: function({ params: { len } }) {
        return (0, codegen_1._)(_b || (_b = __template(["{limit: ", "}"])), len);
      }
    };
    var def = {
      keyword: "items",
      type: "array",
      schemaType: ["object", "boolean"],
      before: "uniqueItems",
      error: error2,
      code(cxt) {
        const { schema: schema3, parentSchema, it } = cxt;
        const { prefixItems } = parentSchema;
        it.items = true;
        if ((0, util_1.alwaysValidSchema)(it, schema3))
          return;
        if (prefixItems)
          (0, additionalItems_1.validateAdditionalItems)(cxt, prefixItems);
        else
          cxt.ok((0, code_1.validateArray)(cxt));
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/contains.js
var require_contains = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/contains.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var _a3, _b, _c, _d;
    var error2 = {
      message: function({ params: { min, max } }) {
        return max === void 0 ? (0, codegen_1.str)(_a3 || (_a3 = __template(["must contain at least ", " valid item(s)"])), min) : (0, codegen_1.str)(_b || (_b = __template(["must contain at least ", " and no more than ", " valid item(s)"])), min, max);
      },
      params: function({ params: { min, max } }) {
        return max === void 0 ? (0, codegen_1._)(_c || (_c = __template(["{minContains: ", "}"])), min) : (0, codegen_1._)(_d || (_d = __template(["{minContains: ", ", maxContains: ", "}"])), min, max);
      }
    };
    var _e, _f, _g, _h, _i, _j, _k, _l;
    var def = {
      keyword: "contains",
      type: "array",
      schemaType: ["object", "boolean"],
      before: "uniqueItems",
      trackErrors: true,
      error: error2,
      code(cxt) {
        const { gen, schema: schema3, parentSchema, data: data2, it } = cxt;
        let min;
        let max;
        const { minContains, maxContains } = parentSchema;
        if (it.opts.next) {
          min = minContains === void 0 ? 1 : minContains;
          max = maxContains;
        } else {
          min = 1;
        }
        const len = gen.const("len", (0, codegen_1._)(_e || (_e = __template(["", ".length"])), data2));
        cxt.setParams({ min, max });
        if (max === void 0 && min === 0) {
          (0, util_1.checkStrictMode)(it, '"minContains" == 0 without "maxContains": "contains" keyword ignored');
          return;
        }
        if (max !== void 0 && min > max) {
          (0, util_1.checkStrictMode)(it, '"minContains" > "maxContains" is always invalid');
          cxt.fail();
          return;
        }
        if ((0, util_1.alwaysValidSchema)(it, schema3)) {
          let cond = (0, codegen_1._)(_f || (_f = __template(["", " >= ", ""])), len, min);
          if (max !== void 0)
            cond = (0, codegen_1._)(_g || (_g = __template(["", " && ", " <= ", ""])), cond, len, max);
          cxt.pass(cond);
          return;
        }
        it.items = true;
        const valid = gen.name("valid");
        if (max === void 0 && min === 1) {
          validateItems(valid, function() {
            return gen.if(valid, function() {
              return gen.break();
            });
          });
        } else if (min === 0) {
          gen.let(valid, true);
          if (max !== void 0)
            gen.if((0, codegen_1._)(_h || (_h = __template(["", ".length > 0"])), data2), validateItemsWithCount);
        } else {
          gen.let(valid, false);
          validateItemsWithCount();
        }
        cxt.result(valid, function() {
          return cxt.reset();
        });
        function validateItemsWithCount() {
          const schValid = gen.name("_valid");
          const count2 = gen.let("count", 0);
          validateItems(schValid, function() {
            return gen.if(schValid, function() {
              return checkLimits(count2);
            });
          });
        }
        function validateItems(_valid, block) {
          gen.forRange("i", 0, len, function(i) {
            cxt.subschema({
              keyword: "contains",
              dataProp: i,
              dataPropType: util_1.Type.Num,
              compositeRule: true
            }, _valid);
            block();
          });
        }
        function checkLimits(count2) {
          gen.code((0, codegen_1._)(_i || (_i = __template(["", "++"])), count2));
          if (max === void 0) {
            gen.if((0, codegen_1._)(_j || (_j = __template(["", " >= ", ""])), count2, min), function() {
              return gen.assign(valid, true).break();
            });
          } else {
            gen.if((0, codegen_1._)(_k || (_k = __template(["", " > ", ""])), count2, max), function() {
              return gen.assign(valid, false).break();
            });
            if (min === 1)
              gen.assign(valid, true);
            else
              gen.if((0, codegen_1._)(_l || (_l = __template(["", " >= ", ""])), count2, min), function() {
                return gen.assign(valid, true);
              });
          }
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/dependencies.js
var require_dependencies = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/dependencies.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateSchemaDeps = exports.validatePropertyDeps = exports.error = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var code_1 = require_code2();
    var _a3, _b;
    exports.error = {
      message: function({ params: { property: property2, depsCount, deps } }) {
        const property_ies = depsCount === 1 ? "property" : "properties";
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must have ", " ", " when property ", " is present"])), property_ies, deps, property2);
      },
      params: function({ params: { property: property2, depsCount, deps, missingProperty } }) {
        return (0, codegen_1._)(_b || (_b = __template(["{property: ", ",\n    missingProperty: ", ",\n    depsCount: ", ",\n    deps: ", "}"])), property2, missingProperty, depsCount, deps);
      }
      // TODO change to reference
    };
    var def = {
      keyword: "dependencies",
      type: "object",
      schemaType: "object",
      error: exports.error,
      code(cxt) {
        const [propDeps, schDeps] = splitDependencies(cxt);
        validatePropertyDeps(cxt, propDeps);
        validateSchemaDeps(cxt, schDeps);
      }
    };
    function splitDependencies({ schema: schema3 }) {
      const propertyDeps = {};
      const schemaDeps = {};
      for (const key2 in schema3) {
        if (key2 === "__proto__")
          continue;
        const deps = Array.isArray(schema3[key2]) ? propertyDeps : schemaDeps;
        deps[key2] = schema3[key2];
      }
      return [propertyDeps, schemaDeps];
    }
    var _c;
    function validatePropertyDeps(cxt, propertyDeps = cxt.schema) {
      const { gen, data: data2, it } = cxt;
      if (Object.keys(propertyDeps).length === 0)
        return;
      const missing2 = gen.let("missing");
      for (const prop in propertyDeps) {
        const deps = propertyDeps[prop];
        if (deps.length === 0)
          continue;
        const hasProperty = (0, code_1.propertyInData)(gen, data2, prop, it.opts.ownProperties);
        cxt.setParams({
          property: prop,
          depsCount: deps.length,
          deps: deps.join(", ")
        });
        if (it.allErrors) {
          gen.if(hasProperty, function() {
            for (const depProp of deps) {
              (0, code_1.checkReportMissingProp)(cxt, depProp);
            }
          });
        } else {
          gen.if((0, codegen_1._)(_c || (_c = __template(["", " && (", ")"])), hasProperty, (0, code_1.checkMissingProp)(cxt, deps, missing2)));
          (0, code_1.reportMissingProp)(cxt, missing2);
          gen.else();
        }
      }
    }
    exports.validatePropertyDeps = validatePropertyDeps;
    function validateSchemaDeps(cxt, schemaDeps = cxt.schema) {
      const { gen, data: data2, keyword, it } = cxt;
      const valid = gen.name("valid");
      for (const prop in schemaDeps) {
        if ((0, util_1.alwaysValidSchema)(it, schemaDeps[prop]))
          continue;
        gen.if(
          (0, code_1.propertyInData)(gen, data2, prop, it.opts.ownProperties),
          function() {
            const schCxt = cxt.subschema({ keyword, schemaProp: prop }, valid);
            cxt.mergeValidEvaluated(schCxt, valid);
          },
          function() {
            return gen.var(valid, true);
          }
          // TODO var
        );
        cxt.ok(valid);
      }
    }
    exports.validateSchemaDeps = validateSchemaDeps;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/propertyNames.js
var require_propertyNames = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/propertyNames.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var _a3;
    var error2 = {
      message: "property name must be valid",
      params: function({ params }) {
        return (0, codegen_1._)(_a3 || (_a3 = __template(["{propertyName: ", "}"])), params.propertyName);
      }
    };
    var def = {
      keyword: "propertyNames",
      type: "object",
      schemaType: ["object", "boolean"],
      error: error2,
      code(cxt) {
        const { gen, schema: schema3, data: data2, it } = cxt;
        if ((0, util_1.alwaysValidSchema)(it, schema3))
          return;
        const valid = gen.name("valid");
        gen.forIn("key", data2, function(key2) {
          cxt.setParams({ propertyName: key2 });
          cxt.subschema({
            keyword: "propertyNames",
            data: key2,
            dataTypes: ["string"],
            propertyName: key2,
            compositeRule: true
          }, valid);
          gen.if((0, codegen_1.not)(valid), function() {
            cxt.error(true);
            if (!it.allErrors)
              gen.break();
          });
        });
        cxt.ok(valid);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/additionalProperties.js
var require_additionalProperties = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/additionalProperties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var util_1 = require_util();
    var _a3;
    var error2 = {
      message: "must NOT have additional properties",
      params: function({ params }) {
        return (0, codegen_1._)(_a3 || (_a3 = __template(["{additionalProperty: ", "}"])), params.additionalProperty);
      }
    };
    var _b, _c, _d, _e;
    var def = {
      keyword: "additionalProperties",
      type: ["object"],
      schemaType: ["boolean", "object"],
      allowUndefined: true,
      trackErrors: true,
      error: error2,
      code(cxt) {
        const { gen, schema: schema3, parentSchema, data: data2, errsCount, it } = cxt;
        if (!errsCount)
          throw new Error("ajv implementation error");
        const { allErrors, opts } = it;
        it.props = true;
        if (opts.removeAdditional !== "all" && (0, util_1.alwaysValidSchema)(it, schema3))
          return;
        const props = (0, code_1.allSchemaProperties)(parentSchema.properties);
        const patProps = (0, code_1.allSchemaProperties)(parentSchema.patternProperties);
        checkAdditionalProperties();
        cxt.ok((0, codegen_1._)(_b || (_b = __template(["", " === ", ""])), errsCount, names_1.default.errors));
        function checkAdditionalProperties() {
          gen.forIn("key", data2, function(key2) {
            if (!props.length && !patProps.length)
              additionalPropertyCode(key2);
            else
              gen.if(isAdditional(key2), function() {
                return additionalPropertyCode(key2);
              });
          });
        }
        function isAdditional(key2) {
          let definedProp;
          if (props.length > 8) {
            const propsSchema = (0, util_1.schemaRefOrVal)(it, parentSchema.properties, "properties");
            definedProp = (0, code_1.isOwnProperty)(gen, propsSchema, key2);
          } else if (props.length) {
            definedProp = (0, codegen_1.or)(...props.map(function(p) {
              return (0, codegen_1._)(_c || (_c = __template(["", " === ", ""])), key2, p);
            }));
          } else {
            definedProp = codegen_1.nil;
          }
          if (patProps.length) {
            definedProp = (0, codegen_1.or)(definedProp, ...patProps.map(function(p) {
              return (0, codegen_1._)(_d || (_d = __template(["", ".test(", ")"])), (0, code_1.usePattern)(cxt, p), key2);
            }));
          }
          return (0, codegen_1.not)(definedProp);
        }
        function deleteAdditional(key2) {
          gen.code((0, codegen_1._)(_e || (_e = __template(["delete ", "[", "]"])), data2, key2));
        }
        function additionalPropertyCode(key2) {
          if (opts.removeAdditional === "all" || opts.removeAdditional && schema3 === false) {
            deleteAdditional(key2);
            return;
          }
          if (schema3 === false) {
            cxt.setParams({ additionalProperty: key2 });
            cxt.error();
            if (!allErrors)
              gen.break();
            return;
          }
          if (typeof schema3 == "object" && !(0, util_1.alwaysValidSchema)(it, schema3)) {
            const valid = gen.name("valid");
            if (opts.removeAdditional === "failing") {
              applyAdditionalSchema(key2, valid, false);
              gen.if((0, codegen_1.not)(valid), function() {
                cxt.reset();
                deleteAdditional(key2);
              });
            } else {
              applyAdditionalSchema(key2, valid);
              if (!allErrors)
                gen.if((0, codegen_1.not)(valid), function() {
                  return gen.break();
                });
            }
          }
        }
        function applyAdditionalSchema(key2, valid, errors) {
          const subschema = {
            keyword: "additionalProperties",
            dataProp: key2,
            dataPropType: util_1.Type.Str
          };
          if (errors === false) {
            Object.assign(subschema, {
              compositeRule: true,
              createErrors: false,
              allErrors: false
            });
          }
          cxt.subschema(subschema, valid);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/properties.js
var require_properties = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/properties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var validate_1 = require_validate();
    var code_1 = require_code2();
    var util_1 = require_util();
    var additionalProperties_1 = require_additionalProperties();
    var def = {
      keyword: "properties",
      type: "object",
      schemaType: "object",
      code(cxt) {
        const { gen, schema: schema3, parentSchema, data: data2, it } = cxt;
        if (it.opts.removeAdditional === "all" && parentSchema.additionalProperties === void 0) {
          additionalProperties_1.default.code(new validate_1.KeywordCxt(it, additionalProperties_1.default, "additionalProperties"));
        }
        const allProps = (0, code_1.allSchemaProperties)(schema3);
        for (const prop of allProps) {
          it.definedProperties.add(prop);
        }
        if (it.opts.unevaluated && allProps.length && it.props !== true) {
          it.props = util_1.mergeEvaluated.props(gen, (0, util_1.toHash)(allProps), it.props);
        }
        const properties2 = allProps.filter(function(p) {
          return !(0, util_1.alwaysValidSchema)(it, schema3[p]);
        });
        if (properties2.length === 0)
          return;
        const valid = gen.name("valid");
        for (const prop of properties2) {
          if (hasDefault(prop)) {
            applyPropertySchema(prop);
          } else {
            gen.if((0, code_1.propertyInData)(gen, data2, prop, it.opts.ownProperties));
            applyPropertySchema(prop);
            if (!it.allErrors)
              gen.else().var(valid, true);
            gen.endIf();
          }
          cxt.it.definedProperties.add(prop);
          cxt.ok(valid);
        }
        function hasDefault(prop) {
          return it.opts.useDefaults && !it.compositeRule && schema3[prop].default !== void 0;
        }
        function applyPropertySchema(prop) {
          cxt.subschema({
            keyword: "properties",
            schemaProp: prop,
            dataProp: prop
          }, valid);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/patternProperties.js
var require_patternProperties = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/patternProperties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var util_2 = require_util();
    var _a3, _b;
    var def = {
      keyword: "patternProperties",
      type: "object",
      schemaType: "object",
      code(cxt) {
        const { gen, schema: schema3, data: data2, parentSchema, it } = cxt;
        const { opts } = it;
        const patterns = (0, code_1.allSchemaProperties)(schema3);
        const alwaysValidPatterns = patterns.filter(function(p) {
          return (0, util_1.alwaysValidSchema)(it, schema3[p]);
        });
        if (patterns.length === 0 || alwaysValidPatterns.length === patterns.length && (!it.opts.unevaluated || it.props === true)) {
          return;
        }
        const checkProperties = opts.strictSchema && !opts.allowMatchingProperties && parentSchema.properties;
        const valid = gen.name("valid");
        if (it.props !== true && !(it.props instanceof codegen_1.Name)) {
          it.props = (0, util_2.evaluatedPropsToName)(gen, it.props);
        }
        const { props } = it;
        validatePatternProperties();
        function validatePatternProperties() {
          for (const pat of patterns) {
            if (checkProperties)
              checkMatchingProperties(pat);
            if (it.allErrors) {
              validateProperties(pat);
            } else {
              gen.var(valid, true);
              validateProperties(pat);
              gen.if(valid);
            }
          }
        }
        function checkMatchingProperties(pat) {
          for (const prop in checkProperties) {
            if (new RegExp(pat).test(prop)) {
              (0, util_1.checkStrictMode)(it, "property ".concat(prop, " matches pattern ").concat(pat, " (use allowMatchingProperties)"));
            }
          }
        }
        function validateProperties(pat) {
          gen.forIn("key", data2, function(key2) {
            gen.if((0, codegen_1._)(_a3 || (_a3 = __template(["", ".test(", ")"])), (0, code_1.usePattern)(cxt, pat), key2), function() {
              const alwaysValid = alwaysValidPatterns.includes(pat);
              if (!alwaysValid) {
                cxt.subschema({
                  keyword: "patternProperties",
                  schemaProp: pat,
                  dataProp: key2,
                  dataPropType: util_2.Type.Str
                }, valid);
              }
              if (it.opts.unevaluated && props !== true) {
                gen.assign((0, codegen_1._)(_b || (_b = __template(["", "[", "]"])), props, key2), true);
              } else if (!alwaysValid && !it.allErrors) {
                gen.if((0, codegen_1.not)(valid), function() {
                  return gen.break();
                });
              }
            });
          });
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/not.js
var require_not = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/not.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = require_util();
    var def = {
      keyword: "not",
      schemaType: ["object", "boolean"],
      trackErrors: true,
      code(cxt) {
        const { gen, schema: schema3, it } = cxt;
        if ((0, util_1.alwaysValidSchema)(it, schema3)) {
          cxt.fail();
          return;
        }
        const valid = gen.name("valid");
        cxt.subschema({
          keyword: "not",
          compositeRule: true,
          createErrors: false,
          allErrors: false
        }, valid);
        cxt.failResult(valid, function() {
          return cxt.reset();
        }, function() {
          return cxt.error();
        });
      },
      error: { message: "must NOT be valid" }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/anyOf.js
var require_anyOf = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/anyOf.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var def = {
      keyword: "anyOf",
      schemaType: "array",
      trackErrors: true,
      code: code_1.validateUnion,
      error: { message: "must match a schema in anyOf" }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/oneOf.js
var require_oneOf = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/oneOf.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var _a3;
    var error2 = {
      message: "must match exactly one schema in oneOf",
      params: function({ params }) {
        return (0, codegen_1._)(_a3 || (_a3 = __template(["{passingSchemas: ", "}"])), params.passing);
      }
    };
    var _b, _c;
    var def = {
      keyword: "oneOf",
      schemaType: "array",
      trackErrors: true,
      error: error2,
      code(cxt) {
        const { gen, schema: schema3, parentSchema, it } = cxt;
        if (!Array.isArray(schema3))
          throw new Error("ajv implementation error");
        if (it.opts.discriminator && parentSchema.discriminator)
          return;
        const schArr = schema3;
        const valid = gen.let("valid", false);
        const passing = gen.let("passing", null);
        const schValid = gen.name("_valid");
        cxt.setParams({ passing });
        gen.block(validateOneOf);
        cxt.result(valid, function() {
          return cxt.reset();
        }, function() {
          return cxt.error(true);
        });
        function validateOneOf() {
          schArr.forEach(function(sch, i) {
            let schCxt;
            if ((0, util_1.alwaysValidSchema)(it, sch)) {
              gen.var(schValid, true);
            } else {
              schCxt = cxt.subschema({
                keyword: "oneOf",
                schemaProp: i,
                compositeRule: true
              }, schValid);
            }
            if (i > 0) {
              gen.if((0, codegen_1._)(_b || (_b = __template(["", " && ", ""])), schValid, valid)).assign(valid, false).assign(passing, (0, codegen_1._)(_c || (_c = __template(["[", ", ", "]"])), passing, i)).else();
            }
            gen.if(schValid, function() {
              gen.assign(valid, true);
              gen.assign(passing, i);
              if (schCxt)
                cxt.mergeEvaluated(schCxt, codegen_1.Name);
            });
          });
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/allOf.js
var require_allOf = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/allOf.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = require_util();
    var def = {
      keyword: "allOf",
      schemaType: "array",
      code(cxt) {
        const { gen, schema: schema3, it } = cxt;
        if (!Array.isArray(schema3))
          throw new Error("ajv implementation error");
        const valid = gen.name("valid");
        schema3.forEach(function(sch, i) {
          if ((0, util_1.alwaysValidSchema)(it, sch))
            return;
          const schCxt = cxt.subschema({ keyword: "allOf", schemaProp: i }, valid);
          cxt.ok(valid);
          cxt.mergeEvaluated(schCxt);
        });
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/if.js
var require_if = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/if.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var _a3, _b;
    var error2 = {
      message: function({ params }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(['must match "', '" schema'])), params.ifClause);
      },
      params: function({ params }) {
        return (0, codegen_1._)(_b || (_b = __template(["{failingKeyword: ", "}"])), params.ifClause);
      }
    };
    var _c;
    var def = {
      keyword: "if",
      schemaType: ["object", "boolean"],
      trackErrors: true,
      error: error2,
      code(cxt) {
        const { gen, parentSchema, it } = cxt;
        if (parentSchema.then === void 0 && parentSchema.else === void 0) {
          (0, util_1.checkStrictMode)(it, '"if" without "then" and "else" is ignored');
        }
        const hasThen = hasSchema(it, "then");
        const hasElse = hasSchema(it, "else");
        if (!hasThen && !hasElse)
          return;
        const valid = gen.let("valid", true);
        const schValid = gen.name("_valid");
        validateIf();
        cxt.reset();
        if (hasThen && hasElse) {
          const ifClause = gen.let("ifClause");
          cxt.setParams({ ifClause });
          gen.if(schValid, validateClause("then", ifClause), validateClause("else", ifClause));
        } else if (hasThen) {
          gen.if(schValid, validateClause("then"));
        } else {
          gen.if((0, codegen_1.not)(schValid), validateClause("else"));
        }
        cxt.pass(valid, function() {
          return cxt.error(true);
        });
        function validateIf() {
          const schCxt = cxt.subschema({
            keyword: "if",
            compositeRule: true,
            createErrors: false,
            allErrors: false
          }, schValid);
          cxt.mergeEvaluated(schCxt);
        }
        function validateClause(keyword, ifClause) {
          return function() {
            const schCxt = cxt.subschema({ keyword }, schValid);
            gen.assign(valid, schValid);
            cxt.mergeValidEvaluated(schCxt, valid);
            if (ifClause)
              gen.assign(ifClause, (0, codegen_1._)(_c || (_c = __template(["", ""])), keyword));
            else
              cxt.setParams({ ifClause: keyword });
          };
        }
      }
    };
    function hasSchema(it, keyword) {
      const schema3 = it.schema[keyword];
      return schema3 !== void 0 && !(0, util_1.alwaysValidSchema)(it, schema3);
    }
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/thenElse.js
var require_thenElse = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/thenElse.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = require_util();
    var def = {
      keyword: ["then", "else"],
      schemaType: ["object", "boolean"],
      code({ keyword, parentSchema, it }) {
        if (parentSchema.if === void 0)
          (0, util_1.checkStrictMode)(it, '"'.concat(keyword, '" without "if" is ignored'));
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/index.js
var require_applicator = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var additionalItems_1 = require_additionalItems();
    var prefixItems_1 = require_prefixItems();
    var items_1 = require_items();
    var items2020_1 = require_items2020();
    var contains_1 = require_contains();
    var dependencies_1 = require_dependencies();
    var propertyNames_1 = require_propertyNames();
    var additionalProperties_1 = require_additionalProperties();
    var properties_1 = require_properties();
    var patternProperties_1 = require_patternProperties();
    var not_1 = require_not();
    var anyOf_1 = require_anyOf();
    var oneOf_1 = require_oneOf();
    var allOf_1 = require_allOf();
    var if_1 = require_if();
    var thenElse_1 = require_thenElse();
    function getApplicator(draft2020 = false) {
      const applicator = [
        // any
        not_1.default,
        anyOf_1.default,
        oneOf_1.default,
        allOf_1.default,
        if_1.default,
        thenElse_1.default,
        // object
        propertyNames_1.default,
        additionalProperties_1.default,
        dependencies_1.default,
        properties_1.default,
        patternProperties_1.default
      ];
      if (draft2020)
        applicator.push(prefixItems_1.default, items2020_1.default);
      else
        applicator.push(additionalItems_1.default, items_1.default);
      applicator.push(contains_1.default);
      return applicator;
    }
    exports.default = getApplicator;
  }
});

// node_modules/ajv/dist/vocabularies/format/format.js
var require_format = __commonJS({
  "node_modules/ajv/dist/vocabularies/format/format.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var _a3, _b;
    var error2 = {
      message: function({ schemaCode }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(['must match format "', '"'])), schemaCode);
      },
      params: function({ schemaCode }) {
        return (0, codegen_1._)(_b || (_b = __template(["{format: ", "}"])), schemaCode);
      }
    };
    var _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q;
    var def = {
      keyword: "format",
      type: ["number", "string"],
      schemaType: "string",
      $data: true,
      error: error2,
      code(cxt, ruleType) {
        const { gen, data: data2, $data, schema: schema3, schemaCode, it } = cxt;
        const { opts, errSchemaPath, schemaEnv, self } = it;
        if (!opts.validateFormats)
          return;
        if ($data)
          validate$DataFormat();
        else
          validateFormat();
        function validate$DataFormat() {
          const fmts = gen.scopeValue("formats", {
            ref: self.formats,
            code: opts.code.formats
          });
          const fDef = gen.const("fDef", (0, codegen_1._)(_c || (_c = __template(["", "[", "]"])), fmts, schemaCode));
          const fType = gen.let("fType");
          const format = gen.let("format");
          gen.if((0, codegen_1._)(_d || (_d = __template(["typeof ", ' == "object" && !(', " instanceof RegExp)"])), fDef, fDef), function() {
            return gen.assign(fType, (0, codegen_1._)(_e || (_e = __template(["", '.type || "string"'])), fDef)).assign(format, (0, codegen_1._)(_f || (_f = __template(["", ".validate"])), fDef));
          }, function() {
            return gen.assign(fType, (0, codegen_1._)(_g || (_g = __template(['"string"'])))).assign(format, fDef);
          });
          cxt.fail$data((0, codegen_1.or)(unknownFmt(), invalidFmt()));
          function unknownFmt() {
            if (opts.strictSchema === false)
              return codegen_1.nil;
            return (0, codegen_1._)(_h || (_h = __template(["", " && !", ""])), schemaCode, format);
          }
          function invalidFmt() {
            const callFormat = schemaEnv.$async ? (0, codegen_1._)(_i || (_i = __template(["(", ".async ? await ", "(", ") : ", "(", "))"])), fDef, format, data2, format, data2) : (0, codegen_1._)(_j || (_j = __template(["", "(", ")"])), format, data2);
            const validData = (0, codegen_1._)(_k || (_k = __template(["(typeof ", ' == "function" ? ', " : ", ".test(", "))"])), format, callFormat, format, data2);
            return (0, codegen_1._)(_l || (_l = __template(["", " && ", " !== true && ", " === ", " && !", ""])), format, format, fType, ruleType, validData);
          }
        }
        function validateFormat() {
          const formatDef = self.formats[schema3];
          if (!formatDef) {
            unknownFormat();
            return;
          }
          if (formatDef === true)
            return;
          const [fmtType, format, fmtRef] = getFormat(formatDef);
          if (fmtType === ruleType)
            cxt.pass(validCondition());
          function unknownFormat() {
            if (opts.strictSchema === false) {
              self.logger.warn(unknownMsg());
              return;
            }
            throw new Error(unknownMsg());
            function unknownMsg() {
              return 'unknown format "'.concat(schema3, '" ignored in schema at path "').concat(errSchemaPath, '"');
            }
          }
          function getFormat(fmtDef) {
            const code = fmtDef instanceof RegExp ? (0, codegen_1.regexpCode)(fmtDef) : opts.code.formats ? (0, codegen_1._)(_m || (_m = __template(["", "", ""])), opts.code.formats, (0, codegen_1.getProperty)(schema3)) : void 0;
            const fmt = gen.scopeValue("formats", { key: schema3, ref: fmtDef, code });
            if (typeof fmtDef == "object" && !(fmtDef instanceof RegExp)) {
              return [fmtDef.type || "string", fmtDef.validate, (0, codegen_1._)(_n || (_n = __template(["", ".validate"])), fmt)];
            }
            return ["string", fmtDef, fmt];
          }
          function validCondition() {
            if (typeof formatDef == "object" && !(formatDef instanceof RegExp) && formatDef.async) {
              if (!schemaEnv.$async)
                throw new Error("async format in sync schema");
              return (0, codegen_1._)(_o || (_o = __template(["await ", "(", ")"])), fmtRef, data2);
            }
            return typeof format == "function" ? (0, codegen_1._)(_p || (_p = __template(["", "(", ")"])), fmtRef, data2) : (0, codegen_1._)(_q || (_q = __template(["", ".test(", ")"])), fmtRef, data2);
          }
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/format/index.js
var require_format2 = __commonJS({
  "node_modules/ajv/dist/vocabularies/format/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var format_1 = require_format();
    var format = [format_1.default];
    exports.default = format;
  }
});

// node_modules/ajv/dist/vocabularies/metadata.js
var require_metadata = __commonJS({
  "node_modules/ajv/dist/vocabularies/metadata.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.contentVocabulary = exports.metadataVocabulary = void 0;
    exports.metadataVocabulary = [
      "title",
      "description",
      "default",
      "deprecated",
      "readOnly",
      "writeOnly",
      "examples"
    ];
    exports.contentVocabulary = [
      "contentMediaType",
      "contentEncoding",
      "contentSchema"
    ];
  }
});

// node_modules/ajv/dist/vocabularies/draft7.js
var require_draft7 = __commonJS({
  "node_modules/ajv/dist/vocabularies/draft7.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var core_1 = require_core2();
    var validation_1 = require_validation();
    var applicator_1 = require_applicator();
    var format_1 = require_format2();
    var metadata_1 = require_metadata();
    var draft7Vocabularies = [
      core_1.default,
      validation_1.default,
      (0, applicator_1.default)(),
      format_1.default,
      metadata_1.metadataVocabulary,
      metadata_1.contentVocabulary
    ];
    exports.default = draft7Vocabularies;
  }
});

// node_modules/ajv/dist/vocabularies/discriminator/types.js
var require_types = __commonJS({
  "node_modules/ajv/dist/vocabularies/discriminator/types.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.DiscrError = void 0;
    var DiscrError;
    (function(DiscrError2) {
      DiscrError2["Tag"] = "tag";
      DiscrError2["Mapping"] = "mapping";
    })(DiscrError || (exports.DiscrError = DiscrError = {}));
  }
});

// node_modules/ajv/dist/vocabularies/discriminator/index.js
var require_discriminator = __commonJS({
  "node_modules/ajv/dist/vocabularies/discriminator/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var types_1 = require_types();
    var compile_1 = require_compile();
    var ref_error_1 = require_ref_error();
    var util_1 = require_util();
    var _a3;
    var error2 = {
      message: function({ params: { discrError, tagName } }) {
        return discrError === types_1.DiscrError.Tag ? 'tag "'.concat(tagName, '" must be string') : 'value of tag "'.concat(tagName, '" must be in oneOf');
      },
      params: function({ params: { discrError, tag, tagName } }) {
        return (0, codegen_1._)(_a3 || (_a3 = __template(["{error: ", ", tag: ", ", tagValue: ", "}"])), discrError, tagName, tag);
      }
    };
    var _b, _c, _d;
    var def = {
      keyword: "discriminator",
      type: "object",
      schemaType: "object",
      error: error2,
      code(cxt) {
        const { gen, data: data2, schema: schema3, parentSchema, it } = cxt;
        const { oneOf } = parentSchema;
        if (!it.opts.discriminator) {
          throw new Error("discriminator: requires discriminator option");
        }
        const tagName = schema3.propertyName;
        if (typeof tagName != "string")
          throw new Error("discriminator: requires propertyName");
        if (schema3.mapping)
          throw new Error("discriminator: mapping is not supported");
        if (!oneOf)
          throw new Error("discriminator: requires oneOf keyword");
        const valid = gen.let("valid", false);
        const tag = gen.const("tag", (0, codegen_1._)(_b || (_b = __template(["", "", ""])), data2, (0, codegen_1.getProperty)(tagName)));
        gen.if((0, codegen_1._)(_c || (_c = __template(["typeof ", ' == "string"'])), tag), function() {
          return validateMapping();
        }, function() {
          return cxt.error(false, { discrError: types_1.DiscrError.Tag, tag, tagName });
        });
        cxt.ok(valid);
        function validateMapping() {
          const mapping2 = getMapping();
          gen.if(false);
          for (const tagValue in mapping2) {
            gen.elseIf((0, codegen_1._)(_d || (_d = __template(["", " === ", ""])), tag, tagValue));
            gen.assign(valid, applyTagSchema(mapping2[tagValue]));
          }
          gen.else();
          cxt.error(false, { discrError: types_1.DiscrError.Mapping, tag, tagName });
          gen.endIf();
        }
        function applyTagSchema(schemaProp) {
          const _valid = gen.name("valid");
          const schCxt = cxt.subschema({ keyword: "oneOf", schemaProp }, _valid);
          cxt.mergeEvaluated(schCxt, codegen_1.Name);
          return _valid;
        }
        function getMapping() {
          var _a4;
          const oneOfMapping = {};
          const topRequired = hasRequired(parentSchema);
          let tagRequired = true;
          for (let i = 0; i < oneOf.length; i++) {
            let sch = oneOf[i];
            if ((sch === null || sch === void 0 ? void 0 : sch.$ref) && !(0, util_1.schemaHasRulesButRef)(sch, it.self.RULES)) {
              const ref = sch.$ref;
              sch = compile_1.resolveRef.call(it.self, it.schemaEnv.root, it.baseId, ref);
              if (sch instanceof compile_1.SchemaEnv)
                sch = sch.schema;
              if (sch === void 0)
                throw new ref_error_1.default(it.opts.uriResolver, it.baseId, ref);
            }
            const propSch = (_a4 = sch === null || sch === void 0 ? void 0 : sch.properties) === null || _a4 === void 0 ? void 0 : _a4[tagName];
            if (typeof propSch != "object") {
              throw new Error('discriminator: oneOf subschemas (or referenced schemas) must have "properties/'.concat(tagName, '"'));
            }
            tagRequired = tagRequired && (topRequired || hasRequired(sch));
            addMappings(propSch, i);
          }
          if (!tagRequired)
            throw new Error('discriminator: "'.concat(tagName, '" must be required'));
          return oneOfMapping;
          function hasRequired({ required: required3 }) {
            return Array.isArray(required3) && required3.includes(tagName);
          }
          function addMappings(sch, i) {
            if (sch.const) {
              addMapping(sch.const, i);
            } else if (sch.enum) {
              for (const tagValue of sch.enum) {
                addMapping(tagValue, i);
              }
            } else {
              throw new Error('discriminator: "properties/'.concat(tagName, '" must have "const" or "enum"'));
            }
          }
          function addMapping(tagValue, i) {
            if (typeof tagValue != "string" || tagValue in oneOfMapping) {
              throw new Error('discriminator: "'.concat(tagName, '" values must be unique strings'));
            }
            oneOfMapping[tagValue] = i;
          }
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/refs/json-schema-draft-07.json
var require_json_schema_draft_07 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-draft-07.json"(exports, module) {
    module.exports = {
      $schema: "http://json-schema.org/draft-07/schema#",
      $id: "http://json-schema.org/draft-07/schema#",
      title: "Core schema meta-schema",
      definitions: {
        schemaArray: {
          type: "array",
          minItems: 1,
          items: { $ref: "#" }
        },
        nonNegativeInteger: {
          type: "integer",
          minimum: 0
        },
        nonNegativeIntegerDefault0: {
          allOf: [{ $ref: "#/definitions/nonNegativeInteger" }, { default: 0 }]
        },
        simpleTypes: {
          enum: ["array", "boolean", "integer", "null", "number", "object", "string"]
        },
        stringArray: {
          type: "array",
          items: { type: "string" },
          uniqueItems: true,
          default: []
        }
      },
      type: ["object", "boolean"],
      properties: {
        $id: {
          type: "string",
          format: "uri-reference"
        },
        $schema: {
          type: "string",
          format: "uri"
        },
        $ref: {
          type: "string",
          format: "uri-reference"
        },
        $comment: {
          type: "string"
        },
        title: {
          type: "string"
        },
        description: {
          type: "string"
        },
        default: true,
        readOnly: {
          type: "boolean",
          default: false
        },
        examples: {
          type: "array",
          items: true
        },
        multipleOf: {
          type: "number",
          exclusiveMinimum: 0
        },
        maximum: {
          type: "number"
        },
        exclusiveMaximum: {
          type: "number"
        },
        minimum: {
          type: "number"
        },
        exclusiveMinimum: {
          type: "number"
        },
        maxLength: { $ref: "#/definitions/nonNegativeInteger" },
        minLength: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
        pattern: {
          type: "string",
          format: "regex"
        },
        additionalItems: { $ref: "#" },
        items: {
          anyOf: [{ $ref: "#" }, { $ref: "#/definitions/schemaArray" }],
          default: true
        },
        maxItems: { $ref: "#/definitions/nonNegativeInteger" },
        minItems: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
        uniqueItems: {
          type: "boolean",
          default: false
        },
        contains: { $ref: "#" },
        maxProperties: { $ref: "#/definitions/nonNegativeInteger" },
        minProperties: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
        required: { $ref: "#/definitions/stringArray" },
        additionalProperties: { $ref: "#" },
        definitions: {
          type: "object",
          additionalProperties: { $ref: "#" },
          default: {}
        },
        properties: {
          type: "object",
          additionalProperties: { $ref: "#" },
          default: {}
        },
        patternProperties: {
          type: "object",
          additionalProperties: { $ref: "#" },
          propertyNames: { format: "regex" },
          default: {}
        },
        dependencies: {
          type: "object",
          additionalProperties: {
            anyOf: [{ $ref: "#" }, { $ref: "#/definitions/stringArray" }]
          }
        },
        propertyNames: { $ref: "#" },
        const: true,
        enum: {
          type: "array",
          items: true,
          minItems: 1,
          uniqueItems: true
        },
        type: {
          anyOf: [
            { $ref: "#/definitions/simpleTypes" },
            {
              type: "array",
              items: { $ref: "#/definitions/simpleTypes" },
              minItems: 1,
              uniqueItems: true
            }
          ]
        },
        format: { type: "string" },
        contentMediaType: { type: "string" },
        contentEncoding: { type: "string" },
        if: { $ref: "#" },
        then: { $ref: "#" },
        else: { $ref: "#" },
        allOf: { $ref: "#/definitions/schemaArray" },
        anyOf: { $ref: "#/definitions/schemaArray" },
        oneOf: { $ref: "#/definitions/schemaArray" },
        not: { $ref: "#" }
      },
      default: true
    };
  }
});

// node_modules/ajv/dist/ajv.js
var require_ajv = __commonJS({
  "node_modules/ajv/dist/ajv.js"(exports, module) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.MissingRefError = exports.ValidationError = exports.CodeGen = exports.Name = exports.nil = exports.stringify = exports.str = exports._ = exports.KeywordCxt = exports.Ajv = void 0;
    var core_1 = require_core();
    var draft7_1 = require_draft7();
    var discriminator_1 = require_discriminator();
    var draft7MetaSchema = require_json_schema_draft_07();
    var META_SUPPORT_DATA = ["/properties"];
    var META_SCHEMA_ID = "http://json-schema.org/draft-07/schema";
    var Ajv2 = class extends core_1.default {
      _addVocabularies() {
        var _this = this;
        super._addVocabularies();
        draft7_1.default.forEach(function(v) {
          return _this.addVocabulary(v);
        });
        if (this.opts.discriminator)
          this.addKeyword(discriminator_1.default);
      }
      _addDefaultMetaSchema() {
        super._addDefaultMetaSchema();
        if (!this.opts.meta)
          return;
        const metaSchema = this.opts.$data ? this.$dataMetaSchema(draft7MetaSchema, META_SUPPORT_DATA) : draft7MetaSchema;
        this.addMetaSchema(metaSchema, META_SCHEMA_ID, false);
        this.refs["http://json-schema.org/schema"] = META_SCHEMA_ID;
      }
      defaultMeta() {
        return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(META_SCHEMA_ID) ? META_SCHEMA_ID : void 0);
      }
    };
    exports.Ajv = Ajv2;
    module.exports = exports = Ajv2;
    module.exports.Ajv = Ajv2;
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = Ajv2;
    var validate_1 = require_validate();
    Object.defineProperty(exports, "KeywordCxt", { enumerable: true, get: function() {
      return validate_1.KeywordCxt;
    } });
    var codegen_1 = require_codegen();
    Object.defineProperty(exports, "_", { enumerable: true, get: function() {
      return codegen_1._;
    } });
    Object.defineProperty(exports, "str", { enumerable: true, get: function() {
      return codegen_1.str;
    } });
    Object.defineProperty(exports, "stringify", { enumerable: true, get: function() {
      return codegen_1.stringify;
    } });
    Object.defineProperty(exports, "nil", { enumerable: true, get: function() {
      return codegen_1.nil;
    } });
    Object.defineProperty(exports, "Name", { enumerable: true, get: function() {
      return codegen_1.Name;
    } });
    Object.defineProperty(exports, "CodeGen", { enumerable: true, get: function() {
      return codegen_1.CodeGen;
    } });
    var validation_error_1 = require_validation_error();
    Object.defineProperty(exports, "ValidationError", { enumerable: true, get: function() {
      return validation_error_1.default;
    } });
    var ref_error_1 = require_ref_error();
    Object.defineProperty(exports, "MissingRefError", { enumerable: true, get: function() {
      return ref_error_1.default;
    } });
  }
});

// node_modules/ajv/dist/vocabularies/dynamic/dynamicAnchor.js
var require_dynamicAnchor = __commonJS({
  "node_modules/ajv/dist/vocabularies/dynamic/dynamicAnchor.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.dynamicAnchor = void 0;
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var compile_1 = require_compile();
    var ref_1 = require_ref();
    var def = {
      keyword: "$dynamicAnchor",
      schemaType: "string",
      code: function(cxt) {
        return dynamicAnchor(cxt, cxt.schema);
      }
    };
    var _a3, _b;
    function dynamicAnchor(cxt, anchor2) {
      const { gen, it } = cxt;
      it.schemaEnv.root.dynamicAnchors[anchor2] = true;
      const v = (0, codegen_1._)(_a3 || (_a3 = __template(["", "", ""])), names_1.default.dynamicAnchors, (0, codegen_1.getProperty)(anchor2));
      const validate2 = it.errSchemaPath === "#" ? it.validateName : _getValidate(cxt);
      gen.if((0, codegen_1._)(_b || (_b = __template(["!", ""])), v), function() {
        return gen.assign(v, validate2);
      });
    }
    exports.dynamicAnchor = dynamicAnchor;
    function _getValidate(cxt) {
      const { schemaEnv, schema: schema3, self } = cxt.it;
      const { root, baseId, localRefs, meta } = schemaEnv.root;
      const { schemaId } = self.opts;
      const sch = new compile_1.SchemaEnv({ schema: schema3, schemaId, root, baseId, localRefs, meta });
      compile_1.compileSchema.call(self, sch);
      return (0, ref_1.getValidate)(cxt, sch);
    }
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/dynamic/dynamicRef.js
var require_dynamicRef = __commonJS({
  "node_modules/ajv/dist/vocabularies/dynamic/dynamicRef.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.dynamicRef = void 0;
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var ref_1 = require_ref();
    var def = {
      keyword: "$dynamicRef",
      schemaType: "string",
      code: function(cxt) {
        return dynamicRef(cxt, cxt.schema);
      }
    };
    var _a3;
    function dynamicRef(cxt, ref) {
      const { gen, keyword, it } = cxt;
      if (ref[0] !== "#")
        throw new Error('"'.concat(keyword, '" only supports hash fragment reference'));
      const anchor2 = ref.slice(1);
      if (it.allErrors) {
        _dynamicRef();
      } else {
        const valid = gen.let("valid", false);
        _dynamicRef(valid);
        cxt.ok(valid);
      }
      function _dynamicRef(valid) {
        if (it.schemaEnv.root.dynamicAnchors[anchor2]) {
          const v = gen.let("_v", (0, codegen_1._)(_a3 || (_a3 = __template(["", "", ""])), names_1.default.dynamicAnchors, (0, codegen_1.getProperty)(anchor2)));
          gen.if(v, _callRef(v, valid), _callRef(it.validateName, valid));
        } else {
          _callRef(it.validateName, valid)();
        }
      }
      function _callRef(validate2, valid) {
        return valid ? function() {
          return gen.block(function() {
            (0, ref_1.callRef)(cxt, validate2);
            gen.let(valid, true);
          });
        } : function() {
          return (0, ref_1.callRef)(cxt, validate2);
        };
      }
    }
    exports.dynamicRef = dynamicRef;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/dynamic/recursiveAnchor.js
var require_recursiveAnchor = __commonJS({
  "node_modules/ajv/dist/vocabularies/dynamic/recursiveAnchor.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var dynamicAnchor_1 = require_dynamicAnchor();
    var util_1 = require_util();
    var def = {
      keyword: "$recursiveAnchor",
      schemaType: "boolean",
      code(cxt) {
        if (cxt.schema)
          (0, dynamicAnchor_1.dynamicAnchor)(cxt, "");
        else
          (0, util_1.checkStrictMode)(cxt.it, "$recursiveAnchor: false is ignored");
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/dynamic/recursiveRef.js
var require_recursiveRef = __commonJS({
  "node_modules/ajv/dist/vocabularies/dynamic/recursiveRef.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var dynamicRef_1 = require_dynamicRef();
    var def = {
      keyword: "$recursiveRef",
      schemaType: "string",
      code: function(cxt) {
        return (0, dynamicRef_1.dynamicRef)(cxt, cxt.schema);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/dynamic/index.js
var require_dynamic = __commonJS({
  "node_modules/ajv/dist/vocabularies/dynamic/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var dynamicAnchor_1 = require_dynamicAnchor();
    var dynamicRef_1 = require_dynamicRef();
    var recursiveAnchor_1 = require_recursiveAnchor();
    var recursiveRef_1 = require_recursiveRef();
    var dynamic = [dynamicAnchor_1.default, dynamicRef_1.default, recursiveAnchor_1.default, recursiveRef_1.default];
    exports.default = dynamic;
  }
});

// node_modules/ajv/dist/vocabularies/validation/dependentRequired.js
var require_dependentRequired = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/dependentRequired.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var dependencies_1 = require_dependencies();
    var def = {
      keyword: "dependentRequired",
      type: "object",
      schemaType: "object",
      error: dependencies_1.error,
      code: function(cxt) {
        return (0, dependencies_1.validatePropertyDeps)(cxt);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/dependentSchemas.js
var require_dependentSchemas = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/dependentSchemas.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var dependencies_1 = require_dependencies();
    var def = {
      keyword: "dependentSchemas",
      type: "object",
      schemaType: "object",
      code: function(cxt) {
        return (0, dependencies_1.validateSchemaDeps)(cxt);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitContains.js
var require_limitContains = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitContains.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = require_util();
    var def = {
      keyword: ["maxContains", "minContains"],
      type: "array",
      schemaType: "number",
      code({ keyword, parentSchema, it }) {
        if (parentSchema.contains === void 0) {
          (0, util_1.checkStrictMode)(it, '"'.concat(keyword, '" without "contains" is ignored'));
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/next.js
var require_next = __commonJS({
  "node_modules/ajv/dist/vocabularies/next.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var dependentRequired_1 = require_dependentRequired();
    var dependentSchemas_1 = require_dependentSchemas();
    var limitContains_1 = require_limitContains();
    var next = [dependentRequired_1.default, dependentSchemas_1.default, limitContains_1.default];
    exports.default = next;
  }
});

// node_modules/ajv/dist/vocabularies/unevaluated/unevaluatedProperties.js
var require_unevaluatedProperties = __commonJS({
  "node_modules/ajv/dist/vocabularies/unevaluated/unevaluatedProperties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var names_1 = require_names();
    var _a3;
    var error2 = {
      message: "must NOT have unevaluated properties",
      params: function({ params }) {
        return (0, codegen_1._)(_a3 || (_a3 = __template(["{unevaluatedProperty: ", "}"])), params.unevaluatedProperty);
      }
    };
    var _b, _c, _d, _e;
    var def = {
      keyword: "unevaluatedProperties",
      type: "object",
      schemaType: ["boolean", "object"],
      trackErrors: true,
      error: error2,
      code(cxt) {
        const { gen, schema: schema3, data: data2, errsCount, it } = cxt;
        if (!errsCount)
          throw new Error("ajv implementation error");
        const { allErrors, props } = it;
        if (props instanceof codegen_1.Name) {
          gen.if((0, codegen_1._)(_b || (_b = __template(["", " !== true"])), props), function() {
            return gen.forIn("key", data2, function(key2) {
              return gen.if(unevaluatedDynamic(props, key2), function() {
                return unevaluatedPropCode(key2);
              });
            });
          });
        } else if (props !== true) {
          gen.forIn("key", data2, function(key2) {
            return props === void 0 ? unevaluatedPropCode(key2) : gen.if(unevaluatedStatic(props, key2), function() {
              return unevaluatedPropCode(key2);
            });
          });
        }
        it.props = true;
        cxt.ok((0, codegen_1._)(_c || (_c = __template(["", " === ", ""])), errsCount, names_1.default.errors));
        function unevaluatedPropCode(key2) {
          if (schema3 === false) {
            cxt.setParams({ unevaluatedProperty: key2 });
            cxt.error();
            if (!allErrors)
              gen.break();
            return;
          }
          if (!(0, util_1.alwaysValidSchema)(it, schema3)) {
            const valid = gen.name("valid");
            cxt.subschema({
              keyword: "unevaluatedProperties",
              dataProp: key2,
              dataPropType: util_1.Type.Str
            }, valid);
            if (!allErrors)
              gen.if((0, codegen_1.not)(valid), function() {
                return gen.break();
              });
          }
        }
        function unevaluatedDynamic(evaluatedProps, key2) {
          return (0, codegen_1._)(_d || (_d = __template(["!", " || !", "[", "]"])), evaluatedProps, evaluatedProps, key2);
        }
        function unevaluatedStatic(evaluatedProps, key2) {
          const ps = [];
          for (const p in evaluatedProps) {
            if (evaluatedProps[p] === true)
              ps.push((0, codegen_1._)(_e || (_e = __template(["", " !== ", ""])), key2, p));
          }
          return (0, codegen_1.and)(...ps);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/unevaluated/unevaluatedItems.js
var require_unevaluatedItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/unevaluated/unevaluatedItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var _a3, _b;
    var error2 = {
      message: function({ params: { len } }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["must NOT have more than ", " items"])), len);
      },
      params: function({ params: { len } }) {
        return (0, codegen_1._)(_b || (_b = __template(["{limit: ", "}"])), len);
      }
    };
    var _c, _d, _e;
    var def = {
      keyword: "unevaluatedItems",
      type: "array",
      schemaType: ["boolean", "object"],
      error: error2,
      code(cxt) {
        const { gen, schema: schema3, data: data2, it } = cxt;
        const items = it.items || 0;
        if (items === true)
          return;
        const len = gen.const("len", (0, codegen_1._)(_c || (_c = __template(["", ".length"])), data2));
        if (schema3 === false) {
          cxt.setParams({ len: items });
          cxt.fail((0, codegen_1._)(_d || (_d = __template(["", " > ", ""])), len, items));
        } else if (typeof schema3 == "object" && !(0, util_1.alwaysValidSchema)(it, schema3)) {
          const valid = gen.var("valid", (0, codegen_1._)(_e || (_e = __template(["", " <= ", ""])), len, items));
          gen.if((0, codegen_1.not)(valid), function() {
            return validateItems(valid, items);
          });
          cxt.ok(valid);
        }
        it.items = true;
        function validateItems(valid, from) {
          gen.forRange("i", from, len, function(i) {
            cxt.subschema({ keyword: "unevaluatedItems", dataProp: i, dataPropType: util_1.Type.Num }, valid);
            if (!it.allErrors)
              gen.if((0, codegen_1.not)(valid), function() {
                return gen.break();
              });
          });
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/unevaluated/index.js
var require_unevaluated = __commonJS({
  "node_modules/ajv/dist/vocabularies/unevaluated/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var unevaluatedProperties_1 = require_unevaluatedProperties();
    var unevaluatedItems_1 = require_unevaluatedItems();
    var unevaluated = [unevaluatedProperties_1.default, unevaluatedItems_1.default];
    exports.default = unevaluated;
  }
});

// node_modules/ajv/dist/refs/json-schema-2019-09/schema.json
var require_schema = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2019-09/schema.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2019-09/schema",
      $id: "https://json-schema.org/draft/2019-09/schema",
      $vocabulary: {
        "https://json-schema.org/draft/2019-09/vocab/core": true,
        "https://json-schema.org/draft/2019-09/vocab/applicator": true,
        "https://json-schema.org/draft/2019-09/vocab/validation": true,
        "https://json-schema.org/draft/2019-09/vocab/meta-data": true,
        "https://json-schema.org/draft/2019-09/vocab/format": false,
        "https://json-schema.org/draft/2019-09/vocab/content": true
      },
      $recursiveAnchor: true,
      title: "Core and Validation specifications meta-schema",
      allOf: [
        { $ref: "meta/core" },
        { $ref: "meta/applicator" },
        { $ref: "meta/validation" },
        { $ref: "meta/meta-data" },
        { $ref: "meta/format" },
        { $ref: "meta/content" }
      ],
      type: ["object", "boolean"],
      properties: {
        definitions: {
          $comment: "While no longer an official keyword as it is replaced by $defs, this keyword is retained in the meta-schema to prevent incompatible extensions as it remains in common use.",
          type: "object",
          additionalProperties: { $recursiveRef: "#" },
          default: {}
        },
        dependencies: {
          $comment: '"dependencies" is no longer a keyword, but schema authors should avoid redefining it to facilitate a smooth transition to "dependentSchemas" and "dependentRequired"',
          type: "object",
          additionalProperties: {
            anyOf: [{ $recursiveRef: "#" }, { $ref: "meta/validation#/$defs/stringArray" }]
          }
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2019-09/meta/applicator.json
var require_applicator2 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2019-09/meta/applicator.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2019-09/schema",
      $id: "https://json-schema.org/draft/2019-09/meta/applicator",
      $vocabulary: {
        "https://json-schema.org/draft/2019-09/vocab/applicator": true
      },
      $recursiveAnchor: true,
      title: "Applicator vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        additionalItems: { $recursiveRef: "#" },
        unevaluatedItems: { $recursiveRef: "#" },
        items: {
          anyOf: [{ $recursiveRef: "#" }, { $ref: "#/$defs/schemaArray" }]
        },
        contains: { $recursiveRef: "#" },
        additionalProperties: { $recursiveRef: "#" },
        unevaluatedProperties: { $recursiveRef: "#" },
        properties: {
          type: "object",
          additionalProperties: { $recursiveRef: "#" },
          default: {}
        },
        patternProperties: {
          type: "object",
          additionalProperties: { $recursiveRef: "#" },
          propertyNames: { format: "regex" },
          default: {}
        },
        dependentSchemas: {
          type: "object",
          additionalProperties: {
            $recursiveRef: "#"
          }
        },
        propertyNames: { $recursiveRef: "#" },
        if: { $recursiveRef: "#" },
        then: { $recursiveRef: "#" },
        else: { $recursiveRef: "#" },
        allOf: { $ref: "#/$defs/schemaArray" },
        anyOf: { $ref: "#/$defs/schemaArray" },
        oneOf: { $ref: "#/$defs/schemaArray" },
        not: { $recursiveRef: "#" }
      },
      $defs: {
        schemaArray: {
          type: "array",
          minItems: 1,
          items: { $recursiveRef: "#" }
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2019-09/meta/content.json
var require_content = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2019-09/meta/content.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2019-09/schema",
      $id: "https://json-schema.org/draft/2019-09/meta/content",
      $vocabulary: {
        "https://json-schema.org/draft/2019-09/vocab/content": true
      },
      $recursiveAnchor: true,
      title: "Content vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        contentMediaType: { type: "string" },
        contentEncoding: { type: "string" },
        contentSchema: { $recursiveRef: "#" }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2019-09/meta/core.json
var require_core3 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2019-09/meta/core.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2019-09/schema",
      $id: "https://json-schema.org/draft/2019-09/meta/core",
      $vocabulary: {
        "https://json-schema.org/draft/2019-09/vocab/core": true
      },
      $recursiveAnchor: true,
      title: "Core vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        $id: {
          type: "string",
          format: "uri-reference",
          $comment: "Non-empty fragments not allowed.",
          pattern: "^[^#]*#?$"
        },
        $schema: {
          type: "string",
          format: "uri"
        },
        $anchor: {
          type: "string",
          pattern: "^[A-Za-z][-A-Za-z0-9.:_]*$"
        },
        $ref: {
          type: "string",
          format: "uri-reference"
        },
        $recursiveRef: {
          type: "string",
          format: "uri-reference"
        },
        $recursiveAnchor: {
          type: "boolean",
          default: false
        },
        $vocabulary: {
          type: "object",
          propertyNames: {
            type: "string",
            format: "uri"
          },
          additionalProperties: {
            type: "boolean"
          }
        },
        $comment: {
          type: "string"
        },
        $defs: {
          type: "object",
          additionalProperties: { $recursiveRef: "#" },
          default: {}
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2019-09/meta/format.json
var require_format3 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2019-09/meta/format.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2019-09/schema",
      $id: "https://json-schema.org/draft/2019-09/meta/format",
      $vocabulary: {
        "https://json-schema.org/draft/2019-09/vocab/format": true
      },
      $recursiveAnchor: true,
      title: "Format vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        format: { type: "string" }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2019-09/meta/meta-data.json
var require_meta_data = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2019-09/meta/meta-data.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2019-09/schema",
      $id: "https://json-schema.org/draft/2019-09/meta/meta-data",
      $vocabulary: {
        "https://json-schema.org/draft/2019-09/vocab/meta-data": true
      },
      $recursiveAnchor: true,
      title: "Meta-data vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        title: {
          type: "string"
        },
        description: {
          type: "string"
        },
        default: true,
        deprecated: {
          type: "boolean",
          default: false
        },
        readOnly: {
          type: "boolean",
          default: false
        },
        writeOnly: {
          type: "boolean",
          default: false
        },
        examples: {
          type: "array",
          items: true
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2019-09/meta/validation.json
var require_validation2 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2019-09/meta/validation.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2019-09/schema",
      $id: "https://json-schema.org/draft/2019-09/meta/validation",
      $vocabulary: {
        "https://json-schema.org/draft/2019-09/vocab/validation": true
      },
      $recursiveAnchor: true,
      title: "Validation vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        multipleOf: {
          type: "number",
          exclusiveMinimum: 0
        },
        maximum: {
          type: "number"
        },
        exclusiveMaximum: {
          type: "number"
        },
        minimum: {
          type: "number"
        },
        exclusiveMinimum: {
          type: "number"
        },
        maxLength: { $ref: "#/$defs/nonNegativeInteger" },
        minLength: { $ref: "#/$defs/nonNegativeIntegerDefault0" },
        pattern: {
          type: "string",
          format: "regex"
        },
        maxItems: { $ref: "#/$defs/nonNegativeInteger" },
        minItems: { $ref: "#/$defs/nonNegativeIntegerDefault0" },
        uniqueItems: {
          type: "boolean",
          default: false
        },
        maxContains: { $ref: "#/$defs/nonNegativeInteger" },
        minContains: {
          $ref: "#/$defs/nonNegativeInteger",
          default: 1
        },
        maxProperties: { $ref: "#/$defs/nonNegativeInteger" },
        minProperties: { $ref: "#/$defs/nonNegativeIntegerDefault0" },
        required: { $ref: "#/$defs/stringArray" },
        dependentRequired: {
          type: "object",
          additionalProperties: {
            $ref: "#/$defs/stringArray"
          }
        },
        const: true,
        enum: {
          type: "array",
          items: true
        },
        type: {
          anyOf: [
            { $ref: "#/$defs/simpleTypes" },
            {
              type: "array",
              items: { $ref: "#/$defs/simpleTypes" },
              minItems: 1,
              uniqueItems: true
            }
          ]
        }
      },
      $defs: {
        nonNegativeInteger: {
          type: "integer",
          minimum: 0
        },
        nonNegativeIntegerDefault0: {
          $ref: "#/$defs/nonNegativeInteger",
          default: 0
        },
        simpleTypes: {
          enum: ["array", "boolean", "integer", "null", "number", "object", "string"]
        },
        stringArray: {
          type: "array",
          items: { type: "string" },
          uniqueItems: true,
          default: []
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2019-09/index.js
var require_json_schema_2019_09 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2019-09/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var metaSchema = require_schema();
    var applicator = require_applicator2();
    var content = require_content();
    var core = require_core3();
    var format = require_format3();
    var metadata2 = require_meta_data();
    var validation2 = require_validation2();
    var META_SUPPORT_DATA = ["/properties"];
    function addMetaSchema2019($data) {
      var _this = this;
      ;
      [
        metaSchema,
        applicator,
        content,
        core,
        with$data(this, format),
        metadata2,
        with$data(this, validation2)
      ].forEach(function(sch) {
        return _this.addMetaSchema(sch, void 0, false);
      });
      return this;
      function with$data(ajv, sch) {
        return $data ? ajv.$dataMetaSchema(sch, META_SUPPORT_DATA) : sch;
      }
    }
    exports.default = addMetaSchema2019;
  }
});

// node_modules/ajv/dist/2019.js
var require__ = __commonJS({
  "node_modules/ajv/dist/2019.js"(exports, module) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.MissingRefError = exports.ValidationError = exports.CodeGen = exports.Name = exports.nil = exports.stringify = exports.str = exports._ = exports.KeywordCxt = exports.Ajv2019 = void 0;
    var core_1 = require_core();
    var draft7_1 = require_draft7();
    var dynamic_1 = require_dynamic();
    var next_1 = require_next();
    var unevaluated_1 = require_unevaluated();
    var discriminator_1 = require_discriminator();
    var json_schema_2019_09_1 = require_json_schema_2019_09();
    var META_SCHEMA_ID = "https://json-schema.org/draft/2019-09/schema";
    var Ajv20192 = class extends core_1.default {
      constructor(opts = {}) {
        super({
          ...opts,
          dynamicRef: true,
          next: true,
          unevaluated: true
        });
      }
      _addVocabularies() {
        var _this = this;
        super._addVocabularies();
        this.addVocabulary(dynamic_1.default);
        draft7_1.default.forEach(function(v) {
          return _this.addVocabulary(v);
        });
        this.addVocabulary(next_1.default);
        this.addVocabulary(unevaluated_1.default);
        if (this.opts.discriminator)
          this.addKeyword(discriminator_1.default);
      }
      _addDefaultMetaSchema() {
        super._addDefaultMetaSchema();
        const { $data, meta } = this.opts;
        if (!meta)
          return;
        json_schema_2019_09_1.default.call(this, $data);
        this.refs["http://json-schema.org/schema"] = META_SCHEMA_ID;
      }
      defaultMeta() {
        return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(META_SCHEMA_ID) ? META_SCHEMA_ID : void 0);
      }
    };
    exports.Ajv2019 = Ajv20192;
    module.exports = exports = Ajv20192;
    module.exports.Ajv2019 = Ajv20192;
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = Ajv20192;
    var validate_1 = require_validate();
    Object.defineProperty(exports, "KeywordCxt", { enumerable: true, get: function() {
      return validate_1.KeywordCxt;
    } });
    var codegen_1 = require_codegen();
    Object.defineProperty(exports, "_", { enumerable: true, get: function() {
      return codegen_1._;
    } });
    Object.defineProperty(exports, "str", { enumerable: true, get: function() {
      return codegen_1.str;
    } });
    Object.defineProperty(exports, "stringify", { enumerable: true, get: function() {
      return codegen_1.stringify;
    } });
    Object.defineProperty(exports, "nil", { enumerable: true, get: function() {
      return codegen_1.nil;
    } });
    Object.defineProperty(exports, "Name", { enumerable: true, get: function() {
      return codegen_1.Name;
    } });
    Object.defineProperty(exports, "CodeGen", { enumerable: true, get: function() {
      return codegen_1.CodeGen;
    } });
    var validation_error_1 = require_validation_error();
    Object.defineProperty(exports, "ValidationError", { enumerable: true, get: function() {
      return validation_error_1.default;
    } });
    var ref_error_1 = require_ref_error();
    Object.defineProperty(exports, "MissingRefError", { enumerable: true, get: function() {
      return ref_error_1.default;
    } });
  }
});

// node_modules/ajv/dist/vocabularies/draft2020.js
var require_draft2020 = __commonJS({
  "node_modules/ajv/dist/vocabularies/draft2020.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var core_1 = require_core2();
    var validation_1 = require_validation();
    var applicator_1 = require_applicator();
    var dynamic_1 = require_dynamic();
    var next_1 = require_next();
    var unevaluated_1 = require_unevaluated();
    var format_1 = require_format2();
    var metadata_1 = require_metadata();
    var draft2020Vocabularies = [
      dynamic_1.default,
      core_1.default,
      validation_1.default,
      (0, applicator_1.default)(true),
      format_1.default,
      metadata_1.metadataVocabulary,
      metadata_1.contentVocabulary,
      next_1.default,
      unevaluated_1.default
    ];
    exports.default = draft2020Vocabularies;
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/schema.json
var require_schema2 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/schema.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: "https://json-schema.org/draft/2020-12/schema",
      $vocabulary: {
        "https://json-schema.org/draft/2020-12/vocab/core": true,
        "https://json-schema.org/draft/2020-12/vocab/applicator": true,
        "https://json-schema.org/draft/2020-12/vocab/unevaluated": true,
        "https://json-schema.org/draft/2020-12/vocab/validation": true,
        "https://json-schema.org/draft/2020-12/vocab/meta-data": true,
        "https://json-schema.org/draft/2020-12/vocab/format-annotation": true,
        "https://json-schema.org/draft/2020-12/vocab/content": true
      },
      $dynamicAnchor: "meta",
      title: "Core and Validation specifications meta-schema",
      allOf: [
        { $ref: "meta/core" },
        { $ref: "meta/applicator" },
        { $ref: "meta/unevaluated" },
        { $ref: "meta/validation" },
        { $ref: "meta/meta-data" },
        { $ref: "meta/format-annotation" },
        { $ref: "meta/content" }
      ],
      type: ["object", "boolean"],
      $comment: "This meta-schema also defines keywords that have appeared in previous drafts in order to prevent incompatible extensions as they remain in common use.",
      properties: {
        definitions: {
          $comment: '"definitions" has been replaced by "$defs".',
          type: "object",
          additionalProperties: { $dynamicRef: "#meta" },
          deprecated: true,
          default: {}
        },
        dependencies: {
          $comment: '"dependencies" has been split and replaced by "dependentSchemas" and "dependentRequired" in order to serve their differing semantics.',
          type: "object",
          additionalProperties: {
            anyOf: [{ $dynamicRef: "#meta" }, { $ref: "meta/validation#/$defs/stringArray" }]
          },
          deprecated: true,
          default: {}
        },
        $recursiveAnchor: {
          $comment: '"$recursiveAnchor" has been replaced by "$dynamicAnchor".',
          $ref: "meta/core#/$defs/anchorString",
          deprecated: true
        },
        $recursiveRef: {
          $comment: '"$recursiveRef" has been replaced by "$dynamicRef".',
          $ref: "meta/core#/$defs/uriReferenceString",
          deprecated: true
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/meta/applicator.json
var require_applicator3 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/meta/applicator.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: "https://json-schema.org/draft/2020-12/meta/applicator",
      $vocabulary: {
        "https://json-schema.org/draft/2020-12/vocab/applicator": true
      },
      $dynamicAnchor: "meta",
      title: "Applicator vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        prefixItems: { $ref: "#/$defs/schemaArray" },
        items: { $dynamicRef: "#meta" },
        contains: { $dynamicRef: "#meta" },
        additionalProperties: { $dynamicRef: "#meta" },
        properties: {
          type: "object",
          additionalProperties: { $dynamicRef: "#meta" },
          default: {}
        },
        patternProperties: {
          type: "object",
          additionalProperties: { $dynamicRef: "#meta" },
          propertyNames: { format: "regex" },
          default: {}
        },
        dependentSchemas: {
          type: "object",
          additionalProperties: { $dynamicRef: "#meta" },
          default: {}
        },
        propertyNames: { $dynamicRef: "#meta" },
        if: { $dynamicRef: "#meta" },
        then: { $dynamicRef: "#meta" },
        else: { $dynamicRef: "#meta" },
        allOf: { $ref: "#/$defs/schemaArray" },
        anyOf: { $ref: "#/$defs/schemaArray" },
        oneOf: { $ref: "#/$defs/schemaArray" },
        not: { $dynamicRef: "#meta" }
      },
      $defs: {
        schemaArray: {
          type: "array",
          minItems: 1,
          items: { $dynamicRef: "#meta" }
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/meta/unevaluated.json
var require_unevaluated2 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/meta/unevaluated.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: "https://json-schema.org/draft/2020-12/meta/unevaluated",
      $vocabulary: {
        "https://json-schema.org/draft/2020-12/vocab/unevaluated": true
      },
      $dynamicAnchor: "meta",
      title: "Unevaluated applicator vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        unevaluatedItems: { $dynamicRef: "#meta" },
        unevaluatedProperties: { $dynamicRef: "#meta" }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/meta/content.json
var require_content2 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/meta/content.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: "https://json-schema.org/draft/2020-12/meta/content",
      $vocabulary: {
        "https://json-schema.org/draft/2020-12/vocab/content": true
      },
      $dynamicAnchor: "meta",
      title: "Content vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        contentEncoding: { type: "string" },
        contentMediaType: { type: "string" },
        contentSchema: { $dynamicRef: "#meta" }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/meta/core.json
var require_core4 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/meta/core.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: "https://json-schema.org/draft/2020-12/meta/core",
      $vocabulary: {
        "https://json-schema.org/draft/2020-12/vocab/core": true
      },
      $dynamicAnchor: "meta",
      title: "Core vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        $id: {
          $ref: "#/$defs/uriReferenceString",
          $comment: "Non-empty fragments not allowed.",
          pattern: "^[^#]*#?$"
        },
        $schema: { $ref: "#/$defs/uriString" },
        $ref: { $ref: "#/$defs/uriReferenceString" },
        $anchor: { $ref: "#/$defs/anchorString" },
        $dynamicRef: { $ref: "#/$defs/uriReferenceString" },
        $dynamicAnchor: { $ref: "#/$defs/anchorString" },
        $vocabulary: {
          type: "object",
          propertyNames: { $ref: "#/$defs/uriString" },
          additionalProperties: {
            type: "boolean"
          }
        },
        $comment: {
          type: "string"
        },
        $defs: {
          type: "object",
          additionalProperties: { $dynamicRef: "#meta" }
        }
      },
      $defs: {
        anchorString: {
          type: "string",
          pattern: "^[A-Za-z_][-A-Za-z0-9._]*$"
        },
        uriString: {
          type: "string",
          format: "uri"
        },
        uriReferenceString: {
          type: "string",
          format: "uri-reference"
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/meta/format-annotation.json
var require_format_annotation = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/meta/format-annotation.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: "https://json-schema.org/draft/2020-12/meta/format-annotation",
      $vocabulary: {
        "https://json-schema.org/draft/2020-12/vocab/format-annotation": true
      },
      $dynamicAnchor: "meta",
      title: "Format vocabulary meta-schema for annotation results",
      type: ["object", "boolean"],
      properties: {
        format: { type: "string" }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/meta/meta-data.json
var require_meta_data2 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/meta/meta-data.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: "https://json-schema.org/draft/2020-12/meta/meta-data",
      $vocabulary: {
        "https://json-schema.org/draft/2020-12/vocab/meta-data": true
      },
      $dynamicAnchor: "meta",
      title: "Meta-data vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        title: {
          type: "string"
        },
        description: {
          type: "string"
        },
        default: true,
        deprecated: {
          type: "boolean",
          default: false
        },
        readOnly: {
          type: "boolean",
          default: false
        },
        writeOnly: {
          type: "boolean",
          default: false
        },
        examples: {
          type: "array",
          items: true
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/meta/validation.json
var require_validation3 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/meta/validation.json"(exports, module) {
    module.exports = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      $id: "https://json-schema.org/draft/2020-12/meta/validation",
      $vocabulary: {
        "https://json-schema.org/draft/2020-12/vocab/validation": true
      },
      $dynamicAnchor: "meta",
      title: "Validation vocabulary meta-schema",
      type: ["object", "boolean"],
      properties: {
        type: {
          anyOf: [
            { $ref: "#/$defs/simpleTypes" },
            {
              type: "array",
              items: { $ref: "#/$defs/simpleTypes" },
              minItems: 1,
              uniqueItems: true
            }
          ]
        },
        const: true,
        enum: {
          type: "array",
          items: true
        },
        multipleOf: {
          type: "number",
          exclusiveMinimum: 0
        },
        maximum: {
          type: "number"
        },
        exclusiveMaximum: {
          type: "number"
        },
        minimum: {
          type: "number"
        },
        exclusiveMinimum: {
          type: "number"
        },
        maxLength: { $ref: "#/$defs/nonNegativeInteger" },
        minLength: { $ref: "#/$defs/nonNegativeIntegerDefault0" },
        pattern: {
          type: "string",
          format: "regex"
        },
        maxItems: { $ref: "#/$defs/nonNegativeInteger" },
        minItems: { $ref: "#/$defs/nonNegativeIntegerDefault0" },
        uniqueItems: {
          type: "boolean",
          default: false
        },
        maxContains: { $ref: "#/$defs/nonNegativeInteger" },
        minContains: {
          $ref: "#/$defs/nonNegativeInteger",
          default: 1
        },
        maxProperties: { $ref: "#/$defs/nonNegativeInteger" },
        minProperties: { $ref: "#/$defs/nonNegativeIntegerDefault0" },
        required: { $ref: "#/$defs/stringArray" },
        dependentRequired: {
          type: "object",
          additionalProperties: {
            $ref: "#/$defs/stringArray"
          }
        }
      },
      $defs: {
        nonNegativeInteger: {
          type: "integer",
          minimum: 0
        },
        nonNegativeIntegerDefault0: {
          $ref: "#/$defs/nonNegativeInteger",
          default: 0
        },
        simpleTypes: {
          enum: ["array", "boolean", "integer", "null", "number", "object", "string"]
        },
        stringArray: {
          type: "array",
          items: { type: "string" },
          uniqueItems: true,
          default: []
        }
      }
    };
  }
});

// node_modules/ajv/dist/refs/json-schema-2020-12/index.js
var require_json_schema_2020_12 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-2020-12/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var metaSchema = require_schema2();
    var applicator = require_applicator3();
    var unevaluated = require_unevaluated2();
    var content = require_content2();
    var core = require_core4();
    var format = require_format_annotation();
    var metadata2 = require_meta_data2();
    var validation2 = require_validation3();
    var META_SUPPORT_DATA = ["/properties"];
    function addMetaSchema2020($data) {
      var _this = this;
      ;
      [
        metaSchema,
        applicator,
        unevaluated,
        content,
        core,
        with$data(this, format),
        metadata2,
        with$data(this, validation2)
      ].forEach(function(sch) {
        return _this.addMetaSchema(sch, void 0, false);
      });
      return this;
      function with$data(ajv, sch) {
        return $data ? ajv.$dataMetaSchema(sch, META_SUPPORT_DATA) : sch;
      }
    }
    exports.default = addMetaSchema2020;
  }
});

// node_modules/ajv/dist/2020.js
var require__2 = __commonJS({
  "node_modules/ajv/dist/2020.js"(exports, module) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.MissingRefError = exports.ValidationError = exports.CodeGen = exports.Name = exports.nil = exports.stringify = exports.str = exports._ = exports.KeywordCxt = exports.Ajv2020 = void 0;
    var core_1 = require_core();
    var draft2020_1 = require_draft2020();
    var discriminator_1 = require_discriminator();
    var json_schema_2020_12_1 = require_json_schema_2020_12();
    var META_SCHEMA_ID = "https://json-schema.org/draft/2020-12/schema";
    var Ajv20202 = class extends core_1.default {
      constructor(opts = {}) {
        super({
          ...opts,
          dynamicRef: true,
          next: true,
          unevaluated: true
        });
      }
      _addVocabularies() {
        var _this = this;
        super._addVocabularies();
        draft2020_1.default.forEach(function(v) {
          return _this.addVocabulary(v);
        });
        if (this.opts.discriminator)
          this.addKeyword(discriminator_1.default);
      }
      _addDefaultMetaSchema() {
        super._addDefaultMetaSchema();
        const { $data, meta } = this.opts;
        if (!meta)
          return;
        json_schema_2020_12_1.default.call(this, $data);
        this.refs["http://json-schema.org/schema"] = META_SCHEMA_ID;
      }
      defaultMeta() {
        return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(META_SCHEMA_ID) ? META_SCHEMA_ID : void 0);
      }
    };
    exports.Ajv2020 = Ajv20202;
    module.exports = exports = Ajv20202;
    module.exports.Ajv2020 = Ajv20202;
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = Ajv20202;
    var validate_1 = require_validate();
    Object.defineProperty(exports, "KeywordCxt", { enumerable: true, get: function() {
      return validate_1.KeywordCxt;
    } });
    var codegen_1 = require_codegen();
    Object.defineProperty(exports, "_", { enumerable: true, get: function() {
      return codegen_1._;
    } });
    Object.defineProperty(exports, "str", { enumerable: true, get: function() {
      return codegen_1.str;
    } });
    Object.defineProperty(exports, "stringify", { enumerable: true, get: function() {
      return codegen_1.stringify;
    } });
    Object.defineProperty(exports, "nil", { enumerable: true, get: function() {
      return codegen_1.nil;
    } });
    Object.defineProperty(exports, "Name", { enumerable: true, get: function() {
      return codegen_1.Name;
    } });
    Object.defineProperty(exports, "CodeGen", { enumerable: true, get: function() {
      return codegen_1.CodeGen;
    } });
    var validation_error_1 = require_validation_error();
    Object.defineProperty(exports, "ValidationError", { enumerable: true, get: function() {
      return validation_error_1.default;
    } });
    var ref_error_1 = require_ref_error();
    Object.defineProperty(exports, "MissingRefError", { enumerable: true, get: function() {
      return ref_error_1.default;
    } });
  }
});

// node_modules/ajv-formats/dist/formats.js
var require_formats = __commonJS({
  "node_modules/ajv-formats/dist/formats.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.formatNames = exports.fastFormats = exports.fullFormats = void 0;
    function fmtDef(validate2, compare) {
      return { validate: validate2, compare };
    }
    exports.fullFormats = {
      // date: http://tools.ietf.org/html/rfc3339#section-5.6
      date: fmtDef(date3, compareDate),
      // date-time: http://tools.ietf.org/html/rfc3339#section-5.6
      time: fmtDef(getTime(true), compareTime),
      "date-time": fmtDef(getDateTime(true), compareDateTime),
      "iso-time": fmtDef(getTime(), compareIsoTime),
      "iso-date-time": fmtDef(getDateTime(), compareIsoDateTime),
      // duration: https://tools.ietf.org/html/rfc3339#appendix-A
      duration: /^P(?!$)((\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?|(\d+W)?)$/,
      uri: uri2,
      "uri-reference": /^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i,
      // uri-template: https://tools.ietf.org/html/rfc6570
      "uri-template": /^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i,
      // For the source: https://gist.github.com/dperini/729294
      // For test cases: https://mathiasbynens.be/demo/url-regex
      url: /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)(?:\.(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu,
      email: /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i,
      hostname: /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i,
      // optimized https://www.safaribooksonline.com/library/view/regular-expressions-cookbook/9780596802837/ch07s16.html
      ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
      ipv6: /^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i,
      regex,
      // uuid: http://tools.ietf.org/html/rfc4122
      uuid: /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
      // JSON-pointer: https://tools.ietf.org/html/rfc6901
      // uri fragment: https://tools.ietf.org/html/rfc3986#appendix-A
      "json-pointer": /^(?:\/(?:[^~/]|~0|~1)*)*$/,
      "json-pointer-uri-fragment": /^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i,
      // relative JSON-pointer: http://tools.ietf.org/html/draft-luff-relative-json-pointer-00
      "relative-json-pointer": /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/,
      // the following formats are used by the openapi specification: https://spec.openapis.org/oas/v3.0.0#data-types
      // byte: https://github.com/miguelmota/is-base64
      byte,
      // signed 32 bit integer
      int32: { type: "number", validate: validateInt32 },
      // signed 64 bit integer
      int64: { type: "number", validate: validateInt64 },
      // C-type float
      float: { type: "number", validate: validateNumber },
      // C-type double
      double: { type: "number", validate: validateNumber },
      // hint to the UI to hide input strings
      password: true,
      // unchecked string payload
      binary: true
    };
    exports.fastFormats = {
      ...exports.fullFormats,
      date: fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, compareDate),
      time: fmtDef(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, compareTime),
      "date-time": fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, compareDateTime),
      "iso-time": fmtDef(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, compareIsoTime),
      "iso-date-time": fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\d[t\s](?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, compareIsoDateTime),
      // uri: https://github.com/mafintosh/is-my-json-valid/blob/master/formats.js
      uri: /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/)?[^\s]*$/i,
      "uri-reference": /^(?:(?:[a-z][a-z0-9+\-.]*:)?\/?\/)?(?:[^\\\s#][^\s#]*)?(?:#[^\\\s]*)?$/i,
      // email (sources from jsen validator):
      // http://stackoverflow.com/questions/201323/using-a-regular-expression-to-validate-an-email-address#answer-8829363
      // http://www.w3.org/TR/html5/forms.html#valid-e-mail-address (search for 'wilful violation')
      email: /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i
    };
    exports.formatNames = Object.keys(exports.fullFormats);
    function isLeapYear(year) {
      return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    }
    var DATE = /^(\d\d\d\d)-(\d\d)-(\d\d)$/;
    var DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function date3(str4) {
      const matches6 = DATE.exec(str4);
      if (!matches6)
        return false;
      const year = +matches6[1];
      const month = +matches6[2];
      const day = +matches6[3];
      return month >= 1 && month <= 12 && day >= 1 && day <= (month === 2 && isLeapYear(year) ? 29 : DAYS[month]);
    }
    function compareDate(d1, d2) {
      if (!(d1 && d2))
        return void 0;
      if (d1 > d2)
        return 1;
      if (d1 < d2)
        return -1;
      return 0;
    }
    var TIME = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
    function getTime(strictTimeZone) {
      return function time2(str4) {
        const matches6 = TIME.exec(str4);
        if (!matches6)
          return false;
        const hr = +matches6[1];
        const min = +matches6[2];
        const sec = +matches6[3];
        const tz = matches6[4];
        const tzSign = matches6[5] === "-" ? -1 : 1;
        const tzH = +(matches6[6] || 0);
        const tzM = +(matches6[7] || 0);
        if (tzH > 23 || tzM > 59 || strictTimeZone && !tz)
          return false;
        if (hr <= 23 && min <= 59 && sec < 60)
          return true;
        const utcMin = min - tzM * tzSign;
        const utcHr = hr - tzH * tzSign - (utcMin < 0 ? 1 : 0);
        return (utcHr === 23 || utcHr === -1) && (utcMin === 59 || utcMin === -1) && sec < 61;
      };
    }
    function compareTime(s1, s2) {
      if (!(s1 && s2))
        return void 0;
      const t1 = (/* @__PURE__ */ new Date("2020-01-01T" + s1)).valueOf();
      const t2 = (/* @__PURE__ */ new Date("2020-01-01T" + s2)).valueOf();
      if (!(t1 && t2))
        return void 0;
      return t1 - t2;
    }
    function compareIsoTime(t1, t2) {
      if (!(t1 && t2))
        return void 0;
      const a1 = TIME.exec(t1);
      const a2 = TIME.exec(t2);
      if (!(a1 && a2))
        return void 0;
      t1 = a1[1] + a1[2] + a1[3];
      t2 = a2[1] + a2[2] + a2[3];
      if (t1 > t2)
        return 1;
      if (t1 < t2)
        return -1;
      return 0;
    }
    var DATE_TIME_SEPARATOR = /t|\s/i;
    function getDateTime(strictTimeZone) {
      const time2 = getTime(strictTimeZone);
      return function date_time(str4) {
        const dateTime2 = str4.split(DATE_TIME_SEPARATOR);
        return dateTime2.length === 2 && date3(dateTime2[0]) && time2(dateTime2[1]);
      };
    }
    function compareDateTime(dt1, dt2) {
      if (!(dt1 && dt2))
        return void 0;
      const d1 = new Date(dt1).valueOf();
      const d2 = new Date(dt2).valueOf();
      if (!(d1 && d2))
        return void 0;
      return d1 - d2;
    }
    function compareIsoDateTime(dt1, dt2) {
      if (!(dt1 && dt2))
        return void 0;
      const [d1, t1] = dt1.split(DATE_TIME_SEPARATOR);
      const [d2, t2] = dt2.split(DATE_TIME_SEPARATOR);
      const res = compareDate(d1, d2);
      if (res === void 0)
        return void 0;
      return res || compareTime(t1, t2);
    }
    var NOT_URI_FRAGMENT = /\/|:/;
    var URI = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i;
    function uri2(str4) {
      return NOT_URI_FRAGMENT.test(str4) && URI.test(str4);
    }
    var BYTE = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm;
    function byte(str4) {
      BYTE.lastIndex = 0;
      return BYTE.test(str4);
    }
    var MIN_INT32 = -(2 ** 31);
    var MAX_INT32 = 2 ** 31 - 1;
    function validateInt32(value) {
      return Number.isInteger(value) && value <= MAX_INT32 && value >= MIN_INT32;
    }
    function validateInt64(value) {
      return Number.isInteger(value);
    }
    function validateNumber() {
      return true;
    }
    var Z_ANCHOR = /[^\\]\\Z/;
    function regex(str4) {
      if (Z_ANCHOR.test(str4))
        return false;
      try {
        new RegExp(str4);
        return true;
      } catch (e) {
        return false;
      }
    }
  }
});

// node_modules/ajv-formats/dist/limit.js
var require_limit = __commonJS({
  "node_modules/ajv-formats/dist/limit.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.formatLimitDefinition = void 0;
    var ajv_1 = require_ajv();
    var codegen_1 = require_codegen();
    var ops = codegen_1.operators;
    var KWDs = {
      formatMaximum: { okStr: "<=", ok: ops.LTE, fail: ops.GT },
      formatMinimum: { okStr: ">=", ok: ops.GTE, fail: ops.LT },
      formatExclusiveMaximum: { okStr: "<", ok: ops.LT, fail: ops.GTE },
      formatExclusiveMinimum: { okStr: ">", ok: ops.GT, fail: ops.LTE }
    };
    var _a3, _b;
    var error2 = {
      message: function({ keyword, schemaCode }) {
        return (0, codegen_1.str)(_a3 || (_a3 = __template(["should be ", " ", ""])), KWDs[keyword].okStr, schemaCode);
      },
      params: function({ keyword, schemaCode }) {
        return (0, codegen_1._)(_b || (_b = __template(["{comparison: ", ", limit: ", "}"])), KWDs[keyword].okStr, schemaCode);
      }
    };
    var _c, _d, _e, _f, _g, _h;
    exports.formatLimitDefinition = {
      keyword: Object.keys(KWDs),
      type: "string",
      schemaType: "string",
      $data: true,
      error: error2,
      code(cxt) {
        const { gen, data: data2, schemaCode, keyword, it } = cxt;
        const { opts, self } = it;
        if (!opts.validateFormats)
          return;
        const fCxt = new ajv_1.KeywordCxt(it, self.RULES.all.format.definition, "format");
        if (fCxt.$data)
          validate$DataFormat();
        else
          validateFormat();
        function validate$DataFormat() {
          const fmts = gen.scopeValue("formats", {
            ref: self.formats,
            code: opts.code.formats
          });
          const fmt = gen.const("fmt", (0, codegen_1._)(_c || (_c = __template(["", "[", "]"])), fmts, fCxt.schemaCode));
          cxt.fail$data((0, codegen_1.or)((0, codegen_1._)(_d || (_d = __template(["typeof ", ' != "object"'])), fmt), (0, codegen_1._)(_e || (_e = __template(["", " instanceof RegExp"])), fmt), (0, codegen_1._)(_f || (_f = __template(["typeof ", '.compare != "function"'])), fmt), compareCode(fmt)));
        }
        function validateFormat() {
          const format = fCxt.schema;
          const fmtDef = self.formats[format];
          if (!fmtDef || fmtDef === true)
            return;
          if (typeof fmtDef != "object" || fmtDef instanceof RegExp || typeof fmtDef.compare != "function") {
            throw new Error('"'.concat(keyword, '": format "').concat(format, '" does not define "compare" function'));
          }
          const fmt = gen.scopeValue("formats", {
            key: format,
            ref: fmtDef,
            code: opts.code.formats ? (0, codegen_1._)(_g || (_g = __template(["", "", ""])), opts.code.formats, (0, codegen_1.getProperty)(format)) : void 0
          });
          cxt.fail$data(compareCode(fmt));
        }
        function compareCode(fmt) {
          return (0, codegen_1._)(_h || (_h = __template(["", ".compare(", ", ", ") ", " 0"])), fmt, data2, schemaCode, KWDs[keyword].fail);
        }
      },
      dependencies: ["format"]
    };
    var formatLimitPlugin = function(ajv) {
      ajv.addKeyword(exports.formatLimitDefinition);
      return ajv;
    };
    exports.default = formatLimitPlugin;
  }
});

// node_modules/ajv-formats/dist/index.js
var require_dist = __commonJS({
  "node_modules/ajv-formats/dist/index.js"(exports, module) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var formats_1 = require_formats();
    var limit_1 = require_limit();
    var codegen_1 = require_codegen();
    var fullName = new codegen_1.Name("fullFormats");
    var fastName = new codegen_1.Name("fastFormats");
    var formatsPlugin = function(ajv, opts = { keywords: true }) {
      if (Array.isArray(opts)) {
        addFormats(ajv, opts, formats_1.fullFormats, fullName);
        return ajv;
      }
      const [formats, exportName] = opts.mode === "fast" ? [formats_1.fastFormats, fastName] : [formats_1.fullFormats, fullName];
      const list5 = opts.formats || formats_1.formatNames;
      addFormats(ajv, list5, formats, exportName);
      if (opts.keywords)
        (0, limit_1.default)(ajv);
      return ajv;
    };
    formatsPlugin.get = function(name, mode = "full") {
      const formats = mode === "fast" ? formats_1.fastFormats : formats_1.fullFormats;
      const f = formats[name];
      if (!f)
        throw new Error('Unknown format "'.concat(name, '"'));
      return f;
    };
    var _a3;
    function addFormats(ajv, list5, fs, exportName) {
      var _a4;
      var _b;
      (_a4 = (_b = ajv.opts.code).formats) !== null && _a4 !== void 0 ? _a4 : _b.formats = (0, codegen_1._)(_a3 || (_a3 = __template(['require("ajv-formats/dist/formats").', ""])), exportName);
      for (const f of list5)
        ajv.addFormat(f, fs[f]);
    }
    module.exports = exports = formatsPlugin;
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = formatsPlugin;
  }
});

// dist/contracts/product-profile.js
var product = Object.freeze({
  id: "yeeflow",
  connector: "yeeflow_mcp",
  plugins: Object.freeze({ codex: "yeeflow-app-builder", claude: "yeeflow", workbuddy: "yeeflow-business-expert" }),
  endpoints: Object.freeze({ uat: "disabled:test-endpoint", production: "https://api.yeeflow.com/v1/mcp" })
});

// dist/contracts/native-host.js
var isNativeHost = function(host) {
  return host === "codex" || host === "claude" || host === "workbuddy";
};
function matchesMcpEndpoint(connection) {
  const { environment, endpoint } = connection;
  return (environment === "uat" || environment === "production") && typeof endpoint === "string" && endpoint.startsWith("https://") && endpoint === product.endpoints[environment];
}

// dist/contracts/values.js
var PROTOCOL_VERSION = "1.0";
var SDK_VERSION = "0.1.0";
var ProtocolError = class extends Error {
  code;
  path;
  constructor(code, path) {
    super("".concat(code, ": ").concat(path));
    this.code = code;
    this.path = path;
  }
};
function requireValue(condition, code, path) {
  if (!condition)
    throw new ProtocolError(code, path);
}
function int64(value, path = "id") {
  requireValue(typeof value === "string" && /^[1-9]\d*$/.test(value), "InvalidInt64", path);
  requireValue(value.length <= 19 && BigInt(value) <= 9223372036854775807n, "InvalidInt64", path);
  return value;
}
function sha256(value, path = "hash") {
  requireValue(typeof value === "string" && /^[a-f0-9]{64}$/.test(value), "InvalidHash", path);
  return value;
}
function objectPlanId(value) {
  requireValue(typeof value === "string" && /^(?:plan-[a-z0-9_-]{1,64}-[1-9][0-9]*|[a-f0-9]{64})$/.test(value), "InvalidObjectPlanId", "planId");
  return value;
}
function text(value, path) {
  requireValue(typeof value === "string" && value.length > 0, "InvalidString", path);
  return value;
}
function object(value, path) {
  requireValue(value !== null && typeof value === "object" && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype, "InvalidObject", path);
  return value;
}
function exact(value, required3, optional4, path) {
  const record46 = object(value, path);
  for (const key2 of Object.keys(record46))
    requireValue(required3.includes(key2) || optional4.includes(key2), "UnknownField", "".concat(path, ".").concat(key2));
  for (const key2 of required3)
    requireValue(Object.hasOwn(record46, key2), "MissingField", "".concat(path, ".").concat(key2));
  return record46;
}
function assertJson(value, path = "$", active = /* @__PURE__ */ new Set()) {
  if (value === null || typeof value === "string" || typeof value === "boolean")
    return;
  if (typeof value === "number") {
    requireValue(Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value)), "UnsafeNumber", path);
    return;
  }
  requireValue(typeof value === "object" && value !== null && !active.has(value), "InvalidJson", path);
  active.add(value);
  if (Array.isArray(value))
    value.forEach(function(item3, index2) {
      return assertJson(item3, "".concat(path, "[").concat(index2, "]"), active);
    });
  else
    for (const [key2, item3] of Object.entries(object(value, path))) {
      requireValue(!["__proto__", "constructor", "prototype"].includes(key2), "UnsafeKey", path);
      assertJson(item3, "".concat(path, ".").concat(key2), active);
    }
  active.delete(value);
}
function canonicalJson(value) {
  assertJson(value);
  const encode3 = function(v) {
    return Array.isArray(v) ? "[".concat(v.map(encode3).join(","), "]") : v !== null && typeof v === "object" ? "{".concat(Object.keys(v).sort().map(function(k) {
      return "".concat(JSON.stringify(k), ":").concat(encode3(v[k]));
    }).join(","), "}") : JSON.stringify(v);
  };
  return encode3(value);
}
function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    for (const item3 of Object.values(value))
      deepFreeze(item3);
    Object.freeze(value);
  }
  return value;
}

// dist/contracts/fields.js
var ListFieldFormulaError = class extends ProtocolError {
  field;
  reason;
  formulaPath;
  constructor(code, field3, reason, formulaPath = "$") {
    super(code, "".concat(field3, ".Rules.calculated ").concat(formulaPath, ": ").concat(reason));
    this.field = field3;
    this.reason = reason;
    this.formulaPath = formulaPath;
  }
};

// dist/contracts/view.js
function isViewCreateInput(input2) {
  return Object.hasOwn(input2, "operation");
}

// dist/contracts/form.js
function isFieldWriteAcknowledgement(proof) {
  return proof === "WriteAcknowledged" || proof === "ReceiptConfirmedIdentity";
}

// dist/contracts/workflow.js
var WORKFLOW_BUILDER_PHASES = [
  { agentType: "WorkflowAgent", sourcePath: "agents/workflow-agent/definition.json", paths: ["schemas/workflow/variables/schema.json"] },
  { agentType: "WorkflowNodeAgent", sourcePath: "agents/workflow-agent/node-agent/definition.json", paths: ["schemas/workflow/node", "samples/workflow/node"] },
  { agentType: "WorkflowFormAgent", sourcePath: "agents/workflow-agent/form-agent/definition.json", paths: ["schemas/workflow/form", "samples/workflow/form", "schemas/control", "samples/control"] }
];

// dist/contracts/tool-transport.js
var codexApp = false;

// dist/contracts/tool-names.js
var registeredAppPrefix = "mcp__codex_apps__".concat(product.id, "_");
var directPrefix = "mcp__".concat(product.connector, "__");
var toolPrefix = codexApp ? registeredAppPrefix : directPrefix;
function registeredTool(name) {
  return "".concat(toolPrefix).concat(name);
}
function logicalTool(name) {
  const appPrefix = "mcp__codex_apps__".concat(product.connector, "_");
  if (name.startsWith(appPrefix))
    return name.slice(appPrefix.length);
  if (name.startsWith(registeredAppPrefix))
    return name.slice(registeredAppPrefix.length);
  return name.startsWith(directPrefix) ? name.slice(directPrefix.length) : name;
}
function pinnedTool(name) {
  return "mcp__yeeflow_mcp__".concat(name);
}

// dist/contracts/app.js
var APP_SCHEMA_PATHS = {
  Info: "schemas/app/app-info/schema.json",
  Appearance: "schemas/app/appearance/schema.json",
  Menus: "schemas/app/menus/schema.json",
  Theme: "schemas/app/styles/schema.json",
  Group: "schemas/app/user-groups/schema.json",
  Metadata: "schemas/app/metadata/schema.json",
  Tag: "schemas/app/tags/schema.json"
};
function appResourceWriteItems(prepared) {
  requireValue(Array.isArray(prepared.definition), "WrongAppCodecCategory", "definition");
  const indexes = new Set(prepared.changedPaths.map(function(path) {
    return /^\/(\d+)(?:\/|$)/.exec(path)?.[1];
  }));
  requireValue(!indexes.has(void 0), "InvalidAppResourceChangePath", "changedPaths");
  return prepared.definition.filter(function(_record, index2) {
    return indexes.has(String(index2));
  });
}

// dist/contracts/document-library.js
var DOCUMENT_BUILTIN_NAMES = [
  "Title",
  "ParentID",
  "Type",
  "FileSize",
  "Extension",
  "UniqueName",
  "FileInfo",
  "ListDataID",
  "CreatedBy",
  "ModifiedBy",
  "Created",
  "Modified"
];
var DOCUMENT_SAMPLE_PATH = "samples/datalist/listinfo/library-list-system-fields.json";
var DOCUMENT_LAYOUT_CARRIER_PATH = "defaults/datalist/document/layout-carrier.json";
var DOCUMENT_ROOT_MCP_CONTRACT_HASH = "e8c4a89d54246e1a33d39105423445bed3357dab221a165664a5dccd9915bb39";
var DOCUMENT_MCP_CONTRACT_HASHES = Object.freeze({
  appbuilder_list_write: DOCUMENT_ROOT_MCP_CONTRACT_HASH,
  appbuilder_list_fields_write: sha256("sha256:06cf00fb4e11ceb9139c92e93edd1186acc1bfb94f5ab9f16a7eef3d1c866a3f".slice("sha256:".length)),
  appbuilder_list_object_write: sha256("sha256:575350e0faa88f2d760955008b4591d399371cfa31232421898a3e142b23a058".slice("sha256:".length))
});

// dist/contracts/dashboard-page.js
var dashboardStepTypes = Object.freeze([
  "setvar",
  "setdatalist",
  "querydata",
  "listitem",
  "openform",
  "opendashboard",
  "wf",
  "print",
  "http",
  "script",
  "confirm",
  "redirect",
  "closeW",
  "otheraction",
  "ai",
  "barcode",
  "nfc",
  "invokeservice"
]);
var dashboardCollectionStepTypes = Object.freeze(["deleteitem", "edititem", "viewitem", "updatefields", "triggerlistwf"]);
var dashboardActionSteps = Object.freeze([...dashboardStepTypes, ...dashboardCollectionStepTypes]);
var dashboardControlTypes = Object.freeze([
  "action_button",
  "ak-tabs-tab",
  "aktabs",
  "alert",
  "applicantInfo",
  "apply-button",
  "autonumber",
  "bar-chart",
  "barcode",
  "calculated",
  "calculated-column",
  "check-filter",
  "check-range",
  "checkbox",
  "codein",
  "collection",
  "colorblock-chart",
  "comments",
  "container",
  "cost-center-picker",
  "currency",
  "dashboard-chart",
  "data-list",
  "date-filter",
  "datepicker",
  "daterange",
  "document-embed",
  "document-library",
  "dropbar",
  "dynamic-field",
  "dynamic-file",
  "dynamic-image",
  "dynamic-user",
  "embed",
  "file-upload",
  "flex_grid",
  "funnel-chart",
  "gallery",
  "gantt",
  "gap",
  "heading",
  "hierarchy-filter",
  "hyperlink",
  "icon",
  "icon-upload",
  "icon_list",
  "identity-picker",
  "input",
  "input_number",
  "kanban",
  "line",
  "line-chart",
  "list",
  "list-qrcode",
  "location-picker",
  "lookup",
  "lookup-list",
  "metadata",
  "mutiple-metadata",
  "organization-picker",
  "percent",
  "picture",
  "pie-chart",
  "pivot-table",
  "print",
  "progress",
  "progress-circle",
  "radio",
  "radio-filter",
  "range-filter",
  "rate",
  "relative-period",
  "remove-filters",
  "richtext",
  "search-filter",
  "section",
  "section-column",
  "select-filter",
  "signer",
  "sorting-filters",
  "steps-bar",
  "submit-button",
  "summary",
  "switch",
  "table-v2",
  "tag",
  "text-editor",
  "textarea",
  "time",
  "timeline-h",
  "timeline-v",
  "timer",
  "toggle",
  "wflog",
  "workflowControlPanel",
  "workflowHistory"
]);
function hasDashboardSourceExtension(extension3) {
  if (typeof extension3 === "string") {
    try {
      extension3 = JSON.parse(extension3);
    } catch {
      return false;
    }
  }
  return extension3 !== null && typeof extension3 === "object" && !Array.isArray(extension3) && Object.hasOwn(extension3, "src") && extension3.src === true;
}

// dist/contracts/agent-copilot.js
function isAkAgentKind(value) {
  return value === "AIAgent" || value === "Copilot";
}

// dist/contracts/agent-secret-boundary.js
function assertAkAgentSecretFree(value, path = "$") {
  assertJson(value);
  if (typeof value === "string") {
    requireValue(!/(?:Bearer\s+[A-Za-z0-9._~-]+|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk-[A-Za-z0-9_-]{12,}|https?:\/\/[^\s/]+:[^\s/]+@)/i.test(value), "AkAgentSecretRejected", path);
    if (/^\s*[\[{]/.test(value)) {
      let parsed;
      try {
        parsed = JSON.parse(value);
      } catch {
        return;
      }
      assertAkAgentSecretFree(parsed, path + "/json");
    }
  } else if (Array.isArray(value))
    value.forEach(function(v, i) {
      return assertAkAgentSecretFree(v, path + "/" + i);
    });
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) {
      const normalized2 = k.replace(/[^a-z0-9]/gi, "").toLowerCase();
      requireValue(!/(secret|password|passwd|token|apikey|privatekey)$/.test(normalized2) && !["authorization", "credential", "credentials"].includes(normalized2), "AkAgentSecretRejected", path);
      assertAkAgentSecretFree(v, path + "/" + k);
    }
}

// dist/contracts/workflow-save-contract.js
var WORKFLOW_SAVE_CONTRACT = {
  formatVersion: "T20-PreservedSave-1.0",
  confirmedOn: "2026-11-10",
  confirmation: "`Status=0` 就代表完成保存成功。  成功会保留传入的信息。",
  environment: "uat",
  componentType: "ApprovalForm",
  workflowType: 2,
  completionStatus: 0,
  preservesSubmittedInformation: true,
  identitySource: "CompletedSaveAndPreservedRequest"
};

// dist/contracts/workflow-lifecycle-tools.js
var WORKFLOW_LIFECYCLE_TOOLS = {
  "mcp__yeeflow_mcp__appbuilder_component_publish": {
    "declaration": 'Publishes the current saved Workflow, DataReport, AIAgent, Copilot or CustomService in an application after administration/ownership checks. Workflow subtype is read from storage; types 1/2/3 are supported. Inspect Status: Published confirms definition publication; Failed is a known failure; Unknown requires state reconciliation before retrying. Publishing does not run workflows, refresh report data or deploy a Copilot to another app. CopilotDeployment publishing is not supported here.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__appbuilder_component_publish(args: { applicationId: string; kind: "Workflow" | "DataReport" | "AIAgent" | "Copilot" | "CustomService"; resourceId: string; }): Promise<CallToolResult<{ Code?: string | null; Message?: string | null; ResourceId: string | null; Status: "Published" | "Failed" | "Unknown"; }>>; };\n```',
    "declarationHash": "e552953cf80a49010231a628bdf984800240d56da0d1705ba8d5fe4f845dcd26"
  },
  "mcp__yeeflow_mcp__workflow_form_start": {
    "declaration": "Starts a workflow form by key.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_form_start(args: {\n  // Workflow form key.\n  key: string;\n  // Initial form values and start options.\n  request: { ApplicantID?: string; Variables?: unknown; };\n}): Promise<CallToolResult<{ Data?: { ApplicationID?: string | null; FlowNo?: string | null; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
    "declarationHash": "95ce8f75ccbaaea2f35f222f983891a1592392cf970358ce6bbbefa3706d4492"
  },
  "mcp__yeeflow_mcp__workflow_form_variables_get": {
    "declaration": "Gets selected variables from a workflow form instance.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_form_variables_get(args: {\n  // 64-bit workflow application ID encoded as a string.\n  id: string;\n  // Comma-separated variable names; omit for all variables.\n  select?: string;\n}): Promise<CallToolResult<{ Data?: { [key: string]: string; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
    "declarationHash": "669167b28e1b25b0b08b83203eb3863757945ba19b5451f4f0750fe5aaee932b"
  },
  "mcp__yeeflow_mcp__workflow_task_handle": {
    "declaration": "Handles a workflow task with the requested action.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_task_handle(args: {\n  // 64-bit task ID encoded as a string.\n  id: string;\n  // Task action and form values.\n  request: { Comments?: string | null; Outcome?: string | null; Variables?: { [key: string]: string; } | null; };\n}): Promise<CallToolResult<{ Data?: string | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
    "declarationHash": "9b6e4171d430b09d3e30e0cfa47df415ceda5e72ee9ec4e0022967f7c85381b1"
  },
  "mcp__yeeflow_mcp__workflow_task_variables_get": {
    "declaration": "Gets variables for a workflow task.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_task_variables_get(args: {\n  // 64-bit task ID encoded as a string.\n  id: string;\n}): Promise<CallToolResult<{ Data?: { [key: string]: string; } | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```",
    "declarationHash": "cc19ed6b1f255814c132c5d11f59cd2bd9633fad79c227020c784e28e8f9e892"
  },
  "mcp__yeeflow_mcp__workflow_tasks_query": {
    "declaration": 'Lists current user\'s Pending/Completed/Overdue tasks, reads one task, or lists Claimable tasks. Detail requires assignee, delegate owner or candidate access. Overdue does not support WorkflowKey filtering. Use workflow_task_handle for approval decisions.\n\nexec tool declaration:\n```ts\ndeclare const tools: { mcp__yeeflow_mcp__workflow_tasks_query(args: { input: { Action: "List"; PageIndex?: number; PageSize?: number; Status?: "Pending" | "Completed" | "Overdue"; WorkflowKey?: string | null; } | { Action: "Get"; TaskId: string; } | { Action: "Claimable"; PageIndex?: number; PageSize?: number; WorkflowKey?: string | null; }; }): Promise<CallToolResult<{ Data?: Array<{ ApplicationId: string | null; AssigneeId: string | null; CompletedAt: string | null; DueAt: string | null; InstanceId: string | null; Name: string | null; Outcome: string | null; StartedAt: string | null; TaskId: string | null; WorkflowKey: string | null; WorkflowName: string | null; }> | null; Message?: string | null; Status?: number; TotalCount?: number | null; }>>; };\n```',
    "declarationHash": "2ee4b20c191c6109fa33c65f0b7d3a83ca724decc0edec1ebc82020e934f0ca5"
  }
};

// dist/contracts/list-workflow-runtime-case.js
function isIsolatedListWorkflowKey(key2) {
  return typeof key2 === "string" && /^t15-uat-list-workflow-runtime-20261109-[0-9a-f]{16}$/.test(key2);
}
function listWorkflowCaseLabel(key2) {
  return isIsolatedListWorkflowKey(key2) ? {
    name: "T15 UAT Runtime " + key2.slice(-16),
    description: "Isolated UAT runtime test; triggers only records with T12UATText=" + key2 + "; no email."
  } : null;
}

// dist/contracts/shared-core.js
var SHARED_CORE_OPERATIONS = Object.freeze([
  "jsonSchema.evaluate",
  "customCode.check",
  "workflow.initializeDefinition",
  "workflow.copyForm",
  "list.configureLayout",
  "list.defaultViewColumns",
  "list.defaultInfo",
  "list.defaultFields",
  "list.configureFields",
  "list.initializeForm",
  "list.insertFormControls",
  "list.insertFormFields",
  "list.validateForm",
  "dataReport.prepareGraphDefinition",
  "permissions.prepareChanges",
  "resources.controlBehaviorSummary",
  "resources.buildInstructions"
]);

// dist/contracts/layout.js
function nativeLayoutTypes(listType) {
  if (listType === 128)
    return [0];
  return listType === 1 || listType === 64 ? [0, 999, 100, 104, 998, 105, 102] : listType === 32 ? [0, 999, 100, 998, 105, 102] : listType === 16 ? [0, 999, 100, 998, 105] : [0, 999, 100, 105];
}
var NATIVE_LAYOUT_SOURCES = {
  0: { sample: "list-view", schema: "list" },
  999: { sample: "gallery", schema: "gallery" },
  104: { sample: "kanban", schema: "kanban" },
  100: { sample: "calendar", schema: "calendar" },
  102: { sample: "timeline", schema: "timeline" },
  998: { sample: "news", schema: "news" },
  105: { sample: "gantt", schema: "gantt" }
};
function nativeLayoutResources(type2) {
  const source2 = NATIVE_LAYOUT_SOURCES[type2];
  if (!source2)
    throw new ProtocolError("UnsupportedLayoutType", String(type2));
  return { sample: "samples/datalist/layout/".concat(source2.sample, ".json"), schema: "schemas/datalist/layout/".concat(source2.schema, "/schema.json") };
}

// dist/contracts/ordinal.js
function ordinalIgnoreCaseKey(text36) {
  return [...text36].map(function(value) {
    const point = value.codePointAt(0);
    if (point >= 68976 && point <= 68997)
      return value;
    if (point === 42959 || point === 42963 || point === 42965)
      return String.fromCodePoint(point - 1);
    if (point >= 8064 && point <= 8071 || point >= 8080 && point <= 8087 || point >= 8096 && point <= 8103)
      return String.fromCodePoint(point + 8);
    if (point === 8115 || point === 8131 || point === 8179)
      return String.fromCodePoint(point + 9);
    const upper = value === "ı" || value === "ſ" ? value : value.toUpperCase();
    return upper.length === value.length ? upper : value;
  }).join("");
}

// dist/contracts/native-json-storage-data.js
var ranges = [[32, 33], [35, 37], [40, 42], [44, 59], [61, 61], [63, 91], [93, 95], [97, 126], [161, 887], [890, 895], [900, 906], [908, 908], [910, 929], [931, 1327], [1329, 1366], [1369, 1418], [1421, 1423], [1425, 1479], [1488, 1514], [1519, 1524], [1536, 1805], [1807, 1866], [1869, 1969], [1984, 2042], [2045, 2093], [2096, 2110], [2112, 2139], [2142, 2142], [2144, 2154], [2160, 2190], [2192, 2193], [2199, 2435], [2437, 2444], [2447, 2448], [2451, 2472], [2474, 2480], [2482, 2482], [2486, 2489], [2492, 2500], [2503, 2504], [2507, 2510], [2519, 2519], [2524, 2525], [2527, 2531], [2534, 2558], [2561, 2563], [2565, 2570], [2575, 2576], [2579, 2600], [2602, 2608], [2610, 2611], [2613, 2614], [2616, 2617], [2620, 2620], [2622, 2626], [2631, 2632], [2635, 2637], [2641, 2641], [2649, 2652], [2654, 2654], [2662, 2678], [2689, 2691], [2693, 2701], [2703, 2705], [2707, 2728], [2730, 2736], [2738, 2739], [2741, 2745], [2748, 2757], [2759, 2761], [2763, 2765], [2768, 2768], [2784, 2787], [2790, 2801], [2809, 2815], [2817, 2819], [2821, 2828], [2831, 2832], [2835, 2856], [2858, 2864], [2866, 2867], [2869, 2873], [2876, 2884], [2887, 2888], [2891, 2893], [2901, 2903], [2908, 2909], [2911, 2915], [2918, 2935], [2946, 2947], [2949, 2954], [2958, 2960], [2962, 2965], [2969, 2970], [2972, 2972], [2974, 2975], [2979, 2980], [2984, 2986], [2990, 3001], [3006, 3010], [3014, 3016], [3018, 3021], [3024, 3024], [3031, 3031], [3046, 3066], [3072, 3084], [3086, 3088], [3090, 3112], [3114, 3129], [3132, 3140], [3142, 3144], [3146, 3149], [3157, 3158], [3160, 3162], [3165, 3165], [3168, 3171], [3174, 3183], [3191, 3212], [3214, 3216], [3218, 3240], [3242, 3251], [3253, 3257], [3260, 3268], [3270, 3272], [3274, 3277], [3285, 3286], [3293, 3294], [3296, 3299], [3302, 3311], [3313, 3315], [3328, 3340], [3342, 3344], [3346, 3396], [3398, 3400], [3402, 3407], [3412, 3427], [3430, 3455], [3457, 3459], [3461, 3478], [3482, 3505], [3507, 3515], [3517, 3517], [3520, 3526], [3530, 3530], [3535, 3540], [3542, 3542], [3544, 3551], [3558, 3567], [3570, 3572], [3585, 3642], [3647, 3675], [3713, 3714], [3716, 3716], [3718, 3722], [3724, 3747], [3749, 3749], [3751, 3773], [3776, 3780], [3782, 3782], [3784, 3790], [3792, 3801], [3804, 3807], [3840, 3911], [3913, 3948], [3953, 3991], [3993, 4028], [4030, 4044], [4046, 4058], [4096, 4293], [4295, 4295], [4301, 4301], [4304, 4680], [4682, 4685], [4688, 4694], [4696, 4696], [4698, 4701], [4704, 4744], [4746, 4749], [4752, 4784], [4786, 4789], [4792, 4798], [4800, 4800], [4802, 4805], [4808, 4822], [4824, 4880], [4882, 4885], [4888, 4954], [4957, 4988], [4992, 5017], [5024, 5109], [5112, 5117], [5120, 5759], [5761, 5788], [5792, 5880], [5888, 5909], [5919, 5942], [5952, 5971], [5984, 5996], [5998, 6e3], [6002, 6003], [6016, 6109], [6112, 6121], [6128, 6137], [6144, 6169], [6176, 6264], [6272, 6314], [6320, 6389], [6400, 6430], [6432, 6443], [6448, 6459], [6464, 6464], [6468, 6509], [6512, 6516], [6528, 6571], [6576, 6601], [6608, 6618], [6622, 6683], [6686, 6750], [6752, 6780], [6783, 6793], [6800, 6809], [6816, 6829], [6832, 6862], [6912, 6988], [6990, 7155], [7164, 7223], [7227, 7241], [7245, 7306], [7312, 7354], [7357, 7367], [7376, 7418], [7424, 7957], [7960, 7965], [7968, 8005], [8008, 8013], [8016, 8023], [8025, 8025], [8027, 8027], [8029, 8029], [8031, 8061], [8064, 8116], [8118, 8132], [8134, 8147], [8150, 8155], [8157, 8175], [8178, 8180], [8182, 8190], [8203, 8231], [8234, 8238], [8240, 8286], [8288, 8292], [8294, 8305], [8308, 8334], [8336, 8348], [8352, 8384], [8400, 8432], [8448, 8587], [8592, 9257], [9280, 9290], [9312, 11123], [11126, 11157], [11159, 11507], [11513, 11557], [11559, 11559], [11565, 11565], [11568, 11623], [11631, 11632], [11647, 11670], [11680, 11686], [11688, 11694], [11696, 11702], [11704, 11710], [11712, 11718], [11720, 11726], [11728, 11734], [11736, 11742], [11744, 11869], [11904, 11929], [11931, 12019], [12032, 12245], [12272, 12287], [12289, 12351], [12353, 12438], [12441, 12543], [12549, 12591], [12593, 12686], [12688, 12773], [12783, 12830], [12832, 42124], [42128, 42182], [42192, 42539], [42560, 42743], [42752, 42957], [42960, 42961], [42963, 42963], [42965, 42972], [42994, 43052], [43056, 43065], [43072, 43127], [43136, 43205], [43214, 43225], [43232, 43347], [43359, 43388], [43392, 43469], [43471, 43481], [43486, 43518], [43520, 43574], [43584, 43597], [43600, 43609], [43612, 43714], [43739, 43766], [43777, 43782], [43785, 43790], [43793, 43798], [43808, 43814], [43816, 43822], [43824, 43883], [43888, 44013], [44016, 44025], [44032, 55203], [55216, 55238], [55243, 55291], [63744, 64109], [64112, 64217], [64256, 64262], [64275, 64279], [64285, 64310], [64312, 64316], [64318, 64318], [64320, 64321], [64323, 64324], [64326, 64450], [64467, 64911], [64914, 64967], [64975, 64975], [65008, 65049], [65056, 65106], [65108, 65126], [65128, 65131], [65136, 65140], [65142, 65276], [65281, 65470], [65474, 65479], [65482, 65487], [65490, 65495], [65498, 65500], [65504, 65510], [65512, 65518], [65529, 65533]];
var nativeJsonStorageLiteralRanges = Object.freeze(ranges.map(function(range) {
  return Object.freeze(range);
}));

// dist/contracts/provider-json.js
var NativeJsonParseError = class extends Error {
  lineNumber;
  bytePositionInLine;
  exceptionType = "JsonReaderException";
  path = null;
  nativeMessage;
  constructor(message, lineNumber, bytePositionInLine) {
    super("".concat(message, " LineNumber: ").concat(lineNumber, " | BytePositionInLine: ").concat(bytePositionInLine, "."));
    this.lineNumber = lineNumber;
    this.bytePositionInLine = bytePositionInLine;
    this.nativeMessage = this.message;
    Object.defineProperty(this, "source", { value: nativeJsonAssemblyExceptionSource, enumerable: false });
  }
};
var nativeJsonAssemblyExceptionSource = "System.Text.Json";
var nativeJsonRethrowableExceptionSource = "System.Text.Json.Rethrowable";
var NativeJsonValueError = class extends Error {
  exceptionType;
  source;
  parameterName;
  path = null;
  lineNumber = null;
  bytePositionInLine = null;
  nativeMessage;
  constructor(exceptionType, message, source2, parameterName) {
    super(message);
    this.exceptionType = exceptionType;
    this.nativeMessage = message;
    Object.defineProperty(this, "source", { value: source2, enumerable: false });
    Object.defineProperty(this, "parameterName", { value: parameterName, enumerable: false });
  }
};
var endDepth = "Expected depth to be zero at the end of the JSON payload. There is an open JSON object or array that should be closed.";
var endValue = "Expected a value, but instead reached end of data.";
var endString = "Expected end of string, but instead reached end of data.";
var endDigit = "Expected a digit ('0'-'9'), but instead reached end of data.";
var digit = function(c) {
  return c !== void 0 && c >= "0" && c <= "9";
};
function normalizeNativeJsonString(text36) {
  return text36.replace(/[\ud800-\udfff]/g, function(s, index2, whole) {
    const n = s.charCodeAt(0);
    return n <= 56319 && whole.charCodeAt(index2 + 1) >= 56320 && whole.charCodeAt(index2 + 1) <= 57343 || n >= 56320 && whole.charCodeAt(index2 - 1) >= 55296 && whole.charCodeAt(index2 - 1) <= 56319 ? s : "�";
  });
}
function validateNativeJsonText(text36) {
  if (text36 == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'json')");
  if (normalizeNativeJsonString(text36) !== text36)
    throw new NativeJsonValueError("ArgumentException", "Cannot transcode invalid UTF-16 string to UTF-8 JSON text.");
}
function firstByte(code) {
  if (code >= 55296 && code <= 57343)
    code = 65533;
  return code < 128 ? code : code < 2048 ? 192 | code >> 6 : code < 65536 ? 224 | code >> 12 : 240 | code >> 18;
}
function nativeJsonPosition(text36, offset) {
  let lineNumber = 0, bytePositionInLine = 0;
  for (let i = 0; i < offset; i++) {
    const c = text36.charCodeAt(i);
    if (c === 10) {
      lineNumber++;
      bytePositionInLine = 0;
    } else if (c < 128)
      bytePositionInLine++;
    else if (c < 2048)
      bytePositionInLine += 2;
    else if (c >= 55296 && c <= 56319 && text36.charCodeAt(i + 1) >= 56320 && text36.charCodeAt(i + 1) <= 57343) {
      bytePositionInLine += 4;
      i++;
    } else
      bytePositionInLine += 3;
  }
  return { lineNumber, bytePositionInLine };
}
function readNativeJson(text36, options, onToken, singleValue = false) {
  const maxDepth = options.maxDepth || 64;
  if (!Number.isInteger(maxDepth) || maxDepth < 1)
    throw new RangeError("Max depth must be positive.");
  let at6 = 0;
  const emit = function(type2, start, depth, value2, stringEnd) {
    onToken?.({ type: type2, start, end: at6, depth, ...value2 === void 0 ? {} : { value: value2 }, ...stringEnd === void 0 ? {} : { stringEnd } });
  };
  function fail7(message) {
    const position = nativeJsonPosition(text36, at6);
    throw new NativeJsonParseError(message, position.lineNumber, position.bytePositionInLine);
  }
  const character = function() {
    const code = text36.codePointAt(at6);
    return code >= 32 && code < 127 ? text36[at6] : "0x" + firstByte(code).toString(16).toUpperCase().padStart(2, "0");
  };
  const space = function() {
    while (at6 < text36.length && " 	\r\n".includes(text36[at6]))
      at6++;
  };
  function string34() {
    const start = at6++;
    while (at6 < text36.length) {
      const c = text36[at6];
      if (c === '"') {
        at6++;
        const literal2 = normalizeNativeJsonString(text36.slice(start, at6));
        return JSON.parse(literal2);
      }
      if (text36.charCodeAt(at6) < 32)
        fail7("'".concat(character(), "' is invalid within a JSON string. The string should be correctly escaped."));
      if (c === "\\") {
        at6++;
        if (at6 === text36.length)
          fail7(endString);
        if (text36[at6] === "u") {
          at6++;
          for (let i = 0; i < 4; i++, at6++) {
            if (at6 === text36.length)
              fail7(endString);
            if (!/[0-9a-fA-F]/.test(text36[at6]))
              fail7("'".concat(character(), "' is not a hex digit following '\\u' within a JSON string. The string should be correctly escaped."));
          }
          continue;
        }
        if (!'"\\/bfnrt'.includes(text36[at6]))
          fail7("'".concat(character(), "' is an invalid escapable character within a JSON string. The string should be correctly escaped."));
      }
      at6++;
    }
    fail7(endString);
  }
  function number(depth) {
    const start = at6;
    function digits2(context3) {
      if (at6 === text36.length)
        fail7(endDigit);
      if (!digit(text36[at6]))
        fail7("'".concat(character(), "' is invalid within a number, ").concat(context3, ". Expected a digit ('0'-'9')."));
      while (digit(text36[at6]))
        at6++;
    }
    if (text36[at6] === "-") {
      at6++;
      if (at6 === text36.length)
        fail7(endDigit);
      if (!digit(text36[at6]))
        fail7("'".concat(character(), "' is invalid within a number, immediately after a sign character ('+' or '-'). Expected a digit ('0'-'9')."));
    }
    if (text36[at6] === "0") {
      at6++;
      if (digit(text36[at6]))
        fail7("Invalid leading zero before '".concat(character(), "'."));
    } else
      digits2("immediately after a sign character ('+' or '-')");
    const delimiter = function() {
      return at6 === text36.length || " 	\r\n,]}/".includes(text36[at6]);
    };
    if (text36[at6] === ".") {
      at6++;
      digits2("immediately after a decimal point ('.')");
      if (!delimiter() && text36[at6] !== "e" && text36[at6] !== "E")
        fail7("'".concat(character(), "' is an invalid end of a number. Expected 'E' or 'e'."));
    }
    if (text36[at6] === "e" || text36[at6] === "E") {
      at6++;
      if (text36[at6] === "+" || text36[at6] === "-")
        at6++;
      digits2("immediately after a sign character ('+' or '-')");
    }
    if (at6 === text36.length && depth > 0)
      fail7("'".concat(text36[at6 - 1], "' is an invalid end of a number. Expected a delimiter."));
    if (!delimiter())
      fail7("'".concat(character(), "' is an invalid end of a number. Expected a delimiter."));
    const result2 = { number: text36.slice(start, at6) };
    emit("Number", start, depth, result2);
    return result2;
  }
  function value(depth, afterToken = false) {
    space();
    if (at6 === text36.length)
      fail7(endDepth);
    const c = text36[at6];
    if (afterToken && c === "/")
      fail7("'/' is invalid after a value. Expected either ',', '}', or ']'.");
    if (c === '"') {
      const start = at6, result2 = string34();
      emit("String", start, depth, result2);
      return result2;
    }
    if (c === "[" || c === "{") {
      const object24 = c === "{", end = object24 ? "}" : "]";
      if (depth >= maxDepth)
        fail7("The maximum configured depth of ".concat(maxDepth, " has been exceeded. Cannot read next JSON ").concat(object24 ? "object" : "array", "."));
      const start = at6++;
      emit(object24 ? "StartObject" : "StartArray", start, depth);
      space();
      const items = [], properties2 = [];
      if (text36[at6] === end) {
        const start2 = at6++;
        emit(object24 ? "EndObject" : "EndArray", start2, depth);
        return object24 ? { properties: properties2 } : items;
      }
      let firstItem = true;
      for (; ; ) {
        if (at6 === text36.length)
          fail7(endDepth);
        if (object24) {
          if (firstItem && text36[at6] === "/")
            fail7("'/' is invalid after a value. Expected either ',', '}', or ']'.");
          if (text36[at6] !== '"')
            fail7("'".concat(character(), "' is an invalid start of a property name. Expected a '\"'."));
          const keyStart = at6, key2 = string34(), stringEnd = at6;
          space();
          if (at6 === text36.length)
            fail7(endValue);
          if (text36[at6] !== ":")
            fail7("'".concat(character(), "' is invalid after a property name. Expected a ':'."));
          at6++;
          emit("PropertyName", keyStart, depth + 1, key2, stringEnd);
          properties2.push([key2, value(depth + 1, true)]);
        } else
          items.push(value(depth + 1, firstItem));
        space();
        if (at6 === text36.length)
          fail7(endDepth);
        if (text36[at6] === end) {
          const start2 = at6++;
          emit(object24 ? "EndObject" : "EndArray", start2, depth);
          return object24 ? { properties: properties2 } : items;
        }
        if (text36[at6] !== ",")
          fail7("'".concat(character(), "' is invalid after a value. Expected either ',', '}', or ']'."));
        const comma = at6++;
        space();
        if (at6 === text36.length) {
          at6 = comma;
          fail7("Expected start of a property name or value, but instead reached end of data.");
        }
        if (text36[at6] === end)
          fail7("The JSON ".concat(object24 ? "object" : "array", " contains a trailing comma at the end which is not supported in this mode. Change the reader options."));
        firstItem = false;
      }
    }
    if (c === "-" || digit(c))
      return number(depth);
    for (const [literal2, result2] of [["true", true], ["false", false], ["null", null]])
      if (c === literal2[0]) {
        const start = at6;
        for (const expected of literal2) {
          if (text36[at6] !== expected)
            fail7("'".concat(normalizeNativeJsonString(text36.slice(start)), "' is an invalid JSON literal. Expected the literal '").concat(literal2, "'."));
          at6++;
        }
        emit(result2 === null ? "Null" : result2 ? "True" : "False", start, depth, result2);
        return result2;
      }
    fail7("'".concat(character(), "' is an invalid start of a value."));
  }
  space();
  if (at6 === text36.length)
    fail7("The input does not contain any JSON tokens. Expected the input to start with a valid JSON token, when isFinalBlock is true.");
  const node2 = value(0);
  if (singleValue)
    return node2;
  space();
  if (at6 !== text36.length)
    fail7("'".concat(character(), "' is invalid after a single JSON value. Expected end of data."));
  return node2;
}
function parseNativeJson(text36, options = {}) {
  return readNativeJson(text36, options);
}
function scanNativeJson(text36, onToken, options = {}) {
  return readNativeJson(text36, options, onToken);
}
function scanNativeJsonValue(text36, onToken, options = {}) {
  return readNativeJson(text36, options, onToken, true);
}
function readString(value) {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code >= 55296 && code <= 56319) {
      if (i + 1 === value.length)
        throw new NativeJsonValueError("InvalidOperationException", "Cannot read incomplete UTF-16 JSON text as string with missing low surrogate.", nativeJsonRethrowableExceptionSource);
      const next = value.charCodeAt(++i);
      if (next >= 56320 && next <= 57343)
        continue;
      throw new NativeJsonValueError("InvalidOperationException", "Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x".concat(next.toString(16).toUpperCase(), "'."), nativeJsonRethrowableExceptionSource);
    }
    if (code >= 56320 && code <= 57343)
      throw new NativeJsonValueError("InvalidOperationException", "Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x".concat(code.toString(16).toUpperCase(), "'."), nativeJsonRethrowableExceptionSource);
  }
  return value;
}
function getNativeJsonString(rawLiteral) {
  const raw3 = normalizeNativeJsonString(rawLiteral);
  const invalid13 = function(code) {
    throw new NativeJsonValueError("InvalidOperationException", "Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x".concat(code.toString(16).toUpperCase(), "'."), nativeJsonRethrowableExceptionSource);
  };
  for (let at6 = 1; at6 < raw3.length - 1; at6++) {
    if (raw3[at6] !== "\\")
      continue;
    if (raw3[++at6] !== "u")
      continue;
    const code = parseInt(raw3.slice(at6 + 1, at6 + 5), 16);
    at6 += 4;
    if (code >= 56320 && code <= 57343)
      invalid13(code);
    if (code < 55296 || code > 56319)
      continue;
    if (raw3.slice(at6 + 1, at6 + 3) !== "\\u")
      throw new NativeJsonValueError("InvalidOperationException", "Cannot read incomplete UTF-16 JSON text as string with missing low surrogate.", nativeJsonRethrowableExceptionSource);
    const low2 = parseInt(raw3.slice(at6 + 3, at6 + 7), 16);
    if (low2 < 56320 || low2 > 57343)
      invalid13(low2);
    at6 += 6;
  }
  return JSON.parse(raw3);
}
function nativeJsonStringValueEquals(rawLiteral, text36) {
  if (normalizeNativeJsonString(text36) !== text36)
    return false;
  const raw3 = rawLiteral.slice(1, -1), escape4 = raw3.indexOf("\\"), bytes = function(value) {
    return new TextEncoder().encode(value).length;
  };
  const rawBytes = bytes(raw3), textBytes = bytes(text36);
  if (textBytes > rawBytes)
    return false;
  if (escape4 < 0)
    return raw3 === text36;
  if (textBytes < Math.floor(rawBytes / 6) || !text36.startsWith(raw3.slice(0, escape4)))
    return false;
  return getNativeJsonString(rawLiteral) === text36;
}
function nativeJsonRawStringsEqual(left, right) {
  const escapedLeft = left.includes("\\"), escapedRight = right.includes("\\");
  if (escapedLeft && escapedRight)
    return getNativeJsonString(left) === getNativeJsonString(right);
  if (escapedRight)
    [left, right] = [right, left];
  return nativeJsonStringValueEquals(left, right.slice(1, -1));
}
function materializeProviderJson(node2) {
  if (typeof node2 === "string")
    return readString(node2);
  if (Array.isArray(node2))
    return node2.map(materializeProviderJson);
  if (node2 && typeof node2 === "object" && "properties" in node2) {
    const result2 = /* @__PURE__ */ new Map();
    for (const [key2] of node2.properties) {
      readString(key2);
      if (result2.has(key2))
        throw new NativeJsonValueError("ArgumentException", "An item with the same key has already been added. Key: ".concat(key2, " (Parameter 'key')"), void 0, "key");
      result2.set(key2, null);
    }
    for (const [key2, value] of node2.properties)
      result2.set(key2, materializeProviderJson(value));
    return result2;
  }
  return node2;
}
function parseProviderJson(text36) {
  return materializeProviderJson(parseNativeJson(text36.charCodeAt(0) === 65279 ? text36.slice(1) : text36));
}
var characterEscapes = { 8: "\\b", 9: "\\t", 10: "\\n", 12: "\\f", 13: "\\r", 92: "\\\\" };
function storageLiteral(code) {
  let low2 = 0, high2 = nativeJsonStorageLiteralRanges.length - 1;
  while (low2 <= high2) {
    const mid = low2 + high2 >>> 1, range = nativeJsonStorageLiteralRanges[mid];
    if (code < range[0])
      high2 = mid - 1;
    else if (code > range[1])
      low2 = mid + 1;
    else
      return true;
  }
  return false;
}
function quote(text36, encoder, typed3 = false) {
  let result2 = '"';
  for (let i = 0; i < text36.length; i++) {
    const c = text36.charCodeAt(i);
    if (typed3 && (c >= 55296 && c <= 56319 && !(text36.charCodeAt(i + 1) >= 56320 && text36.charCodeAt(i + 1) <= 57343) || c >= 56320 && c <= 57343 && !(text36.charCodeAt(i - 1) >= 55296 && text36.charCodeAt(i - 1) <= 56319)))
      result2 += "\\uFFFD";
    else if (encoder === "unsafe-relaxed" && c === 34)
      result2 += '\\"';
    else if (characterEscapes[c])
      result2 += characterEscapes[c];
    else if (encoder !== "basic-latin" ? !storageLiteral(c) && !(encoder === "unsafe-relaxed" && [38, 39, 43, 60, 62, 96].includes(c)) : c < 32 || c > 126 || [34, 38, 39, 43, 60, 62, 96].includes(c))
      result2 += "\\u" + c.toString(16).toUpperCase().padStart(4, "0");
    else
      result2 += text36[i];
  }
  return result2 + '"';
}
function serializeNativeJsonString(text36, encoder = "basic-latin") {
  return quote(text36, encoder, true);
}
function serializeProviderJsonNode(node2, encoder = "basic-latin") {
  if (node2 instanceof Map)
    return "{" + [...node2].map(function([key2, value]) {
      return quote(key2, encoder) + ":" + serializeProviderJsonNode(value, encoder);
    }).join(",") + "}";
  if (Array.isArray(node2))
    return "[" + node2.map(function(value) {
      return serializeProviderJsonNode(value, encoder);
    }).join(",") + "]";
  if (typeof node2 === "string")
    return quote(node2, encoder);
  if (node2 && typeof node2 === "object")
    return node2.number;
  return String(node2);
}

// dist/contracts/text.js
function isBuilderWhitespace(value) {
  return /^[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]*$/.test(value);
}
function trimBuilderWhitespace(value) {
  let start = 0, end = value.length;
  while (start < end && isBuilderWhitespace(value[start]))
    start++;
  while (end > start && isBuilderWhitespace(value[end - 1]))
    end--;
  return value.slice(start, end);
}

// dist/contracts/native-guid.js
var nibble = function(character) {
  const value = character.charCodeAt(0);
  if (value >= 48 && value <= 57)
    return value - 48;
  if (value >= 65 && value <= 70)
    return value - 55;
  return value >= 97 && value <= 102 ? value - 87 : -1;
};
var hexPrefix = function(value, index2) {
  return value[index2] === "0" && (value[index2 + 1] === "x" || value[index2 + 1] === "X");
};
var hex = function(value, length2) {
  return value.toString(16).padStart(length2, "0");
};
function plainHex(value) {
  for (let i = 0; i < value.length; i++)
    if (nibble(value[i]) < 0)
      return null;
  return value.toLowerCase();
}
function undashed(value) {
  if (value.length !== 32)
    return null;
  const compact2 = plainHex(value);
  return compact2 === null ? null : compact2.slice(0, 8) + "-" + compact2.slice(8, 12) + "-" + compact2.slice(12, 16) + "-" + compact2.slice(16, 20) + "-" + compact2.slice(20);
}
function compatibleHex(value) {
  let index2 = value[0] === "+" ? 1 : 0;
  if (hexPrefix(value, index2))
    index2 += 2;
  while (value[index2] === "0")
    index2++;
  let parsed = 0, digits2 = 0;
  for (; index2 < value.length; index2++) {
    const digit4 = nibble(value[index2]);
    if (digit4 < 0)
      return null;
    parsed = parsed * 16 + digit4 >>> 0;
    digits2++;
  }
  return digits2 > 8 ? null : parsed;
}
function compatibleTail(value) {
  let parsed = 0, index2 = 0;
  while (index2 < value.length) {
    const digit4 = nibble(value[index2]);
    if (digit4 < 0)
      break;
    parsed = parsed * 16 + digit4 >>> 0;
    index2++;
  }
  if (index2 === 0)
    return null;
  while (index2 < value.length)
    if (value[index2++] !== "\0")
      return null;
  return parsed;
}
function dashed(value) {
  if (value.length !== 36 || value[8] !== "-" || value[13] !== "-" || value[18] !== "-" || value[23] !== "-")
    return null;
  const compact2 = value.slice(0, 8) + value.slice(9, 13) + value.slice(14, 18) + value.slice(19, 23) + value.slice(24);
  if (plainHex(compact2) !== null)
    return value.toLowerCase();
  if (!value.includes("x") && !value.includes("X") && !value.includes("+"))
    return null;
  const parts2 = [value.slice(0, 8), value.slice(9, 13), value.slice(14, 18), value.slice(19, 23), value.slice(24, 28)].map(compatibleHex);
  const tail = compatibleTail(value.slice(28));
  if (parts2.some(function(part2) {
    return part2 === null;
  }) || tail === null)
    return null;
  return hex(parts2[0], 8) + "-" + hex(parts2[1], 4) + "-" + hex(parts2[2], 4) + "-" + hex(parts2[3], 4) + "-" + hex(parts2[4], 4) + hex(tail, 8);
}
function hexadecimal(value) {
  const characters2 = [];
  for (let i = 0; i < value.length; i++)
    if (!isBuilderWhitespace(value[i]))
      characters2.push(value[i]);
  const source2 = characters2.join("");
  if (source2[0] !== "{")
    return null;
  let cursor = 1;
  const number = function(delimiter) {
    if (!hexPrefix(source2, cursor))
      return null;
    cursor += 2;
    const end = source2.indexOf(delimiter, cursor);
    if (end <= cursor)
      return null;
    const parsed = compatibleHex(source2.slice(cursor, end));
    cursor = end + 1;
    return parsed;
  };
  const a = number(",");
  if (a === null)
    return null;
  const b = number(",");
  if (b === null)
    return null;
  const c = number(",");
  if (c === null || source2[cursor++] !== "{")
    return null;
  const bytes = [];
  for (let i = 0; i < 8; i++) {
    const byte = number(i === 7 ? "}" : ",");
    if (byte === null || byte > 255)
      return null;
    bytes.push(byte);
  }
  if (cursor !== source2.length - 1 || source2[cursor] !== "}")
    return null;
  return hex(a, 8) + "-" + hex(b & 65535, 4) + "-" + hex(c & 65535, 4) + "-" + bytes.slice(0, 2).map(function(byte) {
    return hex(byte, 2);
  }).join("") + "-" + bytes.slice(2).map(function(byte) {
    return hex(byte, 2);
  }).join("");
}
function parseNativeGuid(input2) {
  if (input2 == null)
    return null;
  const value = trimBuilderWhitespace(input2);
  if (value.length < 32)
    return null;
  if (value[0] === "(")
    return value.length === 38 && value[37] === ")" ? dashed(value.slice(1, 37)) : null;
  if (value[0] === "{")
    return value[9] === "-" ? value.length === 38 && value[37] === "}" ? dashed(value.slice(1, 37)) : null : hexadecimal(value);
  if (value[8] === "-")
    return dashed(value);
  return undashed(value);
}
function parseNativeGuidExact(input2, format) {
  if (input2 == null || format == null || format.length !== 1 || input2.length < 32)
    return null;
  const value = trimBuilderWhitespace(input2);
  switch (format.charCodeAt(0) | 32) {
    case 100:
      return dashed(value);
    case 110:
      return undashed(value);
    case 98:
      return value.length === 38 && value[0] === "{" && value[37] === "}" ? dashed(value.slice(1, 37)) : null;
    case 112:
      return value.length === 38 && value[0] === "(" && value[37] === ")" ? dashed(value.slice(1, 37)) : null;
    case 120:
      return hexadecimal(value);
    default:
      return null;
  }
}
function isNativeGuid(input2) {
  return parseNativeGuid(input2) !== null;
}
export { requireValue, ordinalIgnoreCaseKey, NativeJsonValueError, nativeJsonAssemblyExceptionSource, validateNativeJsonText, scanNativeJson, nativeJsonRethrowableExceptionSource, getNativeJsonString, normalizeNativeJsonString, serializeProviderJsonNode, assertJson, canonicalJson, object, exact, objectPlanId, sha256, deepFreeze, require_ajv, require__, require__2, require_dist, parseNativeJson, materializeProviderJson, ProtocolError, int64, text, isBuilderWhitespace, serializeNativeJsonString, nativeJsonRawStringsEqual, assertAkAgentSecretFree, APP_SCHEMA_PATHS, appResourceWriteItems, isAkAgentKind, parseNativeGuid, dashboardControlTypes, dashboardActionSteps, dashboardStepTypes, dashboardCollectionStepTypes, hasDashboardSourceExtension, trimBuilderWhitespace, parseNativeGuidExact, NativeJsonParseError, nativeJsonPosition, parseProviderJson, WORKFLOW_BUILDER_PHASES, isFieldWriteAcknowledgement, listWorkflowCaseLabel, DOCUMENT_SAMPLE_PATH, NATIVE_LAYOUT_SOURCES, nativeLayoutTypes, nativeLayoutResources, isNativeGuid, ListFieldFormulaError, DOCUMENT_BUILTIN_NAMES, scanNativeJsonValue, product, isNativeHost, matchesMcpEndpoint, PROTOCOL_VERSION, SDK_VERSION, DOCUMENT_LAYOUT_CARRIER_PATH, DOCUMENT_MCP_CONTRACT_HASHES, isViewCreateInput, toolPrefix, registeredTool, logicalTool, pinnedTool, WORKFLOW_SAVE_CONTRACT, WORKFLOW_LIFECYCLE_TOOLS };
