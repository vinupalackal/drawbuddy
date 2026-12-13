# Draw Buddy GitHub Projects synchronization

Run from the repository root in normal macOS Terminal with Node.js and an authenticated GitHub CLI. The utility targets `vinupalackal/drawbuddy` and **Draw Buddy — Product Development**. The [manifest](backlog.json) describes work for the public issue tracker. OpenSpec remains the acceptance authority.

```bash
node tools/github/sync_project.mjs validate
node tools/github/sync_project.mjs preflight
node tools/github/sync_project.mjs dry-run
node tools/github/sync_project.mjs apply
node tools/github/sync_project.mjs verify
```

`validate` works offline. `preflight`, `dry-run` and `verify` are read-only. Dry run lists planned operations and field conflicts. Apply creates or reuses issues, labels, fields and project items, links the repository, prefers private project visibility, and reads back the final state. Verify checks current state without repairs. Reports print their unique local directory. Use `--output /path/to/report-root` to place reports elsewhere. Keep the default `tools/github/results/` local. Never publish raw diagnostics without review.

## Authorization and safe retries

Preflight checks DNS, HTTPS, GitHub identity, repository role, Projects listing access and, when a matching board exists, its edit role. For classic credentials, the expected scopes are `project` and `public_repo` for this public repository, or `repo` where applicable. If the API omits scope headers, a successful read does not establish baseline issue-write or project-create token authorization. GitHub's exact write error is recorded if a mutation fails.

Run one apply at a time. If apply fails, read its `report.json`, resolve the failure and rerun apply. Every successful operation is checkpointed locally, and the next apply starts by reconciling remote state again. If a process was interrupted while holding `.apply-lock`, confirm it exited before removing the empty lock directory with `rmdir tools/github/.apply-lock`. The lock coordinates this checkout only. Avoid applying from a second machine at the same time.

The script reconciles issues by their stable body marker or a matching bracketed tracking ID in the title. Exact-title matches without an ID require manual review. Add `<!-- drawbuddy-tracking: TRACKING-ID -->` to the intended issue after confirming ownership. Duplicate matches stop the run. Existing issue prose and labels outside the managed scope stay intact, and issue states are never changed. Reconcile a closed/open state discrepancy only with canonical evidence and explicit authorization.

The utility creates missing custom fields. It attempts to extend single-select options only on an empty project and only when the live schema advertises the update mutation. When a populated or incompatible field needs repair, open the project settings and add the listed options while preserving existing items and option identities, then rerun apply. Avoid replacing or renaming fields without reconciling their existing values. Changes to board views remain manual in the GitHub UI. Use the Status grouping for Development Board, Priority sort for Priority Backlog, Workstream or Platform filters for Native Acceptance, Web and Android and AI Engine, Status=Blocked for Blocked Tasks, Acceptance for Acceptance Review and a roadmap layout for Release Roadmap.

Only a consistent remote readback emits `tracking-index.json`. It contains the remote issue, project, and item IDs with actual field values. Neither offline validation nor a mocked test is remote evidence.

## Recover a partial apply

Start with `dry-run` to read remote state and inspect planned changes. Run `apply` to reconcile, then `verify` for independent readback. Successful issue and project-item IDs are recorded even when later fields fail. Each remote operation is checkpointed before execution and after its outcome, using an atomic local report replacement.

When a transient error leaves a mutation outcome unknown, the runner reads the matching remote object before any retry. If the desired state is present, it records recovery and continues without replay. Only bounded, idempotent writes may be replayed after readback. Create and add operations never replay within the failed run. If their outcome remains unknown, use the report to confirm the matching object is visible or the original request did not commit before the next apply. Authorization, rate-limit and invalid mutation responses stop without automatic retry. Reports retain the mutation name, target IDs and sanitized request diagnostics.

## Expanded roadmap

The manifest pins Project #2 and the two previously verified issues, #1 and #2. Apply stops before mutations if a pinned identity fails to reconcile. The expansion adds 14 repository milestones without setting dates and assigns issues to their milestone. Existing milestone dates and unrelated issues are preserved. A closed matching milestone is reported for owner review.

Delivery tickets link to their parent issue by its verified number. Umbrella issues list child tracking IDs. These are explicit managed references, so the utility does not depend on the GitHub sub-issues API. The [coverage matrix](coverage.md) maps canonical requirements, tasks and acceptance scenarios to tracking items and documents the grouped-to-detailed mapping. Proposed and deferred issues record roadmap intent without authorizing implementation.

## Configure priority colors and views

From the workspace root, use the priority-only mode after reviewing its dry-run report. This mode requires all tracked issues and project items to exist. It changes existing priority labels and project priority values, with no ticket or field creation. The manifest fixes the expected distribution at P0 7, P1 55, P2 43 and P3 15.

```bash
node tools/github/sync_project.mjs dry-run --priorities-only
node tools/github/sync_project.mjs apply --priorities-only
node tools/github/sync_project.mjs verify --priorities-only
```

The report inventories existing views, option IDs, label colors and per-issue priority drift. The runner sends option IDs with a field update, reads them back, and stops if the live schema cannot preserve them. If this happens, open **Project settings → Fields → Priority**, edit each existing option in place, and drag the options into P0, P1, P2, P3 order. Do not delete options to recolor them. Use the colors and descriptions in [the manifest](backlog.json).

The runner can create missing views through the user-owned Projects REST endpoint when the credential supports that operation. It preserves all existing view identities. If the endpoint is unavailable, or an existing view needs a grouping or filter change, open [Project #2](https://github.com/users/vinupalackal/projects/2), select the existing view or add a view only if absent, configure it below, then choose **Save changes**. For board columns, choose **View → Column field**.

| View | Layout | Configuration |
| --- | --- | --- |
| Priority Board | Board | Column field **Priority** in P0–P3 order |
| Development Board | Board | Preserve the existing **Status** columns |
| Product Roadmap | Roadmap | Use existing milestone or approved date fields where available. Leave unknown dates blank |
| Critical Tasks | Table | Filter `priority:P0` |
| AI Development | Table | Filter `workstream:"AI Foundation","AI Implementation"` |
| Blocked Tasks | Table | Filter `status:Blocked` |
| Completed Tasks | Table | Filter `status:Done` |

See [GitHub's view management guide](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/managing-your-views) and [board layout guide](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout).

## Reconcile the managed test and evidence checklists

Use this narrow synchronization mode to update existing issue checklists without editing project items, milestones, labels, issue states, or historical evidence. It requires existing managed issue bodies and preserves checked items whose wording is unchanged. The completed approval record keeps its historical acceptance.

```bash
node tools/github/sync_project.mjs validate --checklists-only
node tools/github/sync_project.mjs dry-run --checklists-only
node tools/github/sync_project.mjs apply --checklists-only
node tools/github/sync_project.mjs verify --checklists-only
```

Every manifest item has a verification profile. Implementation checklists cover test development and execution, platform acceptance and regression evidence. Exploration, research, approval, documentation, environment, acceptance and rollup items use checks appropriate to the deliverable. Ticket checklists complement the existing acceptance criteria. See the [repository procedure](../../docs/testing/strategy.md#feature-delivery-and-acceptance).

## Synchronize a single ticket

Record a public-safe intent file under [pending](pending) before synchronizing. Choose the existing tracking ID or issue number. A targeted run updates only the issue body and its existing Project Status and Acceptance options. A reviewed Done intent additionally updates the managed checklist, posts one completion summary and closes with the Completed reason. Where applicable it records accepted child counts on the existing parent. It preserves issue and project identities and does not close milestones.

For NA-N15:

```bash
node tools/github/sync_project.mjs validate --ticket NA-N15 --intent tools/github/pending/NA-N15.json
node tools/github/sync_project.mjs dry-run --ticket NA-N15 --intent tools/github/pending/NA-N15.json
node tools/github/sync_project.mjs apply --ticket NA-N15 --intent tools/github/pending/NA-N15.json
node tools/github/sync_project.mjs verify --ticket 1 --intent tools/github/pending/NA-N15.json
```

The current intent records Blocked, preserves the historical FAIL verdict and keeps issue #1 open. Use `In Progress` when authorized work starts and `In Review` with `implementationComplete: true` once implementation is complete and acceptance is pending. Use `Blocked` with an explicit blocker when a prerequisite prevents progress.

For a Done intent, set `implementationComplete: true`, `acceptance: "PASS"`, and provide a `completion` object containing `criteriaPassed`, `runtimeEvidenceReviewed`, `files`, `requirements`, `testCases`, `executedTests`, `counts` with PASS/FAIL/BLOCKED/NOT_RUN, `regression`, `platforms` and `limitations`. Count applicable required tests. Review evidence and mark the mapped canonical tasks complete before applying. A ticket with no canonical task requires explicit `completion.noCanonicalTask: true` after scope-specific acceptance review. Parent approval and child completion are checked independently. The tool reads canonical completion but does not edit OpenSpec on behalf of the operator.

Keep the same intent ID and evidence when retrying after a partial failure. The tool reads back an uncertain comment or field change before retrying. A conflicting completion comment stops the run for review. Only a consistent remote readback produces a targeted `tracking-index.json`. Keep offline intents until actual readback is verified.
