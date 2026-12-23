/**
 * #592 (LD4): test-only preload for the package-target.cjs Node guard tests.
 *
 * Loaded with `node --require <this file>` in a child process:
 *   - when FAILSAFE_TEST_NODE_VERSION is set (including to the empty string), it
 *     replaces process.versions.node (the property is configurable);
 *   - every module request that starts with "./" is reported on stderr as
 *     "[preload] loaded <request>", so a test can prove whether the script got
 *     past its guard to its local modules.
 *
 * Not a test file (no .test. infix); production code never reads the variable.
 */

'use strict';

const Module = require('node:module');

const versionOverride = process.env.FAILSAFE_TEST_NODE_VERSION;
if (versionOverride !== undefined) {
  Object.defineProperty(process.versions, 'node', {
    value: versionOverride,
    configurable: true,
    enumerable: true,
    writable: false,
  });
}

const originalLoad = Module._load;
Module._load = function reportRelativeLoad(request, ...rest) {
  if (typeof request === 'string' && request.startsWith('./')) {
    process.stderr.write(`[preload] loaded ${request}\n`);
  }
  return originalLoad.call(this, request, ...rest);
};
