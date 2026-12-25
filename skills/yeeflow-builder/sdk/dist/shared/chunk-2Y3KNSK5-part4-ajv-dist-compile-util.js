import "./chunk-2Y3KNSK5-part3-ajv-dist-compile-codegen-index.js";
import { __commonJS, __template } from "./chunk-2Y3KNSK5-part0.js";
import { require_codegen } from "./chunk-2Y3KNSK5-part3-ajv-dist-compile-codegen-index.js";
import { require_code } from "./chunk-2Y3KNSK5-part1-ajv-dist-compile-codegen-code.js";


// node_modules/ajv/dist/compile/util.js
var require_util = __commonJS({
  "node_modules/ajv/dist/compile/util.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.checkStrictMode = exports.getErrorPath = exports.Type = exports.useFunc = exports.setEvaluated = exports.evaluatedPropsToName = exports.mergeEvaluated = exports.eachItem = exports.unescapeJsonPointer = exports.escapeJsonPointer = exports.escapeFragment = exports.unescapeFragment = exports.schemaRefOrVal = exports.schemaHasRulesButRef = exports.schemaHasRules = exports.checkUnknownRules = exports.alwaysValidSchema = exports.toHash = void 0;
    var codegen_1 = require_codegen();
    var code_1 = require_code();
    function toHash(arr) {
      const hash = {};
      for (const item3 of arr)
        hash[item3] = true;
      return hash;
    }
    exports.toHash = toHash;
    function alwaysValidSchema(it, schema3) {
      if (typeof schema3 == "boolean")
        return schema3;
      if (Object.keys(schema3).length === 0)
        return true;
      checkUnknownRules(it, schema3);
      return !schemaHasRules(schema3, it.self.RULES.all);
    }
    exports.alwaysValidSchema = alwaysValidSchema;
    function checkUnknownRules(it, schema3 = it.schema) {
      const { opts, self } = it;
      if (!opts.strictSchema)
        return;
      if (typeof schema3 === "boolean")
        return;
      const rules2 = self.RULES.keywords;
      for (const key2 in schema3) {
        if (!rules2[key2])
          checkStrictMode(it, 'unknown keyword: "'.concat(key2, '"'));
      }
    }
    exports.checkUnknownRules = checkUnknownRules;
    function schemaHasRules(schema3, rules2) {
      if (typeof schema3 == "boolean")
        return !schema3;
      for (const key2 in schema3)
        if (rules2[key2])
          return true;
      return false;
    }
    exports.schemaHasRules = schemaHasRules;
    function schemaHasRulesButRef(schema3, RULES) {
      if (typeof schema3 == "boolean")
        return !schema3;
      for (const key2 in schema3)
        if (key2 !== "$ref" && RULES.all[key2])
          return true;
      return false;
    }
    exports.schemaHasRulesButRef = schemaHasRulesButRef;
    var _a3, _b;
    function schemaRefOrVal({ topSchemaRef, schemaPath }, schema3, keyword, $data) {
      if (!$data) {
        if (typeof schema3 == "number" || typeof schema3 == "boolean")
          return schema3;
        if (typeof schema3 == "string")
          return (0, codegen_1._)(_a3 || (_a3 = __template(["", ""])), schema3);
      }
      return (0, codegen_1._)(_b || (_b = __template(["", "", "", ""])), topSchemaRef, schemaPath, (0, codegen_1.getProperty)(keyword));
    }
    exports.schemaRefOrVal = schemaRefOrVal;
    function unescapeFragment(str4) {
      return unescapeJsonPointer(decodeURIComponent(str4));
    }
    exports.unescapeFragment = unescapeFragment;
    function escapeFragment(str4) {
      return encodeURIComponent(escapeJsonPointer(str4));
    }
    exports.escapeFragment = escapeFragment;
    function escapeJsonPointer(str4) {
      if (typeof str4 == "number")
        return "".concat(str4);
      return str4.replace(/~/g, "~0").replace(/\//g, "~1");
    }
    exports.escapeJsonPointer = escapeJsonPointer;
    function unescapeJsonPointer(str4) {
      return str4.replace(/~1/g, "/").replace(/~0/g, "~");
    }
    exports.unescapeJsonPointer = unescapeJsonPointer;
    function eachItem(xs, f) {
      if (Array.isArray(xs)) {
        for (const x of xs)
          f(x);
      } else {
        f(xs);
      }
    }
    exports.eachItem = eachItem;
    function makeMergeEvaluated({ mergeNames, mergeToName, mergeValues, resultToName }) {
      return function(gen, from, to, toName) {
        const res = to === void 0 ? from : to instanceof codegen_1.Name ? (from instanceof codegen_1.Name ? mergeNames(gen, from, to) : mergeToName(gen, from, to), to) : from instanceof codegen_1.Name ? (mergeToName(gen, to, from), from) : mergeValues(from, to);
        return toName === codegen_1.Name && !(res instanceof codegen_1.Name) ? resultToName(gen, res) : res;
      };
    }
    var _c, _d, _e, _f, _g, _h, _i, _j, _k, _l;
    exports.mergeEvaluated = {
      props: makeMergeEvaluated({
        mergeNames: function(gen, from, to) {
          return gen.if((0, codegen_1._)(_c || (_c = __template(["", " !== true && ", " !== undefined"])), to, from), function() {
            gen.if((0, codegen_1._)(_d || (_d = __template(["", " === true"])), from), function() {
              return gen.assign(to, true);
            }, function() {
              return gen.assign(to, (0, codegen_1._)(_e || (_e = __template(["", " || {}"])), to)).code((0, codegen_1._)(_f || (_f = __template(["Object.assign(", ", ", ")"])), to, from));
            });
          });
        },
        mergeToName: function(gen, from, to) {
          return gen.if((0, codegen_1._)(_g || (_g = __template(["", " !== true"])), to), function() {
            if (from === true) {
              gen.assign(to, true);
            } else {
              gen.assign(to, (0, codegen_1._)(_h || (_h = __template(["", " || {}"])), to));
              setEvaluated(gen, to, from);
            }
          });
        },
        mergeValues: function(from, to) {
          return from === true ? true : { ...from, ...to };
        },
        resultToName: evaluatedPropsToName
      }),
      items: makeMergeEvaluated({
        mergeNames: function(gen, from, to) {
          return gen.if((0, codegen_1._)(_i || (_i = __template(["", " !== true && ", " !== undefined"])), to, from), function() {
            return gen.assign(to, (0, codegen_1._)(_j || (_j = __template(["", " === true ? true : ", " > ", " ? ", " : ", ""])), from, to, from, to, from));
          });
        },
        mergeToName: function(gen, from, to) {
          return gen.if((0, codegen_1._)(_k || (_k = __template(["", " !== true"])), to), function() {
            return gen.assign(to, from === true ? true : (0, codegen_1._)(_l || (_l = __template(["", " > ", " ? ", " : ", ""])), to, from, to, from));
          });
        },
        mergeValues: function(from, to) {
          return from === true ? true : Math.max(from, to);
        },
        resultToName: function(gen, items) {
          return gen.var("items", items);
        }
      })
    };
    var _m;
    function evaluatedPropsToName(gen, ps) {
      if (ps === true)
        return gen.var("props", true);
      const props = gen.var("props", (0, codegen_1._)(_m || (_m = __template(["{}"]))));
      if (ps !== void 0)
        setEvaluated(gen, props, ps);
      return props;
    }
    exports.evaluatedPropsToName = evaluatedPropsToName;
    var _n;
    function setEvaluated(gen, props, ps) {
      Object.keys(ps).forEach(function(p) {
        return gen.assign((0, codegen_1._)(_n || (_n = __template(["", "", ""])), props, (0, codegen_1.getProperty)(p)), true);
      });
    }
    exports.setEvaluated = setEvaluated;
    var snippets = {};
    function useFunc(gen, f) {
      return gen.scopeValue("func", {
        ref: f,
        code: snippets[f.code] || (snippets[f.code] = new code_1._Code(f.code))
      });
    }
    exports.useFunc = useFunc;
    var Type;
    (function(Type2) {
      Type2[Type2["Num"] = 0] = "Num";
      Type2[Type2["Str"] = 1] = "Str";
    })(Type || (exports.Type = Type = {}));
    var _o, _p, _q, _r;
    function getErrorPath(dataProp, dataPropType, jsPropertySyntax) {
      if (dataProp instanceof codegen_1.Name) {
        const isNumber = dataPropType === Type.Num;
        return jsPropertySyntax ? isNumber ? (0, codegen_1._)(_o || (_o = __template(['"[" + ', ' + "]"'])), dataProp) : (0, codegen_1._)(_p || (_p = __template(['"[\'" + ', ' + "\']"'])), dataProp) : isNumber ? (0, codegen_1._)(_q || (_q = __template(['"/" + ', ""])), dataProp) : (0, codegen_1._)(_r || (_r = __template(['"/" + ', '.replace(/~/g, "~0").replace(/\\//g, "~1")'], ['"/" + ', '.replace(/~/g, "~0").replace(/\\\\//g, "~1")'])), dataProp);
      }
      return jsPropertySyntax ? (0, codegen_1.getProperty)(dataProp).toString() : "/" + escapeJsonPointer(dataProp);
    }
    exports.getErrorPath = getErrorPath;
    function checkStrictMode(it, msg, mode = it.opts.strictSchema) {
      if (!mode)
        return;
      msg = "strict mode: ".concat(msg);
      if (mode === true)
        throw new Error(msg);
      it.self.logger.warn(msg);
    }
    exports.checkStrictMode = checkStrictMode;
  }
});
export { require_util };
