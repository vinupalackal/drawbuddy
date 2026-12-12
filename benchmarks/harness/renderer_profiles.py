"""Evidence classification for the current A/B1 release, separate from optional B2."""
PROFILES = {
    "a":{"core":"A Canvas 2D","alternativeConfigured":False,
         "failureCheck":"Required Canvas 2D context cannot initialize"},
    "b":{"core":"B1 JavaScript CanvasKit","alternativeConfigured":False,
         "failureCheck":"Required CanvasKit Wasm request fails on an unprovisioned origin"},
}
OPTIONAL_PROFILE = "B2 Wasm/skwasm; deployment and fallback evidence are outside this build"


def classify_primary(candidate, observed):
    contract = PROFILES[candidate]
    calls=observed.get("calls",[])
    if candidate=="a":
        seen=any(call.get("api","").startswith("Canvas2D.") for call in calls)
    else:
        seen=any(call.get("api","").startswith("WebGL") and
                 ("canvaskit.js" in (call.get("stack") or "").lower() or
                  "canvaskit.wasm" in (call.get("stack") or "").lower()) for call in calls)
    return {**contract,"primary":"OBSERVED" if seen and observed.get("ready") else "UNVERIFIED",
            "fallback":"NO_ALTERNATE_CONFIGURED_CORE_RELEASE",
            "gracefulFailure":"NOT_RUN","optional":OPTIONAL_PROFILE,
            "finalSurfaceReadback":"UNVERIFIED" if candidate=="b" else "SEPARATE_CANVAS_READBACK_EVIDENCE"}
