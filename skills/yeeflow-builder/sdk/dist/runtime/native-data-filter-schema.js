// Exact embedded schemas from Source DataFilterConfigureTool.GetInputSchemaJson/ExtendInputSchema.
// These are tool-definition literals, not a second resource catalog or runtime business document cache.
import { NativeJsonDomNode as Node } from '../core/index.js';
import { NativeFilterNullReferenceError } from '../core/index.js';
const knowledgeSchema = String.raw `{"type":"object","additionalProperties":false,"required":["path","requirement"],"properties":{
  "path":{"type":"string","description":"Exact filterTargets.path returned by app_knowledge_prepare."},
  "mode":{"type":"string","enum":["auto","create","modify","replace","append","delete"]},
  "requirement":{"description":"Pass the complete approved filter intent in natural language, including OR/AND and expression requirements unchanged. Use [] only to clear.","anyOf":[{"type":"string","minLength":1},{"type":"array","maxItems":0}]}
}}`;
const baseSchema = String.raw `{
  "type": "object",
  "additionalProperties": false,
  "required": ["configuration"],
  "properties": {
    "configuration": {
      "type": "object",
      "additionalProperties": false,
      "required": ["logic", "filters"],
      "properties": {
        "logic": { "type": "string", "enum": ["and", "or"], "description": "Logical operator between root filters. The first persisted filter is always and." },
        "filters": { "type": "array", "maxItems": 50, "items": { "$ref": "#/$defs/filter" } }
      }
    }
  },
  "$defs": {
    "filter": {
      "oneOf": [
        { "$ref": "#/$defs/leaf" },
        { "$ref": "#/$defs/group" }
      ]
    },
    "leaf": {
      "type": "object",
      "additionalProperties": false,
      "required": ["field", "operator"],
      "properties": {
        "field": { "type": "string", "minLength": 1, "maxLength": 128, "description": "Trusted data-source FieldName." },
        "operator": { "type": "string", "enum": ["equals", "lessThanOrEqual", "greaterThanOrEqual", "greaterThan", "lessThan", "notEqual", "empty", "notEmpty", "startsWith", "in", "contains", "isCurrentUser", "containsCurrentUser", "endsWith", "between", "notIn", "notContains"], "description": "Semantic comparison operator. Use these names, never persisted numeric op codes. Examples: greaterThanOrEqual means >=, greaterThan means >, in means IN." },
        "staticValue": { "description": "Semantic fixed right operand. IN and NOT IN require an array; BETWEEN requires { start, end }." },
        "formulaRequirement": { "type": "string", "minLength": 1, "maxLength": 20000, "description": "Business requirement for a Formula right operand." },
        "aiLabel": { "type": "string", "minLength": 1, "description": "AIAgent Query Items only: label for an AI-generated right operand; pair with aiDescription." },
        "aiDescription": { "type": "string", "minLength": 1, "description": "AIAgent Query Items only: description for an AI-generated right operand; pair with aiLabel." }
      },
      "allOf": [
        {
          "not": { "required": ["staticValue", "formulaRequirement"] }
        }
      ]
    },
    "group": {
      "type": "object",
      "additionalProperties": false,
      "required": ["logic", "conditions"],
      "properties": {
        "logic": { "type": "string", "enum": ["and", "or"], "description": "Logical operator between this group's direct leaf conditions." },
        "conditions": { "type": "array", "minItems": 1, "maxItems": 50, "items": { "$ref": "#/$defs/leaf" } }
      }
    }
  }
}`;
const sourceSchema = String.raw `{"type":"object","additionalProperties":false,"required":["listId","fields"],"description":"Trusted source identity and fields supplied by the user or task. Takes precedence over target bindings and is used without source verification or a host metadata lookup. Preserve exact FieldName and rules. Type is optional: standard TextN, DatetimeN, DecimalN, BigintN, BitN and system FieldNames determine the storage type. Preserve an explicitly supplied control type; do not ask for type when FieldName determines storage type.","properties":{"listId":{"type":"string","minLength":1},"fields":{"type":"array","minItems":1,"items":{"type":"object","additionalProperties":false,"required":["fieldName","rules"],"properties":{"fieldName":{"type":"string","minLength":1},"internalName":{"type":"string"},"displayName":{"type":"string"},"type":{"type":"string","minLength":1},"rules":{"type":"object"}}}}}}`;
const anyOfSchema = String.raw `[{"required":["configuration"]},{"required":["path","requirement"]},{"required":["alias","requirement"]}]`;
const properties = [["path", "{\"type\":\"string\",\"description\":\"Caller-confirmed JSON Pointer to the property to configure in the current definition.\"}"], ["alias", "{\"type\":\"string\",\"minLength\":1,\"description\":\"WorkflowNode only: stable node alias. ContentList resolves to properties.wheres and QueryData resolves to properties.filters.\"}"], ["mode", "{\"type\":\"string\",\"enum\":[\"auto\",\"create\",\"modify\",\"replace\",\"append\",\"delete\"],\"description\":\"Use auto or replace with an empty requirement to clear filters; clear is not a mode.\"}"], ["requirement", "{\"type\":[\"string\",\"object\",\"array\"],\"description\":\"Natural language or semantic FilterPlan: operation, conditions, changes, unresolved. Conditions use fieldName/operator/value/formulaRef/pre. A mutation uses operation:update with changes:[{match:{key or left/op/right},set:{value or formulaRef/...}}]; do not put match/set at the plan root. mode=modify pairs with operation=update. Use [] with mode=auto or replace to clear. Omitted or null requirement is invalid; never use mode=clear.\"}"]];
const nonnull = (value) => { if (value === null)
    throw new NativeFilterNullReferenceError(); return value; };
export function getNativeDataFilterInputSchema(hashContext, contextKind) {
    if (contextKind === 'AppKnowledge')
        return knowledgeSchema;
    const root = nonnull(Node.parse(baseSchema, undefined, {}, hashContext)).asObject();
    root.remove('required');
    root.set('anyOf', Node.parse(anyOfSchema, undefined, {}, hashContext));
    const target = nonnull(root.get('properties')).asObject();
    for (const [name, schema] of properties)
        target.set(name, Node.parse(schema, undefined, {}, hashContext));
    target.set('source', Node.parse(sourceSchema, undefined, {}, hashContext));
    if (contextKind !== 'AkAgent') {
        const leafProperties = nonnull(nonnull(nonnull(root.get('$defs')).get('leaf')).get('properties')).asObject();
        leafProperties.remove('aiLabel');
        leafProperties.remove('aiDescription');
    }
    return root.toJsonString();
}
