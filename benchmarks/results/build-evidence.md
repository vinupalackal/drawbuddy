# Local build and execution evidence

The retained local toolchain is Node.js 26.13.0, npm 11.20.0, Python 3.14.2 and OpenSpec 2.3.0. Both builds use benchmark-only lockfiles. These are local verification builds using available stable packages; the planned React 19.2.7/Flutter 3.50.0 execution pins remain unverified. No measurements from different builds are pooled.

| Evidence | Result | Details |
| --- | --- | --- |
| A production build | PASS | React and React DOM 19.3.1, TypeScript 5.9.3, Vite 8.3.4. Native Canvas 2D configured. TypeScript check and production bundle succeeded. |
| B1 production build | PASS | Flutter 3.47.9, Dart 3.13.7, engine 89c39edfdfae2949f6806e4a315c0c08522238b7. Release dart2js and self-served CanvasKit assets. Compiler dry-run for Wasm passed; B2 was not built or executed. Missing optional Cupertino font diagnostic was retained. |
| Shared unit checks | PASS | Three Node tests, covering logical backup fidelity, malformed/oversized rejection and rejection before storage for a session without the writer lock. No live browser storage claim. |
| Fixture integrity | PASS | Independent Python generator runs produced byte-identical fixture files and the checked manifest. Four drawing tiers and coordinate bounds checked. |
| Browser launch | BLOCKED | Playwright 1.64.1's cached headless Chromium failed macOS Mach rendezvous registration with permission denied. No interactive or physical target-browser coverage. |
| Loopback serving | BLOCKED | The execution sandbox returned operation not permitted when binding 127.0.0.1:8765. Safari is installed on the host but no benchmark session was established. |
| Browser integration and comparison | NOT_RUN | No browser startup, rendering comparison, accessibility, saved-revision commit, offline or equivalence result produced. |
| Comparative performance | NOT_RUN | Zero measured repetitions for every pair. No FPS, latency, startup, autosave or resource-use estimates reported as benchmark results. |

Provisioning attempts retained: registry DNS lookup failed; initial cached npm install failed, then installation from a writable isolated copy of the cache succeeded. Offline npm audit reported zero vulnerabilities from available local data; a current registry audit remains unverified. Flutter's system SDK failed a write check, so the installed SDK was cloned into temporary writable storage and run with isolated configuration/cache and analytics suppression. The first web compilation rejected JS interop tear-offs; wrappers fixed those errors and the next release build passed. No system toolchain files were updated intentionally.
