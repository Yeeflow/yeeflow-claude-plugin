import "./chunk-HJVRP5CM-part15.js";
import { __commonJS } from "./chunk-HJVRP5CM-part0.js";
import { require_util } from "./chunk-HJVRP5CM-part4-ajv-dist-compile-util.js";
import { require_fast_deep_equal, require_json_schema_traverse } from "./chunk-HJVRP5CM-part15.js";


// node_modules/ajv/dist/compile/resolve.js
var require_resolve = __commonJS({
  "node_modules/ajv/dist/compile/resolve.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.getSchemaRefs = exports.resolveUrl = exports.normalizeId = exports._getFullPath = exports.getFullPath = exports.inlineRef = void 0;
    var util_1 = require_util();
    var equal8 = require_fast_deep_equal();
    var traverse = require_json_schema_traverse();
    var SIMPLE_INLINED = /* @__PURE__ */ new Set([
      "type",
      "format",
      "pattern",
      "maxLength",
      "minLength",
      "maxProperties",
      "minProperties",
      "maxItems",
      "minItems",
      "maximum",
      "minimum",
      "uniqueItems",
      "multipleOf",
      "required",
      "enum",
      "const"
    ]);
    function inlineRef(schema3, limit = true) {
      if (typeof schema3 == "boolean")
        return true;
      if (limit === true)
        return !hasRef(schema3);
      if (!limit)
        return false;
      return countKeys(schema3) <= limit;
    }
    exports.inlineRef = inlineRef;
    var REF_KEYWORDS = /* @__PURE__ */ new Set([
      "$ref",
      "$recursiveRef",
      "$recursiveAnchor",
      "$dynamicRef",
      "$dynamicAnchor"
    ]);
    function hasRef(schema3) {
      for (const key2 in schema3) {
        if (REF_KEYWORDS.has(key2))
          return true;
        const sch = schema3[key2];
        if (Array.isArray(sch) && sch.some(hasRef))
          return true;
        if (typeof sch == "object" && hasRef(sch))
          return true;
      }
      return false;
    }
    function countKeys(schema3) {
      let count2 = 0;
      for (const key2 in schema3) {
        if (key2 === "$ref")
          return Infinity;
        count2++;
        if (SIMPLE_INLINED.has(key2))
          continue;
        if (typeof schema3[key2] == "object") {
          (0, util_1.eachItem)(schema3[key2], function(sch) {
            return count2 += countKeys(sch);
          });
        }
        if (count2 === Infinity)
          return Infinity;
      }
      return count2;
    }
    function getFullPath(resolver, id10 = "", normalize4) {
      if (normalize4 !== false)
        id10 = normalizeId(id10);
      const p = resolver.parse(id10);
      return _getFullPath(resolver, p);
    }
    exports.getFullPath = getFullPath;
    function _getFullPath(resolver, p) {
      const serialized = resolver.serialize(p);
      return serialized.split("#")[0] + "#";
    }
    exports._getFullPath = _getFullPath;
    var TRAILING_SLASH_HASH = /#\/?$/;
    function normalizeId(id10) {
      return id10 ? id10.replace(TRAILING_SLASH_HASH, "") : "";
    }
    exports.normalizeId = normalizeId;
    function resolveUrl(resolver, baseId, id10) {
      id10 = normalizeId(id10);
      return resolver.resolve(baseId, id10);
    }
    exports.resolveUrl = resolveUrl;
    var ANCHOR = /^[a-z_][-a-z0-9._]*$/i;
    function getSchemaRefs(schema3, baseId) {
      var _this = this;
      if (typeof schema3 == "boolean")
        return {};
      const { schemaId, uriResolver } = this.opts;
      const schId = normalizeId(schema3[schemaId] || baseId);
      const baseIds = { "": schId };
      const pathPrefix = getFullPath(uriResolver, schId, false);
      const localRefs = {};
      const schemaRefs = /* @__PURE__ */ new Set();
      traverse(schema3, { allKeys: true }, function(sch, jsonPtr, _, parentJsonPtr) {
        if (parentJsonPtr === void 0)
          return;
        const fullPath = pathPrefix + jsonPtr;
        let innerBaseId = baseIds[parentJsonPtr];
        if (typeof sch[schemaId] == "string")
          innerBaseId = addRef.call(_this, sch[schemaId]);
        addAnchor.call(_this, sch.$anchor);
        addAnchor.call(_this, sch.$dynamicAnchor);
        baseIds[jsonPtr] = innerBaseId;
        function addRef(ref) {
          const _resolve = this.opts.uriResolver.resolve;
          ref = normalizeId(innerBaseId ? _resolve(innerBaseId, ref) : ref);
          if (schemaRefs.has(ref))
            throw ambiguos(ref);
          schemaRefs.add(ref);
          let schOrRef = this.refs[ref];
          if (typeof schOrRef == "string")
            schOrRef = this.refs[schOrRef];
          if (typeof schOrRef == "object") {
            checkAmbiguosRef(sch, schOrRef.schema, ref);
          } else if (ref !== normalizeId(fullPath)) {
            if (ref[0] === "#") {
              checkAmbiguosRef(sch, localRefs[ref], ref);
              localRefs[ref] = sch;
            } else {
              this.refs[ref] = fullPath;
            }
          }
          return ref;
        }
        function addAnchor(anchor2) {
          if (typeof anchor2 == "string") {
            if (!ANCHOR.test(anchor2))
              throw new Error('invalid anchor "'.concat(anchor2, '"'));
            addRef.call(this, "#".concat(anchor2));
          }
        }
      });
      return localRefs;
      function checkAmbiguosRef(sch1, sch2, ref) {
        if (sch2 !== void 0 && !equal8(sch1, sch2))
          throw ambiguos(ref);
      }
      function ambiguos(ref) {
        return new Error('reference "'.concat(ref, '" resolves to more than one schema'));
      }
    }
    exports.getSchemaRefs = getSchemaRefs;
  }
});
export { require_resolve };
