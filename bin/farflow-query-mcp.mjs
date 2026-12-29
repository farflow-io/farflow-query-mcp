#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { accessSync, constants, existsSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join, delimiter } from 'node:path';

const rawArgs = process.argv.slice(2);

if (rawArgs.includes('--help') || rawArgs.includes('-h')) {
  process.stdout.write(`@farflow/query-mcp — Safe local MCP launcher for Farflow Query

Usage:
  npx -y @farflow/query-mcp [options]

Options forwarded to Farflow Query --mcp:
  --connection <name-or-id>   Restrict access to saved connection(s)
  --file <path>               Expose local SQLite/DuckDB/Parquet/CSV/JSON file
  --redact-pii                Mask password/token/secret/SSN/card columns
  --timeout <seconds>         Query timeout (default 30, range 1–300)
  --max-rows <N>              Max rows per query (default 100, range 1–1000)
  --allow-writes              Enable execute on non-production connections
  --allow-production-writes   Second opt-in for production-tagged connections

Launcher flags:
  --print-binary              Print resolved native Farflow Query binary path and exit
  --help, -h                  Show this help

Environment:
  FARFLOW_QUERY_BIN           Override path to the Farflow Query executable
`);
  process.exit(0);
}

function isExecutable(p) {
  if (!p) return false;
  try {
    accessSync(p, platform() === 'win32' ? constants.F_OK : constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function findInPath(names) {
  const pathEnv = process.env.PATH ?? '';
  for (const dir of pathEnv.split(delimiter)) {
    if (!dir) continue;
    for (const name of names) {
      const candidate = join(dir, name);
      if (isExecutable(candidate)) return candidate;
    }
  }
  return null;
}

export function resolveBinary() {
  const envBin = process.env.FARFLOW_QUERY_BIN;
  if (envBin && isExecutable(envBin)) return envBin;

  const os = platform();
  if (os === 'win32') {
    const inPath = findInPath(['farflow-query.exe', 'FarflowQuery.exe', 'farflow-query.cmd']);
    if (inPath) return inPath;
    const local = process.env.LOCALAPPDATA ?? '';
    const programFiles = process.env.ProgramFiles ?? 'C:\\Program Files';
    const candidates = [
      join(local, 'Programs', 'Farflow Query', 'FarflowQuery.exe'),
      join(programFiles, 'Farflow Query', 'FarflowQuery.exe'),
      join(homedir(), 'scoop', 'shims', 'farflow-query.exe'),
      join(homedir(), 'scoop', 'apps', 'farflow-query', 'current', 'FarflowQuery.exe'),
    ];
    return candidates.find(existsSync) ?? null;
  }

  const inPath = findInPath(['farflow-query']);
  if (inPath) return inPath;

  if (os === 'darwin') {
    const candidates = [
      '/Applications/Farflow Query.app/Contents/MacOS/Farflow Query',
      join(homedir(), 'Applications', 'Farflow Query.app', 'Contents', 'MacOS', 'Farflow Query'),
      '/usr/local/bin/farflow-query',
      join(homedir(), '.local', 'bin', 'farflow-query'),
    ];
    return candidates.find(isExecutable) ?? null;
  }

  const linuxCandidates = [
    join(homedir(), '.local', 'bin', 'farflow-query'),
    '/usr/local/bin/farflow-query',
    '/usr/bin/farflow-query',
    '/opt/farflow-query/farflow-query',
  ];
  return linuxCandidates.find(isExecutable) ?? null;
}

const bin = resolveBinary();
if (rawArgs.includes('--print-binary')) {
  if (!bin) {
    process.stderr.write('Farflow Query binary not found.\n');
    process.exit(1);
  }
  process.stdout.write(`${bin}\n`);
  process.exit(0);
}

if (!bin) {
  process.stderr.write(
    [
      'Farflow Query desktop app was not found on this machine.',
      'Install it from https://farflow.io/query/#download (macOS, Windows, or Linux),',
      'or set FARFLOW_QUERY_BIN=/path/to/farflow-query.',
      'On macOS you can also run File → MCP Server Setup… → Install CLI.',
    ].join('\n') + '\n',
  );
  process.exit(1);
}

const forwarded = rawArgs.includes('--mcp') ? rawArgs : ['--mcp', ...rawArgs];
const child = spawn(bin, forwarded, { stdio: 'inherit' });

for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(sig, () => {
    try { child.kill(sig); } catch {}
  });
}

child.on('error', (err) => {
  process.stderr.write(`Failed to launch Farflow Query (${bin}): ${err.message}\n`);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
