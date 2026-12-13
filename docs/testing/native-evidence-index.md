# Durable native acceptance evidence

This index retains selected owner run identities, executable hashes where
reported, and scenario classifications. The [machine-readable index](native-evidence-index.json)
contains the extracted report values. The
[OpenSpec evidence record](../../openspec/changes/draw-buddy-native-acceptance-automation/implementation-evidence.md)
retains the observations and requirement mapping. Sanitized recorded cases
used by regression tests are in [the test fixtures](../../app/tool/fixtures).

The original run IDs and local artifact names identify the underlying
owner-held evidence. Local recordings, simulator containers, raw logs,
XCTest bundles and temporary binaries are kept outside this change.
Recent reports can be recovered from the owner workspace using the run IDs
or regenerated with the [native runbook](../../app/README.md).

| Scenario | Selected evidence and disposition |
| --- | --- |
| N04 | 9DV4sd, isolated iOS Flutter integration PASS. |
| N07 | qBLajj and iB1nwF record native pinch evidence. iB1nwF passed scripted XCTest and all executed gesture predicates. Standalone scripted pan remains unsupported. jnBpWl passed scripted XCTest but timed out during operator capture without a raw contact trace. The revised timeout collector awaits native verification. |
| N13, N14, N17 | BzuCOj, SpXaqX and Q3ZR98 retain iOS persistence, reopen and restart PASS evidence. |
| N15 | hw6FkT records canonical iOS PASS. i7B4f5 and twaMq5 record two independent same-binary three-run PASS sequences. Historical harness failures are preserved separately. |
| N16 | 4uWEv4 records canonical iOS PASS. OXx00N records its later regression PASS. |
| N18 | iEIYO3 records iOS PASS, exact predecessor delivery and durable readback. w5DdKh, 85xyoY and AHIT4d retain the historical failures. |

D.1 and E.1 remain open. Native automation is 2/10. Android
prerequisites and outstanding native evidence are recorded in the
[acceptance change](../../openspec/changes/draw-buddy-native-acceptance-automation/tasks.md).
