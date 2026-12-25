import "./chunk-2Y3KNSK5-part8-ajv-dist-compile-rules.js";
import { __commonJS } from "./chunk-2Y3KNSK5-part0.js";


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
      return group2.rules.some(function(rule) {
        return shouldUseRule(schema3, rule);
      });
    }
    exports.shouldUseGroup = shouldUseGroup;
    function shouldUseRule(schema3, rule) {
      var _a3;
      return schema3[rule.keyword] !== void 0 || ((_a3 = rule.definition.implements) === null || _a3 === void 0 ? void 0 : _a3.some(function(kwd) {
        return schema3[kwd] !== void 0;
      }));
    }
    exports.shouldUseRule = shouldUseRule;
  }
});
export { require_applicability };
