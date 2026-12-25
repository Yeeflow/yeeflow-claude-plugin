import "./chunk-O6GIJIIM-part18.js";
import { __commonJS } from "./chunk-O6GIJIIM-part0.js";
import { require_resolve } from "./chunk-O6GIJIIM-part16-ajv-dist-compile-resolve.js";


// node_modules/ajv/dist/compile/ref_error.js
var require_ref_error = __commonJS({
  "node_modules/ajv/dist/compile/ref_error.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var resolve_1 = require_resolve();
    var MissingRefError = class extends Error {
      constructor(resolver, baseId, ref, msg) {
        super(msg || "can't resolve reference ".concat(ref, " from id ").concat(baseId));
        this.missingRef = (0, resolve_1.resolveUrl)(resolver, baseId, ref);
        this.missingSchema = (0, resolve_1.normalizeId)((0, resolve_1.getFullPath)(resolver, this.missingRef));
      }
    };
    exports.default = MissingRefError;
  }
});
export { require_ref_error };
