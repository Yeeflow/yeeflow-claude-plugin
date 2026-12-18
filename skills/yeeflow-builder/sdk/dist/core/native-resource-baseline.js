import { nativeDesignObjectRefEquals } from '../contracts/native-design-object-ref.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { contentDigest } from '../contracts/content-digest.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeListObject as n } from './domains/list/native-definition-projection.js';
export const nativeResourceBaselineMaxDefinitionBytes = 4 * 1024 * 1024;
export const nativeResourceBaselineMaxPlanDefinitionBytes = 16 * 1024 * 1024;
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
export class NativeAppSettingsDomain {
    Section;
    constructor(Section) {
        this.Section = Section;
    }
}
/** All three Source AppSettingsPlanCatalog members, including the exact App planner identity. */
export class NativeAppSettingsPlanCatalog {
    static All = ['app-info', 'layout', 'styles', 'user-groups', 'metadata', 'tags'].map(section => new NativeAppSettingsDomain(section));
    static FindNode(node, query) {
        return query.SingleOrDefault(this.All, domain => n(node).Kind === `app-${n(domain).Section ?? ''}-plan` && node.PlannerAgentType === 'AppPlanAgent');
    }
    static ConfigurationSection(node, query) {
        return this.FindNode(node, query)?.Section ?? null;
    }
}
/** Entire ResourceBaselineIntegrity; its canonical writer is distinct from DesignPlanJson typed hashing. */
export class NativeResourceBaselineIntegrity {
    WritePrimitives;
    static MaxDefinitionBytes = nativeResourceBaselineMaxDefinitionBytes;
    static MaxPlanDefinitionBytes = nativeResourceBaselineMaxPlanDefinitionBytes;
    constructor(WritePrimitives) {
        this.WritePrimitives = WritePrimitives;
    }
    Hash(definition) {
        const bytes = this.CanonicalBytes(definition);
        // Original default writer emits valid UTF-8. Decode/re-encode preserves these exact bytes for the sole SHA-256 implementation.
        const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
        return contentDigest(text);
    }
    CanonicalBytes(definition) {
        const stream = this.WritePrimitives.CreateMemoryStream();
        try {
            const writer = this.WritePrimitives.CreateDefaultUtf8JsonWriter(stream);
            try {
                this.Write(writer, definition);
            }
            finally {
                writer?.Dispose();
            }
            return n(stream).ToArray();
        }
        finally {
            stream?.Dispose();
        }
    }
    Write(writer, value) {
        if (value.valueKind === 'Object') {
            n(writer).WriteStartObject();
            // OrderBy materializes its source and computes every key once before stable sorting.
            const properties = [...value.enumerateObject()].map((property, index) => ({ property, key: property.name, index }));
            properties.sort((left, right) => left.key < right.key ? -1 : left.key > right.key ? 1 : left.index - right.index);
            for (const { property } of properties) {
                writer.WritePropertyName(property.name);
                this.Write(writer, property.value);
            }
            writer.WriteEndObject();
        }
        else if (value.valueKind === 'Array') {
            n(writer).WriteStartArray();
            for (const item of value.enumerateArray())
                this.Write(writer, item);
            writer.WriteEndArray();
        }
        else
            n(writer).WriteElement(value);
    }
    Validate(tree, query) {
        let size = 0n;
        const ids = new Set();
        for (const value of n(n(tree).Revision).Baselines ?? []) {
            const baseline = n(value), id = baseline.BaselineId, unique = !ids.has(id);
            ids.add(id);
            if (!unique || isBuilderWhitespace(baseline.BaselineId ?? '')
                || baseline.TenantId !== n(tree.Revision).TenantId || baseline.ChatId !== n(tree.Revision).ChatId
                || baseline.AppId < 0 || isBuilderWhitespace(baseline.ListSetId ?? '')
                || isBuilderWhitespace(n(baseline.ResourceRef).Kind ?? '') || isBuilderWhitespace(n(baseline.ResourceRef).Id ?? '')
                || baseline.FormatVersion !== '1.0' || baseline.Definition.valueKind !== 'Object')
                invalid('Invalid resource baseline identity or scope.');
            const bytes = this.CanonicalBytes(baseline.Definition).length;
            if (bytes > NativeResourceBaselineIntegrity.MaxDefinitionBytes || (size += BigInt(bytes)) > BigInt(NativeResourceBaselineIntegrity.MaxPlanDefinitionBytes))
                invalid('Resource baseline size limit exceeded.');
            if (baseline.ContentHash !== this.Hash(baseline.Definition))
                invalid('Resource baseline content hash mismatch.');
        }
        for (const value of n(tree.Nodes)) {
            const node = n(value), reference = n(node.Contract).Baseline;
            if (reference === null)
                continue;
            const target = n(node.Contract).TargetRef ?? (node.ParentNodeId === null ? n(tree.Revision).TargetRef : null);
            if (!nativeDesignObjectRefEquals(reference.ResourceRef, target) || isBuilderWhitespace(reference.OwnerRevisionId ?? '')
                || isBuilderWhitespace(reference.BaselineId ?? '') || isBuilderWhitespace(reference.ContentHash ?? ''))
                invalid('The baseline reference does not match the plan target.');
            if (reference.OwnerRevisionId === n(tree.Revision).RevisionId) {
                const baselines = n(tree.Revision).Baselines;
                const baseline = baselines === null ? null : query.SingleOrDefault(baselines, item => n(item).BaselineId === reference.BaselineId);
                if (baseline === null || !nativeDesignObjectRefEquals(baseline.ResourceRef, reference.ResourceRef) || baseline.ContentHash !== reference.ContentHash
                    || baseline.ApplicationSection !== NativeAppSettingsPlanCatalog.ConfigurationSection(node, query))
                    invalid('The local baseline reference is unavailable or invalid.');
            }
        }
    }
}
export function hashNativeResourceBaselineDefinition(definition, primitives) {
    return new NativeResourceBaselineIntegrity(primitives).Hash(definition);
}
