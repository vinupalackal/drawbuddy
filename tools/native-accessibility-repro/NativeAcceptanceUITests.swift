import XCTest

final class NativeAcceptanceUITests: XCTestCase {
    func testAccessibilityAcrossLifecycle() throws {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier:
            try XCTUnwrap(ProcessInfo.processInfo.environment["DRAW_BUDDY_NATIVE_TEST_ID"]))
        app.launch()
        if "__REPRO_VARIANT__" == "route" {
            let editor = app.descendants(matching: .any)["repro.open"].firstMatch
            XCTAssertTrue(editor.waitForExistence(timeout: 10) && editor.isHittable,
                          "Fixture Home editor control missing or unhittable")
            editor.tap()
        }
        try observe(app, cycle: 0)
        for cycle in 1...__REPRO_CYCLES__ {
            XCUIDevice.shared.press(.home)
            _ = app.wait(for: .runningBackground, timeout: 10)
            try record(app, cycle: cycle, stage: "background", requireBackground: true)
            if cycle == 1 && __REPRO_DWELL__ > 0 {
                // Bounded experimental dwell; mirror the existing N15 wait.
                let deadline = ProcessInfo.processInfo.systemUptime + Double(__REPRO_DWELL__)
                Thread.sleep(forTimeInterval: max(0, deadline - ProcessInfo.processInfo.systemUptime))
                try record(app, cycle: cycle, stage: "dwell-end", requireBackground: true)
            }
            try record(app, cycle: cycle, stage: "activate-request")
            app.activate()
            let foreground = app.wait(for: .runningForeground, timeout: 10)
            try record(app, cycle: cycle, stage: "foreground")
            XCTAssertTrue(foreground, "OS foreground cycle \(cycle)")
            try observe(app, cycle: cycle)
        }
    }

    private func record(_ app: XCUIApplication, cycle: Int, stage: String,
                        requireBackground: Bool = false) throws {
        let state = app.state
        let background = state == .runningBackground || state == .runningBackgroundSuspended
        let sample: [String: Any] = [
            "cycle": cycle, "stage": stage, "uptime": ProcessInfo.processInfo.systemUptime,
            "state": state.rawValue, "background": background, "foreground": state == .runningForeground,
        ]
        let data = try JSONSerialization.data(withJSONObject: sample, options: [.sortedKeys])
        print("REPRO_LIFECYCLE \(try XCTUnwrap(String(data: data, encoding: .utf8)))")
        if requireBackground && !background {
            let hierarchy = XCTAttachment(string: app.debugDescription)
            hierarchy.name = "Interrupted background hierarchy cycle \(cycle)"
            hierarchy.lifetime = .keepAlways
            add(hierarchy)
            let screenshot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            screenshot.name = "Interrupted background cycle \(cycle)"
            screenshot.lifetime = .keepAlways
            add(screenshot)
            XCTFail("Fixture left background at \(stage) in cycle \(cycle); state \(state.rawValue)")
        }
    }

    private func observe(_ app: XCUIApplication, cycle: Int) throws {
        let ids = ["repro.button", "repro.canvas", "repro.uikit"]
        let elements = ids.map { app.descendants(matching: .any)[$0].firstMatch }
        // Single bounded readiness window, followed by a comparative snapshot.
        let ready = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            elements.allSatisfy { $0.exists }
        }, object: nil)
        _ = XCTWaiter.wait(for: [ready], timeout: 10)
        let observed = zip(ids, elements).map { ($0.0, $0.1.exists) }
        let record: [String: Any] = [
            "cycle": cycle, "uptime": ProcessInfo.processInfo.systemUptime,
            "elements": Dictionary(uniqueKeysWithValues: observed),
        ]
        let data = try JSONSerialization.data(withJSONObject: record, options: [.sortedKeys])
        print("REPRO_XCTEST \(try XCTUnwrap(String(data: data, encoding: .utf8)))")
        let hierarchy = XCTAttachment(string: app.debugDescription)
        hierarchy.name = "Accessibility hierarchy cycle \(cycle)"
        hierarchy.lifetime = .keepAlways
        add(hierarchy)
        if observed.contains(where: { !$0.1 }) {
            let screenshot = XCTAttachment(screenshot: app.screenshot())
            screenshot.name = "Accessibility first failure cycle \(cycle)"
            screenshot.lifetime = .keepAlways
            add(screenshot)
        }
        XCTAssertTrue(observed.allSatisfy { $0.1 }, "Absent identifiers at cycle \(cycle): \(observed)")
    }
}
