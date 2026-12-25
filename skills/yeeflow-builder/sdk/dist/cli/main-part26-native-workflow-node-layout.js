import "./main-part25-native-builder-tool.js";
import { nativeJsonDomTypes, nativeListObject, filterSequence, mapNativeListSequence, readNativeWorkflowNodeStencil, NativeChildRuntimeError, findNativeWorkflowDirectTaskOutcomeRoutingErrors, NativeWorkflowNodeLayoutFlowTopology, NativeWorkflowNodeLayoutGateways, NativeWorkflowNodeLayoutWrapping, NativeWorkflowNodeLayoutRejection, NativeWorkflowNodeLayoutOverlays, NativeWorkflowNodeLayoutGatewayRouting, NativeWorkflowNodeLayoutObstacleRouting, NativeWorkflowNodeLayoutReverseRouting, anyNativeListSequence, nativeWorkflowLayoutAliasOf, nativeWorkflowDefaultNodeHeight, nativeWorkflowNodeHeight, NativeJsonDomObject, NativeJsonDomValue, setNativeWorkflowNodeLayoutCoordinate, concatNativeListSequence, NativeWorkflowStructuredGatewayMergeRegion, nativeWorkflowNodeCenterX, nativeWorkflowNodeCenterY, nativeWorkflowNodeWidth, NativeJsonDomArray, nativeListEnumerable, nativeWorkflowNodeTop, materializeNativeWorkflowGuidFields } from "./main-part0.js";
import { NativeToolExecutionResult } from "./main-part23-native-tool-execution-result.js";


// dist/runtime/native-workflow-node-layout.js
var text2 = function(node) {
  return node?.getValue(nativeJsonDomTypes.string) ?? null;
};
var id = function(node) {
  return nativeListObject(nativeListObject(node).get("id")).getValue(nativeJsonDomTypes.string);
};
var sourceId = function(node) {
  return nativeListObject(nativeListObject(nativeListObject(node).get("source")).get("id")).getValue(nativeJsonDomTypes.string);
};
var targetId = function(node) {
  return nativeListObject(nativeListObject(nativeListObject(node).get("target")).get("id")).getValue(nativeJsonDomTypes.string);
};
async function arrangeNativeWorkflowGraph(graph, current, services, ensureRejectCapacity) {
  const p = services.Primitives, all = nativeListObject(graph.get("nodes")).asArray();
  const nodes = [...filterSequence(mapNativeListSequence(all, function(item) {
    return nativeListObject(item).asObject();
  }), function(node) {
    return readNativeWorkflowNodeStencil(node) !== "SequenceFlow";
  })], flows = [...filterSequence(mapNativeListSequence(all, function(item) {
    return nativeListObject(item).asObject();
  }), function(node) {
    return readNativeWorkflowNodeStencil(node) === "SequenceFlow";
  })];
  if (nodes.length === 0)
    throw new NativeChildRuntimeError("InvalidOperationException", "The workflow node graph contains no nodes.");
  const aliases = p.ToOrdinalDictionary(nativeListObject(current.State).Elements, function(pair) {
    return nativeListObject(pair[1]).Id;
  }, function(pair) {
    return pair[0];
  }, p.StringType), errors = findNativeWorkflowDirectTaskOutcomeRoutingErrors(nodes, flows, p.AsOrdinalStringReadonlyMap(aliases), services.Outcomes);
  if (errors.length > 0)
    return NativeToolExecutionResult.Reject("workflow_routing_invalid", "Workflow task outcome routing must be valid before layout.", { errors });
  const topology = new NativeWorkflowNodeLayoutFlowTopology(p, services.Outcomes), gateways = new NativeWorkflowNodeLayoutGateways(p), wrapping = new NativeWorkflowNodeLayoutWrapping(p, services.Outcomes), rejection = new NativeWorkflowNodeLayoutRejection(p, services.Outcomes), overlays = new NativeWorkflowNodeLayoutOverlays(p, services.Outcomes), gatewayRouting = new NativeWorkflowNodeLayoutGatewayRouting(p), obstacles = new NativeWorkflowNodeLayoutObstacleRouting(p), reverse = new NativeWorkflowNodeLayoutReverseRouting(p);
  const roots = [...filterSequence(nodes, function(node) {
    return readNativeWorkflowNodeStencil(node) !== "LoopBody";
  })], byId = p.ToOrdinalDictionary(roots, id, function(node) {
    return node;
  }, p.Types.Node), rejectIds = p.CreateOrdinalStringSet(mapNativeListSequence(filterSequence(flows, function(flow) {
    return topology.IsRejectEndFlow(flow, byId);
  }), targetId)), connected = p.CreateOrdinalStringSet(mapNativeListSequence(filterSequence(mapNativeListSequence(flows, function(flow) {
    return text2(flow.get("target")?.get("id") ?? null);
  }), function(value) {
    return value !== null;
  }), function(value) {
    return value;
  })), deferred = p.CreateOrdinalStringSet(filterSequence(mapNativeListSequence(filterSequence(roots, function(node) {
    return readNativeWorkflowNodeStencil(node) === "EndRejectEvent";
  }), id), function(identity2) {
    return rejectIds.Contains(identity2) || !connected.Contains(identity2);
  })), layoutNodes = [...filterSequence(roots, function(node) {
    return !deferred.Contains(id(node));
  })], layoutIds = p.CreateOrdinalStringSet(mapNativeListSequence(layoutNodes, id));
  const layoutFlows = [...filterSequence(flows, function(flow) {
    const source3 = text2(flow.get("source")?.get("id") ?? null), target2 = text2(flow.get("target")?.get("id") ?? null);
    return source3 !== null && target2 !== null && layoutIds.Contains(source3) && layoutIds.Contains(target2) && !topology.IsRejectEndFlow(flow, byId);
  })], feedback = topology.FindFeedbackFlows(layoutNodes, layoutFlows, byId, current);
  const retryGroups = filterSequence(p.GroupByString(filterSequence(feedback, function(flow) {
    return !topology.IsLoopFeedbackFlow(flow, byId);
  }), sourceId, "default"), function(group) {
    return !anyNativeListSequence(flows, function(flow) {
      return sourceId(flow) === group.Key && !p.ContainsNode(feedback, flow);
    });
  });
  const retry2 = p.ToOrdinalDictionary(retryGroups, function(group) {
    return group.Key;
  }, function(group) {
    return targetId(p.First(p.OrderBy(group, function(flow) {
      return nativeWorkflowLayoutAliasOf(current, byId.Get(targetId(flow)));
    }, "ordinal-string")));
  }, p.StringType), incoming = p.ToOrdinalDictionary(layoutNodes, id, function() {
    return 0;
  }, p.Types.Int32), outgoing = p.ToOrdinalDictionary(layoutNodes, id, function() {
    return [];
  }, p.Types.StringList);
  for (const flow of layoutFlows) {
    const source3 = sourceId(flow), target2 = targetId(flow);
    if (p.ContainsNode(feedback, flow))
      continue;
    if (byId.ContainsKey(source3) && byId.ContainsKey(target2)) {
      outgoing.Get(source3).push(target2);
      incoming.Set(target2, p.AddInt32Unchecked(incoming.Get(target2), 1));
    }
  }
  const incomingStarts = [...filterSequence(layoutNodes, function(node) {
    return readNativeWorkflowNodeStencil(node) === "StartNoneEvent" && anyNativeListSequence(layoutFlows, function(flow) {
      return text2(flow.get("target")?.get("id") ?? null) === id(node);
    });
  })];
  if (incomingStarts.length > 0) {
    const labels = [...p.OrderBy(mapNativeListSequence(incomingStarts, function(node) {
      return nativeWorkflowLayoutAliasOf(current, node);
    }), function(value) {
      return value;
    }, "ordinal-string")].join("', '");
    throw new NativeChildRuntimeError("InvalidOperationException", "StartNoneEvent node(s) '".concat(labels, "' must not have incoming SequenceFlows. Recall and resubmission are platform-native behavior and must not be modeled as a connection back to StartNoneEvent."));
  }
  const level = p.ToOrdinalDictionary(layoutNodes, id, function() {
    return 0;
  }, p.Types.Int32), queue = p.CreateStringQueue(p.OrderBy(mapNativeListSequence(filterSequence(incoming, function(pair) {
    return pair[1] === 0;
  }), function(pair) {
    return pair[0];
  }), function(value) {
    return value;
  }, "ordinal-string")), remaining = p.CloneInt32OrdinalDictionary(incoming), visited = p.CreateOrdinalStringSet();
  while (queue.Count > 0) {
    const identity2 = queue.Dequeue();
    if (!visited.Add(identity2))
      continue;
    for (const target2 of outgoing.Get(identity2)) {
      level.Set(target2, Math.max(level.Get(target2), p.AddInt32Unchecked(level.Get(identity2), 1)));
      const left = p.SubtractInt32Unchecked(remaining.Get(target2), 1);
      remaining.Set(target2, left);
      if (left === 0)
        queue.Enqueue(target2);
    }
  }
  if (visited.Count !== layoutNodes.length)
    throw new NativeChildRuntimeError("InvalidOperationException", "Workflow layout could not resolve cyclic dependencies.");
  let regions = gateways.GetStructuredGatewayRegions(layoutFlows, feedback, byId, level, retry2, current);
  const maxLevel = p.MaxInt32(p.DefaultIfEmptyInt32(level.Values), function(value) {
    return value;
  }), layerX = p.CreateInt32Dictionary(p.Types.Double);
  layerX.Set(0, 100);
  for (let index = 1; index <= maxLevel; index++) {
    const maxFanIn = p.MaxInt32(p.DefaultIfEmptyInt32(mapNativeListSequence(filterSequence(layoutNodes, function(node) {
      return level.Get(id(node)) === index;
    }), function(node) {
      return incoming.Get(id(node));
    })), function(value) {
      return value;
    }), expansion = Math.max(0, p.SubtractInt32Unchecked(maxFanIn, 2)) * 36;
    layerX.Set(index, layerX.Get(index - 1) + 280 + expansion);
  }
  const components = topology.GetOrderedComponents(layoutNodes, layoutFlows, current);
  let componentCenter = 400, previousSpan = 0;
  for (const component of components) {
    const maxNodes = p.MaxInt32(p.DefaultIfEmptyInt32Value(mapNativeListSequence(p.GroupByInt32(component, function(node) {
      return level.Get(id(node));
    }), function(group) {
      return p.CountAll(group);
    }), 1), function(value) {
      return value;
    }), span = p.SubtractInt32Unchecked(maxNodes, 1) * 180 + nativeWorkflowDefaultNodeHeight;
    if (previousSpan > 0)
      componentCenter += previousSpan / 2 + 140 + span / 2;
    for (const layer of p.OrderBy(p.GroupByInt32(component, function(node) {
      return level.Get(id(node));
    }), function(group) {
      return group.Key;
    }, "int32")) {
      let preferredY = function(node) {
        const identity2 = id(node), predecessors = [...mapNativeListSequence(filterSequence(layoutFlows, function(flow) {
          return !p.ContainsNode(feedback, flow) && targetId(flow) === identity2;
        }), function(flow) {
          return overlays.Geometry.PositionY(byId.Get(sourceId(flow)));
        })];
        return predecessors.length === 0 ? componentCenter : p.AverageDouble(predecessors, function(value) {
          return value;
        });
      };
      const ordered = [...p.ThenBy(p.OrderBy(filterSequence(layer, function(node) {
        return !retry2.ContainsKey(id(node));
      }), preferredY, "double"), function(node) {
        return nativeWorkflowLayoutAliasOf(current, node);
      }, "ordinal-string")], preferred = [...mapNativeListSequence(ordered, preferredY)], positions = [...preferred];
      for (let index = 1; index < positions.length; index++)
        positions[index] = Math.max(p.ArrayGet(positions, index), p.ArrayGet(positions, index - 1) + Math.max(180, nativeWorkflowNodeHeight(p.ArrayGet(ordered, index - 1), p) + 60));
      if (ordered.length === 0)
        continue;
      const layerIndex = layer.Key, columnX = layerX.Get(layerIndex);
      const offset = p.AverageDouble(positions, function(value) {
        return value;
      }) - p.AverageDouble(preferred, function(value) {
        return value;
      });
      for (let index = 0; index < ordered.length; index++) {
        const node = p.ArrayGet(ordered, index), position = new NativeJsonDomObject([], void 0, p.HashContext);
        position.set("x", NativeJsonDomValue.create(columnX, nativeJsonDomTypes.double, void 0, p.HashContext));
        position.set("y", NativeJsonDomValue.create(p.ArrayGet(positions, index) - offset, nativeJsonDomTypes.double, void 0, p.HashContext));
        node.set("position", position);
      }
    }
    previousSpan = span;
  }
  gateways.ApplyFanOutLaneAnchors(layoutFlows, feedback, byId, level, retry2, current, 180);
  const sequential = wrapping.TryApplySequentialBackbone(layoutNodes, layoutFlows, flows, feedback, byId, current);
  overlays.ApplyFeedbackLoopLanes(layoutNodes, feedback, byId, 180);
  let retryY = p.MinDouble(p.DefaultIfEmptyDouble(mapNativeListSequence(filterSequence(layoutNodes, function(node) {
    return !retry2.ContainsKey(id(node));
  }), function(node) {
    return overlays.Geometry.PositionY(node);
  }), 400), function(value) {
    return value;
  }) - 180;
  for (const [retryId, target2] of p.OrderBy(retry2, function(pair) {
    return nativeWorkflowLayoutAliasOf(current, byId.Get(pair[0]));
  }, "ordinal-string")) {
    const node = byId.Get(retryId), position = new NativeJsonDomObject([], void 0, p.HashContext);
    position.set("x", NativeJsonDomValue.create(nativeListObject(nativeListObject(byId.Get(target2).get("position")).get("x")).getValue(nativeJsonDomTypes.double), nativeJsonDomTypes.double, void 0, p.HashContext));
    position.set("y", NativeJsonDomValue.create(retryY, nativeJsonDomTypes.double, void 0, p.HashContext));
    node.set("position", position);
    retryY -= 180;
  }
  const corridors = sequential ? [] : p.OrderBy(filterSequence(layoutFlows, function(flow) {
    return !p.ContainsNode(feedback, flow) && !retry2.ContainsKey(targetId(flow));
  }), corridorAlias, "ordinal-string");
  for (const flow of corridors) {
    const source3 = sourceId(flow), target2 = targetId(flow);
    if (p.SubtractInt32Unchecked(level.Get(target2), level.Get(source3)) <= 1)
      continue;
    const first = byId.Get(source3), second = byId.Get(target2), sourceY = overlays.Geometry.PositionY(first);
    if (Math.abs(sourceY - overlays.Geometry.PositionY(second)) > 1)
      continue;
    const blockers = [...p.ThenBy(p.OrderBy(filterSequence(layoutNodes, function(node) {
      const identity2 = id(node);
      return level.Get(identity2) > level.Get(source3) && level.Get(identity2) < level.Get(target2) && Math.abs(overlays.Geometry.PositionY(node) - sourceY) <= 1;
    }), function(node) {
      return level.Get(id(node));
    }, "int32"), id, "ordinal-string")];
    if (blockers.length === 0)
      continue;
    const lane = overlays.FindAvailableLaneY(layoutNodes, blockers, sourceY, 180);
    for (const blocker of blockers)
      setNativeWorkflowNodeLayoutCoordinate(blocker, "y", function() {
        return lane;
      });
  }
  let slots = null, merges = [];
  if (!sequential) {
    slots = wrapping.BuildWrappedLevelSlots(layoutNodes, layoutFlows, level);
    const wrappedSlots = slots;
    const downgraded = [...filterSequence(regions, function(region) {
      return !gateways.IsStructuredGatewayRegionEligibleAfterWrapping(region, level, wrappedSlots);
    })];
    regions = [...p.ExceptGatewayRegions(regions, downgraded)];
    merges = gateways.GetStructuredGatewayMergeRegions(layoutFlows, feedback, byId, level, slots, retry2, [...concatNativeListSequence(regions, downgraded)]);
    const wrappedNodes = [...filterSequence(layoutNodes, function(node) {
      return !retry2.ContainsKey(id(node));
    })];
    wrapping.ApplyLayeredWrapping(wrappedNodes, level, slots);
    wrapping.AlignAndSeparateWrappedLanes(wrappedNodes, layoutFlows, feedback, level, slots, retry2, 180, regions, p.CreateOrdinalStringSet(mapNativeListSequence(merges, function(region) {
      return region.GatewayId;
    })), p.CreateOrdinalStringSet(mapNativeListSequence(downgraded, function(region) {
      return region.JoinId;
    })));
    gateways.AlignCrossRowGatewayMainPaths(layoutFlows, feedback, byId, level, slots, retry2);
    gateways.ApplyStructuredGatewayMergeAnchors(merges, layoutFlows, feedback, byId, level, slots, retry2);
    overlays.MoveSignalBranchesToFirstRows(nodes, flows, current);
    for (let compactionRound = 0; compactionRound < 2; compactionRound++) {
      wrapping.CompactWrappedRows(wrappedNodes, level, slots, 180);
      gateways.ApplyStructuredGatewayLaneAnchors(regions, layoutFlows, feedback, byId, level, slots, retry2, 180, current);
      gateways.ApplyStructuredGatewayMergeAnchors(merges, layoutFlows, feedback, byId, level, slots, retry2);
    }
    gateways.CompactStructuredGatewayMergeContinuations(merges, wrappedNodes, layoutFlows, feedback, byId, level, slots, retry2);
  }
  overlays.PlaceTerminalRetryNodes(layoutNodes, retry2, byId, 180, current);
  const rejectionGroups = rejection.GetRejectEndGroups(flows, byId, current);
  if (await ensureRejectCapacity(rejectionGroups.length))
    return null;
  overlays.ExpandStraightHorizontalFlowSpacingForLabels(layoutNodes, layoutFlows, byId, level);
  overlays.ApplyLoopBodyLayout(nodes, flows, current);
  const ordinaryObstacles = overlays.CollectRoutingObstacles([...concatNativeListSequence(layoutNodes, filterSequence(nodes, function(node) {
    return readNativeWorkflowNodeStencil(node) === "LoopBody";
  }))]), routingObstacles = overlays.CollectRoutingObstacles(nodes), visualRows = buildVisualRows(), channelFlows = rejection.ArrangeRejectEnds(nodes, flows, byId, current, rejectionGroups, visualRows), rejectionFlows = [...filterSequence(flows, function(flow) {
    return topology.IsRejectEndFlow(flow, byId);
  })], channelEnds = p.CreateOrdinalStringSet(mapNativeListSequence(filterSequence(flows, function(flow) {
    return channelFlows.Contains(id(flow));
  }), targetId)), protectedEnds = p.CreateOrdinalStringSet(channelEnds);
  protectedEnds.UnionWith(mapNativeListSequence(filterSequence(p.GroupByString(rejectionFlows, targetId, "ordinal"), function(group) {
    return p.CountAll(p.DistinctOrdinalString(mapNativeListSequence(group, sourceId))) > 1;
  }), function(group) {
    return group.Key;
  }));
  const routeRegions = [...p.DistinctByOrdinalString(concatNativeListSequence(merges, mapNativeListSequence(regions, function(region) {
    return new NativeWorkflowStructuredGatewayMergeRegion(region.GatewayId, region.JoinId, [...p.DistinctOrdinalString(mapNativeListSequence(region.Branches, function(branch) {
      return p.LastOrDefaultString(nativeListObject(branch).Path) ?? region.GatewayId;
    }))]);
  })), function(region) {
    return region.GatewayId;
  })];
  routeOrdinary();
  for (let clearanceAttempt = 0; clearanceAttempt < 8; clearanceAttempt++) {
    if (!overlays.ResolveTerminalConnectorClearance(nodes, layoutFlows, byId, protectedEnds))
      break;
    routeOrdinary();
  }
  const adjustments = overlays.ResolvePositionConflicts(nodes, current);
  if (adjustments.length > 0)
    routeOrdinary();
  for (const flow of filterSequence(rejectionFlows, function(flow2) {
    return channelFlows.Contains(id(flow2));
  })) {
    const source3 = byId.Get(sourceId(flow)), target2 = byId.Get(targetId(flow)), dx = nativeWorkflowNodeCenterX(target2, p) - nativeWorkflowNodeCenterX(source3, p), dy = nativeWorkflowNodeCenterY(target2, p) - nativeWorkflowNodeCenterY(source3, p);
    if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)
      continue;
    const direction = p.SignDouble(dx), channelX = nativeWorkflowNodeCenterX(source3, p) + direction * (nativeWorkflowNodeWidth(source3, p) / 2 + 36);
    const vertices = new NativeJsonDomArray(void 0, void 0, p.HashContext), first = new NativeJsonDomObject([], void 0, p.HashContext);
    first.set("x", NativeJsonDomValue.create(channelX, nativeJsonDomTypes.double, void 0, p.HashContext));
    first.set("y", NativeJsonDomValue.create(nativeWorkflowNodeCenterY(source3, p), nativeJsonDomTypes.double, void 0, p.HashContext));
    vertices.add(first);
    const second = new NativeJsonDomObject([], void 0, p.HashContext);
    second.set("x", NativeJsonDomValue.create(channelX, nativeJsonDomTypes.double, void 0, p.HashContext));
    second.set("y", NativeJsonDomValue.create(nativeWorkflowNodeCenterY(target2, p), nativeJsonDomTypes.double, void 0, p.HashContext));
    vertices.add(second);
    flow.set("vertices", vertices);
  }
  obstacles.RouteBlockedAlignedFlows(routingObstacles, rejectionFlows, byId, layoutFlows);
  obstacles.RouteBlockedCrossLaneFlows(routingObstacles, rejectionFlows, byId, layoutFlows);
  return new NativeToolExecutionResult({ direction: "left-to-right", nodeCount: nodes.length, connectionCount: flows.length, resolvedPositionConflicts: adjustments });
  function corridorAlias(flow) {
    for (const [alias, reference2] of nativeListEnumerable(nativeListObject(current.State).Elements))
      if (nativeListObject(reference2).Id === id(flow))
        return alias;
    return null;
  }
  function routeOrdinary() {
    for (const flow of flows) {
      if (flow.get("pureEdge")?.getValue(nativeJsonDomTypes.boolean) === true)
        flow.remove("vertices");
      else
        flow.set("vertices", new NativeJsonDomArray(void 0, void 0, p.HashContext));
    }
    gatewayRouting.RouteStructuredGatewayMergeFlows(routeRegions, ordinaryObstacles, layoutFlows, byId);
    gatewayRouting.RouteGatewayFanOutFlows(ordinaryObstacles, [...p.ExceptNodes(layoutFlows, feedback)], byId);
    obstacles.RouteBlockedAlignedFlows(ordinaryObstacles, layoutFlows, byId);
    obstacles.RouteBlockedCrossLaneFlows(ordinaryObstacles, layoutFlows, byId);
    reverse.RouteAlignedReverseFlows(ordinaryObstacles, layoutFlows, byId, level, retry2, current);
  }
  function buildVisualRows() {
    if (slots !== null)
      return p.ToOrdinalDictionary(layoutNodes, id, function(node) {
        return nativeListObject(slots).Get(level.Get(id(node))).Row;
      }, p.Types.Int32);
    const tops = [...p.OrderBy(p.DistinctDouble(mapNativeListSequence(layoutNodes, nativeWorkflowNodeTop)), function(value) {
      return value;
    }, "double")];
    return p.ToOrdinalDictionary(layoutNodes, id, function(node) {
      return p.ArrayFindIndexDouble(tops, function(value) {
        return Math.abs(value - nativeWorkflowNodeTop(node)) <= 1;
      });
    }, p.Types.Int32);
  }
}
async function expandNativeWorkflowRejectEndCapacity(graph, current, services, required3, loadContract) {
  const p = services.Primitives, elements = nativeListObject(nativeListObject(graph).get("nodes")).asArray(), objects = [];
  for (const item of elements)
    if (item instanceof NativeJsonDomObject)
      objects.push(item);
  const nodes = [...filterSequence(objects, function(node) {
    return readNativeWorkflowNodeStencil(node) !== "SequenceFlow";
  })], ends = [...p.OrderBy(filterSequence(nodes, function(node) {
    return readNativeWorkflowNodeStencil(node) === "EndRejectEvent";
  }), function(node) {
    return nativeWorkflowLayoutAliasOf(current, node);
  }, "ordinal-string")];
  if (required3 <= ends.length || ends.length === 0)
    return null;
  const contract3 = await loadContract(), indexed = p.CloneElementReferencesOrdinal(nativeListObject(current.State).Elements), template = p.ArrayGet(ends, 0);
  let ordinal = p.AddInt32Unchecked(ends.length, 1);
  const needed = p.SubtractInt32Unchecked(required3, ends.length);
  for (let index = 0; index < needed; index++) {
    const clone = template.deepClone().asObject(), identity2 = services.GuidPrimitives.NewGuidString();
    clone.set("id", NativeJsonDomValue.create(identity2, nativeJsonDomTypes.string, void 0, p.HashContext));
    clone.set("resourceid", NativeJsonDomValue.create(identity2, nativeJsonDomTypes.string, void 0, p.HashContext));
    clone.set("incoming", new NativeJsonDomArray(void 0, void 0, p.HashContext));
    clone.set("outgoing", new NativeJsonDomArray(void 0, void 0, p.HashContext));
    const position = new NativeJsonDomObject([], void 0, p.HashContext);
    position.set("x", NativeJsonDomValue.create(0, nativeJsonDomTypes.int32, void 0, p.HashContext));
    position.set("y", NativeJsonDomValue.create(0, nativeJsonDomTypes.int32, void 0, p.HashContext));
    clone.set("position", position);
    const properties2 = clone.get("properties");
    if (properties2 instanceof NativeJsonDomObject)
      materializeNativeWorkflowGuidFields(properties2, contract3, true, services.GuidPrimitives);
    let alias;
    do {
      alias = "auto-reject-end-" + p.FormatInt32CurrentCulture(ordinal);
      ordinal = p.AddInt32Unchecked(ordinal, 1);
    } while (indexed.ContainsKey(alias));
    elements.add(clone);
    indexed.Add(alias, p.CreateWorkflowNodeElementReference(identity2, identity2, "EndRejectEvent", null));
  }
  return p.AsContextElementReferences(indexed);
}
export { arrangeNativeWorkflowGraph, expandNativeWorkflowRejectEndCapacity };
