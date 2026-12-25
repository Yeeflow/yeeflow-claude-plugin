import "./chunk-2EXJRL3T-part17-ajv-dist-compile-validate-index.js";
import { __commonJS } from "./chunk-2EXJRL3T-part0.js";


// node_modules/ajv/dist/runtime/validation_error.js
var require_validation_error = __commonJS({
  "node_modules/ajv/dist/runtime/validation_error.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var ValidationError = class extends Error {
      constructor(errors) {
        super("validation failed");
        this.errors = errors;
        this.ajv = this.validation = true;
      }
    };
    exports.default = ValidationError;
  }
});
export { require_validation_error };
