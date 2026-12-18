import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonParseError, NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, NativeJsonSerializerError } from '../core/index.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeChildRuntimeError, nativeChildNotNull, nativeExecutionStateError } from './native-child-errors.js';
const jsonException = (error) => error instanceof NativeJsonParseError || error instanceof NativeJsonSerializerError && error.exceptionType === 'JsonException' || error instanceof NativeChildRuntimeError && error.exceptionType === 'JsonException';
export class NativeChildArtifactApplicatorBase {
    ParentAgentType;
    ArtifactType;
    ArtifactClrType;
    constructor(ParentAgentType, ArtifactType, ArtifactClrType) {
        this.ParentAgentType = ParentAgentType;
        this.ArtifactType = ArtifactType;
        this.ArtifactClrType = ArtifactClrType;
    }
    Parse(artifact) {
        try {
            const content = this.ArtifactClrType.deserialize(artifact.Content);
            if (content === null)
                throw new NativeChildRuntimeError('JsonException', 'Artifact content is empty.');
            return content;
        }
        catch (error) {
            if (!jsonException(error))
                throw error;
            return nativeExecutionStateError(`Child Artifact '${artifact.RunId}' is not a valid ${this.ArtifactClrType.name}: ${error.message}`);
        }
    }
    static ValidateTargetKey(artifact, expectedTargetKey, targetKey, identityProperty) {
        if (targetKey === null)
            return nativeExecutionStateError(`Child Artifact '${artifact.RunId}' is missing identity property '${identityProperty}'.`);
        const normalized = trimBuilderWhitespace(targetKey);
        if (normalized.length === 0)
            nativeExecutionStateError(`Child Artifact '${artifact.RunId}' has an empty identity property '${identityProperty}'.`);
        if (expectedTargetKey !== null && !isBuilderWhitespace(expectedTargetKey) && trimBuilderWhitespace(expectedTargetKey) !== normalized)
            nativeExecutionStateError(`Child Artifact '${artifact.RunId}' target '${normalized}' does not match expected target '${trimBuilderWhitespace(expectedTargetKey)}'.`);
        return normalized;
    }
    static IsAlreadyApplied(applied, artifact) {
        const runKey = String(artifact.RunId);
        if (applied == null)
            throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
        if (!applied.has(runKey))
            return false;
        if (applied.get(runKey) !== artifact.ContentHash)
            nativeExecutionStateError(`Child run '${artifact.RunId}' was already applied with a different content hash.`);
        return true;
    }
    static AddApplied(applied, artifact) {
        nativeChildNotNull(applied, 'dictionary');
        const updated = new Map(applied);
        updated.set(String(artifact.RunId), artifact.ContentHash);
        return updated;
    }
    static Upsert(items, identity, targetKey, content) {
        nativeChildNotNull(items, 'source');
        const updated = [...items], index = updated.findIndex(item => {
            if (identity == null)
                throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
            return identity(item) === targetKey;
        });
        if (index < 0)
            updated.push(content);
        else
            updated[index] = content;
        return updated;
    }
}
/** Uses the unique original JsonNode DOM, including lazy duplicate-key errors and node ownership. */
export class NativeJsonChildArtifactApplicator extends NativeChildArtifactApplicatorBase {
    IdentityProperty;
    HashContext;
    constructor(parentAgentType, artifactType, IdentityProperty, HashContext) {
        super(parentAgentType, artifactType, {
            name: 'JsonObject', is: (value) => value instanceof NativeJsonDomObject,
            serialize: value => value.toJsonString('context'), deserialize: json => NativeJsonDomNode.deserialize(json, 'context', HashContext)?.asObject() ?? null,
        });
        this.IdentityProperty = IdentityProperty;
        this.HashContext = HashContext;
    }
    ParseAndValidate(artifact, expectedTargetKey) {
        const content = this.ParseObject(artifact);
        let identity = content;
        for (const segment of this.IdentityProperty.split('.').filter(segment => segment.length !== 0))
            identity = identity instanceof NativeJsonDomObject ? identity.get(segment) : null;
        const value = identity instanceof NativeJsonDomValue ? identity.tryGetValue('System.String') : null;
        const targetKey = NativeJsonChildArtifactApplicator.ValidateTargetKey(artifact, expectedTargetKey, value?.success ? value.value : null, this.IdentityProperty);
        return [content, targetKey];
    }
    ParseObject(artifact) {
        try {
            const node = NativeJsonDomNode.parse(artifact.Content, undefined, {}, this.HashContext);
            if (node === null)
                throw new NativeChildRuntimeError('JsonException', 'Artifact content is empty.');
            return node.asObject();
        }
        catch (error) {
            if (!jsonException(error) && !(error instanceof NativeJsonValueError && error.exceptionType === 'InvalidOperationException'))
                throw error;
            return nativeExecutionStateError(`Child Artifact '${artifact.RunId}' does not contain a JSON object: ${error.message}`);
        }
    }
    UpsertJson(definition, objectPath, collectionName, identityProperty, targetKey, content) {
        const root = NativeJsonDomNode.parse(definition.getRawText(), undefined, {}, this.HashContext)?.asObject() ?? nativeExecutionStateError('Parent Agent definition is not a JSON object.');
        let owner = root;
        for (const segment of objectPath) {
            const node = owner.get(segment);
            if (!(node instanceof NativeJsonDomObject))
                return nativeExecutionStateError(`Parent Agent definition is missing object '${objectPath.join('.')}'.`);
            owner = node;
        }
        let collection;
        const node = owner.get(collectionName);
        if (node === null) {
            collection = new NativeJsonDomArray([], undefined, this.HashContext);
            owner.set(collectionName, collection);
        }
        else if (node instanceof NativeJsonDomArray)
            collection = node;
        else
            return nativeExecutionStateError(`Parent Agent definition property '${collectionName}' is not an array.`);
        let existingIndex = -1;
        for (let index = 0; index < collection.count; index++) {
            const item = collection.getAt(index);
            if (item instanceof NativeJsonDomObject && item.get(identityProperty)?.getValue('System.String') === targetKey) {
                existingIndex = index;
                break;
            }
        }
        if (existingIndex < 0)
            collection.add(content.deepClone());
        else
            collection.setAt(existingIndex, content.deepClone());
        return new NativeJsonElement(root.toJsonString('default'));
    }
}
