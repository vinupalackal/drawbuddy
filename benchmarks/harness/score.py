"""Strict scorecard aggregation. Input rows are reviewed evidence, not raw timing."""
import json
from pathlib import Path
import sys

WEIGHTS = {
    "drawing": 20, "reliability": 20, "input": 15, "offline": 10,
    "compatibility": 10, "accessibility": 10, "maintainability": 10, "deployment": 5,
}


def aggregate(evidence):
    if set(evidence) - set(WEIGHTS):
        raise ValueError("Unknown scoring category")
    contributions = {}
    for category, weight in WEIGHTS.items():
        # First average required cells for each unique check, then checks.
        check_scores = []
        for cells in evidence.get(category, {}).values():
            if not cells or any(x not in ("PASS", "FAIL") for x in cells.values()):
                check_scores = []
                break
            check_scores.append(sum(x == "PASS" for x in cells.values()) / len(cells))
        contributions[category] = {
            "weight": weight,
            "contribution": weight * sum(check_scores) / len(check_scores) if check_scores else None,
        }
    values = [r["contribution"] for r in contributions.values()]
    return {"categories": contributions, "total": None if None in values else sum(values)}


if __name__ == "__main__":
    evidence = json.loads(Path(sys.argv[1]).read_text())
    print(json.dumps({candidate: aggregate(rows) for candidate, rows in evidence.items()}, indent=2))
