from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "harness"))
from aggregate import percentile, summarize
from calibrate import calibrate


class MethodologyTests(unittest.TestCase):
    def test_percentile_and_strict_boundaries(self):
        self.assertEqual(percentile(list(range(1, 101)), .95), 95)
        for metric, samples in (
            ("input_ms", [49.99, 50]), ("startup_ms", [2999.99, 3000]),
            ("autosave_ms", [2000, 2000.01]), ("fps", [60, 59.99]),
        ):
            rows = [{"id": i, "phase": "measured", "status": "OK", "observations": [x]}
                    for i, x in enumerate(samples)]
            self.assertEqual(summarize(metric, rows)["violationRunIds"], [1])

    def test_preserve_attempts_and_failed_runs(self):
        rows = [{"id": str(i), "phase": "measured", "status": "OK", "observations": [10]}
                for i in range(9)]
        rows += [
            {"id": "warm", "phase": "warmup", "status": "OK", "observations": [4000]},
            {"id": "bad-clock", "phase": "measured", "status": "INVALID", "observations": [],
             "reason": "recorder disconnected"},
            {"id": "save-timeout", "phase": "measured", "status": "FAIL", "observations": []},
        ]
        out = summarize("autosave_ms", rows)
        self.assertTrue(out["complete"])
        self.assertEqual(out["median"], 10)
        self.assertEqual(out["violationRunIds"], ["save-timeout"])
        self.assertEqual(out["attempts"], rows)

    def test_calibration_cases(self):
        rows = calibrate()["cases"]
        self.assertEqual(sum(r["expected"] for r in rows), 4)
        self.assertEqual(sum(not r["expected"] for r in rows), 8)
        self.assertTrue(all(r["classificationCorrect"] for r in rows))


if __name__ == "__main__":
    unittest.main()
