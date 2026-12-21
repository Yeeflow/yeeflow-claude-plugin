import "./chunk-5P5TM7TU-part1.js";
import { __commonJS, require_util, require_codegen, require_names, __toESM } from "./chunk-5P5TM7TU-part0.js";
import { require_dependentRequired, require_dependentSchemas, require_core, require_draft7, require_dynamic, require_discriminator, require_validate, require_validation_error, require_ref_error, require_core2, require_validation, require_applicator, require_format2, require_metadata, require_ajv, require_fast_uri } from "./chunk-5P5TM7TU-part1.js";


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
          (0, util_1.checkStrictMode)(it, `"${keyword}" without "contains" is ignored`);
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
    var error2 = {
      message: "must NOT have unevaluated properties",
      params: ({ params }) => (0, codegen_1._)`{unevaluatedProperty: ${params.unevaluatedProperty}}`
    };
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
          gen.if((0, codegen_1._)`${props} !== true`, () => gen.forIn("key", data2, (key2) => gen.if(unevaluatedDynamic(props, key2), () => unevaluatedPropCode(key2))));
        } else if (props !== true) {
          gen.forIn("key", data2, (key2) => props === void 0 ? unevaluatedPropCode(key2) : gen.if(unevaluatedStatic(props, key2), () => unevaluatedPropCode(key2)));
        }
        it.props = true;
        cxt.ok((0, codegen_1._)`${errsCount} === ${names_1.default.errors}`);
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
              gen.if((0, codegen_1.not)(valid), () => gen.break());
          }
        }
        function unevaluatedDynamic(evaluatedProps, key2) {
          return (0, codegen_1._)`!${evaluatedProps} || !${evaluatedProps}[${key2}]`;
        }
        function unevaluatedStatic(evaluatedProps, key2) {
          const ps = [];
          for (const p in evaluatedProps) {
            if (evaluatedProps[p] === true)
              ps.push((0, codegen_1._)`${key2} !== ${p}`);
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
    var error2 = {
      message: ({ params: { len } }) => (0, codegen_1.str)`must NOT have more than ${len} items`,
      params: ({ params: { len } }) => (0, codegen_1._)`{limit: ${len}}`
    };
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
        const len = gen.const("len", (0, codegen_1._)`${data2}.length`);
        if (schema3 === false) {
          cxt.setParams({ len: items });
          cxt.fail((0, codegen_1._)`${len} > ${items}`);
        } else if (typeof schema3 == "object" && !(0, util_1.alwaysValidSchema)(it, schema3)) {
          const valid = gen.var("valid", (0, codegen_1._)`${len} <= ${items}`);
          gen.if((0, codegen_1.not)(valid), () => validateItems(valid, items));
          cxt.ok(valid);
        }
        it.items = true;
        function validateItems(valid, from) {
          gen.forRange("i", from, len, (i) => {
            cxt.subschema({ keyword: "unevaluatedItems", dataProp: i, dataPropType: util_1.Type.Num }, valid);
            if (!it.allErrors)
              gen.if((0, codegen_1.not)(valid), () => gen.break());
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
      ;
      [
        metaSchema,
        applicator,
        content,
        core,
        with$data(this, format),
        metadata2,
        with$data(this, validation2)
      ].forEach((sch) => this.addMetaSchema(sch, void 0, false));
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
        super._addVocabularies();
        this.addVocabulary(dynamic_1.default);
        draft7_1.default.forEach((v) => this.addVocabulary(v));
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
      ].forEach((sch) => this.addMetaSchema(sch, void 0, false));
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
        super._addVocabularies();
        draft2020_1.default.forEach((v) => this.addVocabulary(v));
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
    var error2 = {
      message: ({ keyword, schemaCode }) => (0, codegen_1.str)`should be ${KWDs[keyword].okStr} ${schemaCode}`,
      params: ({ keyword, schemaCode }) => (0, codegen_1._)`{comparison: ${KWDs[keyword].okStr}, limit: ${schemaCode}}`
    };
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
          const fmt = gen.const("fmt", (0, codegen_1._)`${fmts}[${fCxt.schemaCode}]`);
          cxt.fail$data((0, codegen_1.or)((0, codegen_1._)`typeof ${fmt} != "object"`, (0, codegen_1._)`${fmt} instanceof RegExp`, (0, codegen_1._)`typeof ${fmt}.compare != "function"`, compareCode(fmt)));
        }
        function validateFormat() {
          const format = fCxt.schema;
          const fmtDef = self.formats[format];
          if (!fmtDef || fmtDef === true)
            return;
          if (typeof fmtDef != "object" || fmtDef instanceof RegExp || typeof fmtDef.compare != "function") {
            throw new Error(`"${keyword}": format "${format}" does not define "compare" function`);
          }
          const fmt = gen.scopeValue("formats", {
            key: format,
            ref: fmtDef,
            code: opts.code.formats ? (0, codegen_1._)`${opts.code.formats}${(0, codegen_1.getProperty)(format)}` : void 0
          });
          cxt.fail$data(compareCode(fmt));
        }
        function compareCode(fmt) {
          return (0, codegen_1._)`${fmt}.compare(${data2}, ${schemaCode}) ${KWDs[keyword].fail} 0`;
        }
      },
      dependencies: ["format"]
    };
    var formatLimitPlugin = (ajv) => {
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
    var formatsPlugin = (ajv, opts = { keywords: true }) => {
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
    formatsPlugin.get = (name, mode = "full") => {
      const formats = mode === "fast" ? formats_1.fastFormats : formats_1.fullFormats;
      const f = formats[name];
      if (!f)
        throw new Error(`Unknown format "${name}"`);
      return f;
    };
    function addFormats(ajv, list5, fs, exportName) {
      var _a;
      var _b;
      (_a = (_b = ajv.opts.code).formats) !== null && _a !== void 0 ? _a : _b.formats = (0, codegen_1._)`require("ajv-formats/dist/formats").${exportName}`;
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
var isNativeHost = (host) => host === "codex" || host === "claude" || host === "workbuddy";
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
    super(`${code}: ${path}`);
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
  const record45 = object(value, path);
  for (const key2 of Object.keys(record45))
    requireValue(required3.includes(key2) || optional4.includes(key2), "UnknownField", `${path}.${key2}`);
  for (const key2 of required3)
    requireValue(Object.hasOwn(record45, key2), "MissingField", `${path}.${key2}`);
  return record45;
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
    value.forEach((item3, index2) => assertJson(item3, `${path}[${index2}]`, active));
  else
    for (const [key2, item3] of Object.entries(object(value, path))) {
      requireValue(!["__proto__", "constructor", "prototype"].includes(key2), "UnsafeKey", path);
      assertJson(item3, `${path}.${key2}`, active);
    }
  active.delete(value);
}
function canonicalJson(value) {
  assertJson(value);
  const encode3 = (v) => Array.isArray(v) ? `[${v.map(encode3).join(",")}]` : v !== null && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${encode3(v[k])}`).join(",")}}` : JSON.stringify(v);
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
    super(code, `${field3}.Rules.calculated ${formulaPath}: ${reason}`);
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

// dist/contracts/tool-names.js
var toolPrefix = `mcp__${product.connector}__`;
function registeredTool(name) {
  return `${toolPrefix}${name}`;
}
function logicalTool(name) {
  const appPrefix = `mcp__codex_apps__${product.connector}_`;
  if (name.startsWith(appPrefix))
    return name.slice(appPrefix.length);
  return name.startsWith(toolPrefix) ? name.slice(toolPrefix.length) : name;
}
function pinnedTool(name) {
  return `mcp__yeeflow_mcp__${name}`;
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
  const indexes = new Set(prepared.changedPaths.map((path) => /^\/(\d+)(?:\/|$)/.exec(path)?.[1]));
  requireValue(!indexes.has(void 0), "InvalidAppResourceChangePath", "changedPaths");
  return prepared.definition.filter((_record, index2) => indexes.has(String(index2)));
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
  appbuilder_list_fields_write: "06cf00fb4e11ceb9139c92e93edd1186acc1bfb94f5ab9f16a7eef3d1c866a3f",
  appbuilder_list_object_write: "575350e0faa88f2d760955008b4591d399371cfa31232421898a3e142b23a058"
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
    value.forEach((v, i) => assertAkAgentSecretFree(v, path + "/" + i));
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
  return { sample: `samples/datalist/layout/${source2.sample}.json`, schema: `schemas/datalist/layout/${source2.schema}/schema.json` };
}

// dist/contracts/ordinal.js
function ordinalIgnoreCaseKey(text35) {
  return [...text35].map((value) => {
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
var nativeJsonStorageLiteralRanges = Object.freeze(ranges.map((range) => Object.freeze(range)));

// dist/contracts/provider-json.js
var NativeJsonParseError = class extends Error {
  lineNumber;
  bytePositionInLine;
  exceptionType = "JsonReaderException";
  path = null;
  nativeMessage;
  constructor(message, lineNumber, bytePositionInLine) {
    super(`${message} LineNumber: ${lineNumber} | BytePositionInLine: ${bytePositionInLine}.`);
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
var digit = (c) => c !== void 0 && c >= "0" && c <= "9";
function normalizeNativeJsonString(text35) {
  return text35.replace(/[\ud800-\udfff]/g, (s, index2, whole) => {
    const n = s.charCodeAt(0);
    return n <= 56319 && whole.charCodeAt(index2 + 1) >= 56320 && whole.charCodeAt(index2 + 1) <= 57343 || n >= 56320 && whole.charCodeAt(index2 - 1) >= 55296 && whole.charCodeAt(index2 - 1) <= 56319 ? s : "�";
  });
}
function validateNativeJsonText(text35) {
  if (text35 == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'json')");
  if (normalizeNativeJsonString(text35) !== text35)
    throw new NativeJsonValueError("ArgumentException", "Cannot transcode invalid UTF-16 string to UTF-8 JSON text.");
}
function firstByte(code) {
  if (code >= 55296 && code <= 57343)
    code = 65533;
  return code < 128 ? code : code < 2048 ? 192 | code >> 6 : code < 65536 ? 224 | code >> 12 : 240 | code >> 18;
}
function nativeJsonPosition(text35, offset) {
  let lineNumber = 0, bytePositionInLine = 0;
  for (let i = 0; i < offset; i++) {
    const c = text35.charCodeAt(i);
    if (c === 10) {
      lineNumber++;
      bytePositionInLine = 0;
    } else if (c < 128)
      bytePositionInLine++;
    else if (c < 2048)
      bytePositionInLine += 2;
    else if (c >= 55296 && c <= 56319 && text35.charCodeAt(i + 1) >= 56320 && text35.charCodeAt(i + 1) <= 57343) {
      bytePositionInLine += 4;
      i++;
    } else
      bytePositionInLine += 3;
  }
  return { lineNumber, bytePositionInLine };
}
function readNativeJson(text35, options, onToken, singleValue = false) {
  const maxDepth = options.maxDepth || 64;
  if (!Number.isInteger(maxDepth) || maxDepth < 1)
    throw new RangeError("Max depth must be positive.");
  let at6 = 0;
  const emit = (type2, start, depth, value2, stringEnd) => {
    onToken?.({ type: type2, start, end: at6, depth, ...value2 === void 0 ? {} : { value: value2 }, ...stringEnd === void 0 ? {} : { stringEnd } });
  };
  function fail7(message) {
    const position = nativeJsonPosition(text35, at6);
    throw new NativeJsonParseError(message, position.lineNumber, position.bytePositionInLine);
  }
  const character = () => {
    const code = text35.codePointAt(at6);
    return code >= 32 && code < 127 ? text35[at6] : "0x" + firstByte(code).toString(16).toUpperCase().padStart(2, "0");
  };
  const space = () => {
    while (at6 < text35.length && " 	\r\n".includes(text35[at6]))
      at6++;
  };
  function string34() {
    const start = at6++;
    while (at6 < text35.length) {
      const c = text35[at6];
      if (c === '"') {
        at6++;
        const literal2 = normalizeNativeJsonString(text35.slice(start, at6));
        return JSON.parse(literal2);
      }
      if (text35.charCodeAt(at6) < 32)
        fail7(`'${character()}' is invalid within a JSON string. The string should be correctly escaped.`);
      if (c === "\\") {
        at6++;
        if (at6 === text35.length)
          fail7(endString);
        if (text35[at6] === "u") {
          at6++;
          for (let i = 0; i < 4; i++, at6++) {
            if (at6 === text35.length)
              fail7(endString);
            if (!/[0-9a-fA-F]/.test(text35[at6]))
              fail7(`'${character()}' is not a hex digit following '\\u' within a JSON string. The string should be correctly escaped.`);
          }
          continue;
        }
        if (!'"\\/bfnrt'.includes(text35[at6]))
          fail7(`'${character()}' is an invalid escapable character within a JSON string. The string should be correctly escaped.`);
      }
      at6++;
    }
    fail7(endString);
  }
  function number(depth) {
    const start = at6;
    function digits2(context3) {
      if (at6 === text35.length)
        fail7(endDigit);
      if (!digit(text35[at6]))
        fail7(`'${character()}' is invalid within a number, ${context3}. Expected a digit ('0'-'9').`);
      while (digit(text35[at6]))
        at6++;
    }
    if (text35[at6] === "-") {
      at6++;
      if (at6 === text35.length)
        fail7(endDigit);
      if (!digit(text35[at6]))
        fail7(`'${character()}' is invalid within a number, immediately after a sign character ('+' or '-'). Expected a digit ('0'-'9').`);
    }
    if (text35[at6] === "0") {
      at6++;
      if (digit(text35[at6]))
        fail7(`Invalid leading zero before '${character()}'.`);
    } else
      digits2("immediately after a sign character ('+' or '-')");
    const delimiter = () => at6 === text35.length || " 	\r\n,]}/".includes(text35[at6]);
    if (text35[at6] === ".") {
      at6++;
      digits2("immediately after a decimal point ('.')");
      if (!delimiter() && text35[at6] !== "e" && text35[at6] !== "E")
        fail7(`'${character()}' is an invalid end of a number. Expected 'E' or 'e'.`);
    }
    if (text35[at6] === "e" || text35[at6] === "E") {
      at6++;
      if (text35[at6] === "+" || text35[at6] === "-")
        at6++;
      digits2("immediately after a sign character ('+' or '-')");
    }
    if (at6 === text35.length && depth > 0)
      fail7(`'${text35[at6 - 1]}' is an invalid end of a number. Expected a delimiter.`);
    if (!delimiter())
      fail7(`'${character()}' is an invalid end of a number. Expected a delimiter.`);
    const result2 = { number: text35.slice(start, at6) };
    emit("Number", start, depth, result2);
    return result2;
  }
  function value(depth, afterToken = false) {
    space();
    if (at6 === text35.length)
      fail7(endDepth);
    const c = text35[at6];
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
        fail7(`The maximum configured depth of ${maxDepth} has been exceeded. Cannot read next JSON ${object24 ? "object" : "array"}.`);
      const start = at6++;
      emit(object24 ? "StartObject" : "StartArray", start, depth);
      space();
      const items = [], properties2 = [];
      if (text35[at6] === end) {
        const start2 = at6++;
        emit(object24 ? "EndObject" : "EndArray", start2, depth);
        return object24 ? { properties: properties2 } : items;
      }
      let firstItem = true;
      for (; ; ) {
        if (at6 === text35.length)
          fail7(endDepth);
        if (object24) {
          if (firstItem && text35[at6] === "/")
            fail7("'/' is invalid after a value. Expected either ',', '}', or ']'.");
          if (text35[at6] !== '"')
            fail7(`'${character()}' is an invalid start of a property name. Expected a '"'.`);
          const keyStart = at6, key2 = string34(), stringEnd = at6;
          space();
          if (at6 === text35.length)
            fail7(endValue);
          if (text35[at6] !== ":")
            fail7(`'${character()}' is invalid after a property name. Expected a ':'.`);
          at6++;
          emit("PropertyName", keyStart, depth + 1, key2, stringEnd);
          properties2.push([key2, value(depth + 1, true)]);
        } else
          items.push(value(depth + 1, firstItem));
        space();
        if (at6 === text35.length)
          fail7(endDepth);
        if (text35[at6] === end) {
          const start2 = at6++;
          emit(object24 ? "EndObject" : "EndArray", start2, depth);
          return object24 ? { properties: properties2 } : items;
        }
        if (text35[at6] !== ",")
          fail7(`'${character()}' is invalid after a value. Expected either ',', '}', or ']'.`);
        const comma = at6++;
        space();
        if (at6 === text35.length) {
          at6 = comma;
          fail7("Expected start of a property name or value, but instead reached end of data.");
        }
        if (text35[at6] === end)
          fail7(`The JSON ${object24 ? "object" : "array"} contains a trailing comma at the end which is not supported in this mode. Change the reader options.`);
        firstItem = false;
      }
    }
    if (c === "-" || digit(c))
      return number(depth);
    for (const [literal2, result2] of [["true", true], ["false", false], ["null", null]])
      if (c === literal2[0]) {
        const start = at6;
        for (const expected of literal2) {
          if (text35[at6] !== expected)
            fail7(`'${normalizeNativeJsonString(text35.slice(start))}' is an invalid JSON literal. Expected the literal '${literal2}'.`);
          at6++;
        }
        emit(result2 === null ? "Null" : result2 ? "True" : "False", start, depth, result2);
        return result2;
      }
    fail7(`'${character()}' is an invalid start of a value.`);
  }
  space();
  if (at6 === text35.length)
    fail7("The input does not contain any JSON tokens. Expected the input to start with a valid JSON token, when isFinalBlock is true.");
  const node2 = value(0);
  if (singleValue)
    return node2;
  space();
  if (at6 !== text35.length)
    fail7(`'${character()}' is invalid after a single JSON value. Expected end of data.`);
  return node2;
}
function parseNativeJson(text35, options = {}) {
  return readNativeJson(text35, options);
}
function scanNativeJson(text35, onToken, options = {}) {
  return readNativeJson(text35, options, onToken);
}
function scanNativeJsonValue(text35, onToken, options = {}) {
  return readNativeJson(text35, options, onToken, true);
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
      throw new NativeJsonValueError("InvalidOperationException", `Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x${next.toString(16).toUpperCase()}'.`, nativeJsonRethrowableExceptionSource);
    }
    if (code >= 56320 && code <= 57343)
      throw new NativeJsonValueError("InvalidOperationException", `Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x${code.toString(16).toUpperCase()}'.`, nativeJsonRethrowableExceptionSource);
  }
  return value;
}
function getNativeJsonString(rawLiteral) {
  const raw3 = normalizeNativeJsonString(rawLiteral);
  const invalid13 = (code) => {
    throw new NativeJsonValueError("InvalidOperationException", `Cannot read invalid UTF-16 JSON text as string. Invalid surrogate value: '0x${code.toString(16).toUpperCase()}'.`, nativeJsonRethrowableExceptionSource);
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
function nativeJsonStringValueEquals(rawLiteral, text35) {
  if (normalizeNativeJsonString(text35) !== text35)
    return false;
  const raw3 = rawLiteral.slice(1, -1), escape4 = raw3.indexOf("\\"), bytes = (value) => new TextEncoder().encode(value).length;
  const rawBytes = bytes(raw3), textBytes = bytes(text35);
  if (textBytes > rawBytes)
    return false;
  if (escape4 < 0)
    return raw3 === text35;
  if (textBytes < Math.floor(rawBytes / 6) || !text35.startsWith(raw3.slice(0, escape4)))
    return false;
  return getNativeJsonString(rawLiteral) === text35;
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
        throw new NativeJsonValueError("ArgumentException", `An item with the same key has already been added. Key: ${key2} (Parameter 'key')`, void 0, "key");
      result2.set(key2, null);
    }
    for (const [key2, value] of node2.properties)
      result2.set(key2, materializeProviderJson(value));
    return result2;
  }
  return node2;
}
function parseProviderJson(text35) {
  return materializeProviderJson(parseNativeJson(text35.charCodeAt(0) === 65279 ? text35.slice(1) : text35));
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
function quote(text35, encoder, typed3 = false) {
  let result2 = '"';
  for (let i = 0; i < text35.length; i++) {
    const c = text35.charCodeAt(i);
    if (typed3 && (c >= 55296 && c <= 56319 && !(text35.charCodeAt(i + 1) >= 56320 && text35.charCodeAt(i + 1) <= 57343) || c >= 56320 && c <= 57343 && !(text35.charCodeAt(i - 1) >= 55296 && text35.charCodeAt(i - 1) <= 56319)))
      result2 += "\\uFFFD";
    else if (encoder === "unsafe-relaxed" && c === 34)
      result2 += '\\"';
    else if (characterEscapes[c])
      result2 += characterEscapes[c];
    else if (encoder !== "basic-latin" ? !storageLiteral(c) && !(encoder === "unsafe-relaxed" && [38, 39, 43, 60, 62, 96].includes(c)) : c < 32 || c > 126 || [34, 38, 39, 43, 60, 62, 96].includes(c))
      result2 += "\\u" + c.toString(16).toUpperCase().padStart(4, "0");
    else
      result2 += text35[i];
  }
  return result2 + '"';
}
function serializeNativeJsonString(text35, encoder = "basic-latin") {
  return quote(text35, encoder, true);
}
function serializeProviderJsonNode(node2, encoder = "basic-latin") {
  if (node2 instanceof Map)
    return "{" + [...node2].map(([key2, value]) => quote(key2, encoder) + ":" + serializeProviderJsonNode(value, encoder)).join(",") + "}";
  if (Array.isArray(node2))
    return "[" + node2.map((value) => serializeProviderJsonNode(value, encoder)).join(",") + "]";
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
var nibble = (character) => {
  const value = character.charCodeAt(0);
  if (value >= 48 && value <= 57)
    return value - 48;
  if (value >= 65 && value <= 70)
    return value - 55;
  return value >= 97 && value <= 102 ? value - 87 : -1;
};
var hexPrefix = (value, index2) => value[index2] === "0" && (value[index2 + 1] === "x" || value[index2 + 1] === "X");
var hex = (value, length2) => value.toString(16).padStart(length2, "0");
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
  if (parts2.some((part2) => part2 === null) || tail === null)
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
  const number = (delimiter) => {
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
  return hex(a, 8) + "-" + hex(b & 65535, 4) + "-" + hex(c & 65535, 4) + "-" + bytes.slice(0, 2).map((byte) => hex(byte, 2)).join("") + "-" + bytes.slice(2).map((byte) => hex(byte, 2)).join("");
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

// dist/contracts/resource-scope.js
function resourcePath(path) {
  requireValue(typeof path === "string" && path.length > 0 && !path.includes("\\") && !/[\x00-\x1f\x7f:%?#]/.test(path) && path.split("/").every((part2) => part2 && part2 !== "." && part2 !== ".."), "PathEscape", "resource");
  requireValue(!path.startsWith("resources/"), "ResourceRootPrefix", path);
  return path;
}
function normalizedScopes(scopes) {
  return scopes.map((scope) => ordinalIgnoreCaseKey(resourcePath(scope.replace(/\\/g, "/").replace(/^\/+|\/+$/g, ""))).replace(/[A-Z]/g, (character) => character.toLowerCase()));
}
function scopeAllows(path, scopes) {
  const parts2 = ordinalIgnoreCaseKey(path).split("/");
  const scope = parts2.length === 2 ? parts2[0] : parts2.slice(1).join("/");
  return scopes.some((value) => {
    const allowed2 = ordinalIgnoreCaseKey(value);
    return scope === allowed2 || scope.startsWith(allowed2 + "/");
  });
}

// dist/contracts/native-json-element.js
var documentLifetimes = /* @__PURE__ */ new WeakMap();
function checkLifetime(state) {
  if (state.disposed)
    throw new NativeJsonValueError("ObjectDisposedException", "Cannot access a disposed object.\nObject name: 'JsonDocument'.", nativeJsonAssemblyExceptionSource);
}
function readDocument(text35, maxDepth) {
  if (maxDepth < 0)
    throw new NativeJsonValueError("ArgumentOutOfRangeException", "Max depth must be positive. (Parameter 'value')");
  validateNativeJsonText(text35);
  const frames = [];
  let root;
  const append2 = (value) => {
    const frame2 = frames.at(-1);
    if (!frame2)
      root = value;
    else if (frame2.kind === "Array")
      frame2.items.push(value);
    else {
      frame2.properties.push(Object.freeze({ ...frame2.key, value }));
      delete frame2.key;
    }
  };
  scanNativeJson(text35, (token) => {
    if (token.type === "PropertyName") {
      frames.at(-1).key = { start: token.start, end: token.stringEnd };
      return;
    }
    if (token.type === "StartObject" || token.type === "StartArray") {
      frames.push({ kind: token.type === "StartObject" ? "Object" : "Array", start: token.start, properties: [], items: [] });
      return;
    }
    if (token.type === "EndObject" || token.type === "EndArray") {
      const frame2 = frames.pop();
      append2(Object.freeze({ kind: frame2.kind, start: frame2.start, end: token.end, properties: Object.freeze(frame2.properties), items: Object.freeze(frame2.items) }));
      return;
    }
    append2(Object.freeze({ kind: token.type, start: token.start, end: token.end, properties: Object.freeze([]), items: Object.freeze([]) }));
  }, { maxDepth });
  return { text: text35, root, disposed: false };
}
var NativeJsonElement = class _NativeJsonElement {
  #state;
  #value;
  constructor(text35, options = {}) {
    if (text35 !== void 0) {
      const state = readDocument(text35, options.maxDepth ?? 64);
      this.#state = state;
      this.#value = state.root;
      documentLifetimes.set(this, () => {
        state.disposed = true;
      });
    }
  }
  static #bound(state, value) {
    const element14 = new _NativeJsonElement();
    element14.#state = state;
    element14.#value = value;
    return element14;
  }
  #check() {
    if (!this.#value)
      throw new NativeJsonValueError("InvalidOperationException", "Operation is not valid due to the current state of the object.", nativeJsonAssemblyExceptionSource);
    checkLifetime(this.#state);
    return this.#value;
  }
  #require(kind3) {
    const value = this.#check();
    if (value.kind !== kind3)
      throw new NativeJsonValueError("InvalidOperationException", `The requested operation requires an element of type '${kind3}', but the target element has type '${value.kind}'.`, nativeJsonRethrowableExceptionSource);
    return value;
  }
  /** Equality with default(JsonElement) compares the struct state without accessing its document. */
  isDefaultValue() {
    return this.#value === void 0;
  }
  get valueKind() {
    return this.#value ? this.#check().kind : "Undefined";
  }
  getRawText() {
    const value = this.#check();
    return this.#state.text.slice(value.start, value.end);
  }
  getString() {
    if (this.#check().kind === "Null")
      return null;
    this.#require("String");
    return getNativeJsonString(this.getRawText());
  }
  tryGetProperty(name) {
    if (name == null)
      throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'propertyName')");
    const value = this.#require("Object"), text35 = this.#state.text;
    if (!value.properties.length)
      return void 0;
    const bytes = (text36) => new TextEncoder().encode(text36).length;
    let at6 = value.properties.length - 1;
    if ((name.length + 1) * 3 >= 256) {
      while (at6 >= 0 && bytes(text35.slice(value.properties[at6].start + 1, value.properties[at6].end - 1)) < name.length)
        at6--;
      if (at6 < 0)
        return void 0;
    }
    if (normalizeNativeJsonString(name) !== name)
      throw new NativeJsonValueError("ArgumentException", "Cannot transcode invalid UTF-16 string to UTF-8 JSON text.");
    const nameBytes = bytes(name);
    for (; at6 >= 0; at6--) {
      const property2 = value.properties[at6];
      const raw3 = text35.slice(property2.start + 1, property2.end - 1), escape4 = raw3.indexOf("\\");
      if (escape4 < 0 ? raw3 === name : bytes(raw3) > nameBytes && nameBytes > bytes(raw3.slice(0, escape4)) && name.startsWith(raw3.slice(0, escape4)) && getNativeJsonString(text35.slice(property2.start, property2.end)) === name)
        return _NativeJsonElement.#bound(this.#state, property2.value);
    }
    return void 0;
  }
  getProperty(name) {
    const value = this.tryGetProperty(name);
    if (!value)
      throw new NativeJsonValueError("KeyNotFoundException", "The given key was not present in the dictionary.");
    return value;
  }
  *enumerateObject() {
    const value = this.#require("Object");
    for (const property2 of value.properties) {
      const state = this.#state;
      checkLifetime(state);
      const rawName2 = () => {
        checkLifetime(state);
        return state.text.slice(property2.start, property2.end);
      };
      const view3 = { get name() {
        return getNativeJsonString(rawName2());
      }, value: _NativeJsonElement.#bound(state, property2.value) };
      yield Object.defineProperties(view3, {
        getRawName: { value: rawName2, enumerable: false },
        nameIsEscaped: { get: () => rawName2().includes("\\"), enumerable: false }
      });
    }
  }
  *enumerateArray() {
    for (const item3 of this.#require("Array").items) {
      checkLifetime(this.#state);
      yield _NativeJsonElement.#bound(this.#state, item3);
    }
  }
  /** JsonElement.GetBoolean reads kind directly; Undefined uses the same wrong-type boundary. */
  getBoolean() {
    const kind3 = this.valueKind;
    if (kind3 === "True")
      return true;
    if (kind3 === "False")
      return false;
    throw new NativeJsonValueError("InvalidOperationException", `The requested operation requires an element of type 'Boolean', but the target element has type '${kind3}'.`, nativeJsonRethrowableExceptionSource);
  }
  getArrayLength() {
    return this.#require("Array").items.length;
  }
  write(encoder = "basic-latin", options = {}) {
    if ((options.maxDepth ?? 0) < 0)
      throw new NativeJsonValueError("ArgumentOutOfRangeException", "Max depth must be positive. (Parameter 'value')");
    const maxDepth = options.maxDepth || 1e3;
    function encode3(element14, depth) {
      const kind3 = element14.valueKind;
      if ((kind3 === "Object" || kind3 === "Array") && depth >= maxDepth)
        throw new NativeJsonValueError("InvalidOperationException", `CurrentDepth (${depth}) is equal to or larger than the maximum allowed depth of ${maxDepth}. Cannot write the next JSON object or array.`, nativeJsonRethrowableExceptionSource);
      switch (kind3) {
        case "Object":
          return "{" + [...element14.enumerateObject()].map((property2) => serializeProviderJsonNode(property2.name, encoder) + ":" + encode3(property2.value, depth + 1)).join(",") + "}";
        case "Array":
          return "[" + [...element14.enumerateArray()].map((item3) => encode3(item3, depth + 1)).join(",") + "]";
        case "String":
          return serializeProviderJsonNode(element14.getString(), encoder);
        default:
          return element14.getRawText();
      }
    }
    return encode3(this, options.initialDepth ?? 0);
  }
  clone() {
    if (!this.#value)
      return new _NativeJsonElement();
    this.#check();
    return _NativeJsonElement.#bound({ text: this.#state.text, root: this.#value, disposed: false }, this.#value);
  }
};
var NativeJsonDocument = class {
  rootElement;
  constructor(text35, options = {}) {
    this.rootElement = new NativeJsonElement(text35, options);
  }
  dispose() {
    documentLifetimes.get(this.rootElement)();
  }
};

// dist/contracts/native-json-date-time-offset-value.js
var ticksPerMinute = 600000000n;
var maxTicks = 3155378975999999999n;
var maxOffset = 840n * ticksPerMinute;
var NativeJsonDateTimeOffsetValue = class {
  ticks;
  offsetTicks;
  utcTicks;
  constructor(ticks, offsetTicks = 0n) {
    if (typeof ticks !== "bigint" || typeof offsetTicks !== "bigint" || ticks < 0n || ticks > maxTicks || offsetTicks < -maxOffset || offsetTicks > maxOffset || offsetTicks % ticksPerMinute !== 0n || ticks - offsetTicks < 0n || ticks - offsetTicks > maxTicks)
      throw new TypeError("A valid actual CLR DateTimeOffset ticks and whole-minute offset are required.");
    this.ticks = ticks;
    this.offsetTicks = offsetTicks;
    this.utcTicks = ticks - offsetTicks;
    Object.freeze(this);
  }
  /** DateTimeOffset.Equals compares UTC ticks, including default-value ignore checks. */
  isDefaultValue() {
    return this.utcTicks === 0n;
  }
};

// dist/contracts/native-json-decimal-value.js
var NativeJsonDecimalValue = class _NativeJsonDecimalValue {
  coefficient;
  scale;
  negative;
  constructor(coefficient, scale = 0, negative = false) {
    if (typeof coefficient !== "bigint" || coefficient < 0n || coefficient >= 1n << 96n || !Number.isInteger(scale) || scale < 0 || scale > 28 || typeof negative !== "boolean")
      throw new TypeError("Actual CLR Decimal UInt96 coefficient, scale 0..28 and sign are required.");
    this.coefficient = coefficient;
    this.scale = scale;
    this.negative = negative;
    Object.freeze(this);
  }
  static fromBits(bits) {
    if (bits === null)
      throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'bits')", void 0, "bits");
    if (bits.some((bit) => !Number.isInteger(bit) || bit < -2147483648 || bit > 2147483647))
      throw new TypeError("Actual CLR Decimal Int32 bits are required.");
    if (bits.length !== 4)
      throw new NativeJsonValueError("ArgumentException", "Decimal constructor requires an array or span of four valid decimal bytes.");
    const flags = bits[3] >>> 0;
    if ((flags & 2130771967) !== 0 || (flags >>> 16 & 255) > 28)
      throw new NativeJsonValueError("ArgumentException", "Decimal constructor requires an array or span of four valid decimal bytes.");
    return new _NativeJsonDecimalValue(BigInt(bits[0] >>> 0) | BigInt(bits[1] >>> 0) << 32n | BigInt(bits[2] >>> 0) << 64n, flags >>> 16 & 255, flags >>> 31 !== 0);
  }
  getBits() {
    return Object.freeze([Number(BigInt.asIntN(32, this.coefficient)), Number(BigInt.asIntN(32, this.coefficient >> 32n)), Number(BigInt.asIntN(32, this.coefficient >> 64n)), this.scale << 16 | (this.negative ? -2147483648 : 0)]);
  }
  /** Decimal.Equals treats all sign/scale representations of zero as the default value. */
  isDefaultValue() {
    return this.coefficient === 0n;
  }
};

// dist/contracts/native-task-models.js
function nativeTaskInt64(value) {
  if (typeof value !== "bigint" || value < -9223372036854775808n || value > 9223372036854775807n)
    throw new TypeError("An actual signed CLR Int64 value is required.");
  return value;
}
var NativeExecutionKind;
(function(NativeExecutionKind2) {
  NativeExecutionKind2[NativeExecutionKind2["UserRequest"] = 1] = "UserRequest";
  NativeExecutionKind2[NativeExecutionKind2["AgentTest"] = 2] = "AgentTest";
})(NativeExecutionKind || (NativeExecutionKind = {}));
var NativeTaskStatus;
(function(NativeTaskStatus2) {
  NativeTaskStatus2[NativeTaskStatus2["Pending"] = 1] = "Pending";
  NativeTaskStatus2[NativeTaskStatus2["Running"] = 2] = "Running";
  NativeTaskStatus2[NativeTaskStatus2["AwaitingInput"] = 3] = "AwaitingInput";
  NativeTaskStatus2[NativeTaskStatus2["AwaitingDependency"] = 4] = "AwaitingDependency";
  NativeTaskStatus2[NativeTaskStatus2["AwaitingQueue"] = 5] = "AwaitingQueue";
  NativeTaskStatus2[NativeTaskStatus2["Completed"] = 6] = "Completed";
  NativeTaskStatus2[NativeTaskStatus2["Failed"] = 7] = "Failed";
  NativeTaskStatus2[NativeTaskStatus2["Cancelled"] = 8] = "Cancelled";
})(NativeTaskStatus || (NativeTaskStatus = {}));
var NativeSuspendReason;
(function(NativeSuspendReason2) {
  NativeSuspendReason2[NativeSuspendReason2["None"] = 0] = "None";
  NativeSuspendReason2[NativeSuspendReason2["InputRequired"] = 1] = "InputRequired";
  NativeSuspendReason2[NativeSuspendReason2["DependencyRequired"] = 2] = "DependencyRequired";
  NativeSuspendReason2[NativeSuspendReason2["ToolApproval"] = 3] = "ToolApproval";
  NativeSuspendReason2[NativeSuspendReason2["TimeoutYield"] = 4] = "TimeoutYield";
  NativeSuspendReason2[NativeSuspendReason2["RateLimited"] = 5] = "RateLimited";
  NativeSuspendReason2[NativeSuspendReason2["ExternalJob"] = 6] = "ExternalJob";
  NativeSuspendReason2[NativeSuspendReason2["Queued"] = 7] = "Queued";
  NativeSuspendReason2[NativeSuspendReason2["QuotaRequired"] = 8] = "QuotaRequired";
})(NativeSuspendReason || (NativeSuspendReason = {}));
var NativeAgentRunOutcome;
(function(NativeAgentRunOutcome2) {
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["Completed"] = 1] = "Completed";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["AwaitingInput"] = 2] = "AwaitingInput";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["AwaitingDependency"] = 3] = "AwaitingDependency";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["AwaitingQueue"] = 4] = "AwaitingQueue";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["Failed"] = 5] = "Failed";
  NativeAgentRunOutcome2[NativeAgentRunOutcome2["Cancelled"] = 6] = "Cancelled";
})(NativeAgentRunOutcome || (NativeAgentRunOutcome = {}));
var NativeChatExecutionCreateOutcome;
(function(NativeChatExecutionCreateOutcome2) {
  NativeChatExecutionCreateOutcome2[NativeChatExecutionCreateOutcome2["Created"] = 1] = "Created";
  NativeChatExecutionCreateOutcome2[NativeChatExecutionCreateOutcome2["ActiveRootExists"] = 2] = "ActiveRootExists";
})(NativeChatExecutionCreateOutcome || (NativeChatExecutionCreateOutcome = {}));
var NativeChatExecutionCancellationOutcome;
(function(NativeChatExecutionCancellationOutcome2) {
  NativeChatExecutionCancellationOutcome2[NativeChatExecutionCancellationOutcome2["Cancelled"] = 1] = "Cancelled";
  NativeChatExecutionCancellationOutcome2[NativeChatExecutionCancellationOutcome2["AlreadyTerminal"] = 2] = "AlreadyTerminal";
  NativeChatExecutionCancellationOutcome2[NativeChatExecutionCancellationOutcome2["RootChanged"] = 3] = "RootChanged";
})(NativeChatExecutionCancellationOutcome || (NativeChatExecutionCancellationOutcome = {}));
var nativeTaskStep = (values3) => {
  const task2 = {
    TenantId: 0n,
    PlanId: 0n,
    ChatId: null,
    RootMessageId: null,
    RunId: 0n,
    ParentRunId: null,
    Title: "",
    TaskInput: "",
    Status: NativeTaskStatus.Pending,
    SuspendReason: NativeSuspendReason.None,
    RunAsUserId: 0n,
    OutputDigest: null,
    OutputSchemaVersion: null,
    Sequence: 0,
    Version: 0n,
    LeaseOwner: null,
    LeaseExpiresAt: null,
    ...values3
  };
  for (const key2 of ["TenantId", "PlanId", "RunId", "RunAsUserId", "Version", "ChatId", "RootMessageId", "ParentRunId"])
    if (task2[key2] !== null)
      nativeTaskInt64(task2[key2]);
  return task2;
};

// dist/contracts/native-context-scope.js
var emptyNativeContextScope = Object.freeze({ Frames: Object.freeze([]) });
var NativeAgentArtifactSource;
(function(NativeAgentArtifactSource2) {
  NativeAgentArtifactSource2[NativeAgentArtifactSource2["ModelResponse"] = 0] = "ModelResponse";
  NativeAgentArtifactSource2[NativeAgentArtifactSource2["ContextStateDefinition"] = 1] = "ContextStateDefinition";
})(NativeAgentArtifactSource || (NativeAgentArtifactSource = {}));

// dist/contracts/native-child-error.js
var NativeChildRuntimeError = class extends Error {
  exceptionType;
  code;
  parameterName;
  isTransient;
  nativeMessage;
  constructor(exceptionType, message, code = null, parameterName = null, isTransient = false) {
    super(message);
    this.exceptionType = exceptionType;
    this.code = code;
    this.parameterName = parameterName;
    this.isTransient = isTransient;
    this.nativeMessage = message;
  }
};

// dist/contracts/native-child-agent.js
var NativeChildAgentStartMode;
(function(NativeChildAgentStartMode2) {
  NativeChildAgentStartMode2[NativeChildAgentStartMode2["ResumeFromDraft"] = 0] = "ResumeFromDraft";
  NativeChildAgentStartMode2[NativeChildAgentStartMode2["ExecuteApprovedPlan"] = 1] = "ExecuteApprovedPlan";
})(NativeChildAgentStartMode || (NativeChildAgentStartMode = {}));
var NativeAgentExecutionMode;
(function(NativeAgentExecutionMode2) {
  NativeAgentExecutionMode2[NativeAgentExecutionMode2["Inline"] = 1] = "Inline";
  NativeAgentExecutionMode2[NativeAgentExecutionMode2["Durable"] = 2] = "Durable";
})(NativeAgentExecutionMode || (NativeAgentExecutionMode = {}));
var NativeAgentContinuationMode;
(function(NativeAgentContinuationMode2) {
  NativeAgentContinuationMode2[NativeAgentContinuationMode2["WaitForResult"] = 1] = "WaitForResult";
  NativeAgentContinuationMode2[NativeAgentContinuationMode2["ContinueImmediately"] = 2] = "ContinueImmediately";
})(NativeAgentContinuationMode || (NativeAgentContinuationMode = {}));
var NativeAgentChildResultMode;
(function(NativeAgentChildResultMode2) {
  NativeAgentChildResultMode2[NativeAgentChildResultMode2["ApplyToParent"] = 1] = "ApplyToParent";
  NativeAgentChildResultMode2[NativeAgentChildResultMode2["ReturnToParent"] = 2] = "ReturnToParent";
})(NativeAgentChildResultMode || (NativeAgentChildResultMode = {}));
var NativeAgentPlanningMode;
(function(NativeAgentPlanningMode2) {
  NativeAgentPlanningMode2[NativeAgentPlanningMode2["Disabled"] = 0] = "Disabled";
  NativeAgentPlanningMode2[NativeAgentPlanningMode2["Required"] = 1] = "Required";
  NativeAgentPlanningMode2[NativeAgentPlanningMode2["Optional"] = 2] = "Optional";
})(NativeAgentPlanningMode || (NativeAgentPlanningMode = {}));
var NativeAgentPlanFormat;
(function(NativeAgentPlanFormat2) {
  NativeAgentPlanFormat2[NativeAgentPlanFormat2["Markdown"] = 1] = "Markdown";
  NativeAgentPlanFormat2[NativeAgentPlanFormat2["Structured"] = 2] = "Structured";
})(NativeAgentPlanFormat || (NativeAgentPlanFormat = {}));
var NativeAgentPlanConfirmationMode;
(function(NativeAgentPlanConfirmationMode2) {
  NativeAgentPlanConfirmationMode2[NativeAgentPlanConfirmationMode2["None"] = 0] = "None";
  NativeAgentPlanConfirmationMode2[NativeAgentPlanConfirmationMode2["User"] = 1] = "User";
})(NativeAgentPlanConfirmationMode || (NativeAgentPlanConfirmationMode = {}));
var NativeAgentPlanExecutionMode;
(function(NativeAgentPlanExecutionMode2) {
  NativeAgentPlanExecutionMode2[NativeAgentPlanExecutionMode2["Sequential"] = 1] = "Sequential";
})(NativeAgentPlanExecutionMode || (NativeAgentPlanExecutionMode = {}));
var NativeAgentConversationMode;
(function(NativeAgentConversationMode2) {
  NativeAgentConversationMode2[NativeAgentConversationMode2["MainChat"] = 1] = "MainChat";
  NativeAgentConversationMode2[NativeAgentConversationMode2["TaskLocal"] = 2] = "TaskLocal";
})(NativeAgentConversationMode || (NativeAgentConversationMode = {}));
var NativeAgentOutputMode;
(function(NativeAgentOutputMode2) {
  NativeAgentOutputMode2[NativeAgentOutputMode2["User"] = 1] = "User";
  NativeAgentOutputMode2[NativeAgentOutputMode2["ParentAgent"] = 2] = "ParentAgent";
})(NativeAgentOutputMode || (NativeAgentOutputMode = {}));
var nativeChildAgentRequest = (values3) => ({ ReservedRunId: null, DisplayTitle: null, TargetObjectKey: null, InitialDefinition: null, Resources: null, StartMode: NativeChildAgentStartMode.ResumeFromDraft, OperationKey: null, AdditionalContextFrames: [], ResumeData: null, ...values3 });
var NativeChildAgentSequence = class _NativeChildAgentSequence {
  Items;
  constructor(Items) {
    this.Items = Items;
  }
  static fromRunIds(ids) {
    if (ids == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
    return new _NativeChildAgentSequence(ids.map((RunId) => ({ RunId, ResumeData: null, RetryIdentity: null })));
  }
  get ChildRunIds() {
    if (this.Items == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
    return this.Items.map((item3) => {
      if (item3 == null)
        throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
      return item3.RunId;
    });
  }
};

// dist/contracts/native-task-runtime-state.js
var NativeTodoStatus = { Pending: 0n, InProgress: 1n, Completed: 2n, Cancelled: 3n };
var NativePlanConfirmationStatus = { AwaitingConfirmation: 0n, Approved: 1n, Superseded: 2n, Cancelled: 3n };
var nativeTaskRuntimeState = (values3 = {}) => ({ SchemaVersion: 1, Todo: { Revision: 0n, Items: [] }, ChildTodoBindings: [], PendingToolContinuation: null, DesignerReceiptHashes: /* @__PURE__ */ new Map(), ToolOwnedChildRunIds: [], UserInputRequest: null, PlannerInputHandoff: null, DeliveredPlannerAnswerId: null, AgentAnswers: [], PlanConfirmation: null, ToolAgentCompletion: null, ConfirmedPermissionOutcomes: null, ChildAgentRetryDrafts: [], ...values3 });
var nativePlanRefEquals = (left, right) => left === right || left !== null && right !== null && left.RevisionId === right.RevisionId && left.NodeId === right.NodeId;
var nativePlanRefJsonType = {
  kind: "object",
  name: "PlanRef",
  constructorParameters: true,
  members: [
    { name: "RevisionId", type: { kind: "string" } },
    { name: "NodeId", type: { kind: "string" } },
    { name: "ContentHash", type: { kind: "string" }, defaultValue: "" }
  ]
};

// dist/contracts/native-agent-resources.js
var NativeBuilderResourceKind;
(function(NativeBuilderResourceKind2) {
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Prompt"] = 1] = "Prompt";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Schema"] = 2] = "Schema";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Sample"] = 3] = "Sample";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Skill"] = 4] = "Skill";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["BestPractice"] = 5] = "BestPractice";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Default"] = 6] = "Default";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Timezone"] = 7] = "Timezone";
  NativeBuilderResourceKind2[NativeBuilderResourceKind2["Sdk"] = 8] = "Sdk";
})(NativeBuilderResourceKind || (NativeBuilderResourceKind = {}));

// dist/contracts/native-tool-execution-result.js
var NativeToolExecutionStatus;
(function(NativeToolExecutionStatus2) {
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["Completed"] = 0] = "Completed";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["Rejected"] = 1] = "Rejected";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["RequiresConfirmation"] = 2] = "RequiresConfirmation";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingExternalJob"] = 3] = "AwaitingExternalJob";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingSubAgent"] = 4] = "AwaitingSubAgent";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingChildAgents"] = 5] = "AwaitingChildAgents";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingTaskPlan"] = 6] = "AwaitingTaskPlan";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["Failed"] = 7] = "Failed";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingRecovery"] = 8] = "AwaitingRecovery";
  NativeToolExecutionStatus2[NativeToolExecutionStatus2["AwaitingUserInput"] = 9] = "AwaitingUserInput";
})(NativeToolExecutionStatus || (NativeToolExecutionStatus = {}));
var NativeToolExecutionErrorValue = class {
  Code;
  Message;
  Details;
  constructor(Code, Message, Details = null) {
    this.Code = Code;
    this.Message = Message;
    this.Details = Details;
  }
};
var NativeToolRecoveryWait = class {
  ContinuationState;
  constructor(ContinuationState) {
    this.ContinuationState = ContinuationState;
  }
};
var NativeToolChildAgentWaitItem = class {
  RunId;
  ResumeData;
  RetryIdentity;
  constructor(RunId, ResumeData = null, RetryIdentity = null) {
    this.RunId = RunId;
    this.ResumeData = ResumeData;
    this.RetryIdentity = RetryIdentity;
  }
};
var NativeToolChildAgentWait = class _NativeToolChildAgentWait {
  Items;
  ContinuationState;
  constructor(Items, ContinuationState) {
    this.Items = Items;
    this.ContinuationState = ContinuationState;
  }
  static fromRunIds(childRunIds, continuationState) {
    if (childRunIds == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
    return new _NativeToolChildAgentWait(childRunIds.map((RunId) => new NativeToolChildAgentWaitItem(RunId)), continuationState);
  }
  get ChildRunIds() {
    if (this.Items == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'source')", null, "source");
    return this.Items.map((item3) => {
      if (item3 == null)
        throw new NativeChildRuntimeError("NullReferenceException", "Object reference not set to an instance of an object.");
      return item3.RunId;
    });
  }
};

// dist/contracts/native-form-context.js
var NativeWorkflowFormContextFrameType;
(function(NativeWorkflowFormContextFrameType2) {
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["Request"] = 1] = "Request";
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["Approve"] = 2] = "Approve";
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["PublicForm"] = 3] = "PublicForm";
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["Print"] = 4] = "Print";
  NativeWorkflowFormContextFrameType2[NativeWorkflowFormContextFrameType2["PrintV2"] = 5] = "PrintV2";
})(NativeWorkflowFormContextFrameType || (NativeWorkflowFormContextFrameType = {}));

// dist/contracts/native-direct-formula.js
var NativeDirectFormulaBuildError = class extends Error {
  Code;
  Details;
  constructor(Code, message, Details = null) {
    super(message);
    this.Code = Code;
    this.Details = Details;
  }
};

// dist/core/domains/permissions/rules.js
var maxPermissionPrincipals = 1e3;
var PermissionArgumentError = class extends Error {
  name = "ArgumentException";
};
var PermissionArgumentNullError = class extends Error {
  name = "ArgumentNullException";
  constructor(parameter) {
    super(`Value cannot be null. (Parameter '${parameter}')`);
  }
};
var PermissionDataError = class extends Error {
  name = "InvalidDataException";
};
function permissionArgument(message) {
  throw new PermissionArgumentError(message);
}
function positivePermissionID(value) {
  if (typeof value !== "string" || !/^[1-9][0-9]*$/.test(value) || value.length > 19 || BigInt(value) > 9223372036854775807n)
    permissionArgument("A canonical positive numeric identity is required.");
  return BigInt(value);
}
function validatePermissionApplication(application4) {
  if (application4 == null)
    throw new PermissionArgumentNullError("application");
  if (application4.AppID !== 30 && application4.AppID !== 41)
    permissionArgument("Unsupported application type.");
  positivePermissionID(application4.ListSetID);
}
var permissionComponentKinds = ["ApprovalForm", "DataList", "DocumentLibrary", "DataReport", "FormReport", "Dashboard", "View", "CopilotDeployment", "Application"];
function validateComponentPermissionTarget(target6) {
  if (target6 == null)
    throw new PermissionArgumentNullError("target");
  if (!permissionComponentKinds.includes(target6.Component))
    permissionArgument("Unsupported component type.");
  validatePermissionApplication(target6);
  positivePermissionID(target6.ID);
  if (target6.Component === "Application" && target6.ID !== target6.ListSetID)
    permissionArgument("Application permission identity must equal ListSetID.");
  if (target6.Component === "View")
    positivePermissionID(target6.ParentListID);
  else if (target6.ParentListID != null)
    permissionArgument("ParentListID is only valid for a View.");
}
function normalizePermissionConfiguration(configuration2) {
  if (configuration2 == null)
    throw new PermissionArgumentNullError("configuration");
  return configuration2.Type === "ListRoles" && !configuration2.BreakInherit ? { ...configuration2, DirectGrants: [] } : configuration2;
}
function permissionPrincipalKey(principal3) {
  return `${principal3.Kind}:${principal3.ID ?? ""}:${principal3.GroupScope ?? ""}:${principal3.GroupApplication?.AppID ?? ""}:${principal3.GroupApplication?.ListSetID ?? ""}`;
}
function validatePermissionPrincipal(target6, principal3) {
  if (principal3 == null || !["User", "Organization", "Group", "Everyone"].includes(principal3.Kind))
    permissionArgument("Unsupported permission identity.");
  if (principal3.Ref != null)
    permissionArgument("Resolve permission group references before calling the host.");
  if (principal3.Kind === "Everyone") {
    if (principal3.ID != null || principal3.GroupScope != null || principal3.GroupApplication != null)
      permissionArgument("Everyone has no physical identity fields.");
    return;
  }
  positivePermissionID(principal3.ID);
  if (principal3.Kind !== "Group") {
    if (principal3.GroupScope != null || principal3.GroupApplication != null)
      permissionArgument("Group metadata is only valid for groups.");
    return;
  }
  if (principal3.GroupScope == null || !["Application", "Global"].includes(principal3.GroupScope))
    permissionArgument("Group scope is required.");
  if (principal3.GroupScope === "Application") {
    if (principal3.GroupApplication == null || principal3.GroupApplication.AppID !== target6.AppID || principal3.GroupApplication.ListSetID !== target6.ListSetID)
      permissionArgument("Application group belongs to another application.");
  } else if (principal3.GroupApplication != null)
    permissionArgument("Global groups have no application scope.");
}
function permissionConfigurationType(component3) {
  switch (component3) {
    case "Application":
      return "ApplicationRoles";
    case "DataList":
    case "DocumentLibrary":
      return "ListRoles";
    case "DataReport":
    case "FormReport":
      return "ReportRoles";
    case "Dashboard":
    case "View":
      return "LayoutRoles";
    case "ApprovalForm":
      return "WorkflowActions";
    case "CopilotDeployment":
      return "DeploymentAccess";
    default:
      return permissionArgument("Unsupported component type.");
  }
}
function members(target6, values3, active, required3 = false) {
  if (values3 == null || values3.length > maxPermissionPrincipals || !active && values3.length !== 0 || required3 && values3.length === 0)
    permissionArgument("Invalid permission audience.");
  const keys = /* @__PURE__ */ new Set();
  for (const principal3 of values3) {
    validatePermissionPrincipal(target6, principal3);
    const key2 = permissionPrincipalKey(principal3);
    if (keys.has(key2))
      permissionArgument("Duplicate permission identity.");
    keys.add(key2);
  }
}
function validatePermissionConfiguration(target6, supplied) {
  validateComponentPermissionTarget(target6);
  const configuration2 = normalizePermissionConfiguration(supplied), type2 = permissionConfigurationType(target6.Component);
  const supported = type2 === "ApplicationRoles" || type2 === "ListRoles" ? ["Read", "Write", "Manage"] : type2 === "ReportRoles" ? ["Read", "Manage"] : type2 === "LayoutRoles" ? ["Read"] : [];
  function grants(values3, active) {
    if (values3 == null || values3.length > maxPermissionPrincipals || !active && values3.length !== 0)
      permissionArgument("Provide the complete valid role membership for the selected mode.");
    const keys = /* @__PURE__ */ new Set();
    for (const grant2 of values3) {
      if (grant2 == null || !supported.includes(grant2.Role))
        permissionArgument("Unsupported permission role.");
      validatePermissionPrincipal(target6, grant2.Principal);
      const key2 = permissionPrincipalKey(grant2.Principal);
      if (keys.has(key2))
        permissionArgument("An identity can have only one role.");
      keys.add(key2);
      if (grant2.Principal.Kind === "Everyone" && grant2.Role === "Manage")
        permissionArgument("Everyone cannot receive the Manage role.");
    }
  }
  if (configuration2.Type !== type2)
    permissionArgument("Permission configuration does not match the component type.");
  switch (configuration2.Type) {
    case "ApplicationRoles":
      grants(configuration2.DirectGrants, true);
      break;
    case "ListRoles":
      grants(configuration2.DirectGrants, configuration2.BreakInherit);
      break;
    case "ReportRoles":
      grants(configuration2.DirectGrants, configuration2.BreakInherit);
      if (configuration2.Export == null || !["Disabled", "AllViewers", "Selected"].includes(configuration2.Export.Mode))
        permissionArgument("Export configuration is required.");
      members(target6, configuration2.Export.Members, configuration2.Export.Mode === "Selected");
      if (configuration2.Export.Members.some((p) => p.Kind === "Everyone"))
        permissionArgument("Use AllViewers to allow all report viewers to export.");
      break;
    case "LayoutRoles":
      grants(configuration2.DirectGrants, configuration2.IsRestricted);
      break;
    case "WorkflowActions":
      for (const audience2 of [configuration2.Submit, configuration2.ViewApplication]) {
        if (audience2 == null || !["Unrestricted", "Selected"].includes(audience2.Mode))
          permissionArgument("An explicit audience is required.");
        members(target6, audience2.Members, audience2.Mode === "Selected", audience2.Mode === "Selected");
      }
      break;
    case "DeploymentAccess":
      if (!["Application", "Custom"].includes(configuration2.Mode))
        permissionArgument("Unsupported deployment access mode.");
      members(target6, configuration2.Read, configuration2.Mode === "Custom");
      break;
  }
}

// dist/core/domains/permissions/text.js
var whitespace = "[\\u0009-\\u000d\\u0020\\u0085\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]";
var blank = new RegExp(`^${whitespace}*$`);
var trim = new RegExp(`^${whitespace}+|${whitespace}+$`, "g");
function permissionBlank(value) {
  return value == null || blank.test(value);
}
function permissionTrim(value) {
  return value.replace(trim, "");
}

// dist/core/domains/permissions/changes.js
function mergeComponentPermissionChanges(current, changes) {
  const fields2 = Object.keys(changes).filter((key2) => changes[key2] != null);
  function only(...allowed2) {
    if (fields2.length === 0 || fields2.some((field3) => !allowed2.includes(field3)))
      permissionArgument("Supply permission changes supported by the selected component.");
  }
  const effective = changes.BreakInherit ?? ((changes.DirectGrants?.length ?? 0) > 0 ? true : null);
  switch (current.Type) {
    case "ApplicationRoles":
      only("DirectGrants");
      return { ...current, DirectGrants: changes.DirectGrants ?? current.DirectGrants };
    case "ListRoles":
    case "ReportRoles": {
      only("BreakInherit", "DirectGrants", ...current.Type === "ReportRoles" ? ["Export"] : []);
      if (changes.BreakInherit === true && !current.BreakInherit && changes.DirectGrants == null)
        permissionArgument("Provide DirectGrants when breaking permission inheritance.");
      const BreakInherit = effective ?? current.BreakInherit;
      const DirectGrants = changes.BreakInherit === false ? [] : changes.DirectGrants ?? current.DirectGrants ?? null;
      return current.Type === "ReportRoles" ? { ...current, BreakInherit, DirectGrants, Export: changes.Export ?? current.Export } : { ...current, BreakInherit, DirectGrants };
    }
    case "LayoutRoles":
      only("IsRestricted", "DirectGrants");
      if (changes.IsRestricted === true && !current.IsRestricted && changes.DirectGrants == null)
        permissionArgument("Provide DirectGrants when restricting layout access.");
      return { ...current, IsRestricted: changes.IsRestricted ?? current.IsRestricted, DirectGrants: changes.IsRestricted === false ? [] : changes.DirectGrants ?? current.DirectGrants };
    case "WorkflowActions":
      only("Submit", "ViewApplication");
      return { ...current, Submit: changes.Submit ?? current.Submit, ViewApplication: changes.ViewApplication ?? current.ViewApplication };
    case "DeploymentAccess":
      only("Mode", "Read");
      if (changes.Mode === "Custom" && current.Mode !== "Custom" && changes.Read == null)
        permissionArgument("Provide Read members when enabling custom deployment access.");
      if (changes.Mode === "Application" && (changes.Read?.length ?? 0) > 0)
        permissionArgument("Application deployment access cannot have a custom Read list.");
      return { ...current, Mode: changes.Mode ?? current.Mode, Read: changes.Mode === "Application" ? [] : changes.Read ?? current.Read };
    default:
      return permissionArgument("The component has an unsupported permission configuration.");
  }
}
function resolveComponentPermissionToolTarget(scope, input2, metadata2) {
  let id10 = input2.ID;
  if (input2.WorkflowKey != null) {
    if (input2.Component !== "ApprovalForm" || id10 != null || permissionBlank(input2.WorkflowKey))
      permissionArgument("WorkflowKey is only valid for ApprovalForm and cannot be combined with ID.");
    const key2 = permissionTrim(input2.WorkflowKey);
    if (metadata2 == null || metadata2.Key !== key2 || metadata2.WorkflowType !== 2 || metadata2.AppId !== scope.AppID || metadata2.ListSetId !== scope.ListSetID)
      permissionArgument("The approval Workflow is unavailable in the current application.");
    id10 = metadata2.ProcessModelID;
  }
  if (input2.Component === "Application" && id10 == null)
    id10 = scope.ListSetID;
  const target6 = { Component: input2.Component, AppID: scope.AppID, ListSetID: scope.ListSetID, ID: id10, ...input2.ParentListID === void 0 ? {} : { ParentListID: input2.ParentListID } };
  validateComponentPermissionTarget(target6);
  return target6;
}
function sameComponentPermissionTarget(a, b) {
  return a != null && b != null && a.Component === b.Component && a.AppID === b.AppID && a.ListSetID === b.ListSetID && a.ID === b.ID && (a.ParentListID ?? null) === (b.ParentListID ?? null);
}
function validateComponentPermissionSnapshot(requested, snapshot, allowDeploymentRedirect = true) {
  if (snapshot == null || !sameComponentPermissionTarget(snapshot.Target, requested) && !(allowDeploymentRedirect && requested.Component === "CopilotDeployment" && sameComponentPermissionTarget(snapshot.Target, { ...requested, AppID: snapshot.Target.AppID, ListSetID: snapshot.Target.ListSetID })))
    throw new PermissionDataError(allowDeploymentRedirect ? "The permission query returned another component." : "Permission response targets another component.");
  validatePermissionConfiguration(snapshot.Target, snapshot.Configuration);
}
function prepareComponentPermissionChanges(snapshot, changes) {
  const configuration2 = normalizePermissionConfiguration(mergeComponentPermissionChanges(snapshot.Configuration, changes));
  validatePermissionConfiguration(snapshot.Target, configuration2);
  return configuration2;
}
function validatePermissionRootChat(agentType, parentRunId) {
  if (!["AppChatAgent", "DataReportChatAgent"].includes(agentType) || parentRunId != null)
    permissionArgument("Direct component permission tools belong to a supported root Chat.");
}
function validatePermissionDirectSave(agentType, parentRunId, rootMessageId, chatId) {
  validatePermissionRootChat(agentType, parentRunId);
  if (rootMessageId == null || rootMessageId <= 0 || chatId == null || chatId <= 0)
    permissionArgument("Permission changes require an accepted independent Chat request.");
}

// dist/core/domains/permissions/execution.js
var same = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function validatePermissionPreparationContext(context3, writing) {
  object(context3, "context");
  if ("source" in context3) {
    exact(context3, ["source", "planHash"], [], "context");
    requireValue(context3.source === "ApprovedObjectPlan", "PermissionAuthorizationSourceInvalid", "context");
    objectPlanId(context3.planHash);
    return;
  }
  exact(context3, ["agentType", "parentRunId", "rootMessageId", "chatId"], [], "context");
  if (writing)
    validatePermissionDirectSave(context3.agentType, context3.parentRunId, context3.rootMessageId, context3.chatId);
  else
    validatePermissionRootChat(context3.agentType, context3.parentRunId);
}
function checkComponentPermissionExecutionTarget(target6, operation) {
  exact(target6, ["applicationId", "appId", "component", "componentId"], ["parentListId"], "target");
  requireValue(operation === "Update", "PermissionOperationOutsideScope", "operation");
  validateComponentPermissionTarget({ Component: target6.component, AppID: target6.appId, ListSetID: target6.applicationId, ID: target6.componentId, ...target6.parentListId === void 0 ? {} : { ParentListID: target6.parentListId } });
}
function checkedComponentPermissionExecutionInput(value) {
  assertJson(value);
  exact(value, ["objectKind", "operation", "target", "definition", "baseline", "changedPaths", "references", "resources", "declarations", "publication"], [], "input");
  requireValue(value.objectKind === "ComponentPermissions" && same(value.changedPaths, ["/Configuration"]) && same(value.references, []) && same(value.resources, []), "PermissionExecutionInputInvalid", "input");
  checkComponentPermissionExecutionTarget(value.target, value.operation);
  const p = value.definition;
  exact(p, ["formatVersion", "input", "target", "baseline", "configuration", "arguments", "toolHash", "contentHash"], [], "definition");
  const i = p.input;
  exact(i, ["scope", "target", "changes", "baseline", "context"], ["metadata"], "definition.input");
  validatePermissionPreparationContext(i.context, true);
  const requested = resolveComponentPermissionToolTarget(i.scope, i.target, i.metadata);
  validateComponentPermissionSnapshot(requested, p.baseline);
  const actual = { applicationId: p.target.ListSetID, appId: p.target.AppID, component: p.target.Component, componentId: p.target.ID, ...p.target.ParentListID == null ? {} : { parentListId: p.target.ParentListID } };
  requireValue(same(actual, value.target) && same(p.target, p.baseline.Target) && same(value.baseline, p.baseline) && same(p.configuration, prepareComponentPermissionChanges(p.baseline, i.changes)), "PermissionExecutionCandidateMismatch", "candidate");
  sha256(p.toolHash);
  sha256(p.contentHash);
  return deepFreeze(structuredClone(value));
}

// dist/core/graph.js
function validateDirectedAcyclicGraph(graph, errors) {
  const ids = new Set(graph.nodes), adjacency = new Map(graph.nodes.map((id10) => [id10, []]));
  requireValue(ids.size === graph.nodes.length && graph.roots.length > 0, errors.unreachable, errors.path);
  for (const { source: source2, target: target6 } of graph.edges) {
    requireValue(ids.has(source2) && ids.has(target6), errors.unreachable, errors.path);
    adjacency.get(source2).push(target6);
  }
  const visited = /* @__PURE__ */ new Set(), active = /* @__PURE__ */ new Set();
  const visit = (id10) => {
    requireValue(ids.has(id10), errors.unreachable, errors.path);
    requireValue(!active.has(id10), errors.cycle, id10);
    if (visited.has(id10))
      return;
    active.add(id10);
    for (const target6 of adjacency.get(id10))
      visit(target6);
    active.delete(id10);
    visited.add(id10);
  };
  for (const id10 of graph.roots)
    visit(id10);
  requireValue(visited.size === ids.size, errors.unreachable, errors.path);
}
function topologicalOrder(nodes2, dependencies) {
  const keys = new Set(nodes2), incoming = new Map(nodes2.map((key2) => [key2, []]));
  requireValue(keys.size === nodes2.length, "DuplicateGraphNode", "nodes");
  for (const { node: node2, dependency: dependency2 } of dependencies) {
    requireValue(keys.has(node2) && keys.has(dependency2), "UnknownGraphDependency", node2);
    requireValue(!incoming.get(node2).includes(dependency2), "DuplicateGraphDependency", node2);
    incoming.get(node2).push(dependency2);
  }
  const ordered = [], active = /* @__PURE__ */ new Set(), done = /* @__PURE__ */ new Set();
  const visit = (key2) => {
    requireValue(!active.has(key2), "DependencyCycle", key2);
    if (done.has(key2))
      return;
    active.add(key2);
    for (const dependency2 of incoming.get(key2))
      visit(dependency2);
    active.delete(key2);
    done.add(key2);
    ordered.push(key2);
  };
  for (const key2 of nodes2)
    visit(key2);
  return ordered;
}

// dist/contracts/content-digest.js
var constants = Object.freeze([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var rotate = (word, bits) => word >>> bits | word << 32 - bits;
function utf8Bytes(content) {
  const bytes = [];
  for (const character of content) {
    let point = character.codePointAt(0);
    if (point >= 55296 && point <= 57343)
      point = 65533;
    if (point < 128)
      bytes.push(point);
    else if (point < 2048)
      bytes.push(192 | point >>> 6, 128 | point & 63);
    else if (point < 65536)
      bytes.push(224 | point >>> 12, 128 | point >>> 6 & 63, 128 | point & 63);
    else
      bytes.push(240 | point >>> 18, 128 | point >>> 12 & 63, 128 | point >>> 6 & 63, 128 | point & 63);
  }
  return bytes;
}
function contentDigest(content) {
  requireValue(typeof content === "string", "InvalidResourceContent", "content");
  const bytes = utf8Bytes(content);
  const bitLength = BigInt(bytes.length) * 8n;
  bytes.push(128);
  while (bytes.length % 64 !== 56)
    bytes.push(0);
  for (let shift = 56n; shift >= 0n; shift -= 8n)
    bytes.push(Number(bitLength >> shift & 255n));
  const state = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
  const words2 = new Uint32Array(64);
  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      const index2 = offset + i * 4;
      words2[i] = bytes[index2] << 24 | bytes[index2 + 1] << 16 | bytes[index2 + 2] << 8 | bytes[index2 + 3];
    }
    for (let i = 16; i < 64; i++) {
      const x = words2[i - 15], y = words2[i - 2];
      words2[i] = words2[i - 16] + (rotate(x, 7) ^ rotate(x, 18) ^ x >>> 3) + words2[i - 7] + (rotate(y, 17) ^ rotate(y, 19) ^ y >>> 10);
    }
    let [a, b, c, d, e, f, g, h] = state;
    for (let i = 0; i < 64; i++) {
      const first = h + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25)) + (e & f ^ ~e & g) + constants[i] + words2[i];
      const second = (rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22)) + (a & b ^ a & c ^ b & c);
      h = g;
      g = f;
      f = e;
      e = d + first >>> 0;
      d = c;
      c = b;
      b = a;
      a = first + second >>> 0;
    }
    for (const [i, word] of [a, b, c, d, e, f, g, h].entries())
      state[i] = state[i] + word >>> 0;
  }
  return state.map((word) => word.toString(16).padStart(8, "0")).join("");
}

// dist/contracts/fixed-resources.js
function assertResourceReleaseIdentity(value) {
  const lock = exact(value, ["formatVersion", "resourceVersion", "packageSha256", "manifestSha256", "sourceRevision", "sdkVersion", "protocolVersion"], [], "release");
  requireValue(lock.formatVersion === "1.0" && lock.sdkVersion === "0.1.0" && lock.protocolVersion === "1.0" && typeof lock.resourceVersion === "string" && /^(?:uat|production)-[a-f0-9]{64}$/.test(lock.resourceVersion) && typeof lock.sourceRevision === "string" && /^[a-f0-9]{40}$/.test(lock.sourceRevision), "InvalidResourceReleaseLock", "release");
  sha256(lock.packageSha256);
  sha256(lock.manifestSha256);
}
var verifiedText = /* @__PURE__ */ new Map();
var maxUnits = 8 * 1024 * 1024;
var retainedUnits = 0;
function verifyContent(content, hash, path) {
  if (verifiedText.get(hash) === content)
    return;
  requireValue(contentDigest(content) === hash, "ResourceHashMismatch", path);
  if (content.length > maxUnits || verifiedText.has(hash))
    return;
  if (verifiedText.size >= 4096 || retainedUnits + content.length > maxUnits) {
    verifiedText.clear();
    retainedUnits = 0;
  }
  verifiedText.set(hash, content);
  retainedUnits += content.length;
}
function validateResourceContents(resources3) {
  requireValue(Array.isArray(resources3), "InvalidArray", "resources");
  const paths2 = /* @__PURE__ */ new Set();
  for (const resource8 of resources3) {
    exact(resource8, ["relativePath", "content", "contentHash", "kind"], [], "resources");
    requireValue(typeof resource8.content === "string", "InvalidResource", "content");
    sha256(resource8.contentHash);
    requireValue(typeof resource8.relativePath === "string" && /^[a-z][a-z-]*\/.+/.test(resource8.relativePath) && !resource8.relativePath.split("/").some((p) => ["", ".", ".."].includes(p)) && !resource8.relativePath.includes("\\") && !resource8.relativePath.startsWith("resources/"), "InvalidResourcePath", "relativePath");
    requireValue(["Schema", "Sample", "Skill", "BestPractice", "Prompt", "Default", "Sdk", "Timezone"].includes(resource8.kind), "InvalidResourceKind", "kind");
    requireValue(!paths2.has(resource8.relativePath), "DuplicateFixedResource", resource8.relativePath);
    paths2.add(resource8.relativePath);
    verifyContent(resource8.content, resource8.contentHash, resource8.relativePath);
  }
}
function requireFixedResource(resources3, path, kind3) {
  return requireFixedResources(resources3, [[path, kind3]]).get(path);
}
function requireFixedResources(resources3, required3) {
  validateResourceContents(resources3);
  const selected = /* @__PURE__ */ new Map();
  for (const [path, kind3] of required3) {
    const resource8 = resources3.find((r) => r.relativePath === path);
    requireValue(resource8, "MissingFixedResource", path);
    requireValue(resource8.kind === kind3, "FixedResourceKindMismatch", path);
    selected.set(path, resource8);
  }
  return selected;
}

// dist/core/json-schema.js
var import_ajv = __toESM(require_ajv());
var import__ = __toESM(require__());
var import__2 = __toESM(require__2());
var import_ajv_formats = __toESM(require_dist());

// node_modules/ajv/dist/refs/json-schema-draft-06.json
var json_schema_draft_06_default = {
  $schema: "http://json-schema.org/draft-06/schema#",
  $id: "http://json-schema.org/draft-06/schema#",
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
    title: {
      type: "string"
    },
    description: {
      type: "string"
    },
    default: {},
    examples: {
      type: "array",
      items: {}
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
      default: {}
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
      default: {}
    },
    dependencies: {
      type: "object",
      additionalProperties: {
        anyOf: [{ $ref: "#" }, { $ref: "#/definitions/stringArray" }]
      }
    },
    propertyNames: { $ref: "#" },
    const: {},
    enum: {
      type: "array",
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
    allOf: { $ref: "#/definitions/schemaArray" },
    anyOf: { $ref: "#/definitions/schemaArray" },
    oneOf: { $ref: "#/definitions/schemaArray" },
    not: { $ref: "#" }
  },
  default: {}
};

// dist/core/json-schema-diagnostics.js
var import_fast_uri = __toESM(require_fast_uri());

// dist/core/json-schema-value.js
var numberTokens = /* @__PURE__ */ new WeakMap();
var properties = /* @__PURE__ */ new WeakMap();
var rawElements = /* @__PURE__ */ new WeakMap();
var stringElements = /* @__PURE__ */ new WeakMap();
var NativeString = class {
  constructor(element14) {
    stringElements.set(this, element14);
    Object.defineProperty(this, Symbol.toPrimitive, { value: () => element14.getString() });
  }
};
var nativeIsString = (value) => typeof value === "string" || value !== null && typeof value === "object" && stringElements.has(value);
var NativeNumber = class {
  constructor(text35) {
    numberTokens.set(this, text35);
  }
};
var nativeNumber = (value) => typeof value === "number" || value !== null && typeof value === "object" && numberTokens.has(value);
var nativeRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && !nativeNumber(value) && !nativeIsString(value);
var nativeNumberText = (value) => typeof value === "number" ? JSON.stringify(value) : numberTokens.get(value);
var nativeEntries = (value) => properties.has(value) ? properties.get(value).map(([name, child2]) => [name, child2]) : Object.entries(value);
var nativeKeys = (value) => nativeEntries(value).map(([key2]) => key2);
var nativePropertyCount = (value) => properties.has(value) ? properties.get(value).length : Object.keys(value).length;
var nativeHasOwn = (value, name) => rawElements.has(value) ? rawElements.get(value).tryGetProperty(name) !== void 0 : Object.hasOwn(value, name);
function nativeFirstProperty(value, name) {
  for (const entry of properties.get(value) ?? Object.entries(value))
    if (entry[0] === name)
      return entry[1];
  return void 0;
}
function nativeProperty(value, name) {
  if (rawElements.has(value) && !rawElements.get(value).tryGetProperty(name))
    return void 0;
  return value[name];
}
function rawValue(node2, element14) {
  if (typeof node2 === "string")
    return new NativeString(element14);
  if (node2 === null || typeof node2 !== "object")
    return node2;
  if (Array.isArray(node2)) {
    const children4 = [...element14.enumerateArray()];
    return node2.map((child2, index2) => rawValue(child2, children4[index2]));
  }
  if ("number" in node2)
    return new NativeNumber(node2.number);
  const children3 = [...element14.enumerateObject()];
  const entries2 = node2.properties.map(([name, child2], index2) => [name, rawValue(child2, children3[index2].value)]);
  const value = Object.fromEntries(entries2);
  const lazyEntries = entries2.map((entry, index2) => {
    const lazy = [...entry];
    Object.defineProperty(lazy, "0", { get: () => children3[index2].name });
    return lazy;
  });
  properties.set(value, lazyEntries);
  rawElements.set(value, element14);
  return value;
}
function readNativeValue(text35) {
  validateNativeJsonText(text35);
  return rawValue(parseNativeJson(text35), new NativeJsonElement(text35));
}
function nativeString(value) {
  if (typeof value !== "string")
    return stringElements.get(value).getString();
  materializeProviderJson(value);
  return value;
}
function nativeValueText(value) {
  if (nativeNumber(value))
    return nativeNumberText(value);
  if (Array.isArray(value))
    return "[" + value.map(nativeValueText).join(",") + "]";
  if (nativeRecord(value))
    return "{" + nativeEntries(value).map(([key2, child2]) => nativeValueText(key2) + ":" + nativeValueText(child2)).join(",") + "}";
  if (nativeIsString(value))
    return serializeProviderJsonNode(nativeString(value));
  return value === null ? "null" : value ? "true" : "false";
}
function cloneNativeValue(value) {
  if (typeof value === "number")
    return value;
  if (nativeNumber(value))
    return new NativeNumber(nativeNumberText(value));
  if (nativeIsString(value))
    return typeof value === "string" ? value : new NativeString(stringElements.get(value).clone());
  if (Array.isArray(value))
    return value.map(cloneNativeValue);
  if (!nativeRecord(value))
    return value;
  if (rawElements.has(value))
    return readNativeValue(rawElements.get(value).getRawText());
  const entries2 = nativeEntries(value).map(([key2, child2]) => [key2, cloneNativeValue(child2)]);
  const result2 = Object.fromEntries(entries2);
  properties.set(result2, entries2);
  return result2;
}
function exponent(text35) {
  let value = 0;
  for (const digit4 of text35.replace(/^[+-]/, ""))
    value = value * 10 + Number(digit4) | 0;
  return text35.startsWith("-") ? -value | 0 : value;
}
function normalized(text35) {
  const negative = text35.startsWith("-"), parts2 = text35.replace(/^-/, "").split(/[eE]/);
  const mantissa = parts2[0], point = mantissa.indexOf("."), digits2 = mantissa.replace(".", "");
  const first = digits2.search(/[1-9]/);
  if (first < 0)
    return { negative: false, digits: "", exponent: 0 };
  return {
    negative,
    digits: digits2.slice(first).replace(/0+$/, ""),
    exponent: (point < 0 ? digits2.length : point) - first - 1 + exponent(parts2[1] ?? "0") | 0
  };
}
function nativeNumberCompare(a, b) {
  const left = normalized(nativeNumberText(a)), right = normalized(nativeNumberText(b));
  if (!left.digits && !right.digits)
    return 0;
  if (!left.digits)
    return right.negative ? 1 : -1;
  if (!right.digits)
    return left.negative ? -1 : 1;
  if (left.negative !== right.negative)
    return left.negative ? -1 : 1;
  const sign = left.negative ? -1 : 1;
  if (left.exponent !== right.exponent)
    return (left.exponent > right.exponent ? 1 : -1) * sign;
  return (left.digits > right.digits ? 1 : left.digits < right.digits ? -1 : 0) * sign;
}
function nativeIsInteger(value) {
  const text35 = nativeNumberText(value), parts2 = text35.split(/[eE]/), mantissa = parts2[0], exp = exponent(parts2[1] ?? "0");
  const point = mantissa.indexOf(".");
  if (point < 0)
    return exp >= 0;
  if (exp >= mantissa.length - point - 1)
    return true;
  const start = Math.max(point + 1, point + 1 + exp | 0);
  return /^0*$/.test(mantissa.slice(start));
}
function modularPower(base, power, modulus) {
  let result2 = 1n;
  while (power > 0) {
    if (power % 2)
      result2 = result2 * base % modulus;
    base = base * base % modulus;
    power = Math.floor(power / 2);
  }
  return result2;
}
function nativeDivides(value, divisor) {
  const a = normalized(nativeNumberText(value)), b = normalized(nativeNumberText(divisor));
  if (!b.digits)
    return false;
  if (!a.digits)
    return true;
  const shift = b.digits.length - 1 - b.exponent - (a.digits.length - 1 - a.exponent) | 0;
  if (shift < 0)
    return false;
  const modulus = BigInt(b.digits);
  return BigInt(a.digits) * modularPower(10n, shift, modulus) % modulus === 0n;
}
function nativeCounter(value) {
  const numeric = Number(nativeNumberText(value));
  if (numeric >= 9223372036854776e3)
    return 9223372036854775807n;
  if (numeric <= -9223372036854776e3)
    return -9223372036854775808n;
  return BigInt(Math.trunc(numeric));
}
var NativeNumberValueError = class extends Error {
  exceptionType = "FormatException";
  nativeMessage = this.message;
  constructor() {
    super("One of the identified items was in an invalid format.");
  }
};
function decimal(value) {
  const text35 = nativeNumberText(value), parts2 = text35.replace(/^-/, "").split(/[eE]/), mantissa = parts2[0];
  const point = mantissa.indexOf("."), digits2 = mantissa.replace(".", "").replace(/^0+/, "") || "0";
  if (digits2 === "0")
    return 0n;
  const exp = BigInt(parts2[1] ?? "0") - BigInt(point < 0 ? 0 : mantissa.length - point - 1);
  const magnitude = BigInt(digits2.length) + exp;
  if (magnitude > 29n)
    throw new NativeNumberValueError();
  if (magnitude < -28n)
    return 0n;
  const maximum = 79228162514264337593543950335n;
  const [integral, fractional = ""] = mantissa.split(".");
  const hasNonZeroTail = /[1-9]/.test((integral.replace(/^0+/, "") + fractional).slice(29));
  for (let scale = Math.min(28, Math.max(0, Number(-exp))); scale >= 0; scale--) {
    const shift = exp + BigInt(scale);
    let coefficient;
    if (shift >= 0)
      coefficient = BigInt(digits2) * 10n ** shift;
    else {
      const divisor = 10n ** -shift, raw3 = BigInt(digits2), remainder = raw3 % divisor;
      coefficient = raw3 / divisor;
      if (remainder * 2n > divisor || remainder * 2n === divisor && (coefficient % 2n === 1n || hasNonZeroTail))
        coefficient++;
    }
    if (coefficient <= maximum)
      return coefficient * 10n ** BigInt(28 - scale) * (text35.startsWith("-") ? -1n : 1n);
  }
  throw new NativeNumberValueError();
}
function nativeEquivalent(a, b) {
  if (nativeNumber(a) || nativeNumber(b))
    return nativeNumber(a) && nativeNumber(b) && decimal(a) === decimal(b);
  if (Array.isArray(a) || Array.isArray(b))
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((value, i) => nativeEquivalent(value, b[i]));
  if (nativeRecord(a) || nativeRecord(b)) {
    if (!nativeRecord(a) || !nativeRecord(b))
      return false;
    if (nativePropertyCount(a) !== nativePropertyCount(b))
      return false;
    const left = nativeEntries(a), right = nativeEntries(b);
    const groups = /* @__PURE__ */ new Map();
    for (const [key2, value] of [...left, ...right])
      groups.set(key2, [...groups.get(key2) ?? [], value]);
    return [...groups.values()].every((group2) => group2.length === 2 && nativeEquivalent(group2[0], group2[1]));
  }
  if (nativeIsString(a) || nativeIsString(b))
    return nativeIsString(a) && nativeIsString(b) && nativeString(a) === nativeString(b);
  if (typeof a !== typeof b || a === null || b === null)
    return a === b;
  return a === b;
}
function equalityBucket(value) {
  if (nativeRecord(value))
    return "{" + nativeEntries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([key2, child2]) => JSON.stringify(key2) + ":" + equalityBucket(child2)).join(",") + "}";
  if (Array.isArray(value))
    return "[" + value.map(equalityBucket).join(",") + "]";
  return nativeValueText(value);
}
function nativeDuplicates(items) {
  const seen = /* @__PURE__ */ new Map(), result2 = [];
  for (const [index2, value] of items.entries()) {
    const key2 = nativeNumber(value) ? "decimal:" + decimal(value) : equalityBucket(value);
    const entries2 = seen.get(key2) ?? [], match = entries2.find((entry) => nativeEquivalent(entry.value, value));
    if (match)
      result2.push(`(${match.index},${index2})`);
    else {
      entries2.push({ value, index: index2 });
      seen.set(key2, entries2);
    }
  }
  return result2;
}

// dist/core/json-schema-errors.js
var NativeSchemaBuildError = class extends ProtocolError {
  nativeMessage;
  exceptionType;
  constructor(code, path, nativeMessage, exceptionType = "JsonSchemaException") {
    super(code, path);
    this.nativeMessage = nativeMessage;
    this.exceptionType = exceptionType;
  }
};

// dist/core/json-schema-unicode.js
var nativeUnicodeRanges = { "Cc": [[0, 31], [127, 159]], "Zs": [[32, 32], [160, 160], [5760, 5760], [8192, 8202], [8239, 8239], [8287, 8287], [12288, 12288]], "Po": [[33, 35], [37, 39], [42, 42], [44, 44], [46, 47], [58, 59], [63, 64], [92, 92], [161, 161], [167, 167], [182, 183], [191, 191], [894, 894], [903, 903], [1370, 1375], [1417, 1417], [1472, 1472], [1475, 1475], [1478, 1478], [1523, 1524], [1545, 1546], [1548, 1549], [1563, 1563], [1565, 1567], [1642, 1645], [1748, 1748], [1792, 1805], [2039, 2041], [2096, 2110], [2142, 2142], [2404, 2405], [2416, 2416], [2557, 2557], [2678, 2678], [2800, 2800], [3191, 3191], [3204, 3204], [3572, 3572], [3663, 3663], [3674, 3675], [3844, 3858], [3860, 3860], [3973, 3973], [4048, 4052], [4057, 4058], [4170, 4175], [4347, 4347], [4960, 4968], [5742, 5742], [5867, 5869], [5941, 5942], [6100, 6102], [6104, 6106], [6144, 6149], [6151, 6154], [6468, 6469], [6686, 6687], [6816, 6822], [6824, 6829], [7002, 7008], [7037, 7038], [7164, 7167], [7227, 7231], [7294, 7295], [7360, 7367], [7379, 7379], [8214, 8215], [8224, 8231], [8240, 8248], [8251, 8254], [8257, 8259], [8263, 8273], [8275, 8275], [8277, 8286], [11513, 11516], [11518, 11519], [11632, 11632], [11776, 11777], [11782, 11784], [11787, 11787], [11790, 11798], [11800, 11801], [11803, 11803], [11806, 11807], [11818, 11822], [11824, 11833], [11836, 11839], [11841, 11841], [11843, 11855], [11858, 11860], [12289, 12291], [12349, 12349], [12539, 12539], [42238, 42239], [42509, 42511], [42611, 42611], [42622, 42622], [42738, 42743], [43124, 43127], [43214, 43215], [43256, 43258], [43260, 43260], [43310, 43311], [43359, 43359], [43457, 43469], [43486, 43487], [43612, 43615], [43742, 43743], [43760, 43761], [44011, 44011], [65040, 65046], [65049, 65049], [65072, 65072], [65093, 65094], [65097, 65100], [65104, 65106], [65108, 65111], [65119, 65121], [65128, 65128], [65130, 65131], [65281, 65283], [65285, 65287], [65290, 65290], [65292, 65292], [65294, 65295], [65306, 65307], [65311, 65312], [65340, 65340], [65377, 65377], [65380, 65381]], "Sc": [[36, 36], [162, 165], [1423, 1423], [1547, 1547], [2046, 2047], [2546, 2547], [2555, 2555], [2801, 2801], [3065, 3065], [3647, 3647], [6107, 6107], [8352, 8384], [43064, 43064], [65020, 65020], [65129, 65129], [65284, 65284], [65504, 65505], [65509, 65510]], "Ps": [[40, 40], [91, 91], [123, 123], [3898, 3898], [3900, 3900], [5787, 5787], [8218, 8218], [8222, 8222], [8261, 8261], [8317, 8317], [8333, 8333], [8968, 8968], [8970, 8970], [9001, 9001], [10088, 10088], [10090, 10090], [10092, 10092], [10094, 10094], [10096, 10096], [10098, 10098], [10100, 10100], [10181, 10181], [10214, 10214], [10216, 10216], [10218, 10218], [10220, 10220], [10222, 10222], [10627, 10627], [10629, 10629], [10631, 10631], [10633, 10633], [10635, 10635], [10637, 10637], [10639, 10639], [10641, 10641], [10643, 10643], [10645, 10645], [10647, 10647], [10712, 10712], [10714, 10714], [10748, 10748], [11810, 11810], [11812, 11812], [11814, 11814], [11816, 11816], [11842, 11842], [11861, 11861], [11863, 11863], [11865, 11865], [11867, 11867], [12296, 12296], [12298, 12298], [12300, 12300], [12302, 12302], [12304, 12304], [12308, 12308], [12310, 12310], [12312, 12312], [12314, 12314], [12317, 12317], [64831, 64831], [65047, 65047], [65077, 65077], [65079, 65079], [65081, 65081], [65083, 65083], [65085, 65085], [65087, 65087], [65089, 65089], [65091, 65091], [65095, 65095], [65113, 65113], [65115, 65115], [65117, 65117], [65288, 65288], [65339, 65339], [65371, 65371], [65375, 65375], [65378, 65378]], "Pe": [[41, 41], [93, 93], [125, 125], [3899, 3899], [3901, 3901], [5788, 5788], [8262, 8262], [8318, 8318], [8334, 8334], [8969, 8969], [8971, 8971], [9002, 9002], [10089, 10089], [10091, 10091], [10093, 10093], [10095, 10095], [10097, 10097], [10099, 10099], [10101, 10101], [10182, 10182], [10215, 10215], [10217, 10217], [10219, 10219], [10221, 10221], [10223, 10223], [10628, 10628], [10630, 10630], [10632, 10632], [10634, 10634], [10636, 10636], [10638, 10638], [10640, 10640], [10642, 10642], [10644, 10644], [10646, 10646], [10648, 10648], [10713, 10713], [10715, 10715], [10749, 10749], [11811, 11811], [11813, 11813], [11815, 11815], [11817, 11817], [11862, 11862], [11864, 11864], [11866, 11866], [11868, 11868], [12297, 12297], [12299, 12299], [12301, 12301], [12303, 12303], [12305, 12305], [12309, 12309], [12311, 12311], [12313, 12313], [12315, 12315], [12318, 12319], [64830, 64830], [65048, 65048], [65078, 65078], [65080, 65080], [65082, 65082], [65084, 65084], [65086, 65086], [65088, 65088], [65090, 65090], [65092, 65092], [65096, 65096], [65114, 65114], [65116, 65116], [65118, 65118], [65289, 65289], [65341, 65341], [65373, 65373], [65376, 65376], [65379, 65379]], "Sm": [[43, 43], [60, 62], [124, 124], [126, 126], [172, 172], [177, 177], [215, 215], [247, 247], [1014, 1014], [1542, 1544], [8260, 8260], [8274, 8274], [8314, 8316], [8330, 8332], [8472, 8472], [8512, 8516], [8523, 8523], [8592, 8596], [8602, 8603], [8608, 8608], [8611, 8611], [8614, 8614], [8622, 8622], [8654, 8655], [8658, 8658], [8660, 8660], [8692, 8959], [8992, 8993], [9084, 9084], [9115, 9139], [9180, 9185], [9655, 9655], [9665, 9665], [9720, 9727], [9839, 9839], [10176, 10180], [10183, 10213], [10224, 10239], [10496, 10626], [10649, 10711], [10716, 10747], [10750, 11007], [11056, 11076], [11079, 11084], [64297, 64297], [65122, 65122], [65124, 65126], [65291, 65291], [65308, 65310], [65372, 65372], [65374, 65374], [65506, 65506], [65513, 65516]], "Pd": [[45, 45], [1418, 1418], [1470, 1470], [5120, 5120], [6150, 6150], [8208, 8213], [11799, 11799], [11802, 11802], [11834, 11835], [11840, 11840], [11869, 11869], [12316, 12316], [12336, 12336], [12448, 12448], [65073, 65074], [65112, 65112], [65123, 65123], [65293, 65293]], "Nd": [[48, 57], [1632, 1641], [1776, 1785], [1984, 1993], [2406, 2415], [2534, 2543], [2662, 2671], [2790, 2799], [2918, 2927], [3046, 3055], [3174, 3183], [3302, 3311], [3430, 3439], [3558, 3567], [3664, 3673], [3792, 3801], [3872, 3881], [4160, 4169], [4240, 4249], [6112, 6121], [6160, 6169], [6470, 6479], [6608, 6617], [6784, 6793], [6800, 6809], [6992, 7001], [7088, 7097], [7232, 7241], [7248, 7257], [42528, 42537], [43216, 43225], [43264, 43273], [43472, 43481], [43504, 43513], [43600, 43609], [44016, 44025], [65296, 65305]], "Lu": [[65, 90], [192, 214], [216, 222], [256, 256], [258, 258], [260, 260], [262, 262], [264, 264], [266, 266], [268, 268], [270, 270], [272, 272], [274, 274], [276, 276], [278, 278], [280, 280], [282, 282], [284, 284], [286, 286], [288, 288], [290, 290], [292, 292], [294, 294], [296, 296], [298, 298], [300, 300], [302, 302], [304, 304], [306, 306], [308, 308], [310, 310], [313, 313], [315, 315], [317, 317], [319, 319], [321, 321], [323, 323], [325, 325], [327, 327], [330, 330], [332, 332], [334, 334], [336, 336], [338, 338], [340, 340], [342, 342], [344, 344], [346, 346], [348, 348], [350, 350], [352, 352], [354, 354], [356, 356], [358, 358], [360, 360], [362, 362], [364, 364], [366, 366], [368, 368], [370, 370], [372, 372], [374, 374], [376, 377], [379, 379], [381, 381], [385, 386], [388, 388], [390, 391], [393, 395], [398, 401], [403, 404], [406, 408], [412, 413], [415, 416], [418, 418], [420, 420], [422, 423], [425, 425], [428, 428], [430, 431], [433, 435], [437, 437], [439, 440], [444, 444], [452, 452], [455, 455], [458, 458], [461, 461], [463, 463], [465, 465], [467, 467], [469, 469], [471, 471], [473, 473], [475, 475], [478, 478], [480, 480], [482, 482], [484, 484], [486, 486], [488, 488], [490, 490], [492, 492], [494, 494], [497, 497], [500, 500], [502, 504], [506, 506], [508, 508], [510, 510], [512, 512], [514, 514], [516, 516], [518, 518], [520, 520], [522, 522], [524, 524], [526, 526], [528, 528], [530, 530], [532, 532], [534, 534], [536, 536], [538, 538], [540, 540], [542, 542], [544, 544], [546, 546], [548, 548], [550, 550], [552, 552], [554, 554], [556, 556], [558, 558], [560, 560], [562, 562], [570, 571], [573, 574], [577, 577], [579, 582], [584, 584], [586, 586], [588, 588], [590, 590], [880, 880], [882, 882], [886, 886], [895, 895], [902, 902], [904, 906], [908, 908], [910, 911], [913, 929], [931, 939], [975, 975], [978, 980], [984, 984], [986, 986], [988, 988], [990, 990], [992, 992], [994, 994], [996, 996], [998, 998], [1e3, 1e3], [1002, 1002], [1004, 1004], [1006, 1006], [1012, 1012], [1015, 1015], [1017, 1018], [1021, 1071], [1120, 1120], [1122, 1122], [1124, 1124], [1126, 1126], [1128, 1128], [1130, 1130], [1132, 1132], [1134, 1134], [1136, 1136], [1138, 1138], [1140, 1140], [1142, 1142], [1144, 1144], [1146, 1146], [1148, 1148], [1150, 1150], [1152, 1152], [1162, 1162], [1164, 1164], [1166, 1166], [1168, 1168], [1170, 1170], [1172, 1172], [1174, 1174], [1176, 1176], [1178, 1178], [1180, 1180], [1182, 1182], [1184, 1184], [1186, 1186], [1188, 1188], [1190, 1190], [1192, 1192], [1194, 1194], [1196, 1196], [1198, 1198], [1200, 1200], [1202, 1202], [1204, 1204], [1206, 1206], [1208, 1208], [1210, 1210], [1212, 1212], [1214, 1214], [1216, 1217], [1219, 1219], [1221, 1221], [1223, 1223], [1225, 1225], [1227, 1227], [1229, 1229], [1232, 1232], [1234, 1234], [1236, 1236], [1238, 1238], [1240, 1240], [1242, 1242], [1244, 1244], [1246, 1246], [1248, 1248], [1250, 1250], [1252, 1252], [1254, 1254], [1256, 1256], [1258, 1258], [1260, 1260], [1262, 1262], [1264, 1264], [1266, 1266], [1268, 1268], [1270, 1270], [1272, 1272], [1274, 1274], [1276, 1276], [1278, 1278], [1280, 1280], [1282, 1282], [1284, 1284], [1286, 1286], [1288, 1288], [1290, 1290], [1292, 1292], [1294, 1294], [1296, 1296], [1298, 1298], [1300, 1300], [1302, 1302], [1304, 1304], [1306, 1306], [1308, 1308], [1310, 1310], [1312, 1312], [1314, 1314], [1316, 1316], [1318, 1318], [1320, 1320], [1322, 1322], [1324, 1324], [1326, 1326], [1329, 1366], [4256, 4293], [4295, 4295], [4301, 4301], [5024, 5109], [7312, 7354], [7357, 7359], [7680, 7680], [7682, 7682], [7684, 7684], [7686, 7686], [7688, 7688], [7690, 7690], [7692, 7692], [7694, 7694], [7696, 7696], [7698, 7698], [7700, 7700], [7702, 7702], [7704, 7704], [7706, 7706], [7708, 7708], [7710, 7710], [7712, 7712], [7714, 7714], [7716, 7716], [7718, 7718], [7720, 7720], [7722, 7722], [7724, 7724], [7726, 7726], [7728, 7728], [7730, 7730], [7732, 7732], [7734, 7734], [7736, 7736], [7738, 7738], [7740, 7740], [7742, 7742], [7744, 7744], [7746, 7746], [7748, 7748], [7750, 7750], [7752, 7752], [7754, 7754], [7756, 7756], [7758, 7758], [7760, 7760], [7762, 7762], [7764, 7764], [7766, 7766], [7768, 7768], [7770, 7770], [7772, 7772], [7774, 7774], [7776, 7776], [7778, 7778], [7780, 7780], [7782, 7782], [7784, 7784], [7786, 7786], [7788, 7788], [7790, 7790], [7792, 7792], [7794, 7794], [7796, 7796], [7798, 7798], [7800, 7800], [7802, 7802], [7804, 7804], [7806, 7806], [7808, 7808], [7810, 7810], [7812, 7812], [7814, 7814], [7816, 7816], [7818, 7818], [7820, 7820], [7822, 7822], [7824, 7824], [7826, 7826], [7828, 7828], [7838, 7838], [7840, 7840], [7842, 7842], [7844, 7844], [7846, 7846], [7848, 7848], [7850, 7850], [7852, 7852], [7854, 7854], [7856, 7856], [7858, 7858], [7860, 7860], [7862, 7862], [7864, 7864], [7866, 7866], [7868, 7868], [7870, 7870], [7872, 7872], [7874, 7874], [7876, 7876], [7878, 7878], [7880, 7880], [7882, 7882], [7884, 7884], [7886, 7886], [7888, 7888], [7890, 7890], [7892, 7892], [7894, 7894], [7896, 7896], [7898, 7898], [7900, 7900], [7902, 7902], [7904, 7904], [7906, 7906], [7908, 7908], [7910, 7910], [7912, 7912], [7914, 7914], [7916, 7916], [7918, 7918], [7920, 7920], [7922, 7922], [7924, 7924], [7926, 7926], [7928, 7928], [7930, 7930], [7932, 7932], [7934, 7934], [7944, 7951], [7960, 7965], [7976, 7983], [7992, 7999], [8008, 8013], [8025, 8025], [8027, 8027], [8029, 8029], [8031, 8031], [8040, 8047], [8120, 8123], [8136, 8139], [8152, 8155], [8168, 8172], [8184, 8187], [8450, 8450], [8455, 8455], [8459, 8461], [8464, 8466], [8469, 8469], [8473, 8477], [8484, 8484], [8486, 8486], [8488, 8488], [8490, 8493], [8496, 8499], [8510, 8511], [8517, 8517], [8579, 8579], [11264, 11311], [11360, 11360], [11362, 11364], [11367, 11367], [11369, 11369], [11371, 11371], [11373, 11376], [11378, 11378], [11381, 11381], [11390, 11392], [11394, 11394], [11396, 11396], [11398, 11398], [11400, 11400], [11402, 11402], [11404, 11404], [11406, 11406], [11408, 11408], [11410, 11410], [11412, 11412], [11414, 11414], [11416, 11416], [11418, 11418], [11420, 11420], [11422, 11422], [11424, 11424], [11426, 11426], [11428, 11428], [11430, 11430], [11432, 11432], [11434, 11434], [11436, 11436], [11438, 11438], [11440, 11440], [11442, 11442], [11444, 11444], [11446, 11446], [11448, 11448], [11450, 11450], [11452, 11452], [11454, 11454], [11456, 11456], [11458, 11458], [11460, 11460], [11462, 11462], [11464, 11464], [11466, 11466], [11468, 11468], [11470, 11470], [11472, 11472], [11474, 11474], [11476, 11476], [11478, 11478], [11480, 11480], [11482, 11482], [11484, 11484], [11486, 11486], [11488, 11488], [11490, 11490], [11499, 11499], [11501, 11501], [11506, 11506], [42560, 42560], [42562, 42562], [42564, 42564], [42566, 42566], [42568, 42568], [42570, 42570], [42572, 42572], [42574, 42574], [42576, 42576], [42578, 42578], [42580, 42580], [42582, 42582], [42584, 42584], [42586, 42586], [42588, 42588], [42590, 42590], [42592, 42592], [42594, 42594], [42596, 42596], [42598, 42598], [42600, 42600], [42602, 42602], [42604, 42604], [42624, 42624], [42626, 42626], [42628, 42628], [42630, 42630], [42632, 42632], [42634, 42634], [42636, 42636], [42638, 42638], [42640, 42640], [42642, 42642], [42644, 42644], [42646, 42646], [42648, 42648], [42650, 42650], [42786, 42786], [42788, 42788], [42790, 42790], [42792, 42792], [42794, 42794], [42796, 42796], [42798, 42798], [42802, 42802], [42804, 42804], [42806, 42806], [42808, 42808], [42810, 42810], [42812, 42812], [42814, 42814], [42816, 42816], [42818, 42818], [42820, 42820], [42822, 42822], [42824, 42824], [42826, 42826], [42828, 42828], [42830, 42830], [42832, 42832], [42834, 42834], [42836, 42836], [42838, 42838], [42840, 42840], [42842, 42842], [42844, 42844], [42846, 42846], [42848, 42848], [42850, 42850], [42852, 42852], [42854, 42854], [42856, 42856], [42858, 42858], [42860, 42860], [42862, 42862], [42873, 42873], [42875, 42875], [42877, 42878], [42880, 42880], [42882, 42882], [42884, 42884], [42886, 42886], [42891, 42891], [42893, 42893], [42896, 42896], [42898, 42898], [42902, 42902], [42904, 42904], [42906, 42906], [42908, 42908], [42910, 42910], [42912, 42912], [42914, 42914], [42916, 42916], [42918, 42918], [42920, 42920], [42922, 42926], [42928, 42932], [42934, 42934], [42936, 42936], [42938, 42938], [42940, 42940], [42942, 42942], [42944, 42944], [42946, 42946], [42948, 42951], [42953, 42953], [42960, 42960], [42966, 42966], [42968, 42968], [42997, 42997], [65313, 65338]], "Sk": [[94, 94], [96, 96], [168, 168], [175, 175], [180, 180], [184, 184], [706, 709], [722, 735], [741, 747], [749, 749], [751, 767], [885, 885], [900, 901], [2184, 2184], [8125, 8125], [8127, 8129], [8141, 8143], [8157, 8159], [8173, 8175], [8189, 8190], [12443, 12444], [42752, 42774], [42784, 42785], [42889, 42890], [43867, 43867], [43882, 43883], [64434, 64450], [65342, 65342], [65344, 65344], [65507, 65507]], "Pc": [[95, 95], [8255, 8256], [8276, 8276], [65075, 65076], [65101, 65103], [65343, 65343]], "Ll": [[97, 122], [181, 181], [223, 246], [248, 255], [257, 257], [259, 259], [261, 261], [263, 263], [265, 265], [267, 267], [269, 269], [271, 271], [273, 273], [275, 275], [277, 277], [279, 279], [281, 281], [283, 283], [285, 285], [287, 287], [289, 289], [291, 291], [293, 293], [295, 295], [297, 297], [299, 299], [301, 301], [303, 303], [305, 305], [307, 307], [309, 309], [311, 312], [314, 314], [316, 316], [318, 318], [320, 320], [322, 322], [324, 324], [326, 326], [328, 329], [331, 331], [333, 333], [335, 335], [337, 337], [339, 339], [341, 341], [343, 343], [345, 345], [347, 347], [349, 349], [351, 351], [353, 353], [355, 355], [357, 357], [359, 359], [361, 361], [363, 363], [365, 365], [367, 367], [369, 369], [371, 371], [373, 373], [375, 375], [378, 378], [380, 380], [382, 384], [387, 387], [389, 389], [392, 392], [396, 397], [402, 402], [405, 405], [409, 411], [414, 414], [417, 417], [419, 419], [421, 421], [424, 424], [426, 427], [429, 429], [432, 432], [436, 436], [438, 438], [441, 442], [445, 447], [454, 454], [457, 457], [460, 460], [462, 462], [464, 464], [466, 466], [468, 468], [470, 470], [472, 472], [474, 474], [476, 477], [479, 479], [481, 481], [483, 483], [485, 485], [487, 487], [489, 489], [491, 491], [493, 493], [495, 496], [499, 499], [501, 501], [505, 505], [507, 507], [509, 509], [511, 511], [513, 513], [515, 515], [517, 517], [519, 519], [521, 521], [523, 523], [525, 525], [527, 527], [529, 529], [531, 531], [533, 533], [535, 535], [537, 537], [539, 539], [541, 541], [543, 543], [545, 545], [547, 547], [549, 549], [551, 551], [553, 553], [555, 555], [557, 557], [559, 559], [561, 561], [563, 569], [572, 572], [575, 576], [578, 578], [583, 583], [585, 585], [587, 587], [589, 589], [591, 659], [661, 687], [881, 881], [883, 883], [887, 887], [891, 893], [912, 912], [940, 974], [976, 977], [981, 983], [985, 985], [987, 987], [989, 989], [991, 991], [993, 993], [995, 995], [997, 997], [999, 999], [1001, 1001], [1003, 1003], [1005, 1005], [1007, 1011], [1013, 1013], [1016, 1016], [1019, 1020], [1072, 1119], [1121, 1121], [1123, 1123], [1125, 1125], [1127, 1127], [1129, 1129], [1131, 1131], [1133, 1133], [1135, 1135], [1137, 1137], [1139, 1139], [1141, 1141], [1143, 1143], [1145, 1145], [1147, 1147], [1149, 1149], [1151, 1151], [1153, 1153], [1163, 1163], [1165, 1165], [1167, 1167], [1169, 1169], [1171, 1171], [1173, 1173], [1175, 1175], [1177, 1177], [1179, 1179], [1181, 1181], [1183, 1183], [1185, 1185], [1187, 1187], [1189, 1189], [1191, 1191], [1193, 1193], [1195, 1195], [1197, 1197], [1199, 1199], [1201, 1201], [1203, 1203], [1205, 1205], [1207, 1207], [1209, 1209], [1211, 1211], [1213, 1213], [1215, 1215], [1218, 1218], [1220, 1220], [1222, 1222], [1224, 1224], [1226, 1226], [1228, 1228], [1230, 1231], [1233, 1233], [1235, 1235], [1237, 1237], [1239, 1239], [1241, 1241], [1243, 1243], [1245, 1245], [1247, 1247], [1249, 1249], [1251, 1251], [1253, 1253], [1255, 1255], [1257, 1257], [1259, 1259], [1261, 1261], [1263, 1263], [1265, 1265], [1267, 1267], [1269, 1269], [1271, 1271], [1273, 1273], [1275, 1275], [1277, 1277], [1279, 1279], [1281, 1281], [1283, 1283], [1285, 1285], [1287, 1287], [1289, 1289], [1291, 1291], [1293, 1293], [1295, 1295], [1297, 1297], [1299, 1299], [1301, 1301], [1303, 1303], [1305, 1305], [1307, 1307], [1309, 1309], [1311, 1311], [1313, 1313], [1315, 1315], [1317, 1317], [1319, 1319], [1321, 1321], [1323, 1323], [1325, 1325], [1327, 1327], [1376, 1416], [4304, 4346], [4349, 4351], [5112, 5117], [7296, 7304], [7424, 7467], [7531, 7543], [7545, 7578], [7681, 7681], [7683, 7683], [7685, 7685], [7687, 7687], [7689, 7689], [7691, 7691], [7693, 7693], [7695, 7695], [7697, 7697], [7699, 7699], [7701, 7701], [7703, 7703], [7705, 7705], [7707, 7707], [7709, 7709], [7711, 7711], [7713, 7713], [7715, 7715], [7717, 7717], [7719, 7719], [7721, 7721], [7723, 7723], [7725, 7725], [7727, 7727], [7729, 7729], [7731, 7731], [7733, 7733], [7735, 7735], [7737, 7737], [7739, 7739], [7741, 7741], [7743, 7743], [7745, 7745], [7747, 7747], [7749, 7749], [7751, 7751], [7753, 7753], [7755, 7755], [7757, 7757], [7759, 7759], [7761, 7761], [7763, 7763], [7765, 7765], [7767, 7767], [7769, 7769], [7771, 7771], [7773, 7773], [7775, 7775], [7777, 7777], [7779, 7779], [7781, 7781], [7783, 7783], [7785, 7785], [7787, 7787], [7789, 7789], [7791, 7791], [7793, 7793], [7795, 7795], [7797, 7797], [7799, 7799], [7801, 7801], [7803, 7803], [7805, 7805], [7807, 7807], [7809, 7809], [7811, 7811], [7813, 7813], [7815, 7815], [7817, 7817], [7819, 7819], [7821, 7821], [7823, 7823], [7825, 7825], [7827, 7827], [7829, 7837], [7839, 7839], [7841, 7841], [7843, 7843], [7845, 7845], [7847, 7847], [7849, 7849], [7851, 7851], [7853, 7853], [7855, 7855], [7857, 7857], [7859, 7859], [7861, 7861], [7863, 7863], [7865, 7865], [7867, 7867], [7869, 7869], [7871, 7871], [7873, 7873], [7875, 7875], [7877, 7877], [7879, 7879], [7881, 7881], [7883, 7883], [7885, 7885], [7887, 7887], [7889, 7889], [7891, 7891], [7893, 7893], [7895, 7895], [7897, 7897], [7899, 7899], [7901, 7901], [7903, 7903], [7905, 7905], [7907, 7907], [7909, 7909], [7911, 7911], [7913, 7913], [7915, 7915], [7917, 7917], [7919, 7919], [7921, 7921], [7923, 7923], [7925, 7925], [7927, 7927], [7929, 7929], [7931, 7931], [7933, 7933], [7935, 7943], [7952, 7957], [7968, 7975], [7984, 7991], [8e3, 8005], [8016, 8023], [8032, 8039], [8048, 8061], [8064, 8071], [8080, 8087], [8096, 8103], [8112, 8116], [8118, 8119], [8126, 8126], [8130, 8132], [8134, 8135], [8144, 8147], [8150, 8151], [8160, 8167], [8178, 8180], [8182, 8183], [8458, 8458], [8462, 8463], [8467, 8467], [8495, 8495], [8500, 8500], [8505, 8505], [8508, 8509], [8518, 8521], [8526, 8526], [8580, 8580], [11312, 11359], [11361, 11361], [11365, 11366], [11368, 11368], [11370, 11370], [11372, 11372], [11377, 11377], [11379, 11380], [11382, 11387], [11393, 11393], [11395, 11395], [11397, 11397], [11399, 11399], [11401, 11401], [11403, 11403], [11405, 11405], [11407, 11407], [11409, 11409], [11411, 11411], [11413, 11413], [11415, 11415], [11417, 11417], [11419, 11419], [11421, 11421], [11423, 11423], [11425, 11425], [11427, 11427], [11429, 11429], [11431, 11431], [11433, 11433], [11435, 11435], [11437, 11437], [11439, 11439], [11441, 11441], [11443, 11443], [11445, 11445], [11447, 11447], [11449, 11449], [11451, 11451], [11453, 11453], [11455, 11455], [11457, 11457], [11459, 11459], [11461, 11461], [11463, 11463], [11465, 11465], [11467, 11467], [11469, 11469], [11471, 11471], [11473, 11473], [11475, 11475], [11477, 11477], [11479, 11479], [11481, 11481], [11483, 11483], [11485, 11485], [11487, 11487], [11489, 11489], [11491, 11492], [11500, 11500], [11502, 11502], [11507, 11507], [11520, 11557], [11559, 11559], [11565, 11565], [42561, 42561], [42563, 42563], [42565, 42565], [42567, 42567], [42569, 42569], [42571, 42571], [42573, 42573], [42575, 42575], [42577, 42577], [42579, 42579], [42581, 42581], [42583, 42583], [42585, 42585], [42587, 42587], [42589, 42589], [42591, 42591], [42593, 42593], [42595, 42595], [42597, 42597], [42599, 42599], [42601, 42601], [42603, 42603], [42605, 42605], [42625, 42625], [42627, 42627], [42629, 42629], [42631, 42631], [42633, 42633], [42635, 42635], [42637, 42637], [42639, 42639], [42641, 42641], [42643, 42643], [42645, 42645], [42647, 42647], [42649, 42649], [42651, 42651], [42787, 42787], [42789, 42789], [42791, 42791], [42793, 42793], [42795, 42795], [42797, 42797], [42799, 42801], [42803, 42803], [42805, 42805], [42807, 42807], [42809, 42809], [42811, 42811], [42813, 42813], [42815, 42815], [42817, 42817], [42819, 42819], [42821, 42821], [42823, 42823], [42825, 42825], [42827, 42827], [42829, 42829], [42831, 42831], [42833, 42833], [42835, 42835], [42837, 42837], [42839, 42839], [42841, 42841], [42843, 42843], [42845, 42845], [42847, 42847], [42849, 42849], [42851, 42851], [42853, 42853], [42855, 42855], [42857, 42857], [42859, 42859], [42861, 42861], [42863, 42863], [42865, 42872], [42874, 42874], [42876, 42876], [42879, 42879], [42881, 42881], [42883, 42883], [42885, 42885], [42887, 42887], [42892, 42892], [42894, 42894], [42897, 42897], [42899, 42901], [42903, 42903], [42905, 42905], [42907, 42907], [42909, 42909], [42911, 42911], [42913, 42913], [42915, 42915], [42917, 42917], [42919, 42919], [42921, 42921], [42927, 42927], [42933, 42933], [42935, 42935], [42937, 42937], [42939, 42939], [42941, 42941], [42943, 42943], [42945, 42945], [42947, 42947], [42952, 42952], [42954, 42954], [42961, 42961], [42963, 42963], [42965, 42965], [42967, 42967], [42969, 42969], [42998, 42998], [43002, 43002], [43824, 43866], [43872, 43880], [43888, 43967], [64256, 64262], [64275, 64279], [65345, 65370]], "So": [[166, 166], [169, 169], [174, 174], [176, 176], [1154, 1154], [1421, 1422], [1550, 1551], [1758, 1758], [1769, 1769], [1789, 1790], [2038, 2038], [2554, 2554], [2928, 2928], [3059, 3064], [3066, 3066], [3199, 3199], [3407, 3407], [3449, 3449], [3841, 3843], [3859, 3859], [3861, 3863], [3866, 3871], [3892, 3892], [3894, 3894], [3896, 3896], [4030, 4037], [4039, 4044], [4046, 4047], [4053, 4056], [4254, 4255], [5008, 5017], [5741, 5741], [6464, 6464], [6622, 6655], [7009, 7018], [7028, 7036], [8448, 8449], [8451, 8454], [8456, 8457], [8468, 8468], [8470, 8471], [8478, 8483], [8485, 8485], [8487, 8487], [8489, 8489], [8494, 8494], [8506, 8507], [8522, 8522], [8524, 8525], [8527, 8527], [8586, 8587], [8597, 8601], [8604, 8607], [8609, 8610], [8612, 8613], [8615, 8621], [8623, 8653], [8656, 8657], [8659, 8659], [8661, 8691], [8960, 8967], [8972, 8991], [8994, 9e3], [9003, 9083], [9085, 9114], [9140, 9179], [9186, 9254], [9280, 9290], [9372, 9449], [9472, 9654], [9656, 9664], [9666, 9719], [9728, 9838], [9840, 10087], [10132, 10175], [10240, 10495], [11008, 11055], [11077, 11078], [11085, 11123], [11126, 11157], [11159, 11263], [11493, 11498], [11856, 11857], [11904, 11929], [11931, 12019], [12032, 12245], [12272, 12283], [12292, 12292], [12306, 12307], [12320, 12320], [12342, 12343], [12350, 12351], [12688, 12689], [12694, 12703], [12736, 12771], [12800, 12830], [12842, 12871], [12880, 12880], [12896, 12927], [12938, 12976], [12992, 13311], [19904, 19967], [42128, 42182], [43048, 43051], [43062, 43063], [43065, 43065], [43639, 43641], [64832, 64847], [64975, 64975], [65021, 65023], [65508, 65508], [65512, 65512], [65517, 65518], [65532, 65533]], "Lo": [[170, 170], [186, 186], [443, 443], [448, 451], [660, 660], [1488, 1514], [1519, 1522], [1568, 1599], [1601, 1610], [1646, 1647], [1649, 1747], [1749, 1749], [1774, 1775], [1786, 1788], [1791, 1791], [1808, 1808], [1810, 1839], [1869, 1957], [1969, 1969], [1994, 2026], [2048, 2069], [2112, 2136], [2144, 2154], [2160, 2183], [2185, 2190], [2208, 2248], [2308, 2361], [2365, 2365], [2384, 2384], [2392, 2401], [2418, 2432], [2437, 2444], [2447, 2448], [2451, 2472], [2474, 2480], [2482, 2482], [2486, 2489], [2493, 2493], [2510, 2510], [2524, 2525], [2527, 2529], [2544, 2545], [2556, 2556], [2565, 2570], [2575, 2576], [2579, 2600], [2602, 2608], [2610, 2611], [2613, 2614], [2616, 2617], [2649, 2652], [2654, 2654], [2674, 2676], [2693, 2701], [2703, 2705], [2707, 2728], [2730, 2736], [2738, 2739], [2741, 2745], [2749, 2749], [2768, 2768], [2784, 2785], [2809, 2809], [2821, 2828], [2831, 2832], [2835, 2856], [2858, 2864], [2866, 2867], [2869, 2873], [2877, 2877], [2908, 2909], [2911, 2913], [2929, 2929], [2947, 2947], [2949, 2954], [2958, 2960], [2962, 2965], [2969, 2970], [2972, 2972], [2974, 2975], [2979, 2980], [2984, 2986], [2990, 3001], [3024, 3024], [3077, 3084], [3086, 3088], [3090, 3112], [3114, 3129], [3133, 3133], [3160, 3162], [3165, 3165], [3168, 3169], [3200, 3200], [3205, 3212], [3214, 3216], [3218, 3240], [3242, 3251], [3253, 3257], [3261, 3261], [3293, 3294], [3296, 3297], [3313, 3314], [3332, 3340], [3342, 3344], [3346, 3386], [3389, 3389], [3406, 3406], [3412, 3414], [3423, 3425], [3450, 3455], [3461, 3478], [3482, 3505], [3507, 3515], [3517, 3517], [3520, 3526], [3585, 3632], [3634, 3635], [3648, 3653], [3713, 3714], [3716, 3716], [3718, 3722], [3724, 3747], [3749, 3749], [3751, 3760], [3762, 3763], [3773, 3773], [3776, 3780], [3804, 3807], [3840, 3840], [3904, 3911], [3913, 3948], [3976, 3980], [4096, 4138], [4159, 4159], [4176, 4181], [4186, 4189], [4193, 4193], [4197, 4198], [4206, 4208], [4213, 4225], [4238, 4238], [4352, 4680], [4682, 4685], [4688, 4694], [4696, 4696], [4698, 4701], [4704, 4744], [4746, 4749], [4752, 4784], [4786, 4789], [4792, 4798], [4800, 4800], [4802, 4805], [4808, 4822], [4824, 4880], [4882, 4885], [4888, 4954], [4992, 5007], [5121, 5740], [5743, 5759], [5761, 5786], [5792, 5866], [5873, 5880], [5888, 5905], [5919, 5937], [5952, 5969], [5984, 5996], [5998, 6e3], [6016, 6067], [6108, 6108], [6176, 6210], [6212, 6264], [6272, 6276], [6279, 6312], [6314, 6314], [6320, 6389], [6400, 6430], [6480, 6509], [6512, 6516], [6528, 6571], [6576, 6601], [6656, 6678], [6688, 6740], [6917, 6963], [6981, 6988], [7043, 7072], [7086, 7087], [7098, 7141], [7168, 7203], [7245, 7247], [7258, 7287], [7401, 7404], [7406, 7411], [7413, 7414], [7418, 7418], [8501, 8504], [11568, 11623], [11648, 11670], [11680, 11686], [11688, 11694], [11696, 11702], [11704, 11710], [11712, 11718], [11720, 11726], [11728, 11734], [11736, 11742], [12294, 12294], [12348, 12348], [12353, 12438], [12447, 12447], [12449, 12538], [12543, 12543], [12549, 12591], [12593, 12686], [12704, 12735], [12784, 12799], [13312, 19903], [19968, 40980], [40982, 42124], [42192, 42231], [42240, 42507], [42512, 42527], [42538, 42539], [42606, 42606], [42656, 42725], [42895, 42895], [42999, 42999], [43003, 43009], [43011, 43013], [43015, 43018], [43020, 43042], [43072, 43123], [43138, 43187], [43250, 43255], [43259, 43259], [43261, 43262], [43274, 43301], [43312, 43334], [43360, 43388], [43396, 43442], [43488, 43492], [43495, 43503], [43514, 43518], [43520, 43560], [43584, 43586], [43588, 43595], [43616, 43631], [43633, 43638], [43642, 43642], [43646, 43695], [43697, 43697], [43701, 43702], [43705, 43709], [43712, 43712], [43714, 43714], [43739, 43740], [43744, 43754], [43762, 43762], [43777, 43782], [43785, 43790], [43793, 43798], [43808, 43814], [43816, 43822], [43968, 44002], [44032, 55203], [55216, 55238], [55243, 55291], [63744, 64109], [64112, 64217], [64285, 64285], [64287, 64296], [64298, 64310], [64312, 64316], [64318, 64318], [64320, 64321], [64323, 64324], [64326, 64433], [64467, 64829], [64848, 64911], [64914, 64967], [65008, 65019], [65136, 65140], [65142, 65276], [65382, 65391], [65393, 65437], [65440, 65470], [65474, 65479], [65482, 65487], [65490, 65495], [65498, 65500]], "Pi": [[171, 171], [8216, 8216], [8219, 8220], [8223, 8223], [8249, 8249], [11778, 11778], [11780, 11780], [11785, 11785], [11788, 11788], [11804, 11804], [11808, 11808]], "Cf": [[173, 173], [1536, 1541], [1564, 1564], [1757, 1757], [1807, 1807], [2192, 2193], [2274, 2274], [6158, 6158], [8203, 8207], [8234, 8238], [8288, 8292], [8294, 8303], [65279, 65279], [65529, 65531]], "No": [[178, 179], [185, 185], [188, 190], [2548, 2553], [2930, 2935], [3056, 3058], [3192, 3198], [3416, 3422], [3440, 3448], [3882, 3891], [4969, 4988], [6128, 6137], [6618, 6618], [8304, 8304], [8308, 8313], [8320, 8329], [8528, 8543], [8585, 8585], [9312, 9371], [9450, 9471], [10102, 10131], [11517, 11517], [12690, 12693], [12832, 12841], [12872, 12879], [12881, 12895], [12928, 12937], [12977, 12991], [43056, 43061]], "Pf": [[187, 187], [8217, 8217], [8221, 8221], [8250, 8250], [11779, 11779], [11781, 11781], [11786, 11786], [11789, 11789], [11805, 11805], [11809, 11809]], "Lt": [[453, 453], [456, 456], [459, 459], [498, 498], [8072, 8079], [8088, 8095], [8104, 8111], [8124, 8124], [8140, 8140], [8188, 8188]], "Lm": [[688, 705], [710, 721], [736, 740], [748, 748], [750, 750], [884, 884], [890, 890], [1369, 1369], [1600, 1600], [1765, 1766], [2036, 2037], [2042, 2042], [2074, 2074], [2084, 2084], [2088, 2088], [2249, 2249], [2417, 2417], [3654, 3654], [3782, 3782], [4348, 4348], [6103, 6103], [6211, 6211], [6823, 6823], [7288, 7293], [7468, 7530], [7544, 7544], [7579, 7615], [8305, 8305], [8319, 8319], [8336, 8348], [11388, 11389], [11631, 11631], [11823, 11823], [12293, 12293], [12337, 12341], [12347, 12347], [12445, 12446], [12540, 12542], [40981, 40981], [42232, 42237], [42508, 42508], [42623, 42623], [42652, 42653], [42775, 42783], [42864, 42864], [42888, 42888], [42994, 42996], [43e3, 43001], [43471, 43471], [43494, 43494], [43632, 43632], [43741, 43741], [43763, 43764], [43868, 43871], [43881, 43881], [65392, 65392], [65438, 65439]], "Mn": [[768, 879], [1155, 1159], [1425, 1469], [1471, 1471], [1473, 1474], [1476, 1477], [1479, 1479], [1552, 1562], [1611, 1631], [1648, 1648], [1750, 1756], [1759, 1764], [1767, 1768], [1770, 1773], [1809, 1809], [1840, 1866], [1958, 1968], [2027, 2035], [2045, 2045], [2070, 2073], [2075, 2083], [2085, 2087], [2089, 2093], [2137, 2139], [2200, 2207], [2250, 2273], [2275, 2306], [2362, 2362], [2364, 2364], [2369, 2376], [2381, 2381], [2385, 2391], [2402, 2403], [2433, 2433], [2492, 2492], [2497, 2500], [2509, 2509], [2530, 2531], [2558, 2558], [2561, 2562], [2620, 2620], [2625, 2626], [2631, 2632], [2635, 2637], [2641, 2641], [2672, 2673], [2677, 2677], [2689, 2690], [2748, 2748], [2753, 2757], [2759, 2760], [2765, 2765], [2786, 2787], [2810, 2815], [2817, 2817], [2876, 2876], [2879, 2879], [2881, 2884], [2893, 2893], [2901, 2902], [2914, 2915], [2946, 2946], [3008, 3008], [3021, 3021], [3072, 3072], [3076, 3076], [3132, 3132], [3134, 3136], [3142, 3144], [3146, 3149], [3157, 3158], [3170, 3171], [3201, 3201], [3260, 3260], [3263, 3263], [3270, 3270], [3276, 3277], [3298, 3299], [3328, 3329], [3387, 3388], [3393, 3396], [3405, 3405], [3426, 3427], [3457, 3457], [3530, 3530], [3538, 3540], [3542, 3542], [3633, 3633], [3636, 3642], [3655, 3662], [3761, 3761], [3764, 3772], [3784, 3790], [3864, 3865], [3893, 3893], [3895, 3895], [3897, 3897], [3953, 3966], [3968, 3972], [3974, 3975], [3981, 3991], [3993, 4028], [4038, 4038], [4141, 4144], [4146, 4151], [4153, 4154], [4157, 4158], [4184, 4185], [4190, 4192], [4209, 4212], [4226, 4226], [4229, 4230], [4237, 4237], [4253, 4253], [4957, 4959], [5906, 5908], [5938, 5939], [5970, 5971], [6002, 6003], [6068, 6069], [6071, 6077], [6086, 6086], [6089, 6099], [6109, 6109], [6155, 6157], [6159, 6159], [6277, 6278], [6313, 6313], [6432, 6434], [6439, 6440], [6450, 6450], [6457, 6459], [6679, 6680], [6683, 6683], [6742, 6742], [6744, 6750], [6752, 6752], [6754, 6754], [6757, 6764], [6771, 6780], [6783, 6783], [6832, 6845], [6847, 6862], [6912, 6915], [6964, 6964], [6966, 6970], [6972, 6972], [6978, 6978], [7019, 7027], [7040, 7041], [7074, 7077], [7080, 7081], [7083, 7085], [7142, 7142], [7144, 7145], [7149, 7149], [7151, 7153], [7212, 7219], [7222, 7223], [7376, 7378], [7380, 7392], [7394, 7400], [7405, 7405], [7412, 7412], [7416, 7417], [7616, 7679], [8400, 8412], [8417, 8417], [8421, 8432], [11503, 11505], [11647, 11647], [11744, 11775], [12330, 12333], [12441, 12442], [42607, 42607], [42612, 42621], [42654, 42655], [42736, 42737], [43010, 43010], [43014, 43014], [43019, 43019], [43045, 43046], [43052, 43052], [43204, 43205], [43232, 43249], [43263, 43263], [43302, 43309], [43335, 43345], [43392, 43394], [43443, 43443], [43446, 43449], [43452, 43453], [43493, 43493], [43561, 43566], [43569, 43570], [43573, 43574], [43587, 43587], [43596, 43596], [43644, 43644], [43696, 43696], [43698, 43700], [43703, 43704], [43710, 43711], [43713, 43713], [43756, 43757], [43766, 43766], [44005, 44005], [44008, 44008], [44013, 44013], [64286, 64286], [65024, 65039], [65056, 65071]], "Cn": [[888, 889], [896, 899], [907, 907], [909, 909], [930, 930], [1328, 1328], [1367, 1368], [1419, 1420], [1424, 1424], [1480, 1487], [1515, 1518], [1525, 1535], [1806, 1806], [1867, 1868], [1970, 1983], [2043, 2044], [2094, 2095], [2111, 2111], [2140, 2141], [2143, 2143], [2155, 2159], [2191, 2191], [2194, 2199], [2436, 2436], [2445, 2446], [2449, 2450], [2473, 2473], [2481, 2481], [2483, 2485], [2490, 2491], [2501, 2502], [2505, 2506], [2511, 2518], [2520, 2523], [2526, 2526], [2532, 2533], [2559, 2560], [2564, 2564], [2571, 2574], [2577, 2578], [2601, 2601], [2609, 2609], [2612, 2612], [2615, 2615], [2618, 2619], [2621, 2621], [2627, 2630], [2633, 2634], [2638, 2640], [2642, 2648], [2653, 2653], [2655, 2661], [2679, 2688], [2692, 2692], [2702, 2702], [2706, 2706], [2729, 2729], [2737, 2737], [2740, 2740], [2746, 2747], [2758, 2758], [2762, 2762], [2766, 2767], [2769, 2783], [2788, 2789], [2802, 2808], [2816, 2816], [2820, 2820], [2829, 2830], [2833, 2834], [2857, 2857], [2865, 2865], [2868, 2868], [2874, 2875], [2885, 2886], [2889, 2890], [2894, 2900], [2904, 2907], [2910, 2910], [2916, 2917], [2936, 2945], [2948, 2948], [2955, 2957], [2961, 2961], [2966, 2968], [2971, 2971], [2973, 2973], [2976, 2978], [2981, 2983], [2987, 2989], [3002, 3005], [3011, 3013], [3017, 3017], [3022, 3023], [3025, 3030], [3032, 3045], [3067, 3071], [3085, 3085], [3089, 3089], [3113, 3113], [3130, 3131], [3141, 3141], [3145, 3145], [3150, 3156], [3159, 3159], [3163, 3164], [3166, 3167], [3172, 3173], [3184, 3190], [3213, 3213], [3217, 3217], [3241, 3241], [3252, 3252], [3258, 3259], [3269, 3269], [3273, 3273], [3278, 3284], [3287, 3292], [3295, 3295], [3300, 3301], [3312, 3312], [3316, 3327], [3341, 3341], [3345, 3345], [3397, 3397], [3401, 3401], [3408, 3411], [3428, 3429], [3456, 3456], [3460, 3460], [3479, 3481], [3506, 3506], [3516, 3516], [3518, 3519], [3527, 3529], [3531, 3534], [3541, 3541], [3543, 3543], [3552, 3557], [3568, 3569], [3573, 3584], [3643, 3646], [3676, 3712], [3715, 3715], [3717, 3717], [3723, 3723], [3748, 3748], [3750, 3750], [3774, 3775], [3781, 3781], [3783, 3783], [3791, 3791], [3802, 3803], [3808, 3839], [3912, 3912], [3949, 3952], [3992, 3992], [4029, 4029], [4045, 4045], [4059, 4095], [4294, 4294], [4296, 4300], [4302, 4303], [4681, 4681], [4686, 4687], [4695, 4695], [4697, 4697], [4702, 4703], [4745, 4745], [4750, 4751], [4785, 4785], [4790, 4791], [4799, 4799], [4801, 4801], [4806, 4807], [4823, 4823], [4881, 4881], [4886, 4887], [4955, 4956], [4989, 4991], [5018, 5023], [5110, 5111], [5118, 5119], [5789, 5791], [5881, 5887], [5910, 5918], [5943, 5951], [5972, 5983], [5997, 5997], [6001, 6001], [6004, 6015], [6110, 6111], [6122, 6127], [6138, 6143], [6170, 6175], [6265, 6271], [6315, 6319], [6390, 6399], [6431, 6431], [6444, 6447], [6460, 6463], [6465, 6467], [6510, 6511], [6517, 6527], [6572, 6575], [6602, 6607], [6619, 6621], [6684, 6685], [6751, 6751], [6781, 6782], [6794, 6799], [6810, 6815], [6830, 6831], [6863, 6911], [6989, 6991], [7039, 7039], [7156, 7163], [7224, 7226], [7242, 7244], [7305, 7311], [7355, 7356], [7368, 7375], [7419, 7423], [7958, 7959], [7966, 7967], [8006, 8007], [8014, 8015], [8024, 8024], [8026, 8026], [8028, 8028], [8030, 8030], [8062, 8063], [8117, 8117], [8133, 8133], [8148, 8149], [8156, 8156], [8176, 8177], [8181, 8181], [8191, 8191], [8293, 8293], [8306, 8307], [8335, 8335], [8349, 8351], [8385, 8399], [8433, 8447], [8588, 8591], [9255, 9279], [9291, 9311], [11124, 11125], [11158, 11158], [11508, 11512], [11558, 11558], [11560, 11564], [11566, 11567], [11624, 11630], [11633, 11646], [11671, 11679], [11687, 11687], [11695, 11695], [11703, 11703], [11711, 11711], [11719, 11719], [11727, 11727], [11735, 11735], [11743, 11743], [11870, 11903], [11930, 11930], [12020, 12031], [12246, 12271], [12284, 12287], [12352, 12352], [12439, 12440], [12544, 12548], [12592, 12592], [12687, 12687], [12772, 12783], [12831, 12831], [42125, 42127], [42183, 42191], [42540, 42559], [42744, 42751], [42955, 42959], [42962, 42962], [42964, 42964], [42970, 42993], [43053, 43055], [43066, 43071], [43128, 43135], [43206, 43213], [43226, 43231], [43348, 43358], [43389, 43391], [43470, 43470], [43482, 43485], [43519, 43519], [43575, 43583], [43598, 43599], [43610, 43611], [43715, 43738], [43767, 43776], [43783, 43784], [43791, 43792], [43799, 43807], [43815, 43815], [43823, 43823], [43884, 43887], [44014, 44015], [44026, 44031], [55204, 55215], [55239, 55242], [55292, 55295], [64110, 64111], [64218, 64255], [64263, 64274], [64280, 64284], [64311, 64311], [64317, 64317], [64319, 64319], [64322, 64322], [64325, 64325], [64451, 64466], [64912, 64913], [64968, 64974], [64976, 65007], [65050, 65055], [65107, 65107], [65127, 65127], [65132, 65135], [65141, 65141], [65277, 65278], [65280, 65280], [65471, 65473], [65480, 65481], [65488, 65489], [65496, 65497], [65501, 65503], [65511, 65511], [65519, 65528], [65534, 65535]], "Me": [[1160, 1161], [6846, 6846], [8413, 8416], [8418, 8420], [42608, 42610]], "Mc": [[2307, 2307], [2363, 2363], [2366, 2368], [2377, 2380], [2382, 2383], [2434, 2435], [2494, 2496], [2503, 2504], [2507, 2508], [2519, 2519], [2563, 2563], [2622, 2624], [2691, 2691], [2750, 2752], [2761, 2761], [2763, 2764], [2818, 2819], [2878, 2878], [2880, 2880], [2887, 2888], [2891, 2892], [2903, 2903], [3006, 3007], [3009, 3010], [3014, 3016], [3018, 3020], [3031, 3031], [3073, 3075], [3137, 3140], [3202, 3203], [3262, 3262], [3264, 3268], [3271, 3272], [3274, 3275], [3285, 3286], [3315, 3315], [3330, 3331], [3390, 3392], [3398, 3400], [3402, 3404], [3415, 3415], [3458, 3459], [3535, 3537], [3544, 3551], [3570, 3571], [3902, 3903], [3967, 3967], [4139, 4140], [4145, 4145], [4152, 4152], [4155, 4156], [4182, 4183], [4194, 4196], [4199, 4205], [4227, 4228], [4231, 4236], [4239, 4239], [4250, 4252], [5909, 5909], [5940, 5940], [6070, 6070], [6078, 6085], [6087, 6088], [6435, 6438], [6441, 6443], [6448, 6449], [6451, 6456], [6681, 6682], [6741, 6741], [6743, 6743], [6753, 6753], [6755, 6756], [6765, 6770], [6916, 6916], [6965, 6965], [6971, 6971], [6973, 6977], [6979, 6980], [7042, 7042], [7073, 7073], [7078, 7079], [7082, 7082], [7143, 7143], [7146, 7148], [7150, 7150], [7154, 7155], [7204, 7211], [7220, 7221], [7393, 7393], [7415, 7415], [12334, 12335], [43043, 43044], [43047, 43047], [43136, 43137], [43188, 43203], [43346, 43347], [43395, 43395], [43444, 43445], [43450, 43451], [43454, 43456], [43567, 43568], [43571, 43572], [43597, 43597], [43643, 43643], [43645, 43645], [43755, 43755], [43758, 43759], [43765, 43765], [44003, 44004], [44006, 44007], [44009, 44010], [44012, 44012]], "Nl": [[5870, 5872], [8544, 8578], [8581, 8584], [12295, 12295], [12321, 12329], [12344, 12346], [42726, 42735]], "Zl": [[8232, 8232]], "Zp": [[8233, 8233]], "Cs": [[55296, 57343]], "Co": [[57344, 63743]] };
export { nativeUnicodeRanges, NativeSchemaBuildError, nativeRecord, nativeNumber, nativeIsString, nativeProperty, nativeString, nativeEntries, nativeNumberText, nativeCounter, nativeValueText, NativeJsonValueError, nativeIsInteger, nativeHasOwn, nativeDuplicates, ProtocolError, import_fast_uri, cloneNativeValue, nativeKeys, nativeFirstProperty, nativeEquivalent, nativeNumberCompare, nativeDivides, nativePropertyCount, canonicalJson, assertJson, import__2, import__, import_ajv, json_schema_draft_06_default, import_ajv_formats, readNativeValue, requireValue, object, requireFixedResource, int64, deepFreeze, requireFixedResources, text, exact, sha256, contentDigest, validateDirectedAcyclicGraph, isBuilderWhitespace, NativeJsonElement, nativeJsonRethrowableExceptionSource, serializeNativeJsonString, nativeJsonRawStringsEqual, NativeJsonDocument, assertAkAgentSecretFree, serializeProviderJsonNode, APP_SCHEMA_PATHS, appResourceWriteItems, isAkAgentKind, parseNativeGuid, dashboardControlTypes, dashboardActionSteps, dashboardStepTypes, dashboardCollectionStepTypes, hasDashboardSourceExtension, validateResourceContents, trimBuilderWhitespace, parseNativeGuidExact, materializeProviderJson, parseNativeJson, NativeJsonParseError, ordinalIgnoreCaseKey, NativeJsonDateTimeOffsetValue, getNativeJsonString, NativeJsonDecimalValue, validateNativeJsonText, nativeJsonPosition, scanNativeJson, parseProviderJson, assertResourceReleaseIdentity, WORKFLOW_BUILDER_PHASES, normalizedScopes, scopeAllows, isFieldWriteAcknowledgement, listWorkflowCaseLabel, checkedComponentPermissionExecutionInput, DOCUMENT_SAMPLE_PATH, NATIVE_LAYOUT_SOURCES, nativeLayoutTypes, nativeLayoutResources, isNativeGuid, ListFieldFormulaError, DOCUMENT_BUILTIN_NAMES, NativeChildRuntimeError, NativeDirectFormulaBuildError, scanNativeJsonValue, sameComponentPermissionTarget, PermissionDataError, validatePermissionConfiguration, nativeJsonAssemblyExceptionSource, nativePlanRefJsonType, NativeTaskStatus, prepareComponentPermissionChanges, PermissionArgumentError, PermissionArgumentNullError, product, isNativeHost, matchesMcpEndpoint, PROTOCOL_VERSION, SDK_VERSION, objectPlanId, validatePermissionApplication, normalizePermissionConfiguration, permissionPrincipalKey, resolveComponentPermissionToolTarget, validateComponentPermissionSnapshot, validatePermissionPreparationContext, checkComponentPermissionExecutionTarget, topologicalOrder, resourcePath, DOCUMENT_LAYOUT_CARRIER_PATH, DOCUMENT_MCP_CONTRACT_HASHES, isViewCreateInput, toolPrefix, registeredTool, logicalTool, pinnedTool, WORKFLOW_SAVE_CONTRACT, WORKFLOW_LIFECYCLE_TOOLS, NativeSuspendReason, nativeTaskStep, emptyNativeContextScope, NativeAgentArtifactSource, NativeChildAgentStartMode, nativeChildAgentRequest, NativeChildAgentSequence, NativeTodoStatus, NativePlanConfirmationStatus, nativeTaskRuntimeState, nativePlanRefEquals, NativeToolExecutionStatus, NativeToolExecutionErrorValue, NativeToolRecoveryWait, NativeToolChildAgentWaitItem, NativeToolChildAgentWait };
