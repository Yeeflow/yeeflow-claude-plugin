import "./main-part11-native-form.js";
import { checkIdentity, currentAttempt, same26, requireListTarget, asJson3 } from "./main-part6.js";
import { requireValue, registeredTool, object, exact } from "./main-part0.js";
import { privateDirectory, LocalWriter, readPrivate, errorCode, atomicReplace } from "./main-part7.js";
import { restoreResourceSnapshot } from "./main-part4.js";
import { contentHash } from "./main-part2.js";
import { parseMcpBody, decodeNotification } from "./main-part1.js";


// dist/runtime/notification-baseline-read.js
import { join as join8 } from "node:path";
import { randomUUID as randomUUID6 } from "node:crypto";
var NotificationBaselineReader = class {
  directory;
  identity;
  parentStore;
  writeFault;
  constructor(directory, identity2, parentStore, writeFault) {
    this.directory = directory;
    this.identity = identity2;
    this.parentStore = parentStore;
    this.writeFault = writeFault;
    checkIdentity(identity2);
  }
  async guard(create, acceptLate = false) {
    const run = await this.parentStore.loadRun(this.identity.runId), step = run.steps.find(function(s) {
      return s.definition.stepKey === create.stepKey;
    }), current = step && currentAttempt(step), r = current?.result;
    requireValue(same26(run.identity, this.identity) && step?.definition.objectKind === "Notification" && step.definition.operation === "Create" && current?.attempt === create.attempt && current.state === "Succeeded" && r?.status === "Succeeded" && r.actualStatus === 0 && r.receipt?.kind === "McpList" && r.receipt.Kind === "Notification" && r.receipt.ListId === create.listId && same26(r.receipt.ObjectIds, [create.notificationId]) && current.fileAction?.actionRef === create.actionRef && current.prepared?.request?.requestHash === create.requestHash, "NotificationNotReceiptConfirmed", "create");
    requireValue(acceptLate || !run.cancelled, "RunCancelled", "identity");
    return requireListTarget(step.definition.target);
  }
  async locked(work) {
    const root = await privateDirectory(this.directory), writer = new LocalWriter(root);
    return writer.withWriter(function() {
      return work(join8(root, "baseline-read.json"));
    });
  }
  async prepare(create, target2, source3) {
    var _this = this;
    const parentTarget = await this.guard(create);
    requireValue(same26(target2, parentTarget), "NotificationBaselineIdentityMismatch", "target");
    requireValue(create.proof === "WriteAcknowledged" && create.listId === target2.listId && create.notificationId === target2.objectId && target2.listType === 1, "NotificationNotReceiptConfirmed", "create");
    await restoreResourceSnapshot(source3.ref, { releaseDirectory: source3.releaseDirectory }, source3.profileRoot);
    return this.locked(async function(path) {
      try {
        await readPrivate(path);
        requireValue(false, "BaselineReadAlreadyExists", "read");
      } catch (e) {
        if (errorCode(e) !== "ENOENT")
          throw e;
      }
      const action = {
        kind: "Read",
        stepKey: "read-t14-notification-baseline",
        actionRef: randomUUID6(),
        identity: _this.identity,
        target: target2,
        create,
        source: source3,
        arguments: { applicationId: target2.applicationId, listId: target2.listId, kind: "Notification", objectId: create.notificationId }
      };
      const state2 = { action, phase: "Prepared", dispatched: false, actionHash: contentHash(asJson3(action)) };
      await atomicReplace(path, JSON.stringify(state2), _this.writeFault);
      return state2;
    });
  }
  validate(state2, create, target2) {
    requireValue(same26(state2.action.identity, this.identity) && same26(state2.action.create, create) && state2.action.stepKey === "read-t14-notification-baseline" && state2.action.kind === "Read" && state2.actionHash === contentHash(asJson3(state2.action)) && state2.action.arguments.kind === "Notification" && state2.action.arguments.objectId === create.notificationId && requireListTarget(state2.action.target).objectId === create.notificationId, "NotificationBaselineActionMismatch", "action");
    requireValue(same26(requireListTarget(state2.action.target), target2) && same26(state2.action.arguments, { applicationId: target2.applicationId, listId: target2.listId, kind: "Notification", objectId: target2.objectId }), "NotificationBaselineIdentityMismatch", "target");
  }
  async dispatch(create) {
    var _this = this;
    const target2 = await this.guard(create);
    return this.locked(async function(path) {
      const state2 = JSON.parse(await readPrivate(path));
      _this.validate(state2, create, target2);
      requireValue(state2.phase === "Prepared" && !state2.dispatched, "BaselineReadReplayForbidden", "phase");
      await restoreResourceSnapshot(state2.action.source.ref, { releaseDirectory: state2.action.source.releaseDirectory }, state2.action.source.profileRoot);
      state2.phase = "Submitting";
      state2.dispatched = true;
      await atomicReplace(path, JSON.stringify(state2), _this.writeFault);
      return { action: state2.action, registeredToolName: registeredTool("appbuilder_list_object_get"), arguments: state2.action.arguments };
    });
  }
  async accept(create, action, response3) {
    var _this = this;
    const target2 = await this.guard(create, true);
    return this.locked(async function(path) {
      const state2 = JSON.parse(await readPrivate(path));
      _this.validate(state2, create, target2);
      requireValue(same26(action, state2.action) && state2.dispatched && ["Submitting", "Unknown"].includes(state2.phase), "NotificationBaselineActionMismatch", "action");
      try {
        const body = object(parseMcpBody(response3), "response");
        requireValue(body.Status === 0, "NotificationBaselineUnavailable", "Status");
        const data3 = exact(body.Data, ["Notification"], ["Layout", "WorkflowBundle", "PublicForm"], "Data");
        requireValue(["Layout", "WorkflowBundle", "PublicForm"].every(function(k) {
          return data3[k] === void 0 || data3[k] === null;
        }), "UnexpectedBaselineObject", "Data");
        const wire = object(data3.Notification, "Notification"), definition = decodeNotification(wire, requireListTarget(state2.action.target));
        state2.baseline = { wire, definition, responseHash: contentHash(asJson3(response3)) };
        state2.phase = "Succeeded";
      } catch {
        state2.phase = "Unknown";
      }
      await atomicReplace(path, JSON.stringify(state2), _this.writeFault);
      return state2;
    });
  }
  async confirmed(create) {
    var _this = this;
    const target2 = await this.guard(create, true);
    return this.locked(async function(path) {
      const state2 = JSON.parse(await readPrivate(path));
      _this.validate(state2, create, target2);
      await restoreResourceSnapshot(state2.action.source.ref, { releaseDirectory: state2.action.source.releaseDirectory }, state2.action.source.profileRoot);
      requireValue(state2.phase === "Succeeded" && state2.dispatched && state2.baseline && same26(decodeNotification(state2.baseline.wire, requireListTarget(state2.action.target)), state2.baseline.definition), "IncompleteNotificationBaseline", "baseline");
      return { ...state2.baseline, action: state2.action, proof: "McpReadCompleteBaseline" };
    });
  }
};
export { NotificationBaselineReader };
