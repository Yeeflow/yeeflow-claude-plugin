var __create = Object.create;
var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target6) => (target6 = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target6, "default", { value: mod, enumerable: true }) : target6,
  mod
));
var __template = (cooked, raw3) => __freeze(__defProp(cooked, "raw", { value: __freeze(raw3 || cooked.slice()) }));

// node_modules/ajv/dist/compile/codegen/code.js
var require_code = __commonJS({
  "node_modules/ajv/dist/compile/codegen/code.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.regexpCode = exports.getEsmExportName = exports.getProperty = exports.safeStringify = exports.stringify = exports.strConcat = exports.addCodeArg = exports.str = exports._ = exports.nil = exports._Code = exports.Name = exports.IDENTIFIER = exports._CodeOrName = void 0;
    var _CodeOrName = class {
    };
    exports._CodeOrName = _CodeOrName;
    exports.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
    var Name = class extends _CodeOrName {
      constructor(s) {
        super();
        if (!exports.IDENTIFIER.test(s))
          throw new Error("CodeGen: name must be a valid identifier");
        this.str = s;
      }
      toString() {
        return this.str;
      }
      emptyStr() {
        return false;
      }
      get names() {
        return { [this.str]: 1 };
      }
    };
    exports.Name = Name;
    var _Code = class extends _CodeOrName {
      constructor(code) {
        super();
        this._items = typeof code === "string" ? [code] : code;
      }
      toString() {
        return this.str;
      }
      emptyStr() {
        if (this._items.length > 1)
          return false;
        const item3 = this._items[0];
        return item3 === "" || item3 === '""';
      }
      get str() {
        var _a4;
        return (_a4 = this._str) !== null && _a4 !== void 0 ? _a4 : this._str = this._items.reduce((s, c) => "".concat(s).concat(c), "");
      }
      get names() {
        var _a4;
        return (_a4 = this._names) !== null && _a4 !== void 0 ? _a4 : this._names = this._items.reduce((names3, c) => {
          if (c instanceof Name)
            names3[c.str] = (names3[c.str] || 0) + 1;
          return names3;
        }, {});
      }
    };
    exports._Code = _Code;
    exports.nil = new _Code("");
    function _(strs, ...args) {
      const code = [strs[0]];
      let i = 0;
      while (i < args.length) {
        addCodeArg(code, args[i]);
        code.push(strs[++i]);
      }
      return new _Code(code);
    }
    exports._ = _;
    var plus = new _Code("+");
    function str4(strs, ...args) {
      const expr = [safeStringify(strs[0])];
      let i = 0;
      while (i < args.length) {
        expr.push(plus);
        addCodeArg(expr, args[i]);
        expr.push(plus, safeStringify(strs[++i]));
      }
      optimize(expr);
      return new _Code(expr);
    }
    exports.str = str4;
    function addCodeArg(code, arg) {
      if (arg instanceof _Code)
        code.push(...arg._items);
      else if (arg instanceof Name)
        code.push(arg);
      else
        code.push(interpolate(arg));
    }
    exports.addCodeArg = addCodeArg;
    function optimize(expr) {
      let i = 1;
      while (i < expr.length - 1) {
        if (expr[i] === plus) {
          const res = mergeExprItems(expr[i - 1], expr[i + 1]);
          if (res !== void 0) {
            expr.splice(i - 1, 3, res);
            continue;
          }
          expr[i++] = "+";
        }
        i++;
      }
    }
    function mergeExprItems(a, b) {
      if (b === '""')
        return a;
      if (a === '""')
        return b;
      if (typeof a == "string") {
        if (b instanceof Name || a[a.length - 1] !== '"')
          return;
        if (typeof b != "string")
          return "".concat(a.slice(0, -1)).concat(b, '"');
        if (b[0] === '"')
          return a.slice(0, -1) + b.slice(1);
        return;
      }
      if (typeof b == "string" && b[0] === '"' && !(a instanceof Name))
        return '"'.concat(a).concat(b.slice(1));
      return;
    }
    var _a3;
    function strConcat(c1, c2) {
      return c2.emptyStr() ? c1 : c1.emptyStr() ? c2 : str4(_a3 || (_a3 = __template(["", "", ""])), c1, c2);
    }
    exports.strConcat = strConcat;
    function interpolate(x) {
      return typeof x == "number" || typeof x == "boolean" || x === null ? x : safeStringify(Array.isArray(x) ? x.join(",") : x);
    }
    function stringify(x) {
      return new _Code(safeStringify(x));
    }
    exports.stringify = stringify;
    function safeStringify(x) {
      return JSON.stringify(x).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
    }
    exports.safeStringify = safeStringify;
    var _b;
    function getProperty(key2) {
      return typeof key2 == "string" && exports.IDENTIFIER.test(key2) ? new _Code(".".concat(key2)) : _(_b || (_b = __template(["[", "]"])), key2);
    }
    exports.getProperty = getProperty;
    function getEsmExportName(key2) {
      if (typeof key2 == "string" && exports.IDENTIFIER.test(key2)) {
        return new _Code("".concat(key2));
      }
      throw new Error("CodeGen: invalid export name: ".concat(key2, ", use explicit $id name mapping"));
    }
    exports.getEsmExportName = getEsmExportName;
    function regexpCode(rx) {
      return new _Code(rx.toString());
    }
    exports.regexpCode = regexpCode;
  }
});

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
        return this._reduceValues(values3, (name) => {
          if (name.scopePath === void 0)
            throw new Error('CodeGen: name "'.concat(name, '" has no value'));
          return (0, code_1._)(_c || (_c = __template(["", "", ""])), scopeName, name.scopePath);
        });
      }
      scopeCode(values3 = this._values, usedValues, getCode) {
        return this._reduceValues(values3, (name) => {
          if (name.value === void 0)
            throw new Error('CodeGen: name "'.concat(name, '" has no value'));
          return name.value.code;
        }, usedValues, getCode);
      }
      _reduceValues(values3, valueCode, usedValues = {}, getCode) {
        let code = code_1.nil;
        for (const prefix4 in values3) {
          const vs = values3[prefix4];
          if (!vs)
            continue;
          const nameSet = usedValues[prefix4] = usedValues[prefix4] || /* @__PURE__ */ new Map();
          vs.forEach((name) => {
            if (nameSet.has(name))
              return;
            nameSet.set(name, UsedValueState.Started);
            let c = valueCode(name);
            if (c) {
              const def = this.opts.es5 ? exports.varKinds.var : exports.varKinds.const;
              code = (0, code_1._)(_d || (_d = __template(["", "", " ", " = ", ";", ""])), code, def, name, c, this.opts._n);
            } else if (c = getCode === null || getCode === void 0 ? void 0 : getCode(name)) {
              code = (0, code_1._)(_e || (_e = __template(["", "", "", ""])), code, c, this.opts._n);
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

// node_modules/ajv/dist/compile/codegen/index.js
var require_codegen = __commonJS({
  "node_modules/ajv/dist/compile/codegen/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.or = exports.and = exports.not = exports.CodeGen = exports.operators = exports.varKinds = exports.ValueScopeName = exports.ValueScope = exports.Scope = exports.Name = exports.regexpCode = exports.stringify = exports.getProperty = exports.nil = exports.strConcat = exports.str = exports._ = void 0;
    var code_1 = require_code();
    var scope_1 = require_scope();
    var code_2 = require_code();
    Object.defineProperty(exports, "_", { enumerable: true, get: function() {
      return code_2._;
    } });
    Object.defineProperty(exports, "str", { enumerable: true, get: function() {
      return code_2.str;
    } });
    Object.defineProperty(exports, "strConcat", { enumerable: true, get: function() {
      return code_2.strConcat;
    } });
    Object.defineProperty(exports, "nil", { enumerable: true, get: function() {
      return code_2.nil;
    } });
    Object.defineProperty(exports, "getProperty", { enumerable: true, get: function() {
      return code_2.getProperty;
    } });
    Object.defineProperty(exports, "stringify", { enumerable: true, get: function() {
      return code_2.stringify;
    } });
    Object.defineProperty(exports, "regexpCode", { enumerable: true, get: function() {
      return code_2.regexpCode;
    } });
    Object.defineProperty(exports, "Name", { enumerable: true, get: function() {
      return code_2.Name;
    } });
    var scope_2 = require_scope();
    Object.defineProperty(exports, "Scope", { enumerable: true, get: function() {
      return scope_2.Scope;
    } });
    Object.defineProperty(exports, "ValueScope", { enumerable: true, get: function() {
      return scope_2.ValueScope;
    } });
    Object.defineProperty(exports, "ValueScopeName", { enumerable: true, get: function() {
      return scope_2.ValueScopeName;
    } });
    Object.defineProperty(exports, "varKinds", { enumerable: true, get: function() {
      return scope_2.varKinds;
    } });
    exports.operators = {
      GT: new code_1._Code(">"),
      GTE: new code_1._Code(">="),
      LT: new code_1._Code("<"),
      LTE: new code_1._Code("<="),
      EQ: new code_1._Code("==="),
      NEQ: new code_1._Code("!=="),
      NOT: new code_1._Code("!"),
      OR: new code_1._Code("||"),
      AND: new code_1._Code("&&"),
      ADD: new code_1._Code("+")
    };
    var Node = class {
      optimizeNodes() {
        return this;
      }
      optimizeNames(_names, _constants) {
        return this;
      }
    };
    var Def = class extends Node {
      constructor(varKind, name, rhs) {
        super();
        this.varKind = varKind;
        this.name = name;
        this.rhs = rhs;
      }
      render({ es5, _n }) {
        const varKind = es5 ? scope_1.varKinds.var : this.varKind;
        const rhs = this.rhs === void 0 ? "" : " = ".concat(this.rhs);
        return "".concat(varKind, " ").concat(this.name).concat(rhs, ";") + _n;
      }
      optimizeNames(names3, constants2) {
        if (!names3[this.name.str])
          return;
        if (this.rhs)
          this.rhs = optimizeExpr(this.rhs, names3, constants2);
        return this;
      }
      get names() {
        return this.rhs instanceof code_1._CodeOrName ? this.rhs.names : {};
      }
    };
    var Assign = class extends Node {
      constructor(lhs, rhs, sideEffects) {
        super();
        this.lhs = lhs;
        this.rhs = rhs;
        this.sideEffects = sideEffects;
      }
      render({ _n }) {
        return "".concat(this.lhs, " = ").concat(this.rhs, ";") + _n;
      }
      optimizeNames(names3, constants2) {
        if (this.lhs instanceof code_1.Name && !names3[this.lhs.str] && !this.sideEffects)
          return;
        this.rhs = optimizeExpr(this.rhs, names3, constants2);
        return this;
      }
      get names() {
        const names3 = this.lhs instanceof code_1.Name ? {} : { ...this.lhs.names };
        return addExprNames(names3, this.rhs);
      }
    };
    var AssignOp = class extends Assign {
      constructor(lhs, op, rhs, sideEffects) {
        super(lhs, rhs, sideEffects);
        this.op = op;
      }
      render({ _n }) {
        return "".concat(this.lhs, " ").concat(this.op, "= ").concat(this.rhs, ";") + _n;
      }
    };
    var Label = class extends Node {
      constructor(label) {
        super();
        this.label = label;
        this.names = {};
      }
      render({ _n }) {
        return "".concat(this.label, ":") + _n;
      }
    };
    var Break = class extends Node {
      constructor(label) {
        super();
        this.label = label;
        this.names = {};
      }
      render({ _n }) {
        const label = this.label ? " ".concat(this.label) : "";
        return "break".concat(label, ";") + _n;
      }
    };
    var Throw = class extends Node {
      constructor(error2) {
        super();
        this.error = error2;
      }
      render({ _n }) {
        return "throw ".concat(this.error, ";") + _n;
      }
      get names() {
        return this.error.names;
      }
    };
    var AnyCode = class extends Node {
      constructor(code) {
        super();
        this.code = code;
      }
      render({ _n }) {
        return "".concat(this.code, ";") + _n;
      }
      optimizeNodes() {
        return "".concat(this.code) ? this : void 0;
      }
      optimizeNames(names3, constants2) {
        this.code = optimizeExpr(this.code, names3, constants2);
        return this;
      }
      get names() {
        return this.code instanceof code_1._CodeOrName ? this.code.names : {};
      }
    };
    var ParentNode = class extends Node {
      constructor(nodes2 = []) {
        super();
        this.nodes = nodes2;
      }
      render(opts) {
        return this.nodes.reduce((code, n) => code + n.render(opts), "");
      }
      optimizeNodes() {
        const { nodes: nodes2 } = this;
        let i = nodes2.length;
        while (i--) {
          const n = nodes2[i].optimizeNodes();
          if (Array.isArray(n))
            nodes2.splice(i, 1, ...n);
          else if (n)
            nodes2[i] = n;
          else
            nodes2.splice(i, 1);
        }
        return nodes2.length > 0 ? this : void 0;
      }
      optimizeNames(names3, constants2) {
        const { nodes: nodes2 } = this;
        let i = nodes2.length;
        while (i--) {
          const n = nodes2[i];
          if (n.optimizeNames(names3, constants2))
            continue;
          subtractNames(names3, n.names);
          nodes2.splice(i, 1);
        }
        return nodes2.length > 0 ? this : void 0;
      }
      get names() {
        return this.nodes.reduce((names3, n) => addNames(names3, n.names), {});
      }
    };
    var BlockNode = class extends ParentNode {
      render(opts) {
        return "{" + opts._n + super.render(opts) + "}" + opts._n;
      }
    };
    var Root = class extends ParentNode {
    };
    var Else = class extends BlockNode {
    };
    Else.kind = "else";
    var If = class _If extends BlockNode {
      constructor(condition, nodes2) {
        super(nodes2);
        this.condition = condition;
      }
      render(opts) {
        let code = "if(".concat(this.condition, ")") + super.render(opts);
        if (this.else)
          code += "else " + this.else.render(opts);
        return code;
      }
      optimizeNodes() {
        super.optimizeNodes();
        const cond = this.condition;
        if (cond === true)
          return this.nodes;
        let e = this.else;
        if (e) {
          const ns9 = e.optimizeNodes();
          e = this.else = Array.isArray(ns9) ? new Else(ns9) : ns9;
        }
        if (e) {
          if (cond === false)
            return e instanceof _If ? e : e.nodes;
          if (this.nodes.length)
            return this;
          return new _If(not(cond), e instanceof _If ? [e] : e.nodes);
        }
        if (cond === false || !this.nodes.length)
          return void 0;
        return this;
      }
      optimizeNames(names3, constants2) {
        var _a4;
        this.else = (_a4 = this.else) === null || _a4 === void 0 ? void 0 : _a4.optimizeNames(names3, constants2);
        if (!(super.optimizeNames(names3, constants2) || this.else))
          return;
        this.condition = optimizeExpr(this.condition, names3, constants2);
        return this;
      }
      get names() {
        const names3 = super.names;
        addExprNames(names3, this.condition);
        if (this.else)
          addNames(names3, this.else.names);
        return names3;
      }
    };
    If.kind = "if";
    var For = class extends BlockNode {
    };
    For.kind = "for";
    var ForLoop = class extends For {
      constructor(iteration) {
        super();
        this.iteration = iteration;
      }
      render(opts) {
        return "for(".concat(this.iteration, ")") + super.render(opts);
      }
      optimizeNames(names3, constants2) {
        if (!super.optimizeNames(names3, constants2))
          return;
        this.iteration = optimizeExpr(this.iteration, names3, constants2);
        return this;
      }
      get names() {
        return addNames(super.names, this.iteration.names);
      }
    };
    var ForRange = class extends For {
      constructor(varKind, name, from, to) {
        super();
        this.varKind = varKind;
        this.name = name;
        this.from = from;
        this.to = to;
      }
      render(opts) {
        const varKind = opts.es5 ? scope_1.varKinds.var : this.varKind;
        const { name, from, to } = this;
        return "for(".concat(varKind, " ").concat(name, "=").concat(from, "; ").concat(name, "<").concat(to, "; ").concat(name, "++)") + super.render(opts);
      }
      get names() {
        const names3 = addExprNames(super.names, this.from);
        return addExprNames(names3, this.to);
      }
    };
    var ForIter = class extends For {
      constructor(loop, varKind, name, iterable) {
        super();
        this.loop = loop;
        this.varKind = varKind;
        this.name = name;
        this.iterable = iterable;
      }
      render(opts) {
        return "for(".concat(this.varKind, " ").concat(this.name, " ").concat(this.loop, " ").concat(this.iterable, ")") + super.render(opts);
      }
      optimizeNames(names3, constants2) {
        if (!super.optimizeNames(names3, constants2))
          return;
        this.iterable = optimizeExpr(this.iterable, names3, constants2);
        return this;
      }
      get names() {
        return addNames(super.names, this.iterable.names);
      }
    };
    var Func = class extends BlockNode {
      constructor(name, args, async) {
        super();
        this.name = name;
        this.args = args;
        this.async = async;
      }
      render(opts) {
        const _async = this.async ? "async " : "";
        return "".concat(_async, "function ").concat(this.name, "(").concat(this.args, ")") + super.render(opts);
      }
    };
    Func.kind = "func";
    var Return = class extends ParentNode {
      render(opts) {
        return "return " + super.render(opts);
      }
    };
    Return.kind = "return";
    var Try = class extends BlockNode {
      render(opts) {
        let code = "try" + super.render(opts);
        if (this.catch)
          code += this.catch.render(opts);
        if (this.finally)
          code += this.finally.render(opts);
        return code;
      }
      optimizeNodes() {
        var _a4, _b2;
        super.optimizeNodes();
        (_a4 = this.catch) === null || _a4 === void 0 ? void 0 : _a4.optimizeNodes();
        (_b2 = this.finally) === null || _b2 === void 0 ? void 0 : _b2.optimizeNodes();
        return this;
      }
      optimizeNames(names3, constants2) {
        var _a4, _b2;
        super.optimizeNames(names3, constants2);
        (_a4 = this.catch) === null || _a4 === void 0 ? void 0 : _a4.optimizeNames(names3, constants2);
        (_b2 = this.finally) === null || _b2 === void 0 ? void 0 : _b2.optimizeNames(names3, constants2);
        return this;
      }
      get names() {
        const names3 = super.names;
        if (this.catch)
          addNames(names3, this.catch.names);
        if (this.finally)
          addNames(names3, this.finally.names);
        return names3;
      }
    };
    var Catch = class extends BlockNode {
      constructor(error2) {
        super();
        this.error = error2;
      }
      render(opts) {
        return "catch(".concat(this.error, ")") + super.render(opts);
      }
    };
    Catch.kind = "catch";
    var Finally = class extends BlockNode {
      render(opts) {
        return "finally" + super.render(opts);
      }
    };
    Finally.kind = "finally";
    var _a3, _b, _c;
    var CodeGen = class {
      constructor(extScope, opts = {}) {
        this._values = {};
        this._blockStarts = [];
        this._constants = {};
        this.opts = { ...opts, _n: opts.lines ? "\n" : "" };
        this._extScope = extScope;
        this._scope = new scope_1.Scope({ parent: extScope });
        this._nodes = [new Root()];
      }
      toString() {
        return this._root.render(this.opts);
      }
      // returns unique name in the internal scope
      name(prefix4) {
        return this._scope.name(prefix4);
      }
      // reserves unique name in the external scope
      scopeName(prefix4) {
        return this._extScope.name(prefix4);
      }
      // reserves unique name in the external scope and assigns value to it
      scopeValue(prefixOrName, value) {
        const name = this._extScope.value(prefixOrName, value);
        const vs = this._values[name.prefix] || (this._values[name.prefix] = /* @__PURE__ */ new Set());
        vs.add(name);
        return name;
      }
      getScopeValue(prefix4, keyOrRef) {
        return this._extScope.getValue(prefix4, keyOrRef);
      }
      // return code that assigns values in the external scope to the names that are used internally
      // (same names that were returned by gen.scopeName or gen.scopeValue)
      scopeRefs(scopeName) {
        return this._extScope.scopeRefs(scopeName, this._values);
      }
      scopeCode() {
        return this._extScope.scopeCode(this._values);
      }
      _def(varKind, nameOrPrefix, rhs, constant) {
        const name = this._scope.toName(nameOrPrefix);
        if (rhs !== void 0 && constant)
          this._constants[name.str] = rhs;
        this._leafNode(new Def(varKind, name, rhs));
        return name;
      }
      // `const` declaration (`var` in es5 mode)
      const(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.const, nameOrPrefix, rhs, _constant);
      }
      // `let` declaration with optional assignment (`var` in es5 mode)
      let(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.let, nameOrPrefix, rhs, _constant);
      }
      // `var` declaration with optional assignment
      var(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.var, nameOrPrefix, rhs, _constant);
      }
      // assignment code
      assign(lhs, rhs, sideEffects) {
        return this._leafNode(new Assign(lhs, rhs, sideEffects));
      }
      // `+=` code
      add(lhs, rhs) {
        return this._leafNode(new AssignOp(lhs, exports.operators.ADD, rhs));
      }
      // appends passed SafeExpr to code or executes Block
      code(c) {
        if (typeof c == "function")
          c();
        else if (c !== code_1.nil)
          this._leafNode(new AnyCode(c));
        return this;
      }
      // returns code for object literal for the passed argument list of key-value pairs
      object(...keyValues) {
        const code = ["{"];
        for (const [key2, value] of keyValues) {
          if (code.length > 1)
            code.push(",");
          code.push(key2);
          if (key2 !== value || this.opts.es5) {
            code.push(":");
            (0, code_1.addCodeArg)(code, value);
          }
        }
        code.push("}");
        return new code_1._Code(code);
      }
      // `if` clause (or statement if `thenBody` and, optionally, `elseBody` are passed)
      if(condition, thenBody, elseBody) {
        this._blockNode(new If(condition));
        if (thenBody && elseBody) {
          this.code(thenBody).else().code(elseBody).endIf();
        } else if (thenBody) {
          this.code(thenBody).endIf();
        } else if (elseBody) {
          throw new Error('CodeGen: "else" body without "then" body');
        }
        return this;
      }
      // `else if` clause - invalid without `if` or after `else` clauses
      elseIf(condition) {
        return this._elseNode(new If(condition));
      }
      // `else` clause - only valid after `if` or `else if` clauses
      else() {
        return this._elseNode(new Else());
      }
      // end `if` statement (needed if gen.if was used only with condition)
      endIf() {
        return this._endBlockNode(If, Else);
      }
      _for(node2, forBody) {
        this._blockNode(node2);
        if (forBody)
          this.code(forBody).endFor();
        return this;
      }
      // a generic `for` clause (or statement if `forBody` is passed)
      for(iteration, forBody) {
        return this._for(new ForLoop(iteration), forBody);
      }
      // `for` statement for a range of values
      forRange(nameOrPrefix, from, to, forBody, varKind = this.opts.es5 ? scope_1.varKinds.var : scope_1.varKinds.let) {
        const name = this._scope.toName(nameOrPrefix);
        return this._for(new ForRange(varKind, name, from, to), () => forBody(name));
      }
      // `for-of` statement (in es5 mode replace with a normal for loop)
      forOf(nameOrPrefix, iterable, forBody, varKind = scope_1.varKinds.const) {
        const name = this._scope.toName(nameOrPrefix);
        if (this.opts.es5) {
          const arr = iterable instanceof code_1.Name ? iterable : this.var("_arr", iterable);
          return this.forRange("_i", 0, (0, code_1._)(_a3 || (_a3 = __template(["", ".length"])), arr), (i) => {
            this.var(name, (0, code_1._)(_b || (_b = __template(["", "[", "]"])), arr, i));
            forBody(name);
          });
        }
        return this._for(new ForIter("of", varKind, name, iterable), () => forBody(name));
      }
      // `for-in` statement.
      // With option `ownProperties` replaced with a `for-of` loop for object keys
      forIn(nameOrPrefix, obj5, forBody, varKind = this.opts.es5 ? scope_1.varKinds.var : scope_1.varKinds.const) {
        if (this.opts.ownProperties) {
          return this.forOf(nameOrPrefix, (0, code_1._)(_c || (_c = __template(["Object.keys(", ")"])), obj5), forBody);
        }
        const name = this._scope.toName(nameOrPrefix);
        return this._for(new ForIter("in", varKind, name, obj5), () => forBody(name));
      }
      // end `for` loop
      endFor() {
        return this._endBlockNode(For);
      }
      // `label` statement
      label(label) {
        return this._leafNode(new Label(label));
      }
      // `break` statement
      break(label) {
        return this._leafNode(new Break(label));
      }
      // `return` statement
      return(value) {
        const node2 = new Return();
        this._blockNode(node2);
        this.code(value);
        if (node2.nodes.length !== 1)
          throw new Error('CodeGen: "return" should have one node');
        return this._endBlockNode(Return);
      }
      // `try` statement
      try(tryBody, catchCode, finallyCode) {
        if (!catchCode && !finallyCode)
          throw new Error('CodeGen: "try" without "catch" and "finally"');
        const node2 = new Try();
        this._blockNode(node2);
        this.code(tryBody);
        if (catchCode) {
          const error2 = this.name("e");
          this._currNode = node2.catch = new Catch(error2);
          catchCode(error2);
        }
        if (finallyCode) {
          this._currNode = node2.finally = new Finally();
          this.code(finallyCode);
        }
        return this._endBlockNode(Catch, Finally);
      }
      // `throw` statement
      throw(error2) {
        return this._leafNode(new Throw(error2));
      }
      // start self-balancing block
      block(body, nodeCount) {
        this._blockStarts.push(this._nodes.length);
        if (body)
          this.code(body).endBlock(nodeCount);
        return this;
      }
      // end the current self-balancing block
      endBlock(nodeCount) {
        const len = this._blockStarts.pop();
        if (len === void 0)
          throw new Error("CodeGen: not in self-balancing block");
        const toClose = this._nodes.length - len;
        if (toClose < 0 || nodeCount !== void 0 && toClose !== nodeCount) {
          throw new Error("CodeGen: wrong number of nodes: ".concat(toClose, " vs ").concat(nodeCount, " expected"));
        }
        this._nodes.length = len;
        return this;
      }
      // `function` heading (or definition if funcBody is passed)
      func(name, args = code_1.nil, async, funcBody) {
        this._blockNode(new Func(name, args, async));
        if (funcBody)
          this.code(funcBody).endFunc();
        return this;
      }
      // end function definition
      endFunc() {
        return this._endBlockNode(Func);
      }
      optimize(n = 1) {
        while (n-- > 0) {
          this._root.optimizeNodes();
          this._root.optimizeNames(this._root.names, this._constants);
        }
      }
      _leafNode(node2) {
        this._currNode.nodes.push(node2);
        return this;
      }
      _blockNode(node2) {
        this._currNode.nodes.push(node2);
        this._nodes.push(node2);
      }
      _endBlockNode(N1, N2) {
        const n = this._currNode;
        if (n instanceof N1 || N2 && n instanceof N2) {
          this._nodes.pop();
          return this;
        }
        throw new Error('CodeGen: not in block "'.concat(N2 ? "".concat(N1.kind, "/").concat(N2.kind) : N1.kind, '"'));
      }
      _elseNode(node2) {
        const n = this._currNode;
        if (!(n instanceof If)) {
          throw new Error('CodeGen: "else" without "if"');
        }
        this._currNode = n.else = node2;
        return this;
      }
      get _root() {
        return this._nodes[0];
      }
      get _currNode() {
        const ns9 = this._nodes;
        return ns9[ns9.length - 1];
      }
      set _currNode(node2) {
        const ns9 = this._nodes;
        ns9[ns9.length - 1] = node2;
      }
    };
    exports.CodeGen = CodeGen;
    function addNames(names3, from) {
      for (const n in from)
        names3[n] = (names3[n] || 0) + (from[n] || 0);
      return names3;
    }
    function addExprNames(names3, from) {
      return from instanceof code_1._CodeOrName ? addNames(names3, from.names) : names3;
    }
    function optimizeExpr(expr, names3, constants2) {
      if (expr instanceof code_1.Name)
        return replaceName(expr);
      if (!canOptimize(expr))
        return expr;
      return new code_1._Code(expr._items.reduce((items, c) => {
        if (c instanceof code_1.Name)
          c = replaceName(c);
        if (c instanceof code_1._Code)
          items.push(...c._items);
        else
          items.push(c);
        return items;
      }, []));
      function replaceName(n) {
        const c = constants2[n.str];
        if (c === void 0 || names3[n.str] !== 1)
          return n;
        delete names3[n.str];
        return c;
      }
      function canOptimize(e) {
        return e instanceof code_1._Code && e._items.some((c) => c instanceof code_1.Name && names3[c.str] === 1 && constants2[c.str] !== void 0);
      }
    }
    function subtractNames(names3, from) {
      for (const n in from)
        names3[n] = (names3[n] || 0) - (from[n] || 0);
    }
    var _d;
    function not(x) {
      return typeof x == "boolean" || typeof x == "number" || x === null ? !x : (0, code_1._)(_d || (_d = __template(["!", ""])), par(x));
    }
    exports.not = not;
    var andCode = mappend(exports.operators.AND);
    function and(...args) {
      return args.reduce(andCode);
    }
    exports.and = and;
    var orCode = mappend(exports.operators.OR);
    function or(...args) {
      return args.reduce(orCode);
    }
    exports.or = or;
    var _e;
    function mappend(op) {
      return (x, y) => x === code_1.nil ? y : y === code_1.nil ? x : (0, code_1._)(_e || (_e = __template(["", " ", " ", ""])), par(x), op, par(y));
    }
    var _f;
    function par(x) {
      return x instanceof code_1.Name ? x : (0, code_1._)(_f || (_f = __template(["(", ")"])), x);
    }
  }
});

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
      return (gen, from, to, toName) => {
        const res = to === void 0 ? from : to instanceof codegen_1.Name ? (from instanceof codegen_1.Name ? mergeNames(gen, from, to) : mergeToName(gen, from, to), to) : from instanceof codegen_1.Name ? (mergeToName(gen, to, from), from) : mergeValues(from, to);
        return toName === codegen_1.Name && !(res instanceof codegen_1.Name) ? resultToName(gen, res) : res;
      };
    }
    var _c, _d, _e, _f, _g, _h, _i, _j, _k, _l;
    exports.mergeEvaluated = {
      props: makeMergeEvaluated({
        mergeNames: (gen, from, to) => gen.if((0, codegen_1._)(_c || (_c = __template(["", " !== true && ", " !== undefined"])), to, from), () => {
          gen.if((0, codegen_1._)(_d || (_d = __template(["", " === true"])), from), () => gen.assign(to, true), () => gen.assign(to, (0, codegen_1._)(_e || (_e = __template(["", " || {}"])), to)).code((0, codegen_1._)(_f || (_f = __template(["Object.assign(", ", ", ")"])), to, from)));
        }),
        mergeToName: (gen, from, to) => gen.if((0, codegen_1._)(_g || (_g = __template(["", " !== true"])), to), () => {
          if (from === true) {
            gen.assign(to, true);
          } else {
            gen.assign(to, (0, codegen_1._)(_h || (_h = __template(["", " || {}"])), to));
            setEvaluated(gen, to, from);
          }
        }),
        mergeValues: (from, to) => from === true ? true : { ...from, ...to },
        resultToName: evaluatedPropsToName
      }),
      items: makeMergeEvaluated({
        mergeNames: (gen, from, to) => gen.if((0, codegen_1._)(_i || (_i = __template(["", " !== true && ", " !== undefined"])), to, from), () => gen.assign(to, (0, codegen_1._)(_j || (_j = __template(["", " === true ? true : ", " > ", " ? ", " : ", ""])), from, to, from, to, from))),
        mergeToName: (gen, from, to) => gen.if((0, codegen_1._)(_k || (_k = __template(["", " !== true"])), to), () => gen.assign(to, from === true ? true : (0, codegen_1._)(_l || (_l = __template(["", " > ", " ? ", " : ", ""])), to, from, to, from))),
        mergeValues: (from, to) => from === true ? true : Math.max(from, to),
        resultToName: (gen, items) => gen.var("items", items)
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
      Object.keys(ps).forEach((p) => gen.assign((0, codegen_1._)(_n || (_n = __template(["", "", ""])), props, (0, codegen_1.getProperty)(p)), true));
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

// node_modules/ajv/dist/compile/names.js
var require_names = __commonJS({
  "node_modules/ajv/dist/compile/names.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var names3 = {
      // validation function arguments
      data: new codegen_1.Name("data"),
      // data passed to validation function
      // args passed from referencing schema
      valCxt: new codegen_1.Name("valCxt"),
      // validation/data context - should not be used directly, it is destructured to the names below
      instancePath: new codegen_1.Name("instancePath"),
      parentData: new codegen_1.Name("parentData"),
      parentDataProperty: new codegen_1.Name("parentDataProperty"),
      rootData: new codegen_1.Name("rootData"),
      // root data - same as the data passed to the first/top validation function
      dynamicAnchors: new codegen_1.Name("dynamicAnchors"),
      // used to support recursiveRef and dynamicRef
      // function scoped variables
      vErrors: new codegen_1.Name("vErrors"),
      // null or array of validation errors
      errors: new codegen_1.Name("errors"),
      // counter of validation errors
      this: new codegen_1.Name("this"),
      // "globals"
      self: new codegen_1.Name("self"),
      scope: new codegen_1.Name("scope"),
      // JTD serialize/parse name for JSON string and position
      json: new codegen_1.Name("json"),
      jsonPos: new codegen_1.Name("jsonPos"),
      jsonLen: new codegen_1.Name("jsonLen"),
      jsonPart: new codegen_1.Name("jsonPart")
    };
    exports.default = names3;
  }
});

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
      message: ({ keyword }) => (0, codegen_1.str)(_a3 || (_a3 = __template(['must pass "', '" keyword validation'])), keyword)
    };
    var _b, _c;
    exports.keyword$DataError = {
      message: ({ keyword, schemaType }) => schemaType ? (0, codegen_1.str)(_b || (_b = __template(['"', '" keyword must be ', " ($data)"])), keyword, schemaType) : (0, codegen_1.str)(_c || (_c = __template(['"', '" keyword is invalid ($data)'])), keyword)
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
      gen.if((0, codegen_1._)(_e || (_e = __template(["", " !== null"])), names_1.default.vErrors), () => gen.if(errsCount, () => gen.assign((0, codegen_1._)(_f || (_f = __template(["", ".length"])), names_1.default.vErrors), errsCount), () => gen.assign(names_1.default.vErrors, null)));
    }
    exports.resetErrorsCount = resetErrorsCount;
    var _g, _h, _i, _j, _k, _l, _m;
    function extendErrors({ gen, keyword, schemaValue: schemaValue2, data: data2, errsCount, it }) {
      if (errsCount === void 0)
        throw new Error("ajv implementation error");
      const err = gen.name("err");
      gen.forRange("i", errsCount, names_1.default.errors, (i) => {
        gen.const(err, (0, codegen_1._)(_g || (_g = __template(["", "[", "]"])), names_1.default.vErrors, i));
        gen.if((0, codegen_1._)(_h || (_h = __template(["", ".instancePath === undefined"])), err), () => gen.assign((0, codegen_1._)(_i || (_i = __template(["", ".instancePath"])), err), (0, codegen_1.strConcat)(names_1.default.instancePath, it.errorPath)));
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
      gen.if((0, codegen_1._)(_n || (_n = __template(["", " === null"])), names_1.default.vErrors), () => gen.assign(names_1.default.vErrors, (0, codegen_1._)(_o || (_o = __template(["[", "]"])), err)), (0, codegen_1._)(_p || (_p = __template(["", ".push(", ")"])), names_1.default.vErrors, err));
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

// node_modules/ajv/dist/compile/validate/boolSchema.js
var require_boolSchema = __commonJS({
  "node_modules/ajv/dist/compile/validate/boolSchema.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.boolOrEmptySchema = exports.topBoolOrEmptySchema = void 0;
    var errors_1 = require_errors();
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var boolError = {
      message: "boolean schema is false"
    };
    var _a3;
    function topBoolOrEmptySchema(it) {
      const { gen, schema: schema3, validateName } = it;
      if (schema3 === false) {
        falseSchemaError(it, false);
      } else if (typeof schema3 == "object" && schema3.$async === true) {
        gen.return(names_1.default.data);
      } else {
        gen.assign((0, codegen_1._)(_a3 || (_a3 = __template(["", ".errors"])), validateName), null);
        gen.return(true);
      }
    }
    exports.topBoolOrEmptySchema = topBoolOrEmptySchema;
    function boolOrEmptySchema(it, valid) {
      const { gen, schema: schema3 } = it;
      if (schema3 === false) {
        gen.var(valid, false);
        falseSchemaError(it);
      } else {
        gen.var(valid, true);
      }
    }
    exports.boolOrEmptySchema = boolOrEmptySchema;
    function falseSchemaError(it, overrideAllErrors) {
      const { gen, data: data2 } = it;
      const cxt = {
        gen,
        keyword: "false schema",
        data: data2,
        schema: false,
        schemaCode: false,
        schemaValue: false,
        params: {},
        it
      };
      (0, errors_1.reportError)(cxt, boolError, void 0, overrideAllErrors);
    }
  }
});

// node_modules/ajv/dist/compile/rules.js
var require_rules = __commonJS({
  "node_modules/ajv/dist/compile/rules.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.getRules = exports.isJSONType = void 0;
    var _jsonTypes = ["string", "number", "integer", "boolean", "null", "object", "array"];
    var jsonTypes = new Set(_jsonTypes);
    function isJSONType(x) {
      return typeof x == "string" && jsonTypes.has(x);
    }
    exports.isJSONType = isJSONType;
    function getRules() {
      const groups = {
        number: { type: "number", rules: [] },
        string: { type: "string", rules: [] },
        array: { type: "array", rules: [] },
        object: { type: "object", rules: [] }
      };
      return {
        types: { ...groups, integer: true, boolean: true, null: true },
        rules: [{ rules: [] }, groups.number, groups.string, groups.array, groups.object],
        post: { rules: [] },
        all: {},
        keywords: {}
      };
    }
    exports.getRules = getRules;
  }
});

// node_modules/ajv/dist/compile/validate/applicability.js
var require_applicability = __commonJS({
  "node_modules/ajv/dist/compile/validate/applicability.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.shouldUseRule = exports.shouldUseGroup = exports.schemaHasRulesForType = void 0;
    function schemaHasRulesForType({ schema: schema3, self }, type2) {
      const group2 = self.RULES.types[type2];
      return group2 && group2 !== true && shouldUseGroup(schema3, group2);
    }
    exports.schemaHasRulesForType = schemaHasRulesForType;
    function shouldUseGroup(schema3, group2) {
      return group2.rules.some((rule) => shouldUseRule(schema3, rule));
    }
    exports.shouldUseGroup = shouldUseGroup;
    function shouldUseRule(schema3, rule) {
      var _a3;
      return schema3[rule.keyword] !== void 0 || ((_a3 = rule.definition.implements) === null || _a3 === void 0 ? void 0 : _a3.some((kwd) => schema3[kwd] !== void 0));
    }
    exports.shouldUseRule = shouldUseRule;
  }
});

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
        gen.if(wrongType, () => {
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
      return coerceTypes ? types2.filter((t) => COERCIBLE.has(t) || coerceTypes === "array" && t === "array") : [];
    }
    var _a3, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t;
    function coerceData(it, types2, coerceTo) {
      const { gen, data: data2, opts } = it;
      const dataType = gen.let("dataType", (0, codegen_1._)(_a3 || (_a3 = __template(["typeof ", ""])), data2));
      const coerced = gen.let("coerced", (0, codegen_1._)(_b || (_b = __template(["undefined"]))));
      if (opts.coerceTypes === "array") {
        gen.if((0, codegen_1._)(_c || (_c = __template(["", " == 'object' && Array.isArray(", ") && ", ".length == 1"])), dataType, data2, data2), () => gen.assign(data2, (0, codegen_1._)(_d || (_d = __template(["", "[0]"])), data2)).assign(dataType, (0, codegen_1._)(_e || (_e = __template(["typeof ", ""])), data2)).if(checkDataTypes(types2, data2, opts.strictNumbers), () => gen.assign(coerced, data2)));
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
      gen.if((0, codegen_1._)(_g || (_g = __template(["", " !== undefined"])), coerced), () => {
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
      gen.if((0, codegen_1._)(_u || (_u = __template(["", " !== undefined"])), parentData), () => gen.assign((0, codegen_1._)(_v || (_v = __template(["", "[", "]"])), parentData, parentDataProperty), expr));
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
      message: ({ schema: schema3 }) => "must be ".concat(schema3),
      params: ({ schema: schema3, schemaValue: schemaValue2 }) => typeof schema3 == "string" ? (0, codegen_1._)(_F || (_F = __template(["{type: ", "}"])), schema3) : (0, codegen_1._)(_G || (_G = __template(["{type: ", "}"])), schemaValue2)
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
        items.forEach((sch, i) => assignDefault(it, i, sch.default));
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
      gen.if(noPropertyInData(gen, data2, prop, it.opts.ownProperties), () => {
        cxt.setParams({ missingProperty: (0, codegen_1._)(_a3 || (_a3 = __template(["", ""])), prop) }, true);
        cxt.error();
      });
    }
    exports.checkReportMissingProp = checkReportMissingProp;
    var _b;
    function checkMissingProp({ gen, data: data2, it: { opts } }, properties2, missing2) {
      return (0, codegen_1.or)(...properties2.map((prop) => (0, codegen_1.and)(noPropertyInData(gen, data2, prop, opts.ownProperties), (0, codegen_1._)(_b || (_b = __template(["", " = ", ""])), missing2, prop))));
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
      return schemaMap ? Object.keys(schemaMap).filter((p) => p !== "__proto__") : [];
    }
    exports.allSchemaProperties = allSchemaProperties;
    function schemaProperties(it, schemaMap) {
      return allSchemaProperties(schemaMap).filter((p) => !(0, util_1.alwaysValidSchema)(it, schemaMap[p]));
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
        validateItems(() => gen.assign(validArr, false));
        return validArr;
      }
      gen.var(valid, true);
      validateItems(() => gen.break());
      return valid;
      function validateItems(notValid) {
        const len = gen.const("len", (0, codegen_1._)(_n || (_n = __template(["", ".length"])), data2));
        gen.forRange("i", 0, len, (i) => {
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
      const alwaysValid = schema3.some((sch) => (0, util_1.alwaysValidSchema)(it, sch));
      if (alwaysValid && !it.opts.unevaluated)
        return;
      const valid = gen.let("valid", false);
      const schValid = gen.name("_valid");
      gen.block(() => schema3.forEach((_sch, i) => {
        const schCxt = cxt.subschema({
          keyword,
          schemaProp: i,
          compositeRule: true
        }, schValid);
        gen.assign(valid, (0, codegen_1._)(_o || (_o = __template(["", " || ", ""])), valid, schValid));
        const merged = cxt.mergeValidEvaluated(schCxt, schValid);
        if (!merged)
          gen.if((0, codegen_1.not)(valid));
      }));
      cxt.result(valid, () => cxt.reset(), () => cxt.error(true));
    }
    exports.validateUnion = validateUnion;
  }
});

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
      cxt.pass(valid, () => cxt.error(true));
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
          reportErrs(() => cxt.error());
        } else {
          const ruleErrs = def.async ? validateAsync() : validateSync();
          if (def.modifying)
            modifyData(cxt);
          reportErrs(() => addErrs(cxt, ruleErrs));
        }
      }
      function validateAsync() {
        const ruleErrs = gen.let("ruleErrs", null);
        gen.try(() => assignValid((0, codegen_1._)(_a3 || (_a3 = __template(["await "])))), (e) => gen.assign(valid, false).if((0, codegen_1._)(_b || (_b = __template(["", " instanceof ", ""])), e, it.ValidationError), () => gen.assign(ruleErrs, (0, codegen_1._)(_c || (_c = __template(["", ".errors"])), e)), () => gen.throw(e)));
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
      gen.if(it.parentData, () => gen.assign(data2, (0, codegen_1._)(_g || (_g = __template(["", "[", "]"])), it.parentData, it.parentDataProperty)));
    }
    var _h, _i, _j;
    function addErrs(cxt, errs) {
      const { gen } = cxt;
      gen.if((0, codegen_1._)(_h || (_h = __template(["Array.isArray(", ")"])), errs), () => {
        gen.assign(names_1.default.vErrors, (0, codegen_1._)(_i || (_i = __template(["", " === null ? ", " : ", ".concat(", ")"])), names_1.default.vErrors, errs, names_1.default.vErrors, errs)).assign(names_1.default.errors, (0, codegen_1._)(_j || (_j = __template(["", ".length"])), names_1.default.vErrors));
        (0, errors_1.extendErrors)(cxt);
      }, () => cxt.error());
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
      return !schemaType.length || schemaType.some((st) => st === "array" ? Array.isArray(schema3) : st === "object" ? schema3 && typeof schema3 == "object" && !Array.isArray(schema3) : typeof schema3 == st || allowUndefined && typeof schema3 == "undefined");
    }
    exports.validSchemaType = validSchemaType;
    function validateKeywordUsage({ schema: schema3, opts, self, errSchemaPath }, def, keyword) {
      if (Array.isArray(def.keyword) ? !def.keyword.includes(keyword) : def.keyword !== keyword) {
        throw new Error("ajv implementation error");
      }
      const deps = def.dependencies;
      if (deps === null || deps === void 0 ? void 0 : deps.some((kwd) => !Object.prototype.hasOwnProperty.call(schema3, kwd))) {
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
export { __commonJS, require_codegen, require_util, __template, require_boolSchema, require_dataType, require_applicability, require_defaults, require_keyword, require_names, require_errors, require_rules, require_code2, __toESM };
