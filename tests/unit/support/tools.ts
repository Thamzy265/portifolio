import { spawnSync } from 'node:child_process';

// Tests that drive ffmpeg/ffprobe need the binaries. Where they are missing the test is
// skipped with a visible warning, except when CI is set: a pipeline that silently skips
// the codec locks would let a bad clip through, so there it fails.
export function toolAvailable(name: 'ffmpeg' | 'ffprobe'): boolean {
  if (spawnSync(name, ['-version']).status === 0) return true;
  if (process.env.CI) {
    throw new Error(`${name} is not installed but CI is set: the avatar clip tests must not be skipped on CI`);
  }
  process.stderr.write(`\nWARNING: ${name} is not installed, so its avatar clip tests are SKIPPED. Install ffmpeg to run them.\n`);
  return false;
}
