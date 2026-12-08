import { execFileSync } from 'node:child_process';

/* `npm pack --dry-run --json` changed shape between npm 10 and 11: older npm
   prints an array, newer npm prints an object keyed by package name. Both are
   normalised here so the tests read the same fields either way. */
export function packDryRun(cwd) {
  const out = execFileSync('npm', ['pack', '--dry-run', '--json'], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const parsed = JSON.parse(out);
  const [packed] = Array.isArray(parsed) ? parsed : Object.values(parsed);
  if (!packed || typeof packed.size !== 'number' || typeof packed.unpackedSize !== 'number' || !Array.isArray(packed.files)) {
    throw new Error(`npm pack --json gave an unexpected shape: ${out.slice(0, 200)}`);
  }
  return packed;
}
