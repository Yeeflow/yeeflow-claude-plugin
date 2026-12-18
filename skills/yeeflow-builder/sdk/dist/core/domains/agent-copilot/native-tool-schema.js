import { NativeJsonElement } from '../../native-json-element.js';
import { nativeNodeObject } from '../../native-json-node.js';
import { serializeCompleteNativeAkAgentNodeValue } from './native-component-settings.js';
/** Exact original BuildInputSchema declaration, with only its creation/Copilot mutations below. */
const originalSchema = String.raw `{
  "type": "object",
  "additionalProperties": false,
  "required": ["definition"],
  "properties": {
    "definition": {
      "type": "object",
      "additionalProperties": false,
      "required": [],
      "properties": {
        "Name": { "type": "string", "minLength": 1 },
        "Description": { "type": "string" },
        "IconUrl": {
          "type": "object", "additionalProperties": true,
          "description": "Icon presentation. Patch only changed i (icon), b (background) or c (foreground) on an existing Agent/Copilot; provide all three on creation or omit for defaults.",
          "properties": { "i": { "type": "string", "minLength": 1 }, "b": { "type": "string" }, "c": { "type": "string" } }
        },
        "Settings": { "type": "object", "additionalProperties": true },
        "Attr": { "type": "object", "additionalProperties": true },
        "Status": { "type": "integer", "enum": [0, 1], "description": "0 disabled; 1 enabled. On creation, defaults to 0 for Copilot and 1 for AI Agent. On update, omit to preserve the current status." },
        "Draft": {
          "type": "object",
          "additionalProperties": true,
          "required": [],
          "properties": {
            "Prompt": { "type": "string" },
            "InputVariables": { "$ref": "#/$defs/variables" },
            "OutputVariables": { "$ref": "#/$defs/variables" },
            "EnableWebSearch": { "type": "boolean", "default": false },
            "Model": {
              "type": "object",
              "additionalProperties": true,
              "description": "Use the approved model query results. Default: Id default, Type empty. Platform: Type is the outer provider dictionary key and Id is the inner model dictionary key from list_ai_agent_models, never the nested metadata Id; use supported Reasoning. Connection: Type connection, actual ConnectionId and selected DefaultModel or Models Id; omit Reasoning. Supply Id when changing provider or connection. Change Temperature only to the approved value when that selected model's AllowTemperature is true; omit to preserve the current value.",
              "properties": {
                "Id": { "type": "string", "default": "default" },
                "Type": { "type": "string", "default": "" },
                "ConnectionId": { "type": "string", "default": "" },
                "Temperature": { "type": "number", "minimum": 0, "maximum": 2, "description": "Requested temperature, only when the approved selected-model metadata has AllowTemperature=true." },
                "Reasoning": { "type": ["string", "null"], "description": "Only a queried supported effort. Omit for connection or unsupported models; use null to clear an existing effort. The default model uses medium unless explicitly overridden." }
              }
            },
            "Skills": {
              "type": "array",
              "default": [],
              "uniqueItems": true,
              "items": { "type": "string", "enum": ["image"] }
            }
          }
        }
      }
    }
  },
  "$defs": {
    "variables": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": true,
        "required": ["id", "type", "description"],
        "properties": {
          "id": { "type": "string", "minLength": 1 },
          "type": { "type": "string", "enum": ["text", "number", "boolean", "date", "img", "file", "richtext"] },
          "description": { "type": "string" }
        }
      }
    }
  }
}`;
const object = (value) => nativeNodeObject(value);
const strings = (...values) => values.map(value => new NativeJsonElement(JSON.stringify(value)));
export function buildCompleteNativeAkAgentInputSchema(isCreate, copilot) {
    const schema = object(new NativeJsonElement(originalSchema));
    const rootProperties = object(schema.get('properties')), definition = object(rootProperties.get('definition'));
    const properties = object(definition.get('properties')), draft = object(properties.get('Draft'));
    const draftProperties = object(draft.get('properties'));
    if (isCreate) {
        definition.set('required', strings('Name', 'Description', 'Draft'));
        draft.set('required', strings('Prompt'));
    }
    if (copilot) {
        draft.set('required', isCreate ? strings('Instructions') : []);
        for (const key of ['Prompt', 'InputVariables', 'OutputVariables'])
            draftProperties.delete(key);
        draftProperties.set('Instructions', new NativeJsonElement('{"type":"string","minLength":1}'));
        draftProperties.set('Suggestions', new NativeJsonElement('{"type":"array","description":"Suggested prompts displayed when the user opens this Copilot.","items":{"type":"string"}}'));
        const skills = object(draftProperties.get('Skills')), items = object(skills.get('items'));
        items.set('enum', strings('canvas', 'image'));
        skills.set('items', items);
        draftProperties.set('Skills', skills);
    }
    draft.set('properties', draftProperties);
    properties.set('Draft', draft);
    definition.set('properties', properties);
    rootProperties.set('definition', definition);
    schema.set('properties', rootProperties);
    return serializeCompleteNativeAkAgentNodeValue(schema, 'default').getRawText();
}
