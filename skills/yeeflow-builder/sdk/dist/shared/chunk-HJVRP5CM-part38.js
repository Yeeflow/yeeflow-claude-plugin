import "./chunk-HJVRP5CM-part37.js";
import { nativeRegexCaseEquivalences, NativeFormJsonPointer, nativeBuilderImageMaxSizeBytes, validateNativeServicePortalGroupRemoval, validateAllNativeDataListForms, NativeComponentPermissionRules, nativeApplicationScopeJsonType } from "./chunk-HJVRP5CM-part37.js";
import { ProtocolError, isBuilderWhitespace, trimBuilderWhitespace, NativeJsonParseError, parseNativeGuidExact, int64, assertAkAgentSecretFree, exact, requireValue, object, assertJson, deepFreeze, parseNativeGuid } from "./chunk-HJVRP5CM-part27.js";
import { NativeRegexOptions, parseNativeSchemaRegex, nativeRegexWord, NativeChildRuntimeError, NativeJsonElement, getNativeSchemaListDetails, nativePlanRefJsonType, NativeJsonDateTimeOffsetValue } from "./chunk-HJVRP5CM-part28.js";
import { NativeJsonDomValue, nativeJsonDomTypes, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomNode } from "./chunk-HJVRP5CM-part32.js";
import { akAgentListFieldValueType, compileNativeJsonSchemaRaw, compileJsonSchema } from "./chunk-HJVRP5CM-part29.js";
import { nativeListObject, filterSequence, nativeListEnumerable, anyNativeListSequence, nativeDataListMetadataJsonTypes } from "./chunk-HJVRP5CM-part35.js";
import { serializeNativeJson, NativeJsonDictionary, resolveNativeJsonSerializerPolicy, taskOutcomeConstant, taskOutcomeSourceId } from "./chunk-HJVRP5CM-part31.js";
import { nativePermissionJsonTypes, validateNativeFilterOutputRawSchema, nativeDataListLayoutDefinitionJsonType } from "./chunk-HJVRP5CM-part36.js";
import { nativeFormulaWorkflowFrameJsonType } from "./chunk-HJVRP5CM-part33.js";


// dist/core/native-regex-casing.js
function nativeRegexCaseBehavior(cultureName) {
  if (cultureName.length === 0)
    return "Invariant";
  return /^(tr|az)(-|$)/.test(cultureName) ? "Turkish" : "NonTurkish";
}
function nativeRegexEquivalences(c, behavior) {
  if (c === 73 || c === 105 || c === 304 || c === 305) {
    if (behavior === "Invariant")
      return c === 73 || c === 105 ? [73, 105] : [];
    if (behavior === "NonTurkish")
      return c !== 305 ? [73, 105, 304] : [];
    return c === 73 || c === 305 ? [73, 305] : [105, 304];
  }
  return nativeRegexCaseEquivalences[c] ?? [];
}
function nativeRegexCaseEqual(a, b, behavior) {
  return a === b || nativeRegexEquivalences(a, behavior).includes(b);
}

// dist/core/native-regex-timeout.js
var NativeRegexMatchTimeoutError = class extends Error {
  input;
  pattern;
  matchTimeoutMilliseconds;
  exceptionType = "RegexMatchTimeoutException";
  constructor(input2, pattern, matchTimeoutMilliseconds) {
    super("The Regex engine has timed out while trying to match a pattern to an input string. This can occur for many reasons, including very large inputs or excessive backtracking caused by nested quantifiers, back-references and other factors.");
    this.input = input2;
    this.pattern = pattern;
    this.matchTimeoutMilliseconds = matchTimeoutMilliseconds;
    this.name = "RegexMatchTimeoutException";
  }
};
function createNativeRegexTimeout(input2, pattern, timeoutMilliseconds, services) {
  if (timeoutMilliseconds === -1)
    return function() {
    };
  if (!services?.clock)
    throw new ProtocolError("NativeRegexClockUnavailable", "clock.tickCount64");
  const clock = services.clock, timeout = Math.trunc(timeoutMilliseconds + 0.5);
  const deadline = BigInt.asIntN(64, clock.tickCount64() + BigInt(timeout));
  return function() {
    if (clock.tickCount64() >= deadline)
      throw new NativeRegexMatchTimeoutError(input2, pattern, timeout);
  };
}

// dist/core/native-regex-characters.js
function mergeNativeRegexRanges(ranges2) {
  const sorted = ranges2.map(function([lo, hi]) {
    return [lo, hi];
  }).sort(function(a, b) {
    return a[0] - b[0];
  }), merged = [];
  for (const range of sorted) {
    const previous = merged.at(-1);
    if (previous && range[0] <= previous[1] + 1)
      previous[1] = Math.max(previous[1], range[1]);
    else
      merged.push(range);
  }
  return merged;
}

// dist/core/native-regex-reduce.js
var MAX2 = 2147483647;
var text14 = function(node2) {
  return node2.kind === "multi" ? node2.text : node2.kind === "one" && !(node2.options & NativeRegexOptions.IgnoreCase) ? String.fromCharCode(node2.value) : void 0;
};
var stringNode = function(value, options) {
  return value.length === 0 ? { kind: "empty", options, children: [] } : value.length === 1 ? { kind: "one", options, children: [], value: value.charCodeAt(0) } : { kind: "multi", options, children: [], text: value };
};
var classKeys = /* @__PURE__ */ new WeakMap();
var saturatingProduct = function(a, b) {
  return Math.floor((MAX2 - 1) / b) < a ? MAX2 : a * b;
};
function scalarEqual(a, b) {
  if (a.kind !== b.kind || a.options !== b.options)
    return false;
  if (a.kind === "one" || a.kind === "notone")
    return a.value === b.value;
  if (a.kind !== "set")
    return false;
  const key2 = function(node2) {
    let value = classKeys.get(node2.charClass);
    if (value === void 0) {
      value = JSON.stringify(node2.charClass);
      classKeys.set(node2.charClass, value);
    }
    return value;
  };
  return key2(a) === key2(b);
}
function coalesceConcatenation(children3, options) {
  const loops = [];
  for (let next of children3) {
    const current = loops.at(-1);
    const a = current?.kind === "repeat" ? current.children[0] : current, b = next.kind === "repeat" ? next.children[0] : next;
    if (current && a && b && current.options === next.options && scalarEqual(a, b)) {
      const left = current.kind === "repeat", right = next.kind === "repeat";
      const minA = left ? current.min : 1, maxA = left ? current.max : 1, minB = right ? next.min : 1, maxB = right ? next.max : 1;
      const combine = minA !== MAX2 && minB !== MAX2 && minA + minB < MAX2 && (maxA === MAX2 || maxB === MAX2 || maxA + maxB < MAX2);
      const compatible = left && right ? Boolean(current.lazy) === Boolean(next.lazy) && Boolean(current.atomic) === Boolean(next.atomic) && (!current.atomic || minB === 0) : left ? !current.atomic : right || a.kind === "set" || a.kind === "notone";
      if (combine && compatible) {
        const loop = left ? current : right ? next : { kind: "repeat", options: current.options, children: [a], lazy: false, repeatKind: a.kind };
        loops[loops.length - 1] = { ...loop, min: minA + minB, max: maxA === MAX2 || maxB === MAX2 ? MAX2 : maxA + maxB };
        continue;
      }
    }
    if (current?.kind === "repeat" && !current.atomic && current.children[0].kind === "one" && !(current.options & NativeRegexOptions.IgnoreCase) && next.kind === "multi" && current.options === next.options) {
      const c = String.fromCharCode(current.children[0].value);
      let count2 = 0;
      while (next.text[count2] === c)
        count2++;
      if (count2 && current.min + count2 < MAX2 && (current.max === MAX2 || current.max + count2 < MAX2)) {
        loops[loops.length - 1] = { ...current, min: current.min + count2, max: current.max === MAX2 ? MAX2 : current.max + count2 };
        next = stringNode(next.text.slice(count2), next.options);
        if (next.kind === "empty")
          continue;
      }
    }
    loops.push(next);
  }
  const merged = [];
  const pending = loops.slice().reverse();
  while (pending.length) {
    const next = pending.pop();
    if (next.kind === "empty")
      continue;
    if (next.kind === "concat" && (next.options & NativeRegexOptions.RightToLeft) === (options & NativeRegexOptions.RightToLeft)) {
      for (let i = next.children.length - 1; i >= 0; i--)
        pending.push(next.children[i]);
      continue;
    }
    const current = merged.at(-1), left = current && text14(current), right = text14(next);
    if (left !== void 0 && right !== void 0 && ((current.options ^ next.options) & (NativeRegexOptions.IgnoreCase | NativeRegexOptions.RightToLeft)) === 0)
      merged[merged.length - 1] = stringNode(next.options & NativeRegexOptions.RightToLeft ? right + left : left + right, current.options);
    else
      merged.push(next);
  }
  return merged;
}
function extractCommonPrefix(children3, options) {
  if (options & NativeRegexOptions.RightToLeft)
    return children3;
  const startNode = function(node2) {
    return node2.kind === "concat" ? node2.children[0] : node2;
  };
  for (let i = 0; i < children3.length - 1; i++) {
    const first = startNode(children3[i]), initial = text14(first);
    if (initial === void 0)
      return children3;
    let prefix4 = initial, end = i + 1;
    for (; end < children3.length; end++) {
      const node2 = startNode(children3[end]), value = text14(node2);
      if (value === void 0 || node2.options !== first.options)
        break;
      let count2 = 0;
      while (count2 < prefix4.length && count2 < value.length && prefix4[count2] === value[count2])
        count2++;
      if (!count2)
        break;
      prefix4 = prefix4.slice(0, count2);
    }
    if (end - i < 2)
      continue;
    const branches = children3.slice(i, end).map(function(branch) {
      const head = startNode(branch), rest = stringNode(text14(head).slice(prefix4.length), head.options);
      return branch.kind === "concat" ? reduceNativeRegexNode({ ...branch, children: [rest, ...branch.children.slice(1)] }) : rest;
    });
    const alternate = reduceNativeRegexNode({ kind: "alternate", options: first.options, children: branches });
    const replacement = reduceNativeRegexNode({ kind: "concat", options: first.options, children: [stringNode(prefix4, first.options), alternate] });
    children3.splice(i, end - i, replacement);
  }
  return children3;
}
function mergeAlternationSets(children3) {
  const merged = [];
  const mergeable = function(node2) {
    return node2.kind === "one" && !(node2.options & NativeRegexOptions.IgnoreCase) || node2.kind === "set" && !node2.charClass.negate && !node2.charClass.subtraction;
  };
  const asClass = function(node2) {
    return node2.kind === "one" ? { ranges: [[node2.value, node2.value]], negate: false, ignoreCase: false } : node2.charClass;
  };
  for (const node2 of children3) {
    const previous = merged.at(-1);
    if (previous && mergeable(previous) && mergeable(node2) && ((previous.options ^ node2.options) & (NativeRegexOptions.IgnoreCase | NativeRegexOptions.RightToLeft)) === 0) {
      const a = asClass(previous), b = asClass(node2), ranges2 = mergeNativeRegexRanges([...a.ranges, ...b.ranges]), categories = [...a.categories ?? [], ...b.categories ?? []];
      merged[merged.length - 1] = { kind: "set", options: previous.options, children: [], charClass: { ranges: ranges2, categories, negate: false, ignoreCase: a.ignoreCase } };
    } else
      merged.push(node2);
  }
  return merged;
}
function reduceNativeRegexNode(root) {
  const replacements = /* @__PURE__ */ new WeakMap();
  const frames = [{ node: root, done: false }];
  while (frames.length) {
    const { node: node2, done } = frames.pop();
    if (!done) {
      frames.push({ node: node2, done: true });
      for (const child2 of node2.children)
        frames.push({ node: child2, done: false });
      continue;
    }
    const children3 = node2.children.map(function(child2) {
      return replacements.get(child2);
    });
    let next = { ...node2, children: children3 };
    const empty = function() {
      return { kind: "empty", options: node2.options, children: [] };
    };
    const nothing = function() {
      return { kind: "nothing", options: node2.options, children: [] };
    };
    if (node2.kind === "group")
      next = children3[0];
    else if (node2.kind === "set" && !node2.charClass.negate && !node2.charClass.subtraction && !node2.charClass.ranges.length && !node2.charClass.categories?.length)
      next = nothing();
    else if (node2.kind === "concat") {
      const impossible = children3.find(function(child2) {
        return child2.kind === "nothing";
      });
      if (impossible)
        next = impossible;
      else {
        const kept = coalesceConcatenation(children3, node2.options);
        next = kept.length === 0 ? empty() : kept.length === 1 ? kept[0] : { ...next, children: kept };
      }
    } else if (node2.kind === "alternate") {
      const flattened = children3.flatMap(function(child2) {
        return child2.kind === "nothing" ? [] : child2.kind === "alternate" ? child2.children : [child2];
      });
      const factored = extractCommonPrefix(mergeAlternationSets(flattened), node2.options);
      let emptySeen = false;
      const kept = factored.filter(function(child2) {
        if (child2.kind !== "empty")
          return true;
        if (emptySeen)
          return false;
        emptySeen = true;
        return true;
      });
      next = kept.length === 0 ? nothing() : kept.length === 1 ? kept[0] : { ...next, children: kept };
    } else if (node2.kind === "repeat") {
      const scalar4 = node2.repeatKind ? node2.repeatKind !== "general" : ["one", "notone", "set"].includes(node2.children[0].kind);
      const preserveEndingLoop = node2.atomic && !scalar4;
      if (node2.max === 0 && !preserveEndingLoop)
        next = empty();
      else if (node2.min === 1 && node2.max === 1 && !preserveEndingLoop)
        next = children3[0];
      else if (scalar4 && children3[0].kind === "nothing")
        next = nothing();
      else if (node2.quantifierMulti && node2.repeatKind === "one" && children3[0].kind === "one" && !(children3[0].options & NativeRegexOptions.IgnoreCase))
        next = stringNode(String.fromCharCode(children3[0].value).repeat(node2.min), node2.options);
      else if (!scalar4) {
        let loop = next, min = node2.min, max = node2.max;
        while (loop.children[0]?.kind === "repeat") {
          const child3 = loop.children[0];
          if (child3.lazy !== loop.lazy || child3.atomic && loop.lazy || loop.min === 0 && child3.min > 1 || child3.max < (child3.min * 2 | 0))
            break;
          const childMin = child3.min > 0 ? min = saturatingProduct(min, child3.min) : child3.min;
          const childMax = child3.max > 0 ? max = saturatingProduct(max, child3.max) : child3.max;
          loop = { ...child3, min: childMin, max: childMax };
        }
        const child2 = loop.children[0];
        next = min === 2147483647 ? nothing() : ["one", "notone", "set"].includes(child2.kind) ? { ...loop, repeatKind: child2.kind } : loop;
      }
    } else if (node2.kind === "positive" || node2.kind === "negative") {
      if (children3[0].kind === "empty")
        next = node2.kind === "positive" ? empty() : nothing();
    } else if (node2.kind === "atomic" && ["atomic", "empty", "nothing"].includes(children3[0].kind))
      next = children3[0];
    replacements.set(node2, next);
  }
  return replacements.get(root);
}

// dist/core/native-regex-matcher.js
var push = function(task2, next) {
  return { task: task2, next };
};
var nodeTask = function(node2, next) {
  return push({ kind: "node", node: node2 }, next);
};
function classBits(charClass, behavior) {
  const bits = new Uint8Array(65536);
  for (const [lo, hi] of charClass.ranges)
    bits.fill(1, lo, hi + 1);
  if (charClass.ignoreCase)
    for (const [lo, hi] of charClass.ranges)
      for (let c = lo; c <= hi; c++)
        for (const equivalent of nativeRegexEquivalences(c, behavior))
          bits[equivalent] = 1;
  for (const category4 of charClass.categories ?? []) {
    if (!category4.negate) {
      for (const [lo, hi] of category4.ranges)
        bits.fill(1, lo, hi + 1);
    } else {
      const excluded = new Uint8Array(65536);
      for (const [lo, hi] of category4.ranges)
        excluded.fill(1, lo, hi + 1);
      for (let c = 0; c < 65536; c++)
        if (!excluded[c])
          bits[c] = 1;
    }
  }
  if (charClass.negate)
    for (let c = 0; c < bits.length; c++)
      bits[c] = bits[c] ? 0 : 1;
  if (charClass.subtraction) {
    const sub = classBits(charClass.subtraction, behavior);
    for (let c = 0; c < bits.length; c++)
      if (sub[c])
        bits[c] = 0;
  }
  return bits;
}
var NativeRegexMatcher = class {
  services;
  timeoutMilliseconds;
  pattern;
  #tree;
  #behavior;
  #classes = /* @__PURE__ */ new WeakMap();
  constructor(pattern, services, timeoutMilliseconds = 5e3) {
    this.services = services;
    this.timeoutMilliseconds = timeoutMilliseconds;
    const tree = parseNativeSchemaRegex(pattern);
    this.#tree = { ...tree, root: reduceNativeRegexNode(tree.root) };
    this.pattern = this.#tree.pattern;
    if (services?.cultureName === void 0)
      throw new ProtocolError("NativeRegexCultureUnavailable", "cultureName");
    this.#behavior = nativeRegexCaseBehavior(services.cultureName);
    const nodes2 = [this.#tree.root];
    while (nodes2.length) {
      const node2 = nodes2.pop();
      for (const child2 of node2.children)
        nodes2.push(child2);
      if (node2.charClass)
        this.#classes.set(node2.charClass, classBits(node2.charClass, this.#behavior));
    }
  }
  test(input2) {
    return this.#execute(input2, true) === true;
  }
  match(input2) {
    return this.#execute(input2, false);
  }
  #execute(input2, exists) {
    var _this = this;
    const checkTimeout = createNativeRegexTimeout(input2, this.pattern, this.timeoutMilliseconds, this.services);
    const captures = /* @__PURE__ */ new Map(), undo = [], choices = [];
    let tasks, position = 0;
    const addCapture = function(slot, capture) {
      let stack = captures.get(slot);
      if (!stack) {
        stack = [];
        captures.set(slot, stack);
      }
      stack.push(capture);
      undo.push({ slot });
    };
    const removeCapture = function(slot) {
      const capture = captures.get(slot).pop();
      undo.push({ slot, capture });
    };
    const restore = function(depth) {
      while (undo.length > depth) {
        const item3 = undo.pop();
        if (item3.capture)
          captures.get(item3.slot).push(item3.capture);
        else
          captures.get(item3.slot).pop();
      }
    };
    const last4 = function(slot) {
      return captures.get(slot)?.at(-1);
    };
    const choose = function(next) {
      return choices.push({ tasks: next, position, trail: undo.length });
    };
    const backtrack = function() {
      checkTimeout();
      const choice = choices.pop();
      if (!choice)
        return false;
      restore(choice.trail);
      tasks = choice.tasks;
      position = choice.position;
      return true;
    };
    const result2 = function(success) {
      if (exists)
        return success;
      const capture = function(r) {
        return r ? { index: r.index, length: r.length, value: input2.slice(r.index, r.index + r.length) } : { index: 0, length: 0, value: "" };
      };
      const groups = _this.#tree.groupNumbers.map(function(number, i) {
        const history = success ? captures.get(number) ?? [] : [], latest = history.at(-1);
        return { ...capture(latest), number, name: _this.#tree.groupNames[i], success: latest !== void 0, captures: history.map(capture) };
      });
      return { ...capture(success ? last4(0) : void 0), success, groups };
    };
    for (let start = 0; start <= input2.length; start++) {
      checkTimeout();
      restore(0);
      choices.length = 0;
      position = start;
      tasks = nodeTask(this.#tree.root, void 0);
      let viable = true;
      while (viable && tasks) {
        const task2 = tasks.task;
        tasks = tasks.next;
        let matched = true;
        if (task2.kind === "capture") {
          let lo = Math.min(task2.start, position), hi = Math.max(task2.start, position);
          const slot = task2.node.value, uncap = task2.node.uncap;
          if (uncap !== -1) {
            const old = last4(uncap);
            if (!old)
              matched = false;
            else {
              const end = old.index + old.length;
              if (lo >= end) {
                hi = lo;
                lo = end;
              } else if (hi <= old.index)
                lo = old.index;
              else {
                hi = Math.min(hi, end);
                lo = Math.max(lo, old.index);
              }
              removeCapture(uncap);
            }
          }
          if (matched && slot !== -1)
            addCapture(slot, { index: lo, length: hi - lo });
        } else if (task2.kind === "repeat") {
          checkTimeout();
          const { node: node2, count: count2, previous } = task2, min = node2.min, max = node2.max;
          if (count2 < max && !(previous === position && count2 >= min)) {
            const more = nodeTask(node2.children[0], push({ kind: "repeat", node: node2, count: count2 + 1, previous: position }, tasks));
            if (count2 < min)
              tasks = more;
            else if (node2.lazy) {
              choose(more);
            } else {
              choose(tasks);
              tasks = more;
            }
          }
        } else if (task2.kind === "atomic")
          choices.length = task2.backtracks;
        else if (task2.kind === "probeSuccess") {
          choices.length = task2.backtracks;
          position = task2.position;
          if (task2.mode === "negative") {
            restore(task2.trail);
            matched = false;
          } else if (task2.mode === "conditional" && task2.yes)
            tasks = nodeTask(task2.yes, tasks);
        } else if (task2.kind === "probeFailure") {
          if (task2.mode === "positive")
            matched = false;
          else if (task2.mode === "conditional" && task2.no)
            tasks = nodeTask(task2.no, tasks);
        } else {
          const node2 = task2.node, rtl2 = Boolean(node2.options & NativeRegexOptions.RightToLeft), ecma = Boolean(node2.options & NativeRegexOptions.ECMAScript);
          switch (node2.kind) {
            case "empty":
              break;
            case "nothing":
              matched = false;
              break;
            case "multi": {
              const at6 = rtl2 ? position - node2.text.length : position;
              matched = at6 >= 0 && input2.slice(at6, at6 + node2.text.length) === node2.text;
              if (matched)
                position += rtl2 ? -node2.text.length : node2.text.length;
              break;
            }
            case "one":
            case "notone":
            case "set": {
              const at6 = rtl2 ? position - 1 : position, c = input2.charCodeAt(at6);
              matched = at6 >= 0 && at6 < input2.length && (node2.kind === "set" ? Boolean(this.#classes.get(node2.charClass)[c]) : node2.kind === "notone" ? c !== node2.value : node2.options & NativeRegexOptions.IgnoreCase ? nativeRegexCaseEqual(node2.value, c, this.#behavior) : c === node2.value);
              if (matched)
                position += rtl2 ? -1 : 1;
              break;
            }
            case "concat":
            case "group":
              for (let i = node2.children.length - 1; i >= 0; i--)
                tasks = nodeTask(node2.children[i], tasks);
              break;
            case "alternate":
              for (let i = node2.children.length - 1; i > 0; i--)
                choose(nodeTask(node2.children[i], tasks));
              tasks = nodeTask(node2.children[0], tasks);
              break;
            case "capture":
              tasks = nodeTask(node2.children[0], push({ kind: "capture", node: node2, start: position }, tasks));
              break;
            case "repeat":
              tasks = push({ kind: "repeat", node: node2, count: 0 }, tasks);
              break;
            case "atomic":
              checkTimeout();
              tasks = nodeTask(node2.children[0], push({ kind: "atomic", backtracks: choices.length }, tasks));
              break;
            case "positive":
            case "negative":
            case "expressionConditional": {
              checkTimeout();
              const mode = node2.kind === "expressionConditional" ? "conditional" : node2.kind;
              const depth = choices.length, trail = undo.length, original = position;
              choose(push({ kind: "probeFailure", mode, ...mode === "conditional" ? { no: node2.children[2] } : {} }, tasks));
              tasks = nodeTask(node2.children[0], push({
                kind: "probeSuccess",
                mode,
                position: original,
                trail,
                backtracks: depth,
                ...mode === "conditional" ? { yes: node2.children[1] } : {}
              }, tasks));
              break;
            }
            case "reference": {
              const old = last4(node2.value);
              if (!old) {
                matched = ecma;
                break;
              }
              const at6 = rtl2 ? position - old.length : position;
              matched = at6 >= 0 && at6 + old.length <= input2.length;
              for (let i = old.length - 1; matched && i >= 0; i--) {
                const a = input2.charCodeAt(old.index + i), b = input2.charCodeAt(at6 + i);
                matched = node2.options & NativeRegexOptions.IgnoreCase ? nativeRegexCaseEqual(a, b, this.#behavior) : a === b;
              }
              if (matched)
                position += rtl2 ? -old.length : old.length;
              break;
            }
            case "referenceConditional": {
              const branch = node2.children[last4(node2.value) ? 0 : 1];
              if (branch)
                tasks = nodeTask(branch, tasks);
              break;
            }
            case "beginning":
              matched = position === 0;
              break;
            case "start":
              matched = position === 0;
              break;
            case "bol":
              matched = position === 0 || input2[position - 1] === "\n";
              break;
            case "eol":
              matched = position === input2.length || input2[position] === "\n";
              break;
            case "endZ":
              matched = position === input2.length || position === input2.length - 1 && input2[position] === "\n";
              break;
            case "end":
              matched = position === input2.length;
              break;
            case "boundary":
            case "nonBoundary": {
              const boundary = nativeRegexWord(input2.charCodeAt(position - 1), ecma, true) !== nativeRegexWord(input2.charCodeAt(position), ecma, true);
              matched = node2.kind === "boundary" ? boundary : !boundary;
              break;
            }
          }
        }
        if (!matched)
          viable = backtrack();
      }
      if (viable)
        return result2(true);
    }
    return result2(false);
  }
};

// dist/core/domains/list/native-notification-conditions.js
var fieldReferenceType = { kind: "object", name: "System.Object", members: ["type", "prop", "label"].map(function(name) {
  return { name, type: { kind: "string" } };
}) };

// dist/core/domains/form/native-lookup-control.js
var NativeLookupControlFieldError = class extends NativeChildRuntimeError {
  path;
  constructor(path, message) {
    super("ArgumentException", message);
    this.path = path;
  }
};
var invalid10 = function(path, message) {
  throw new NativeLookupControlFieldError(path, message);
};
var nonblank6 = function(value) {
  return value !== null && !isBuilderWhitespace(value);
};
var string23 = function(node2) {
  const read2 = node2 instanceof NativeJsonDomValue ? node2.tryGetValue(nativeJsonDomTypes.string) : null;
  return read2?.success ? read2.value : null;
};
var text15 = function(node2) {
  return string23(node2) ?? node2?.toString() ?? null;
};
var boolean10 = function(element14) {
  return element14?.valueKind === "True" ? true : element14?.valueKind === "False" ? false : null;
};
function nativeLookupControlAttrs(control) {
  const type2 = string23(control.get("type")), attrs = control.get("attrs");
  return (type2 === "lookup" || type2 === "lookup-list") && attrs instanceof NativeJsonDomObject ? attrs : null;
}
function normalizeNativeLookupListMultiple(control) {
  const attrs = nativeLookupControlAttrs(control), multiple = attrs?.get("multiple");
  if (string23(control.get("type")) !== "lookup-list" || multiple?.getValueKind() !== "False")
    return false;
  attrs.set("multiple", NativeJsonDomValue.create(true, nativeJsonDomTypes.boolean));
  return true;
}
function validateNativeLookupControlFilterSource(attrs, original) {
  const filter2 = attrs.get("listfilter");
  if (filter2 instanceof NativeJsonDomArray && filter2.count > 0 && original !== null && text15(attrs.get("listid")) !== text15(original.get("listid")) && NativeJsonDomNode.deepEquals(filter2, original.get("listfilter")))
    invalid10("listfilter", "Clear the existing Lookup filter before changing the source list, then configure the filter against the new source through data_filter_configure.");
}
function validateNativeLookupControlRebind(control, original, includes) {
  const attrs = nativeLookupControlAttrs(control);
  if (attrs === null || original === null)
    return;
  const previousList = text15(original.get("listid"));
  const mappings = attrs.get("addition");
  if (nonblank6(previousList) && /[^0]/.test(previousList) && previousList !== text15(attrs.get("listid"))) {
    validateNativeLookupControlFilterSource(attrs, original);
    if (!includes("listfield") || !nonblank6(string23(attrs.get("listfield"))))
      invalid10("listfield", "Specify the display field of the new Lookup source list.");
    const requireSetting = function(path, value) {
      if (value !== null && !(value instanceof NativeJsonDomArray && value.count === 0) && (!(value instanceof NativeJsonDomValue) || nonblank6(string23(value))) && !includes(path))
        invalid10(path.replaceAll("/", "."), "Specify or clear the Lookup ".concat(path, " setting when changing the source list."));
    };
    requireSetting("list_tooltip_field", attrs.get("list_tooltip_field"));
    for (const sort of ["sort-first", "sort-second"]) {
      const rule = attrs.get(sort);
      if (rule instanceof NativeJsonDomObject)
        requireSetting("".concat(sort, "/SortName"), rule.get("SortName"));
    }
    requireSetting("search-fields", attrs.get("search-fields"));
    requireSetting("addition", mappings);
  }
  const previousRecipient = original.get("addition-list");
  if (string23(control.get("type")) === "lookup-list" && previousRecipient !== null && text15(previousRecipient) !== text15(attrs.get("addition-list")) && mappings instanceof NativeJsonDomArray && [...mappings].some(function(mapping2) {
    return mapping2 instanceof NativeJsonDomObject && nonblank6(string23(mapping2.get("RelationName")));
  }) && !includes("addition"))
    invalid10("addition", "Specify or clear the copy mappings when changing the receiving Lookup List variable.");
}
async function readLookupSource(lists, listId, signal) {
  signal?.throwIfAborted();
  try {
    const source2 = await lists?.GetDataListMetadataAsync(listId, signal);
    return source2?.ListId === listId ? source2 : null;
  } catch (error2) {
    if (!(error2 instanceof NativeChildRuntimeError && error2.exceptionType === "NotSupportedException"))
      throw error2;
    return null;
  }
}
async function resolveNativeLookupControlSourceFields(lists, attrs, changed3, signal) {
  const sourceChanged = changed3 === null || ["listid", "appid", "listsetid"].some(function(key2) {
    return changed3.has(key2);
  });
  const includes = function(key2) {
    return sourceChanged || changed3?.has(key2) === true;
  };
  const references2 = [];
  function collect2(owner, key2, path = key2) {
    const reference = string23(owner.get(key2));
    if (nonblank6(reference))
      references2.push({ reference, path, set: function(name) {
        return owner.set(key2, NativeJsonDomValue.create(name, nativeJsonDomTypes.string));
      } });
  }
  for (const key2 of ["listfield", "list_tooltip_field"])
    if (includes(key2))
      collect2(attrs, key2);
  for (const key2 of ["sort-first", "sort-second"]) {
    const rule = attrs.get(key2);
    if (includes(key2) && rule instanceof NativeJsonDomObject)
      collect2(rule, "SortName", "".concat(key2, ".SortName"));
  }
  const search = attrs.get("search-fields");
  if (includes("search-fields") && search instanceof NativeJsonDomArray) {
    let index2 = 0;
    for (const item3 of search) {
      const slot = index2++, path = "search-fields[".concat(slot, "]"), reference = string23(item3);
      if (!nonblank6(reference))
        invalid10(path, "Each Lookup search field must be a non-empty source field reference.");
      references2.push({ reference, path, set: function(name) {
        return search.set(slot, NativeJsonDomValue.create(name, nativeJsonDomTypes.string));
      } });
    }
  }
  const listId = text15(attrs.get("listid")), mappings = attrs.get("addition");
  if (includes("addition") && mappings instanceof NativeJsonDomArray && nonblank6(listId)) {
    let index2 = 0;
    for (const mapping2 of mappings) {
      if (mapping2 instanceof NativeJsonDomObject)
        collect2(mapping2, "FieldName", "addition[".concat(index2, "].FieldName"));
      index2++;
    }
  }
  if (references2.length === 0)
    return;
  if (!nonblank6(listId))
    invalid10("listid", "Specify the source list before configuring Lookup source fields.");
  const source2 = await readLookupSource(lists, listId, signal) ?? invalid10("listid", "Cannot verify the fields of Lookup source list '".concat(listId, "'."));
  for (const [key2, expected] of [["appid", String(source2.AppId)], ["listsetid", source2.ListSetId]]) {
    const value = text15(attrs.get(key2));
    if (value !== null && value !== expected)
      invalid10(key2, "The ".concat(key2, " does not match Lookup source list '").concat(source2.ListId, "'."));
  }
  const resolved = references2.map(function({ reference, path, set: set2 }) {
    const names3 = new Set((source2.Fields ?? []).flatMap(function(field3) {
      return field3 !== null && field3.FieldName !== null && (field3.FieldName === reference || field3.InternalName === reference) ? [field3.FieldName] : [];
    }));
    if (names3.size !== 1)
      invalid10(path, "Field '".concat(reference, "' is missing or ambiguous in Lookup source list '").concat(source2.ListId, "'."));
    return { set: set2, name: [...names3][0] };
  });
  for (const { set: set2, name } of resolved)
    set2(name);
}
function sourceValueType(field3) {
  const result2 = field3.Type === "calculated-column" && field3.Rules.valueKind === "Object" ? field3.Rules.tryGetProperty("calculated_result") : void 0;
  const type2 = result2?.valueKind === "Object" ? result2.tryGetProperty("type") : void 0;
  const name = type2?.valueKind === "String" ? type2.getString() : field3.Type;
  return name === "datetime" && type2?.valueKind === "String" ? "date" : akAgentListFieldValueType(name);
}
function targetMultiple(field3) {
  return boolean10(field3.ExtensionData?.get("multiple")) ?? boolean10(field3.Value?.valueKind === "Object" ? field3.Value.tryGetProperty("multiple") : void 0) ?? (field3.Type === "mutiple-metadata" ? true : ["text", "number", "date", "boolean", "signature"].includes(field3.Type ?? "") ? false : null);
}
async function validateNativeLookupListBindings(controls3, variables6, lists, signal) {
  const issues = [];
  if (variables6 === null)
    return issues;
  const sources2 = /* @__PURE__ */ new Map();
  const issue3 = function(Code, Path, Message) {
    return issues.push({ Code, Path, Message, Fragment: null, SchemaPath: null, SuggestedFix: null });
  };
  for (const control of controls3) {
    signal?.throwIfAborted();
    if (string23(control.get("type")) !== "lookup-list")
      continue;
    const attrs = nativeLookupControlAttrs(control);
    if (attrs === null)
      continue;
    const recipient = text15(attrs.get("addition-list")), mappings = attrs.get("addition");
    const copies = mappings instanceof NativeJsonDomArray ? [...mappings].filter(function(mapping2) {
      return mapping2 instanceof NativeJsonDomObject && nonblank6(text15(mapping2.get("RelationName")));
    }) : [];
    if (!nonblank6(recipient) && copies.length === 0)
      continue;
    const path = control.getPath() + ".attrs";
    const variable5 = variables6.Basic?.find(function(item3) {
      return item3 !== null && item3.Id === recipient && item3.Type === "list";
    });
    const refId = variable5?.Value?.valueKind === "String" ? variable5.Value.getString() : null;
    const ref = refId === null ? null : variables6.ListReferences?.find(function(item3) {
      return item3?.Id === refId;
    });
    if (!ref) {
      issue3("LOOKUP_LIST_TARGET_INVALID", "".concat(path, ".addition-list"), "Lookup List addition-list must identify an existing Workflow List variable with a listref.");
      continue;
    }
    const listId = text15(attrs.get("listid"));
    let source2 = null;
    if (lists !== null && copies.length > 0 && listId !== null && listId.length > 0) {
      if (!sources2.has(listId))
        sources2.set(listId, await readLookupSource(lists, listId, signal));
      source2 = sources2.get(listId) ?? null;
      if (source2 === null) {
        issue3("LOOKUP_LIST_SOURCE_INVALID", "".concat(path, ".listid"), "Cannot verify the source fields of Lookup List '".concat(listId, "'."));
        continue;
      }
    }
    for (const mapping2 of copies) {
      const mappingPath = mapping2.getPath(), targetId7 = text15(mapping2.get("RelationName"));
      const target6 = ref.Fields?.find(function(item3) {
        return item3?.Id === targetId7;
      });
      if (!target6) {
        issue3("LOOKUP_LIST_TARGET_FIELD_INVALID", "".concat(mappingPath, ".RelationName"), "Field '".concat(targetId7, "' does not exist in receiving listref '").concat(ref.Id, "'."));
        continue;
      }
      const flag3 = mapping2.get("RelationFieldIsMultiple")?.getValueKind(), multiple = targetMultiple(target6);
      if ((flag3 === "True" || flag3 === "False") && multiple !== null && flag3 === "True" !== multiple)
        issue3("LOOKUP_LIST_TARGET_MULTIPLICITY_INVALID", "".concat(mappingPath, ".RelationFieldIsMultiple"), "RelationFieldIsMultiple must match receiving field '".concat(target6.Id, "'."));
      if (source2 === null)
        continue;
      const sourceName = text15(mapping2.get("FieldName")), field3 = source2.Fields?.find(function(item3) {
        return item3?.FieldName === sourceName;
      });
      if (!field3)
        issue3("LOOKUP_LIST_SOURCE_FIELD_INVALID", "".concat(mappingPath, ".FieldName"), "Field '".concat(sourceName, "' does not exist in source list '").concat(source2.ListId, "'."));
      else if (sourceValueType(field3) !== target6.Type)
        issue3("LOOKUP_LIST_TARGET_TYPE_INVALID", "".concat(mappingPath, ".RelationName"), "Source field '".concat(sourceName, "' of type '").concat(field3.Type, "' is incompatible with receiving field '").concat(target6.Id, "' of type '").concat(target6.Type, "'."));
    }
  }
  return issues;
}

// dist/core/domains/form/native-control-tool-contract.js
var string24 = { kind: "string" };
var boolean11 = { kind: "boolean" };
var strings6 = { kind: "array", element: string24, collection: "System.Collections.Generic.IReadOnlyList`1" };
var nativeControlPropertyContractJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.ControlPropertyContract",
  constructorParameters: true,
  members: [
    { name: "ValueType", type: string24 },
    { name: "Required", type: boolean11 },
    { name: "AllowDevice", type: boolean11, defaultValue: false },
    { name: "Format", type: string24, defaultValue: null },
    { name: "AcceptedValueTypes", type: strings6, defaultValue: null },
    { name: "IsDataFilter", type: boolean11, defaultValue: false },
    { name: "EnumValues", type: strings6, defaultValue: null },
    { name: "IsCode", type: boolean11, defaultValue: false }
  ]
};
var property = function(ValueType, Required = false, AllowDevice = false) {
  return { ValueType, Required, AllowDevice, Format: null, AcceptedValueTypes: null, IsDataFilter: false, EnumValues: null, IsCode: false };
};
var sharedCommonProperties = /* @__PURE__ */ new Map([
  ["/attrs/common/css", property("string")],
  ["/attrs/common/hide", property("boolean", false, true)],
  ["/attrs/common/cid", property("string")],
  ["/attrs/common/class", property("string")],
  ["/attrs/common/zidx", property("number", false, true)],
  ["/attrs/common/margin", property("object", false, true)],
  ["/attrs/common/padding", property("object", false, true)],
  ["/attrs/common/grid/position", property("object", false, true)]
]);
function argument6(message) {
  throw new NativeChildRuntimeError("ArgumentException", message);
}
function invalidData7(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
var encode2 = function(segment) {
  return nativeListObject(segment).replace(/~/g, "~0").replace(/\//g, "~1");
};
var literal = function(value) {
  return new NativeJsonElement(serializeNativeJson(value, typeof value === "string" ? string24 : boolean11, "default"));
};
function readEnumValues(values3) {
  if (values3 === null)
    return null;
  if (values3 instanceof NativeJsonDomObject)
    return [...values3].map(function([key2]) {
      return key2;
    });
  if (values3 instanceof NativeJsonDomArray)
    return [...values3].map(function(item3) {
      return item3?.getValue(nativeJsonDomTypes.string) ?? invalidData7("Control property enum items must be strings.");
    });
  return invalidData7("Control property enum must be an object or an array.");
}
function addContract(properties2, path, definition, includeAllProperties) {
  if (!(definition instanceof NativeJsonDomObject))
    return;
  const isKeyAttribute = definition.get("isKeyAttribute")?.getValue(nativeJsonDomTypes.boolean) === true;
  const isRequired = definition.get("requiredForBuild")?.getValue(nativeJsonDomTypes.boolean) === true;
  const hasValueType = definition.get("valueType") !== null;
  if (includeAllProperties && hasValueType || isKeyAttribute || isRequired) {
    const ValueType = definition.get("valueType")?.getValue(nativeJsonDomTypes.string) ?? null;
    const AllowDevice = definition.get("allowDevice")?.getValue(nativeJsonDomTypes.boolean) === true;
    const Format = definition.get("format")?.getValue(nativeJsonDomTypes.string) ?? null;
    const accepted = definition.get("acceptedValueTypes")?.asArray();
    const AcceptedValueTypes = accepted === void 0 ? null : [...accepted].map(function(item3) {
      return nativeListObject(item3).getValue(nativeJsonDomTypes.string);
    });
    const IsDataFilter = definition.get("isDataFilter")?.getValue(nativeJsonDomTypes.boolean) === true;
    const EnumValues = readEnumValues(definition.get("enum"));
    const IsCode = definition.get("isCode")?.getValue(nativeJsonDomTypes.boolean) === true;
    properties2.add(path, { ValueType, Required: isRequired, AllowDevice, Format, AcceptedValueTypes, IsDataFilter, EnumValues, IsCode });
  }
  const nested2 = definition.get("properties");
  if (nested2 instanceof NativeJsonDomObject)
    for (const [name, child2] of nested2)
      addContract(properties2, "".concat(path, "/").concat(encode2(name)), child2, includeAllProperties);
}
function buildNativeControlToolContract(type2, configurations, includeAllProperties = false) {
  const properties2 = new NativeJsonDictionary(nativeControlPropertyContractJsonType);
  for (const [name, node2] of nativeListObject(configurations)) {
    if (name === "attrs") {
      const attrs = node2?.get("properties")?.asObject();
      if (attrs !== void 0)
        for (const [key2, child2] of attrs)
          addContract(properties2, "/attrs/".concat(encode2(key2)), child2, includeAllProperties);
    } else if (!["id", "type", "children"].includes(name))
      addContract(properties2, "/".concat(encode2(name)), node2, includeAllProperties);
  }
  if (!properties2.has("/nv_label"))
    properties2.add("/nv_label", property("string"));
  if (includeAllProperties) {
    for (const [path, rule] of sharedCommonProperties)
      if (!properties2.has(path))
        properties2.add(path, rule);
  }
  return { Type: type2, Properties: properties2 };
}
function buildNativeTogglePanelControlToolContract(schema3) {
  const attrs = nativeListObject(schema3).get("configurations")?.get("attrs")?.get("properties")?.asObject() ?? invalidData7("Toggle Schema inline toggle-panel definition must declare attrs.properties.");
  const properties2 = new NativeJsonDictionary(nativeControlPropertyContractJsonType);
  for (const [name, definition] of attrs) {
    if (!(definition instanceof NativeJsonDomObject))
      continue;
    const valueType2 = definition.get("type")?.getValue(nativeJsonDomTypes.string);
    if (valueType2 == null || isBuilderWhitespace(valueType2))
      continue;
    properties2.add("/attrs/" + name.split(".").map(encode2).join("/"), property(valueType2));
  }
  return { Type: "toggle-panel", Properties: properties2 };
}
function readText2(node2) {
  if (!(node2 instanceof NativeJsonDomValue))
    return null;
  const value = node2.tryGetValue(nativeJsonDomTypes.string);
  return value.success && typeof value.value === "string" && !isBuilderWhitespace(value.value) ? value.value : null;
}
function applyNativeControlToolPresentationDefaults(control, contract3 = null, explicitPaths = null) {
  const label = readText2(nativeListObject(control).get("label"));
  if (explicitPaths?.has("/nv_label") !== true && readText2(control.get("nv_label")) === null) {
    const binding3 = readText2(control.get("binding"));
    const value = binding3 !== null ? binding3.startsWith("field_") ? binding3 : "field_".concat(binding3) : label ?? "".concat(readText2(control.get("type")) ?? "", "_").concat(readText2(control.get("id")) ?? "");
    control.set("nv_label", NativeJsonDomValue.create(value, nativeJsonDomTypes.string, void 0, control.hashContext));
  }
  if (contract3 !== null && nativeListObject(contract3.Properties).has("/attrs/placeholder") && explicitPaths?.has("/attrs/placeholder") !== true) {
    const attrs = control.get("attrs");
    if (attrs instanceof NativeJsonDomObject && attrs.get("placeholder") === null && label !== null) {
      let chinese = false;
      for (let index2 = 0; index2 < label.length; index2++)
        if (label.charCodeAt(index2) >= 13312 && label.charCodeAt(index2) <= 40959) {
          chinese = true;
          break;
        }
      const selection = [
        "checkbox",
        "radio",
        "datepicker",
        "daterange",
        "time",
        "identity-picker",
        "organization-picker",
        "cost-center-picker",
        "location-picker",
        "metadata",
        "mutiple-metadata",
        "lookup",
        "lookup-list"
      ].includes(readText2(control.get("type")) ?? "");
      attrs.set("placeholder", NativeJsonDomValue.create(chinese ? "".concat(selection ? "请选择" : "请输入").concat(label) : "".concat(selection ? "Select" : "Enter", " ").concat(label), nativeJsonDomTypes.string, void 0, attrs.hashContext));
    }
  }
}
function expectedType(value, type2, _enumValues = null) {
  switch (type2) {
    case "string":
      return value.valueKind === "String";
    case "boolean":
      return value.valueKind === "True" || value.valueKind === "False";
    case "number":
      return value.valueKind === "Number";
    case "array":
      return value.valueKind === "Array";
    default:
      return true;
  }
}
function isExpectedType(value, rule) {
  if (nativeListObject(rule).AllowDevice) {
    if (value.valueKind !== "Array")
      return false;
    for (const item3 of value.enumerateArray())
      if (item3.valueKind !== "Null" && !expectedType(item3, rule.ValueType))
        return false;
    return true;
  }
  if (expectedType(value, rule.ValueType))
    return true;
  if (rule.AcceptedValueTypes !== null) {
    for (const type2 of rule.AcceptedValueTypes)
      if (expectedType(value, type2))
        return true;
  }
  return false;
}
function isLabelLayout(value) {
  if (value.valueKind !== "Array")
    return false;
  for (const item3 of value.enumerateArray())
    if (item3.valueKind !== "Null" && (item3.valueKind !== "String" || !["default", "side", "top"].includes(item3.getString())))
      return false;
  return true;
}
function normalizeNumericDefault(value, path, controlType2, rule) {
  return path === "/value" && nativeListObject(rule).ValueType === "string" && value.valueKind === "Number" && ["input_number", "currency", "percent"].includes(controlType2 ?? "") ? literal(value.getRawText()) : value;
}
function normalizeValue(value, rule, operations) {
  if (nativeListObject(rule).Format === "boolean" && value.valueKind === "String") {
    const parsed = nativeListObject(operations).TryParseBoolean(value.getString());
    if (parsed.Success)
      return literal(parsed.Value);
  }
  if (rule.Format !== "font-awesome-class" || value.valueKind !== "String")
    return value;
  const raw3 = trimBuilderWhitespace(value.getString() ?? "");
  if (raw3.length === 0)
    return value;
  for (let index2 = 0; index2 < raw3.length; index2++)
    if (isBuilderWhitespace(raw3[index2]))
      return value;
  for (let index2 = 0; index2 < raw3.length; index2++)
    if (!nativeListObject(operations).IsLetterOrDigit(raw3[index2]) && raw3[index2] !== "-")
      return value;
  return literal("fa-regular " + (raw3.startsWith("fa-") ? raw3 : "fa-" + raw3));
}
function applyNativeControlToolOverrides(control, overrides2, contract3, requireRequiredProperties, applyPresentationDefaults, currentCulture, operations, hashContext) {
  const paths2 = /* @__PURE__ */ new Set(), seenPaths = /* @__PURE__ */ new Set();
  const entries2 = [...overrides2.enumerateArray()];
  const previous = entries2.some(function(item3) {
    return ["/attrs", "/attrs/listid", "/attrs/addition-list"].includes(item3.getProperty("path").getString() ?? "");
  }) ? nativeLookupControlAttrs(control)?.deepClone().asObject() ?? null : null;
  for (const item3 of entries2) {
    let path = item3.getProperty("path").getString() ?? "";
    if (requireRequiredProperties && contract3.Type === "icon" && path === "/attrs/icon" && item3.getProperty("value").valueKind === "String")
      path = "/attrs/icon/icon";
    if (["/id", "/type", "/children"].includes(path) || path.startsWith("/children/"))
      argument6("Control identity and children must be changed with the dedicated structural Tools.");
    const rules2 = nativeListObject(nativeListObject(contract3).Properties), found = rules2.get(path), rule = found === void 0 ? property("any") : nativeListObject(found);
    if (rule.IsCode)
      argument6("Control type '".concat(contract3.Type ?? "", "' property '").concat(path, "' must be configured through control_configure_codein."));
    if (seenPaths.has(path))
      argument6("Control type '".concat(contract3.Type ?? "", "' has duplicate property path '").concat(path, "'."));
    seenPaths.add(path);
    paths2.add(path);
    const value = normalizeNumericDefault(item3.getProperty("value"), path, contract3.Type, rule);
    for (const [filterPath, filter2] of rules2) {
      if (!nativeListObject(filter2).IsDataFilter)
        continue;
      const direct2 = path === filterPath || path.startsWith(filterPath + "/");
      const includesFilter = filterPath.startsWith(path + "/") && NativeFormJsonPointer.Get(NativeJsonDomNode.parse(value.getRawText(), void 0, {}, hashContext), filterPath.slice(path.length), currentCulture) !== null;
      if (direct2 || includesFilter)
        argument6("Data Filter properties must be configured through data_filter_configure.");
    }
    if (value.valueKind === "Null") {
      NativeFormJsonPointer.Remove(control, path);
      paths2.delete(path);
      continue;
    }
    if (path === "/attrs/lablay" && !isLabelLayout(value))
      argument6("Control type '".concat(contract3.Type ?? "", "' property '/attrs/lablay' must use only default, side, or top as a device-aware value such as [null, \"top\"]. Use /displayLabel to show or hide a label."));
    if (!isExpectedType(value, rule)) {
      const expected = rule.ValueType === "enum" && rule.EnumValues !== null && rule.EnumValues.length > 0 ? "one of: ".concat(rule.EnumValues.join(", ")) : "a ".concat(rule.ValueType ?? "", " value");
      argument6("Control type '".concat(contract3.Type ?? "", "' property '").concat(path, "' must be ").concat(expected, ".").concat(rule.AllowDevice ? " Use a device-aware array such as [null, value] when configuring this property." : ""));
    }
    NativeFormJsonPointer.SetElement(control, path, normalizeValue(value, rule, operations), hashContext);
  }
  validateNativeLookupControlRebind(control, previous, function(propertyPath2) {
    const fieldPath = "/attrs/".concat(propertyPath2);
    return entries2.some(function(item3) {
      const overridePath = item3.getProperty("path").getString() ?? "";
      return fieldPath === overridePath || fieldPath.startsWith(overridePath + "/") && NativeFormJsonPointer.Get(NativeJsonDomNode.parse(item3.getProperty("value").getRawText(), void 0, {}, hashContext), fieldPath.slice(overridePath.length), currentCulture) !== null;
    });
  });
  normalizeNativeLookupListMultiple(control);
  if (applyPresentationDefaults)
    applyNativeControlToolPresentationDefaults(control, contract3, seenPaths);
  if (requireRequiredProperties) {
    if (contract3.Type === "icon" && paths2.has("/attrs/icon/icon")) {
      const name = NativeFormJsonPointer.Get(control, "/attrs/icon/icon", currentCulture);
      if (name instanceof NativeJsonDomValue && name.tryGetValue(nativeJsonDomTypes.string).success && !isBuilderWhitespace(name.getValue(nativeJsonDomTypes.string)))
        paths2.add("/attrs/icon");
    }
    const missing2 = [];
    for (const [key2, rule] of nativeListObject(contract3.Properties)) {
      const current = nativeListObject(rule);
      if (current.Required && !current.IsCode && !paths2.has(key2))
        missing2.push(key2);
    }
    if (missing2.length > 0)
      argument6("Control type '".concat(contract3.Type ?? "", "' requires properties: ").concat(missing2.join(", "), "."));
  }
}

// dist/core/domains/workflow/native-expression-resources.js
var text16 = { kind: "string" };
var raw2 = { kind: "json-element" };
var texts = { kind: "array", element: text16 };
var dict = { kind: "dictionary", value: text16 };
var object23 = function(members2) {
  return { kind: "object", name: "System.Object", members: members2 };
};
var sampleType = object23([{ name: "id", type: text16 }, { name: "shape", type: text16 }, { name: "output", type: text16 }, { name: "requires", type: texts }, { name: "description", type: text16 }, { name: "tags", type: texts }]);
var entryType = object23([
  { name: "path", type: text16 },
  { name: "template", type: raw2 },
  { name: "nestedReferenceTemplate", type: { kind: "json-element", nullable: true }, ignore: "null" },
  { name: "derivedPropertySchema", type: text16, ignore: "null" }
]);
var entries = { kind: "array", element: entryType };
var currentTask = object23([
  ...["ownerNodeTypes", "required", "omitted"].map(function(name) {
    return { name, type: texts };
  }),
  { name: "properties", type: dict },
  { name: "assigneeDerivedPropertySchema", type: text16 }
]);
var referenceRules = object23([
  ...["allowedTypes", "required", "idParamTypes", "activityTypes", "activityRequired", "namedTaskRequired"].map(function(name) {
    return { name, type: texts };
  }),
  { name: "currentTask", type: currentTask },
  ...["metadataRequired", "nestedIdTypes"].map(function(name) {
    return { name, type: texts };
  }),
  { name: "listFieldDerivedSchemas", type: dict }
]);
var rulesType = object23([
  { name: "array", type: text16 },
  { name: "text", type: object23([{ name: "required", type: texts }, { name: "fixedType", type: text16 }]) },
  { name: "reference", type: referenceRules },
  { name: "placeholders", type: object23(["rootReference", "other"].map(function(name) {
    return { name, type: text16 };
  })) }
]);
var catalogType2 = object23([{ name: "scope", type: text16 }, { name: "rules", type: rulesType }, { name: "sources", type: entries }, { name: "userDerivedProperties", type: entries }, { name: "derivedPropertySchemas", type: { kind: "dictionary", value: entries } }]);

// dist/core/domains/workflow/native-workflow-node-contract.js
var fail6 = function(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
};
var text17 = function(node2) {
  return node2?.getValue(nativeJsonDomTypes.string) ?? null;
};
function scalar3(value, primitives) {
  return NativeJsonDomValue.create(value, nativeJsonDomTypes.string, void 0, primitives.HashContext);
}
function parseEmbedded(definition, primitives) {
  const value = definition.get("description");
  if (!(value instanceof NativeJsonDomValue))
    return null;
  const description = value.tryGetValue(nativeJsonDomTypes.string);
  if (!description.success || isBuilderWhitespace(description.value ?? "") || !primitives.TrimStart(description.value).startsWith("{"))
    return null;
  try {
    const embedded2 = NativeJsonDomNode.parse(description.value, void 0, {}, primitives.HashContext);
    return embedded2 instanceof NativeJsonDomObject ? embedded2 : null;
  } catch (error2) {
    if (!(error2 instanceof NativeJsonParseError))
      throw error2;
    return null;
  }
}
function applyValueTypeByConstraints(schema3, primitives) {
  const properties2 = schema3.get("properties");
  if (!(properties2 instanceof NativeJsonDomObject))
    return;
  let constraints = null;
  for (const [name, node2] of properties2) {
    if (!(node2 instanceof NativeJsonDomObject))
      continue;
    const valueTypeBy = node2.get("valueTypeBy");
    if (!(valueTypeBy instanceof NativeJsonDomObject))
      continue;
    const discriminatorName = text17(valueTypeBy.get("property"));
    if (discriminatorName === null || discriminatorName.length === 0)
      continue;
    const discriminator = properties2.get(discriminatorName);
    if (!(discriminator instanceof NativeJsonDomObject))
      continue;
    if (constraints === null) {
      const existing = schema3.get("allOf");
      constraints = existing instanceof NativeJsonDomArray ? existing : new NativeJsonDomArray([], void 0, primitives.HashContext);
    }
    schema3.set("allOf", constraints);
    for (const [code, mapped] of valueTypeBy)
      if (code !== "property") {
        const mappedType = text17(mapped);
        if (isBuilderWhitespace(mappedType ?? ""))
          continue;
        const type2 = text17(discriminator.get("valueType"));
        let constant;
        if (type2 === "number") {
          const number = primitives.TryParseInvariantInt32Integer(code);
          constant = number !== null ? NativeJsonDomValue.create(number, nativeJsonDomTypes.int32, void 0, primitives.HashContext) : scalar3(code, primitives);
        } else if (type2 === "boolean") {
          const boolean17 = primitives.TryParseBoolean(code);
          constant = boolean17 !== null ? NativeJsonDomValue.create(boolean17, nativeJsonDomTypes.boolean, void 0, primitives.HashContext) : scalar3(code, primitives);
        } else
          constant = scalar3(code, primitives);
        const condition = new NativeJsonDomObject([["const", constant]], void 0, primitives.HashContext), predicate = new NativeJsonDomObject([
          ["properties", new NativeJsonDomObject([[discriminatorName, condition]], void 0, primitives.HashContext)],
          ["required", new NativeJsonDomArray([scalar3(discriminatorName, primitives)], void 0, primitives.HashContext)]
        ], void 0, primitives.HashContext);
        const property2 = new NativeJsonDomObject([["type", scalar3(mappedType === "enum" ? "string" : mappedType, primitives)]], void 0, primitives.HashContext);
        constraints.add(new NativeJsonDomObject([["if", predicate], ["then", new NativeJsonDomObject([["properties", new NativeJsonDomObject([[name, property2]], void 0, primitives.HashContext)]], void 0, primitives.HashContext)]], void 0, primitives.HashContext));
      }
  }
}
function normalizeNativeWorkflowNodeValidationSchema(node2, primitives) {
  if (!(node2 instanceof NativeJsonDomObject))
    return;
  applyValueTypeByConstraints(node2, primitives);
  const hasValueTypeBy = node2.get("valueTypeBy") instanceof NativeJsonDomObject, type2 = text17(node2.get("valueType"));
  if (!hasValueTypeBy && type2 === "any")
    node2.remove("type");
  else if (!hasValueTypeBy && type2 !== null && type2.length > 0)
    node2.set("type", scalar3(type2 === "enum" ? "string" : type2, primitives));
  const enumObject = node2.get("enum");
  if (enumObject instanceof NativeJsonDomObject) {
    const values3 = [];
    for (const [code] of enumObject) {
      if (type2 === "number") {
        const number = primitives.TryParseInvariantDecimalNumber(code);
        values3.push(number === null ? scalar3(code, primitives) : NativeJsonDomValue.create(number, nativeJsonDomTypes.decimal, void 0, primitives.HashContext));
      } else if (type2 === "boolean") {
        const boolean17 = primitives.TryParseBoolean(code);
        values3.push(boolean17 === null ? scalar3(code, primitives) : NativeJsonDomValue.create(boolean17, nativeJsonDomTypes.boolean, void 0, primitives.HashContext));
      } else
        values3.push(scalar3(code, primitives));
    }
    node2.set("enum", new NativeJsonDomArray(values3, void 0, primitives.HashContext));
  }
  for (const key2 of ["allowDevice", "valueType", "valueTypeBy", "isGuid"])
    node2.remove(key2);
  const properties2 = node2.get("properties");
  if (properties2 instanceof NativeJsonDomObject)
    for (const [, child2] of properties2)
      normalizeNativeWorkflowNodeValidationSchema(child2, primitives);
  const items = node2.get("items");
  if (items !== null)
    normalizeNativeWorkflowNodeValidationSchema(items, primitives);
  const prefix4 = node2.get("prefixItems");
  if (prefix4 instanceof NativeJsonDomArray)
    for (const child2 of prefix4)
      normalizeNativeWorkflowNodeValidationSchema(child2, primitives);
  for (const key2 of ["allOf", "anyOf", "oneOf"]) {
    const array11 = node2.get(key2);
    if (array11 instanceof NativeJsonDomArray)
      for (const child2 of array11)
        normalizeNativeWorkflowNodeValidationSchema(child2, primitives);
  }
  for (const key2 of ["not", "if", "then", "else", "contains"]) {
    const child2 = node2.get(key2);
    if (child2 !== null)
      normalizeNativeWorkflowNodeValidationSchema(child2, primitives);
  }
}
function buildValidationSchema(definition, type2, enums, embedded2, primitives) {
  const schema3 = embedded2 ? parseEmbedded(definition, primitives) ?? definition.deepClone().asObject() : definition.deepClone().asObject();
  if (type2 === "any")
    schema3.remove("type");
  else
    schema3.set("type", scalar3(type2 === "enum" ? "string" : type2, primitives));
  if (enums.length > 0)
    schema3.set("enum", new NativeJsonDomArray(enums.map(function(value) {
      return scalar3(value, primitives);
    }), void 0, primitives.HashContext));
  normalizeNativeWorkflowNodeValidationSchema(schema3, primitives);
  return schema3;
}
function* findNativeWorkflowNodeMarkedPaths(node2, path, marker2, primitives) {
  if (!(node2 instanceof NativeJsonDomObject))
    return;
  if (node2.get(marker2)?.getValue(nativeJsonDomTypes.boolean) === true)
    yield path;
  const properties2 = node2.get("properties");
  if (properties2 instanceof NativeJsonDomObject)
    for (const [name, child2] of properties2)
      yield* findNativeWorkflowNodeMarkedPaths(child2, path + "." + name, marker2, primitives);
  const items = node2.get("items");
  if (items !== null)
    yield* findNativeWorkflowNodeMarkedPaths(items, path + "[]", marker2, primitives);
  const alternatives2 = node2.get("oneOf");
  if (alternatives2 instanceof NativeJsonDomArray)
    for (const alternative of alternatives2)
      yield* findNativeWorkflowNodeMarkedPaths(alternative, path, marker2, primitives);
  const descriptionValue = node2.get("description");
  if (descriptionValue instanceof NativeJsonDomValue) {
    const description = descriptionValue.tryGetValue(nativeJsonDomTypes.string);
    if (description.success && !isBuilderWhitespace(description.value ?? "") && primitives.TrimStart(description.value).startsWith("{")) {
      let embedded2 = null;
      try {
        embedded2 = NativeJsonDomNode.parse(description.value, void 0, {}, primitives.HashContext);
      } catch (error2) {
        if (!(error2 instanceof NativeJsonParseError))
          throw error2;
      }
      yield* findNativeWorkflowNodeMarkedPaths(embedded2, path, marker2, primitives);
    }
  }
}
function readNativeWorkflowNodeBuildContract(content, type2, primitives) {
  const schema3 = NativeJsonDomNode.parse(content, void 0, {}, primitives.HashContext)?.asObject() ?? fail6("Schema for workflow node '".concat(type2, "' must be an object.")), controls3 = schema3.get("control_types")?.asArray();
  let declares = false;
  if (controls3 !== void 0) {
    for (const item3 of controls3)
      if (text17(item3) === type2) {
        declares = true;
        break;
      }
  }
  if (!declares)
    fail6("Schema for workflow node '".concat(type2, "' does not declare that node type."));
  const configuration2 = schema3.get("configurations")?.get("properties")?.asObject() ?? fail6("Schema for workflow node '".concat(type2, "' has no configurations.properties contract.")), definitions = configuration2.get("properties")?.asObject() ?? fail6("Schema for workflow node '".concat(type2, "' has no configurations.properties contract."));
  const required3 = configuration2.get("required"), requiredProperties = [];
  if (required3 instanceof NativeJsonDomArray)
    for (const item3 of required3) {
      const string34 = text17(item3), name = string34 === null ? null : trimBuilderWhitespace(string34);
      if (name !== null && !isBuilderWhitespace(name) && !requiredProperties.includes(name))
        requiredProperties.push(name);
    }
  const properties2 = /* @__PURE__ */ new Map();
  for (const [rawName2, value] of definitions) {
    const name = trimBuilderWhitespace(rawName2);
    if (!(value instanceof NativeJsonDomObject) || properties2.has(name))
      continue;
    const valueType2 = text17(value.get("valueType")) ?? (value.get("properties") instanceof NativeJsonDomObject ? "object" : "any"), enums = value.get("enum"), enumValues = enums instanceof NativeJsonDomObject ? [...enums].map(function([key2]) {
      return key2;
    }) : [], description = text17(value.get("description")) ?? "", isDataFilter = value.get("isDataFilter")?.getValue(nativeJsonDomTypes.boolean) === true;
    const paths2 = function(marker2) {
      return [...new Set(findNativeWorkflowNodeMarkedPaths(value, name, marker2, primitives))];
    };
    const formula = paths2("isFormula"), flow = paths2("isFlowExpr"), email2 = paths2("isEmailExpr"), guid2 = paths2("isGuid");
    properties2.set(name, { ValueType: valueType2, EnumValues: enumValues, FormulaPaths: formula, FlowExpressionPaths: flow, EmailExpressionPaths: email2, GuidPaths: guid2, Description: description, IsDataFilter: isDataFilter, ValidationSchema: buildValidationSchema(value, valueType2, enumValues, type2 === "AI" && ["inputVariables", "outputVariables", "context"].includes(name), primitives) });
  }
  const unknown2 = requiredProperties.filter(function(name) {
    return !properties2.has(name);
  });
  if (unknown2.length > 0)
    fail6("Schema for workflow node '".concat(type2, "' requires unknown properties: ") + unknown2.join(", "));
  return { Type: type2, Properties: properties2, RequiredProperties: requiredProperties };
}
var NativeWorkflowNodeExpressionKind;
(function(NativeWorkflowNodeExpressionKind2) {
  NativeWorkflowNodeExpressionKind2[NativeWorkflowNodeExpressionKind2["None"] = 0] = "None";
  NativeWorkflowNodeExpressionKind2[NativeWorkflowNodeExpressionKind2["Flow"] = 1] = "Flow";
  NativeWorkflowNodeExpressionKind2[NativeWorkflowNodeExpressionKind2["Email"] = 2] = "Email";
})(NativeWorkflowNodeExpressionKind || (NativeWorkflowNodeExpressionKind = {}));

// dist/core/domains/design-plan/native-single-node-design-plan-support.js
var NativeDesignPlanAgentTypes = class _NativeDesignPlanAgentTypes {
  constructor() {
  }
  static App = "AppPlanAgent";
  static ApprovalWorkflow = "ApprovalWorkflowPlanAgent";
  static ScheduledWorkflow = "ScheduledWorkflowPlanAgent";
  static ListWorkflow = "ListWorkflowPlanAgent";
  static DataList = "DataListPlanAgent";
  static DocumentLibrary = "DocmentLibraryPlanAgent";
  static Dashboard = "DashboardPlanAgent";
  static FormReport = "FormReportPlanAgent";
  static DataReport = "DataReportPlanAgent";
  static DataListField = "DataListFieldPlanAgent";
  static AkAgent = "AkAgentPlanAgent";
  static Knowledge = "KnowledgePlanAgent";
  static Connection = "ConnectionPlanAgent";
  static CustomService = "CustomServicePlanAgent";
  static ServicePortal = "ServicePortalPlanAgent";
  static All = [_NativeDesignPlanAgentTypes.App, _NativeDesignPlanAgentTypes.ApprovalWorkflow, _NativeDesignPlanAgentTypes.ScheduledWorkflow, _NativeDesignPlanAgentTypes.ListWorkflow, _NativeDesignPlanAgentTypes.DataList, _NativeDesignPlanAgentTypes.DocumentLibrary, _NativeDesignPlanAgentTypes.Dashboard, _NativeDesignPlanAgentTypes.FormReport, _NativeDesignPlanAgentTypes.DataReport, _NativeDesignPlanAgentTypes.DataListField, _NativeDesignPlanAgentTypes.AkAgent, _NativeDesignPlanAgentTypes.Knowledge, _NativeDesignPlanAgentTypes.ServicePortal, _NativeDesignPlanAgentTypes.CustomService, _NativeDesignPlanAgentTypes.Connection];
};
var nativeDesignPlanAgentTypesAll = NativeDesignPlanAgentTypes.All;

// dist/core/domains/design-plan/native-app-execution-plan.js
var statusMember = nativePermissionJsonTypes.ApplyComponentPermissionsResult.members.find(function(member8) {
  return member8.name === "Status";
});
var contextNamespace = "Akmii.AIBuilder.Engine.Context.";
var nativeServicePortalVerifiedResourceChangeJsonType = {
  kind: "object",
  name: contextNamespace + "ServicePortalVerifiedResourceChange",
  constructorParameters: true,
  members: [
    { name: "Id", type: { kind: "string" } },
    { name: "Type", type: { kind: "int32" } },
    { name: "Enabled", type: { kind: "boolean" } }
  ]
};

// dist/core/domains/list/native-notification-mail-settings.js
var settingType = {
  kind: "object",
  name: "NotificationMailSettingContext.MailSetting",
  constructorParameters: true,
  members: ["Id", "Name"].map(function(name) {
    return { name, type: { kind: "string" } };
  })
};

// dist/core/domains/workflow/native-workflow-node-boundary.js
var nativeWorkflowNodeConsumedVariableJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Context.WorkflowNodeConsumedVariable",
  constructorParameters: true,
  members: ["Id", "Type", "Purpose", "Producer"].map(function(name) {
    return { name, jsonName: name.toLowerCase(), type: { kind: "string" } };
  })
};

// dist/core/domains/workflow/native-workflow-node-context.js
var string25 = { kind: "string" };
var element10 = { kind: "json-element", nullable: true };
var boolean12 = { kind: "boolean" };
var dto = function(name, names3) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.Context." + name,
    constructorParameters: true,
    members: names3.map(function(name2) {
      return { name: name2, type: string25 };
    })
  };
};
var nativeWorkflowNodeElementReferenceJsonType = dto("WorkflowNodeElementReference", ["Id", "ResourceId", "StencilId", "ContainerId"]);
var nativeWorkflowNodeDelegationFailureJsonType = dto("WorkflowNodeDelegationFailure", ["Code", "Message", "ChildRunId"]);
var nativeWorkflowNodeFormulaArtifactJsonType = { ...dto("WorkflowNodeFormulaArtifact", ["ContentHash"]), members: [
  { name: "ContentHash", type: string25 },
  { name: "Expression", type: { kind: "json-element" } }
] };
var nativeWorkflowNodeFormulaCacheEntryJsonType = { ...dto("WorkflowNodeFormulaCacheEntry", []), members: [
  ...["ArtifactRunId", "ContentHash", "ExpectedValueType"].map(function(name) {
    return { name, type: string25 };
  }),
  { name: "Expression", type: { kind: "json-element" } }
] };
var nativeWorkflowNodeFormulaCacheRequestJsonType = dto("WorkflowNodeFormulaCacheRequest", ["CacheKey", "ExpectedValueType"]);
var nativeWorkflowNodeExpressionArtifactJsonType = dto("WorkflowNodeExpressionArtifact", ["ContentHash", "Html"]);
var nativeWorkflowNodeExpressionCacheEntryJsonType = dto("WorkflowNodeExpressionCacheEntry", ["ArtifactRunId", "ContentHash", "ExpressionMode", "Html"]);
var nativeWorkflowNodeExpressionCacheRequestJsonType = dto("WorkflowNodeExpressionCacheRequest", ["CacheKey", "ExpressionMode"]);
var nativeWorkflowNodeReferenceJsonType = dto("AIWorkflowNodeReference", ["Id", "Name", "Type"]);
var nativeWorkflowNodeExpressionOwnerJsonType = dto("AIWorkflowNodeExpressionOwnerContext", ["Alias", "Id", "Type", "Path"]);
var dictionary = function(value) {
  return { kind: "dictionary", value };
};
var mapMember = function(name, value) {
  return { name, type: dictionary(value), defaultValue: new NativeJsonDictionary(value) };
};
var nativeWorkflowNodeStateJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.WorkflowNodeAgentState", members: [
  { name: "Definition", type: element10 },
  { name: "DesignerBaseline", type: element10 },
  mapMember("Elements", nativeWorkflowNodeElementReferenceJsonType),
  mapMember("AliasTargets", string25),
  { name: "CommonTypesCovered", type: boolean12 },
  { name: "SelectedNodeTypes", type: { kind: "array", element: string25 }, defaultValue: [] },
  { name: "Initialized", type: boolean12 },
  mapMember("AppliedChildArtifacts", string25),
  mapMember("PendingFormulaArtifacts", nativeWorkflowNodeFormulaArtifactJsonType),
  mapMember("PendingFormulaTargets", string25),
  mapMember("AppliedFormulaBindings", string25),
  mapMember("FormulaDelegationFailures", nativeWorkflowNodeDelegationFailureJsonType),
  mapMember("FormulaCache", nativeWorkflowNodeFormulaCacheEntryJsonType),
  mapMember("PendingFormulaCacheRequests", nativeWorkflowNodeFormulaCacheRequestJsonType),
  mapMember("PendingExpressionArtifacts", nativeWorkflowNodeExpressionArtifactJsonType),
  mapMember("PendingExpressionTargets", string25),
  mapMember("AppliedExpressionBindings", string25),
  mapMember("ExpressionDelegationFailures", nativeWorkflowNodeDelegationFailureJsonType),
  { name: "RequiredExpressionTargets", type: { kind: "array", element: string25 }, defaultValue: [] },
  mapMember("ExpressionCache", nativeWorkflowNodeExpressionCacheEntryJsonType),
  mapMember("PendingExpressionCacheRequests", nativeWorkflowNodeExpressionCacheRequestJsonType)
] };

// dist/core/domains/app/native-service-portal-resource-constants.js
var NativeServicePortalListFormsResource = class {
  static Type = "listforms";
  static GetCategory(appId, listId, primitives) {
    return primitives.FormatInt32Invariant(appId) + "_" + primitives.FormatInt64Invariant(listId);
  }
  static IsCategory(category4, primitives) {
    if (category4 === null)
      return false;
    const separator = category4.indexOf("_");
    if (separator <= 0)
      return false;
    const appId = primitives.TryParseInt32InvariantNone(category4.slice(0, separator));
    if (!appId.Success || appId.Value <= 0)
      return false;
    const listId = primitives.TryParseInt64InvariantNone(category4.slice(separator + 1));
    return listId.Success && listId.Value > 0n;
  }
};
var NativeServicePortalResourceConstants = {
  PortalSource: { Category: "portal", Type: "resource" },
  Menus: { Category: "portal", Type: "menus" },
  ListForms: NativeServicePortalListFormsResource,
  CustomPages: {
    Category: "custompage",
    Config: "Config",
    LoginPage: "LoginPage",
    SignUpPage: "SignUpPage",
    CheckEmailPage: "CheckEmailPage",
    PwdRecoveryPage: "PwdRecoveryPage",
    ResetPwdPage: "ResetPwdPage",
    ChangePwdPage: "ChangePwdPage"
  },
  Declared: {
    Notifications: { Category: "notifications", Invite: "Email_Invite", ResetPwd: "Email_ResetPwd", SignUpNotifyAdmin: "Email_SignUpNotifyAdmin" },
    CustomerPage: { Category: "customer_page", Config: "Config", Login: "Login", Signup: "Signup", ResetPwd: "ResetPwd" }
  }
};

// dist/core/domains/app/native-service-portal-object-support.js
var contextOptions = resolveNativeJsonSerializerPolicy("context");
var nativeServicePortalObjectCloneOptions = { ...contextOptions, defaultIgnoreCondition: "never" };
var NativeServicePortalGroupConstants = class {
  static AllUsersId = 999999n;
  static AllUsersName = "All Users";
  static AllUsersCode = "portal_all_users";
  static IsDefaultGroup(groupId) {
    return groupId === 0n || groupId === this.AllUsersId;
  }
  static NormalizeDefaultGroupId(groupId) {
    return groupId === 0n ? this.AllUsersId : groupId;
  }
};
function invalid11(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
var NativeServicePortalImagePolicy = class _NativeServicePortalImagePolicy {
  Primitives;
  static LogoTypes = ["image/png", "image/jpeg", "image/jpg"];
  static IconTypes = [..._NativeServicePortalImagePolicy.LogoTypes, "image/x-icon"];
  constructor(Primitives) {
    this.Primitives = Primitives;
  }
  Rules(field3) {
    if (field3 === "LogoUrl")
      return [150, _NativeServicePortalImagePolicy.LogoTypes];
    if (field3 === "IconUrl")
      return [48, _NativeServicePortalImagePolicy.IconTypes];
    throw new NativeChildRuntimeError("ArgumentException", "Unknown Portal branding field. (Parameter 'field')", null, "field");
  }
  Describe(field3) {
    const [pixels, types2] = this.Rules(field3);
    return "Original inspected HTTPS image URL. Accepts ".concat(types2.join(","), "; width/height each 1–").concat(this.Primitives.FormatCurrentCultureInt32(pixels), " px; at most ").concat(this.Primitives.FormatCurrentCultureInt32(nativeBuilderImageMaxSizeBytes), " bytes (10 MiB). Empty clears; omission preserves.");
  }
  Validate(fieldOrPortal, urlOrBaseline, previousOrImages, images = null) {
    if (typeof fieldOrPortal === "string")
      this.ValidateField(fieldOrPortal, urlOrBaseline, previousOrImages, images);
    else {
      const portal = fieldOrPortal, baseline = urlOrBaseline, uploaded = previousOrImages;
      this.Validate("IconUrl", nativeListObject(portal).IconUrl, nativeListObject(baseline).IconUrl, uploaded);
      this.Validate("LogoUrl", portal.LogoUrl, baseline.LogoUrl, uploaded);
    }
  }
  ValidateField(field3, url, previous, images) {
    if (url === null || url.length === 0 || url === previous)
      return;
    const uri2 = this.Primitives.TryCreateAbsoluteUri(url);
    if (!uri2.Success || this.Primitives.UriScheme(nativeListObject(uri2.Value)) !== "https")
      invalid11("Portal.".concat(field3, " requires an absolute HTTPS upload URL."));
    const matches6 = this.Primitives.DistinctImages(filterSequence(images, function(image2) {
      return nativeListObject(image2).Url === url;
    }));
    if (matches6.length !== 1)
      invalid11("Portal.".concat(field3, " requires exactly one original image inspection for this URL."));
    const image = nativeListObject(matches6[0]);
    if (!image.HasInspectionHash)
      invalid11("Portal.".concat(field3, " requires automatic original-file inspection."));
    const [pixels, types2] = this.Rules(field3);
    if (!types2.includes(image.MediaType))
      invalid11("Portal.".concat(field3, " supports ").concat(types2.join(","), "."));
    const size = image.SizeBytes;
    if (size === null || size <= 0n || size > BigInt(nativeBuilderImageMaxSizeBytes))
      invalid11("Portal.".concat(field3, " image size is ").concat(image.SizeBytes === null ? "unknown" : this.Primitives.FormatCurrentCultureInt64(image.SizeBytes), " bytes; allowed range is 1–").concat(this.Primitives.FormatCurrentCultureInt32(nativeBuilderImageMaxSizeBytes), " bytes (10 MiB)."));
    const width = image.Width;
    if (width === null || width <= 0 || image.Height === null || image.Height <= 0 || image.Width > pixels || image.Height > pixels)
      invalid11("Portal.".concat(field3, " image dimensions are ").concat(image.Width === null ? "unknown" : this.Primitives.FormatCurrentCultureInt32(image.Width), " x ").concat(image.Height === null ? "unknown" : this.Primitives.FormatCurrentCultureInt32(image.Height), "; width/height must each be 1–").concat(this.Primitives.FormatCurrentCultureInt32(pixels), " pixels (maximum ").concat(this.Primitives.FormatCurrentCultureInt32(pixels), " x ").concat(this.Primitives.FormatCurrentCultureInt32(pixels), ")."));
  }
};

// dist/core/domains/app/native-service-portal-update-changes.js
function nativeServicePortalUpdateChanges(next, before) {
  const result2 = new NativeJsonDomObject(void 0, void 0, nativeListObject(next).hashContext);
  for (const [key2, value] of next) {
    if (before?.containsKey(key2) === true && NativeJsonDomNode.deepEquals(value, before.get(key2)))
      continue;
    if (value instanceof NativeJsonDomObject) {
      const prior = before?.get(key2);
      result2.set(key2, nativeServicePortalUpdateChanges(value, prior instanceof NativeJsonDomObject ? prior : null));
    } else
      result2.set(key2, value?.deepClone() ?? null);
  }
  return result2;
}

// dist/core/domains/app/native-service-portal-definition-validator.js
var NativeServicePortalDefinitionValidator = class {
  static ValidateCreate(value, bindings) {
    this.Validate(value, bindings);
    if (nativeListObject(nativeListObject(value).PortalUser).List === null)
      throw new NativeChildRuntimeError("InvalidDataException", "A new Service Portal requires a complete PortalUser list package.");
  }
  static ValidateUpdate(value, baseline, bindings, snapshot = null) {
    new NativeServicePortalUpdateValidator(bindings).Validate(value, baseline, snapshot);
  }
  static Validate(value, bindings, requireUserForms = true) {
    if (value == null)
      throw new NativeChildRuntimeError("ArgumentNullException", "Value cannot be null. (Parameter 'value')", null, "value");
    const portal = value.Portal ?? invalid12("/Portal: is required."), p = bindings.Primitives;
    if (portal.ID !== null) {
      const parsed = p.TryParseInt64InvariantNone(portal.ID);
      this.Require(parsed.Success && parsed.Value > 0n, "/Portal/ID", "must be a positive decimal ID.");
    }
    this.Require(portal.Type === 1 || portal.Type === 2, "/Portal/Type", "must be 1 or 2.");
    this.Require(portal.Name !== null && !isBuilderWhitespace(portal.Name), "/Portal/Name", "is required.");
    this.Require(portal.IconUrl !== null && portal.LogoUrl !== null && portal.Domain !== null, "/Portal", "IconUrl, LogoUrl and Domain must be strings.");
    const description = nativeListObject(portal.AdditionalProperties).get("Description");
    if (description !== void 0)
      this.Require(description.valueKind === "String", "/Portal/Description", "must be a string.");
    this.Require(portal.Settings.valueKind === "Object", "/Portal/Settings", "must be an object.");
    this.Require(portal.Status === 0 || portal.Status === 1, "/Portal/Status", "must be 0 or 1.");
    this.Require(portal.DefaultGroupId >= 0n, "/Portal/DefaultGroupId", "must be non-negative.");
    if (portal.Groups === null)
      invalid12("/Portal/Groups: must be an array.");
    const groupIds = /* @__PURE__ */ new Set(), groupCodes = p.CreateOrdinalIgnoreCaseStringSet();
    for (const group2 of portal.Groups) {
      if (group2 === null)
        invalid12("/Portal/Groups: must contain group objects.");
      this.Require(group2.ID >= 0n, "/Portal/Groups/ID", "must be non-negative.");
      this.Require(group2.Name !== null && group2.Code !== null, "/Portal/Groups", "Name and Code must be strings.");
      const unique3 = !groupIds.has(group2.ID);
      groupIds.add(group2.ID);
      this.Require(unique3, "/Portal/Groups/ID", "must be unique.");
      this.Require(groupCodes.Add(group2.Code), "/Portal/Groups/Code", "must be unique.");
    }
    if (portal.Resources === null)
      invalid12("/Portal/Resources: must be an array.");
    for (const resource8 of portal.Resources) {
      if (resource8 === null)
        invalid12("/Portal/Resources: must contain resource objects.");
      this.Require(resource8.Category !== null && resource8.Category.length > 0 && resource8.Type !== null && resource8.Type.length > 0, "/Portal/Resources", "Category and Type are required.");
      this.Require(resource8.Content.valueKind === "Object", "/Portal/Resources/Content", "must be an object.");
      if (resource8.Category !== NativeServicePortalResourceConstants.PortalSource.Category)
        continue;
      if (resource8.Type === NativeServicePortalResourceConstants.PortalSource.Type) {
        this.ValidateResources(resource8.Content, "lists", p);
        this.ValidateResources(resource8.Content, "dashboards", p);
      } else if (resource8.Type === NativeServicePortalResourceConstants.Menus.Type) {
        const menus = resource8.Content.tryGetProperty("menus");
        this.Require(menus !== void 0, "/Portal/Resources/Content/menus", "is required.");
        this.ValidateMenus(menus, p);
      }
    }
    this.Require(portal.Perms !== null && portal.Perms.every(function(item3) {
      return item3 !== null;
    }), "/Portal/Perms", "must be an array of permission objects.");
    if (portal.LoginAuths === null)
      invalid12("/Portal/LoginAuths: must be an array.");
    for (const login of portal.LoginAuths) {
      if (login === null)
        invalid12("/Portal/LoginAuths: must contain login objects.");
      this.Require(login.ID >= 0n, "/Portal/LoginAuths/ID", "must be non-negative.");
      this.Require(p.IsExternalUserTypeDefined(login.Type), "/Portal/LoginAuths/Type", "is unsupported.");
      this.Require(login.Name !== null && login.DisplayName !== null && login.Description !== null, "/Portal/LoginAuths", "Name, DisplayName and Description must be strings.");
      let configValid = login.Config === null;
      if (!configValid) {
        const kind3 = nativeListObject(login.Config).valueKind;
        configValid = kind3 === "Object" || kind3 === "Null";
      }
      this.Require(configValid, "/Portal/LoginAuths/Config", "must be an object or null.");
    }
    const users = value.PortalUser ?? invalid12("/PortalUser: is required.");
    this.Require(users.Fields !== null && users.Fields.every(function(item3) {
      return item3 !== null;
    }), "/PortalUser/Fields", "must be an array of field objects.");
    this.Require(users.Layouts !== null && users.Layouts.every(function(item3) {
      return item3 !== null;
    }), "/PortalUser/Layouts", "must be an array of layout objects.");
    this.Require(users.Forms !== null && users.Forms.every(function(item3) {
      return item3 !== null;
    }), "/PortalUser/Forms", "must be an array of form objects.");
    bindings.UserContract.Validate(users, portal.ID, requireUserForms);
  }
  static ValidateMenus(menus, primitives) {
    var _this = this;
    const identities = /* @__PURE__ */ new Set(), resources3 = /* @__PURE__ */ new Map();
    const visit = function(items, path) {
      _this.Require(items.valueKind === "Array", path, "must be an array.");
      let index2 = 0;
      for (const item3 of items.enumerateArray()) {
        const itemPath = path + "/" + index2;
        index2 = index2 + 1 | 0;
        _this.Require(item3.valueKind === "Object", itemPath, "must be a menu object.");
        const id10 = _this.RequiredString(item3, "id", itemPath);
        const type2 = item3.tryGetProperty("type");
        _this.Require(type2 !== void 0, itemPath + "/type", "is required.");
        for (const property2 of ["title", "displayname", "icon"]) {
          const optional4 = item3.tryGetProperty(property2);
          if (optional4 !== void 0)
            _this.Require(optional4.valueKind === "String" || optional4.valueKind === "Null", itemPath + "/" + property2, "must be a string or null.");
        }
        const hidden = item3.tryGetProperty("isHidden");
        if (hidden !== void 0)
          _this.Require(hidden.valueKind === "True" || hidden.valueKind === "False", itemPath + "/isHidden", "must be a boolean.");
        if (type2.valueKind === "Number") {
          const parsed = primitives.TryGetInt32(type2);
          _this.Require(parsed.Success && [1, 16, 103].includes(parsed.Value), itemPath + "/type", "is unsupported.");
          _this.Require(item3.tryGetProperty("isHidden") !== void 0, itemPath + "/isHidden", "is required.");
          const values3 = resources3.get(id10), unique4 = values3 === void 0 || !values3.has(parsed.Value);
          if (values3 === void 0)
            resources3.set(id10, /* @__PURE__ */ new Set([parsed.Value]));
          else
            values3.add(parsed.Value);
          _this.Require(unique4, itemPath, "references a resource more than once.");
          continue;
        }
        const kind3 = type2.valueKind === "String" ? type2.getString() : null;
        _this.Require(kind3 === "link" || kind3 === "classes", itemPath + "/type", "must be 1, 16, 103, link or classes.");
        const guid2 = parseNativeGuidExact(id10, "D");
        _this.Require(guid2 !== null, itemPath + "/id", "must be a GUID.");
        const unique3 = !identities.has(guid2);
        identities.add(guid2);
        _this.Require(unique3, itemPath + "/id", "duplicates another link or group ID.");
        if (type2.getString() === "link") {
          _this.RequiredString(item3, "displayname", itemPath);
          _this.RequiredString(item3, "url", itemPath);
        } else {
          _this.RequiredString(item3, "title", itemPath);
          const children3 = item3.tryGetProperty("childs");
          _this.Require(children3 !== void 0, itemPath + "/childs", "is required.");
          visit(children3, itemPath + "/childs");
        }
      }
    };
    visit(menus, "/Portal/Resources/Content/menus");
  }
  static RequiredString(item3, property2, path) {
    const value = item3.tryGetProperty(property2);
    this.Require(value !== void 0 && value.valueKind === "String" && !isBuilderWhitespace(value.getString() ?? ""), path + "/" + property2, "must be a non-empty string.");
    return value.getString();
  }
  static ValidateResources(content, collection, primitives) {
    const path = "/Portal/Resources/Content/" + collection, items = content.tryGetProperty(collection);
    this.Require(items !== void 0 && items.valueKind === "Array", path, "must be an array.");
    for (const item3 of items.enumerateArray()) {
      this.Require(item3.valueKind === "Object", path, "must contain resource objects.");
      const id10 = item3.tryGetProperty("id");
      let validId = false;
      if (id10 !== void 0 && id10.valueKind === "String") {
        const text36 = id10.getString();
        validId = text36 !== null && text36.length > 0;
      }
      this.Require(validId, path + "/id", "must be a non-empty string.");
      const title = item3.tryGetProperty("title");
      if (title !== void 0)
        this.Require(title.valueKind === "String" || title.valueKind === "Null", path + "/title", "must be a string or null.");
      const hidden = item3.tryGetProperty("isHidden");
      this.Require(hidden !== void 0 && (hidden.valueKind === "True" || hidden.valueKind === "False"), path + "/isHidden", "must be a boolean.");
      const type2 = item3.tryGetProperty("type");
      let valid = false;
      if (type2 !== void 0 && type2.valueKind === "Number") {
        const read2 = primitives.TryGetInt32(type2);
        valid = read2.Success && (collection === "lists" ? read2.Value === 1 || read2.Value === 16 : collection === "dashboards" ? read2.Value === 103 : read2.Value === 1 || read2.Value === 16 || read2.Value === 103);
      }
      this.Require(valid, path + "/type", "is unsupported for this collection.");
    }
  }
  static Require(valid, path, message) {
    if (!valid)
      throw new NativeChildRuntimeError("InvalidDataException", "".concat(path, ": ").concat(message));
  }
};
function invalid12(message) {
  throw new NativeChildRuntimeError("InvalidDataException", message);
}
function* objects(values3) {
  for (const value of nativeListEnumerable(values3))
    if (value instanceof NativeJsonDomObject)
      yield value;
}
function* keysUnion(next, before) {
  const seen = /* @__PURE__ */ new Set();
  for (const [key2] of next) {
    seen.add(key2);
    yield key2;
  }
  if (before !== null) {
    for (const [key2] of before)
      if (!seen.has(key2)) {
        seen.add(key2);
        yield key2;
      }
  }
}
var NativeServicePortalUpdateValidator = class {
  Bindings;
  constructor(Bindings) {
    this.Bindings = Bindings;
  }
  Array() {
    return new NativeJsonDomArray(void 0, void 0, this.Bindings.ListAccess.HashContext);
  }
  Validate(value, baseline, snapshot) {
    const next = this.Node(value), before = this.Node(baseline);
    for (const [key2, item3] of next)
      if (key2 !== "Portal" && key2 !== "PortalUser")
        this.Unchanged(item3, before.get(key2), key2);
    const portal = nativeListObject(next.get("Portal")).asObject(), old = nativeListObject(before.get("Portal")).asObject();
    for (const key2 of keysUnion(portal, old)) {
      const item3 = portal.get(key2);
      if (this.Equal(item3, old.get(key2)))
        continue;
      switch (key2) {
        case "Name":
        case "Domain":
          this.Text(item3, "/Portal/" + key2, true);
          break;
        case "IconUrl":
        case "LogoUrl":
          this.Text(item3, "/Portal/" + key2);
          break;
        case "Type":
          this.Number(item3, "/Portal/Type", [1, 2]);
          break;
        case "Status":
          this.Number(item3, "/Portal/Status", [0, 1]);
          break;
        case "DefaultGroupId": {
          const groupId = nativeListObject(nativeListObject(value).Portal).DefaultGroupId;
          if (groupId !== NativeServicePortalGroupConstants.AllUsersId && (groupId <= 0n || !anyNativeListSequence(nativeListObject(nativeListObject(baseline).Portal).Groups, function(group2) {
            return nativeListObject(group2).ID === groupId;
          })))
            invalid12("/Portal/DefaultGroupId must reference an existing group in this Portal or All Users (999999).");
          break;
        }
        case "Settings": {
          if (!(item3 instanceof NativeJsonDomObject))
            invalid12("/Portal/Settings must be an object.");
          const settings3 = item3.asObject(), prior = old.get(key2), previous = prior instanceof NativeJsonDomObject ? prior : null;
          for (const name of keysUnion(settings3, previous))
            if (name !== "appearance" && name !== "navigator-menu" && name !== "customcss")
              this.Unchanged(settings3.get(name), previous?.get(name) ?? null, "Settings." + name);
          if (!this.Equal(settings3.get("customcss"), previous?.get("customcss") ?? null))
            this.Text(settings3.get("customcss"), "Settings.customcss");
          if (snapshot !== null)
            this.Bindings.Settings.Validate(snapshot, settings3, previous);
          break;
        }
        case "Groups": {
          if (!(item3 instanceof NativeJsonDomArray) || !(old.get(key2) instanceof NativeJsonDomArray))
            invalid12("Portal.Groups must be an array.");
          this.Groups(item3.asArray(), nativeListObject(old.get(key2)).asArray(), nativeListObject(baseline.Portal));
          break;
        }
        case "Perms": {
          if (!(item3 instanceof NativeJsonDomArray) || !(old.get(key2) instanceof NativeJsonDomArray))
            invalid12("Portal.Perms must be an array.");
          this.Bindings.ListAccess.ValidatePermissions(item3.asArray(), nativeListObject(old.get(key2)).asArray());
          break;
        }
        case "Resources": {
          if (!(item3 instanceof NativeJsonDomArray) || !(old.get(key2) instanceof NativeJsonDomArray))
            invalid12("Portal.Resources must be an array.");
          this.Resources(item3.asArray(), nativeListObject(old.get(key2)).asArray());
          break;
        }
        default:
          invalid12("/Portal/" + key2 + " cannot be changed by this Agent.");
      }
    }
    if (!this.Equal(next.get("PortalUser"), before.get("PortalUser")))
      this.Users(nativeListObject(next.get("PortalUser")).asObject(), nativeListObject(before.get("PortalUser")).asObject());
  }
  Groups(next, before, baseline) {
    var _this = this;
    const old = this.Index(before, "ID"), ids = /* @__PURE__ */ new Set();
    for (const node2 of next) {
      const group2 = nativeListObject(node2).asObject(), id10 = nativeListObject(group2.get("ID")).toString();
      if (ids.has(id10))
        invalid12("Duplicate portal group ID.");
      ids.add(id10);
      const original = old.TryGetValue(id10).value;
      if (id10 === this.Bindings.Primitives.FormatInt64Invariant(NativeServicePortalGroupConstants.AllUsersId))
        this.Unchanged(group2, original, "Virtual All Users group");
      for (const [key2, item3] of group2) {
        if (original !== null && this.Equal(item3, original.get(key2)))
          continue;
        if (key2 === "Name")
          this.Text(item3, "Groups.Name", true);
        else if (key2 === "Description") {
          if (item3 !== null)
            this.Text(item3, "Groups.Description");
          if (item3 !== null && nativeListObject(item3.getValue(nativeJsonDomTypes.string)).length > 200)
            invalid12("Groups.Description exceeds 200 characters.");
        } else if (original !== null)
          invalid12("Existing group identities and metadata cannot change.");
      }
      if (original === null) {
        this.Text(group2.get("Name"), "Groups.Name", true);
        const number = this.Bindings.Primitives.TryParseInt64CurrentCulture(id10);
        if (!number.Success || number.Value <= 0n)
          invalid12("New group IDs must be positive.");
        this.Text(group2.get("Code"), "Groups.Code", true);
        if (this.Bindings.Primitives.Count(objects(next), function(candidate2) {
          return _this.Bindings.Primitives.StringEqualsOrdinalIgnoreCase(candidate2.get("Code")?.toString() ?? null, group2.get("Code")?.toString() ?? null);
        }) > 1)
          invalid12("New group Codes must be unique.");
      }
    }
    for (const removed of filterSequence(nativeListObject(baseline).Groups, function(group2) {
      return !ids.has(_this.Bindings.Primitives.FormatInt64Invariant(nativeListObject(group2).ID));
    }))
      validateNativeServicePortalGroupRemoval(nativeListObject(removed).ID, baseline.DefaultGroupId, baseline.Perms, this.Bindings.Primitives);
  }
  Resources(next, before) {
    var _this = this;
    for (const original of filterSequence(objects(before), function(row) {
      return !_this.Editable(row);
    }))
      if (!anyNativeListSequence(next, function(item3) {
        return _this.Equal(item3, original);
      }))
        invalid12("Custompage and other existing resources must be preserved.");
    for (const node2 of objects(next)) {
      const matching = Array.from(filterSequence(objects(before), function(row) {
        return _this.Equal(row.get("Category"), node2.get("Category")) && _this.Equal(row.get("Type"), node2.get("Type"));
      }));
      if (matching.some(function(original2) {
        return _this.Equal(node2, original2);
      }))
        continue;
      if (!this.Editable(node2))
        invalid12("Only Portal selections, menus and list forms may be changed.");
      if (matching.length > 1)
        invalid12("Ambiguous portal resource record.");
      const original = this.Bindings.Primitives.SingleOrDefault(matching);
      if (original !== null) {
        for (const key2 of keysUnion(node2, original))
          if (key2 !== "Content" && key2 !== "Title" && key2 !== "Version" && key2 !== "Ext")
            this.Unchanged(node2.get(key2), original.get(key2), "Resources." + key2);
      }
      if ((node2.get("Type")?.toString() ?? null) === NativeServicePortalResourceConstants.ListForms.Type) {
        this.Bindings.ListAccess.ValidateForms(node2, original);
        continue;
      }
      const content = nativeListObject(node2.get("Content")).asObject(), prior = original?.get("Content"), previous = prior instanceof NativeJsonDomObject ? prior : null;
      for (const [key2, item3] of content) {
        if (this.Equal(item3, previous?.get(key2) ?? null))
          continue;
        const old = previous?.get(key2);
        if (key2 === "lists" || key2 === "dashboards")
          this.Items(nativeListObject(item3).asArray(), old instanceof NativeJsonDomArray ? old : this.Array(), key2);
        else if (key2 === "menus")
          this.Menus(nativeListObject(item3).asArray(), old instanceof NativeJsonDomArray ? old : this.Array());
        else
          invalid12("Existing resource metadata cannot be changed.");
      }
    }
    const keys = Array.from(objects(next), function(row) {
      return [row.get("Category")?.toString() ?? null, row.get("Type")?.toString() ?? null];
    });
    const counts = /* @__PURE__ */ new Map(), groups = [];
    for (const [category4, type2] of keys) {
      let types2 = counts.get(category4);
      if (types2 === void 0) {
        types2 = /* @__PURE__ */ new Map();
        counts.set(category4, types2);
      }
      let group2 = types2.get(type2);
      if (group2 === void 0) {
        group2 = { Category: category4, Type: type2, Count: 0 };
        types2.set(type2, group2);
        groups.push(group2);
      }
      group2.Count++;
    }
    for (const { Category: category4, Type: type2, Count: count2 } of groups)
      if (count2 > 1 && count2 > this.Bindings.Primitives.Count(objects(before), function(row) {
        const categoryValue = row.get("Category")?.toString() ?? null, typeValue = row.get("Type")?.toString() ?? null;
        return categoryValue === category4 && typeValue === type2;
      }))
        invalid12("Duplicate Portal resource record.");
    for (const original of filterSequence(objects(before), function(row) {
      return _this.Editable(row);
    })) {
      const categoryValue = original.get("Category")?.toString() ?? null, typeValue = original.get("Type")?.toString() ?? null;
      if (!keys.some(function([category4, type2]) {
        return category4 === categoryValue && type2 === typeValue;
      }))
        invalid12("Portal resource records cannot be removed.");
    }
    const selected = this.Selected(next), oldMenus = this.ResourceMenus(before), menus = this.ResourceMenus(next);
    for (const reference of menus)
      if (!oldMenus.has(reference) && !selected.has(reference))
        invalid12("Menus must reference selected portal resources.");
  }
  Editable(resource8) {
    if ((resource8.get("Category")?.toString() ?? null) === NativeServicePortalResourceConstants.PortalSource.Category) {
      const type2 = resource8.get("Type")?.toString() ?? null;
      if (type2 === NativeServicePortalResourceConstants.PortalSource.Type || type2 === NativeServicePortalResourceConstants.Menus.Type)
        return true;
    }
    return (resource8.get("Type")?.toString() ?? null) === NativeServicePortalResourceConstants.ListForms.Type && NativeServicePortalResourceConstants.ListForms.IsCategory(resource8.get("Category")?.toString() ?? null, this.Bindings.ListAccess.Primitives);
  }
  Items(next, before, collection) {
    const old = this.Index(before, "id"), ids = /* @__PURE__ */ new Set();
    for (const node2 of next) {
      if (!(node2 instanceof NativeJsonDomObject))
        invalid12("Resource selections must contain objects.");
      this.Text(node2.get("id"), collection + ".id", true);
      const id10 = nativeListObject(node2.get("id")).getValue(nativeJsonDomTypes.string);
      if (ids.has(id10))
        invalid12("Duplicate selected resource.");
      ids.add(id10);
      this.Entry(node2, old.TryGetValue(id10).value, collection === "lists" ? [1, 16] : [103]);
    }
  }
  Menus(next, before) {
    const old = this.Index(this.Flatten(before), "id"), ids = /* @__PURE__ */ new Set(), references2 = /* @__PURE__ */ new Set();
    for (const item3 of this.Flatten(next)) {
      this.Text(item3.get("id"), "menus.id", true);
      const id10 = nativeListObject(item3.get("id")).getValue(nativeJsonDomTypes.string);
      if (ids.has(id10))
        invalid12("Duplicate menu ID.");
      ids.add(id10);
      const original = old.TryGetValue(id10).value;
      this.Entry(item3, original, [1, 16, 103]);
      const type2 = item3.get("type")?.toString() ?? "";
      if (type2 !== "link" && type2 !== "classes") {
        const reference = id10 + ":" + type2;
        if (references2.has(reference))
          invalid12("Duplicate resource menu reference.");
        references2.add(reference);
        continue;
      }
      if (original !== null && this.Equal(item3, original))
        continue;
      if (original === null && parseNativeGuidExact(id10, "D") === null)
        invalid12("New link/group IDs must be GUIDs.");
      if (type2 === "link") {
        if (original === null || !this.Equal(item3.get("displayname"), original.get("displayname")))
          this.Text(item3.get("displayname"), "menus.displayname", true);
        if (original === null || !this.Equal(item3.get("url"), original.get("url")))
          this.Text(item3.get("url"), "menus.url", true);
      } else if (!(item3.get("childs") instanceof NativeJsonDomArray))
        invalid12("Menu groups require a childs array.");
    }
  }
  Entry(item3, before, types2) {
    if (before !== null)
      this.Unchanged(item3.get("type"), before.get("type"), "Existing resource/menu type and source");
    else {
      const type2 = item3.get("type");
      if (!(type2 instanceof NativeJsonDomValue))
        invalid12("Unsupported resource/menu type.");
      const text36 = type2.tryGetValue(nativeJsonDomTypes.string);
      if (!text36.success || text36.value !== "link" && text36.value !== "classes") {
        const number = type2.tryGetValue(nativeJsonDomTypes.int32);
        if (!number.success || !types2.includes(number.value))
          invalid12("Unsupported resource/menu type.");
      }
    }
    for (const [key2, value] of item3) {
      if (before !== null && this.Equal(value, before.get(key2)))
        continue;
      if (key2 === "url")
        this.Text(value, "Resource.url", true);
      if ((key2 === "title" || key2 === "displayname" || key2 === "icon") && value !== null)
        this.Text(value, "Resource." + key2);
      if (key2 === "isHidden" && (!(value instanceof NativeJsonDomValue) || !value.tryGetValue(nativeJsonDomTypes.boolean).success))
        invalid12("isHidden must be a boolean.");
      if (!["id", "type", "title", "displayname", "icon", "url", "isHidden", "childs"].includes(key2))
        invalid12("Resource/menu metadata and data sources cannot be changed.");
    }
    if ((item3.get("type")?.toString() ?? null) === "classes")
      this.Text(item3.get("title"), "Resource.title", true);
  }
  Users(users, before) {
    for (const [key2, item3] of users) {
      if (this.Equal(item3, before.get(key2)))
        continue;
      switch (key2) {
        case "Fields": {
          const old = this.Index(nativeListObject(before.get(key2)).asArray(), "FieldID"), next = this.Index(nativeListObject(item3).asArray(), "FieldID");
          for (const [id10, field3] of this.Bindings.Primitives.DictionaryEntries(old)) {
            const nextField = next.TryGetValue(id10).value;
            if ((field3.get("IsSystem")?.getValue(nativeJsonDomTypes.boolean) ?? null) === true)
              this.Unchanged(nextField, field3, "PortalUser system field");
            else if (nextField !== null)
              for (const identity2 of ["FieldName", "FieldType", "FieldIndex", "InternalName", "Type", "IsSystem"])
                this.Unchanged(nextField.get(identity2), field3.get(identity2), "PortalUser field identity");
          }
          if (anyNativeListSequence(this.Bindings.Primitives.DictionaryEntries(next), function([id10, field3]) {
            return !old.ContainsKey(id10) && (field3.get("IsSystem")?.getValue(nativeJsonDomTypes.boolean) ?? null) === true;
          }))
            invalid12("PortalUser cannot add system fields.");
          break;
        }
        case "Forms":
          this.Forms(nativeListObject(item3).asArray(), nativeListObject(before.get(key2)).asArray());
          break;
        case "List": {
          const list5 = nativeListObject(item3).asObject(), old = nativeListObject(before.get(key2)).asObject();
          for (const [name, value] of list5)
            if (name !== "LayoutView")
              this.Unchanged(value, old.get(name), "PortalUser.List." + name);
          const oldBindings = old.get("LayoutView");
          this.BindingsValue(nativeListObject(list5.get("LayoutView")).asObject(), oldBindings instanceof NativeJsonDomObject ? oldBindings : new NativeJsonDomObject(void 0, void 0, this.Bindings.ListAccess.HashContext), nativeListObject(users.get("Forms")).asArray());
          break;
        }
        case "Layouts": {
          const old = this.Index(nativeListObject(before.get(key2)).asArray(), "LayoutID"), views2 = this.Index(nativeListObject(item3).asArray(), "LayoutID"), keys = new Set(views2.Keys);
          if (keys.size !== Array.from(old.Keys).length || anyNativeListSequence(old.Keys, function(id10) {
            return !keys.has(id10);
          }))
            invalid12("PortalUser views cannot be added or removed.");
          for (const [id10, view3] of this.Bindings.Primitives.DictionaryEntries(views2)) {
            const oldView = nativeListObject(old.Get(id10));
            if (this.Equal(view3, oldView))
              continue;
            for (const [name, value] of view3)
              if (name !== "LayoutView")
                this.Unchanged(value, nativeListObject(old.Get(id10)).get(name), "PortalUser view metadata");
            const layout2 = nativeListObject(view3.get("LayoutView")).asObject(), oldLayout = nativeListObject(nativeListObject(old.Get(id10)).get("LayoutView")).asObject();
            for (const [part2, descriptors] of layout2) {
              if (this.Equal(descriptors, oldLayout.get(part2)))
                continue;
              if (part2 !== "layout" && part2 !== "query")
                invalid12("PortalUser supports layout and query changes only.");
              const prior = oldLayout.get(part2);
              this.ValidateDescriptors(nativeListObject(descriptors).asArray(), prior instanceof NativeJsonDomArray ? prior : this.Array(), nativeListObject(users.get("Fields")).asArray(), part2);
            }
          }
          break;
        }
        default:
          invalid12("PortalUser metadata must be preserved.");
      }
    }
    if (this.Equal(users.get("Forms"), before.get("Forms")))
      return;
    const oldKeys = this.Index(nativeListObject(before.get("Forms")).asArray(), "LayoutID").Keys, newKeys = new Set(this.Index(nativeListObject(users.get("Forms")).asArray(), "LayoutID").Keys), removed = new Set(Array.from(oldKeys).filter(function(id10) {
      return !newKeys.has(id10);
    }));
    const bindings = users.get("List")?.get("LayoutView");
    if (bindings instanceof NativeJsonDomObject) {
      for (const action2 of ["add", "edit", "view"])
        if (removed.has(bindings.get(action2)?.toString() ?? ""))
          invalid12("Cannot delete a bound PortalUser form.");
    }
  }
  Forms(next, before) {
    const old = this.Index(before, "LayoutID"), forms = this.Index(next, "LayoutID");
    for (const [id10, form3] of this.Bindings.Primitives.DictionaryEntries(forms)) {
      const lookup2 = old.TryGetValue(id10), original = lookup2.value;
      if (!lookup2.found) {
        validateAllNativeDataListForms([this.Bindings.Primitives.DeserializeLayoutNode(form3)]);
        continue;
      }
      for (const [key2, value] of form3) {
        if (this.Equal(value, nativeListObject(original).get(key2)))
          continue;
        if (key2 === "Title") {
          if (value !== null)
            this.Text(value, "Form.Title");
        } else if (key2 === "LayoutView") {
          if (!(value instanceof NativeJsonDomObject) || !(value.get("children") instanceof NativeJsonDomArray))
            invalid12("Form layout requires a children array.");
          validateAllNativeDataListForms([this.Bindings.Primitives.DeserializeLayoutNode(form3)]);
        } else
          invalid12("Existing form type, identity and metadata cannot change.");
      }
    }
  }
  BindingsValue(next, before, forms) {
    const ids = this.Index(forms, "LayoutID");
    for (const [key2, value] of next) {
      if (this.Equal(value, before.get(key2)))
        continue;
      if (key2 === "add" || key2 === "edit" || key2 === "view") {
        if (!ids.ContainsKey(value?.toString() ?? ""))
          invalid12("Form bindings must reference an existing form.");
      } else if (key2 === "opentype" || key2 === "modalsize") {
        for (const [action2, option] of nativeListObject(value).asObject()) {
          const prior = before.get(key2);
          if (this.Equal(option, prior instanceof NativeJsonDomObject ? prior.get(action2) : null))
            continue;
          if (action2 !== "add" && action2 !== "edit" && action2 !== "view")
            invalid12("Unknown form binding action.");
          if (key2 === "opentype" && !["modal", "slide", "new"].includes(option?.toString() ?? ""))
            invalid12("Invalid form opentype.");
          if (key2 === "modalsize")
            this.Number(option, "modalsize", [-1, 0, 1, 2, 3]);
        }
      } else
        invalid12("Unknown form binding property.");
    }
  }
  ValidateDescriptors(next, before, fields2, _collection) {
    const old = this.Index(before, "FieldName"), available = this.Index(fields2, "FieldName"), descriptors = this.Index(next, "FieldName");
    for (const [name, descriptor] of this.Bindings.Primitives.DictionaryEntries(descriptors)) {
      const original = old.TryGetValue(name).value;
      if (this.Equal(descriptor, original))
        continue;
      const lookup2 = available.TryGetValue(name);
      if (!lookup2.found)
        invalid12("Unknown PortalUser field.");
      const field3 = nativeListObject(lookup2.value);
      for (const [key2, value] of descriptor) {
        if (original !== null && this.Equal(value, original.get(key2)))
          continue;
        if (key2 === "FieldID" || key2 === "ID")
          this.Unchanged(value, original === null ? field3.get("FieldID") : original.get(key2), "View field identity");
        else if (key2 === "Type")
          this.Unchanged(value, original === null ? field3.get("Type") : original.get(key2), "View field type");
        else if (key2 === "Mobile") {
          this.Number(value, "Mobile", [0, 1, 2, 3, 4, 5]);
          const position = nativeListObject(value).getValue(nativeJsonDomTypes.int32);
          if (position > 0 && this.Bindings.Primitives.Count(objects(next), function(item3) {
            const entry = item3.get("Mobile");
            if (!(entry instanceof NativeJsonDomValue))
              return false;
            const read2 = entry.tryGetValue(nativeJsonDomTypes.int32);
            return read2.success && read2.value === position;
          }) > 1)
            invalid12("Duplicate mobile position.");
        } else if (key2 === "Show" && (!(value instanceof NativeJsonDomValue) || !value.tryGetValue(nativeJsonDomTypes.boolean).success))
          invalid12("Show must be a boolean.");
        else if (key2 === "DisplayName" || key2 === "Name")
          this.Text(value, "View label", true);
        else if (key2 === "Rules")
          this.Unchanged(value, original === null ? field3.get("Rules") : original.get(key2), "Search Rules");
      }
    }
  }
  Selected(records) {
    const values3 = /* @__PURE__ */ new Set();
    for (const record46 of filterSequence(objects(records), function(row) {
      return (row.get("Category")?.toString() ?? null) === NativeServicePortalResourceConstants.PortalSource.Category && (row.get("Type")?.toString() ?? null) === NativeServicePortalResourceConstants.PortalSource.Type;
    }))
      for (const key2 of ["lists", "dashboards"]) {
        const collection = record46.get("Content")?.get(key2);
        for (const row of objects(collection instanceof NativeJsonDomArray ? collection : this.Array()))
          values3.add((row.get("id")?.toString() ?? "") + ":" + (row.get("type")?.toString() ?? ""));
      }
    return values3;
  }
  ResourceMenus(records) {
    const values3 = /* @__PURE__ */ new Set();
    for (const record46 of filterSequence(objects(records), function(row) {
      return (row.get("Category")?.toString() ?? null) === NativeServicePortalResourceConstants.PortalSource.Category && (row.get("Type")?.toString() ?? null) === NativeServicePortalResourceConstants.Menus.Type;
    })) {
      const items = record46.get("Content")?.get("menus");
      for (const row of this.Flatten(items instanceof NativeJsonDomArray ? items : this.Array())) {
        const type2 = row.get("type")?.toString() ?? null;
        if (type2 !== "link" && type2 !== "classes")
          values3.add((row.get("id")?.toString() ?? "") + ":" + (row.get("type")?.toString() ?? ""));
      }
    }
    return values3;
  }
  *Flatten(array11) {
    for (const node2 of nativeListObject(array11)) {
      if (!(node2 instanceof NativeJsonDomObject))
        invalid12("Menus must contain objects.");
      yield node2;
      const children3 = node2.get("childs");
      if (children3 instanceof NativeJsonDomArray)
        yield* this.Flatten(children3);
    }
  }
  Index(items, key2) {
    var _this = this;
    const entries2 = this.Bindings.Primitives.SelectIndexed(objects(items), function(item3, index2) {
      return {
        Item: item3,
        Id: item3.get(key2)?.toString() ?? "\0" + _this.Bindings.Primitives.FormatInt32CurrentCulture(index2)
      };
    });
    return this.Bindings.Primitives.ToDictionaryElementOrdinal(entries2, function(entry) {
      return entry.Id;
    }, function(entry) {
      return entry.Item;
    });
  }
  static Changes = nativeServicePortalUpdateChanges;
  Node(value) {
    return nativeListObject(this.Bindings.Primitives.SerializeObjectToNode(value, resolveNativeJsonSerializerPolicy("context"))).asObject();
  }
  Equal(left, right) {
    return NativeJsonDomNode.deepEquals(left, right);
  }
  Unchanged(value, baseline, path) {
    if (!this.Equal(value, baseline))
      invalid12(path + " cannot be changed.");
  }
  Text(node2, path, nonempty12 = false) {
    if (!(node2 instanceof NativeJsonDomValue))
      invalid12(path + " must be a " + (nonempty12 ? "non-empty " : "") + "string.");
    const read2 = node2.tryGetValue(nativeJsonDomTypes.string);
    if (!read2.success || nonempty12 && (read2.value === null || isBuilderWhitespace(read2.value)))
      invalid12(path + " must be a " + (nonempty12 ? "non-empty " : "") + "string.");
  }
  Number(node2, path, allowed2) {
    if (!(node2 instanceof NativeJsonDomValue))
      invalid12(path + " has an unsupported value.");
    const read2 = node2.tryGetValue(nativeJsonDomTypes.int32);
    if (!read2.success || !allowed2.includes(read2.value))
      invalid12(path + " has an unsupported value.");
  }
};

// dist/core/domains/app/native-service-portal-list-access-contract.js
var string26 = { kind: "string" };
var int5 = { kind: "int32", nullable: true };
var record39 = function(name, members2) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.App.ServicePortal.ServicePortalListAccessContract+" + name,
    constructorParameters: true,
    members: members2
  };
};
var nativeServicePortalOpenOptionsJsonType = record39("OpenOptions", [{ name: "Open", jsonName: "open", type: string26 }, { name: "Size", jsonName: "size", type: int5 }]);
var nativeServicePortalFormPatchJsonType = record39("FormPatch", [
  { name: "Type", jsonName: "type", type: string26 },
  { name: "Id", jsonName: "id", type: string26 },
  { name: "OpenType", jsonName: "opentype", type: nativeServicePortalOpenOptionsJsonType }
]);
var nativeServicePortalListFormsPatchJsonType = record39("ListFormsPatch", [
  { name: "ListId", jsonName: "listId", type: string26 },
  { name: "Forms", jsonName: "forms", type: { kind: "array", element: nativeServicePortalFormPatchJsonType } }
]);
var nativeServicePortalPermissionViewsJsonType = record39("PermissionViews", [{ name: "Views", jsonName: "views", type: { kind: "array", element: string26 } }]);
var nativeServicePortalPermissionPatchJsonType = { ...record39("PermissionPatch", [
  { name: "ID", type: string26 },
  { name: "Perm", type: int5 },
  { name: "Ext", type: nativeServicePortalPermissionViewsJsonType },
  { name: "Delete", jsonName: "delete", type: { kind: "boolean" }, defaultValue: false },
  { name: "ItemID", type: string26 },
  { name: "PermObjID", type: string26 },
  { name: "Key", type: string26, constructorParameter: false }
]), disallow: true };

// dist/core/domains/app/native-delegation-json.js
var prefix3 = "Akmii.AIBuilder.Engine.Tools.BuiltIn.Delegation.AppAgentDelegationTool+Continuation+";
var text18 = { kind: "string" };
var nativeAppRecordedErrorJsonType = {
  kind: "object",
  name: prefix3 + "RecordedError",
  constructorParameters: true,
  members: [{ name: "Code", type: text18 }, { name: "Message", type: text18 }]
};
var nativeAppToolResultPayloadJsonType = {
  kind: "object",
  name: prefix3 + "ToolResultPayload",
  constructorParameters: true,
  members: [{ name: "Error", type: nativeAppRecordedErrorJsonType }]
};
var nativeAppExecutionBlockerJsonType = {
  kind: "object",
  name: prefix3 + "ExecutionBlocker",
  constructorParameters: true,
  members: [{ name: "RunId", type: { kind: "int64" } }, { name: "AgentType", type: text18 }, { name: "ErrorCode", type: text18 }, { name: "Message", type: text18 }]
};

// dist/core/domains/design-plan/native-app-plan-completion.js
var nativeAppPlanContinuationStateJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.DesignPlans.AppPlanCompletion+ContinuationState",
  constructorParameters: true,
  members: ["RevisionId", "RootNodeId", "ChildNodeId"].map(function(name) {
    return { name, type: { kind: "string" } };
  })
};

// dist/core/domains/design-plan/native-baseline-context.js
var NativeDesignPlanBaselineFrame = class {
  Baseline;
  Members;
  AkAgent;
  constructor(Baseline, Members, akAgent = null) {
    this.Baseline = Baseline;
    this.Members = Members;
    this.AkAgent = akAgent;
  }
};
var NativeAkAgentBaselineDirectory = class {
  ID;
  Name;
  Type;
  Components;
  constructor(ID, Name, Type, Components) {
    this.ID = ID;
    this.Name = Name;
    this.Type = Type;
    this.Components = Components;
  }
};
var NativeAkAgentBaselineComponent = class {
  Path;
  ID;
  Name;
  Type;
  SubType;
  constructor(Path, ID, Name, Type, SubType) {
    this.Path = Path;
    this.ID = ID;
    this.Name = Name;
    this.Type = Type;
    this.SubType = SubType;
  }
};
var NativeBaselineMember = class {
  Path;
  Kind;
  Count;
  constructor(Path, Kind, Count) {
    this.Path = Path;
    this.Kind = Kind;
    this.Count = Count;
  }
};
var string27 = { kind: "string" };
var integer9 = { kind: "int32" };
var record40 = function(name, members2) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.DesignPlans." + name,
    constructorParameters: true,
    members: members2
  };
};
var nativeBaselineMemberJsonType = record40("BaselineMember", [
  { name: "Path", type: string27 },
  { name: "Kind", type: string27 },
  { name: "Count", type: { kind: "int32", nullable: true } }
]);
var nativeAkAgentBaselineComponentJsonType = record40("AkAgentBaselineComponent", [
  { name: "Path", type: string27 },
  { name: "ID", type: string27 },
  { name: "Name", type: string27 },
  { name: "Type", type: integer9 },
  { name: "SubType", type: integer9 }
]);
var nativeAkAgentBaselineDirectoryJsonType = record40("AkAgentBaselineDirectory", [
  { name: "ID", type: string27 },
  { name: "Name", type: string27 },
  { name: "Type", type: integer9 },
  { name: "Components", type: { kind: "array", element: nativeAkAgentBaselineComponentJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" } }
]);
var NativeDesignPlanBaselineContextCore = class {
  static FrameKind = "planning.resource-baseline";
  static NodeName(properties2) {
    if (properties2.valueKind !== "Object")
      return null;
    const name = properties2.tryGetProperty("name");
    return name?.valueKind === "String" ? name.getString() : null;
  }
  static Text(value, property2) {
    if (value.valueKind !== "Object")
      return null;
    const member8 = value.tryGetProperty(property2);
    return member8?.valueKind === "String" ? member8.getString() : null;
  }
  static Number(value, property2, primitive) {
    if (value.valueKind !== "Object")
      return 0;
    const member8 = value.tryGetProperty(property2);
    if (member8?.valueKind !== "Number")
      return 0;
    const parsed = primitive.TryGetInt32(member8);
    return parsed.Success ? parsed.Value : 0;
  }
  static Members(value, path) {
    var _this = this;
    if (value.valueKind === "Object")
      return Array.from(value.enumerateObject(), function(property2) {
        return new NativeBaselineMember((path ?? "") + "/" + _this.Escape(property2.name), property2.value.valueKind, property2.value.valueKind === "Array" ? property2.value.getArrayLength() : null);
      });
    return [new NativeBaselineMember(path, value.valueKind, value.valueKind === "Array" ? value.getArrayLength() : null)];
  }
  static Escape(name) {
    return name.replaceAll("~", "~0").replaceAll("/", "~1");
  }
};

// dist/core/domains/app/native-shared-settings-models.js
var text19 = { kind: "string" };
var long4 = { kind: "int64", longString: true };
var integer10 = { kind: "int32" };
var element11 = { kind: "json-element", nullable: true };
var record41 = function(name, members2) {
  return { kind: "object", name: "Akmii.AIBuilder.Engine.HostServices." + name, members: members2 };
};
var nativeAppGroupDefinitionJsonType = record41("AppGroupDefinition", [
  { name: "ID", type: long4 },
  { name: "Code", type: text19 },
  { name: "Name", type: text19, defaultValue: "" },
  { name: "Description", type: text19 }
]);
var nativeAppMetadataItemDefinitionJsonType = record41("AppMetadataItemDefinition", [
  { name: "ID", type: long4 },
  { name: "ParentID", type: long4 },
  { name: "Name", type: text19, defaultValue: "" },
  { name: "Description", type: text19 },
  { name: "Code", type: text19 },
  { name: "Ext", type: text19 },
  { name: "Status", type: integer10 },
  { name: "Order", type: integer10 }
]);
var nativeAppMetadataCategoryDefinitionJsonType = record41("AppMetadataCategoryDefinition", [
  { name: "CategoryID", type: long4 },
  { name: "Name", type: text19, defaultValue: "" },
  { name: "Code", type: text19 },
  { name: "Description", type: text19 },
  { name: "Ext", type: text19 },
  { name: "Status", type: integer10 },
  { name: "Metadatas", type: { kind: "array", element: nativeAppMetadataItemDefinitionJsonType }, defaultValue: [] }
]);
var nativeAppTagDefinitionJsonType = record41("AppTagDefinition", [
  { name: "TagID", type: long4 },
  { name: "TagName", type: text19, defaultValue: "" },
  { name: "Ext", type: element11 },
  { name: "Status", type: integer10 },
  { name: "TargetTagIDs", type: { kind: "array", element: { kind: "int64" } }, defaultValue: [], numberHandling: 3 }
]);
var nativeAppTagCategoryDefinitionJsonType = record41("AppTagCategoryDefinition", [
  { name: "ID", type: long4 },
  { name: "Name", type: text19, defaultValue: "" },
  { name: "Description", type: text19 },
  { name: "Ext", type: element11 },
  { name: "Status", type: integer10 },
  { name: "Tags", type: { kind: "array", element: nativeAppTagDefinitionJsonType }, defaultValue: [] }
]);

// dist/core/domains/app/native-settings-batch-changes.js
var text20 = { kind: "string" };
var boolean13 = { kind: "boolean", nullable: true };
var member7 = function(name, jsonName, type2 = text20) {
  return { name, jsonName, type: type2 };
};
var record42 = function(name, members2) {
  return { kind: "object", name: "Akmii.AIBuilder.Engine.Context." + name, disallow: true, members: members2 };
};
var extension2 = { name: "Extension", jsonName: "extension", type: { kind: "json-element" }, ignore: "default" };
var metadataExt = { ...member7("Ext", "ext"), ignore: "default" };
var nativeAppGroupChangeJsonType = record42("AppGroupChange", [member7("Ref", "ref"), member7("Id", "id"), member7("Name", "name"), member7("Description", "description")]);
var nativeAppUserGroupsChangesJsonType = record42("AppUserGroupsChanges", [{ ...member7("Groups", "groups", { kind: "array", element: nativeAppGroupChangeJsonType }), required: true }]);
var nativeAppMetadataItemChangeJsonType = record42("AppMetadataItemChange", []);
nativeAppMetadataItemChangeJsonType.members = [
  member7("Order", "order", { kind: "int32", nullable: true }),
  member7("Id", "id"),
  member7("Name", "name"),
  member7("Description", "description"),
  member7("Code", "code"),
  member7("Enabled", "enabled", boolean13),
  metadataExt,
  member7("Children", "children", { kind: "array", element: nativeAppMetadataItemChangeJsonType })
];
var nativeAppMetadataCategoryChangeJsonType = record42("AppMetadataCategoryChange", [
  member7("Id", "id"),
  member7("Name", "name"),
  member7("Description", "description"),
  member7("Code", "code"),
  member7("Enabled", "enabled", boolean13),
  member7("Items", "items", { kind: "array", element: nativeAppMetadataItemChangeJsonType })
]);
var nativeAppMetadataChangesJsonType = record42("AppMetadataChanges", [{ ...member7("Categories", "categories", { kind: "array", element: nativeAppMetadataCategoryChangeJsonType }), required: true }]);
var nativeAppTagChangeJsonType = record42("AppTagChange", [member7("Id", "id"), member7("Name", "name")]);
var nativeAppTagCategoryChangeJsonType = record42("AppTagCategoryChange", [
  member7("Id", "id"),
  member7("Name", "name"),
  member7("Description", "description"),
  member7("Enabled", "enabled", boolean13),
  extension2,
  member7("Tags", "tags", { kind: "array", element: nativeAppTagChangeJsonType })
]);
var nativeAppTagsChangesJsonType = record42("AppTagsChanges", [{ ...member7("Categories", "categories", { kind: "array", element: nativeAppTagCategoryChangeJsonType }), required: true }]);

// dist/core/domains/app/native-shared-settings-batch.js
var NativeAppSettingsInputException = class extends NativeChildRuntimeError {
  Path;
  constructor(Path, message) {
    super("ArgumentException", message);
    this.Path = Path;
  }
};
var text21 = { kind: "string" };
var nativeAppSettingsRecordBindingJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.App.AppSettingsRecordBinding",
  constructorParameters: true,
  members: [{ name: "InputPath", type: text21 }, { name: "Id", type: text21 }, { name: "Created", type: { kind: "boolean" } }, ...["CategoryId", "ParentId", "Ref", "Name"].map(function(name) {
    return { name, type: text21 };
  })]
};

// dist/core/domains/permissions/native-data-list-permissions-definition.js
var NativeDataListPermissionIdentity = class _NativeDataListPermissionIdentity {
  static All = new _NativeDataListPermissionIdentity({ ID: NativeComponentPermissionRules.AllIdentityId, Name: "All", Type: 2 });
  ID;
  Name;
  Type;
  CurrentApplicationGroup;
  constructor(data2 = {}) {
    this.ID = data2.ID === void 0 ? null : data2.ID;
    this.Name = data2.Name === void 0 ? null : data2.Name;
    this.Type = data2.Type === void 0 ? 0 : data2.Type;
    this.CurrentApplicationGroup = data2.CurrentApplicationGroup === void 0 ? false : data2.CurrentApplicationGroup;
  }
};

// dist/core/domains/design-plan/native-plan-directory.js
var text22 = { kind: "string" };
var record43 = function(name, names3) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.DesignPlans." + name,
    constructorParameters: true,
    members: names3.map(function(name2) {
      return { name: name2, type: text22 };
    })
  };
};
var nativeDesignPlanDirectoryNodeJsonType = record43("DesignPlanDirectoryNode", ["NodeId", "Kind", "Title", "Summary", "ContentHash"]);
nativeDesignPlanDirectoryNodeJsonType.members = [
  ...nativeDesignPlanDirectoryNodeJsonType.members,
  { name: "Children", type: { kind: "array", element: nativeDesignPlanDirectoryNodeJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" } }
];
var directory = record43("DesignPlanDirectory", ["RevisionId", "TreeHash"]);
var nativeDesignPlanDirectoryJsonType = {
  ...directory,
  members: [...directory.members, { name: "RootNode", type: nativeDesignPlanDirectoryNodeJsonType }]
};
var nativeDesignPlanNodeDetailJsonType = record43("DesignPlanNodeDetail", ["RevisionId", "TreeHash", "NodeId", "ContentHash", "Kind", "Title", "Summary", "Markdown"]);

// dist/core/domains/app/native-app-deletion-requests.js
var NativeAppComponentKind = {
  ApprovalForm: 1n,
  ScheduleForm: 2n,
  Dashboard: 3n,
  DataList: 4n,
  Document: 5n,
  DataReport: 6n,
  FormNewReport: 7n,
  Knowledge: 8n,
  AIAgent: 9n,
  Copilot: 10n,
  CustomService: 11n
};
var NativeAppResourceKind = { Theme: 1n, Component: 2n, Group: 3n, Credential: 4n, Tag: 5n, Metadata: 6n, Connection: 7n };
var enumeration3 = function(name, values3) {
  return {
    kind: "clr-enum",
    name: "Akmii.AIBuilder.Engine.HostServices." + name,
    enumName: name,
    underlying: "int32",
    flags: false,
    fields: Object.entries(values3).map(function([name2, value]) {
      return { name: name2, value };
    }),
    converter: { allowStrings: false, allowNumbers: true, namingPolicy: "none" }
  };
};
var nativeAppComponentKindJsonType = enumeration3("AppComponentKind", NativeAppComponentKind);
var nativeAppResourceKindJsonType = enumeration3("AppResourceKind", NativeAppResourceKind);

// dist/core/domains/app/native-settings-input-schema.js
var NativeAppSettingsInputSchema = class _NativeAppSettingsInputSchema {
  Primitives;
  Menus;
  static NavigationBorderTypes = /* @__PURE__ */ new Map([["default", "99"], ["none", "0"], ["solid", "1"], ["double", "2"], ["dotted", "3"], ["dashed", "4"], ["groove", "5"]]);
  static SharedSchemaPath = "schemas/app/settings-batch/shared-changes.schema.json";
  static MaxInputBytes = 256 * 1024;
  constructor(Primitives, Menus) {
    this.Primitives = Primitives;
    this.Menus = Menus;
  }
  Object(entries2 = []) {
    return new NativeJsonDomObject(entries2, void 0, this.Primitives.HashContext);
  }
  Strings(values3) {
    const items = [];
    for (const value of values3)
      items.push(NativeJsonDomNode.convertFromValue(value, nativeJsonDomTypes.string));
    return new NativeJsonDomArray(items);
  }
  Required(context3, section) {
    return this.Document(context3, "schemas/app/".concat(section, "/schema.json"));
  }
  Document(context3, path) {
    return this.Primitives.Query.SingleOrDefault(nativeListObject(nativeListObject(context3).ResourceSnapshot).Resources, function(resource8) {
      return nativeListObject(resource8).RelativePath === path;
    })?.Content ?? (function() {
      throw new NativeChildRuntimeError("InvalidDataException", "The fixed settings schema is unavailable: " + path);
    })();
  }
  ChangesSchema(section, source2) {
    const input2 = nativeListObject(NativeJsonDomNode.parse(source2, void 0, {}, this.Primitives.HashContext)).asObject();
    input2.remove("$schema");
    input2.remove("required");
    input2.set("minProperties", NativeJsonDomNode.convertFromValue(1, nativeJsonDomTypes.int32));
    if (section === "styles")
      this.AllowPartialObjects(input2);
    if (section === "app-info") {
      nativeListObject(input2.get("properties")).asObject().remove("WorkspaceID");
      input2.set("description", NativeJsonDomNode.convertFromValue("Changes to an existing application's basic information. Submit only changed properties; omitted properties retain their current values.", nativeJsonDomTypes.string));
    }
    return input2;
  }
  Build(context3) {
    var _this = this;
    const schema3 = nativeListObject(NativeJsonDomNode.parse(this.Document(context3, _NativeAppSettingsInputSchema.SharedSchemaPath), void 0, {}, this.Primitives.HashContext)).asObject();
    const definitions = nativeListObject(schema3.get("$defs")).asObject();
    const addBranch = function(section) {
      return nativeListObject(schema3.get("oneOf")).asArray().add(_this.Object([["properties", _this.Object([
        ["section", _this.Object([["const", NativeJsonDomNode.convertFromValue(section, nativeJsonDomTypes.string)]])],
        ["data", _this.Object([["$ref", NativeJsonDomNode.convertFromValue("#/$defs/" + section, nativeJsonDomTypes.string)]])]
      ])]]));
    };
    const include = function(section, input2) {
      _this.Rebase(input2, "#/$defs/" + section);
      definitions.set(section, input2);
      addBranch(section);
    };
    for (const section of ["app-info", "styles"]) {
      const input2 = this.ChangesSchema(section, this.Required(context3, section));
      include(section, input2);
    }
    const layout2 = nativeListObject(NativeJsonDomNode.parse(this.Required(context3, "layout"), void 0, {}, this.Primitives.HashContext)).asObject();
    layout2.set("additionalProperties", NativeJsonDomNode.convertFromValue(false, nativeJsonDomTypes.boolean));
    const menus = this.Menus.InputConfiguration(this.Required(context3, "menus"), true).asObject();
    this.Rebase(menus, "#/$defs/menuInput");
    definitions.set("menuInput", menus);
    for (const property2 of ["sort", "sortVer", "closeautoadd"])
      nativeListObject(layout2.get("properties")).set(property2, nativeListObject(nativeListObject(menus.get("properties")).get(property2)).deepClone());
    const appearance = nativeListObject(NativeJsonDomNode.parse(this.Required(context3, "appearance"), void 0, {}, this.Primitives.HashContext)).asObject();
    for (const kind3 of ["color", "font"]) {
      const item3 = nativeListObject(nativeListObject(appearance.get("$defs")).get(kind3));
      nativeListObject(nativeListObject(item3.get("properties")).get("id")).set("description", NativeJsonDomNode.convertFromValue("Only an existing ID returned by get_app_settings. Omit for creation; code generates IDs and missing platform default records.", nativeJsonDomTypes.string));
      item3.set("required", new NativeJsonDomArray());
      item3.set("anyOf", new NativeJsonDomArray([
        this.Object([["required", this.Strings(["id"])], ["minProperties", NativeJsonDomNode.convertFromValue(2, nativeJsonDomTypes.int32)]]),
        this.Object([["not", this.Object([["required", this.Strings(["id"])]])], ["required", this.Strings(kind3 === "color" ? ["label", "value"] : ["label"])]])
      ]));
    }
    const navigationBorder = nativeListObject(nativeListObject(nativeListObject(appearance.get("$defs")).get("border")).get("properties")).get("type");
    const borderTypes = nativeListObject(nativeListObject(navigationBorder).get("enum")).asArray();
    for (const name of _NativeAppSettingsInputSchema.NavigationBorderTypes.keys())
      borderTypes.addValue(name, nativeJsonDomTypes.string);
    nativeListObject(navigationBorder).set("description", NativeJsonDomNode.convertFromValue("Use the requested border name, such as dashed or double. Existing native codes are accepted.", nativeJsonDomTypes.string));
    appearance.set("minProperties", NativeJsonDomNode.convertFromValue(1, nativeJsonDomTypes.int32));
    this.Rebase(appearance, "#/$defs/appearanceInput");
    definitions.set("appearanceInput", appearance);
    nativeListObject(layout2.get("properties")).set("attrs", this.Object([["$ref", NativeJsonDomNode.convertFromValue("#/$defs/appearanceInput", nativeJsonDomTypes.string)]]));
    nativeListObject(layout2.get("properties")).set("defaultLabels", this.Object([["$ref", NativeJsonDomNode.convertFromValue("#/$defs/defaultLabels", nativeJsonDomTypes.string)]]));
    nativeListObject(layout2.get("properties")).set("reorderMenus", this.Object([["type", NativeJsonDomNode.convertFromValue("boolean", nativeJsonDomTypes.string)]]));
    nativeListObject(layout2.get("properties")).set("removeEmptyMenuGroupIds", this.Object([
      ["type", NativeJsonDomNode.convertFromValue("array", nativeJsonDomTypes.string)],
      ["minItems", NativeJsonDomNode.convertFromValue(1, nativeJsonDomTypes.int32)],
      ["uniqueItems", NativeJsonDomNode.convertFromValue(true, nativeJsonDomTypes.boolean)],
      ["items", this.Object([["type", NativeJsonDomNode.convertFromValue("string", nativeJsonDomTypes.string)], ["minLength", NativeJsonDomNode.convertFromValue(1, nativeJsonDomTypes.int32)]])],
      ["description", NativeJsonDomNode.convertFromValue("Exact saved IDs of explicitly requested empty navigation menu groups to remove.", nativeJsonDomTypes.string)]
    ]));
    layout2.set("anyOf", new NativeJsonDomArray(["attrs", "sort", "sortVer", "closeautoadd", "customcss", "removeEmptyMenuGroupIds"].map(function(property2) {
      return _this.Object([["required", _this.Strings([property2])]]);
    })));
    layout2.set("if", this.Object([["required", this.Strings(["attrs"])]]));
    layout2.set("then", this.Object([["required", this.Strings(["defaultLabels"])]]));
    definitions.set("layout", layout2);
    addBranch("layout");
    return schema3;
  }
  Validate(context3, section, data2) {
    const request = this.Primitives.SerializeRequestDefault(section, data2);
    if (this.Primitives.GetUtf8ByteCount(request.getRawText()) > _NativeAppSettingsInputSchema.MaxInputBytes)
      throw new NativeAppSettingsInputException("$.data", "Settings input must not exceed ".concat(_NativeAppSettingsInputSchema.MaxInputBytes, " UTF-8 bytes."));
    if (this.CountRecords(data2) > 200)
      throw new NativeAppSettingsInputException("$.data", "A settings batch must not contain more than 200 submitted records.");
    const result2 = compileNativeJsonSchemaRaw(this.Build(context3).toJsonString()).evaluateHierarchyText(request.getRawText());
    if (!result2.valid) {
      const issues = this.Primitives.DistinctOrdinal((function* () {
        for (const detail of getNativeSchemaListDetails(result2))
          if (!detail.valid && Object.keys(detail.errors).length > 0)
            for (const message of Object.values(detail.errors))
              yield "".concat(detail.path, ": ").concat(message);
      })());
      const first = [];
      for (const issue3 of issues) {
        first.push(issue3);
        if (first.length === 8)
          break;
      }
      throw new NativeAppSettingsInputException("$.data", "Settings input does not match its section schema. " + first.join("; "));
    }
  }
  CountRecords(value) {
    if (value.valueKind === "Array") {
      const length2 = value.getArrayLength();
      let sum = 0;
      for (const item3 of value.enumerateArray())
        sum = this.Primitives.AddInt32Checked(sum, this.CountRecords(item3));
      return this.Primitives.AddInt32Unchecked(length2, sum);
    }
    if (value.valueKind === "Object") {
      let sum = 0;
      for (const property2 of value.enumerateObject())
        sum = this.Primitives.AddInt32Checked(sum, this.CountRecords(property2.value));
      return sum;
    }
    return 0;
  }
  AllowPartialObjects(node2) {
    if (node2 instanceof NativeJsonDomObject) {
      if (node2.get("type")?.toString() === "object") {
        node2.remove("required");
        node2.set("minProperties", NativeJsonDomNode.convertFromValue(1, nativeJsonDomTypes.int32));
      }
      for (const [, value] of [...node2])
        this.AllowPartialObjects(value);
    } else if (node2 instanceof NativeJsonDomArray)
      for (const item3 of node2)
        this.AllowPartialObjects(item3);
  }
  Rebase(node2, prefix4) {
    if (node2 instanceof NativeJsonDomObject) {
      node2.remove("$schema");
      const reference = node2.get("$ref");
      if (reference instanceof NativeJsonDomValue) {
        const value = reference.tryGetValue(nativeJsonDomTypes.string);
        if (value.success && nativeListObject(value.value).startsWith("#"))
          node2.set("$ref", NativeJsonDomNode.convertFromValue(prefix4 + value.value.slice(1), nativeJsonDomTypes.string));
      }
      for (const [, value] of node2)
        this.Rebase(value, prefix4);
    } else if (node2 instanceof NativeJsonDomArray)
      for (const item3 of node2)
        this.Rebase(item3, prefix4);
  }
};

// dist/core/domains/app/knowledge-definition.js
function prepareKnowledgeDefinition(input2, resultSchema, filterSchema) {
  const { resourceId, baseline, edit, selectable, allocatedSourceIds, configuredFilters, approvedIcon } = input2;
  int64(resourceId, "resourceId");
  assertAkAgentSecretFree(edit);
  exact(edit, [], ["Name", "Description", "IconUrl", "Sources"], "edit");
  requireValue(baseline === void 0 || baseline.ID === resourceId, "KnowledgeBaselineMismatch", "baseline");
  requireValue(edit.Sources === void 0 || Array.isArray(edit.Sources) && edit.Sources.length <= 50, "KnowledgeEditsInvalid", "edit.Sources");
  requireValue((edit.Description === void 0 || typeof edit.Description === "string") && (edit.IconUrl === void 0 || typeof edit.IconUrl === "string"), "KnowledgeEditsInvalid", "edit");
  const originals = new Map((baseline?.Datas ?? []).map(function(source2) {
    return [int64(source2.ID), source2];
  }));
  requireValue(originals.size === (baseline?.Datas.length ?? 0), "KnowledgeDuplicateSourceRecord", "baseline.Datas");
  const updateById = /* @__PURE__ */ new Map(), additions = [];
  for (const change of edit.Sources ?? []) {
    exact(change, [], ["ID", "Source", "Fields", "IsAuto", "filterRequired"], "source edit");
    requireValue((change.IsAuto === void 0 || typeof change.IsAuto === "boolean") && (change.filterRequired === void 0 || typeof change.filterRequired === "boolean"), "KnowledgeEditsInvalid", "source edit");
    if (change.ID === void 0)
      additions.push(change);
    else {
      const id10 = int64(change.ID);
      requireValue(originals.has(id10) && !updateById.has(id10), "KnowledgeSourceRecordMismatch", "source edit.ID");
      updateById.set(id10, change);
    }
  }
  requireValue(additions.length === allocatedSourceIds.length, "KnowledgeSourceAllocationMismatch", "allocatedSourceIds");
  const properties2 = object(object(resultSchema, "schema").properties, "schema.properties");
  const sourceItems = object(object(properties2.Datas, "schema.Datas").items, "schema.Datas.items");
  const sourceTypes = object(object(sourceItems.properties, "schema.Datas.items.properties").Type, "schema.Datas.items.Type").enum;
  requireValue(Array.isArray(sourceTypes), "KnowledgeSourceTypeSchemaInvalid", "schema.Datas.items.Type.enum");
  const ids = /* @__PURE__ */ new Set([resourceId]), consumedFilters = /* @__PURE__ */ new Set();
  const build = function(id10, prior, change) {
    requireValue(!ids.has(int64(id10)), "KnowledgeDuplicateSourceRecord", "source.ID");
    ids.add(id10);
    const listId = int64(change?.Source ?? prior?.Source, "source.ListID");
    const matches6 = selectable.filter(function(source2) {
      return source2.listId === listId;
    });
    requireValue(matches6.length === 1, "KnowledgeSourceNotSelectable", "source.ListID");
    const selection = matches6[0];
    const sameList = prior !== void 0 && prior.Source === listId;
    const sourceType = sameList ? prior.Type : selection.type;
    requireValue(sourceTypes.includes(sourceType), sourceType === 64 ? "KnowledgeDataReportSourceUnsupported" : "KnowledgeSourceTypeUnsupported", "source.Type");
    const original = prior?.Settings;
    requireValue(!prior || original?.ListID === prior.Source, "KnowledgeSourceSettingsMismatch", "source.Settings");
    requireValue(!sameList || original.ListSetID === selection.listSetId && original.AppID === selection.appId, "KnowledgeSourceScopeMismatch", "source.Settings");
    const fields2 = change?.Fields ?? (sameList ? original?.Fields : void 0);
    requireValue(Array.isArray(fields2) && fields2.length > 0 && new Set(fields2).size === fields2.length && fields2.every(function(field3) {
      return selection.fields.filter(function(item3) {
        return item3.fieldName === field3;
      }).length === 1;
    }), "KnowledgeSourceFieldsInvalid", "source.Fields");
    const configured = configuredFilters.get(id10);
    requireValue(change?.filterRequired === true ? Array.isArray(configured) : configured === void 0, "KnowledgeFilterNotConfigured", "source.Conditions");
    requireValue(sameList || !original?.Conditions.length || configured !== void 0, "KnowledgeChangedSourceNeedsFilter", "source.Conditions");
    if (configured !== void 0)
      consumedFilters.add(id10);
    const conditions = configured ?? (sameList ? original.Conditions : []);
    validateNativeFilterOutputRawSchema(new NativeJsonElement(JSON.stringify(conditions)), filterSchema, selection.fields);
    return {
      ID: id10,
      Name: sameList ? prior.Name : selection.title,
      Type: sourceType,
      Source: listId,
      IsAuto: change?.IsAuto ?? prior?.IsAuto ?? false,
      Settings: {
        AppID: selection.appId,
        ListSetID: int64(selection.listSetId),
        ListID: listId,
        Fields: [...fields2],
        Conditions: structuredClone(conditions)
      }
    };
  };
  const datas = [
    ...[...originals].map(function([id10, source2]) {
      return build(id10, source2, updateById.get(id10));
    }),
    ...additions.map(function(change, index2) {
      return build(allocatedSourceIds[index2], void 0, change);
    })
  ];
  requireValue(consumedFilters.size === configuredFilters.size, "KnowledgeUnexpectedFilter", "configuredFilters");
  let icon2 = approvedIcon ?? edit.IconUrl ?? baseline?.IconUrl;
  if (!baseline && icon2 === void 0) {
    const fallback3 = object(properties2.IconUrl, "schema.IconUrl").default;
    requireValue(typeof fallback3 === "string" && !isBuilderWhitespace(fallback3), "KnowledgeDefaultIconUnavailable", "schema.IconUrl.default");
    icon2 = fallback3;
  }
  requireValue(approvedIcon === void 0 || edit.IconUrl === void 0 || approvedIcon === edit.IconUrl, "KnowledgeIconMismatch", "IconUrl");
  requireValue(icon2 === void 0 || icon2 === null || typeof icon2 === "string", "KnowledgeIconInvalid", "IconUrl");
  if (typeof icon2 === "string" && icon2.trimStart().startsWith("{")) {
    const config3 = exact(JSON.parse(icon2), [], ["i", "b", "c"], "IconUrl");
    requireValue(Object.values(config3).every(function(value) {
      return typeof value === "string";
    }), "KnowledgeIconInvalid", "IconUrl");
  }
  const name = edit.Name ?? baseline?.Name;
  requireValue(typeof name === "string", "KnowledgeNameRequired", "Name");
  const description = edit.Description ?? baseline?.Description;
  const definition = {
    ID: resourceId,
    Name: name,
    Status: baseline?.Status ?? 1,
    Datas: datas,
    ...description !== void 0 ? { Description: description } : {},
    ...icon2 !== void 0 ? { IconUrl: icon2 } : {},
    ...baseline?.Attr !== void 0 ? { Attr: structuredClone(baseline.Attr) } : {}
  };
  assertJson(definition);
  assertAkAgentSecretFree(definition);
  requireValue(compileJsonSchema(resultSchema).evaluate(definition).valid, "KnowledgeOutputSchemaInvalid", "definition");
  return deepFreeze(definition);
}

// dist/core/domains/app/native-knowledge-defaults.js
var NativeAppKnowledgeDefaults = class _NativeAppKnowledgeDefaults {
  Query;
  static SchemaPath = "schemas/app/knowledge/schema.json";
  static IconSource = _NativeAppKnowledgeDefaults.SchemaPath + "#/properties/IconUrl/default";
  constructor(Query) {
    this.Query = Query;
  }
  ReadIconUrl(snapshot) {
    const resource8 = this.Query.SingleOrDefault(nativeListObject(snapshot).Resources, function(item3) {
      return nativeListObject(item3).RelativePath === _NativeAppKnowledgeDefaults.SchemaPath;
    }) ?? (function() {
      throw new NativeChildRuntimeError("AIBuilderConfigurationException", "Knowledge Schema is missing from the execution snapshot.", "AI_CONFIGURATION_INVALID");
    })();
    const document = new NativeJsonElement(resource8.Content), properties2 = document.tryGetProperty("properties");
    const icon2 = properties2 === void 0 ? void 0 : properties2.tryGetProperty("IconUrl");
    const value = icon2 === void 0 ? void 0 : icon2.tryGetProperty("default");
    if (properties2 === void 0 || icon2 === void 0 || value === void 0 || value.valueKind !== "String" || isBuilderWhitespace(value.getString() ?? ""))
      throw new NativeChildRuntimeError("AIBuilderConfigurationException", "Knowledge Schema in the execution snapshot must provide an IconUrl default.", "AI_CONFIGURATION_INVALID");
    return value.getString();
  }
};

// dist/core/domains/app/native-menus-models.js
var source = "Akmii.AIBuilder.Engine.Context.";
var string28 = { kind: "string" };
var nullableString = function(name, jsonName = name) {
  return { name, jsonName, type: string28, ignore: "null" };
};
var nativeAppMenuNodeJsonType = { kind: "object", name: source + "AppMenuNode", members: [] };
nativeAppMenuNodeJsonType.members = [
  { name: "Type", jsonName: "Type", type: { kind: "json-element" } },
  nullableString("ListID"),
  nullableString("ID"),
  nullableString("Title"),
  nullableString("DisplayName"),
  nullableString("Icon"),
  nullableString("ListSetID"),
  nullableString("Url", "url"),
  nullableString("Key"),
  nullableString("Path"),
  { name: "AppID", jsonName: "AppID", type: { kind: "int32", nullable: true }, ignore: "null", numberHandling: 1 },
  { name: "IsHidden", jsonName: "IsHidden", type: { kind: "boolean", nullable: true }, ignore: "null" },
  { name: "List", jsonName: "list", type: { kind: "array", element: nativeAppMenuNodeJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" }, ignore: "null" }
];
var nativeAppMenusDefinitionJsonType = { kind: "object", name: source + "AppMenusDefinition", members: [
  { name: "Sort", jsonName: "sort", type: { kind: "array", element: nativeAppMenuNodeJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" }, defaultValue: [] },
  { name: "SortVer", jsonName: "sortVer", type: { kind: "int32" }, defaultValue: 1 },
  { name: "Closeautoadd", jsonName: "closeautoadd", type: { kind: "boolean" } }
] };
var nativeAppMenuResourceJsonType = { kind: "object", name: source + "AppMenuResource", members: [
  { name: "ListID", jsonName: "ListID", type: string28, defaultValue: "" },
  { name: "Title", jsonName: "Title", type: string28, defaultValue: "" },
  { name: "Type", jsonName: "Type", type: { kind: "int32" } }
] };

// dist/core/native-external-resources.js
var context2 = "Akmii.AIBuilder.Engine.Context.";
var nativeExternalResourceJsonType = {
  kind: "object",
  name: context2 + "ExternalResource",
  constructorParameters: true,
  members: [
    { name: "Kind", type: { kind: "string" } },
    { name: "Ref", type: { kind: "string" } },
    { name: "Id", type: { kind: "string" } },
    { name: "Name", type: { kind: "string" } },
    { name: "Data", type: { kind: "json-element", nullable: true }, constructorParameter: false, ignore: "null" }
  ]
};
var nativeExternalResourcesJsonType = { kind: "object", name: context2 + "ExternalResources", members: [
  { name: "Resources", type: { kind: "array", element: nativeExternalResourceJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" }, defaultValue: [] },
  { name: "IsEmpty", type: { kind: "boolean" }, readOnly: true, ignore: "always" }
] };

// dist/core/domains/workflow/native-workflow-node-graph-mutations.js
var nativeWorkflowDefaultNodeWidth = 210;
var nativeWorkflowDefaultNodeHeight = 60;
var nativeWorkflowGatewayWidth = 60;
var nativeWorkflowGatewayHeight = 60;
var nativeWorkflowSupportedStencilTypes = ["AcrobatSign", "AddWatermark", "AI", "AzureOpenAI", "CandidateTask", "Connector", "ContentList", "ConvertToPdf", "Delay", "DocumentRecognition", "DocuSign", "EndNoneEvent", "EndRejectEvent", "GenerateDocument", "HttpRequest", "InclusiveGateway", "InvokeCode", "Loop", "LoopBody", "LoopBreak", "MailTask", "MultiAssignmentTask", "PandaDoc", "QueryData", "ResponseTo", "SequenceFlow", "SetVariableTask", "SignalEvent", "StartNoneEvent", "StartWorkflowTask"];
var text23 = function(node2) {
  return node2?.getValue(nativeJsonDomTypes.string) ?? null;
};
function readNativeWorkflowNodeStencil(element14) {
  const stencil3 = text23(nativeListObject(element14).get("stencil")?.get("id") ?? null);
  if (stencil3 === null)
    throw new NativeChildRuntimeError("InvalidDataException", "Workflow graph element must contain stencil.id.");
  return stencil3;
}
function readSize(node2, propertyName2, primitives) {
  const value = nativeListObject(node2).get("size")?.get(propertyName2);
  if (!(value instanceof NativeJsonDomValue))
    return null;
  const double = value.tryGetValue(nativeJsonDomTypes.double);
  if (double.success)
    return double.value;
  const integer11 = value.tryGetValue(nativeJsonDomTypes.int32);
  if (integer11.success)
    return integer11.value;
  const long7 = value.tryGetValue(nativeJsonDomTypes.int64);
  if (long7.success)
    return primitives.Int64ToDouble(long7.value);
  const decimal3 = value.tryGetValue(nativeJsonDomTypes.decimal);
  if (decimal3.success)
    return primitives.DecimalToDouble(decimal3.value);
  throw new NativeChildRuntimeError("InvalidDataException", "Workflow node size.".concat(propertyName2, " must be numeric."));
}
var nativeWorkflowNodeWidth = function(node2, primitives) {
  return readSize(node2, "width", primitives) ?? (["InclusiveGateway", "Connector"].includes(readNativeWorkflowNodeStencil(node2)) ? nativeWorkflowGatewayWidth : nativeWorkflowDefaultNodeWidth);
};
function nativeWorkflowNodeHeight(node2, primitives) {
  return readSize(node2, "height", primitives) ?? (["InclusiveGateway", "Connector"].includes(readNativeWorkflowNodeStencil(node2)) ? nativeWorkflowGatewayHeight : nativeWorkflowDefaultNodeHeight);
}
var nativeWorkflowNodeLeft = function(node2) {
  return nativeListObject(nativeListObject(nativeListObject(node2).get("position")).get("x")).getValue(nativeJsonDomTypes.double);
};
var nativeWorkflowNodeTop = function(node2) {
  return nativeListObject(nativeListObject(nativeListObject(node2).get("position")).get("y")).getValue(nativeJsonDomTypes.double);
};
var nativeWorkflowNodeRight = function(node2, primitives) {
  return nativeWorkflowNodeLeft(node2) + nativeWorkflowNodeWidth(node2, primitives);
};
var nativeWorkflowNodeBottom = function(node2, primitives) {
  return nativeWorkflowNodeTop(node2) + nativeWorkflowNodeHeight(node2, primitives);
};
var nativeWorkflowNodeCenterX = function(node2, primitives) {
  return nativeWorkflowNodeLeft(node2) + nativeWorkflowNodeWidth(node2, primitives) / 2;
};
var nativeWorkflowNodeCenterY = function(node2, primitives) {
  return nativeWorkflowNodeTop(node2) + nativeWorkflowNodeHeight(node2, primitives) / 2;
};
function createNativeWorkflowGraphReference(id10, hashContext) {
  return new NativeJsonDomObject([["id", NativeJsonDomValue.create(id10, nativeJsonDomTypes.string, void 0, hashContext)], ["resourceid", NativeJsonDomValue.create(id10, nativeJsonDomTypes.string, void 0, hashContext)]], void 0, hashContext);
}
function addNativeWorkflowGraphReference(references2, id10, hashContext) {
  for (const item3 of nativeListEnumerable(references2))
    if (text23(item3?.get("id") ?? null) === id10)
      return;
  references2.add(createNativeWorkflowGraphReference(id10, hashContext));
}
function removeNativeWorkflowGraphReference(references2, id10) {
  for (let index2 = nativeListObject(references2).count - 1; index2 >= 0; index2--)
    if (text23(references2.get(index2)?.get("id") ?? null) === id10)
      references2.removeAt(index2);
}

// dist/core/domains/workflow/native-workflow-node-guid-fields.js
function part(segment, primitives) {
  const match = new NativeRegexMatcher("^(?<name>[A-Za-z_][A-Za-z0-9_-]*)(?<array>\\[\\])?$", primitives.RegexServices, primitives.RegexTimeoutMilliseconds).match(segment);
  return match.success ? { name: nativeListObject(match.groups.find(function(group2) {
    return group2.name === "name";
  })).value, array: nativeListObject(match.groups.find(function(group2) {
    return group2.name === "array";
  })).success } : null;
}
function string29(node2) {
  const read2 = node2 instanceof NativeJsonDomValue ? node2.tryGetValue(nativeJsonDomTypes.string) : null;
  return read2?.success ? read2.value : null;
}
function* paths(contract3) {
  const seen = /* @__PURE__ */ new Set();
  for (const property2 of nativeListObject(nativeListObject(contract3).Properties).values())
    for (const path of nativeListEnumerable(nativeListObject(property2).GuidPaths)) {
      if (seen.has(path))
        continue;
      seen.add(path);
      yield nativeListObject(path).split(".").map(trimBuilderWhitespace).filter(function(part2) {
        return part2.length > 0;
      });
    }
}
function materializeNativeWorkflowGuidFields(values3, contract3, replaceExisting, primitives) {
  for (const path of paths(contract3))
    materializeNativeWorkflowGuidFieldsAtPath(values3, path, 0, replaceExisting, primitives);
}
function materializeNativeWorkflowGuidFieldsAtPath(current, segments, index2, replaceExisting, primitives) {
  if (index2 >= segments.length || !(current instanceof NativeJsonDomObject))
    return;
  const match = part(segments[index2], primitives);
  if (match === null)
    return;
  if (match.array) {
    const array11 = current.get(match.name);
    if (!(array11 instanceof NativeJsonDomArray))
      return;
    for (const child2 of array11)
      materializeNativeWorkflowGuidFieldsAtPath(child2, segments, index2 + 1, replaceExisting, primitives);
    return;
  }
  if (index2 === segments.length - 1) {
    const value = string29(current.get(match.name));
    if (replaceExisting || isBuilderWhitespace(value ?? "") || parseNativeGuid(value) === "00000000-0000-0000-0000-000000000000")
      current.set(match.name, NativeJsonDomValue.create(primitives.NewGuidString(), nativeJsonDomTypes.string, void 0, current.hashContext));
    return;
  }
  materializeNativeWorkflowGuidFieldsAtPath(current.get(match.name), segments, index2 + 1, replaceExisting, primitives);
}

// dist/core/domains/workflow/native-workflow-task-outcome-routing.js
var text24 = function(value) {
  return value?.getValue(nativeJsonDomTypes.string) ?? null;
};
function stringValue2(value) {
  const read2 = value instanceof NativeJsonDomValue ? value.tryGetValue(nativeJsonDomTypes.string) : null;
  return { success: read2?.success === true, value: read2?.success ? read2.value : null };
}
var task = function(source2) {
  return ["CandidateTask", "MultiAssignmentTask"].includes(readNativeWorkflowNodeStencil(source2));
};
function outcomeRowSource(condition) {
  if (text24(condition.get("op")) !== "s.=")
    return null;
  const group2 = text24(condition.get("group"));
  if (group2 !== "string" && (group2 !== null || !taskOutcomeConstant(stringValue2(condition.get("right")).value)))
    return null;
  return taskOutcomeSourceId(stringValue2(condition.get("left")).value);
}
function readNativeWorkflowTaskOutcomeCondition(conditions, _primitives) {
  for (const condition of nativeListObject(conditions)) {
    if (!(condition instanceof NativeJsonDomObject) || !outcomeRowSource(condition))
      continue;
    const outcome = taskOutcomeConstant(stringValue2(condition.get("right")).value);
    if (outcome)
      return outcome;
  }
  return null;
}
function findNativeWorkflowDirectTaskOutcomeRoutingErrors(nodes2, flows, aliases2, primitives) {
  const errors = [], nodesById = primitives.ToDictionaryOrdinal(nativeListEnumerable(nodes2), function(node2) {
    return text24(nativeListObject(nativeListObject(node2).get("id")));
  });
  for (const flow of nativeListObject(flows)) {
    const sourceId7 = text24(nativeListObject(flow).get("source")?.get("id") ?? null), targetId7 = text24(flow.get("target")?.get("id") ?? null);
    if (sourceId7 === null || targetId7 === null || !nodesById.has(sourceId7) || !nodesById.has(targetId7))
      continue;
    const source2 = nativeListObject(nodesById.get(sourceId7)), target6 = nativeListObject(nodesById.get(targetId7));
    if (!task(source2))
      continue;
    const flowId = text24(nativeListObject(flow.get("id"))), flowAlias = primitives.GetValueOrDefault(aliases2, flowId, flowId), taskAlias = primitives.GetValueOrDefault(aliases2, sourceId7, sourceId7);
    const taskType = text24(source2.get("properties")?.get("tasktype") ?? null) ?? text24(source2.get("properties")?.get("tasktype ") ?? null), value = flow.get("properties")?.get("conditioninfo"), conditions = value instanceof NativeJsonDomArray ? value : new NativeJsonDomArray([], void 0, flow.hashContext);
    const outcome = readNativeWorkflowTaskOutcomeCondition(conditions, primitives);
    if (readNativeWorkflowNodeStencil(target6) === "EndRejectEvent" && taskType === "approve" && outcome !== "Rejected")
      errors.push("SequenceFlow '".concat(flowAlias ?? "", "' targets EndRejectEvent directly from task '").concat(taskAlias ?? "", "', so an approval task route must use taskOutcome Rejected."));
  }
  for (const node2 of nativeListEnumerable(nodes2)) {
    if (!task(node2))
      continue;
    const id10 = text24(nativeListObject(node2.get("id"))), alias2 = primitives.GetValueOrDefault(aliases2, id10, id10), grouped = /* @__PURE__ */ new Map();
    for (const flow of nativeListEnumerable(flows)) {
      if (text24(nativeListObject(flow).get("source")?.get("id") ?? null) !== id10)
        continue;
      const value = flow.get("properties")?.get("conditioninfo"), conditions = value instanceof NativeJsonDomArray ? value : new NativeJsonDomArray([], void 0, flow.hashContext), outcome = readNativeWorkflowTaskOutcomeCondition(conditions, primitives);
      if (conditions.count !== 1 || outcome === null)
        continue;
      const group2 = grouped.get(outcome);
      if (group2 === void 0)
        grouped.set(outcome, [flow]);
      else
        group2.push(flow);
    }
    for (const [outcome, routes] of grouped)
      if (routes.length > 1) {
        const names3 = routes.map(function(flow) {
          const id11 = text24(nativeListObject(flow.get("id")));
          return primitives.GetValueOrDefault(aliases2, id11, id11);
        }).sort(function(a, b) {
          return a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1;
        });
        errors.push("Task '".concat(alias2 ?? "", "' has multiple SequenceFlows '").concat(names3.map(function(value) {
          return value ?? "";
        }).join("', '"), "' gated only by the same taskOutcome ").concat(outcome, ". Add distinct business conditions or keep only one route. If one route represents rejection, create the source with tasktype 'approve' and use taskOutcome Rejected."));
      }
  }
  return [...new Set(errors)];
}

// dist/core/domains/form-report/native-delegation-json.js
var intent = { kind: "object", name: "FormReportAgentDelegationTool.Handler.Intent", members: [
  ...["operation", "workflowKey", "reportId", "requirement"].map(function(name) {
    return { name, type: { kind: "string" } };
  })
] };

// dist/core/domains/workflow/native-workflow-node-property-context.js
var string30 = { kind: "string" };
var nativeWorkflowNodePropertyStateJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.WorkflowNodePropertyAgentState", members: [
  { name: "Definition", type: { kind: "json-element", nullable: true } },
  ...["PendingExpressions", "AppliedExpressions"].map(function(name) {
    return { name, type: { kind: "dictionary", value: string30, collection: "System.Collections.Generic.IReadOnlyDictionary`2", comparer: "ordinal" }, defaultValue: new NativeJsonDictionary(string30) };
  })
] };

// dist/core/domains/workflow/native-workflow-node-samples.js
var nativeWorkflowNodeSampleIndexEntryJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.WorkflowNodeSampleIndexEntry", constructorParameters: true, members: [
  ...["Id", "File", "Name", "Description"].map(function(name) {
    return { name, type: { kind: "string" } };
  }),
  { name: "Tags", type: { kind: "array", element: { kind: "string" }, clrArray: true } }
] };

// dist/core/domains/report/native-data-report-delegation-json.js
var intent2 = { kind: "object", name: "DataReportAgentDelegationTool.Handler.Intent", members: [
  ...["operation", "reportId", "requirement"].map(function(name) {
    return { name, type: { kind: "string" } };
  })
] };

// dist/core/domains/app/native-app-settings-save-operation.js
var ns6 = "Akmii.AIBuilder.Engine.Execution.";
var text25 = { kind: "string" };
var long5 = { kind: "int64" };
var element12 = { kind: "json-element" };
var NativeAppSettingsSavePhase = { Prepared: 100n, Saving: 101n, Unknown: 102n, Saved: 103n, Abandoned: 104n };
var nativeAppSettingsSavePhaseJsonType = {
  kind: "clr-enum",
  name: ns6 + "AppSettingsSavePhase",
  enumName: "AppSettingsSavePhase",
  underlying: "int32",
  flags: false,
  fields: Object.entries(NativeAppSettingsSavePhase).map(function([name, value]) {
    return { name, value };
  }),
  converter: { allowStrings: false, allowNumbers: true, namingPolicy: "none" }
};
var identityKeyJsonType = { kind: "object", name: ns6 + "AppSettingsSaveIdentity.Key.Projection", members: [
  { name: "TenantId", type: long5 },
  { name: "ChatId", type: long5 },
  { name: "UserId", type: long5 },
  { name: "Application", type: nativeApplicationScopeJsonType },
  { name: "Section", type: text25 },
  { name: "Request", type: text25 },
  { name: "ApprovedPlan", type: nativePlanRefJsonType }
] };
var applicationKeyJsonType = { kind: "object", name: ns6 + "AppSettingsApplicationWrite.Key.Projection", members: [
  { name: "TenantId", type: long5 },
  { name: "Application", type: nativeApplicationScopeJsonType }
] };
var nativeAppSettingsSaveIdentityJsonType = { kind: "object", name: ns6 + "AppSettingsSaveIdentity", constructorParameters: true, members: [
  ...["TenantId", "ChatId", "AcceptedMessageId", "UserId"].map(function(name) {
    return { name, type: long5 };
  }),
  { name: "Application", type: nativeApplicationScopeJsonType },
  { name: "Section", type: text25 },
  { name: "ApprovedPlan", type: nativePlanRefJsonType, defaultValue: null },
  { name: "Key", type: text25, readOnly: true, ignore: "always" }
] };
var nativeAppSettingsSaveOperationJsonType = { kind: "object", name: ns6 + "AppSettingsSaveOperation", members: [
  { name: "OperationId", type: long5, required: true },
  { name: "Identity", type: nativeAppSettingsSaveIdentityJsonType, required: true },
  { name: "OriginPlanId", type: long5, required: true },
  { name: "OriginRunId", type: long5, required: true },
  { name: "Input", type: element12, required: true },
  { name: "PreparedDefinition", type: element12, required: true },
  { name: "Bindings", type: element12, required: true },
  { name: "InputHash", type: text25, required: true },
  { name: "RequestHash", type: text25, required: true },
  { name: "Phase", type: nativeAppSettingsSavePhaseJsonType, defaultValue: NativeAppSettingsSavePhase.Prepared },
  { name: "Version", type: long5, defaultValue: 1n },
  { name: "Owner", type: text25, defaultValue: null },
  { name: "Result", type: { kind: "json-element", nullable: true }, defaultValue: null },
  { name: "Verification", type: text25, defaultValue: null }
] };
var nativeAppSettingsApplicationWriteJsonType = { kind: "object", name: ns6 + "AppSettingsApplicationWrite", constructorParameters: true, members: [
  { name: "Id", type: long5 },
  { name: "TenantId", type: long5 },
  { name: "Application", type: nativeApplicationScopeJsonType },
  { name: "Version", type: long5, defaultValue: 1n },
  { name: "Pending", type: nativeAppSettingsSaveIdentityJsonType, defaultValue: null },
  { name: "Writer", type: text25, defaultValue: null },
  { name: "WriterRunId", type: { kind: "int64", nullable: true }, defaultValue: null },
  { name: "WriterTaskLease", type: text25, defaultValue: null },
  { name: "Key", type: text25, readOnly: true, ignore: "always" }
] };
var nativeAppSettingsPreparedBatchJsonType = {
  kind: "object",
  name: ns6 + "AppSettingsPreparedBatch",
  constructorParameters: true,
  members: [{ name: "Definition", type: element12 }, { name: "Bindings", type: element12 }]
};

// dist/core/domains/app/native-app-settings-models.js
var createNativeAppGlobalColor = function(values3 = {}) {
  return {
    Value: "",
    ValueStop: null,
    Hue: null,
    Lightmodel: "Luminance",
    ...values3
  };
};
var createNativeAppGlobalTypography = function(values3 = {}) {
  return {
    Fontfamily: null,
    Basevalue: 0,
    Scale: "",
    Lineheight: 0,
    Fontweight: null,
    ...values3
  };
};
var nativeAppAppearanceDefinitionJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppAppearanceDefinition", members: [] };
var nativeAppSystemColorsJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppSystemColors", members: [] };
var nativeAppSystemFontsJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppSystemFonts", members: [] };
var nativeAppCustomColorJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppCustomColor", members: [] };
var nativeAppCustomFontJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppCustomFont", members: [] };
var nativeAppAppearanceTypographyJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppAppearanceTypography", members: [] };
var nativeAppHeaderAppearanceJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppHeaderAppearance", members: [] };
var nativeAppNavigationAppearanceJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppNavigationAppearance", members: [] };
var nativeAppNavigationItemAppearanceJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppNavigationItemAppearance", members: [] };
var nativeAppAppearanceRadiusJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppAppearanceRadius", members: [] };
var nativeAppAppearanceBorderJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppAppearanceBorder", members: [] };
var nativeAppHeaderBorderJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppHeaderBorder", members: [] };
var nativeAppAppearanceShadowJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppAppearanceShadow", members: [] };
var nativeAppLayoutDefinitionJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppLayoutDefinition", members: [] };
var nativeAppStylesDefinitionJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppStylesDefinition", members: [] };
var nativeAppGlobalColorJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppGlobalColor", members: [] };
var nativeAppGlobalTypographyJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppGlobalTypography", members: [] };
var nativeAppInfoChangesJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppInfoChanges", members: [], disallow: true };
var nativeAppLayoutChangesJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppLayoutChanges", members: [], disallow: true };
var nativeAppStylesChangesJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppStylesChanges", members: [], disallow: true };
var nativeAppGlobalColorChangeJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppGlobalColorChange", members: [], disallow: true };
var nativeAppGlobalTypographyChangeJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppGlobalTypographyChange", members: [], disallow: true };
var nativeAppPermissionsChangesJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppPermissionsChanges", members: [], disallow: true };
var nativeAppAppearanceDefaultLabelsJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Context.AppAppearanceDefaultLabels", members: [], disallow: true, constructorParameters: true };
Object.assign(nativeAppAppearanceDefinitionJsonType, { members: [
  { name: "GlobalColors", type: nativeAppSystemColorsJsonType, jsonName: "GlobalColors", ignore: "null" },
  { name: "GlobalFonts", type: nativeAppSystemFontsJsonType, jsonName: "GlobalFonts", ignore: "null" },
  { name: "CustomColors", type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: nativeAppCustomColorJsonType }, jsonName: "CustomColors", ignore: "null" },
  { name: "CustomFonts", type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: nativeAppCustomFontJsonType }, jsonName: "CustomFonts", ignore: "null" },
  { name: "Appearance", type: nativeAppHeaderAppearanceJsonType, jsonName: "appearance", ignore: "null" },
  { name: "NavigatorMenu", type: nativeAppNavigationAppearanceJsonType, jsonName: "navigator-menu", ignore: "null" }
] });
Object.assign(nativeAppSystemColorsJsonType, { members: [
  { name: "Accent", type: { kind: "string" }, jsonName: "accent", ignore: "null" },
  { name: "Text", type: { kind: "string" }, jsonName: "text", ignore: "null" },
  { name: "Background", type: { kind: "string" }, jsonName: "background", ignore: "null" }
] });
Object.assign(nativeAppSystemFontsJsonType, { members: [
  { name: "Text", type: nativeAppAppearanceTypographyJsonType, jsonName: "text", ignore: "null" },
  { name: "Primary", type: nativeAppAppearanceTypographyJsonType, jsonName: "primary", ignore: "null" },
  { name: "Secondary", type: nativeAppAppearanceTypographyJsonType, jsonName: "secondary", ignore: "null" },
  { name: "Accent", type: nativeAppAppearanceTypographyJsonType, jsonName: "accent", ignore: "null" }
] });
Object.assign(nativeAppCustomColorJsonType, { members: [
  { name: "Id", type: { kind: "string" }, jsonName: "id", ignore: "null", defaultValue: "" },
  { name: "Label", type: { kind: "string" }, jsonName: "label", ignore: "null", defaultValue: "" },
  { name: "Value", type: { kind: "string" }, jsonName: "value", ignore: "null", defaultValue: "" }
] });
Object.assign(nativeAppCustomFontJsonType, { members: [
  { name: "Id", type: { kind: "string" }, jsonName: "id", ignore: "null", defaultValue: "" },
  { name: "Label", type: { kind: "string" }, jsonName: "label", ignore: "null", defaultValue: "" },
  { name: "Value", type: nativeAppAppearanceTypographyJsonType, jsonName: "value", ignore: "null" }
] });
Object.assign(nativeAppAppearanceTypographyJsonType, { members: [
  { name: "Size", type: { kind: "json-element", nullable: true }, jsonName: "size", ignore: "null" },
  { name: "Sizeu", type: { kind: "json-element", nullable: true }, jsonName: "sizeu", ignore: "null" },
  { name: "Lh", type: { kind: "json-element", nullable: true }, jsonName: "lh", ignore: "null" },
  { name: "Lhu", type: { kind: "json-element", nullable: true }, jsonName: "lhu", ignore: "null" },
  { name: "Ls", type: { kind: "json-element", nullable: true }, jsonName: "ls", ignore: "null" },
  { name: "Lsu", type: { kind: "json-element", nullable: true }, jsonName: "lsu", ignore: "null" },
  { name: "Fam", type: { kind: "string" }, jsonName: "fam", ignore: "null" },
  { name: "Wei", type: { kind: "string" }, jsonName: "wei", ignore: "null" },
  { name: "Tf", type: { kind: "string" }, jsonName: "tf", ignore: "null" },
  { name: "Sty", type: { kind: "string" }, jsonName: "sty", ignore: "null" },
  { name: "Dec", type: { kind: "string" }, jsonName: "dec", ignore: "null" }
] });
Object.assign(nativeAppHeaderAppearanceJsonType, { members: [
  { name: "Height", type: { kind: "double", nullable: true }, jsonName: "height", ignore: "null" },
  { name: "HideIcon", type: { kind: "boolean", nullable: true }, jsonName: "hideIcon", ignore: "null" },
  { name: "HideTitle", type: { kind: "boolean", nullable: true }, jsonName: "hideTitle", ignore: "null" },
  { name: "Ty", type: { kind: "json-element", nullable: true }, jsonName: "ty", ignore: "null" },
  { name: "Color", type: { kind: "string" }, jsonName: "color", ignore: "null" },
  { name: "Bgc", type: { kind: "string" }, jsonName: "bgc", ignore: "null" },
  { name: "Border", type: nativeAppHeaderBorderJsonType, jsonName: "border", ignore: "null" }
] });
Object.assign(nativeAppNavigationAppearanceJsonType, { members: [
  { name: "Position", type: { kind: "string" }, jsonName: "position", ignore: "null" },
  { name: "Color", type: { kind: "string" }, jsonName: "color", ignore: "null" },
  { name: "Bgc", type: { kind: "string" }, jsonName: "bgc", ignore: "null" },
  { name: "Border", type: nativeAppAppearanceBorderJsonType, jsonName: "border", ignore: "null" },
  { name: "Hover", type: nativeAppNavigationItemAppearanceJsonType, jsonName: "hover", ignore: "null" },
  { name: "Active", type: nativeAppNavigationItemAppearanceJsonType, jsonName: "active", ignore: "null" }
] });
Object.assign(nativeAppNavigationItemAppearanceJsonType, { members: [
  { name: "Color", type: { kind: "string" }, jsonName: "color", ignore: "null" },
  { name: "BgColor", type: { kind: "string" }, jsonName: "bgColor", ignore: "null" },
  { name: "Border", type: nativeAppAppearanceRadiusJsonType, jsonName: "border", ignore: "null" }
] });
Object.assign(nativeAppAppearanceRadiusJsonType, { members: [
  { name: "Radius", type: { kind: "json-element", nullable: true }, jsonName: "radius", ignore: "null" },
  { name: "RadiusUnit", type: { kind: "json-element", nullable: true }, jsonName: "radiusUnit", ignore: "null" }
] });
Object.assign(nativeAppAppearanceBorderJsonType, { members: [
  ...nativeAppAppearanceRadiusJsonType.members,
  { name: "Type", type: { kind: "string" }, jsonName: "type", ignore: "null" },
  { name: "Width", type: { kind: "json-element", nullable: true }, jsonName: "width", ignore: "null" },
  { name: "Widthu", type: { kind: "json-element", nullable: true }, jsonName: "widthu", ignore: "null" },
  { name: "Color", type: { kind: "string" }, jsonName: "color", ignore: "null" }
] });
Object.assign(nativeAppHeaderBorderJsonType, { members: [
  ...nativeAppAppearanceBorderJsonType.members,
  { name: "BoxShadow", type: nativeAppAppearanceShadowJsonType, jsonName: "boxShadow" }
] });
Object.assign(nativeAppAppearanceShadowJsonType, { members: [
  { name: "Color", type: { kind: "string" }, jsonName: "color", ignore: "null" },
  { name: "X", type: { kind: "double", nullable: true }, jsonName: "x", ignore: "null" },
  { name: "Y", type: { kind: "double", nullable: true }, jsonName: "y", ignore: "null" },
  { name: "Blur", type: { kind: "double", nullable: true }, jsonName: "blur", ignore: "null" },
  { name: "Spread", type: { kind: "double", nullable: true }, jsonName: "spread", ignore: "null" },
  { name: "Position", type: { kind: "string" }, jsonName: "position", ignore: "null" }
] });
Object.assign(nativeAppLayoutDefinitionJsonType, { members: [
  { name: "CustomCss", type: { kind: "string" }, jsonName: "customcss", ignore: "null" },
  { name: "Sort", type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: nativeAppMenuNodeJsonType }, jsonName: "sort", ignore: "null" },
  { name: "SortVer", type: { kind: "int32", nullable: true }, jsonName: "sortVer", ignore: "null" },
  { name: "Closeautoadd", type: { kind: "boolean", nullable: true }, jsonName: "closeautoadd", ignore: "null" },
  { name: "Attrs", type: { kind: "dictionary", collection: "System.Collections.Generic.Dictionary`2", value: { kind: "json-element" }, comparer: "ordinal" }, jsonName: "attrs", defaultValue: new NativeJsonDictionary({ kind: "json-element" }) }
], extensionData: "OtherProperties", extensionDataDefault: new NativeJsonDictionary({ kind: "json-element" }) });
Object.assign(nativeAppStylesDefinitionJsonType, { members: [
  { name: "ControlDefaultId", type: { kind: "string" }, jsonName: "controlDefaultId", ignore: "null" },
  { name: "Primary", type: nativeAppGlobalColorJsonType, jsonName: "primary", defaultValue: createNativeAppGlobalColor() },
  { name: "Secondary", type: nativeAppGlobalColorJsonType, jsonName: "secondary", defaultValue: createNativeAppGlobalColor() },
  { name: "Neutral", type: nativeAppGlobalColorJsonType, jsonName: "neutral", defaultValue: createNativeAppGlobalColor() },
  { name: "Typography", type: nativeAppGlobalTypographyJsonType, jsonName: "typography", defaultValue: createNativeAppGlobalTypography() }
] });
Object.assign(nativeAppGlobalColorJsonType, { members: [
  { name: "Value", type: { kind: "string" }, jsonName: "value", defaultValue: "" },
  { name: "ValueStop", type: { kind: "json-element", nullable: true }, jsonName: "valueStop", ignore: "null" },
  { name: "Hue", type: { kind: "double", nullable: true }, jsonName: "hue", ignore: "null" },
  { name: "Lightmodel", type: { kind: "string" }, jsonName: "lightmodel", defaultValue: "Luminance" }
] });
Object.assign(nativeAppGlobalTypographyJsonType, { members: [
  { name: "Fontfamily", type: { kind: "string" }, jsonName: "fontfamily", ignore: "null" },
  { name: "Basevalue", type: { kind: "int32" }, jsonName: "basevalue" },
  { name: "Scale", type: { kind: "string" }, jsonName: "scale", defaultValue: "" },
  { name: "Lineheight", type: { kind: "double" }, jsonName: "lineheight" },
  { name: "Fontweight", type: { kind: "string" }, jsonName: "fontweight", ignore: "null" }
] });
Object.assign(nativeAppInfoChangesJsonType, { members: [
  { name: "Title", type: { kind: "string" }, jsonName: "Title", ignore: "null" },
  { name: "Description", type: { kind: "string" }, jsonName: "Description", ignore: "null" },
  { name: "IconUrl", type: { kind: "string" }, jsonName: "IconUrl", ignore: "null" }
] });
Object.assign(nativeAppLayoutChangesJsonType, { members: [
  { name: "Attrs", type: nativeAppAppearanceDefinitionJsonType, jsonName: "attrs", ignore: "null" },
  { name: "Sort", type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: nativeAppMenuNodeJsonType }, jsonName: "sort", ignore: "null" },
  { name: "SortVer", type: { kind: "int32", nullable: true }, jsonName: "sortVer", ignore: "null" },
  { name: "Closeautoadd", type: { kind: "boolean", nullable: true }, jsonName: "closeautoadd", ignore: "null" },
  { name: "CustomCss", type: { kind: "string" }, jsonName: "customcss", ignore: "null" },
  { name: "DefaultLabels", type: nativeAppAppearanceDefaultLabelsJsonType, jsonName: "defaultLabels", ignore: "null" },
  { name: "ReorderMenus", type: { kind: "boolean", nullable: true }, jsonName: "reorderMenus", ignore: "null" },
  { name: "RemoveEmptyMenuGroupIds", type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: { kind: "string" } }, jsonName: "removeEmptyMenuGroupIds", ignore: "null" }
] });
Object.assign(nativeAppStylesChangesJsonType, { members: [
  { name: "Primary", type: nativeAppGlobalColorChangeJsonType, jsonName: "primary", ignore: "null" },
  { name: "Secondary", type: nativeAppGlobalColorChangeJsonType, jsonName: "secondary", ignore: "null" },
  { name: "Neutral", type: nativeAppGlobalColorChangeJsonType, jsonName: "neutral", ignore: "null" },
  { name: "Typography", type: nativeAppGlobalTypographyChangeJsonType, jsonName: "typography", ignore: "null" },
  { name: "ControlDefaultId", type: { kind: "string" }, jsonName: "controlDefaultId", ignore: "null" }
] });
Object.assign(nativeAppGlobalColorChangeJsonType, { members: [
  { name: "Value", type: { kind: "string" }, jsonName: "value", ignore: "null" },
  { name: "ValueStop", type: { kind: "json-element" }, jsonName: "valueStop", ignore: "default" },
  { name: "Hue", type: { kind: "double", nullable: true }, jsonName: "hue", ignore: "null" },
  { name: "Lightmodel", type: { kind: "string" }, jsonName: "lightmodel", ignore: "null" }
] });
Object.assign(nativeAppGlobalTypographyChangeJsonType, { members: [
  { name: "Fontfamily", type: { kind: "string" }, jsonName: "fontfamily", ignore: "null" },
  { name: "Basevalue", type: { kind: "int32", nullable: true }, jsonName: "basevalue", ignore: "null" },
  { name: "Scale", type: { kind: "string" }, jsonName: "scale", ignore: "null" },
  { name: "Lineheight", type: { kind: "double", nullable: true }, jsonName: "lineheight", ignore: "null" },
  { name: "Fontweight", type: { kind: "string" }, jsonName: "fontweight", ignore: "null" }
] });
Object.assign(nativeAppPermissionsChangesJsonType, { members: [
  { name: "Manage", type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: nativePermissionJsonTypes.AppPermissionIdentity }, jsonName: "Manage", ignore: "null" },
  { name: "Write", type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: nativePermissionJsonTypes.AppPermissionIdentity }, jsonName: "Write", ignore: "null" },
  { name: "Read", type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: nativePermissionJsonTypes.AppPermissionIdentity }, jsonName: "Read", ignore: "null" }
] });
Object.assign(nativeAppAppearanceDefaultLabelsJsonType, { members: [
  { name: "Color1", type: { kind: "string" }, jsonName: "color1" },
  { name: "Color2", type: { kind: "string" }, jsonName: "color2" },
  { name: "Font1", type: { kind: "string" }, jsonName: "font1" },
  { name: "Font2", type: { kind: "string" }, jsonName: "font2" }
] });

// dist/core/domains/app/native-app-shared-resources.js
var documentTypes = Object.fromEntries([
  ["Groups", nativeAppGroupDefinitionJsonType],
  ["Metadata", nativeAppMetadataCategoryDefinitionJsonType],
  ["Tags", nativeAppTagCategoryDefinitionJsonType]
].map(function([name, type2]) {
  return [name, { kind: "object", name: "AppSharedResources.Document." + name, members: [{ name, type: { kind: "array", collection: "System.Collections.Generic.IReadOnlyList`1", element: type2 } }] }];
}));

// dist/core/domains/report/native-data-report-view-draft.js
var string31 = { kind: "string" };
var dto2 = function(name, members2) {
  return {
    kind: "object",
    name: "Akmii.AIBuilder.Engine.Context." + name,
    constructorParameters: true,
    members: members2
  };
};
var nativeDataReportViewRequestJsonType = dto2("DataReportViewRequest", [
  { name: "Title", type: string31 },
  { name: "Type", type: { kind: "int32" } },
  { name: "IsDefault", type: { kind: "boolean" } },
  { name: "Requirement", type: string31 },
  { name: "LayoutId", type: string31, defaultValue: null }
]);
var nativeDataReportViewOperationJsonType = dto2("DataReportViewOperation", [
  { name: "Request", type: nativeDataReportViewRequestJsonType },
  { name: "ChildRunId", type: { kind: "int64" } },
  { name: "Result", type: nativeDataListLayoutDefinitionJsonType, defaultValue: null },
  { name: "AppliedContentHash", type: string31, defaultValue: null }
]);
var nativeDataReportViewDraftJsonType = dto2("DataReportViewDraft", [
  { name: "Operations", type: { kind: "array", element: nativeDataReportViewOperationJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" } },
  { name: "RetainedViews", type: { kind: "array", element: nativeDataListLayoutDefinitionJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" } },
  { name: "Completed", type: { kind: "boolean" }, defaultValue: false }
]);

// dist/core/domains/form/native-specialized-control-support.js
var nativeKanbanFieldJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.KanbanField",
  constructorParameters: true,
  members: ["Id", "Label", "Type"].map(function(name) {
    return { name, type: { kind: "string" } };
  })
};
var nativeGanttFieldJsonType = {
  kind: "object",
  name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.Workflow.GanttField",
  constructorParameters: true,
  members: [...["Id", "Label", "Type", "FieldId"].map(function(name) {
    return { name, type: { kind: "string" } };
  }), { name: "Multiple", type: { kind: "boolean", nullable: true } }]
};

// dist/core/domains/data-report/native-filter-planning.js
var nativeDataReportFilterContinuationStateJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportFilterPlanningTool+FilterContinuationState", constructorParameters: true, members: [
  { name: "Target", type: { kind: "string" } },
  { name: "Fields", type: { kind: "array", element: nativeDataListMetadataJsonTypes.DataListFieldMetadata, collection: "System.Collections.Generic.IReadOnlyList`1" } },
  { name: "NodeId", type: { kind: "string" }, defaultValue: null }
] };
var nativeDataReportFilterFieldJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Tools.BuiltIn.DataReport.DataReportFilterPlanningTool+DataReportFilterField", constructorParameters: true, members: [
  { name: "Metadata", type: nativeDataListMetadataJsonTypes.DataListFieldMetadata }
] };

// dist/core/domains/designer/native-workflow-designer-operation-models.js
var text26 = { kind: "string" };
var element13 = { kind: "json-element", nullable: true };
var int6 = { kind: "int32" };
var nativeDesignerObjectAddressJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Designer.DesignerObjectAddress", constructorParameters: true, members: [
  { name: "Kind", jsonName: "kind", type: text26 },
  ...[["Id", "id"], ["FormId", "formID"], ["VariableGroup", "variableGroup"]].map(function([name, jsonName]) {
    return { name, jsonName, type: text26, ignore: "null" };
  })
] };
var nativeDesignerVariableMutationJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Designer.DesignerVariableMutation", constructorParameters: true, members: [
  ...[["Operation", "operation"], ["VariableGroup", "variableGroup"], ["Id", "id"]].map(function([name, jsonName]) {
    return { name, jsonName, type: text26 };
  }),
  { name: "Value", jsonName: "value", type: element13 },
  { name: "UnsetPaths", jsonName: "unsetPaths", type: { kind: "array", element: text26, clrArray: true } }
] };
var nativeDesignerGraphValidationResultJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Designer.DesignerGraphValidationResult", constructorParameters: true, members: [
  { name: "ExecutionReady", type: { kind: "boolean", nullable: true } },
  { name: "Warnings", type: { kind: "array", element: text26, collection: "System.Collections.Generic.IReadOnlyList`1" } }
] };
var nativeDesignerChildArtifactContextJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Designer.DesignerChildArtifactContext", constructorParameters: true, members: [
  ...["AgentType", "ArtifactType", "TargetKey"].map(function(name) {
    return { name, type: text26 };
  }),
  { name: "DraftVersion", type: element13 },
  { name: "OriginalDefinition", type: { kind: "json-element" } },
  ...["FormId", "ControlType"].map(function(name) {
    return { name, type: text26 };
  }),
  { name: "ControlOnly", type: { kind: "boolean" } },
  { name: "ReplacementType", type: text26 },
  { name: "ApprovedRequest", type: text26, defaultValue: "" }
] };
var nativeWorkflowVariableDraftWarningJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Designer.WorkflowVariableDraftWarning", constructorParameters: true, members: [
  ...[["Code", "code"], ["Message", "message"], ["Path", "path"], ["VariableGroup", "variableGroup"], ["Id", "id"], ["Name", "name"], ["ListrefId", "listrefId"]].map(function([name, jsonName]) {
    return { name, jsonName, type: text26 };
  })
] };
var nativeDesignerOperationStateJsonType = { kind: "object", name: "Akmii.AIBuilder.Engine.Designer.DesignerOperationState", members: [
  { name: "SchemaVersion", type: int6, defaultValue: 2 },
  { name: "Operation", type: text26, required: true },
  { name: "Phase", type: text26, required: true },
  { name: "Target", type: nativeDesignerObjectAddressJsonType },
  ...["Requirement", "ReplacementType", "FormName"].map(function(name) {
    return { name, type: text26 };
  }),
  { name: "FormType", type: { kind: "int32", nullable: true } },
  { name: "SourceId", type: text26 },
  { name: "Child", type: nativeDesignerChildArtifactContextJsonType },
  { name: "CompletionSummary", type: text26 },
  { name: "GraphValidation", type: nativeDesignerGraphValidationResultJsonType },
  { name: "Original", type: element13 },
  { name: "Changes", type: element13 },
  { name: "Candidate", type: nativeFormulaWorkflowFrameJsonType },
  { name: "Receipt", type: element13 },
  { name: "Mutations", type: { kind: "array", element: nativeDesignerVariableMutationJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" }, defaultValue: [] },
  { name: "VariableTargets", type: { kind: "array", element: nativeDesignerObjectAddressJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" }, defaultValue: [] },
  { name: "Variables", type: element13 },
  { name: "VariableWarnings", type: { kind: "array", element: nativeWorkflowVariableDraftWarningJsonType, collection: "System.Collections.Generic.IReadOnlyList`1" }, defaultValue: [] },
  ...["Offset", "Page", "RecoveryAttempt"].map(function(name) {
    return { name, type: int6 };
  }),
  { name: "Cursors", type: { kind: "array", element: text26, collection: "System.Collections.Generic.IReadOnlyList`1" }, defaultValue: [] },
  { name: "ReadRevision", type: text26, ignore: "null" },
  { name: "RebasedControlPatch", type: { kind: "boolean" }, ignore: "default" }
] };

// dist/contracts/native-designer-client-tools.js
var NativeDesignerClientToolStatus = Object.freeze({
  Pending: 1n,
  ResultAccepted: 2n,
  OutputCommitted: 3n,
  Enqueued: 4n,
  Cancelled: 5n,
  Expired: 6n
});
var nativeDesignerClientToolBridgeMaxResultBytes = 512 * 1024;
var NativeDesignerClientToolCall = class {
  IsInternal;
  MaxResultBytes;
  EnvelopeAllowanceBytes;
  TenantId;
  PlanId;
  ChatId;
  RootRunId;
  RunId;
  RootMessageId;
  MessageId;
  EventId;
  UserId;
  CardId;
  ToolCallId;
  ToolName;
  Arguments;
  CreatedAt;
  ExpiresAt;
  Status;
  Result;
  ResultHash;
  AuditSequence;
  ReceiptLeaseOwner;
  ReceiptLeaseExpiresAt;
  Version;
  constructor(values3) {
    this.IsInternal = values3.IsInternal === void 0 ? false : values3.IsInternal;
    this.MaxResultBytes = values3.MaxResultBytes === void 0 ? null : values3.MaxResultBytes;
    this.EnvelopeAllowanceBytes = values3.EnvelopeAllowanceBytes === void 0 ? null : values3.EnvelopeAllowanceBytes;
    this.TenantId = values3.TenantId === void 0 ? 0n : values3.TenantId;
    this.PlanId = values3.PlanId === void 0 ? 0n : values3.PlanId;
    this.ChatId = values3.ChatId === void 0 ? 0n : values3.ChatId;
    this.RootRunId = values3.RootRunId === void 0 ? 0n : values3.RootRunId;
    this.RunId = values3.RunId === void 0 ? 0n : values3.RunId;
    this.RootMessageId = values3.RootMessageId === void 0 ? null : values3.RootMessageId;
    this.MessageId = values3.MessageId === void 0 ? null : values3.MessageId;
    this.EventId = values3.EventId === void 0 ? null : values3.EventId;
    this.UserId = values3.UserId === void 0 ? 0n : values3.UserId;
    this.CardId = values3.CardId === void 0 ? 0n : values3.CardId;
    this.ToolCallId = values3.ToolCallId;
    this.ToolName = values3.ToolName;
    this.Arguments = values3.Arguments === void 0 ? new NativeJsonElement() : values3.Arguments;
    this.CreatedAt = values3.CreatedAt === void 0 ? new NativeJsonDateTimeOffsetValue(0n) : values3.CreatedAt;
    this.ExpiresAt = values3.ExpiresAt === void 0 ? new NativeJsonDateTimeOffsetValue(0n) : values3.ExpiresAt;
    this.Status = values3.Status === void 0 ? NativeDesignerClientToolStatus.Pending : values3.Status;
    this.Result = values3.Result === void 0 ? null : values3.Result;
    this.ResultHash = values3.ResultHash === void 0 ? null : values3.ResultHash;
    this.AuditSequence = values3.AuditSequence === void 0 ? null : values3.AuditSequence;
    this.ReceiptLeaseOwner = values3.ReceiptLeaseOwner === void 0 ? null : values3.ReceiptLeaseOwner;
    this.ReceiptLeaseExpiresAt = values3.ReceiptLeaseExpiresAt === void 0 ? null : values3.ReceiptLeaseExpiresAt;
    this.Version = values3.Version === void 0 ? 0n : values3.Version;
  }
};
export { nativeDesignerClientToolBridgeMaxResultBytes, NativeDesignerClientToolStatus, nativeWorkflowNodeLeft, nativeWorkflowNodeTop, nativeWorkflowNodeRight, nativeWorkflowNodeBottom, nativeWorkflowNodeWidth, nativeWorkflowNodeHeight, nativeWorkflowNodeCenterX, nativeWorkflowNodeCenterY, readNativeWorkflowNodeStencil, readNativeWorkflowTaskOutcomeCondition, nativeWorkflowDefaultNodeWidth, nativeWorkflowDefaultNodeHeight, removeNativeWorkflowGraphReference, addNativeWorkflowGraphReference, createNativeWorkflowGraphReference, NativeLookupControlFieldError, nativeLookupControlAttrs, resolveNativeLookupControlSourceFields, validateNativeLookupListBindings, buildNativeControlToolContract, buildNativeTogglePanelControlToolContract, applyNativeControlToolOverrides, readNativeWorkflowNodeBuildContract, NativeDesignPlanAgentTypes, NativeServicePortalResourceConstants, NativeServicePortalDefinitionValidator, NativeDesignPlanBaselineFrame, NativeAkAgentBaselineDirectory, NativeAkAgentBaselineComponent, NativeDesignPlanBaselineContextCore, prepareKnowledgeDefinition, nativeWorkflowGatewayWidth, nativeWorkflowGatewayHeight, nativeWorkflowSupportedStencilTypes, materializeNativeWorkflowGuidFields, findNativeWorkflowDirectTaskOutcomeRoutingErrors, NativeDesignerClientToolCall };
