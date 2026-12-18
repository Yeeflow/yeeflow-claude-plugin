// Local Worker representation. Map to and from the connected tool's schema at the boundary.
import { readFileSync } from 'node:fs';

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function members(items) {
  check(Array.isArray(items), 'Complete member list required');
  const result = new Map();
  for (const item of items) {
    check(item && ['User', 'Department', 'GlobalGroup'].includes(item.kind)
      && typeof item.id === 'string' && item.id.trim() === item.id && item.id.length > 0,
      'Expected a resolved user, department or global group');
    result.set(item.kind + ':' + item.id, { kind: item.kind, id: item.id });
  }
  return result;
}

function audience(mode, list) {
  check(['NotShared', 'Everyone', 'Selected'].includes(mode), 'Invalid sharing mode');
  check(mode === 'Selected' ? list.size > 0 : list.size === 0,
    'Selected needs members. To stop sharing explicitly choose NotShared.');
  return { mode, members: [...list.values()] };
}

function prepare({ current, action, members: requested = [] }) {
  const before = members(current.members);
  audience(current.mode, before);
  const change = members(requested);
  let next;
  if (action === 'Add' || action === 'Remove') {
    check(change.size > 0, 'Missing change');
    check(current.mode === 'Selected' || (current.mode === 'NotShared' && action === 'Add'),
      'Cannot express this change as a member edit. Clarify the intended audience.');
    const merged = new Map(before);
    for (const [key, member] of change) {
      if (action === 'Add') merged.set(key, member);
      else merged.delete(key);
    }
    next = audience('Selected', merged);
  } else {
    next = audience(action, change);
  }
  const unchanged = current.mode === next.mode && before.size === next.members.length
    && next.members.every(member => before.has(member.kind + ':' + member.id));
  return { unchanged, next };
}

process.stdout.write(JSON.stringify(prepare(JSON.parse(readFileSync(0, 'utf8')))));
