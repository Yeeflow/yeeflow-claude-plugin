import "./chunk-2EXJRL3T-part1-ajv-dist-compile-codegen-code.js";
import { __commonJS, __template } from "./chunk-2EXJRL3T-part0.js";
import { require_code } from "./chunk-2EXJRL3T-part1-ajv-dist-compile-codegen-code.js";


// node_modules/ajv/dist/compile/codegen/scope.js
var require_scope = __commonJS({
  "node_modules/ajv/dist/compile/codegen/scope.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ValueScope = exports.ValueScopeName = exports.Scope = exports.varKinds = exports.UsedValueState = void 0;
    var code_1 = require_code();
    var ValueError = class extends Error {
      constructor(name) {
        super('CodeGen: "code" for '.concat(name, " not defined"));
        this.value = name.value;
      }
    };
    var UsedValueState;
    (function(UsedValueState2) {
      UsedValueState2[UsedValueState2["Started"] = 0] = "Started";
      UsedValueState2[UsedValueState2["Completed"] = 1] = "Completed";
    })(UsedValueState || (exports.UsedValueState = UsedValueState = {}));
    exports.varKinds = {
      const: new code_1.Name("const"),
      let: new code_1.Name("let"),
      var: new code_1.Name("var")
    };
    var Scope = class {
      constructor({ prefixes, parent } = {}) {
        this._names = {};
        this._prefixes = prefixes;
        this._parent = parent;
      }
      toName(nameOrPrefix) {
        return nameOrPrefix instanceof code_1.Name ? nameOrPrefix : this.name(nameOrPrefix);
      }
      name(prefix4) {
        return new code_1.Name(this._newName(prefix4));
      }
      _newName(prefix4) {
        const ng = this._names[prefix4] || this._nameGroup(prefix4);
        return "".concat(prefix4).concat(ng.index++);
      }
      _nameGroup(prefix4) {
        var _a4, _b2;
        if (((_b2 = (_a4 = this._parent) === null || _a4 === void 0 ? void 0 : _a4._prefixes) === null || _b2 === void 0 ? void 0 : _b2.has(prefix4)) || this._prefixes && !this._prefixes.has(prefix4)) {
          throw new Error('CodeGen: prefix "'.concat(prefix4, '" is not allowed in this scope'));
        }
        return this._names[prefix4] = { prefix: prefix4, index: 0 };
      }
    };
    exports.Scope = Scope;
    var _a3;
    var ValueScopeName = class extends code_1.Name {
      constructor(prefix4, nameStr) {
        super(nameStr);
        this.prefix = prefix4;
      }
      setValue(value, { property: property2, itemIndex }) {
        this.value = value;
        this.scopePath = (0, code_1._)(_a3 || (_a3 = __template([".", "[", "]"])), new code_1.Name(property2), itemIndex);
      }
    };
    exports.ValueScopeName = ValueScopeName;
    var _b;
    var line = (0, code_1._)(_b || (_b = __template(["\n"], ["\\n"])));
    var _c, _d, _e;
    var ValueScope = class extends Scope {
      constructor(opts) {
        super(opts);
        this._values = {};
        this._scope = opts.scope;
        this.opts = { ...opts, _n: opts.lines ? line : code_1.nil };
      }
      get() {
        return this._scope;
      }
      name(prefix4) {
        return new ValueScopeName(prefix4, this._newName(prefix4));
      }
      value(nameOrPrefix, value) {
        var _a4;
        if (value.ref === void 0)
          throw new Error("CodeGen: ref must be passed in value");
        const name = this.toName(nameOrPrefix);
        const { prefix: prefix4 } = name;
        const valueKey = (_a4 = value.key) !== null && _a4 !== void 0 ? _a4 : value.ref;
        let vs = this._values[prefix4];
        if (vs) {
          const _name = vs.get(valueKey);
          if (_name)
            return _name;
        } else {
          vs = this._values[prefix4] = /* @__PURE__ */ new Map();
        }
        vs.set(valueKey, name);
        const s = this._scope[prefix4] || (this._scope[prefix4] = []);
        const itemIndex = s.length;
        s[itemIndex] = value.ref;
        name.setValue(value, { property: prefix4, itemIndex });
        return name;
      }
      getValue(prefix4, keyOrRef) {
        const vs = this._values[prefix4];
        if (!vs)
          return;
        return vs.get(keyOrRef);
      }
      scopeRefs(scopeName, values3 = this._values) {
        return this._reduceValues(values3, function(name) {
          if (name.scopePath === void 0)
            throw new Error('CodeGen: name "'.concat(name, '" has no value'));
          return (0, code_1._)(_c || (_c = __template(["", "", ""])), scopeName, name.scopePath);
        });
      }
      scopeCode(values3 = this._values, usedValues, getCode) {
        return this._reduceValues(values3, function(name) {
          if (name.value === void 0)
            throw new Error('CodeGen: name "'.concat(name, '" has no value'));
          return name.value.code;
        }, usedValues, getCode);
      }
      _reduceValues(values3, valueCode, usedValues = {}, getCode) {
        var _this = this;
        let code = code_1.nil;
        for (const prefix4 in values3) {
          const vs = values3[prefix4];
          if (!vs)
            continue;
          const nameSet = usedValues[prefix4] = usedValues[prefix4] || /* @__PURE__ */ new Map();
          vs.forEach(function(name) {
            if (nameSet.has(name))
              return;
            nameSet.set(name, UsedValueState.Started);
            let c = valueCode(name);
            if (c) {
              const def = _this.opts.es5 ? exports.varKinds.var : exports.varKinds.const;
              code = (0, code_1._)(_d || (_d = __template(["", "", " ", " = ", ";", ""])), code, def, name, c, _this.opts._n);
            } else if (c = getCode === null || getCode === void 0 ? void 0 : getCode(name)) {
              code = (0, code_1._)(_e || (_e = __template(["", "", "", ""])), code, c, _this.opts._n);
            } else {
              throw new ValueError(name);
            }
            nameSet.set(name, UsedValueState.Completed);
          });
        }
        return code;
      }
    };
    exports.ValueScope = ValueScope;
  }
});
export { require_scope };
