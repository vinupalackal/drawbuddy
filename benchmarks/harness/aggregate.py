"""Summarize one already-grouped workload; preserve every attempt and violation."""
from math import ceil, isfinite
from statistics import median

GATES = {
    "fps": lambda x: x >= 60,
    "input_ms": lambda x: x < 50,
    "startup_ms": lambda x: x < 3000,
    "autosave_ms": lambda x: x <= 2000,
}


def percentile(values, p):
    if not 0 < p <= 1:
        raise ValueError("percentile must be in (0, 1]")
    return sorted(values)[ceil(p * len(values)) - 1] if values else None


def summarize(metric, attempts):
    gate = GATES.get(metric)
    measured = []
    violations = []
    summaries = []
    pooled = []
    for run in attempts:
        if run["phase"] != "measured" or run["status"] == "INVALID":
            continue
        measured.append(run)
        values = run["observations"]
        if any(isinstance(x, bool) or not isinstance(x, (float, int)) or not isfinite(x) or x < 0 for x in values):
            raise ValueError("observations must be finite nonnegative numbers")
        pooled.extend(values)
        summaries.append({"id": run["id"], "median": median(values) if values else None,
                          "p95": percentile(values, .95),
                          "p99": percentile(values, .99) if len(values) >= 100 else None})
        if run["status"] == "FAIL" or not values or (gate and any(not gate(x) for x in values)):
            violations.append(run["id"])
    # Dropouts remain explicit failures; finite-only statistics are diagnostic.
    return {"attempts": attempts, "validMeasured": len(measured), "sampleCount": len(pooled),
            "median": median(pooled) if pooled else None, "min": min(pooled, default=None),
            "max": max(pooled, default=None), "p95": percentile(pooled, .95),
            "p99": percentile(pooled, .99) if len(pooled) >= 100 else None,
            "perRun": summaries, "violationRunIds": violations, "complete": len(measured) == 10}
