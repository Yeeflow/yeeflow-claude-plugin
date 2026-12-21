// Included in the Claude Chat Builder Skill. No global plugin variable or runtime dependency.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir, lstat, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename, resolve, join, dirname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export async function skillFiles(root, prefix = '') {
  const files = [];
  for (const name of (await readdir(join(root, prefix))).sort()) {
    const relative = prefix + name, stat = await lstat(join(root, relative));
    assert.ok(!stat.isSymbolicLink(), 'ChatSkillPackageMismatch');
    if (stat.isDirectory()) files.push(...await skillFiles(root, relative + '/'));
    else { assert.ok(stat.isFile(), 'ChatSkillPackageMismatch'); files.push(relative); }
  }
  return files.sort();
}
export async function inspectSkill(root) {
  root = resolve(root);
  assert.equal(await realpath(root), root, 'ChatSkillPackageMismatch');
  const lock = JSON.parse(await readFile(join(root, 'skill.lock.json')));
  assert.equal(lock.formatVersion, 'claude-chat-skill-1.0', 'ChatSkillPackageMismatch');
  assert.deepEqual(await skillFiles(root), [...lock.files.map(file => file.path), 'skill.lock.json'].sort(), 'ChatSkillPackageMismatch');
  for (const file of lock.files) {
    assert.ok(typeof file.path === 'string' && file.path.split('/').every(p => p && p !== '.' && p !== '..')
      && !/[\\\x00-\x1f:%?#]/.test(file.path), 'ChatSkillPackageMismatch');
    const bytes = await readFile(join(root, file.path));
    assert.equal(bytes.length, file.length, 'ChatSkillPackageMismatch');
    assert.equal(digest(bytes), file.sha256, 'ChatSkillPackageMismatch');
  }
  const manifestPath = join(root, 'sdk/release.manifest.json');
  let bytes = await readFile(manifestPath);
  const index = JSON.parse(bytes);
  if (Object.hasOwn(index, 'resourceParts')) {
    const { resourceParts: count, sha256, ...published } = index;
    assert.ok(Number.isInteger(count) && count >= 2 && count <= 128, 'ChatSkillPackageMismatch');
    bytes = Buffer.concat(await Promise.all(Array.from({ length: count }, (_, i) =>
      readFile(manifestPath + '.' + String(i + 1).padStart(3, '0') + '.txt'))));
    assert.equal(digest(bytes), sha256, 'ChatSkillPackageMismatch');
    const { source, ...expected } = JSON.parse(bytes);
    assert.deepEqual(published, expected, 'ChatSkillPackageMismatch');
  }
  assert.equal(digest(bytes), lock.manifestSha256, 'ChatSkillPackageMismatch');
  const manifest = JSON.parse(bytes);
  assert.equal(manifest.pluginVersion, lock.version, 'ChatSkillPackageMismatch');
  assert.equal(manifest.environment, lock.environment, 'ChatSkillPackageMismatch');
  assert.equal(manifest.host, 'claude', 'ChatSkillPackageMismatch');
  return { version: lock.version, environment: lock.environment, skillName: lock.skillName, manifestSha256: lock.manifestSha256 };
}
export async function runSkill(argv, root = dirname(fileURLToPath(import.meta.url))) {
  assert.ok(Number(process.versions.node.split('.')[0]) >= 22, 'ChatSkillNodeRequired');
  await inspectSkill(root);
  const at = argv.indexOf('--project-root');
  assert.ok(at >= 0 && argv[at + 1], 'ChatSkillProjectRequired');
  const project = await realpath(resolve(argv[at + 1])).catch(error => {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') throw Error('ChatSkillProjectRequired');
    throw error;
  });
  const installed = await realpath(root);
  const parent = dirname(installed), plugin = dirname(parent);
  const packageRoot = basename(parent) === 'skills' && existsSync(join(plugin, '.claude-plugin/plugin.json')) ? plugin : installed;
  assert.ok(project !== packageRoot && !project.startsWith(packageRoot + sep), 'ChatSkillProjectInsidePackage');
  assert.ok((await lstat(project)).isDirectory(), 'ChatSkillProjectRequired');
  const { main } = await import(pathToFileURL(join(installed, 'sdk/dist/cli/main.js')).href);
  return main([...argv.slice(0, at + 1), project, ...argv.slice(at + 2)]);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { process.exitCode = await runSkill(process.argv.slice(2)); }
  catch (error) {
    const codes = ['ChatSkillPackageMismatch', 'ChatSkillNodeRequired', 'ChatSkillProjectRequired', 'ChatSkillProjectInsidePackage'];
    const code = codes.find(value => error.message?.startsWith(value))
      ?? (error.code === 'ENOENT' ? 'ChatSkillPackageMismatch' : 'ChatSkillStartupFailed');
    process.stdout.write(JSON.stringify({ status: 'Failed', error: { code }, retryDisposition: 'none' }) + '\n');
    process.exitCode = 1;
  }
}
