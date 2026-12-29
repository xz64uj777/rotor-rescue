#!/usr/bin/env node
// Publish workspace edits, including large files, to GitHub main as one
// normal commit. Uses a temporary clone + git push, so there is no size limit.
//
//   node scripts/publish.mjs --dry-run [files...]
//   node scripts/publish.mjs "Commit message" [files...]
//
// Without files, every local file that differs from GitHub main is published.
// Token: save a GitHub fine-grained token (Contents: read and write for
// xz64uj777/rotor-rescue) as project secret ROTOR_RESCUE_TOKEN.
// GH_TOKEN and GITHUB_TOKEN also work. Dry run needs no token (public repo).

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const remote = process.env.ROTOR_RESCUE_REMOTE || 'https://github.com/xz64uj777/rotor-rescue.git';
const branch = process.env.ROTOR_RESCUE_BRANCH || 'main';
const sourceRoot = path.resolve(
  process.env.ROTOR_RESCUE_SOURCE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
);
const repoUrl = 'https://github.com/xz64uj777/rotor-rescue';
const author = { name: 'xz64uj777', email: 'xz64uj777@gmail.com' };

function usage() {
  console.log(`Usage:
  node scripts/publish.mjs --dry-run [files...]
  node scripts/publish.mjs "Commit message" [files...]

Publishes the given local files, or all changed local files when none are
given, to ${branch} as one normal commit. Large files are sent by git push
from a temporary clone.

Token: set ROTOR_RESCUE_TOKEN (or GH_TOKEN / GITHUB_TOKEN). Use a GitHub
token with Contents: read and write for ${repoUrl}.`);
}

function fail(message) {
  throw new Error(message);
}

function parseArgs(argv) {
  const opts = { dryRun: false, message: '', files: [] };
  const positional = [];
  for (const arg of argv) {
    if (arg === '--dry-run' || arg === '-n') opts.dryRun = true;
    else if (arg === '--help' || arg === '-h') {
      usage();
      process.exit(0);
    } else if (arg !== '--') positional.push(arg);
  }
  if (opts.dryRun) {
    opts.files = positional;
  } else {
    opts.message = positional.shift() || '';
    opts.files = positional;
    if (!opts.message) fail('Missing commit message. Example: node scripts/publish.mjs "Update flight HUD"');
  }
  return opts;
}

function run(args, cwd, env = {}) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
  if (result.error) fail(`Cannot run git: ${result.error.message}`);
  if (result.status !== 0) {
    const detail = (result.stderr || result.stdout || '').trim();
    fail(`git ${args[0]} failed${detail ? `:\n${detail}` : ''}`);
  }
  return (result.stdout || '').trim();
}

function listLocalFiles(only) {
  if (only.length) {
    return [...new Set(only.map((file) => {
      const rel = file.replace(/\\/g, '/').replace(/^\.\//, '');
      const abs = path.resolve(sourceRoot, rel);
      if (!abs.startsWith(sourceRoot + path.sep)) fail(`Path is outside the project: ${file}`);
      const info = fs.statSync(abs, { throwIfNoEntry: false });
      if (!info || !info.isFile()) fail(`File not found in the workspace: ${file}`);
      return path.relative(sourceRoot, abs).split(path.sep).join('/');
    }))];
  }
  const files = [];
  const skip = new Set(['.git', 'node_modules', '.DS_Store', 'Thumbs.db']);
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (entry.isFile()) files.push(path.relative(sourceRoot, abs).split(path.sep).join('/'));
    }
  };
  walk(sourceRoot);
  return files.sort();
}

function readFileOrNull(file) {
  try {
    return fs.readFileSync(file);
  } catch {
    return null;
  }
}

function authEnv(token) {
  if (!token || !/^https:\/\/github\.com\//i.test(remote)) return {};
  const basic = Buffer.from(`x-access-token:${token}`).toString('base64');
  return {
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
    GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${basic}`
  };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const token = (process.env.ROTOR_RESCUE_TOKEN || process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '').trim();
  const needsToken = /^https?:\/\//i.test(remote);
  if (!opts.dryRun && needsToken && !token) {
    fail(`No GitHub token found. Save a GitHub token with Contents: read and write for ${repoUrl} as project secret ROTOR_RESCUE_TOKEN, then run this command again.`);
  }
  const gitEnv = authEnv(token);
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rotor-publish-'));
  try {
    run(['clone', '--quiet', '--single-branch', '--branch', branch, remote, temp], undefined, gitEnv);

    const changed = listLocalFiles(opts.files).filter((rel) => {
      const local = fs.readFileSync(path.join(sourceRoot, rel));
      const old = readFileOrNull(path.join(temp, rel));
      return !old || !local.equals(old);
    });
    const count = `${changed.length} file${changed.length === 1 ? '' : 's'}`;

    if (changed.length === 0) {
      console.log(`No local changes to publish to ${branch}.`);
      return;
    }
    if (opts.dryRun) {
      console.log(`Would publish ${count} to ${branch}:`);
      for (const rel of changed) console.log(`  ${rel}`);
      return;
    }

    for (const rel of changed) {
      const from = path.join(sourceRoot, rel);
      const to = path.join(temp, rel);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
      fs.chmodSync(to, fs.statSync(from).mode & 0o777);
    }
    run(['add', '--', ...changed], temp);
    run(['-c', 'commit.gpgsign=false', 'commit', '--quiet', '-m', opts.message], temp, {
      GIT_AUTHOR_NAME: author.name,
      GIT_AUTHOR_EMAIL: author.email,
      GIT_COMMITTER_NAME: author.name,
      GIT_COMMITTER_EMAIL: author.email
    });
    run(['push', '--quiet', 'origin', `HEAD:${branch}`], temp, gitEnv);

    const sha = run(['rev-parse', 'HEAD'], temp);
    console.log(`Published ${count} to ${branch} in ${sha}:`);
    for (const rel of changed) console.log(`  ${rel}`);
    console.log(`${repoUrl}/commit/${sha}`);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
