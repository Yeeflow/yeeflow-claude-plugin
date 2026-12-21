import "./chunk-HMZI7FQZ-part5.js";
import { NativeJsonDateTimeOffsetValue, getNativeJsonString, NativeJsonValueError, nativeJsonRethrowableExceptionSource, NativeJsonDecimalValue, NativeJsonElement, validateNativeJsonText, nativeJsonPosition, materializeProviderJson, ordinalIgnoreCaseKey, NativeJsonDocument, scanNativeJson, NativeJsonParseError, serializeNativeJsonString, nativeJsonRawStringsEqual, assertJson, parseProviderJson, isBuilderWhitespace, trimBuilderWhitespace, text, requireValue, ProtocolError, object, requireFixedResources, deepFreeze, exact, int64, canonicalJson, requireFixedResource, validateResourceContents, sha256, assertResourceReleaseIdentity, contentDigest, WORKFLOW_BUILDER_PHASES, normalizedScopes, scopeAllows } from "./chunk-HMZI7FQZ-part2.js";
import { nativeCamelCaseName, prepareNativeJsonEnumConverter, hasNativeFormText, trimNativeFormText, FormMutationError, requireFormMutation, canonicalFormControlType, normalizeNewFormDefinition, validateCompactWorkflowForm, validateFormControlStructure, validateWorkflowVariables, evaluateWorkflowNodeFinalStages, prepareWorkflowTerminalGraph } from "./chunk-HMZI7FQZ-part5.js";
import { nativeJsonNodeDeepEquals, cloneNativeJsonNode, nativeNodeObject, writeNativeJsonNode, checkAppExecutionTarget } from "./chunk-HMZI7FQZ-part4.js";
import { compileJsonSchema, compileNativeJsonSchema } from "./chunk-HMZI7FQZ-part3.js";


// dist/core/native-json-strict-enum.js
var limits2 = { sbyte: [-128n, 127n], byte: [0n, 255n], int16: [-32768n, 32767n], uint16: [0n, 65535n], int32: [-2147483648n, 2147483647n], uint32: [0n, 4294967295n], int64: [-9223372036854775808n, 9223372036854775807n], uint64: [0n, 18446744073709551615n] };
function createNativeStrictEnumConverter(type2) {
  const range = limits2[type2.underlying];
  if (!range || !type2.name || !type2.enumName)
    throw new TypeError("Complete actual StrictStringEnumConverter CLR metadata is required.");
  const fieldNames = /* @__PURE__ */ new Map();
  for (const field3 of type2.fields) {
    if (typeof field3.name !== "string" || typeof field3.value !== "bigint" || field3.value < range[0] || field3.value > range[1])
      throw new TypeError("The complete actual Enum.GetNames/GetValues metadata is required.");
    let values3 = fieldNames.get(field3.name);
    if (!values3) {
      values3 = /* @__PURE__ */ new Set();
      fieldNames.set(field3.name, values3);
    }
    values3.add(field3.value);
  }
  const writes = /* @__PURE__ */ new Map(), reads = /* @__PURE__ */ new Map();
  const readable = /* @__PURE__ */ new Map();
  for (const field3 of type2.fields) {
    if (typeof field3.canonicalName !== "string" || typeof field3.canonicalReadable !== "boolean" || !fieldNames.get(field3.canonicalName)?.has(field3.value) || field3.canonicalParsedValue !== null && (typeof field3.canonicalParsedValue !== "bigint" || field3.canonicalParsedValue < range[0] || field3.canonicalParsedValue > range[1]))
      throw new TypeError("Actual Enum.GetName and canonical TryParse metadata is required.");
    if (writes.has(field3.value) && (writes.get(field3.value) !== field3.canonicalName || readable.get(field3.value) !== field3.canonicalReadable))
      throw new TypeError("Aliases must retain the same actual Enum.GetName result.");
    writes.set(field3.value, field3.canonicalName);
    readable.set(field3.value, field3.canonicalReadable);
    if (field3.canonicalReadable) {
      if (field3.canonicalParsedValue === null || reads.has(field3.canonicalName) && reads.get(field3.canonicalName) !== field3.canonicalParsedValue)
        throw new TypeError("Canonical names must retain their same actual TryParse result.");
      reads.set(field3.canonicalName, field3.canonicalParsedValue);
    }
  }
  for (const [name, value] of reads)
    if (writes.get(value) !== name)
      throw new TypeError("An accepted canonical name requires its actual IsDefined and GetName result.");
  return Object.freeze({
    readName: (name) => reads.get(name),
    writeName: (value) => {
      if (typeof value !== "bigint" || value < range[0] || value > range[1])
        throw new TypeError("An actual CLR enum underlying value is required.");
      return writes.get(value);
    }
  });
}

// dist/core/native-json-date-time-offset.js
var ticksPerSecond2 = 10000000n;
var ticksPerMinute2 = 600000000n;
var ticksPerDay2 = 864000000000n;
var maxTicks3 = 3155378975999999999n;
var days365 = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];
var days366 = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335, 366];
var leap = (year) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
var daysBeforeYear2 = (year) => {
  const y = year - 1;
  return y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400);
};
var utf8 = new TextEncoder();
function two(source2, at6) {
  const a = source2[at6], b = source2[at6 + 1];
  return a !== void 0 && b !== void 0 && a >= 48 && a <= 57 && b >= 48 && b <= 57 ? (a - 48) * 10 + b - 48 : void 0;
}
function parseOffset(source2, at6, data2) {
  const hours = two(source2, at6);
  if (hours === void 0)
    return false;
  data2.offsetHours = hours;
  if (source2.length - at6 === 2)
    return true;
  if (source2.length - at6 !== 5 || source2[at6 + 2] !== 58)
    return false;
  const minutes = two(source2, at6 + 3);
  if (minutes === void 0)
    return false;
  data2.offsetMinutes = minutes;
  return true;
}
function parseParts(source2) {
  if (source2.length < 10 || source2.length > 42)
    return void 0;
  const data2 = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0, fraction: 0, offsetHours: 0, offsetMinutes: 0, offsetToken: 0 };
  for (let at7 = 0; at7 < 4; at7++) {
    const b = source2[at7];
    if (b < 48 || b > 57)
      return void 0;
    data2.year = data2.year * 10 + b - 48;
  }
  const month = two(source2, 5), day = two(source2, 8);
  if (source2[4] !== 45 || source2[7] !== 45 || month === void 0 || day === void 0)
    return void 0;
  data2.month = month;
  data2.day = day;
  if (source2.length === 10)
    return data2;
  if (source2.length < 16 || source2[10] !== 84 || source2[13] !== 58)
    return void 0;
  const hour = two(source2, 11), minute = two(source2, 14);
  if (hour === void 0 || minute === void 0)
    return void 0;
  data2.hour = hour;
  data2.minute = minute;
  if (source2.length === 16)
    return data2;
  let token = source2[16], at6 = 17;
  if (token === 90) {
    data2.offsetToken = token;
    return at6 === source2.length ? data2 : void 0;
  }
  if (token === 43 || token === 45) {
    data2.offsetToken = token;
    return parseOffset(source2, at6, data2) ? data2 : void 0;
  }
  if (token !== 58 || source2.length < 19)
    return void 0;
  const second = two(source2, 17);
  if (second === void 0)
    return void 0;
  data2.second = second;
  if (source2.length === 19)
    return data2;
  token = source2[19];
  at6 = 20;
  if (token === 90) {
    data2.offsetToken = token;
    return at6 === source2.length ? data2 : void 0;
  }
  if (token === 43 || token === 45) {
    data2.offsetToken = token;
    return parseOffset(source2, at6, data2) ? data2 : void 0;
  }
  if (token !== 46 || source2.length < 21)
    return void 0;
  let digits2 = 0;
  const fractionEnd = Math.min(at6 + 16, source2.length);
  while (at6 < fractionEnd && source2[at6] >= 48 && source2[at6] <= 57) {
    if (digits2 < 7) {
      data2.fraction = data2.fraction * 10 + source2[at6] - 48;
      digits2++;
    }
    at6++;
  }
  if (data2.fraction !== 0)
    while (digits2 < 7) {
      data2.fraction *= 10;
      digits2++;
    }
  if (at6 === source2.length)
    return data2;
  token = source2[at6++];
  if (token === 90) {
    data2.offsetToken = token;
    return at6 === source2.length ? data2 : void 0;
  }
  if (token === 43 || token === 45) {
    data2.offsetToken = token;
    return parseOffset(source2, at6, data2) ? data2 : void 0;
  }
  return void 0;
}
function dateTicks2(data2) {
  if (data2.year === 0 || data2.month < 1 || data2.month > 12 || data2.day < 1 || data2.hour > 23 || data2.minute > 59 || data2.second > 59)
    return void 0;
  const months2 = leap(data2.year) ? days366 : days365;
  if (data2.day > months2[data2.month] - months2[data2.month - 1])
    return void 0;
  return BigInt(daysBeforeYear2(data2.year) + months2[data2.month - 1] + data2.day - 1) * ticksPerDay2 + BigInt(data2.hour * 3600 + data2.minute * 60 + data2.second) * ticksPerSecond2 + BigInt(data2.fraction);
}
function valueWithOffset(ticks, offset) {
  if (ticks - offset < 0n || ticks - offset > maxTicks3)
    return void 0;
  return new NativeJsonDateTimeOffsetValue(ticks, offset);
}
function tryParseNativeJsonDateTimeOffsetBytes(source2, resolveLocalOffset) {
  const data2 = parseParts(source2);
  if (!data2)
    return void 0;
  const ticks = dateTicks2(data2);
  if (ticks === void 0)
    return void 0;
  if (data2.offsetToken !== 0) {
    if (data2.offsetHours > 14 || data2.offsetMinutes > 59 || data2.offsetHours === 14 && data2.offsetMinutes !== 0)
      return void 0;
    let offset = BigInt(data2.offsetHours * 60 + data2.offsetMinutes) * ticksPerMinute2;
    if (data2.offsetToken === 45)
      offset = -offset;
    return valueWithOffset(ticks, offset);
  }
  if (!resolveLocalOffset)
    throw new TypeError("SourceHost local DateTimeOffset offset resolution is required.");
  const resolved = resolveLocalOffset({ kind: "local", ticks: ticks.toString(), source: "parsed" });
  if (typeof resolved.offsetTicks !== "string" || !/^[-]?[0-9]+$/.test(resolved.offsetTicks))
    throw new TypeError("Actual SourceHost TimeZoneInfo offset ticks are required.");
  return valueWithOffset(ticks, BigInt(resolved.offsetTicks));
}
function readNativeJsonDateTimeOffsetToken(rawLiteral, resolveLocalOffset) {
  const bytes = utf8.encode(rawLiteral.slice(1, -1));
  if (bytes.length < 10 || bytes.length > 252)
    return void 0;
  return tryParseNativeJsonDateTimeOffsetBytes(utf8.encode(getNativeJsonString(rawLiteral)), resolveLocalOffset);
}
function tryGetNativeJsonElementDateTimeOffset(element14, resolveLocalOffset) {
  const raw3 = element14.getRawText(), kind3 = element14.valueKind;
  if (kind3 !== "String")
    throw new NativeJsonValueError("InvalidOperationException", `The requested operation requires an element of type 'String', but the target element has type '${kind3}'.`, nativeJsonRethrowableExceptionSource);
  const value = readNativeJsonDateTimeOffsetToken(raw3, resolveLocalOffset);
  return { success: value !== void 0, value: value ?? new NativeJsonDateTimeOffsetValue(0n) };
}
function writeNativeJsonDateTimeOffset(value) {
  if (!(value instanceof NativeJsonDateTimeOffsetValue))
    throw new TypeError("A code-side actual CLR DateTimeOffset value is required.");
  const totalDays = Number(value.ticks / ticksPerDay2);
  let low2 = 1, high2 = 1e4;
  while (low2 + 1 < high2) {
    const mid = Math.floor((low2 + high2) / 2);
    if (daysBeforeYear2(mid) <= totalDays)
      low2 = mid;
    else
      high2 = mid;
  }
  const dayOfYear = totalDays - daysBeforeYear2(low2), months2 = leap(low2) ? days366 : days365;
  let month = 1;
  while (dayOfYear >= months2[month])
    month++;
  const day = dayOfYear - months2[month - 1] + 1, seconds = Number(value.ticks % ticksPerDay2 / ticksPerSecond2);
  const pad = (n, width = 2) => n.toString().padStart(width, "0");
  let fraction = (value.ticks % ticksPerSecond2).toString().padStart(7, "0");
  while (fraction.endsWith("0"))
    fraction = fraction.slice(0, -1);
  const offsetMinutes = Number((value.offsetTicks < 0n ? -value.offsetTicks : value.offsetTicks) / ticksPerMinute2);
  return '"' + pad(low2, 4) + "-" + pad(month) + "-" + pad(day) + "T" + pad(Math.floor(seconds / 3600)) + ":" + pad(Math.floor(seconds / 60) % 60) + ":" + pad(seconds % 60) + (fraction ? "." + fraction : "") + (value.offsetTicks < 0n ? "-" : "+") + pad(Math.floor(offsetMinutes / 60)) + ":" + pad(offsetMinutes % 60) + '"';
}

// dist/core/native-json-decimal.js
var utf82 = new TextEncoder();
var max64 = (1n << 64n) - 1n;
var max96 = (1n << 96n) - 1n;
var highLimit = 429496729n;
var lowLimit = 0x9999999999999999n;
var digit2 = (b) => b !== void 0 && b >= 48 && b <= 57;
function parseNumber(source2, allowExponent) {
  if (source2.length === 0)
    return void 0;
  const number = { digits: new Uint8Array(31), scale: 0, negative: false, hasNonZeroTail: false };
  let at6 = 0, out = 0, count2 = 0, tail = 0;
  if (source2[at6] === 45 || source2[at6] === 43) {
    number.negative = source2[at6] === 45;
    if (++at6 >= source2.length)
      return void 0;
  }
  const beforeStart = at6;
  while (source2[at6] === 48)
    at6++;
  if (at6 === source2.length)
    return { number, bytesConsumed: at6, usedExponent: false };
  const significantStart = at6;
  while (digit2(source2[at6])) {
    const b = source2[at6++];
    count2++;
    if (count2 >= 30)
      tail |= b - 48;
  }
  number.hasNonZeroTail = tail !== 0;
  const beforeCount = at6 - beforeStart, significantCount = at6 - significantStart;
  out = Math.min(significantCount, 30);
  number.digits.set(source2.subarray(significantStart, significantStart + out));
  number.scale = significantCount;
  if (at6 === source2.length)
    return { number, bytesConsumed: at6, usedExponent: false };
  let afterCount = 0;
  if (source2[at6] === 46) {
    const afterStart = ++at6;
    while (digit2(source2[at6])) {
      const b = source2[at6++];
      count2++;
      if (count2 >= 30)
        tail |= b - 48;
    }
    number.hasNonZeroTail = tail !== 0;
    afterCount = at6 - afterStart;
    let copyStart = afterStart;
    if (out === 0)
      while (copyStart < at6 && source2[copyStart] === 48) {
        number.scale--;
        copyStart++;
      }
    const copied = Math.min(at6 - copyStart, 30 - out);
    number.digits.set(source2.subarray(copyStart, copyStart + copied), out);
    out += copied;
    if (at6 === source2.length)
      return beforeCount === 0 && afterCount === 0 ? void 0 : { number, bytesConsumed: at6, usedExponent: false };
  }
  if (beforeCount === 0 && afterCount === 0)
    return void 0;
  if ((source2[at6] & ~32) !== 69)
    return { number, bytesConsumed: at6, usedExponent: false };
  if (!allowExponent || ++at6 === source2.length)
    return void 0;
  let negativeExponent = false;
  if (source2[at6] === 45 || source2[at6] === 43) {
    negativeExponent = source2[at6] === 45;
    if (++at6 === source2.length)
      return void 0;
  }
  if (!digit2(source2[at6]))
    return void 0;
  let exponent2 = 0;
  while (digit2(source2[at6])) {
    exponent2 = Math.min(4294967295, exponent2 * 10 + source2[at6++] - 48);
  }
  number.scale = negativeExponent ? Math.max(-2147483648, number.scale - exponent2) : Math.min(2147483647, number.scale + exponent2);
  return { number, bytesConsumed: at6, usedExponent: true };
}
function numberToDecimal(number) {
  const { digits: digits2, negative } = number;
  let at6 = 0, c = digits2[at6], e = number.scale;
  if (c === 0) {
    const negated = Number(BigInt.asIntN(32, -BigInt(e)));
    return new NativeJsonDecimalValue(0n, Math.min(28, Math.max(0, negated)), negative);
  }
  if (e > 29)
    return void 0;
  let low2 = 0n, high2 = 0n;
  while (e > -28) {
    e--;
    low2 = BigInt.asUintN(64, low2 * 10n + BigInt(c - 48));
    c = digits2[++at6];
    if (low2 >= max64 / 10n)
      break;
    if (c === 0) {
      while (e > 0) {
        e--;
        low2 = BigInt.asUintN(64, low2 * 10n);
        if (low2 >= max64 / 10n)
          break;
      }
      break;
    }
  }
  while ((e > 0 || c !== 0 && e > -28) && (high2 < highLimit || high2 === highLimit && (low2 < lowLimit || low2 === lowLimit && c <= 53))) {
    let coefficient = (high2 << 64n | low2) * 10n;
    if (c !== 0) {
      coefficient += BigInt(c - 48);
      c = digits2[++at6];
    }
    low2 = BigInt.asUintN(64, coefficient);
    high2 = BigInt.asUintN(32, coefficient >> 64n);
    e--;
  }
  if (c >= 53) {
    let round = true;
    if (c === 53 && (low2 & 1n) === 0n) {
      c = digits2[++at6];
      let zeroTail = !number.hasNonZeroTail;
      while (c !== 0 && zeroTail) {
        zeroTail = c === 48;
        c = digits2[++at6];
      }
      if (zeroTail)
        round = false;
    }
    if (round) {
      low2 = BigInt.asUintN(64, low2 + 1n);
      if (low2 === 0n) {
        high2 = BigInt.asUintN(32, high2 + 1n);
        if (high2 === 0n) {
          low2 = 0x999999999999999an;
          high2 = highLimit;
          e++;
        }
      }
    }
  }
  if (e > 0)
    return void 0;
  return e <= -29 ? new NativeJsonDecimalValue(0n, 28, negative) : new NativeJsonDecimalValue(high2 << 64n | low2, -e, negative);
}
function tryParseNativeJsonDecimalUtf8(source2, standardFormat = "") {
  if (!["", "\0", "G", "g", "E", "e", "F", "f"].includes(standardFormat))
    throw new NativeJsonValueError("FormatException", "Format specifier was invalid.");
  const parsed = parseNumber(source2, standardFormat !== "F" && standardFormat !== "f");
  if (!parsed || (standardFormat === "E" || standardFormat === "e") && !parsed.usedExponent)
    return void 0;
  const value = numberToDecimal(parsed.number);
  return value ? { value, bytesConsumed: parsed.bytesConsumed } : void 0;
}
function tryReadNativeJsonDecimal(text35) {
  const bytes = utf82.encode(text35), parsed = tryParseNativeJsonDecimalUtf8(bytes);
  return parsed?.bytesConsumed === bytes.length ? parsed.value : void 0;
}
function tryGetNativeJsonElementDecimal(element14) {
  const raw3 = element14.getRawText(), kind3 = element14.valueKind;
  if (kind3 !== "Number")
    throw new NativeJsonValueError("InvalidOperationException", `The requested operation requires an element of type 'Number', but the target element has type '${kind3}'.`, nativeJsonRethrowableExceptionSource);
  const value = tryReadNativeJsonDecimal(raw3);
  return { success: value !== void 0, value: value ?? new NativeJsonDecimalValue(0n) };
}
function formatNativeJsonDecimal(value) {
  if (!(value instanceof NativeJsonDecimalValue))
    throw new TypeError("A code-side actual CLR Decimal value is required.");
  const digits2 = value.coefficient.toString().padStart(value.scale + 1, "0");
  return (value.negative && value.coefficient !== 0n ? "-" : "") + (value.scale === 0 ? digits2 : digits2.slice(0, -value.scale) + "." + digits2.slice(-value.scale));
}
function writeNativeJsonDecimal(value, numberHandling = 0) {
  const text35 = formatNativeJsonDecimal(value);
  return numberHandling & 2 ? '"' + text35 + '"' : text35;
}
function compareNativeJsonDecimal(left, right) {
  if (right.coefficient === 0n)
    return left.coefficient === 0n ? 0 : left.negative ? -1 : 1;
  if (left.coefficient === 0n)
    return right.negative ? 1 : -1;
  if (left.negative !== right.negative)
    return left.negative ? -1 : 1;
  let a = left.coefficient, b = right.coefficient, scale = right.scale - left.scale, sign = right.negative ? -1 : 1;
  if (scale < 0) {
    [a, b] = [b, a];
    scale = -scale;
    sign = sign === 1 ? -1 : 1;
  }
  while (scale > 0) {
    a *= 10n ** BigInt(Math.min(9, scale));
    if (a > max96)
      return sign;
    scale -= 9;
  }
  return a === b ? 0 : a > b ? sign : sign === 1 ? -1 : 1;
}

// dist/core/native-json-serializer.js
var profilePolicies = Object.freeze(Object.fromEntries(["default", "web", "tool", "wire", "context"].map((profile) => [profile, Object.freeze({
  propertyNamingPolicy: profile === "web" || profile === "tool" ? "camel-case" : "none",
  propertyNameCaseInsensitive: profile === "web" || profile === "tool",
  numberHandling: profile === "web" || profile === "tool" ? 1 : 0,
  defaultIgnoreCondition: ["tool", "wire", "context"].includes(profile) ? "when-writing-null" : "never",
  encoder: profile === "context" ? "storage" : "basic-latin",
  maxDepth: profile === "context" ? 224 : 64,
  unmappedMemberHandling: profile === "tool" ? "disallow" : "skip"
})])));
function resolveNativeJsonSerializerPolicy(options = "default") {
  if (typeof options === "string") {
    const policy2 = Object.hasOwn(profilePolicies, options) ? profilePolicies[options] : void 0;
    if (!policy2)
      throw new TypeError(`Unsupported native JSON serializer profile: ${options}.`);
    return policy2;
  }
  if (!options || typeof options !== "object")
    throw new TypeError("Native JSON serializer policy is required.");
  const fields2 = ["propertyNamingPolicy", "propertyNameCaseInsensitive", "numberHandling", "defaultIgnoreCondition", "encoder", "maxDepth", "unmappedMemberHandling", "dictionaryKeyPolicy"];
  if (Reflect.ownKeys(options).some((key2) => typeof key2 !== "string" || !fields2.includes(key2)))
    throw new TypeError("Unsupported native JSON serializer policy option.");
  const policy = { ...options };
  if (!["none", "camel-case"].includes(policy.propertyNamingPolicy) || typeof policy.propertyNameCaseInsensitive !== "boolean" || !Number.isInteger(policy.numberHandling) || policy.numberHandling < 0 || policy.numberHandling > 7 || !["never", "when-writing-null", "when-writing-default"].includes(policy.defaultIgnoreCondition) || !["basic-latin", "storage", "unsafe-relaxed"].includes(policy.encoder) || !Number.isInteger(policy.maxDepth) || policy.maxDepth < 0 || policy.maxDepth > 2147483647 || !["skip", "disallow"].includes(policy.unmappedMemberHandling) || policy.dictionaryKeyPolicy !== void 0 && !["none", "camel-case"].includes(policy.dictionaryKeyPolicy))
    throw new TypeError("Invalid native JSON serializer policy.");
  return Object.freeze({ ...policy, maxDepth: policy.maxDepth || 64 });
}
var NativeJsonSerializerError = class extends Error {
  exceptionType;
  path;
  lineNumber;
  bytePositionInLine;
  nativeMessage;
  constructor(exceptionType, message, path, lineNumber, bytePositionInLine) {
    super(message);
    this.exceptionType = exceptionType;
    this.path = path;
    this.lineNumber = lineNumber;
    this.bytePositionInLine = bytePositionInLine;
    this.nativeMessage = message;
  }
};
var dictionaryPrimes = [3, 7, 11, 17, 23, 29, 37, 47, 59, 71, 89, 107, 131, 163, 197, 239, 293, 353, 431, 521, 631, 761, 919, 1103, 1327, 1597, 1931, 2333, 2801, 3371, 4049, 4861, 5839, 7013, 8419, 10103, 12143, 14591, 17519, 21023, 25229, 30293, 36353, 43627, 52361, 62851, 75431, 90523, 108631, 130363, 156437, 187751, 225307, 270371, 324449, 389357, 467237, 560689, 672827, 807403, 968897, 1162687, 1395263, 1674319, 2009191, 2411033, 2893249, 3471899, 4166287, 4999559, 5999471, 7199369];
function dictionaryPrime(min) {
  for (const prime2 of dictionaryPrimes)
    if (prime2 >= min)
      return prime2;
  for (let candidate2 = min | 1; candidate2 < 2147483647; candidate2 += 2) {
    let prime2 = true;
    for (let divisor = 3, limit = Math.floor(Math.sqrt(candidate2)); divisor <= limit; divisor += 2)
      if (candidate2 % divisor === 0) {
        prime2 = false;
        break;
      }
    if (prime2 && (candidate2 - 1) % 101 !== 0)
      return candidate2;
  }
  return min;
}
function checkDictionaryType(type2) {
  if (type2.keyType !== void 0 && type2.keyType !== "string")
    throw new TypeError("Only CLR String dictionary keys are supported.");
  if (type2.comparer !== void 0 && type2.comparer !== "ordinal")
    throw new TypeError("A custom dictionary comparer requires its original Source implementation.");
  if (type2.collection !== void 0 && type2.collection !== "System.Collections.Generic.Dictionary`2" && type2.collection !== "System.Collections.Generic.IReadOnlyDictionary`2")
    throw new TypeError("The declared dictionary collection requires its original Source converter.");
}
function dictionaryFailure(type2, message) {
  throw new NativeJsonSerializerError(type2, message, null, null, null);
}
function dictionaryKey(key2) {
  if (key2 === null)
    dictionaryFailure("ArgumentNullException", "Value cannot be null. (Parameter 'key')");
  if (typeof key2 !== "string")
    throw new TypeError("Native Dictionary requires a CLR String key.");
}
function dictionaryCapacity(capacity, minimum = 0) {
  if (!Number.isInteger(capacity) || capacity > 2147483647)
    throw new TypeError("Native Dictionary capacity requires a CLR Int32.");
  if (capacity < minimum)
    dictionaryFailure("ArgumentOutOfRangeException", "Specified argument was out of the range of valid values. (Parameter 'capacity')");
}
var NativeJsonDictionary = class extends Map {
  valueType;
  #slots = [];
  #indices = /* @__PURE__ */ new Map();
  #free = [];
  #version = 0;
  #capacity = 0;
  #default;
  constructor(valueType2, entries2 = [], capacity = 0) {
    super();
    if (arguments.length > 3)
      throw new TypeError("Unsupported native Dictionary constructor option.");
    if (!valueType2 || typeof valueType2 !== "object" || !valueType2.kind)
      throw new TypeError("The original CLR TValue descriptor is required.");
    if (valueType2.kind === "enum" && !valueType2.nullable && valueType2.zeroValue === void 0)
      throw new TypeError("The original CLR enum zero-value metadata is required for Dictionary TValue.");
    this.valueType = valueType2;
    this.#default = defaultValue(valueType2);
    dictionaryCapacity(capacity);
    if (capacity > 0)
      this.#capacity = dictionaryPrime(capacity);
    for (const [key2, value] of entries2)
      this.add(key2, value);
  }
  get size() {
    return this.#indices.size;
  }
  has(key2) {
    dictionaryKey(key2);
    return this.#indices.has(key2);
  }
  get(key2) {
    dictionaryKey(key2);
    const index2 = this.#indices.get(key2);
    return index2 === void 0 ? void 0 : this.#slots[index2].value;
  }
  getItem(key2) {
    dictionaryKey(key2);
    const index2 = this.#indices.get(key2);
    if (index2 === void 0)
      dictionaryFailure("KeyNotFoundException", `The given key '${key2}' was not present in the dictionary.`);
    return this.#slots[index2].value;
  }
  tryGetValue(key2) {
    dictionaryKey(key2);
    const index2 = this.#indices.get(key2);
    return { found: index2 !== void 0, value: index2 === void 0 ? cloneDefault(this.#default) : this.#slots[index2].value };
  }
  #insert(key2, value, behavior) {
    dictionaryKey(key2);
    const old = this.#indices.get(key2);
    if (old !== void 0) {
      if (behavior === "overwrite") {
        this.#slots[old].value = value;
        return true;
      }
      if (behavior === "throw")
        dictionaryFailure("ArgumentException", `An item with the same key has already been added. Key: ${key2}`);
      return false;
    }
    if (this.#capacity === 0)
      this.#capacity = dictionaryPrime(0);
    const free = this.#free.pop();
    const index2 = free ?? this.#slots.length;
    if (index2 === this.#capacity) {
      const twice = this.#capacity * 2;
      this.#capacity = twice > 2147483587 && this.#capacity < 2147483587 ? 2147483587 : dictionaryPrime(twice | 0);
    }
    this.#slots[index2] = { key: key2, value };
    this.#indices.set(key2, index2);
    this.#version++;
    return true;
  }
  set(key2, value) {
    this.#insert(key2, value, "overwrite");
    return this;
  }
  add(key2, value) {
    this.#insert(key2, value, "throw");
  }
  tryAdd(key2, value) {
    return this.#insert(key2, value, "skip");
  }
  delete(key2) {
    dictionaryKey(key2);
    const index2 = this.#indices.get(key2);
    if (index2 === void 0)
      return false;
    this.#slots[index2] = void 0;
    this.#indices.delete(key2);
    this.#free.push(index2);
    return true;
  }
  remove(key2) {
    const found = this.tryGetValue(key2);
    if (found.found)
      this.delete(key2);
    return { removed: found.found, value: found.value };
  }
  clear() {
    this.#slots = [];
    this.#indices.clear();
    this.#free = [];
  }
  ensureCapacity(capacity) {
    dictionaryCapacity(capacity);
    if (this.#capacity >= capacity)
      return this.#capacity;
    this.#capacity = dictionaryPrime(capacity);
    this.#version++;
    return this.#capacity;
  }
  trimExcess(capacity = this.size) {
    dictionaryCapacity(capacity, this.size);
    const size = dictionaryPrime(capacity);
    if (size >= this.#capacity)
      return;
    this.#slots = this.#slots.filter((entry) => entry !== void 0);
    this.#indices.clear();
    this.#slots.forEach((entry, index2) => this.#indices.set(entry.key, index2));
    this.#free = [];
    this.#capacity = size;
    this.#version++;
  }
  getEnumerator() {
    const dictionary2 = this, version = this.#version;
    let index2 = 0, current = Object.freeze([null, cloneDefault(this.#default)]);
    const checkVersion = () => {
      if (version !== dictionary2.#version)
        dictionaryFailure("InvalidOperationException", "Collection was modified; enumeration operation may not execute.");
    };
    return {
      moveNext() {
        checkVersion();
        while (index2 < dictionary2.#slots.length) {
          const entry = dictionary2.#slots[index2++];
          if (entry) {
            current = Object.freeze([entry.key, entry.value]);
            return true;
          }
        }
        index2 = dictionary2.#slots.length + 1;
        current = Object.freeze([null, cloneDefault(dictionary2.#default)]);
        return false;
      },
      get current() {
        return current;
      },
      get checkedCurrent() {
        if (index2 === 0 || index2 === dictionary2.#slots.length + 1)
          dictionaryFailure("InvalidOperationException", "Enumeration has either not started or has already finished.");
        return current;
      },
      reset() {
        checkVersion();
        index2 = 0;
        current = Object.freeze([null, cloneDefault(dictionary2.#default)]);
      },
      dispose() {
      }
    };
  }
  entries() {
    const enumerator = this.getEnumerator();
    return (function* () {
      while (enumerator.moveNext())
        yield [...enumerator.current];
      return void 0;
    })();
  }
  keys() {
    const iterator = this.entries();
    return (function* () {
      for (const [key2] of iterator)
        yield key2;
      return void 0;
    })();
  }
  values() {
    const iterator = this.entries();
    return (function* () {
      for (const [, value] of iterator)
        yield value;
      return void 0;
    })();
  }
  [Symbol.iterator]() {
    return this.entries();
  }
  forEach(callback, thisArg) {
    for (const [key2, value] of this)
      callback.call(thisArg, value, key2, this);
  }
};
function memberName(member8, options) {
  return member8.jsonName ?? (options.propertyNamingPolicy === "camel-case" ? nativeCamelCaseName(member8.name) : member8.name);
}
function clrType(type2) {
  if (type2.kind === "object" || type2.kind === "parse-value-converter")
    return type2.name;
  if (type2.kind === "dictionary")
    return `${type2.collection ?? "System.Collections.Generic.Dictionary`2"}[System.String,${clrType(type2.value)}]`;
  if (type2.kind === "array")
    return type2.clrArray ? `${clrType(type2.element)}[]` : `${type2.collection ?? "System.Collections.Generic.IReadOnlyList`1"}[${clrType(type2.element)}]`;
  const name = type2.kind === "enum" || type2.kind === "clr-enum" || type2.kind === "strict-enum" ? type2.name : `System.${{ string: "String", boolean: "Boolean", int32: "Int32", int64: "Int64", double: "Double", decimal: "Decimal", "json-element": "Text.Json.JsonElement", "date-time-offset": "DateTimeOffset" }[type2.kind]}`;
  return type2.nullable && type2.kind !== "string" ? `System.Nullable\`1[${name}]` : name;
}
function missingPropertyNames(members2, options) {
  let names3 = "";
  for (const member8 of members2) {
    names3 += (names3 ? ", " : "") + `'${memberName(member8, options)}'`;
    if (names3.length >= 60)
      break;
  }
  return names3;
}
function defaultValue(type2) {
  if (type2.kind === "object" || type2.kind === "array" || type2.kind === "dictionary" || type2.kind === "string" || type2.kind === "parse-value-converter" || type2.nullable)
    return null;
  if (type2.kind === "enum")
    return type2.zeroValue ?? type2.values[0];
  if (type2.kind === "clr-enum" || type2.kind === "strict-enum")
    return 0n;
  if (type2.kind === "date-time-offset")
    return new NativeJsonDateTimeOffsetValue(0n);
  if (type2.kind === "decimal")
    return new NativeJsonDecimalValue(0n);
  if (type2.kind === "json-element")
    return new NativeJsonElement();
  return type2.kind === "boolean" ? false : type2.kind === "int64" ? 0n : 0;
}
function cloneDefault(value) {
  if (value instanceof NativeJsonDateTimeOffsetValue || value instanceof NativeJsonDecimalValue)
    return value;
  if (value instanceof NativeJsonElement)
    return value.clone();
  if (value instanceof NativeJsonDictionary)
    return new NativeJsonDictionary(value.valueType, [...value].map(([name, item3]) => [name, cloneDefault(item3)]));
  if (value instanceof Map)
    return new Map([...value].map(([name, item3]) => [name, cloneDefault(item3)]));
  if (Array.isArray(value))
    return value.map(cloneDefault);
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([key2, item3]) => [key2, cloneDefault(item3)]));
  return value;
}
function objectDefaults(type2) {
  const value = {};
  for (const member8 of type2.members) {
    if (member8.ignore === "always")
      continue;
    const initial = member8.defaultValue ?? defaultValue(member8.type);
    value[member8.name] = cloneDefault(initial);
  }
  if (type2.extensionData)
    value[type2.extensionData] = cloneDefault(type2.extensionDataDefault ?? null);
  if (type2.tag)
    value.Type = type2.tag;
  return value;
}
var pathSpecialCharacters = /* @__PURE__ */ new Set([8, 9, 10, 12, 13, 32, 34, 39, 40, 41, 46, 47, 91, 92, 93, 133, 8232, 8233]);
function propertyPath(path, name) {
  for (let i = 0; i < name.length; i++)
    if (pathSpecialCharacters.has(name.charCodeAt(i)))
      return `${path}['${name}']`;
  return `${path}.${name}`;
}
function integer(text35, bits, quoted, longString3) {
  if (quoted && longString3)
    text35 = text35.replace(/\0+$/, "").replace(/^[\t\n\v\f\r ]+|[\t\n\v\f\r ]+$/g, "");
  if (!(quoted ? /^[+-]?\d+$/ : /^-?\d+$/).test(text35))
    return void 0;
  const n = BigInt(text35), limit = 1n << BigInt(bits - 1);
  return n >= -limit && n < limit ? n : void 0;
}
function prepareConverters(type2, encoder) {
  const enums = /* @__PURE__ */ new Map(), strictEnums = /* @__PURE__ */ new Map(), visited = /* @__PURE__ */ new Set();
  function visit(type3) {
    if (visited.has(type3))
      return;
    visited.add(type3);
    if (type3.kind === "clr-enum")
      enums.set(type3, prepareNativeJsonEnumConverter(type3, encoder));
    else if (type3.kind === "strict-enum")
      strictEnums.set(type3, createNativeStrictEnumConverter(type3));
    else if (type3.kind === "parse-value-converter") {
      if (type3.valueType !== "reference" || type3.handleNull !== false || typeof type3.name !== "string" || !type3.name || typeof type3.converter?.Read !== "function" || typeof type3.converter?.Write !== "function" || !Array.isArray(type3.writerOperations?.serializeMembers) || !Array.isArray(type3.writerOperations?.directMembers) || [...type3.writerOperations.serializeMembers, ...type3.writerOperations.directMembers].some((name) => typeof name !== "string"))
        throw new TypeError("The original reference-type ParseValue custom converter implementation is required.");
    } else if (type3.kind === "array") {
      if (type3.clrArray !== void 0 && type3.clrArray !== true)
        throw new TypeError("A CLR SZArray descriptor requires actual Type.IsSZArray metadata.");
      if (type3.clrArray && type3.collection !== void 0)
        throw new TypeError("A CLR SZArray descriptor cannot also declare a generic collection.");
      visit(type3.element);
    } else if (type3.kind === "dictionary")
      visit(type3.value);
    else if (type3.kind === "object") {
      for (const member8 of type3.members)
        if (member8.ignore !== "always")
          visit(member8.type);
    }
  }
  visit(type2);
  return { enums, strictEnums };
}
function deserializeNativeJson(text35, type2, options = "default") {
  const policy = resolveNativeJsonSerializerPolicy(options);
  const { enums, strictEnums } = prepareConverters(type2, policy.encoder);
  validateNativeJsonText(text35);
  const stack = [];
  let result2 = null, skipDepth, errorPath = "$";
  let capture;
  function error2(message, path, token, append2 = false, unsupported = false) {
    const position = nativeJsonPosition(text35, token.end);
    if (append2)
      message += ` Path: ${path} | LineNumber: ${position.lineNumber} | BytePositionInLine: ${position.bytePositionInLine}.`;
    throw new NativeJsonSerializerError(unsupported ? "NotSupportedException" : "JsonException", message, unsupported ? null : path, unsupported ? null : position.lineNumber, unsupported ? null : position.bytePositionInLine);
  }
  function conversion(type3, path, token) {
    const frame2 = stack.at(-1);
    const errorType = frame2?.type.kind === "object" && frame2.type.constructorParameters && type3.kind !== "object" && type3.kind !== "array" && type3.kind !== "dictionary" ? frame2.type : type3;
    return error2(`The JSON value could not be converted to ${clrType(errorType)}.`, path, token, true);
  }
  function readString4(token, target6, path) {
    try {
      return materializeProviderJson(token.value);
    } catch {
      return conversion(target6, path, token);
    }
  }
  function missingDiscriminator(frame2, token) {
    return error2(`The JSON payload for polymorphic interface or abstract type '${clrType(frame2.type)}' must specify a type discriminator.`, frame2.path, token, true, true);
  }
  function finishMetadata(frame2, token) {
    if (frame2.metadataPending === void 0)
      return;
    const base = frame2.type;
    if (base.kind !== "object" || !base.discriminator)
      return;
    const derived2 = base.discriminator.types[String(frame2.metadataPending)];
    if (!derived2)
      error2(`Read unrecognized type discriminator id '${frame2.metadataPending}'.`, frame2.path, token, true);
    frame2.type = derived2;
    frame2.value = objectDefaults(derived2);
    delete frame2.metadataPending;
  }
  function consume(token) {
    if (capture) {
      if ((token.type === "EndObject" || token.type === "EndArray") && token.depth === capture.depth) {
        capture.complete(text35.slice(capture.start, token.end), token);
        capture = void 0;
      }
      return;
    }
    if (skipDepth !== void 0) {
      if ((token.type === "EndObject" || token.type === "EndArray") && token.depth === skipDepth) {
        skipDepth = void 0;
        errorPath = stack.at(-1)?.path ?? "$";
      }
      return;
    }
    const frame2 = stack.at(-1);
    if (token.type === "PropertyName") {
      if (!frame2 || frame2.type.kind !== "object" && frame2.type.kind !== "dictionary")
        throw new Error("JSON property without an object frame.");
      finishMetadata(frame2, token);
      const keyPath = frame2.type.kind === "dictionary" ? frame2.dictionaryPath ?? frame2.path : frame2.path;
      const name = readString4(token, frame2.type.kind === "dictionary" ? { kind: "string" } : frame2.type, keyPath), path2 = propertyPath(frame2.path, name);
      errorPath = path2;
      if (frame2.type.kind === "dictionary") {
        frame2.dictionaryPath = path2;
        frame2.pending = { type: frame2.type.value, dictionaryKey: name, path: path2 };
        return;
      }
      const discriminator = frame2.type.discriminator;
      if (frame2.metadataName && (name === "$id" || name === "$ref" || name === frame2.metadataName && frame2.ordinaryMemberSeen))
        error2("The metadata property is either not supported by the type or is not the first property in the deserialized JSON object.", path2, token, true);
      if (name === frame2.metadataName) {
        if (frame2.metadataSeen)
          error2(`Deserialized object contains a duplicate '${name}' metadata property.`, path2, token, true);
        frame2.metadataSeen = true;
        frame2.pending = { path: path2, metadata: true };
        return;
      }
      if (discriminator)
        missingDiscriminator(frame2, token);
      frame2.ordinaryMemberSeen = true;
      const normalized2 = policy.propertyNameCaseInsensitive ? ordinalIgnoreCaseKey(name) : name;
      const member8 = frame2.type.members.find((member9) => {
        const candidate2 = memberName(member9, policy);
        return (policy.propertyNameCaseInsensitive ? ordinalIgnoreCaseKey(candidate2) : candidate2) === normalized2;
      });
      if (!member8 && !frame2.type.extensionData && (frame2.type.disallow ?? policy.unmappedMemberHandling === "disallow"))
        error2(`The JSON property '${name}' could not be mapped to any .NET member contained in type '${frame2.type.name}'.`, path2, token);
      frame2.pending = member8 && member8.ignore !== "always" && member8.readOnly !== true ? { type: member8.type, member: member8, path: path2 } : !member8 && frame2.type.extensionData ? { type: { kind: "json-element" }, extensionKey: name, path: path2 } : { path: path2 };
      return;
    }
    if (token.type === "EndObject" || token.type === "EndArray") {
      if (!frame2)
        throw new Error("JSON end without a frame.");
      errorPath = frame2.type.kind === "dictionary" ? frame2.dictionaryPath ?? frame2.path : frame2.path;
      const completedPath = errorPath;
      finishMetadata(frame2, token);
      if (frame2.type.kind === "object") {
        if (frame2.type.discriminator)
          missingDiscriminator(frame2, token);
        const missing2 = frame2.type.members.filter((member8) => member8.required && !frame2.seen.has(member8.name));
        if (missing2.length)
          error2(`JSON deserialization for type '${frame2.type.name}' was missing required properties including: ${missingPropertyNames(missing2, policy)}.`, frame2.path, token);
        for (const property2 of frame2.buffered) {
          try {
            frame2.value[property2.member.name] = deserializeNativeJson(property2.value.getRawText(), property2.member.type, { ...policy, numberHandling: property2.member.numberHandling ?? frame2.numberHandling });
          } catch (failure) {
            if (!(failure instanceof NativeJsonSerializerError) || failure.path === null)
              throw failure;
            const path2 = property2.path + failure.path.slice(1);
            const position = nativeJsonPosition(text35, token.end);
            const message = failure.nativeMessage.replace(/ Path: .*? \| LineNumber: \d+ \| BytePositionInLine: \d+\.$/s, ` Path: ${path2} | LineNumber: ${position.lineNumber} | BytePositionInLine: ${position.bytePositionInLine}.`);
            throw new NativeJsonSerializerError(failure.exceptionType, message, path2, position.lineNumber, position.bytePositionInLine);
          }
        }
      }
      stack.pop();
      frame2.assign(frame2.value);
      if (!stack.length && frame2.type.kind === "dictionary")
        errorPath = completedPath;
      return;
    }
    if (frame2?.pending?.metadata) {
      const { path: path2 } = frame2.pending;
      delete frame2.pending;
      if (token.type !== "String" && token.type !== "Number")
        error2(`The '$id', '$ref' or '$type' metadata properties must be JSON strings. Current token type is '${token.type}'.`, path2, token, true);
      if (token.type === "String")
        frame2.metadataPending = readString4(token, frame2.type, path2);
      else {
        const value = integer(token.value.number, 32, false, false);
        if (value === void 0)
          conversion(frame2.type, path2, token);
        frame2.metadataPending = Number(value);
      }
      errorPath = frame2.path;
      return;
    }
    let numberHandling = policy.numberHandling;
    let target6 = type2, path = "$", assign2 = (value) => {
      result2 = value;
    };
    if (frame2) {
      if (frame2.type.kind === "array") {
        target6 = frame2.type.element;
        numberHandling = frame2.numberHandling;
        const values3 = frame2.value;
        path = `${frame2.path}[${values3.length}]`;
        assign2 = (value) => {
          values3.push(value);
        };
      } else {
        const pending = frame2.pending;
        delete frame2.pending;
        if (!pending?.type) {
          if (token.type === "StartObject" || token.type === "StartArray")
            skipDepth = token.depth;
          else
            errorPath = frame2.path;
          return;
        }
        target6 = pending.type;
        numberHandling = frame2.type.kind === "dictionary" ? frame2.numberHandling : pending.member?.numberHandling ?? (frame2.type.kind === "object" ? frame2.type.numberHandling : void 0) ?? policy.numberHandling;
        path = pending.path;
        if (frame2.type.kind === "object" && frame2.type.constructorParameters && pending.member?.constructorParameter === false) {
          target6 = { kind: "json-element" };
          assign2 = (value) => {
            frame2.buffered.push({ member: pending.member, path, value });
            frame2.seen.add(pending.member.name);
          };
        } else {
          assign2 = (value) => {
            if (pending.dictionaryKey !== void 0) {
              frame2.value.set(pending.dictionaryKey, value);
              return;
            }
            const record45 = frame2.value;
            if (pending.extensionKey !== void 0 && frame2.type.kind === "object") {
              const extras = record45[frame2.type.extensionData] ??= /* @__PURE__ */ new Map();
              extras.set(pending.extensionKey, value);
            } else {
              record45[pending.member.name] = value;
              frame2.seen.add(pending.member.name);
            }
          };
        }
      }
    }
    const completed = assign2;
    assign2 = (value) => {
      completed(value);
      errorPath = frame2?.type.kind === "array" ? `${frame2.path}[${frame2.value.length}]` : frame2?.type.kind === "dictionary" ? frame2.dictionaryPath ?? frame2.path : frame2?.path ?? "$";
    };
    errorPath = path;
    if (target6.kind === "dictionary")
      checkDictionaryType(target6);
    if (token.type === "Null" && (target6.kind === "object" || target6.kind === "array" || target6.kind === "dictionary" || target6.kind === "string" || target6.kind === "parse-value-converter" || target6.nullable)) {
      assign2(null);
      return;
    }
    if (target6.kind === "json-element") {
      if (token.type === "StartObject" || token.type === "StartArray")
        capture = { depth: token.depth, start: token.start, complete: (raw3) => assign2(new NativeJsonElement(raw3, { maxDepth: policy.maxDepth })) };
      else
        assign2(new NativeJsonElement(text35.slice(token.start, token.end), { maxDepth: policy.maxDepth }));
      return;
    }
    if (target6.kind === "parse-value-converter") {
      const converterType = target6;
      const read2 = (raw3, endToken) => {
        const document = new NativeJsonDocument(raw3, { maxDepth: policy.maxDepth });
        try {
          assign2(converterType.converter.Read(document.rootElement, policy));
        } catch (failure) {
          if (failure instanceof NativeJsonSerializerError && failure.exceptionType === "JsonException") {
            const position = nativeJsonPosition(text35, endToken.end);
            if (failure.path === null)
              Object.defineProperty(failure, "path", { value: path });
            if (failure.lineNumber === null)
              Object.defineProperty(failure, "lineNumber", { value: position.lineNumber });
            if (failure.bytePositionInLine === null)
              Object.defineProperty(failure, "bytePositionInLine", { value: position.bytePositionInLine });
          }
          if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource && (failure.exceptionType === "InvalidOperationException" || failure.exceptionType === "FormatException"))
            conversion(converterType, path, endToken);
          throw failure;
        } finally {
          document.dispose();
        }
      };
      if (token.type === "StartObject" || token.type === "StartArray")
        capture = { depth: token.depth, start: token.start, complete: read2 };
      else
        read2(text35.slice(token.start, token.end), token);
      return;
    }
    if (target6.kind === "object" || target6.kind === "array" || target6.kind === "dictionary") {
      if (token.type !== (target6.kind === "array" ? "StartArray" : "StartObject"))
        conversion(target6, path, token);
      stack.push({ type: target6, path, value: target6.kind === "object" ? objectDefaults(target6) : target6.kind === "dictionary" ? new NativeJsonDictionary(target6.value) : [], seen: /* @__PURE__ */ new Set(), numberHandling: target6.kind === "object" ? target6.numberHandling ?? policy.numberHandling : numberHandling, buffered: [], metadataSeen: false, ordinaryMemberSeen: false, ...target6.kind === "object" && target6.discriminator ? { metadataName: target6.discriminator.name } : {}, assign: assign2 });
      if (target6.kind === "array")
        errorPath = `${path}[0]`;
      return;
    }
    if (target6.kind === "clr-enum") {
      const converter = enums.get(target6);
      if (!converter.supported)
        error2(`The type '${target6.name}' is not supported.`, path, token, true, true);
      const value = token.type === "String" ? converter.readString(readString4(token, target6, path)) : token.type === "Number" ? converter.readNumber(token.value.number) : void 0;
      if (value === void 0)
        conversion(target6, path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "strict-enum") {
      if (token.type !== "String")
        error2(`Expected a supported ${target6.enumName} name.`, path, token);
      let name;
      try {
        name = getNativeJsonString(text35.slice(token.start, token.stringEnd ?? token.end));
      } catch (failure) {
        if (failure instanceof NativeJsonValueError && failure.exceptionType === "InvalidOperationException" && failure.source === nativeJsonRethrowableExceptionSource)
          conversion(target6, path, token);
        throw failure;
      }
      const value = strictEnums.get(target6).readName(name);
      if (value === void 0)
        error2(`Expected a supported ${target6.enumName} name.`, path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "date-time-offset") {
      if (token.type !== "String")
        conversion(target6, path, token);
      let value;
      try {
        value = readNativeJsonDateTimeOffsetToken(text35.slice(token.start, token.stringEnd ?? token.end), target6.resolveLocalOffset);
      } catch (failure) {
        if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource)
          conversion(target6, path, token);
        throw failure;
      }
      if (value === void 0)
        conversion(target6, path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "enum") {
      if (token.type !== "String")
        error2(`Expected a supported ${target6.name.split(".").at(-1)} name.`, path, token);
      const value = readString4(token, target6, path);
      if (!target6.values.includes(value))
        error2(`Expected a supported ${target6.name.split(".").at(-1)} name.`, path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "string") {
      if (token.type !== "String")
        conversion(target6, path, token);
      assign2(readString4(token, target6, path));
      return;
    }
    if (target6.kind === "boolean") {
      if (token.type !== "True" && token.type !== "False")
        conversion(target6, path, token);
      assign2(token.type === "True");
      return;
    }
    if (target6.kind === "decimal") {
      if (token.type !== "Number" && !(token.type === "String" && numberHandling & 1))
        conversion(target6, path, token);
      const literal2 = token.type === "String" ? readString4(token, target6, path) : token.value.number;
      const value = tryReadNativeJsonDecimal(literal2);
      if (value === void 0)
        conversion(target6, path, token);
      assign2(value);
      return;
    }
    if (target6.kind === "double") {
      const quoted2 = token.type === "String";
      if (token.type !== "Number" && !(quoted2 && numberHandling & 5))
        conversion(target6, path, token);
      const literal2 = quoted2 ? readString4(token, target6, path) : token.value.number;
      const number2 = quoted2 && !(numberHandling & 1) && !["NaN", "Infinity", "-Infinity"].includes(literal2) ? void 0 : readNativeDouble(literal2, quoted2);
      if (number2 === void 0)
        conversion(target6, path, token);
      assign2(number2);
      return;
    }
    const quoted = token.type === "String", bits = target6.kind === "int64" ? 64 : 32;
    const numberText = quoted ? readString4(token, target6, path) : token.type === "Number" ? token.value.number : "";
    if (token.type !== "Number" && !(quoted && (numberHandling & 1 || target6.longString))) {
      if (target6.longString)
        error2("Expected an Int64 number or string.", path, token);
      conversion(target6, path, token);
    }
    const number = integer(numberText, bits, quoted, target6.longString ?? false);
    if (number === void 0) {
      if (quoted && target6.longString)
        error2("Expected an Int64 number or string.", path, token);
      conversion(target6, path, token);
    }
    assign2(target6.kind === "int64" ? number : Number(number));
  }
  try {
    scanNativeJson(text35, consume, { maxDepth: policy.maxDepth });
  } catch (error3) {
    if (!(error3 instanceof NativeJsonParseError))
      throw error3;
    const message = error3.message.replace(" LineNumber:", ` Path: ${errorPath} | LineNumber:`);
    throw new NativeJsonSerializerError("JsonException", message, errorPath, error3.lineNumber, error3.bytePositionInLine);
  }
  return result2;
}
function directCollectionWrite(type2, numberHandling) {
  if (type2.kind === "json-element" || type2.kind === "string" || type2.kind === "boolean" || type2.kind === "clr-enum" || type2.kind === "date-time-offset")
    return true;
  return (type2.kind === "int32" || type2.kind === "int64" || type2.kind === "double" || type2.kind === "decimal") && !type2.longString && numberHandling === 0;
}
var parseValueConverterWriterContexts = [];
function serializeNativeJson(value, type2, options = "default") {
  const policy = resolveNativeJsonSerializerPolicy(options);
  const { enums, strictEnums } = prepareConverters(type2, policy.encoder);
  const encoder = policy.encoder;
  const quote2 = (text35) => serializeNativeJsonString(text35, encoder);
  function encode3(value2, type3, path, depth = 0, numberHandling = policy.numberHandling, throughConverter = true) {
    if (type3.kind === "dictionary")
      checkDictionaryType(type3);
    if (throughConverter && depth >= policy.maxDepth)
      throw new NativeJsonSerializerError("JsonException", `A possible object cycle was detected. This can either be due to a cycle or if the object depth is larger than the maximum allowed depth of ${policy.maxDepth}. Consider using ReferenceHandler.Preserve on JsonSerializerOptions to support cycles. Path: ${path}.`, path, null, null);
    if (value2 === null)
      return "null";
    if (type3.kind === "parse-value-converter") {
      parseValueConverterWriterContexts.push({ path, depth, operations: type3.writerOperations });
      try {
        return type3.converter.Write(value2, policy);
      } finally {
        parseValueConverterWriterContexts.pop();
      }
    }
    if (type3.kind === "date-time-offset")
      return writeNativeJsonDateTimeOffset(value2);
    if (type3.kind === "decimal")
      return writeNativeJsonDecimal(value2, numberHandling);
    if (type3.kind === "clr-enum") {
      const converter = enums.get(type3);
      if (!converter.supported)
        throw new NativeJsonSerializerError("NotSupportedException", `The type '${type3.name}' is not supported. Path: ${path}.`, path, null, null);
      const encoded = converter.writeValue(value2);
      if (encoded === void 0)
        throw new NativeJsonSerializerError("JsonException", `The object or value could not be serialized. Path: ${path}.`, path, null, null);
      return encoded;
    }
    if (type3.kind === "strict-enum") {
      const name = strictEnums.get(type3).writeName(value2);
      if (name === void 0)
        throw new NativeJsonSerializerError("JsonException", `Unsupported ${type3.enumName} value.`, path, null, null);
      return quote2(name);
    }
    if (type3.kind === "json-element") {
      try {
        return value2.write(encoder, { maxDepth: policy.maxDepth, initialDepth: depth });
      } catch (failure) {
        if (!(failure instanceof NativeJsonValueError) || failure.exceptionType !== "InvalidOperationException" || failure.source !== nativeJsonRethrowableExceptionSource)
          throw failure;
        throw new NativeJsonSerializerError("JsonException", `The object or value could not be serialized. Path: ${path}.`, path, null, null);
      }
    }
    if (type3.kind === "dictionary") {
      const fields2 = [];
      for (const [key2, item3] of value2) {
        dictionaryKey(key2);
        const name = policy.dictionaryKeyPolicy === "camel-case" ? nativeCamelCaseName(key2) : key2;
        const directWrite = type3.collection !== "System.Collections.Generic.IReadOnlyDictionary`2" && directCollectionWrite(type3.value, numberHandling);
        fields2.push(quote2(name) + ":" + encode3(item3, type3.value, path, depth + 1, numberHandling, !directWrite));
      }
      return "{" + fields2.join(",") + "}";
    }
    if (type3.kind === "object") {
      const record45 = value2;
      let concrete = type3;
      const fields2 = [];
      if (type3.discriminator) {
        const derived2 = type3.discriminator.types[String(record45.Type)];
        if (!derived2)
          throw new TypeError("Unknown DTO discriminator.");
        concrete = derived2;
        fields2.push(quote2(type3.discriminator.name) + ":" + quote2(String(record45.Type)));
      }
      numberHandling = concrete.numberHandling ?? policy.numberHandling;
      for (const member8 of concrete.members) {
        if (member8.ignore === "always")
          continue;
        const item3 = record45[member8.name] === void 0 ? member8.defaultValue ?? defaultValue(member8.type) : record45[member8.name];
        const ignore = member8.ignore ?? (policy.defaultIgnoreCondition === "when-writing-null" ? "null" : policy.defaultIgnoreCondition === "when-writing-default" ? "default" : "never");
        if (item3 === null && (ignore === "null" || ignore === "default"))
          continue;
        if (ignore === "default" && member8.type.kind === "enum" && !member8.type.nullable && member8.type.zeroValue === void 0)
          throw new TypeError("Native enum CLR zero-value metadata is required for ignoring defaults.");
        if (ignore === "default" && (item3 === defaultValue(member8.type) || member8.type.kind === "json-element" && !member8.type.nullable && item3 instanceof NativeJsonElement && item3.isDefaultValue() || member8.type.kind === "date-time-offset" && !member8.type.nullable && item3 instanceof NativeJsonDateTimeOffsetValue && item3.isDefaultValue() || member8.type.kind === "decimal" && !member8.type.nullable && item3 instanceof NativeJsonDecimalValue && item3.isDefaultValue()))
          continue;
        const writer2 = parseValueConverterWriterContexts.at(-1), operations = writer2?.depth === depth ? writer2.operations : void 0;
        const serializeMember = operations?.serializeMembers.includes(member8.name) ?? false;
        const directMember = operations?.directMembers.includes(member8.name) ?? false;
        const text35 = item3 === null && !serializeMember ? "null" : encode3(item3, member8.type, propertyPath(path, member8.name), depth + 1, member8.numberHandling ?? numberHandling, !directMember);
        fields2.push(quote2(memberName(member8, policy)) + ":" + text35);
      }
      if (concrete.extensionData && record45[concrete.extensionData] != null)
        for (const [name, item3] of record45[concrete.extensionData])
          fields2.push(quote2(name) + ":" + encode3(item3, { kind: "json-element" }, propertyPath(path, concrete.extensionData), depth + 1, policy.numberHandling, false));
      return "{" + fields2.join(",") + "}";
    }
    if (type3.kind === "array")
      return "[" + value2.map((item3) => encode3(item3, type3.element, path, depth + 1, numberHandling, !directCollectionWrite(type3.element, numberHandling))).join(",") + "]";
    if (type3.kind === "int32" || type3.kind === "int64")
      return type3.longString ? quote2(String(value2)) : numberHandling & 2 ? '"' + String(value2) + '"' : String(value2);
    if (type3.kind === "double") {
      const number = value2;
      if (!Number.isFinite(number) && numberHandling & 6)
        return '"' + (Number.isNaN(number) ? "NaN" : number < 0 ? "-Infinity" : "Infinity") + '"';
      const text35 = writeNativeDouble(number);
      return numberHandling & 2 ? '"' + text35 + '"' : text35;
    }
    if (type3.kind === "enum" && !type3.values.includes(value2))
      throw new NativeJsonSerializerError("JsonException", `Unsupported ${type3.name.split(".").at(-1)} value.`, path, null, null);
    return typeof value2 === "string" ? quote2(value2) : String(value2);
  }
  const writer = parseValueConverterWriterContexts.at(-1);
  return encode3(value, type2, writer?.path ?? "$", writer?.depth ?? 0);
}
function readNativeDouble(text35, quoted) {
  if (quoted && ["NaN", "Infinity", "-Infinity"].includes(text35))
    return text35 === "NaN" ? NaN : text35 === "Infinity" ? Infinity : -Infinity;
  if (!/^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/.test(text35))
    return void 0;
  const value = Number(text35);
  return quoted && !Number.isFinite(value) ? void 0 : value;
}
function writeNativeDouble(value) {
  if (!Number.isFinite(value))
    throw new NativeJsonSerializerError("ArgumentException", ".NET number values such as positive and negative infinity cannot be written as valid JSON. To make it work when using 'JsonSerializer', consider specifying 'JsonNumberHandling.AllowNamedFloatingPointLiterals' (see https://learn.microsoft.com/dotnet/api/system.text.json.serialization.jsonnumberhandling).", null, null, null);
  if (Object.is(value, -0))
    return "-0";
  const sign = value < 0 ? "-" : "", parts2 = Math.abs(value).toString().split(/[eE]/), mantissa = parts2[0];
  const point = mantissa.indexOf("."), raw3 = mantissa.replace(".", ""), first = raw3.search(/[1-9]/);
  if (first < 0)
    return "0";
  const exponent2 = (point < 0 ? raw3.length : point) - first - 1 + Number(parts2[1] ?? 0), digits2 = raw3.slice(first).replace(/0+$/, "");
  if (exponent2 < -4 || exponent2 >= 17)
    return sign + digits2[0] + (digits2.length > 1 ? "." + digits2.slice(1) : "") + "E" + (exponent2 < 0 ? "-" : "+") + Math.abs(exponent2).toString().padStart(2, "0");
  const decimal3 = exponent2 + 1;
  return sign + (decimal3 <= 0 ? "0." + "0".repeat(-decimal3) + digits2 : decimal3 >= digits2.length ? digits2 + "0".repeat(decimal3 - digits2.length) : digits2.slice(0, decimal3) + "." + digits2.slice(decimal3));
}

// dist/core/native-json-dom-collections.js
var NativeJsonDomDependencyError = class extends Error {
  api;
  constructor(api) {
    super(`Original Source implementation is required for ${api}.`);
    this.api = api;
  }
};
var NativeJsonDomCollection = class {
  items;
  sourceCount;
  constructor(items, sourceCount) {
    this.items = items;
    this.sourceCount = sourceCount;
  }
  get count() {
    const count2 = this.sourceCount();
    domInt32(count2);
    return count2;
  }
  [Symbol.iterator]() {
    return this.items[Symbol.iterator]();
  }
};
function domFailure(type2, message, parameterName) {
  throw new NativeJsonValueError(type2, message, void 0, parameterName);
}
function domNull(value, parameter) {
  if (value === null || value === void 0)
    domFailure("ArgumentNullException", `Value cannot be null. (Parameter '${parameter}')`, parameter);
}
function domInt32(value) {
  if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647)
    throw new TypeError("A code-side CLR Int32 value is required.");
}
function versionFailure(ordered = false) {
  return domFailure("InvalidOperationException", ordered ? "Collection was modified after the enumerator was instantiated." : "Collection was modified; enumeration operation may not execute.");
}
function orderedIndex(index2, count2, insert = false) {
  domInt32(index2);
  if (index2 < 0 || (insert ? index2 > count2 : index2 >= count2))
    domFailure("ArgumentOutOfRangeException", "Specified argument was out of the range of valid values. (Parameter 'index')", "index");
}
function listIndex(index2, count2, insert = false) {
  domInt32(index2);
  if (index2 < 0 || (insert ? index2 > count2 : index2 >= count2))
    domFailure("ArgumentOutOfRangeException", (insert ? "Index must be within the bounds of the List." : "Index was out of range. Must be non-negative and less than the size of the collection.") + " (Parameter 'index')", "index");
}
function domNonNegative(value, parameter) {
  domInt32(value);
  if (value < 0)
    domFailure("ArgumentOutOfRangeException", `Non-negative number required. (Parameter '${parameter}')`, parameter);
}
function domNodeNonNegative(value, parameter) {
  domInt32(value);
  if (value < 0)
    domFailure("ArgumentOutOfRangeException", `{0} ('{1}') must be a non-negative value. (Parameter '${parameter}')`, parameter);
}
function domOrderedNonNegative(value, parameter) {
  domInt32(value);
  if (value < 0)
    domFailure("ArgumentOutOfRangeException", `${parameter} ('${value}') must be a non-negative value. (Parameter '${parameter}')
Actual value was ${value}.`, parameter);
}
function domIterator(enumerator) {
  return { next: () => enumerator.moveNext() ? { done: false, value: enumerator.current } : { done: true, value: void 0 }, [Symbol.iterator]() {
    return this;
  } };
}
var primes = [3, 7, 11, 17, 23, 29, 37, 47, 59, 71, 89, 107, 131, 163, 197, 239, 293, 353, 431, 521, 631, 761, 919, 1103, 1327, 1597, 1931, 2333, 2801, 3371, 4049, 4861, 5839, 7013, 8419, 10103, 12143, 14591, 17519, 21023, 25229, 30293, 36353, 43627, 52361, 62851, 75431, 90523, 108631, 130363, 156437, 187751, 225307, 270371, 324449, 389357, 467237, 560689, 672827, 807403, 968897, 1162687, 1395263, 1674319, 2009191, 2411033, 2893249, 3471899, 4166287, 4999559, 5999471, 7199369];
function prime(minimum) {
  for (const value of primes)
    if (value >= minimum)
      return value;
  for (let candidate2 = minimum | 1; candidate2 < 2147483647; candidate2 += 2) {
    let isPrime = true;
    for (let divisor = 3, limit = Math.floor(Math.sqrt(candidate2)); divisor <= limit; divisor += 2)
      if (candidate2 % divisor === 0) {
        isPrime = false;
        break;
      }
    if (isPrime && (candidate2 - 1) % 101 !== 0)
      return candidate2;
  }
  return minimum;
}
function nativeJsonDomStringHash(text35, seed) {
  if (typeof seed !== "bigint" || seed < 0n || seed > 0xffffffffffffffffn)
    throw new TypeError("The actual SourceHost CLR UInt64 Marvin.DefaultSeed is required.");
  let p0 = Number(seed & 0xffffffffn), p1 = Number(seed >> 32n & 0xffffffffn);
  const rotate2 = (value, shift) => (value << shift | value >>> 32 - shift) >>> 0;
  const block = () => {
    p1 = (p1 ^ p0) >>> 0;
    p0 = rotate2(p0, 20);
    p0 = p0 + p1 >>> 0;
    p1 = rotate2(p1, 9);
    p1 = (p1 ^ p0) >>> 0;
    p0 = rotate2(p0, 27);
    p0 = p0 + p1 >>> 0;
    p1 = rotate2(p1, 19);
  };
  let at6 = 0;
  for (; at6 + 1 < text35.length; at6 += 2) {
    p0 = p0 + (text35.charCodeAt(at6) | text35.charCodeAt(at6 + 1) << 16) >>> 0;
    block();
  }
  p0 = p0 + (at6 < text35.length ? 8388608 | text35.charCodeAt(at6) : 128) >>> 0;
  block();
  block();
  return p0 ^ p1;
}
var NativeJsonDomOrdinalIgnoreCaseContext = class {
  #uppercase;
  #equals;
  constructor(uppercase, equals) {
    if (typeof uppercase !== "function" || typeof equals !== "function")
      throw new TypeError("Actual SourceHost CLR ordinal callbacks are required.");
    this.#uppercase = uppercase;
    this.#equals = equals;
  }
  uppercase(text35) {
    return this.#uppercase(text35);
  }
  equals(left, right) {
    return this.#equals(left, right);
  }
};
function ascii2(text35) {
  for (let at6 = 0; at6 < text35.length; at6++)
    if (text35.charCodeAt(at6) > 127)
      return false;
  return true;
}
var NativeJsonDomHashContext = class {
  ordinalIgnoreCase;
  #seed;
  constructor(seed, ordinalIgnoreCase) {
    this.ordinalIgnoreCase = ordinalIgnoreCase;
    if (typeof seed !== "bigint" || seed < 0n || seed > 0xffffffffffffffffn)
      throw new TypeError("The actual SourceHost CLR UInt64 Marvin.DefaultSeed is required.");
    this.#seed = seed;
    if (ordinalIgnoreCase !== void 0 && !(ordinalIgnoreCase instanceof NativeJsonDomOrdinalIgnoreCaseContext))
      throw new TypeError("An actual SourceHost nominal CLR ordinal context is required.");
  }
  uppercase(text35) {
    if (ascii2(text35))
      return ordinalIgnoreCaseKey(text35);
    if (this.ordinalIgnoreCase === void 0)
      throw new NativeJsonDomDependencyError("SourceHost Globalization.Ordinal.ToUpperOrdinal Unicode context");
    const result2 = this.ordinalIgnoreCase.uppercase(text35);
    if (typeof result2 !== "string" || result2.length !== text35.length)
      throw new TypeError("Actual CLR ordinal uppercase must preserve UTF16 length.");
    return result2;
  }
  hash(text35, caseInsensitive) {
    return nativeJsonDomStringHash(caseInsensitive ? this.uppercase(text35) : text35, this.#seed);
  }
  keysEqual(left, right, caseInsensitive) {
    if (!caseInsensitive)
      return left === right;
    if (ascii2(left) && ascii2(right))
      return ordinalIgnoreCaseKey(left) === ordinalIgnoreCaseKey(right);
    if (this.ordinalIgnoreCase === void 0)
      throw new NativeJsonDomDependencyError("SourceHost StringComparer.OrdinalIgnoreCase Unicode context");
    const equal8 = this.ordinalIgnoreCase.equals(left, right);
    if (typeof equal8 !== "boolean")
      throw new TypeError("An actual CLR OrdinalIgnoreCase Boolean result is required.");
    return equal8;
  }
};
var NativeJsonDomOrderedDictionary = class {
  defaultValue;
  hashContext;
  caseInsensitive;
  #entries = [];
  #buckets = [];
  #count = 0;
  #version = 0;
  #keysEqual;
  constructor(defaultValue2, hashContext, caseInsensitive = false, capacity = 0) {
    this.defaultValue = defaultValue2;
    this.hashContext = hashContext;
    this.caseInsensitive = caseInsensitive;
    if (!(hashContext instanceof NativeJsonDomHashContext))
      throw new TypeError("The actual SourceHost NativeJsonDomHashContext is required; no fallback seed is used.");
    domOrderedNonNegative(capacity, "capacity");
    this.#keysEqual = (left, right) => hashContext.keysEqual(left, right, caseInsensitive);
    if (capacity > 0)
      this.#resize(prime(capacity));
  }
  get count() {
    return this.#count;
  }
  get capacity() {
    return this.#entries.length;
  }
  #keyCheck(key2) {
    domNull(key2, "key");
    if (typeof key2 !== "string")
      throw new TypeError("A code-side CLR String key is required.");
  }
  #find(key2) {
    this.#keyCheck(key2);
    const hash = this.hashContext.hash(key2, this.caseInsensitive) >>> 0;
    if (!this.#buckets.length)
      return { index: -1, hash };
    let index2 = this.#buckets[hash % this.#buckets.length] - 1, collisions = 0;
    while (index2 >= 0 && index2 < this.#entries.length) {
      const entry = this.#entries[index2];
      if (entry.hash === hash && this.#keysEqual(entry.key, key2))
        return { index: index2, hash };
      index2 = entry.next;
      if (++collisions > this.#entries.length)
        domFailure("InvalidOperationException", "Operations that change non-concurrent collections must have exclusive access. A concurrent update was performed on this collection and corrupted its state. The collection's state is no longer correct.");
    }
    return { index: -1, hash };
  }
  indexOf(key2) {
    return this.#find(key2).index;
  }
  tryGetValue(key2) {
    const index2 = this.indexOf(key2);
    return { found: index2 >= 0, value: index2 < 0 ? this.defaultValue : this.#entries[index2].value, index: index2 };
  }
  getAt(index2) {
    orderedIndex(index2, this.#count);
    const entry = this.#entries[index2];
    return [entry.key, entry.value];
  }
  #push(entry, index2) {
    const bucket = entry.hash % this.#buckets.length;
    entry.next = this.#buckets[bucket] - 1;
    this.#buckets[bucket] = index2 + 1;
  }
  #resize(capacity) {
    const entries2 = new Array(capacity), buckets = new Array(capacity).fill(0);
    for (let index2 = 0; index2 < this.#count; index2++)
      entries2[index2] = { ...this.#entries[index2] };
    this.#buckets = buckets;
    for (let index2 = 0; index2 < this.#count; index2++)
      this.#push(entries2[index2], index2);
    this.#entries = entries2;
  }
  #repair(index2, shift, remove2 = false) {
    const entry = this.#entries[index2], bucket = entry.hash % this.#buckets.length;
    if (this.#buckets[bucket] === index2 + 1) {
      this.#buckets[bucket] = remove2 ? entry.next + 1 : this.#buckets[bucket] + shift;
      return;
    }
    let previous = this.#buckets[bucket] - 1, collisions = 0;
    while (true) {
      const item3 = this.#entries[previous];
      if (item3.next === index2) {
        item3.next = remove2 ? entry.next : item3.next + shift;
        return;
      }
      previous = item3.next;
      if (++collisions > this.#entries.length)
        domFailure("InvalidOperationException", "Operations that change non-concurrent collections must have exclusive access.");
    }
  }
  #insert(index2, key2, value, behavior) {
    const found = this.#find(key2);
    if (found.index >= 0) {
      if (behavior === "throw")
        domFailure("ArgumentException", `An item with the same key has already been added. Key: ${key2} (Parameter 'key')`, "key");
      return { added: false, index: found.index };
    }
    if (index2 < 0)
      index2 = this.#count;
    if (!this.#buckets.length)
      this.#resize(prime(0));
    if (this.#count === this.capacity)
      this.#resize(this.capacity * 2 > 2147483587 && this.capacity < 2147483587 ? 2147483587 : prime(this.capacity * 2));
    for (let at6 = this.#count - 1; at6 >= index2; at6--) {
      this.#entries[at6 + 1] = { ...this.#entries[at6] };
      this.#repair(at6, 1);
    }
    const entry = { key: key2, value, hash: found.hash, next: -1 };
    this.#entries[index2] = entry;
    this.#push(entry, index2);
    this.#count++;
    this.#version++;
    return { added: true, index: index2 };
  }
  add(key2, value) {
    this.#insert(-1, key2, value, "throw");
  }
  tryAdd(key2, value) {
    return this.#insert(-1, key2, value, "skip");
  }
  insert(index2, key2, value) {
    orderedIndex(index2, this.#count, true);
    this.#insert(index2, key2, value, "throw");
  }
  setAt(index2, value) {
    orderedIndex(index2, this.#count);
    this.#entries[index2].value = value;
  }
  setPairAt(index2, key2, value) {
    orderedIndex(index2, this.#count);
    this.#keyCheck(key2);
    const entry = this.#entries[index2];
    if (this.#keysEqual(entry.key, key2)) {
      entry.value = value;
      return;
    }
    const found = this.#find(key2);
    if (found.index >= 0)
      domFailure("ArgumentException", `An item with the same key has already been added. Key: ${key2} (Parameter 'key')`, "key");
    this.#repair(index2, 0, true);
    entry.hash = found.hash;
    entry.key = key2;
    entry.value = value;
    this.#push(entry, index2);
    this.#version++;
  }
  removeAt(index2) {
    orderedIndex(index2, this.#count);
    this.#repair(index2, 0, true);
    for (let at6 = index2 + 1; at6 < this.#count; at6++) {
      this.#entries[at6 - 1] = { ...this.#entries[at6] };
      this.#repair(at6, -1);
    }
    this.#entries[--this.#count] = void 0;
    this.#version++;
  }
  remove(key2) {
    const item3 = this.tryGetValue(key2);
    if (item3.found)
      this.removeAt(item3.index);
    return { removed: item3.found, value: item3.value };
  }
  clear() {
    if (this.#count) {
      this.#buckets.fill(0);
      this.#entries.fill(void 0, 0, this.#count);
      this.#count = 0;
      this.#version++;
    }
  }
  copyTo(array11, index2) {
    domNull(array11, "array");
    domOrderedNonNegative(index2, "arrayIndex");
    if (array11.length - index2 < this.#count)
      domFailure("ArgumentException", "Destination array is not long enough to copy all the items in the collection. Check array index and length.");
    for (let at6 = 0; at6 < this.#count; at6++)
      array11[index2++] = this.getAt(at6);
  }
  getEnumerator() {
    const dictionary2 = this, version = this.#version;
    let index2 = 0, current = [null, this.defaultValue];
    const check = () => {
      if (version !== dictionary2.#version)
        versionFailure(true);
    };
    return {
      moveNext() {
        check();
        if (index2 < dictionary2.#count) {
          current = dictionary2.getAt(index2++);
          return true;
        }
        current = [null, dictionary2.defaultValue];
        return false;
      },
      get current() {
        return current;
      },
      get checkedCurrent() {
        return current;
      },
      reset() {
        check();
        index2 = 0;
        current = [null, dictionary2.defaultValue];
      },
      dispose() {
      }
    };
  }
  entries() {
    return domIterator(this.getEnumerator());
  }
};
var NativeJsonDomList = class {
  defaultValue;
  #items = [];
  #size = 0;
  #version = 0;
  constructor(defaultValue2, items, capacity = 0) {
    this.defaultValue = defaultValue2;
    domNonNegative(capacity, "capacity");
    if (items !== void 0) {
      this.#items = [...items];
      this.#size = items.length;
    } else
      this.#items = new Array(capacity).fill(defaultValue2);
  }
  get count() {
    return this.#size;
  }
  #grow(minimum) {
    let capacity = this.#items.length ? this.#items.length * 2 : 4;
    if (capacity > 2147483591)
      capacity = 2147483591;
    if (capacity < minimum)
      capacity = minimum;
    while (this.#items.length < capacity)
      this.#items.push(this.defaultValue);
  }
  get(index2) {
    listIndex(index2, this.#size);
    return this.#items[index2];
  }
  set(index2, value) {
    listIndex(index2, this.#size);
    this.#items[index2] = value;
    this.#version++;
  }
  add(value) {
    this.#version++;
    if (this.#size === this.#items.length)
      this.#grow(this.#size + 1);
    this.#items[this.#size++] = value;
  }
  insert(index2, value) {
    listIndex(index2, this.#size, true);
    if (this.#size === this.#items.length)
      this.#grow(this.#size + 1);
    for (let at6 = this.#size; at6 > index2; at6--)
      this.#items[at6] = this.#items[at6 - 1];
    this.#items[index2] = value;
    this.#size++;
    this.#version++;
  }
  indexOf(value) {
    for (let at6 = 0; at6 < this.#size; at6++)
      if (this.#items[at6] === value)
        return at6;
    return -1;
  }
  remove(value) {
    const index2 = this.indexOf(value);
    if (index2 < 0)
      return false;
    this.removeAt(index2);
    return true;
  }
  removeAt(index2) {
    listIndex(index2, this.#size);
    this.#size--;
    for (let at6 = index2; at6 < this.#size; at6++)
      this.#items[at6] = this.#items[at6 + 1];
    this.#items[this.#size] = this.defaultValue;
    this.#version++;
  }
  removeAll(match) {
    domNull(match, "match");
    let free = 0;
    while (free < this.#size && !match(this.#items[free]))
      free++;
    if (free >= this.#size)
      return 0;
    let current = free + 1;
    while (current < this.#size) {
      while (current < this.#size && match(this.#items[current]))
        current++;
      if (current < this.#size)
        this.#items[free++] = this.#items[current++];
    }
    for (let at6 = free; at6 < this.#size; at6++)
      this.#items[at6] = this.defaultValue;
    const removed = this.#size - free;
    this.#size = free;
    this.#version++;
    return removed;
  }
  removeRange(index2, count2) {
    domNonNegative(index2, "index");
    domNonNegative(count2, "count");
    if (this.#size - index2 < count2)
      domFailure("ArgumentException", "Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.");
    if (!count2)
      return;
    this.#size -= count2;
    for (let at6 = index2; at6 < this.#size; at6++)
      this.#items[at6] = this.#items[at6 + count2];
    this.#version++;
    for (let at6 = this.#size; at6 < this.#size + count2; at6++)
      this.#items[at6] = this.defaultValue;
  }
  clear() {
    this.#version++;
    this.#items.fill(this.defaultValue, 0, this.#size);
    this.#size = 0;
  }
  copyTo(array11, index2) {
    domNull(array11, "destinationArray");
    domInt32(index2);
    if (index2 < 0)
      domFailure("ArgumentOutOfRangeException", `destinationIndex ('${index2}') must be greater than or equal to '0'. (Parameter 'destinationIndex')
Actual value was ${index2}.`, "destinationIndex");
    if (index2 + this.#size > array11.length)
      domFailure("ArgumentException", "Destination array was not long enough. Check the destination index, length, and the array's lower bounds. (Parameter 'destinationArray')", "destinationArray");
    for (let at6 = 0; at6 < this.#size; at6++)
      array11[index2++] = this.#items[at6];
  }
  toArray() {
    return this.#items.slice(0, this.#size);
  }
  getEnumerator() {
    const list5 = this, version = this.#version;
    let index2 = 0, current = this.defaultValue;
    const check = () => {
      if (version !== list5.#version)
        versionFailure();
    };
    return {
      moveNext() {
        check();
        if (index2 < list5.#size) {
          current = list5.#items[index2++];
          return true;
        }
        index2 = list5.#size + 1;
        current = list5.defaultValue;
        return false;
      },
      get current() {
        return current;
      },
      get checkedCurrent() {
        if (index2 === 0 || index2 === list5.#size + 1)
          domFailure("InvalidOperationException", "Enumeration has either not started or has already finished.");
        return current;
      },
      reset() {
        check();
        index2 = 0;
        current = list5.defaultValue;
      },
      dispose() {
      }
    };
  }
  values() {
    return domIterator(this.getEnumerator());
  }
};

// dist/core/native-json-dom.js
function dependency(api) {
  throw new NativeJsonDomDependencyError(api);
}
function wrong(type2) {
  return domFailure("InvalidOperationException", `The node must be of type '${type2}'.`);
}
function nodeOptions(options) {
  if (options === void 0)
    return void 0;
  if (!options || Reflect.ownKeys(options).some((name) => name !== "propertyNameCaseInsensitive") || typeof options.propertyNameCaseInsensitive !== "boolean")
    throw new TypeError("Original JsonNodeOptions metadata is required.");
  return Object.freeze({ ...options });
}
function nodeInput(node2) {
  if (node2 !== null && !(node2 instanceof NativeJsonDomNode))
    throw new TypeError("A NativeJsonDomNode or CLR null is required.");
}
function propertyName(name) {
  domNull(name, "propertyName");
  if (typeof name !== "string")
    throw new TypeError("A code-side CLR String propertyName is required.");
}
var pathSpecialCharacters2 = /* @__PURE__ */ new Set([8, 9, 10, 12, 13, 32, 34, 39, 40, 41, 46, 47, 91, 92, 93, 133, 8232, 8233]);
function pathProperty(name) {
  for (let at6 = 0; at6 < name.length; at6++)
    if (pathSpecialCharacters2.has(name.charCodeAt(at6)))
      return `['${name}']`;
  return "." + name;
}
var primitiveKinds = Object.freeze({
  "System.String": "String",
  "System.Char": "String",
  "System.Boolean": "Undefined",
  "System.SByte": "Number",
  "System.Byte": "Number",
  "System.Int16": "Number",
  "System.UInt16": "Number",
  "System.Int32": "Number",
  "System.UInt32": "Number",
  "System.Int64": "Number",
  "System.UInt64": "Number",
  "System.Single": "Number",
  "System.Double": "Number",
  "System.Decimal": "Number",
  "System.DateTime": "String",
  "System.DateTimeOffset": "String",
  "System.TimeSpan": "String",
  "System.DateOnly": "String",
  "System.TimeOnly": "String",
  "System.Guid": "String",
  "System.Uri": "String",
  "System.Version": "String",
  "System.Half": "Number",
  "System.UInt128": "Number",
  "System.Int128": "Number"
});
var primitiveSerializerKinds = Object.freeze({
  "System.String": "string",
  "System.Char": "string",
  "System.Boolean": "boolean",
  "System.Int32": "int32",
  "System.Int64": "int64",
  "System.Double": "double",
  "System.Decimal": "decimal",
  "System.DateTimeOffset": "date-time-offset"
});
var nativeJsonDomTypes = Object.freeze({
  string: Object.freeze({ clrType: "System.String", jsonType: { kind: "string" } }),
  boolean: Object.freeze({ clrType: "System.Boolean", jsonType: { kind: "boolean" } }),
  int32: Object.freeze({ clrType: "System.Int32", jsonType: { kind: "int32" } }),
  int64: Object.freeze({ clrType: "System.Int64", jsonType: { kind: "int64" } }),
  double: Object.freeze({ clrType: "System.Double", jsonType: { kind: "double" } }),
  decimal: Object.freeze({ clrType: "System.Decimal", jsonType: { kind: "decimal" } }),
  element: Object.freeze({ clrType: "System.Text.Json.JsonElement", jsonType: { kind: "json-element" } }),
  dateTimeOffset: Object.freeze({ clrType: "System.DateTimeOffset", jsonType: { kind: "date-time-offset" } })
});
function clr(request) {
  return typeof request === "string" ? request : request.clrType;
}
function requestDescriptor(request) {
  if (typeof request !== "string")
    return request.jsonType;
  return Object.values(nativeJsonDomTypes).find((info) => info.clrType === request)?.jsonType;
}
function valueDefault(request) {
  if (typeof request !== "string" && request.nullableUnderlyingClrType !== void 0)
    return null;
  if (typeof request !== "string" && request.defaultValue !== void 0)
    return request.defaultValue;
  const type2 = clr(request);
  if (type2 === "System.Boolean")
    return false;
  if (type2 === "System.Char")
    return "\0";
  if (type2 === "System.Int64" || type2 === "System.UInt64")
    return 0n;
  if (type2 === "System.Decimal")
    return new NativeJsonDecimalValue(0n);
  if (primitiveKinds[type2] === "Number") {
    if (!["System.Int32", "System.Int16", "System.UInt16", "System.SByte", "System.Byte", "System.UInt32", "System.Double", "System.Single"].includes(type2))
      dependency(`CLR default(${type2}) unique value representation`);
    return 0;
  }
  if (type2 === "System.Text.Json.JsonElement")
    return new NativeJsonElement();
  if (type2 === "System.DateTimeOffset")
    return new NativeJsonDateTimeOffsetValue(0n);
  if (primitiveKinds[type2] === "String" && !["System.String", "System.Uri", "System.Version"].includes(type2))
    dependency(`CLR default(${type2}) actual nominal value`);
  if (typeof request !== "string" && request.isValueType)
    dependency(`CLR default(${type2}) actual nominal value`);
  if (!["System.String", "System.Object", "System.Uri", "System.Version"].includes(type2) && (typeof request === "string" || request.isValueType === void 0))
    dependency(`CLR default(${type2}) actual value/reference type metadata`);
  return null;
}
function writeContext(options) {
  if (Reflect.ownKeys(options).some((key2) => !["encoder", "maxDepth", "indented", "serializerOptions"].includes(String(key2))))
    dependency("JsonWriterOptions option");
  const policy = options.serializerOptions === void 0 ? void 0 : resolveNativeJsonSerializerPolicy(options.serializerOptions);
  const maxDepth = options.maxDepth ?? policy?.maxDepth ?? 1e3;
  if (!Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 2147483647)
    throw new TypeError("A code-side CLR non-negative Int32 MaxDepth is required.");
  return { encoder: options.encoder ?? policy?.encoder ?? "basic-latin", maxDepth: maxDepth || 1e3, indented: options.indented ?? false, serializerOptions: options.serializerOptions };
}
function startContainer(context3, depth) {
  if (depth >= context3.maxDepth)
    throw new NativeJsonValueError("InvalidOperationException", `CurrentDepth (${depth}) is equal to or larger than the maximum allowed depth of ${context3.maxDepth}. Cannot write the next JSON object or array.`, nativeJsonRethrowableExceptionSource);
}
function indentJson(text35, depth, maxDepth) {
  const tokens = [];
  scanNativeJson(text35, (token) => tokens.push(token), { maxDepth });
  const stack = [];
  let result2 = "";
  const prefix4 = () => {
    const parent = stack.at(-1);
    if (parent && !parent.object) {
      if (parent.count++)
        result2 += ",";
      result2 += "\n" + "  ".repeat(depth + stack.length);
    }
  };
  for (const token of tokens) {
    if (token.type === "PropertyName") {
      const parent = stack.at(-1);
      if (parent.count++)
        result2 += ",";
      result2 += "\n" + "  ".repeat(depth + stack.length) + text35.slice(token.start, token.stringEnd) + ": ";
    } else if (token.type === "StartObject" || token.type === "StartArray") {
      prefix4();
      result2 += token.type === "StartObject" ? "{" : "[";
      stack.push({ object: token.type === "StartObject", count: 0 });
    } else if (token.type === "EndObject" || token.type === "EndArray") {
      const parent = stack.pop();
      if (parent.count)
        result2 += "\n" + "  ".repeat(depth + stack.length);
      result2 += token.type === "EndObject" ? "}" : "]";
    } else {
      prefix4();
      result2 += text35.slice(token.start, token.end);
    }
  }
  return result2;
}
function writeElement(element14, context3, depth) {
  const text35 = element14.write(context3.encoder, { maxDepth: context3.maxDepth, initialDepth: depth });
  return context3.indented ? indentJson(text35, depth, context3.maxDepth) : text35;
}
function writeChild(node2, context3, depth) {
  return node2 === null ? "null" : node2.writeCore(context3, depth);
}
var NativeJsonDomNode = class _NativeJsonDomNode {
  #parent = null;
  #options;
  #hashContext;
  constructor(options, hashContext) {
    this.#options = nodeOptions(options);
    this.#hashContext = hashContext;
    if (hashContext !== void 0 && !(hashContext instanceof NativeJsonDomHashContext))
      throw new TypeError("An actual SourceHost NativeJsonDomHashContext is required.");
  }
  get parent() {
    return this.#parent;
  }
  get options() {
    if (this.#options === void 0 && this.#parent !== null)
      this.#options = this.#parent.options;
    return this.#options;
  }
  get hashContext() {
    return this.#hashContext ?? this.#parent?.hashContext;
  }
  get root() {
    let node2 = this;
    while (node2.parent !== null)
      node2 = node2.parent;
    return node2;
  }
  get underlyingElement() {
    return void 0;
  }
  asObject() {
    return this instanceof NativeJsonDomObject ? this : wrong("JsonObject");
  }
  asArray() {
    return this instanceof NativeJsonDomArray ? this : wrong("JsonArray");
  }
  asValue() {
    return this instanceof NativeJsonDomValue ? this : wrong("JsonValue");
  }
  getValue(_request) {
    return wrong("JsonValue");
  }
  get(key2) {
    return typeof key2 === "string" ? this.asObject().get(key2) : this instanceof NativeJsonDomArray ? this.getAt(key2) : this instanceof NativeJsonDomObject ? this.getAt(key2)[1] : wrong("JsonArray, JsonObject");
  }
  set(key2, node2) {
    if (typeof key2 === "string")
      this.asObject().set(key2, node2);
    else if (this instanceof NativeJsonDomArray)
      this.setAt(key2, node2);
    else if (this instanceof NativeJsonDomObject)
      this.setAt(key2, node2);
    else
      wrong("JsonArray, JsonObject");
  }
  /** Internal original Parent setter used by materialization/detach, not a new public adoption rule. */
  setParentCore(parent) {
    this.#parent = parent;
  }
  assignParentCore(parent) {
    if (this.parent !== null)
      domFailure("InvalidOperationException", "The node already has a parent.");
    for (let ancestor = parent; ancestor !== null; ancestor = ancestor.parent)
      if (ancestor === this)
        domFailure("InvalidOperationException", "A node cycle was detected.");
    this.#parent = parent;
  }
  getPath() {
    return this.parent === null ? "$" : this.parent.pathForChildCore(this);
  }
  pathForChildCore(_child) {
    return this.getPath();
  }
  getPropertyName() {
    if (!(this.parent instanceof NativeJsonDomObject))
      domFailure("InvalidOperationException", "The node must have a parent node of type 'JsonObject'.");
    return this.parent.propertyNameCore(this);
  }
  getElementIndex() {
    if (!(this.parent instanceof NativeJsonDomArray))
      domFailure("InvalidOperationException", "The node must have a parent node of type 'JsonArray'.");
    return this.parent.indexOf(this);
  }
  replaceWith(node2) {
    if (this.parent instanceof NativeJsonDomObject)
      this.parent.set(this.getPropertyName(), node2);
    else if (this.parent instanceof NativeJsonDomArray)
      this.parent.setAt(this.getElementIndex(), node2);
  }
  replaceWithValue(value, typeInfo) {
    if (this.parent === null)
      return;
    this.replaceWith(_NativeJsonDomNode.convertFromValue(value, typeInfo));
  }
  toJsonString(options) {
    return this.write(options === void 0 ? {} : { serializerOptions: options });
  }
  toString() {
    return this.write({ indented: true });
  }
  write(options = {}) {
    return this.writeCore(writeContext(options), 0);
  }
  static deepEquals(left, right) {
    return left === null ? right === null : right === null ? false : left.deepEqualsCore(right);
  }
  static fromElement(element14, options, hashContext) {
    switch (element14.valueKind) {
      case "Null":
        return null;
      case "Object":
        return NativeJsonDomObject.fromElement(element14, options, hashContext);
      case "Array":
        return NativeJsonDomArray.fromElement(element14, options, hashContext);
      default:
        return new NativeJsonDomElementValue(element14, options, hashContext);
    }
  }
  static parse(json6, options, documentOptions = {}, hashContext) {
    domNull(json6, "json");
    if (Reflect.ownKeys(documentOptions).some((key2) => key2 !== "maxDepth"))
      dependency("JsonDocumentOptions comments/trailing commas/duplicate policy");
    return this.fromElement(new NativeJsonElement(json6, documentOptions), options, hashContext);
  }
  static convertFromValue(value, typeInfo, options, hashContext) {
    if (value === null)
      return null;
    if (value instanceof _NativeJsonDomNode)
      return value;
    if (value instanceof NativeJsonElement)
      return this.fromElement(value, options, hashContext);
    if (!typeInfo)
      dependency("JsonNode.ConvertFromValue<T> actual JsonTypeInfo<T>");
    return NativeJsonDomValue.create(value, typeInfo, options, hashContext);
  }
  static serializeToNode(value, typeInfo, hashContext) {
    domNull(typeInfo, "jsonTypeInfo");
    if (typeInfo.converterIsInternal === false)
      dependency("JsonSerializer.SerializeToNode original custom CLR converter");
    const policy = resolveNativeJsonSerializerPolicy(typeInfo.serializerOptions ?? "default");
    const raw3 = new NativeJsonElement(serializeNativeJson(value, typeInfo.jsonType, policy), { maxDepth: policy.maxDepth });
    const options = { propertyNameCaseInsensitive: policy.propertyNameCaseInsensitive };
    return this.fromElement(raw3, options, hashContext);
  }
  /** JsonNodeConverter.Read uses copied primitive payloads; WriteNode/Parse uses Element values. */
  static deserialize(json6, options, hashContext) {
    const policy = resolveNativeJsonSerializerPolicy(options ?? "default");
    const nodeOptions2 = { propertyNameCaseInsensitive: policy.propertyNameCaseInsensitive };
    validateNativeJsonText(json6);
    let firstToken, result2 = null;
    try {
      scanNativeJson(json6, (token) => {
        if (firstToken !== void 0)
          return;
        firstToken = token;
        if (token.type === "String" || token.type === "Number" || token.type === "True" || token.type === "False") {
          result2 = new NativeJsonDomJsonPrimitiveValue(new NativeJsonElement(json6.slice(token.start, token.end)), nodeOptions2, hashContext);
        }
      }, { maxDepth: policy.maxDepth });
    } catch (failure) {
      let converted;
      if (failure instanceof NativeJsonParseError) {
        converted = new NativeJsonSerializerError("JsonException", failure.message.replace(" LineNumber:", " Path: $ | LineNumber:"), "$", failure.lineNumber, failure.bytePositionInLine);
      } else if (failure instanceof NativeJsonValueError && failure.source === nativeJsonRethrowableExceptionSource && (failure.exceptionType === "InvalidOperationException" || failure.exceptionType === "FormatException")) {
        const position = nativeJsonPosition(json6, firstToken.end);
        converted = new NativeJsonSerializerError("JsonException", `The JSON value could not be converted to System.Text.Json.Nodes.JsonNode. Path: $ | LineNumber: ${position.lineNumber} | BytePositionInLine: ${position.bytePositionInLine}.`, "$", position.lineNumber, position.bytePositionInLine);
      } else
        throw failure;
      Object.defineProperty(converted, "innerException", { value: failure, enumerable: false });
      throw converted;
    }
    return firstToken?.type === "StartObject" || firstToken?.type === "StartArray" ? this.fromElement(new NativeJsonElement(json6, { maxDepth: policy.maxDepth }), nodeOptions2, hashContext) : result2;
  }
};
var NativeJsonDomObject = class _NativeJsonDomObject extends NativeJsonDomNode {
  #element;
  #dictionary;
  #keys;
  #values;
  constructor(properties2, options, hashContext) {
    super(options, hashContext);
    if (properties2 !== void 0) {
      const dictionary2 = this.newDictionaryCore(properties2 instanceof NativeJsonDomCollection ? properties2.count : 0);
      for (const [name, node2] of properties2) {
        nodeInput(node2);
        dictionary2.add(name, node2);
        node2?.assignParentCore(this);
      }
      this.#dictionary = dictionary2;
    }
  }
  static fromElement(element14, options, hashContext) {
    if (element14.valueKind === "Null")
      return null;
    if (element14.valueKind !== "Object")
      domFailure("InvalidOperationException", "The element must be of type 'Object'");
    const node2 = new _NativeJsonDomObject(void 0, options, hashContext);
    node2.#element = element14;
    return node2;
  }
  newDictionaryCore(capacity = 0) {
    const options = this.options, context3 = this.hashContext;
    if (context3 === void 0)
      dependency("JsonObject original SourceHost StringComparer hash context");
    return new NativeJsonDomOrderedDictionary(null, context3, options?.propertyNameCaseInsensitive ?? false, capacity);
  }
  get dictionary() {
    if (this.#dictionary !== void 0)
      return this.#dictionary;
    const dictionary2 = this.newDictionaryCore();
    if (this.#element !== void 0)
      for (const property2 of this.#element.enumerateObject()) {
        const node2 = NativeJsonDomNode.fromElement(property2.value, this.options, this.hashContext);
        node2?.setParentCore(this);
        dictionary2.add(property2.name, node2);
      }
    this.#dictionary = dictionary2;
    this.#element = void 0;
    return dictionary2;
  }
  get underlyingElement() {
    return this.#element;
  }
  get count() {
    return this.dictionary.count;
  }
  getValueKind() {
    return "Object";
  }
  get(name) {
    if (typeof name === "number")
      return this.getAt(name)[1];
    propertyName(name);
    return this.dictionary.tryGetValue(name).value;
  }
  tryGetPropertyValue(name) {
    propertyName(name);
    return this.dictionary.tryGetValue(name);
  }
  containsKey(name) {
    propertyName(name);
    return this.dictionary.indexOf(name) >= 0;
  }
  indexOf(name) {
    propertyName(name);
    return this.dictionary.indexOf(name);
  }
  getAt(index2) {
    return this.dictionary.getAt(index2);
  }
  set(name, node2) {
    if (typeof name === "number") {
      this.setAt(name, node2);
      return;
    }
    propertyName(name);
    nodeInput(node2);
    const dictionary2 = this.dictionary, added = dictionary2.tryAdd(name, node2);
    if (!added.added) {
      const existing = dictionary2.getAt(added.index)[1];
      if (node2 === existing)
        return;
      existing?.setParentCore(null);
      dictionary2.setAt(added.index, node2);
    }
    node2?.assignParentCore(this);
  }
  add(name, node2) {
    propertyName(name);
    nodeInput(node2);
    this.dictionary.add(name, node2);
    node2?.assignParentCore(this);
  }
  tryAdd(name, node2) {
    propertyName(name);
    nodeInput(node2);
    const result2 = this.dictionary.tryAdd(name, node2);
    if (result2.added)
      node2?.assignParentCore(this);
    return result2;
  }
  setAt(index2, node2) {
    nodeInput(node2);
    const dictionary2 = this.dictionary, existing = dictionary2.getAt(index2)[1];
    dictionary2.setAt(index2, node2);
    existing?.setParentCore(null);
    node2?.assignParentCore(this);
  }
  setPairAt(index2, name, node2) {
    propertyName(name);
    nodeInput(node2);
    const dictionary2 = this.dictionary, existing = dictionary2.getAt(index2)[1];
    dictionary2.setPairAt(index2, name, node2);
    existing?.setParentCore(null);
    node2?.assignParentCore(this);
  }
  insert(index2, name, node2) {
    propertyName(name);
    nodeInput(node2);
    this.dictionary.insert(index2, name, node2);
    node2?.assignParentCore(this);
  }
  remove(name) {
    propertyName(name);
    const removed = this.dictionary.remove(name);
    if (removed.removed)
      removed.value?.setParentCore(null);
    return removed.removed;
  }
  removePair(name, _node) {
    return this.remove(name);
  }
  removeAt(index2) {
    const dictionary2 = this.dictionary, node2 = dictionary2.getAt(index2)[1];
    dictionary2.removeAt(index2);
    node2?.setParentCore(null);
  }
  clear() {
    if (this.#dictionary === void 0) {
      this.#element = void 0;
      return;
    }
    for (const [, node2] of this.#dictionary.entries())
      node2?.setParentCore(null);
    this.#dictionary.clear();
  }
  containsPair(name, node2) {
    const dictionary2 = this.dictionary;
    domNull(name, "item");
    const found = dictionary2.tryGetValue(name);
    return found.found && found.value === node2;
  }
  indexOfPair(name, node2) {
    const found = this.dictionary.tryGetValue(name);
    return found.found && found.value === node2 ? found.index : -1;
  }
  copyTo(array11, index2) {
    this.dictionary.copyTo(array11, index2);
  }
  getEnumerator() {
    return this.dictionary.getEnumerator();
  }
  entries() {
    return this.dictionary.entries();
  }
  get keys() {
    const dictionary2 = this.dictionary;
    return this.#keys ??= new NativeJsonDomReadOnlyCollection(dictionary2, (pair) => pair[0], (name) => dictionary2.indexOf(name));
  }
  get values() {
    return this.#values ??= new NativeJsonDomReadOnlyCollection(this.dictionary, (pair) => pair[1]);
  }
  [Symbol.iterator]() {
    return this.entries();
  }
  propertyNameCore(node2) {
    for (const [name, value] of this.dictionary.entries())
      if (value === node2)
        return name;
    return "";
  }
  pathForChildCore(child2) {
    for (const [name, value] of this.dictionary.entries())
      if (value === child2)
        return this.getPath() + pathProperty(name);
    return domFailure("InvalidOperationException", "Nullable object must have a value.");
  }
  deepClone() {
    if (this.#dictionary === void 0)
      return this.#element === void 0 ? new _NativeJsonDomObject(void 0, this.options, this.hashContext) : _NativeJsonDomObject.fromElement(this.#element.clone(), this.options, this.hashContext);
    const clone = new _NativeJsonDomObject(void 0, this.options, this.hashContext);
    clone.#dictionary = clone.newDictionaryCore(this.#dictionary.count);
    for (const [name, node2] of this.#dictionary.entries())
      clone.add(name, node2?.deepClone() ?? null);
    return clone;
  }
  deepEqualsCore(other) {
    if (other instanceof NativeJsonDomArray)
      return false;
    if (other instanceof NativeJsonDomValue)
      return other.deepEqualsCore(this);
    if (!(other instanceof _NativeJsonDomObject))
      return false;
    const current = this.dictionary, compared = other.dictionary;
    if (current.count !== compared.count)
      return false;
    for (const [name, node2] of current.entries()) {
      const found = compared.tryGetValue(name);
      if (!found.found || !NativeJsonDomNode.deepEquals(node2, found.value))
        return false;
    }
    return true;
  }
  writeCore(context3, depth) {
    if (this.#dictionary === void 0 && this.#element !== void 0)
      return writeElement(this.#element, context3, depth);
    startContainer(context3, depth);
    const entries2 = this.dictionary.entries(), parts2 = [];
    for (const [name, node2] of entries2)
      parts2.push(serializeNativeJsonString(name, context3.encoder) + (context3.indented ? ": " : ":") + writeChild(node2, context3, depth + 1));
    return containerText("{", "}", parts2, context3, depth);
  }
};
var NativeJsonDomReadOnlyCollection = class {
  dictionary;
  select;
  find;
  constructor(dictionary2, select, find2) {
    this.dictionary = dictionary2;
    this.select = select;
    this.find = find2;
  }
  get count() {
    return this.dictionary.count;
  }
  get isReadOnly() {
    return true;
  }
  getAt(index2) {
    return this.select(this.dictionary.getAt(index2));
  }
  indexOf(value) {
    if (this.find)
      return this.find(value);
    for (let at6 = 0; at6 < this.count; at6++)
      if (this.getAt(at6) === value)
        return at6;
    return -1;
  }
  contains(value) {
    return this.indexOf(value) >= 0;
  }
  copyTo(array11, index2) {
    domNull(array11, "array");
    domOrderedNonNegative(index2, "arrayIndex");
    if (array11.length - index2 < this.count)
      domFailure("ArgumentException", "Destination array is not long enough to copy all the items in the collection. Check array index and length. (Parameter 'array')", "array");
    for (let at6 = 0; at6 < this.count; at6++)
      array11[index2++] = this.getAt(at6);
  }
  getEnumerator() {
    const original = this.dictionary.getEnumerator(), select = this.select;
    return { moveNext: () => original.moveNext(), get current() {
      return select(original.current);
    }, get checkedCurrent() {
      return select(original.checkedCurrent);
    }, reset: () => original.reset(), dispose: () => original.dispose() };
  }
  [Symbol.iterator]() {
    if (this.count === 0)
      return { next: () => ({ done: true, value: void 0 }), [Symbol.iterator]() {
        return this;
      } };
    return domIterator(this.getEnumerator());
  }
  readOnly() {
    throw new NativeJsonSerializerError("NotSupportedException", "Specified method is not supported.", null, null, null);
  }
  add(_value) {
    this.readOnly();
  }
  clear() {
    this.readOnly();
  }
  remove(_value) {
    return this.readOnly();
  }
  insert(_index, _value) {
    this.readOnly();
  }
  removeAt(_index) {
    this.readOnly();
  }
  setAt(_index, _value) {
    this.readOnly();
  }
};
var NativeJsonDomArray = class _NativeJsonDomArray extends NativeJsonDomNode {
  #element;
  #list;
  constructor(items, options, hashContext) {
    super(options, hashContext);
    if (items !== void 0) {
      domNull(items, "collection");
      const list5 = new NativeJsonDomList(null, items);
      for (const node2 of list5.toArray()) {
        nodeInput(node2);
        node2?.assignParentCore(this);
      }
      this.#list = list5;
    }
  }
  static fromElement(element14, options, hashContext) {
    if (element14.valueKind === "Null")
      return null;
    if (element14.valueKind !== "Array")
      domFailure("InvalidOperationException", "The element must be of type 'Array'");
    const node2 = new _NativeJsonDomArray(void 0, options, hashContext);
    node2.#element = element14;
    return node2;
  }
  get list() {
    if (this.#list !== void 0)
      return this.#list;
    const list5 = new NativeJsonDomList(null, void 0, this.#element?.getArrayLength() ?? 0);
    if (this.#element !== void 0)
      for (const element14 of this.#element.enumerateArray()) {
        const node2 = NativeJsonDomNode.fromElement(element14, this.options, this.hashContext);
        node2?.assignParentCore(this);
        list5.add(node2);
      }
    this.#list = list5;
    this.#element = void 0;
    return list5;
  }
  get underlyingElement() {
    return this.#element;
  }
  get count() {
    return this.list.count;
  }
  getValueKind() {
    return "Array";
  }
  getAt(index2) {
    return this.list.get(index2);
  }
  setAt(index2, node2) {
    nodeInput(node2);
    node2?.assignParentCore(this);
    const list5 = this.list;
    list5.get(index2)?.setParentCore(null);
    list5.set(index2, node2);
  }
  add(node2) {
    nodeInput(node2);
    node2?.assignParentCore(this);
    this.list.add(node2);
  }
  addValue(value, typeInfo) {
    this.add(NativeJsonDomNode.convertFromValue(value, typeInfo, this.options, this.hashContext));
  }
  insert(index2, node2) {
    nodeInput(node2);
    node2?.assignParentCore(this);
    this.list.insert(index2, node2);
  }
  contains(node2) {
    return this.list.indexOf(node2) >= 0;
  }
  indexOf(node2) {
    return this.list.indexOf(node2);
  }
  remove(node2) {
    const removed = this.list.remove(node2);
    if (removed)
      node2?.setParentCore(null);
    return removed;
  }
  removeAt(index2) {
    const list5 = this.list, node2 = list5.get(index2);
    list5.removeAt(index2);
    node2?.setParentCore(null);
  }
  removeAll(match) {
    domNull(match, "match");
    return this.list.removeAll((node2) => {
      if (!match(node2))
        return false;
      node2?.setParentCore(null);
      return true;
    });
  }
  removeRange(index2, count2) {
    domNodeNonNegative(index2, "index");
    domNodeNonNegative(count2, "count");
    const list5 = this.list;
    if (list5.count - index2 < count2)
      domFailure("ArgumentException", "Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.");
    if (count2 > 0) {
      for (let at6 = 0; at6 < count2; at6++)
        list5.get(index2 + at6)?.setParentCore(null);
      list5.removeRange(index2, count2);
    }
  }
  clear() {
    if (this.#list === void 0) {
      this.#element = void 0;
      return;
    }
    for (let at6 = 0; at6 < this.#list.count; at6++)
      this.#list.get(at6)?.setParentCore(null);
    this.#list.clear();
  }
  copyTo(array11, index2) {
    this.list.copyTo(array11, index2);
  }
  toArray() {
    return this.list.toArray();
  }
  getEnumerator() {
    return this.list.getEnumerator();
  }
  [Symbol.iterator]() {
    return this.list.values();
  }
  *getValues(request) {
    for (const node2 of this.list.values()) {
      if (node2 === null) {
        if (!["System.String", "System.Object"].includes(clr(request)) && !(typeof request !== "string" && request.nullableUnderlyingClrType !== void 0))
          dependency("GetValues<T> CLR null unboxing");
        yield null;
      } else
        yield node2.getValue(request);
    }
  }
  pathForChildCore(child2) {
    return this.getPath() + `[${this.list.indexOf(child2) >>> 0}]`;
  }
  deepClone() {
    if (this.#list === void 0)
      return this.#element === void 0 ? new _NativeJsonDomArray(void 0, this.options, this.hashContext) : _NativeJsonDomArray.fromElement(this.#element.clone(), this.options, this.hashContext);
    const clone = new _NativeJsonDomArray(void 0, this.options, this.hashContext);
    clone.#list = new NativeJsonDomList(null, void 0, this.#list.count);
    for (let at6 = 0; at6 < this.#list.count; at6++)
      clone.add(this.#list.get(at6)?.deepClone() ?? null);
    return clone;
  }
  deepEqualsCore(other) {
    if (other instanceof NativeJsonDomObject)
      return false;
    if (other instanceof NativeJsonDomValue)
      return other.deepEqualsCore(this);
    if (!(other instanceof _NativeJsonDomArray))
      return false;
    const current = this.list, compared = other.list;
    if (current.count !== compared.count)
      return false;
    for (let at6 = 0; at6 < current.count; at6++)
      if (!NativeJsonDomNode.deepEquals(current.get(at6), compared.get(at6)))
        return false;
    return true;
  }
  writeCore(context3, depth) {
    if (this.#list === void 0 && this.#element !== void 0)
      return writeElement(this.#element, context3, depth);
    startContainer(context3, depth);
    const parts2 = [];
    for (const node2 of this.list.values())
      parts2.push(writeChild(node2, context3, depth + 1));
    return containerText("[", "]", parts2, context3, depth);
  }
};
function containerText(start, end, parts2, context3, depth) {
  if (!parts2.length)
    return start + end;
  return context3.indented ? start + "\n" + "  ".repeat(depth + 1) + parts2.join(",\n" + "  ".repeat(depth + 1)) + "\n" + "  ".repeat(depth) + end : start + parts2.join(",") + end;
}
var NativeJsonDomValue = class extends NativeJsonDomNode {
  deepEqualsCore(other) {
    if (this.getValueKind() !== other.getValueKind())
      return false;
    return elementEquals(toComparisonElement(this), toComparisonElement(other));
  }
  static create(value, typeInfo, options, hashContext) {
    if (value === null)
      return null;
    if (value instanceof NativeJsonDomNode)
      domFailure("ArgumentException", "A JsonNode cannot be used as a value. (Parameter 'value')", "value");
    if (value instanceof NativeJsonElement && typeInfo?.converterIsInternal !== false) {
      if (value.valueKind === "Null")
        return null;
      if (value.valueKind === "Object" || value.valueKind === "Array")
        domFailure("InvalidOperationException", "The element cannot be an object or array.");
      return new NativeJsonDomElementValue(value, options, hashContext);
    }
    if (!typeInfo)
      dependency("JsonValue.Create<T> actual JsonTypeInfo<T>");
    const policy = resolveNativeJsonSerializerPolicy(typeInfo.serializerOptions ?? "default");
    return primitiveKinds[typeInfo.nullableUnderlyingClrType ?? typeInfo.clrType] !== void 0 && typeInfo.converterIsInternal !== false && !(policy.numberHandling & 2) ? new NativeJsonDomPrimitiveValue(value, typeInfo, options, hashContext) : new NativeJsonDomCustomizedValue(value, typeInfo, options, hashContext);
  }
  static createWithTypeInfo(value, typeInfo, options, hashContext) {
    domNull(typeInfo, "jsonTypeInfo");
    return this.create(value, typeInfo, options, hashContext);
  }
};
var NativeJsonDomElementValue = class _NativeJsonDomElementValue extends NativeJsonDomValue {
  value;
  constructor(value, options, hashContext) {
    super(options, hashContext);
    this.value = value;
  }
  get underlyingElement() {
    return this.value;
  }
  getValueKind() {
    return this.value.valueKind;
  }
  deepClone() {
    return new _NativeJsonDomElementValue(this.value.clone(), this.options, this.hashContext);
  }
  toString() {
    return this.value.valueKind === "String" ? this.value.getString() : super.toString();
  }
  tryGetValue(request) {
    const type2 = typeof request === "string" ? request : request.nullableUnderlyingClrType ?? request.clrType;
    if (type2 === "System.Object" || type2 === "System.ValueType" || type2 === "System.Text.Json.JsonElement")
      return { success: true, value: this.value };
    return tryElementValue(this.value, request);
  }
  getValue(request) {
    const result2 = this.tryGetValue(request);
    if (!result2.success)
      domFailure("InvalidOperationException", `An element of type '${this.value.valueKind}' cannot be converted to a '${clr(request)}'.`);
    return result2.value;
  }
  deepEqualsCore(other) {
    if (other.underlyingElement !== void 0)
      return elementEquals(this.value, other.underlyingElement);
    if (other instanceof NativeJsonDomValue)
      return other.deepEqualsCore(this);
    return super.deepEqualsCore(other);
  }
  writeCore(context3, depth) {
    return writeElement(this.value, context3, depth);
  }
};
var NativeJsonDomTypedValue = class extends NativeJsonDomValue {
  value;
  typeInfo;
  constructor(value, typeInfo, options, hashContext) {
    super(options, hashContext);
    this.value = value;
    this.typeInfo = typeInfo;
    domNull(typeInfo, "jsonTypeInfo");
  }
  tryGetValue(request) {
    const target6 = typeof request === "string" ? request : request.nullableUnderlyingClrType ?? request.clrType;
    const runtime = this.typeInfo.runtimeClrType ?? this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType;
    if (target6 === "System.Object" || runtime === target6 || this.typeInfo.assignableTo?.includes(target6))
      return { success: true, value: this.value };
    if (this.typeInfo.assignableTo === void 0 && !["System.String", "System.Boolean", "System.Char", "System.Int32", "System.Int64", "System.Double", "System.Decimal", "System.DateTimeOffset", "System.Text.Json.JsonElement"].includes(target6))
      dependency(`CLR Is(${target6}) actual runtime base/interface metadata`);
    return { success: false, value: valueDefault(request) };
  }
  getValue(request) {
    const result2 = this.tryGetValue(request);
    if (!result2.success)
      domFailure("InvalidOperationException", `A value of type '${this.typeInfo.clrType}' cannot be converted to a '${clr(request)}'.`);
    return result2.value;
  }
  serializeValueCore(context3) {
    if (this.typeInfo.converterIsInternal === false)
      dependency("JsonValue customized original CLR converter");
    const actualType = this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType;
    if (primitiveKinds[actualType] !== void 0 && primitiveSerializerKinds[actualType] !== this.typeInfo.jsonType.kind)
      dependency(`JsonValue<${actualType}> original unique CLR converter`);
    const policy = resolveNativeJsonSerializerPolicy(context3.serializerOptions ?? this.typeInfo.serializerOptions ?? "default");
    return serializeNativeJson(this.value, this.typeInfo.jsonType, { ...policy, encoder: context3.encoder });
  }
  writeCore(context3, depth) {
    const text35 = this.serializeValueCore(context3);
    return writeElement(new NativeJsonElement(text35, { maxDepth: Math.max(64, context3.maxDepth) }), context3, depth);
  }
};
var NativeJsonDomPrimitiveValue = class _NativeJsonDomPrimitiveValue extends NativeJsonDomTypedValue {
  #kind;
  constructor(value, typeInfo, options, hashContext) {
    super(value, typeInfo, options, hashContext);
    const actualType = typeInfo.nullableUnderlyingClrType ?? typeInfo.clrType;
    const kind3 = primitiveKinds[actualType];
    if (kind3 === void 0)
      dependency("JsonValuePrimitive<T> supported CLR type");
    this.#kind = actualType === "System.Boolean" ? value ? "True" : "False" : kind3;
  }
  getValueKind() {
    return this.#kind;
  }
  deepClone() {
    return new _NativeJsonDomPrimitiveValue(this.value, this.typeInfo, this.options, this.hashContext);
  }
  toString() {
    return this.typeInfo.clrType === "System.String" ? this.value : super.toString();
  }
  writeCore(context3, depth) {
    const effective = { ...context3, serializerOptions: context3.serializerOptions ?? "default" };
    if ((this.typeInfo.nullableUnderlyingClrType ?? this.typeInfo.clrType) === "System.DateTimeOffset") {
      return this.serializeValueCore(effective);
    }
    return super.writeCore(effective, depth);
  }
  deepEqualsCore(other) {
    if (other instanceof NativeJsonDomValue) {
      const converted = other.tryGetValue(this.typeInfo);
      if (converted.success) {
        if (this.value instanceof NativeJsonDecimalValue && converted.value instanceof NativeJsonDecimalValue)
          return compareNativeJsonDecimal(this.value, converted.value) === 0;
        if (this.value instanceof NativeJsonDateTimeOffsetValue && converted.value instanceof NativeJsonDateTimeOffsetValue)
          return this.value.utcTicks === converted.value.utcTicks;
        return this.value === converted.value || typeof this.value === "number" && typeof converted.value === "number" && Number.isNaN(this.value) && Number.isNaN(converted.value);
      }
    }
    return super.deepEqualsCore(other);
  }
};
var NativeJsonDomCustomizedValue = class extends NativeJsonDomTypedValue {
  #kind;
  writeCore(context3, depth) {
    if (depth !== 0)
      dependency("JsonTypeInfo.Serialize original writer CurrentDepth/serializer context");
    return super.writeCore(context3, depth);
  }
  getValueKind() {
    if (this.#kind === void 0)
      this.#kind = readFirstKind(this.write());
    return this.#kind;
  }
  deepClone() {
    return NativeJsonDomNode.serializeToNode(this.value, this.typeInfo, this.hashContext);
  }
};
var NativeJsonDomJsonPrimitiveValue = class _NativeJsonDomJsonPrimitiveValue extends NativeJsonDomValue {
  #element;
  constructor(element14, options, hashContext) {
    super(options, hashContext);
    if (!["String", "Number", "True", "False"].includes(element14.valueKind))
      dependency("JsonValueOfJsonPrimitive primitive token");
    this.#element = element14.valueKind === "String" ? new NativeJsonElement(serializeNativeJsonString(element14.getString(), "unsafe-relaxed")) : element14.clone();
  }
  getValueKind() {
    return this.#element.valueKind;
  }
  deepClone() {
    return new _NativeJsonDomJsonPrimitiveValue(this.#element, this.options, this.hashContext);
  }
  toString() {
    return this.#element.valueKind === "String" ? this.#element.getString() : super.toString();
  }
  tryGetValue(request) {
    if (clr(request) === "System.Text.Json.JsonElement")
      return { success: true, value: this.#element.clone() };
    if (clr(request) === "System.Object")
      return { success: false, value: null };
    return tryElementValue(this.#element, request);
  }
  getValue(request) {
    const result2 = this.tryGetValue(request);
    if (!result2.success)
      domFailure("InvalidOperationException", `An element of type '${this.#element.valueKind}' cannot be converted to a '${clr(request)}'.`);
    return result2.value;
  }
  writeCore(context3, depth) {
    return writeElement(this.#element, context3, depth);
  }
};
function tryElementValue(element14, request) {
  const kind3 = element14.valueKind, type2 = typeof request === "string" ? request : request.nullableUnderlyingClrType ?? request.clrType;
  if (type2 === "System.String" && kind3 === "String")
    return { success: true, value: element14.getString() };
  if (type2 === "System.Char" && kind3 === "String") {
    const value = element14.getString();
    return value.length === 1 ? { success: true, value } : { success: false, value: valueDefault(request) };
  }
  if (type2 === "System.Boolean" && (kind3 === "True" || kind3 === "False"))
    return { success: true, value: kind3 === "True" };
  const numeric = ["System.Int32", "System.Int64", "System.Double", "System.Decimal", "System.Int16", "System.UInt16", "System.SByte", "System.Byte", "System.UInt32", "System.UInt64", "System.Single"];
  const stringTypes = ["System.DateTime", "System.DateTimeOffset", "System.Guid"];
  if (!(kind3 === "Number" && numeric.includes(type2) || kind3 === "String" && stringTypes.includes(type2)))
    return { success: false, value: valueDefault(request) };
  const descriptor = requestDescriptor(request);
  if (primitiveSerializerKinds[type2] === void 0 || descriptor?.kind !== primitiveSerializerKinds[type2])
    dependency(`JsonElement.TryGetValue<${type2}> original unique CLR converter/type metadata`);
  if (type2 === "System.Decimal")
    return tryGetNativeJsonElementDecimal(element14);
  if (type2 === "System.DateTimeOffset")
    return tryGetNativeJsonElementDateTimeOffset(element14, descriptor?.kind === "date-time-offset" ? descriptor.resolveLocalOffset : void 0);
  if (descriptor === void 0)
    dependency(`JsonElement.TryGetValue<${type2}> unique primitive converter`);
  try {
    return { success: true, value: deserializeNativeJson(element14.getRawText(), descriptor) };
  } catch (failure) {
    if (!(failure instanceof NativeJsonSerializerError) || failure.exceptionType !== "JsonException")
      throw failure;
    return { success: false, value: valueDefault(type2) };
  }
}
function readFirstKind(json6) {
  const complete = Symbol("first JSON token");
  let kind3;
  try {
    scanNativeJson(json6, (token) => {
      kind3 = token.type === "StartObject" ? "Object" : token.type === "StartArray" ? "Array" : token.type === "String" || token.type === "Number" || token.type === "True" || token.type === "False" || token.type === "Null" ? token.type : void 0;
      if (kind3 === void 0)
        dependency("JsonReaderHelper.ToValueKind unexpected token");
      throw complete;
    });
  } catch (error2) {
    if (error2 !== complete)
      throw error2;
  }
  return kind3 ?? dependency("JsonReaderHelper.ToValueKind missing token");
}
function toComparisonElement(node2) {
  return node2.underlyingElement ?? new NativeJsonElement(node2.write(), { maxDepth: 64 });
}
function rawName(property2) {
  return property2.getRawName();
}
function elementEquals(left, right) {
  left.getRawText();
  right.getRawText();
  const kind3 = left.valueKind;
  if (kind3 !== right.valueKind)
    return false;
  if (kind3 !== "Object" && kind3 !== "Array")
    return nativeJsonNodeDeepEquals(left, right);
  if (kind3 === "Array") {
    if (left.getArrayLength() !== right.getArrayLength())
      return false;
    const compared2 = right.enumerateArray();
    for (const node2 of left.enumerateArray())
      if (!elementEquals(node2, compared2.next().value))
        return false;
    return true;
  }
  const current = [...left.enumerateObject()], compared = [...right.enumerateObject()];
  if (current.length !== compared.length)
    return false;
  for (let at6 = 0; at6 < current.length; at6++) {
    if (nativeJsonRawStringsEqual(rawName(current[at6]), rawName(compared[at6]))) {
      if (!elementEquals(current[at6].value, compared[at6].value))
        return false;
      continue;
    }
    const queues = /* @__PURE__ */ new Map();
    for (let index2 = at6; index2 < compared.length; index2++) {
      const property2 = compared[index2], name = property2.name;
      let queue = queues.get(name);
      if (!queue) {
        queue = { values: [], index: 0 };
        queues.set(name, queue);
      }
      queue.values.push(property2.value);
    }
    for (let index2 = at6; index2 < current.length; index2++) {
      const property2 = current[index2], queue = queues.get(property2.name);
      if (!queue || queue.index >= queue.values.length || !elementEquals(property2.value, queue.values[queue.index++]))
        return false;
    }
    return true;
  }
  return true;
}

// dist/core/domains/form/native-dom-view.js
var views = /* @__PURE__ */ new WeakMap();
var nodes = /* @__PURE__ */ new WeakMap();
function nativeFormDomNode(view3) {
  return view3 !== null && typeof view3 === "object" ? nodes.get(view3) : void 0;
}
function nativeFormImportDom(value, context3) {
  if (value === null)
    return null;
  const existing = nativeFormDomNode(value);
  if (existing)
    return existing;
  if (value instanceof NativeJsonElement)
    return NativeJsonDomNode.fromElement(value, void 0, context3);
  if (value instanceof Map) {
    const node2 = new NativeJsonDomObject(void 0, void 0, context3);
    for (const [key2, child2] of value)
      node2.add(key2, nativeFormImportDom(child2, context3));
    return node2;
  }
  if (Array.isArray(value))
    return new NativeJsonDomArray(value.map((child2) => nativeFormImportDom(child2, context3)), void 0, context3);
  throw new TypeError("A native Form JSON node is required.");
}
var ObjectView = class extends Map {
  #node;
  constructor(node2) {
    super();
    this.#node = node2;
  }
  get size() {
    return this.#node.count;
  }
  get(key2) {
    const result2 = this.#node.tryGetPropertyValue(key2);
    return result2.found ? nativeFormDomView(result2.value) : void 0;
  }
  set(key2, value) {
    this.#node.set(key2, nativeFormImportDom(value, this.#node.hashContext));
    return this;
  }
  has(key2) {
    return this.#node.containsKey(key2);
  }
  delete(key2) {
    return this.#node.remove(key2);
  }
  clear() {
    this.#node.clear();
  }
  *entries() {
    for (const [key2, value] of this.#node)
      yield [key2, nativeFormDomView(value)];
  }
  *keys() {
    yield* this.#node.keys;
  }
  *values() {
    for (const value of this.#node.values)
      yield nativeFormDomView(value);
  }
  [Symbol.iterator]() {
    return this.entries();
  }
  forEach(callback, thisArg) {
    for (const [key2, value] of this)
      callback.call(thisArg, value, key2, this);
  }
};
var arrayIndex = (key2) => typeof key2 === "string" && /^(0|[1-9][0-9]*)$/.test(key2) && Number(key2) < 4294967295 ? Number(key2) : void 0;
var integer2 = (value) => Number.isNaN(value) || value === 0 ? 0 : Math.trunc(value);
function arrayView(node2) {
  const target6 = [];
  const values3 = function* () {
    for (const child2 of node2)
      yield nativeFormDomView(child2);
  };
  const splice = function(start, deleteCount, ...items) {
    const length2 = node2.count, offset = integer2(Number(start));
    const index2 = offset < 0 ? Math.max(length2 + offset, 0) : Math.min(offset, length2);
    const count2 = arguments.length < 2 ? length2 - index2 : Math.min(Math.max(integer2(Number(deleteCount)), 0), length2 - index2);
    const removed = node2.toArray().slice(index2, index2 + count2).map(nativeFormDomView);
    node2.removeRange(index2, count2);
    for (let at6 = 0; at6 < items.length; at6++)
      node2.insert(index2 + at6, nativeFormImportDom(items[at6], node2.hashContext));
    return removed;
  };
  return new Proxy(target6, {
    get(array11, key2, receiver) {
      const index2 = arrayIndex(key2);
      if (index2 !== void 0)
        return index2 < node2.count ? nativeFormDomView(node2.getAt(index2)) : void 0;
      if (key2 === "length")
        return node2.count;
      if (key2 === Symbol.iterator || key2 === "values")
        return values3;
      if (key2 === "splice")
        return splice;
      if (key2 === "push")
        return (...items) => {
          for (const item3 of items)
            node2.add(nativeFormImportDom(item3, node2.hashContext));
          return node2.count;
        };
      if (key2 === "unshift")
        return (...items) => {
          splice(0, 0, ...items);
          return node2.count;
        };
      if (key2 === "pop")
        return () => node2.count ? splice(node2.count - 1, 1)[0] : void 0;
      if (key2 === "shift")
        return () => node2.count ? splice(0, 1)[0] : void 0;
      return Reflect.get(array11, key2, receiver);
    },
    has(array11, key2) {
      const index2 = arrayIndex(key2);
      return index2 === void 0 ? Reflect.has(array11, key2) : index2 < node2.count;
    },
    set(array11, key2, value, receiver) {
      const index2 = arrayIndex(key2);
      if (index2 !== void 0) {
        const child2 = nativeFormImportDom(value, node2.hashContext);
        if (index2 === node2.count)
          node2.add(child2);
        else
          node2.setAt(index2, child2);
        return true;
      }
      if (key2 === "length") {
        if (!Number.isInteger(value) || value < 0 || value > 4294967295)
          throw new RangeError("Invalid array length");
        if (value > node2.count)
          throw new TypeError("JsonArray does not support sparse extension.");
        node2.removeRange(value, node2.count - value);
        return true;
      }
      return Reflect.set(array11, key2, value, receiver);
    },
    ownKeys() {
      return [...Array.from({ length: node2.count }, (_, index2) => String(index2)), "length"];
    },
    getOwnPropertyDescriptor(array11, key2) {
      const index2 = arrayIndex(key2);
      return index2 !== void 0 && index2 < node2.count ? { configurable: true, enumerable: true, writable: true, value: nativeFormDomView(node2.getAt(index2)) } : key2 === "length" ? { ...Reflect.getOwnPropertyDescriptor(array11, key2), value: node2.count } : Reflect.getOwnPropertyDescriptor(array11, key2);
    }
  });
}
function nativeFormDomView(node2) {
  if (node2 === null)
    return null;
  const previous = views.get(node2);
  if (previous)
    return previous;
  let view3;
  if (node2 instanceof NativeJsonDomObject)
    view3 = new ObjectView(node2);
  else if (node2 instanceof NativeJsonDomArray)
    view3 = arrayView(node2);
  else {
    view3 = new Proxy(new NativeJsonElement(), { get(_target, key2) {
      if (key2 === "valueKind")
        return node2.getValueKind();
      const element14 = node2.underlyingElement ?? new NativeJsonElement(node2.write());
      const value = Reflect.get(element14, key2, element14);
      return typeof value === "function" ? value.bind(element14) : value;
    } });
  }
  views.set(node2, view3);
  nodes.set(view3, node2);
  return view3;
}
function nativeFormParse(json6, context3, maxDepth = 64) {
  if (context3 === void 0)
    throw new TypeError("The host NativeJsonDomHashContext is required.");
  return nativeFormDomView(NativeJsonDomNode.parse(json6, void 0, { maxDepth }, context3));
}
function cloneNativeFormNode(value) {
  const node2 = nativeFormDomNode(value);
  return node2 ? nativeFormDomView(node2.deepClone()) : cloneNativeJsonNode(value);
}

// dist/core/domains/form/native-node.js
var isNativeFormNull = (node2) => node2 == null || !nativeFormDomNode(node2) && node2 instanceof NativeJsonElement && node2.valueKind === "Null";
function nativeFormObject(node2) {
  const physical = nativeFormDomNode(node2);
  if (physical)
    return physical instanceof NativeJsonDomObject ? node2 : void 0;
  return node2 === void 0 ? void 0 : nativeNodeObject(node2);
}
function nativeFormArray(node2) {
  const physical = nativeFormDomNode(node2);
  if (physical)
    return physical instanceof NativeJsonDomArray ? node2 : void 0;
  return Array.isArray(node2) ? node2 : node2 instanceof NativeJsonElement && node2.valueKind === "Array" ? [...node2.enumerateArray()] : void 0;
}
function nativeFormObjectProperty(parent, key2, create = false) {
  const node2 = parent.get(key2);
  if (create && isNativeFormNull(node2)) {
    parent.set(key2, /* @__PURE__ */ new Map());
    return nativeFormObject(parent.get(key2));
  }
  const result2 = nativeFormObject(node2);
  if (result2 && result2 !== node2)
    parent.set(key2, result2);
  return result2;
}
function nativeFormArrayProperty(parent, key2) {
  const node2 = parent.get(key2), result2 = nativeFormArray(node2);
  if (result2 && result2 !== node2)
    parent.set(key2, result2);
  return result2;
}
function nativeFormTryString(node2) {
  const physical = nativeFormDomNode(node2);
  if (physical) {
    if (!(physical instanceof NativeJsonDomValue))
      return null;
    const result2 = physical.tryGetValue(nativeJsonDomTypes.string);
    return result2.success ? result2.value : null;
  }
  return node2 instanceof NativeJsonElement && node2.valueKind === "String" ? node2.getString() : null;
}
function nativeFormNodeGetString(node2) {
  if (isNativeFormNull(node2))
    return null;
  const physical = nativeFormDomNode(node2);
  if (physical)
    return physical.getValue(nativeJsonDomTypes.string);
  if (!(node2 instanceof NativeJsonElement) || node2.valueKind === "Object" || node2.valueKind === "Array")
    throw new NativeJsonValueError("InvalidOperationException", "The node must be of type 'JsonValue'.");
  if (node2.valueKind === "String")
    return node2.getString();
  throw new NativeJsonValueError("InvalidOperationException", `An element of type '${node2.valueKind}' cannot be converted to a 'System.String'.`);
}
function nativeFormLiteral(value) {
  return nativeFormDomView(NativeJsonDomValue.create(value, typeof value === "string" ? nativeJsonDomTypes.string : typeof value === "boolean" ? nativeJsonDomTypes.boolean : nativeJsonDomTypes.int32));
}
var NativeFormTreeVisitAction;
(function(NativeFormTreeVisitAction2) {
  NativeFormTreeVisitAction2[NativeFormTreeVisitAction2["Continue"] = 0] = "Continue";
  NativeFormTreeVisitAction2[NativeFormTreeVisitAction2["SkipChildren"] = 1] = "SkipChildren";
  NativeFormTreeVisitAction2[NativeFormTreeVisitAction2["Stop"] = 2] = "Stop";
})(NativeFormTreeVisitAction || (NativeFormTreeVisitAction = {}));
function nativeFormTraverse(root, visitor, childrenResolver) {
  if (visitor == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'visitor')", void 0, "visitor");
  const resolve2 = childrenResolver ?? ((control) => nativeFormArrayProperty(control, "children") ?? []);
  function visit(node2) {
    const control = nativeFormObject(node2);
    if (control) {
      const result2 = visitor(control);
      if (result2.action === NativeFormTreeVisitAction.Stop)
        return result2.result ?? control;
      if (result2.action === NativeFormTreeVisitAction.SkipChildren)
        return void 0;
      for (const child2 of resolve2(control) ?? []) {
        const found = visit(child2);
        if (found)
          return found;
      }
    } else {
      const children3 = nativeFormArray(node2);
      if (children3)
        for (const child2 of children3) {
          const found = visit(child2);
          if (found)
            return found;
        }
    }
    return void 0;
  }
  return visit(root);
}
var objectSibling = (node2) => nativeFormDomNode(node2) ? nativeFormObject(node2) : node2 instanceof Map || node2 instanceof NativeJsonElement && node2.valueKind === "Object" ? node2 : void 0;
function nativeFormFindLocation(root, predicate, rootParent, childrenResolver) {
  if (predicate == null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'predicate')", void 0, "predicate");
  const resolve2 = childrenResolver ?? ((control) => nativeFormArrayProperty(control, "children") ?? []);
  function visit(node2, parent, siblings, index2, snapshot) {
    const control = nativeFormObject(node2);
    if (control) {
      if (control !== node2) {
        if (siblings && index2 >= 0)
          siblings[index2] = control;
        if (snapshot && index2 >= 0)
          snapshot[index2] = control;
      }
      if (predicate(control))
        return {
          control,
          parent,
          siblings,
          index: index2,
          previous: snapshot && index2 > 0 ? objectSibling(snapshot[index2 - 1]) : void 0,
          next: snapshot && index2 >= 0 && index2 + 1 < snapshot.length ? objectSibling(snapshot[index2 + 1]) : void 0
        };
      const children3 = resolve2(control) ?? [], childNodes = [...children3], childSiblings = Array.isArray(children3) ? children3 : void 0;
      for (let childIndex = 0; childIndex < childNodes.length; childIndex++) {
        const found = visit(childNodes[childIndex], control, childSiblings, childIndex, childNodes);
        if (found)
          return found;
      }
    } else {
      const children3 = nativeFormArray(node2);
      if (children3)
        for (let childIndex = 0; childIndex < children3.length; childIndex++) {
          const found = visit(children3[childIndex], parent, children3, childIndex, [...children3]);
          if (found)
            return found;
        }
    }
    return void 0;
  }
  return visit(root, rootParent ?? void 0, void 0, -1);
}
function nativeFormFindById(root, controlId, rootParent, childrenResolver) {
  if (controlId === null)
    throw new NativeJsonValueError("ArgumentNullException", "Value cannot be null. (Parameter 'controlId')", void 0, "controlId");
  if (!hasNativeFormText(controlId))
    throw new NativeJsonValueError("ArgumentException", "The value cannot be an empty string or composed entirely of whitespace. (Parameter 'controlId')", void 0, "controlId");
  const id10 = trimNativeFormText(controlId);
  return nativeFormFindLocation(root, (control) => nativeFormTryString(control.get("id")) === id10, rootParent, childrenResolver);
}
function writeNativeFormNode(definition) {
  return nativeFormDomNode(definition)?.write({ serializerOptions: "context" }) ?? writeNativeJsonNode(definition, "storage", 224);
}
function serializeNativeFormDefinition(definition) {
  try {
    return writeNativeFormNode(definition);
  } catch (error2) {
    if (error2 instanceof NativeJsonValueError && error2.exceptionType === "InvalidOperationException" && error2.source === nativeJsonRethrowableExceptionSource)
      throw new NativeJsonSerializerError("JsonException", "The object or value could not be serialized. Path: $.", "$", null, null);
    throw error2;
  }
}

// dist/core/domains/form/control-replacement.js
var record11 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var requiredTypes = {
  input: "text",
  textarea: "text",
  richtext: "text",
  checkbox: "text",
  radio: "text",
  hyperlink: "text",
  tag: "text",
  input_number: "number",
  currency: "number",
  percent: "number",
  rate: "number",
  switch: "boolean",
  datepicker: "date",
  daterange: "date",
  time: "date",
  calculated: "any",
  "location-picker": "location",
  signer: "signature",
  "file-upload": "file",
  "icon-upload": "img",
  "identity-picker": "user",
  "organization-picker": "groupselect",
  "cost-center-picker": "costcenter",
  metadata: "metadata",
  "mutiple-metadata": "mutiple-metadata",
  list: "list",
  lookup: "lookup",
  "lookup-list": "lookup",
  "search-filter": "filter",
  "select-filter": "filter",
  "check-filter": "filter",
  "radio-filter": "filter",
  "range-filter": "filter",
  "check-range": "filter",
  "date-filter": "filter",
  "relative-period": "filter",
  "hierarchy-filter": "filter",
  "sorting-filters": "filter"
};
function nativeObject(value) {
  if (!record11(value))
    throw new FormMutationError(value == null ? "Object reference not set to an instance of an object." : "The node must be of type 'JsonObject'.");
  return value;
}
function controlType(control) {
  if (control.type == null)
    throw new FormMutationError("Object reference not set to an instance of an object.");
  return nativeFormNodeGetString(new NativeJsonElement(JSON.stringify(control.type)));
}
function bindingError(variables6, owner, property2, requiredType) {
  if (!variables6 || requiredType === void 0)
    return;
  const value = owner[property2], binding3 = typeof value === "string" ? value : null;
  if (!hasNativeFormText(binding3))
    return { code: "control_binding_required", message: `'${property2}' requires a compatible '${requiredType}' variable.` };
  if (requiredType === "filter") {
    const id10 = binding3.startsWith("__filter_") ? binding3.slice(9) : binding3;
    if (!variables6.filter.some((variable5) => variable5.id === id10))
      return { code: "control_binding_invalid", message: `Filter variable '${binding3}' is unavailable.` };
  } else if (binding3.startsWith("__temp_")) {
    if (!variables6.tempVars.some((variable5) => variable5.id === binding3.slice(7)))
      return { code: "control_binding_invalid", message: `Temporary variable '${binding3}' is unavailable.` };
  } else {
    const variable5 = variables6.basic.find((variable6) => variable6.id === binding3);
    if (!variable5)
      return { code: "control_binding_invalid", message: `Binding '${binding3}' requires a trusted '${requiredType}' variable.` };
    if (requiredType !== "any" && variable5.type !== requiredType)
      return {
        code: "control_binding_type_mismatch",
        message: `Variable '${binding3}' has type '${variable5.type}'; the replacement requires '${requiredType}'. Supply another compatible variable.`
      };
  }
}
function workflowControlBindingError(variables6, type2, binding3) {
  return bindingError(variables6, { binding: binding3 }, "binding", requiredTypes[type2]);
}
function prepareFormControlReplacement(existing, initial, schema3, variables6) {
  assertJson(existing);
  assertJson(initial);
  assertJson(schema3);
  const replacement = structuredClone(initial), type2 = controlType(replacement);
  const properties2 = record11(schema3.configurations) ? schema3.configurations : {};
  delete replacement.binding;
  if (type2 === "daterange")
    delete nativeObject(replacement.attrs)["binding-date-range"];
  const binding3 = existing.binding;
  if (Object.hasOwn(properties2, "binding") && binding3 != null && !record11(binding3) && !Array.isArray(binding3)) {
    replacement.binding = binding3;
    if (bindingError(variables6, replacement, "binding", requiredTypes[type2]))
      delete replacement.binding;
  }
  for (const property2 of ["label", "nv_label", "displayLabel", "readonly"])
    if ((property2 === "nv_label" || Object.hasOwn(properties2, property2)) && existing[property2] != null)
      replacement[property2] = structuredClone(existing[property2]);
  if (existing.parentCol != null)
    replacement.parentCol = structuredClone(existing.parentCol);
  const common = existing.attrs == null ? void 0 : nativeObject(existing.attrs).common;
  if (common != null)
    nativeObject(replacement.attrs).common = structuredClone(common);
  return replacement;
}

// dist/core/domains/form/property-resource.js
function readFormPropertyResource(content) {
  const orders = /* @__PURE__ */ new WeakMap();
  function materialize(node2) {
    if (node2 instanceof Map) {
      const value = Object.fromEntries([...node2].map(([key2, child2]) => [key2, materialize(child2)]));
      orders.set(value, [...node2.keys()]);
      return value;
    }
    if (Array.isArray(node2))
      return node2.map(materialize);
    return node2 && typeof node2 === "object" ? Number(node2.number) : node2;
  }
  return { value: materialize(parseProviderJson(content)), keys: (value) => orders.get(value) ?? Object.keys(value) };
}

// dist/core/domains/list/field-control.js
var record12 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var optionalString = (value) => typeof value === "string" ? value : void 0;
function rules(value) {
  if (record12(value))
    return structuredClone(value);
  if (typeof value === "string" && !isBuilderWhitespace(value)) {
    try {
      const parsed = readFormPropertyResource(value).value;
      if (parsed === null)
        return {};
      requireFormMutation(record12(parsed), "The node must be of type 'JsonObject'.");
      return parsed;
    } catch (exception) {
      if (!(exception instanceof NativeJsonParseError))
        throw exception;
    }
  }
  return {};
}
function fieldName(value) {
  if (typeof value === "string" && !isBuilderWhitespace(value))
    return trimBuilderWhitespace(value);
  if (record12(value))
    return optionalString(value.FieldName) ?? optionalString(value.fieldName);
  return void 0;
}
function dataListFieldControl(field3, id10, uuid2) {
  text(id10, "control/id");
  const attrs = rules(field3.Rules);
  requireValue(attrs.readonly == null || typeof attrs.readonly === "boolean", "InvalidFieldReadonly", "Rules.readonly");
  if (field3.Type === "autonumber")
    delete attrs.required;
  const control = {
    id: id10,
    binding: field3.FieldName,
    type: field3.Type,
    label: field3.DisplayName,
    readonly: attrs.readonly === true,
    attrs,
    fieldID: field3.FieldID,
    isFilter: field3.IsFilter,
    isUnique: field3.IsUnique,
    isSystem: field3.IsSystem,
    status: field3.Status,
    nv_label: `field_${field3.FieldName}`
  };
  if (!record12(attrs.common))
    attrs.common = {};
  const common = attrs.common;
  common.margin ??= [null, { top: 0, right: 0, bottom: 0, left: 0 }];
  if (["textarea", "richtext", "list", "collection", "comments", "kanban", "gantt", "table-v2"].includes(field3.Type))
    common.grid = { position: [null, { type: "2", cStart: 1, cEnd: -1 }] };
  if (field3.DefaultValue != null)
    control.value = structuredClone(field3.DefaultValue);
  if (field3.Type === "list" && !Array.isArray(attrs["list-fields"]) && Array.isArray(attrs["list-variables"])) {
    const fields2 = [];
    for (const variable5 of attrs["list-variables"]) {
      if (!record12(variable5))
        continue;
      const sourceType = optionalString(variable5.type), binding3 = optionalString(variable5.field) ?? optionalString(variable5.id);
      if (sourceType === void 0 || isBuilderWhitespace(sourceType) || binding3 === void 0 || isBuilderWhitespace(binding3))
        continue;
      requireValue(variable5.editable == null || typeof variable5.editable === "boolean", "InvalidListVariableEditable", "editable");
      const type2 = { text: "input", number: "input_number", boolean: "switch", date: "datepicker", file: "file-upload", metadata: "metadata", user: "identity-picker", costcenter: "cost-center-picker", groupselect: "organization-picker", location: "location-picker", lookup: "lookup", img: "icon-upload", "mutiple-metadata": "mutiple-metadata" }[sourceType] ?? "input";
      const editor = { list_field: true, list_field_binding: field3.FieldName, list_control_id: id10 };
      let value = variable5.value;
      if (typeof value === "string") {
        try {
          value = JSON.parse(value);
        } catch (exception) {
          if (!(exception instanceof SyntaxError))
            throw exception;
          value = null;
        }
      }
      if (["metadata", "mutiple-metadata"].includes(sourceType) && record12(value)) {
        for (const key2 of ["source", "categoryId"])
          if (value[key2] != null)
            editor[key2] = structuredClone(value[key2]);
      }
      if (sourceType === "lookup") {
        if (record12(value)) {
          if (value.AppID != null)
            editor.appid = structuredClone(value.AppID);
          if (value.ListID != null)
            editor.listid = structuredClone(value.ListID);
        }
        editor.listfield = fieldName(variable5.displayFieldName) ?? (record12(value) ? fieldName(value.displayFieldName) ?? fieldName(value.listfield) ?? fieldName(value.listField) ?? fieldName(value.displayField) : void 0) ?? "Title";
      }
      fields2.push({
        idx: optionalString(variable5.idx) ?? uuid2(),
        id: binding3,
        name: optionalString(variable5.name) ?? binding3,
        type: sourceType,
        editable: typeof variable5.editable === "boolean" ? variable5.editable : true,
        control: { id: uuid2(), type: type2, binding: binding3, label: optionalString(variable5.name) ?? binding3, attrs: editor }
      });
    }
    if (fields2.length)
      attrs["list-fields"] = fields2;
  }
  return control;
}
function dataListWorkflowFieldControl(field3, id10) {
  text(id10, "control/id");
  return {
    id: id10,
    type: field3.Type,
    label: field3.DisplayName,
    attrs: rules(field3.Rules),
    isListControl: true,
    identifier: field3.FieldName,
    InternalName: field3.InternalName,
    fieldID: field3.FieldID,
    binding: `____customListFields_${field3.InternalName}`
  };
}
function resolveDataListFormField(fields2, reference) {
  const normalized2 = trimBuilderWhitespace(reference);
  requireFormMutation(normalized2.length > 0, "Each list field reference must be non-empty.");
  const matches6 = fields2.filter((field3) => [field3.DisplayName, field3.InternalName, field3.FieldName, field3.FieldID].includes(normalized2));
  if (matches6.length !== 1)
    throw new FormMutationError(matches6.length ? `Data List field reference '${reference}' is ambiguous; use InternalName or FieldName.` : `Data List field '${reference}' was not found in the trusted datalist Context Frame.`);
  return matches6[0];
}

// dist/core/domains/workflow/form.js
var record13 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var filterProducers = /* @__PURE__ */ new Set(["search-filter", "select-filter", "check-filter", "radio-filter", "range-filter", "check-range", "date-filter", "hierarchy-filter", "relative-period", "sorting-filters"]);
var issue2 = (code, path, message, value, suggestedFix = null) => ({ code, path, message, fragment: structuredClone(value), schemaPath: null, suggestedFix });
function validateWorkflowFormBindings(form3, variables6, fields2) {
  const listIssues = [], filterIssues = [];
  function visit(value, path) {
    if (Array.isArray(value)) {
      value.forEach((child2, index2) => visit(child2, `${path}[${index2}]`));
      return;
    }
    if (!record13(value))
      return;
    const binding3 = typeof value.binding === "string" ? value.binding : null, type2 = typeof value.type === "string" ? value.type : null;
    if (fields2) {
      const variable5 = binding3 !== null && variables6 && [...variables6.basic, ...variables6.listref, ...variables6.filter, ...variables6.tempVars].some((entry) => entry.id === binding3);
      const field3 = fields2.find((entry) => binding3 !== null && (binding3 === entry.FieldID || binding3 === `____customListFields_${entry.InternalName}`) || !variable5 && value.nv_label === `field_${entry.FieldName}`);
      if (field3 || binding3?.startsWith("____customListFields_") || value.isListControl === true) {
        const expected = field3 ? dataListWorkflowFieldControl(field3, "validation-only") : void 0;
        if (!expected || ["isListControl", "identifier", "InternalName", "fieldID", "binding"].some((key2) => value[key2] !== expected[key2])) {
          const target6 = field3 ? `field '${field3.InternalName}' (fieldName='${field3.FieldName}', fieldID='${field3.FieldID}')` : "a trusted Data List field";
          const fix = `Remove this invalid generic control with form_delete_control, then use addListField with fields referencing ${target6}. For a read-only field pass properties:[{path:'/readonly',value:true}]; preserve requested label overrides. Do not bind a generic control to a FieldID.`;
          listIssues.push(issue2("LIST_FIELD_BINDING_INVALID", path, fix, value, fix));
        }
      }
    }
    if (filterProducers.has(type2 ?? "") || binding3?.startsWith("__filter_")) {
      const id10 = binding3?.startsWith("__filter_") ? binding3.slice(9) : null;
      if (!id10?.trim() || variables6?.filter.filter((entry) => entry.id === id10).length !== 1)
        filterIssues.push(issue2("FILTER_VARIABLE_BINDING_INVALID", path + ".binding", `Control '${type2 ?? ""}' must bind to one registered Workflow filter variable. WorkflowAgent must register the logical ID in variables.filter with workflow_upsert_variable, then bind '__filter_<id>'; never retain a Sample binding or use a basic variable.`, value));
    }
    if (value.formdef !== void 0)
      visit(value.formdef, path + ".formdef");
    if (value.children !== void 0)
      visit(value.children, path + ".children");
  }
  visit(form3, "$");
  return [...listIssues, ...filterIssues];
}
function validateEditedVariableBindings(forms, before, after) {
  requireValue(Array.isArray(before?.basic), "InvalidWorkflowVariables", "baseline.variables.basic");
  const oldTypes = new Map(before.basic.map((variable5) => [variable5.id, variable5.type]));
  const newTypes = new Map(after.basic.map((variable5) => [variable5.id, variable5.type]));
  const check = (type2, binding3) => {
    if (typeof binding3 !== "string" || oldTypes.get(binding3) === newTypes.get(binding3))
      return;
    const issue3 = workflowControlBindingError(after, canonicalFormControlType(type2), binding3);
    if (issue3)
      throw new ProtocolError(issue3.code, issue3.message);
  };
  const checkSublist = (control) => {
    const columns = control.attrs?.["list-fields"];
    if (!Array.isArray(columns))
      return;
    const resolve2 = (registry) => {
      const variable5 = registry.basic.find((item3) => item3.id === control.binding);
      return registry.listref.find((list5) => list5.id === variable5?.value)?.fields ?? [];
    };
    const prior = resolve2(before), current = resolve2(after);
    for (const column of columns) {
      if (!record13(column) || !record13(column.control) || typeof column.control.type !== "string")
        continue;
      const id10 = column.id;
      if (typeof id10 !== "string")
        continue;
      const oldType = prior.find((field3) => field3.id === id10)?.type, newType = current.find((field3) => field3.id === id10)?.type;
      if (oldType === newType)
        continue;
      requireValue(newType, "WorkflowFormVariableNotFound", id10);
      const issue3 = workflowControlBindingError({ ...after, basic: current }, canonicalFormControlType(column.control.type), id10);
      if (issue3)
        throw new ProtocolError(issue3.code, issue3.message);
    }
  };
  const visit = (controls3) => {
    for (const control of controls3) {
      check(control.type, control.binding);
      if (control.type === "list")
        checkSublist(control);
      if (control.type === "daterange")
        check("datepicker", control.attrs?.["binding-date-range"]);
      if (Array.isArray(control.children))
        visit(control.children);
    }
  };
  for (const page2 of forms)
    visit(page2.formdef.children);
}
function validateWorkflowFormDefinition(form3, sources2, variables6, fields2) {
  assertJson(form3);
  const bindings = validateWorkflowFormBindings(form3, variables6, fields2);
  if (bindings.length)
    return { valid: false, issues: bindings, definition: structuredClone(form3) };
  const definition = normalizeNewFormDefinition(form3, true);
  const validation2 = validateCompactWorkflowForm(definition, sources2, false);
  return { ...validation2, definition };
}
var WorkflowFormValidationError = class extends ProtocolError {
  formId;
  issues;
  constructor(formId, issues) {
    super("form_validation_failed", issues.map((issue3) => `${issue3.path} [${issue3.code}] ${issue3.message}`).join("; "));
    this.formId = formId;
    this.issues = issues;
  }
};
function validateFormControlResources(forms, resources3, code) {
  const available = new Set(resources3.filter((resource8) => resource8.kind === "Schema").map((resource8) => resource8.relativePath.toLowerCase()));
  const visit = (controls3, path) => {
    controls3.forEach((control, index2) => {
      const type2 = text(control.type, `${path}/${index2}/type`), schemaPath = `schemas/control/${canonicalFormControlType(type2)}/schema.json`;
      requireValue(available.has(schemaPath.toLowerCase()), code, schemaPath);
      if (Array.isArray(control.children))
        visit(control.children, `${path}/${index2}/children`);
    });
  };
  forms.forEach((form3, index2) => {
    const children3 = object(form3.formdef, `pageurls/${index2}/formdef`).children;
    requireValue(Array.isArray(children3), "InvalidWorkflowFormDefinition", `pageurls/${index2}/formdef/children`);
    visit(children3, `pageurls/${index2}/formdef/children`);
  });
}
function validateWorkflowForms(forms, variables6, _preserveExtensions = false, sources2, workflowType = 2, fields2) {
  assertJson(forms);
  requireValue(Array.isArray(forms), "InvalidWorkflowForms", "pageurls");
  if (workflowType === 2) {
    requireValue(forms.length > 0, "MissingWorkflowForm", "pageurls");
    requireValue(forms.filter((form3) => form3.type === 1).length === 1, "InvalidWorkflowRequestForm", "pageurls");
  }
  requireValue(sources2, "MissingWorkflowFormResources", "resources");
  const seen = /* @__PURE__ */ new Set();
  if (workflowType !== 2)
    validateFormControlResources(forms, sources2.resources, workflowType === 3 ? "MissingScheduledWorkflowControlSchema" : "MissingListWorkflowControlSchema");
  for (const form3 of forms) {
    const id10 = text(form3.id, "form/id");
    requireValue(!seen.has(id10), "DuplicateWorkflowForm", id10);
    seen.add(id10);
    text(form3.title, "form/title");
    requireValue((workflowType === 2 ? [1, 2, 5] : [2, 5]).includes(form3.type), "InvalidWorkflowFormType", id10);
    const definition = object(form3.formdef, "formdef");
    requireValue(Array.isArray(definition.children), "InvalidWorkflowFormDefinition", id10);
    const structure = validateFormControlStructure(definition.children, "$.formdef.children");
    requireValue(!structure.length, "InvalidWorkflowControlStructure", structure.join("; "));
    const result2 = validateWorkflowFormDefinition(form3, sources2, variables6, fields2);
    if (!result2.valid)
      throw new WorkflowFormValidationError(id10, result2.issues);
  }
}

// dist/core/domains/scheduled-workflow/settings.js
var SCHEDULED_SETTINGS_RESOURCES = [
  ["schemas/workflow/scheduled-settings/schema.json", "Schema"],
  ["timezone/timezone.json", "Timezone"]
];
function contract(resources3) {
  const fixed2 = requireFixedResources(resources3, SCHEDULED_SETTINGS_RESOURCES);
  const schema3 = object(JSON.parse(fixed2.get(SCHEDULED_SETTINGS_RESOURCES[0][0]).content), "scheduled-settings-schema");
  const zones = JSON.parse(fixed2.get(SCHEDULED_SETTINGS_RESOURCES[1][0]).content);
  requireValue(Array.isArray(zones), "ScheduledTimezonesUnavailable", "timezone");
  return { schema: schema3, zones: zones.filter((z) => z !== null && typeof z === "object" && ["name", "fe", "be"].every((k) => typeof z[k] === "string")) };
}
function resolve(value, zones) {
  const candidate2 = ordinalIgnoreCaseKey(trimBuilderWhitespace(value)), offset = (name) => name.startsWith("(") && name.indexOf(")") > 1 ? name.slice(1, name.indexOf(")")) : void 0;
  const matches6 = zones.filter((zone) => [zone.name, zone.fe, zone.be, offset(zone.name)].some((alias2) => alias2 !== void 0 && ordinalIgnoreCaseKey(alias2) === candidate2));
  const backend = [...new Set(matches6.filter((zone) => trimBuilderWhitespace(zone.be)).map((zone) => ordinalIgnoreCaseKey(zone.be)))];
  if (backend.length === 1)
    return { zone: matches6.find((zone) => ordinalIgnoreCaseKey(zone.be) === backend[0]) };
  return { error: backend.length > 1 ? `TimeZone '${value}' is ambiguous. Use the timezone resource's full display name or frontend value (for example 'Asia/Shanghai') instead of a UTC offset alone.` : `TimeZone '${value}' was not found in the timezone resource. Use a resource display name, frontend value, or backend value.` };
}
function date2(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const [year, month, day] = value.split("-").map(Number);
  const leap2 = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return year > 0 && month >= 1 && month <= 12 && day > 0 && day <= [31, leap2 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}
function configureScheduledWorkflowSettings(input2, resources3, runTimeZone, workflowType = 3) {
  assertJson(input2);
  const reject2 = (message, code = "scheduled_workflow_settings_invalid") => ({ configured: false, code, message });
  if (workflowType !== 3)
    return reject2("Scheduled Settings can only be configured for WorkflowType 3.", "scheduled_workflow_required");
  const { schema: schema3, zones } = contract(resources3), settings3 = structuredClone(object(input2, "settings"));
  const defaultZone = runTimeZone && trimBuilderWhitespace(runTimeZone) ? resolve(runTimeZone, zones) : void 0;
  if (settings3.TimeZone === void 0 || settings3.TimeZone === null)
    settings3.TimeZone = defaultZone && "zone" in defaultZone ? defaultZone.zone.be : "UTC";
  else if (typeof settings3.TimeZone === "string") {
    const selected = resolve(settings3.TimeZone, zones);
    if ("error" in selected)
      return reject2(selected.error, "scheduled_workflow_timezone_invalid");
    settings3.TimeZone = selected.zone.be;
  }
  if (typeof settings3.Frequency === "string" && ["1", "2"].includes(settings3.Frequency) && (!Array.isArray(settings3.Values) || !settings3.Values.length))
    return reject2("Weekly and Monthly schedules require non-empty Values from the approved plan. Weekly: 0=Sunday through 6=Saturday; Monthly: 1-31, or 0 for the last day. StartDate does not determine the selected recurrence days.");
  delete schema3.$schema;
  delete schema3.$id;
  const zoneSchema = object(object(schema3.properties, "properties").TimeZone, "TimeZone");
  zoneSchema.enum = [...new Set(zones.flatMap((zone) => [zone.name, zone.fe, zone.be, zone.name.startsWith("(") ? zone.name.slice(1, zone.name.indexOf(")")) : ""]).filter(Boolean))];
  schema3.required = schema3.required.filter((name) => name !== "TimeZone");
  if (!compileJsonSchema(schema3).evaluate(settings3).valid)
    return reject2("Settings do not match the scheduled workflow contract.");
  if (typeof settings3.Interval !== "number" || settings3.Interval > 2147483647)
    return reject2("Settings do not match the scheduled workflow contract.");
  if (!date2(settings3.StartDate) || !date2(settings3.EndDate) || settings3.EndDate <= settings3.StartDate)
    return reject2("EndDate must be a real yyyy-MM-dd date later than StartDate.");
  if (settings3.IsWorkday && settings3.Frequency !== "0")
    return reject2("IsWorkday is supported only for Daily Frequency (0).");
  if (settings3.Values !== void 0 && settings3.Values !== null && settings3.Frequency === "0")
    return reject2("Values is supported only for Weekly or Monthly Frequency.");
  return { configured: true, settings: settings3 };
}

// dist/core/domains/scheduled-workflow/scheduled-workflow.js
var SCHEDULED_WORKFLOW_NAME = "T21 UAT Scheduled Workflow";
var SCHEDULED_WORKFLOW_UPDATE_NAME = "T21 UAT Scheduled Workflow Updated";
var SCHEDULED_WORKFLOW_DESCRIPTION = "UAT offline definition only. Do not enable, publish or start.";
var scheduledDraftContractHash = "e85c53e38997316164803adcd904664b8604fb7c86f4a0fca85544a62a0e65d1";
var samplePaths = {
  StartNoneEvent: "samples/workflow/node/StartNoneEvent/default.json",
  EndNoneEvent: "samples/workflow/node/EndNoneEvent/without-email.json",
  SequenceFlow: "samples/workflow/node/SequenceFlow/default.json"
};
var SCHEDULED_WORKFLOW_RESOURCE_PATHS = [
  "schemas/workflow/variables/schema.json",
  "schemas/workflow/scheduled-settings/schema.json",
  "schemas/workflow/form/schema.json",
  "timezone/timezone.json",
  ...Object.entries(samplePaths).flatMap(([type2, path]) => [`schemas/workflow/node/${type2}/schema.json`, path])
];
var SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS = deepFreeze(SCHEDULED_WORKFLOW_RESOURCE_PATHS.map((path) => [path, path.startsWith("schemas/") ? "Schema" : path.startsWith("timezone/") ? "Timezone" : "Sample"]));
function validateScheduledWorkflowResources(resources3) {
  return requireFixedResources(resources3, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS);
}
var SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS = SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS;
function validateScheduledWorkflowConstructionResources(resources3) {
  requireFixedResources(resources3, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS);
  return [...resources3];
}
function resource2(sources2, path) {
  return JSON.parse(sources2.resources.find((resource8) => resource8.relativePath === path).content);
}
function authority2(sources2) {
  validateScheduledWorkflowResources(sources2.resources);
}
function validateSettings(settings3, sources2) {
  const normalized2 = normalizeSettings(settings3, sources2);
  requireValue(settings3.TimeZone === normalized2.TimeZone, "ScheduledTimeZoneMustBeBackend", "Settings/TimeZone");
}
function normalizeSettings(settings3, sources2) {
  assertJson(settings3);
  const result2 = configureScheduledWorkflowSettings(settings3, sources2.resources);
  requireValue(result2.configured, result2.configured ? "" : result2.code, result2.configured ? "Settings" : result2.message);
  return result2.settings;
}
function checkScheduledWorkflowTarget(value) {
  assertJson(value);
  exact(value, ["applicationId", "workflowId", "key", "workflowType"], [], "target");
  int64(value.applicationId);
  int64(value.workflowId);
  requireValue(value.workflowId !== value.applicationId && value.workflowType === 3 && /^[a-zA-Z0-9_-]{1,200}$/.test(value.key), "ScheduledWorkflowOutsideScope", "target");
}
function validateScheduledWorkflow(definition, binding3, sources2) {
  assertJson(definition);
  checkScheduledWorkflowTarget(binding3);
  authority2(sources2);
  exact(definition, ["id", "key", "Name", "Description", "workflowType", "Settings", "definitionJson"], [], "workflow");
  requireValue(definition.id === binding3.workflowId && definition.key === binding3.key && definition.workflowType === 3 && typeof definition.Name === "string" && definition.Name.trim().length > 0 && typeof definition.Description === "string", "ScheduledWorkflowIdentityMismatch", "workflow");
  validateSettings(definition.Settings, sources2);
  const body = object(definition.definitionJson, "definitionJson");
  requireValue(body.workflowType === 3 && body.graphver === 2 && Array.isArray(body.pageurls) && Array.isArray(body.childshapes), "ScheduledWorkflowTypeOrFormInvalid", "definitionJson");
  validateWorkflowVariables(definition.definitionJson.variables, false, sources2.resources);
  const forms = body.pageurls;
  validateWorkflowForms(forms, definition.definitionJson.variables, true, sources2, 3);
  const result2 = evaluateWorkflowNodeFinalStages(definition.definitionJson.childshapes, sources2.resources, { workflowType: 3, variables: definition.definitionJson.variables, pages: forms.map((form3) => ({ id: form3.id, type: form3.type })) });
  requireValue(result2.valid, "WorkflowNodeValidationFailed", result2.errors.join("; "));
}
function prepareScheduledWorkflow(input2) {
  assertJson(input2);
  exact(input2, ["target", "settings", "resources"], ["nodeIds", "name", "description", "definitionJson"], "input");
  requireValue(input2.definitionJson === void 0 ? input2.nodeIds !== void 0 : input2.nodeIds === void 0, "AmbiguousScheduledConstruction", "input");
  checkScheduledWorkflowTarget(input2.target);
  authority2(input2);
  const variables6 = { basic: [], listref: [], filter: [], tempVars: [] };
  const templates = Object.fromEntries(Object.entries(samplePaths).map(([type2, path]) => [type2, resource2(input2, path)]));
  const definition = {
    id: input2.target.workflowId,
    key: input2.target.key,
    Name: input2.name ?? SCHEDULED_WORKFLOW_NAME,
    Description: input2.description ?? SCHEDULED_WORKFLOW_DESCRIPTION,
    workflowType: 3,
    Settings: normalizeSettings(input2.settings, input2),
    definitionJson: input2.definitionJson === void 0 ? { variables: variables6, pageurls: [], childshapes: prepareWorkflowTerminalGraph(input2.nodeIds, templates), workflowType: 3, graphver: 2 } : structuredClone(input2.definitionJson)
  };
  validateScheduledWorkflow(definition, input2.target, input2);
  assertJson(definition);
  const { resources: _resources, ...createInput } = input2;
  return deepFreeze({
    kind: "ScheduledWorkflowCandidate",
    operation: "Create",
    target: structuredClone(input2.target),
    definition,
    ...input2.name === void 0 && input2.description === void 0 && input2.definitionJson === void 0 ? {} : { createInput: structuredClone(createInput) },
    diff: [{ path: "/ScheduledWorkflow", after: definition }],
    resources: structuredClone(input2.resources)
  });
}
function prepareScheduledWorkflowUpdate(binding3, baseline, sources2) {
  assertJson(baseline);
  checkScheduledWorkflowTarget(binding3);
  authority2(sources2);
  const prior = object(baseline, "baseline"), body = object(prior.definitionJson, "definitionJson");
  requireValue(prior.id === binding3.workflowId && prior.key === binding3.key && prior.workflowType === 3 && body.workflowType === 3, "ScheduledWorkflowIdentityMismatch", "baseline");
  requireValue(prior.Name === SCHEDULED_WORKFLOW_NAME && typeof prior.Description === "string", "ScheduledUpdateOutsideScope", "Name/Description");
  object(prior.Settings, "Settings");
  object(body.variables, "variables");
  requireValue(Array.isArray(body.pageurls) && Array.isArray(body.childshapes) && body.childshapes.length > 0, "ScheduledBaselineIncomplete", "definitionJson");
  const retained = structuredClone(baseline);
  const definition = { ...structuredClone(retained), Name: SCHEDULED_WORKFLOW_UPDATE_NAME };
  return deepFreeze({
    kind: "ScheduledWorkflowCandidate",
    operation: "Update",
    target: structuredClone(binding3),
    definition,
    baseline: retained,
    diff: [{ path: "/Name", before: retained.Name, after: definition.Name }],
    resources: structuredClone(sources2.resources)
  });
}
var SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS = SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS;
var validateScheduledWorkflowDraftResources = validateScheduledWorkflowConstructionResources;

// dist/contracts/workflow-validation-error.js
var WorkflowGraphValidationError = class extends ProtocolError {
  details;
  summary;
  constructor(code, details, summary) {
    super(code, "/childshapes");
    this.details = details;
    this.summary = summary;
    this.message = [`${code}: ${summary}`, ...details.map((issue3) => issue3.hint)].join("\n");
  }
};

// dist/core/domains/workflow/full-definition.js
var same9 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
var workflowNodeResultPath = "agents/workflow-agent/node-agent/schemas/result.schema.json";
function createWorkflowDefinitionValidationContext(body, sources2) {
  requireValue(Array.isArray(body.pageurls), "WorkflowFinalizedContextRequired", "definitionJson/pageurls");
  return {
    kind: "WorkflowFinalizedValidationContext",
    mode: "Finalized",
    resultSchema: requireFixedResource(sources2.resources, workflowNodeResultPath, "Schema"),
    workflow: { workflowType: 2, variables: body.variables, pages: body.pageurls.map((page2) => ({ id: page2.id, type: page2.type })) },
    state: {
      aliasesById: {},
      requiredNodeTypes: [],
      formulaFailures: {},
      expressionFailures: {},
      pendingFormulaArtifacts: [],
      pendingExpressionArtifacts: [],
      pendingExpressionTargets: {},
      requiredExpressionTargets: []
    }
  };
}
var strings = (value, path) => {
  requireValue(Array.isArray(value), "WorkflowFinalizedContextInvalid", path);
  for (const item3 of value)
    text(item3, path);
};
var specificDelay = (node2) => {
  if (node2.stencil.id !== "Delay" || node2.properties.type !== "until")
    return false;
  const until = node2.properties.until;
  if (!until || typeof until !== "object" || Array.isArray(until) || until.subType !== "specific")
    return false;
  const specific = until.specific;
  return !!specific && typeof specific === "object" && !Array.isArray(specific) && typeof specific.date === "string" && !isBuilderWhitespace(specific.date) && typeof specific.time === "string" && !isBuilderWhitespace(specific.time);
};
function validateFinalizedApprovalDefinitionStages(body, sources2, context3) {
  assertJson(body);
  assertJson(context3);
  exact(context3, ["kind", "mode", "workflow", "state", "resultSchema"], [], "finalizedContext");
  requireValue(context3.kind === "WorkflowFinalizedValidationContext" && context3.mode === "Finalized", "WorkflowFinalizedContextInvalid", "mode");
  exact(context3.workflow, ["workflowType", "variables", "pages"], [], "workflowFrame");
  requireValue(body.workflowType === 2 && body.graphver === 2 && context3.workflow.workflowType === 2, "InvalidWorkflowType", "definitionJson");
  requireValue(same9(context3.workflow.variables, body.variables) && same9(context3.workflow.pages, body.pageurls.map((page2) => ({ id: page2.id, type: page2.type }))), "WorkflowParentFrameMismatch", "variables/pages");
  const state = exact(context3.state, [
    "aliasesById",
    "requiredNodeTypes",
    "formulaFailures",
    "expressionFailures",
    "pendingFormulaArtifacts",
    "pendingExpressionArtifacts",
    "pendingExpressionTargets",
    "requiredExpressionTargets"
  ], [], "nodeState");
  for (const key2 of ["requiredNodeTypes", "pendingFormulaArtifacts", "pendingExpressionArtifacts", "requiredExpressionTargets"])
    strings(state[key2], key2);
  for (const key2 of ["aliasesById", "pendingExpressionTargets"]) {
    const value = object(state[key2], key2);
    for (const entry of Object.values(value))
      text(entry, key2);
  }
  for (const key2 of ["formulaFailures", "expressionFailures"]) {
    const failures = object(state[key2], key2);
    for (const failure of Object.values(failures)) {
      const value = exact(failure, ["code", "message", "childRunId"], [], "delegationFailure");
      for (const field3 of ["code", "message", "childRunId"])
        requireValue(typeof value[field3] === "string", "WorkflowFinalizedContextInvalid", field3);
    }
  }
  validateResourceContents([context3.resultSchema]);
  requireValue(context3.resultSchema.kind === "Schema" && context3.resultSchema.relativePath === workflowNodeResultPath, "WorkflowResultSchemaBindingMismatch", "resultSchema");
  const graph = { nodes: body.childshapes };
  assertJson(graph);
  const shape2 = compileNativeJsonSchema(JSON.parse(context3.resultSchema.content)).evaluateHierarchy(graph);
  if (!shape2.valid) {
    let issues = function(result3) {
      if (result3.valid)
        return [];
      const path = result3.path.replace(/^\/nodes(?=\/|$)/, "/childshapes");
      return [
        ...Object.entries(result3.errors).map(([keyword, hint]) => ({ path, keyword, hint })),
        ...result3.details.flatMap(issues)
      ];
    };
    const details = issues(shape2).map((issue3) => {
      const index2 = /^\/childshapes\/(\d+)/.exec(issue3.path);
      const nodeIndex = index2 ? Number(index2[1]) : null;
      const node2 = nodeIndex === null ? void 0 : body.childshapes[nodeIndex];
      return { ...issue3, nodeIndex, nodeId: node2?.id ?? null, nodeType: node2?.stencil?.id ?? null };
    });
    throw new WorkflowGraphValidationError("WorkflowNodeResultSchemaInvalid", details, "The graph does not match the Builder node result schema.");
  }
  validateWorkflowVariables(body.variables, true, sources2.resources);
  validateWorkflowForms(body.pageurls, body.variables, true, sources2);
  const nodeIssues = /* @__PURE__ */ new Map();
  const result2 = evaluateWorkflowNodeFinalStages(body.childshapes, sources2.resources, context3.workflow, context3.state, (issue3, index2) => nodeIssues.set(index2, issue3));
  if (!result2.valid)
    throw new WorkflowGraphValidationError("WorkflowNodeValidationFailed", result2.errors.map((hint, index2) => nodeIssues.get(index2) ?? { path: "/childshapes", hint }), "The graph failed Builder node validation.");
}
function validateFinalizedApprovalDefinition(body, sources2, context3, services) {
  validateFinalizedApprovalDefinitionStages(body, sources2, context3);
  requireValue(services && typeof services.validateNodeArtifacts === "function", "WorkflowDependencyIncomplete", "NodeArtifacts.FormulaExpressionAndNestedProperties");
  const artifactErrors = services.validateNodeArtifacts(body, context3, sources2);
  requireValue(Array.isArray(artifactErrors) && artifactErrors.every((error2) => typeof error2 === "string"), "WorkflowArtifactValidationInvalid", "diagnostics");
  requireValue(artifactErrors.length === 0, "WorkflowNodeValidationFailed", artifactErrors.join("; "));
  for (const node2 of body.childshapes.filter(specificDelay)) {
    requireValue(services && typeof services.validateDelaySpecificTarget === "function", "WorkflowDependencyIncomplete", "Delay.DateTimeTryParse");
    const errors = services.validateDelaySpecificTarget(node2);
    requireValue(Array.isArray(errors) && errors.length === 0, "WorkflowNodeValidationFailed", errors.join("; "));
  }
}

// dist/core/domains/workflow/metadata.js
function getAlreadyFinalizedWorkflowMetadataError(metadata2) {
  return metadata2.key == null || isBuilderWhitespace(metadata2.key) || metadata2.name == null || isBuilderWhitespace(metadata2.name) ? { code: "workflow_definition_invalid", message: "WorkflowAgent returned a definition with missing or invalid workflow metadata." } : null;
}

// dist/core/domains/workflow/sequential-layout.js
var cardsPerRow = 5;
var columnStep = 350;
var cardWidth = 210;
var specialNodes = /* @__PURE__ */ new Set(["InclusiveGateway", "Connector", "EndRejectEvent", "Loop", "LoopBody", "LoopBreak", "SignalEvent"]);
function labelGap(flow) {
  const { documentation, name } = flow.properties ?? {};
  const label = typeof documentation === "string" && trimBuilderWhitespace(documentation) || (typeof name === "string" ? trimBuilderWhitespace(name) : "");
  let width = 0;
  for (let index2 = 0; index2 < label.length; index2++)
    width += label.charCodeAt(index2) <= 127 ? 6 : 12;
  return label ? Math.min(266, width + 24) : 0;
}
function columnOf(index2) {
  const offset = index2 % cardsPerRow;
  return Math.floor(index2 / cardsPerRow) % 2 === 0 ? offset : cardsPerRow - 1 - offset;
}
function withSequentialApprovalLayoutIfMissing(body) {
  if (!Array.isArray(body.childshapes) || body.childshapes.some((element14) => !element14?.stencil?.id))
    return body;
  const nodes2 = body.childshapes.filter((element14) => element14.stencil.id !== "SequenceFlow");
  if (!nodes2.length || nodes2.some((node2) => Object.hasOwn(node2, "position")))
    return body;
  const flows = body.childshapes.filter((element14) => element14.stencil.id === "SequenceFlow");
  const starts = nodes2.filter((node2) => node2.stencil.id === "StartNoneEvent");
  const byId = new Map(nodes2.map((node2) => [node2.id, node2]));
  const outgoing = /* @__PURE__ */ new Map();
  const code = "WorkflowAutomaticLayoutUnsupported";
  requireValue(starts.length === 1 && flows.length === nodes2.length - 1 && byId.size === nodes2.length && nodes2.every((node2) => typeof node2.id === "string" && !!node2.id && !specialNodes.has(node2.stencil.id) && !Object.hasOwn(node2, "size") && !Object.hasOwn(node2, "bounds") && !Object.hasOwn(node2, "children")), code, "childshapes: provide positions for graphs other than a single chain of standard cards");
  for (const flow of flows) {
    const source2 = flow.source?.id, target6 = flow.target?.id;
    requireValue(typeof source2 === "string" && byId.has(source2) && typeof target6 === "string" && byId.has(target6) && !outgoing.has(source2) && !flow.vertices?.length, code, `childshapes/${flow.id}: invalid endpoints, branching, or explicit routing`);
    outgoing.set(source2, flow);
  }
  const ordered = [], visited = /* @__PURE__ */ new Set();
  let current = starts[0];
  while (current) {
    requireValue(!visited.has(current.id), code, `childshapes/${current.id}: cyclic path`);
    ordered.push(current);
    visited.add(current.id);
    const next = outgoing.get(current.id)?.target?.id;
    current = next === void 0 ? void 0 : byId.get(next);
  }
  requireValue(ordered.length === nodes2.length && ordered.at(-1)?.stencil.id === "EndNoneEvent", code, "childshapes: path must reach every card and terminate at a normal end");
  const gaps = Array.from({ length: cardsPerRow - 1 }, () => columnStep - cardWidth);
  for (const [index2, node2] of ordered.entries()) {
    const flow = outgoing.get(node2.id);
    if (!flow || (index2 + 1) % cardsPerRow === 0)
      continue;
    const boundary = Math.min(columnOf(index2), columnOf(index2 + 1));
    gaps[boundary] = Math.max(gaps[boundary], labelGap(flow));
  }
  const columns = [100];
  for (const gap of gaps)
    columns.push(columns.at(-1) + cardWidth + gap);
  const positions = new Map(ordered.map((node2, index2) => [node2.id, {
    x: columns[columnOf(index2)],
    y: 400 + Math.floor(index2 / cardsPerRow) * 215
  }]));
  return { ...body, childshapes: body.childshapes.map((element14) => {
    const position = element14.stencil.id === "SequenceFlow" ? void 0 : positions.get(element14.id);
    return position ? { ...element14, position } : element14;
  }) };
}

// dist/core/domains/workflow/workflow.js
var WORKFLOW_CREATE_NAME = "T20 UAT Approval Workflow";
var WORKFLOW_UPDATE_NAME = "T20 UAT Approval Workflow Updated";
var json3 = (value) => {
  assertJson(value);
  return value;
};
var equal4 = (a, b) => canonicalJson(json3(a)) === canonicalJson(json3(b));
var samplePaths2 = {
  StartNoneEvent: "samples/workflow/node/StartNoneEvent/default.json",
  MultiAssignmentTask: "samples/workflow/node/MultiAssignmentTask/default.json",
  EndNoneEvent: "samples/workflow/node/EndNoneEvent/without-email.json",
  SequenceFlow: "samples/workflow/node/SequenceFlow/default.json"
};
var WORKFLOW_RESOURCE_PATHS = [
  ...Object.values(samplePaths2),
  "samples/workflow/node/MultiAssignmentTask/direct-assignment-approval.json",
  "samples/workflow/node/SequenceFlow/conditional.json",
  "samples/workflow/form/default.json",
  "samples/control/input/default.json",
  "schemas/workflow/variables/schema.json",
  "schemas/workflow/form/schema.json",
  "schemas/control/input/schema.json",
  ...Object.keys(samplePaths2).map((type2) => `schemas/workflow/node/${type2}/schema.json`)
];
function checkApprovalWorkflowTarget(value) {
  exact(value, ["applicationId", "workflowId", "key", "workflowType"], [], "target");
  int64(value.applicationId);
  int64(value.workflowId);
  requireValue(value.workflowId !== value.applicationId && value.workflowType === 2 && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(value.key), "WorkflowOutsideScope", "target");
}
function principal(value) {
  exact(value, ["id", "name", "source", "sourceHash"], [], "principal");
  int64(value.id);
  text(value.name, "principal/name");
  sha256(value.sourceHash);
  requireValue(value.source === "McpCurrentUser", "UntrustedWorkflowPrincipal", "principal");
}
function validateApprovalWorkflow(definition, binding3, actor, sources2, _preserveExtensions = false, expectedName, services) {
  assertJson(definition);
  checkApprovalWorkflowTarget(binding3);
  principal(actor);
  validateResourceContents(sources2.resources);
  requireValue(definition.id === binding3.workflowId && definition.key === binding3.key && definition.workflowType === 2 && (expectedName === void 0 || definition.Name === expectedName) && (typeof definition.Description === "string" || definition.Description === null), "WorkflowIdentityMismatch", "workflow");
  const body = definition.definitionJson;
  const error2 = getAlreadyFinalizedWorkflowMetadataError({ key: definition.key, name: typeof definition.Name === "string" ? definition.Name : null });
  requireValue(!error2, error2?.code ?? "workflow_definition_invalid", error2?.message ?? "Name");
  requireValue(body.workflowType === 2 && body.graphver === 2 && !Object.hasOwn(definition, "Settings"), "InvalidWorkflowType", "definitionJson");
  if (sources2.finalizedContext)
    validateFinalizedApprovalDefinition(body, sources2, sources2.finalizedContext, services);
  else
    validateFinalizedApprovalDefinitionStages(body, sources2, createWorkflowDefinitionValidationContext(body, sources2));
}
function prepareApprovalWorkflowDefinition(input2) {
  const prepared = constructApprovalWorkflow(input2);
  validateApprovalWorkflow(prepared.definition, input2.target, input2.principal, prepared);
  return prepared;
}
function prepareApprovalWorkflow(input2, services) {
  requireValue(input2.finalizedContext, "WorkflowFinalizedContextRequired", "finalizedContext");
  const prepared = constructApprovalWorkflow(input2, true);
  validateApprovalWorkflow(prepared.definition, input2.target, input2.principal, input2, false, prepared.definition.Name, services);
  return prepared;
}
function rebuildPreservedFinalizedWorkflow(input2) {
  requireValue(input2.finalizedContext, "WorkflowFinalizedContextRequired", "finalizedContext");
  const prepared = constructApprovalWorkflow(input2, true);
  validateFinalizedApprovalDefinitionStages(prepared.definition.definitionJson, prepared, input2.finalizedContext);
  return prepared;
}
function constructApprovalWorkflow(input2, finalized = false) {
  exact(input2, ["target", "principal", "resources", "definitionJson", "name", ...finalized ? ["finalizedContext"] : []], ["description"], "input");
  requireValue(input2.definitionJson, "WorkflowDefinitionRequired", "definitionJson");
  checkApprovalWorkflowTarget(input2.target);
  principal(input2.principal);
  requireValue(typeof input2.name === "string" && (input2.description === void 0 || input2.description === null || typeof input2.description === "string"), "workflow_definition_invalid", "name/description");
  const error2 = getAlreadyFinalizedWorkflowMetadataError({ key: input2.target.key, name: input2.name });
  requireValue(!error2, error2?.code ?? "workflow_definition_invalid", error2?.message ?? "name");
  const name = input2.name, description = input2.description === void 0 ? "" : input2.description;
  const source2 = structuredClone(input2.definitionJson);
  const body = finalized ? source2 : withSequentialApprovalLayoutIfMissing(source2);
  const definition = {
    id: input2.target.workflowId,
    key: input2.target.key,
    Name: name,
    Description: description,
    workflowType: 2,
    definitionJson: body
  };
  return deepFreeze({
    kind: "WorkflowCandidate",
    operation: "Create",
    target: structuredClone(input2.target),
    definition,
    createName: name,
    createDefinition: finalized ? structuredClone(source2) : source2,
    createDescription: description,
    ...finalized ? { constructionMode: "CompleteFinalized", finalizedContext: structuredClone(input2.finalizedContext) } : {},
    diff: [{ path: "/Workflow", after: json3(definition) }],
    resources: structuredClone(input2.resources)
  });
}
function prepareApprovalWorkflowUpdate(binding3, baseline, actor, sources2, name = WORKFLOW_UPDATE_NAME) {
  requireValue(name === WORKFLOW_UPDATE_NAME && baseline.Name === WORKFLOW_CREATE_NAME, "WorkflowUpdateOutsideScope", "/Name");
  validateApprovalWorkflow(baseline, binding3, actor, sources2);
  const definition = { ...structuredClone(baseline), Name: name };
  const { Name: priorName, ...prior } = baseline, { Name: nextName, ...next } = definition;
  requireValue(equal4(prior, next), "WorkflowUpdateOutsideScope", "baseline");
  return deepFreeze({
    kind: "WorkflowCandidate",
    operation: "Update",
    target: structuredClone(binding3),
    definition,
    baseline: structuredClone(baseline),
    diff: [{ path: "/Name", before: priorName, after: nextName }],
    resources: structuredClone(sources2.resources)
  });
}

// dist/core/domains/workflow/execution.js
var same10 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function checkWorkflowExecutionTarget(target6, operation) {
  object(target6, "target");
  if (target6.workflowType === 3) {
    exact(target6, ["kind", "workspaceId", "appId", "applicationId", "workflowId", "key", "workflowType"], [], "target");
    const { kind: kind3, workspaceId, appId, ...logical2 } = target6;
    checkScheduledWorkflowTarget(logical2);
    text(workspaceId, "workspaceId");
    requireValue(kind3 === "Workflow" && ["Create", "Update"].includes(operation) && Number.isInteger(appId) && appId >= 1 && appId <= 999, "ScheduledTargetMismatch", "target");
    return;
  }
  exact(target6, ["kind", "workspaceId", "appId", "applicationId", "workflowId", "key", "workflowType"], [], "target");
  requireValue(["Create", "Update"].includes(operation) && target6.kind === "Workflow" && target6.workflowType === 2, "WorkflowOperationOutsideScope", "target");
  text(target6.workspaceId, "workspaceId");
  const { kind: _kind, workspaceId: _workspaceId, appId: _appId, ...logical } = target6;
  checkApprovalWorkflowTarget(logical);
  requireValue(Number.isInteger(target6.appId) && target6.appId > 0 && target6.appId <= 999, "WorkflowTargetMismatch", "target");
}
function checkedApprovalExecutionInput(input2) {
  assertJson(input2);
  exact(input2, [
    "objectKind",
    "operation",
    "target",
    "parentApp",
    "definition",
    "preparation",
    "publication",
    "resourceRelease",
    "nativeFactsHash",
    "allowedScopes",
    "resources",
    "changedPaths",
    "references"
  ], ["nativeSaveContractHash", "builderBindings", "nodeContextSnapshot"], "workflowInput");
  if (input2.nativeSaveContractHash !== void 0)
    sha256(input2.nativeSaveContractHash);
  requireValue(input2.objectKind === "Workflow", "WorkflowOperationOutsideScope", "objectKind");
  checkWorkflowExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  requireValue(input2.parentApp.category === "Info" && input2.parentApp.applicationId === input2.target.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId, "WorkflowParentMismatch", "parentApp");
  assertResourceReleaseIdentity(input2.resourceRelease);
  validateCompleteApprovalExecutionResources(input2);
  const editing = input2.preparation.kind === "ApprovalDraftEdit";
  if (editing)
    requireValue(input2.operation === "Update" && input2.nativeSaveContractHash !== void 0 && input2.definition.operation === "DraftEdit", "WorkflowDraftEditBindingRequired", "preparation");
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && (editing ? input2.changedPaths.length > 0 && same10(input2.changedPaths, ["/childshapes", "/pageurls", "/variables/basic", "/variables/listref", "/variables/filter", "/variables/tempVars"].filter((path) => input2.changedPaths.includes(path))) : same10(input2.changedPaths, input2.operation === "Create" ? ["/definition"] : ["/Name"])), "WorkflowCandidateMismatch", "paths/references");
  requireValue(Array.isArray(input2.allowedScopes) && new Set(input2.allowedScopes).size === input2.allowedScopes.length && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0), "WorkflowScopeMismatch", "allowedScopes");
  return deepFreeze(structuredClone(input2));
}
function validateCompleteApprovalExecutionResources(input2) {
  validateResourceContents(input2.resources);
  const bindings = input2.builderBindings;
  requireValue(Array.isArray(bindings) && bindings.length === 3, "WorkflowBuilderSnapshotRequired", "builderBindings");
  if (input2.operation === "Create" || input2.preparation.kind === "ApprovalDraftEdit") {
    const snapshot = input2.nodeContextSnapshot;
    requireValue(snapshot, "WorkflowNodeContextCapabilityRequired", "nodeContextSnapshot");
    exact(snapshot, ["kind", "formatVersion", "material", "snapshotHash"], [], "nodeContextSnapshot");
    requireValue((snapshot.kind === "WorkflowNodeContextSnapshot" || snapshot.kind === "StandaloneWorkflowNodeSnapshot") && snapshot.formatVersion === "1.0" && same10(snapshot.material.resourceRelease, input2.resourceRelease) && same10(snapshot.material.nodeAgentBinding, bindings.find((binding3) => binding3.agentType === "WorkflowNodeAgent")), "WorkflowNodeContextResourceMismatch", "nodeContextSnapshot");
    const { snapshotHash, ...body } = snapshot;
    assertJson(body);
    requireValue(sha256(snapshotHash) === contentDigest(canonicalJson(body)), "WorkflowNodeContextInvalid", "snapshotHash");
  } else
    requireValue(input2.nodeContextSnapshot === void 0, "WorkflowNodeContextOutsideCompleteCreate", "nodeContextSnapshot");
  for (const { agentType, sourcePath } of WORKFLOW_BUILDER_PHASES) {
    const matches6 = bindings.filter((binding4) => binding4.agentType === agentType);
    requireValue(matches6.length === 1, "WorkflowAgentBindingMismatch", agentType);
    const binding3 = matches6[0];
    exact(binding3, ["agentType", "sourcePath", "sourceHash", "snapshotId", "allowedScopes"], [], "builderBinding");
    requireValue(binding3.sourcePath === sourcePath, "WorkflowAgentBindingMismatch", agentType);
    sha256(binding3.sourceHash);
    sha256(binding3.snapshotId);
    normalizedScopes(binding3.allowedScopes);
  }
  const scopes = normalizedScopes(input2.allowedScopes);
  for (const phase of WORKFLOW_BUILDER_PHASES)
    for (const path of phase.paths) {
      const resources3 = input2.resources.filter((resource8) => resource8.relativePath === path || resource8.relativePath.startsWith(path + "/"));
      requireValue(resources3.length > 0, "MissingRequiredResource", path);
      const binding3 = bindings.find((binding4) => binding4.agentType === phase.agentType);
      const agentScopes = normalizedScopes(binding3.allowedScopes);
      for (const resource8 of resources3) {
        requireValue(scopeAllows(resource8.relativePath, scopes), "ResourceScopeDenied", resource8.relativePath);
        requireValue(scopeAllows(resource8.relativePath, agentScopes), "WorkflowAgentResourceScopeDenied", resource8.relativePath);
      }
    }
}
function isScheduledWorkflowExecutionInput(input2) {
  object(input2, "input");
  object(input2.target, "target");
  return input2.target.workflowType === 3;
}
function checkedScheduledExecutionInput(input2) {
  assertResourceReleaseIdentity(input2.resourceRelease);
  assertJson(input2);
  exact(input2, ["objectKind", "operation", "target", "parentApp", "definition", "preparation", "publication", "resourceRelease", "nativeFactsHash", "allowedScopes", "resources", "changedPaths", "references"], ["scheduledDraftContractHash", "allocation", "confirmedCreate", "baselineRead"], "scheduledInput");
  checkWorkflowExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  object(input2.publication, "publication");
  object(input2.publication.parameters, "parameters");
  object(input2.definition, "definition");
  object(input2.preparation, "preparation");
  requireValue(input2.objectKind === "Workflow" && input2.parentApp.category === "Info" && input2.parentApp.applicationId === input2.target.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId, "ScheduledParentMismatch", "parentApp");
  if ("scheduledDraftContractHash" in input2) {
    requireValue(input2.scheduledDraftContractHash === scheduledDraftContractHash, "ScheduledDraftContractMismatch", "draftContract");
    validateScheduledWorkflowDraftResources(input2.resources);
    const created = input2.preparation.kind === "ScheduledCreate";
    const editing = input2.preparation.kind === "ScheduledDraftEdit";
    const existing = editing && "changes" in input2.preparation;
    exact(input2.preparation, editing ? ["kind", existing ? "changes" : "settings"] : ["kind", "source", ...created ? ["reads"] : []], [], "preparation");
    requireValue((created || editing || input2.preparation.kind === "ScheduledCarrierRename") && input2.operation === (created ? "Create" : "Update") && input2.definition.kind === "NativeScheduledDraftCandidate" && input2.definition.operation === (created ? "Create" : editing ? "DraftEdit" : "Rename") && input2.definition.nativeSubmit === true && input2.definition.saveSemantics === "CompletedScheduledDraftSaveAndPreservedRequest" && input2.definition.draftContractHash === input2.scheduledDraftContractHash, "ScheduledDraftPreparationMismatch", "definition");
    requireValue(created ? !!input2.allocation && !input2.confirmedCreate && input2.baselineRead === void 0 : !input2.allocation && (existing ? !input2.confirmedCreate : !!input2.confirmedCreate) && input2.baselineRead !== void 0, "ScheduledDraftIdentitySourceRequired", "identity");
    requireValue(input2.references.length === 0 && (existing ? input2.changedPaths.length > 0 : same10(input2.changedPaths, created ? ["/definition"] : editing ? ["/Settings"] : ["/Name"])) && input2.allowedScopes.length > 0 && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0) && new Set(input2.allowedScopes).size === input2.allowedScopes.length, "ScheduledCandidateMismatch", "paths/scopes");
    return deepFreeze(structuredClone(input2));
  }
  requireValue(!("allocation" in input2) && !("confirmedCreate" in input2) && !("baselineRead" in input2), "ScheduledDraftIdentityOutsideContract", "identity");
  if (input2.preparation.kind !== "ScheduledRename") {
    const created = input2.preparation.kind === "ScheduledCreate";
    exact(input2.preparation, ["kind", "source", ...created ? ["reads"] : []], [], "preparation");
    requireValue((created || input2.preparation.kind === "ScheduledCarrierRename") && input2.operation === (created ? "Create" : "Update") && input2.definition.kind === "NativeScheduledConstructionCandidate" && input2.definition.operation === (created ? "Create" : "Rename"), "ScheduledPreparationMismatch", "kind/operation");
    validateScheduledWorkflowConstructionResources(input2.resources);
    requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same10(input2.changedPaths, created ? ["/definition"] : ["/Name"]) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0), "ScheduledCandidateMismatch", "references/paths/scopes");
    return deepFreeze(structuredClone(input2));
  }
  requireValue(input2.operation === "Update", "ScheduledPreparationMismatch", "operation");
  validateScheduledWorkflowResources(input2.resources);
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same10(input2.changedPaths, ["/Name"]) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0), "ScheduledCandidateMismatch", "references/paths/scopes");
  exact(input2.preparation, ["kind", "baseline", "name"], [], "preparation");
  requireValue(input2.preparation.kind === "ScheduledRename" && input2.definition.kind === "NativeScheduledRenameCandidate", "ScheduledPreparationMismatch", "kind");
  return deepFreeze(structuredClone(input2));
}
function checkedWorkflowExecutionInput(input2) {
  return isScheduledWorkflowExecutionInput(input2) ? checkedScheduledExecutionInput(input2) : checkedApprovalExecutionInput(input2);
}

// dist/core/domains/form-report/execution.js
var same11 = (a, b) => {
  assertJson(a);
  assertJson(b);
  return canonicalJson(a) === canonicalJson(b);
};
function checkFormReportExecutionTarget(target6, operation) {
  requireValue(operation === "Update", "ReportExecutionTargetMismatch", "operation");
  checkRealSourceFormReportExecutionTarget(target6, operation);
}
function checkRealSourceFormReportExecutionTarget(target6, operation) {
  exact(target6, ["kind", "workspaceId", "appId", "applicationId", "listSetId", "reportId"], [], "target");
  text(target6.workspaceId, "workspaceId");
  for (const id10 of [target6.applicationId, target6.listSetId, target6.reportId])
    int64(id10);
  requireValue(target6.kind === "FormReport" && ["Create", "Update"].includes(operation) && Number.isInteger(target6.appId) && target6.appId >= 1 && target6.appId <= 999, "ReportExecutionTargetMismatch", "target");
}
function checkedFormReportExecutionInput(input2) {
  assertJson(input2);
  exact(input2, [
    "objectKind",
    "operation",
    "target",
    "parentApp",
    "definition",
    "preparation",
    "publication",
    "resourceRelease",
    "nativeFactsHash",
    "allowedScopes",
    "resources",
    "changedPaths",
    "references"
  ], input2.definition?.kind === "NativeFormReportDraftCandidate" ? ["formReportDraftContractHash"] : [], "input");
  if (["NativeRealSourceFormReportCandidate", "NativeFormReportDraftCandidate"].includes(input2.definition.kind))
    checkRealSourceFormReportExecutionTarget(input2.target, input2.operation);
  else
    checkFormReportExecutionTarget(input2.target, input2.operation);
  checkAppExecutionTarget(input2.parentApp, "Update", "AppRoot");
  object(input2.publication, "publication");
  object(input2.publication.parameters, "parameters");
  object(input2.definition, "definition");
  object(input2.preparation, "preparation");
  const { kind: _kind, workspaceId: _workspace, appId: _appId, ...target6 } = input2.target;
  const draft2 = input2.definition.kind === "NativeFormReportDraftCandidate", real = input2.definition.kind === "NativeRealSourceFormReportCandidate";
  const paths2 = draft2 ? input2.operation === "Create" ? ["/FormReport"] : input2.preparation.kind === "FormReportStatusRepair" ? ["/List/Status"] : ["/Model/Name", "/List/Title"] : input2.definition.kind === "NativeRealSourceFormReportCandidate" ? input2.definition.domain.diff.map((d) => d.path) : input2.preparation.diff.map((d) => d.path);
  if (draft2) {
    const d = input2;
    requireValue(d.operation === d.definition.operation && (d.operation === "Create" ? d.preparation.kind === "FormReportDraftCreate" : ["FormReportDraftRename", "FormReportStatusRepair"].includes(d.preparation.kind)), "ReportDraftExecutionMismatch", "preparation");
  } else if (real) {
    const r = input2;
    requireValue(r.operation === r.definition.operation && r.preparation.kind === (r.operation === "Create" ? "RealSourceCreate" : "RealSourceUpdate"), "ReportRealExecutionMismatch", "operation/preparation");
  } else {
    const offline = input2;
    requireValue(offline.operation === "Update" && offline.preparation.operation === "Update" && offline.definition.kind === "NativeFormReportUpdateCandidate" && same11(offline.preparation.target, target6) && same11(offline.resources, offline.preparation.resources), "ReportExecutionBindingMismatch", "offline");
  }
  requireValue(input2.objectKind === "FormReport" && same11(input2.definition.target, target6) && input2.parentApp.category === "Info" && input2.parentApp.applicationId === target6.applicationId && input2.parentApp.workspaceId === input2.target.workspaceId && input2.parentApp.appId === input2.target.appId && input2.publication.parameters.appId === input2.target.appId, "ReportExecutionBindingMismatch", "input");
  requireValue(Array.isArray(input2.references) && input2.references.length === 0 && same11(input2.changedPaths, paths2) && Array.isArray(input2.allowedScopes) && input2.allowedScopes.length > 0 && input2.allowedScopes.every((s) => typeof s === "string" && s.trim().length > 0), "ReportExecutionScopeMismatch", "references/paths/scopes");
  return deepFreeze(structuredClone(input2));
}
export { validateWorkflowForms, WorkflowGraphValidationError, checkedFormReportExecutionInput, checkedWorkflowExecutionInput, deserializeNativeJson, serializeNativeJson, readNativeJsonDateTimeOffsetToken, writeNativeJsonDateTimeOffset, NativeJsonDomArray, NativeJsonDomObject, NativeJsonDomNode, NativeJsonDomValue, nativeJsonDomTypes, NativeJsonSerializerError, resolveDataListFormField, dataListWorkflowFieldControl, dataListFieldControl, nativeFormObject, nativeFormArrayProperty, isNativeFormNull, nativeFormNodeGetString, cloneNativeFormNode, nativeFormParse, nativeFormLiteral, nativeFormArray, nativeFormDomNode, nativeFormObjectProperty, nativeFormTryString, nativeFormDomView, nativeFormImportDom, serializeNativeFormDefinition, readFormPropertyResource, prepareFormControlReplacement, validateWorkflowFormDefinition, WorkflowFormValidationError, withSequentialApprovalLayoutIfMissing, validateFinalizedApprovalDefinitionStages, createWorkflowDefinitionValidationContext, NativeJsonDictionary, resolveNativeJsonSerializerPolicy, nativeFormFindById, tryReadNativeJsonDecimal, NativeJsonDomHashContext, NativeFormTreeVisitAction, nativeFormTraverse, validateEditedVariableBindings, configureScheduledWorkflowSettings, SCHEDULED_WORKFLOW_NAME, scheduledDraftContractHash, SCHEDULED_WORKFLOW_RESOURCE_REQUIREMENTS, validateScheduledWorkflowResources, SCHEDULED_WORKFLOW_CONSTRUCTION_REQUIREMENTS, validateScheduledWorkflowConstructionResources, checkScheduledWorkflowTarget, validateScheduledWorkflow, prepareScheduledWorkflow, prepareScheduledWorkflowUpdate, SCHEDULED_WORKFLOW_DRAFT_REQUIREMENTS, validateScheduledWorkflowDraftResources, validateFinalizedApprovalDefinition, WORKFLOW_RESOURCE_PATHS, validateApprovalWorkflow, prepareApprovalWorkflowDefinition, prepareApprovalWorkflow, rebuildPreservedFinalizedWorkflow, prepareApprovalWorkflowUpdate, checkWorkflowExecutionTarget, isScheduledWorkflowExecutionInput, checkFormReportExecutionTarget, checkRealSourceFormReportExecutionTarget };
