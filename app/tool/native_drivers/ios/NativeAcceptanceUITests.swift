import XCTest
import UIKit

// Intended for an isolated UI test target; the owner bundle must never be used.
final class NativeAcceptanceUITests: XCTestCase {
    private var app: XCUIApplication!
    private var canvas: XCUIElement { app.descendants(matching: .any)["studio.canvas"].firstMatch }

    override func setUpWithError() throws {
        continueAfterFailure = false
        let id = try XCTUnwrap(ProcessInfo.processInfo.environment["DRAW_BUDDY_NATIVE_TEST_ID"])
        guard id.range(of: #"^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$"#, options: .regularExpression) != nil else {
            throw NSError(domain: "NativeAcceptance", code: 1)
        }
        app = XCUIApplication(bundleIdentifier: id)
        app.launch()
        if ["testRecoverDamagedHead", "testCancelDocumentPicker", "testShareWorksheet"].contains(where: { name.contains($0) }) { return }
        let studio = app.descendants(matching: .any)["home.free-drawing-studio"].firstMatch
        guard app.wait(for: .runningForeground, timeout: 12) else {
            XCTFail("Isolated app did not enter foreground after launch; state \(app.state.rawValue)")
            return
        }
        let visibleStudio = app.buttons.matching(NSPredicate(
            format: "identifier == %@ OR label == %@", "home.free-drawing-studio", "Free Drawing Studio")).firstMatch
        let ready = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            (studio.exists && studio.isHittable) || (visibleStudio.exists && visibleStudio.isHittable)
        }, object: nil)
        guard XCTWaiter.wait(for: [ready], timeout: 12) == .completed else {
            capture("Startup before opening Studio")
            let tree = XCTAttachment(string: app.debugDescription)
            tree.name = "Startup accessibility hierarchy"
            tree.lifetime = .keepAlways
            add(tree)
            XCTFail("Foreground app has no hittable Free Drawing Studio control by identifier or exact button label")
            return
        }
        (studio.exists && studio.isHittable ? studio : visibleStudio).tap()
        XCTAssertTrue(canvas.waitForExistence(timeout: 12))
    }

    private func exampleStroke() {
        canvas.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
            .press(forDuration: 0.1, thenDragTo: canvas.coordinate(withNormalizedOffset: CGVector(dx: 0.6, dy: 0.55)))
    }

    private func state() throws -> [String: Double] {
        let raw = try XCTUnwrap(canvas.value as? String)
        var fields: [String: Double] = [:]
        for field in raw.split(separator: ";") {
            let pair = field.split(separator: "=")
            if pair.count == 2 { fields[String(pair[0])] = Double(pair[1]) }
        }
        XCTAssertNotNil(fields["zoom"])
        XCTAssertNotNil(fields["ink"])
        XCTAssertNotNil(fields["hash"])
        print("NATIVE_ACCEPTANCE_STATE \(raw)")
        return fields
    }

    func testTerminateAndRelaunch() {
        XCTAssertEqual(app.state, .runningForeground)
        app.terminate()
        XCTAssertTrue(app.wait(for: .notRunning, timeout: 10))
        app.launch()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 10))
        XCTAssertTrue(app.descendants(matching: .any)["home.free-drawing-studio"].firstMatch.waitForExistence(timeout: 12))
    }

    func testBackgroundRecovery() throws {
        try verifyLifecycle(continueDrawing: false)
    }

    func testForegroundEditing() throws {
        try verifyLifecycle(continueDrawing: true)
    }

    private func waitForState(_ pattern: String) {
        let query = XCTNSPredicateExpectation(
            predicate: NSPredicate { _, _ in
                guard let value = self.canvas.value as? String else { return false }
                return value.range(of: pattern, options: .regularExpression) != nil
            }, object: nil)
        let outcome = XCTWaiter.wait(for: [query], timeout: 12)
        XCTAssertEqual(outcome, .completed,
            "Expected Studio observation matching \(pattern); observed \(String(describing: canvas.value))")
    }

    private func verifyLifecycle(continueDrawing: Bool) throws {
        exampleStroke()
        waitForState(";saved=1;")
        let before = try state()
        let project = try projectID()
        let revision = try XCTUnwrap(before["revision"])
        let checksum = try observation("checksum")
        XCTAssertFalse(checksum.isEmpty)
        XCTAssertGreaterThan(revision, 0)
        XCTAssertEqual(before["ink"], 1)
        print("NATIVE_ACCEPTANCE_INTERACTION background and foreground")
        XCUIDevice.shared.press(.home)
        let backgrounded = app.wait(for: .runningBackground, timeout: 10) ||
            app.state == .runningBackgroundSuspended
        XCTAssertTrue(backgrounded, "Expected backgrounded isolated app; observed \(app.state.rawValue)")
        app.activate()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 10),
                      "Expected foreground isolated app; observed \(app.state.rawValue)")
        if !canvas.waitForExistence(timeout: 10) {
            capture("Foreground without Studio canvas")
            let hierarchy = XCTAttachment(string: app.debugDescription)
            hierarchy.name = "Foreground accessibility hierarchy"
            hierarchy.lifetime = .keepAlways
            add(hierarchy)
            XCTFail("Foreground Studio canvas missing for project \(project), revision \(revision), checksum \(checksum); Home control present: \(app.descendants(matching: .any)["home.free-drawing-studio"].firstMatch.exists)")
            return
        }
        waitForState(";saved=1;pauses=[1-9][0-9]*;resumes=[1-9][0-9]*;")
        let resumed = try state()
        XCTAssertEqual(try projectID(), project)
        XCTAssertEqual(resumed["revision"], revision)
        XCTAssertEqual(try observation("checksum"), checksum)
        XCTAssertEqual(resumed["hash"], before["hash"])
        XCTAssertEqual(resumed["ink"], before["ink"])
        if continueDrawing {
            exampleStroke()
            waitForState(";revision=\(Int(revision) + 1);checksum=[0-9a-f]+;saved=1;")
            let committed = try state()
            XCTAssertEqual(try projectID(), project)
            XCTAssertEqual(committed["ink"], 2)
            XCTAssertNotEqual(committed["hash"], before["hash"])
        }
    }

    private func observation(_ key: String) throws -> String {
        let raw = try XCTUnwrap(canvas.value as? String)
        let prefix = key + "="
        let field = try XCTUnwrap(raw.split(separator: ";").first { $0.hasPrefix(prefix) })
        return String(field.dropFirst(prefix.count))
    }

    private func projectID() throws -> String {
        let id = try observation("project")
        XCTAssertNotNil(id.range(of: #"^[0-9a-f]{32}$"#, options: .regularExpression))
        return id
    }

    func testRestoreAfterTermination() throws {
        exampleStroke()
        waitForState(";saved=1;")
        let project = try projectID()
        let revision = try XCTUnwrap(state()["revision"])
        XCTAssertGreaterThan(revision, 0)
        let checksum = try observation("checksum")
        XCTAssertFalse(checksum.isEmpty)
        print("NATIVE_ACCEPTANCE_INTERACTION terminate and restore project \(project)")
        app.terminate()
        XCTAssertTrue(app.wait(for: .notRunning, timeout: 10))
        app.launch()
        let projects = app.descendants(matching: .any)["home.my-projects"].firstMatch
        XCTAssertTrue(projects.waitForExistence(timeout: 12))
        projects.tap()
        let row = app.descendants(matching: .any)["project." + project].firstMatch
        XCTAssertTrue(row.waitForExistence(timeout: 12))
        row.tap()
        XCTAssertTrue(canvas.waitForExistence(timeout: 12))
        XCTAssertEqual(try projectID(), project)
        XCTAssertEqual(try state()["revision"], revision)
        XCTAssertEqual(try state()["ink"], 1)
        XCTAssertEqual(try observation("checksum"), checksum)
    }

    func testPrepareDamagedHead() throws {
        exampleStroke()
        waitForState(";revision=1;checksum=[0-9a-f]+;saved=1;")
        let project = try projectID()
        let predecessor = try observation("checksum")
        exampleStroke()
        waitForState(";revision=2;checksum=[0-9a-f]+;saved=1;")
        let head = try observation("checksum")
        XCTAssertNotEqual(predecessor, head)
        app.terminate()
        XCTAssertTrue(app.wait(for: .notRunning, timeout: 10))
        print("NATIVE_ACCEPTANCE_DAMAGE_FIXTURE \(project) \(predecessor) \(head)")
    }

    func testRecoverDamagedHead() throws {
        let fixture = "NATIVE_DAMAGE_PLACEHOLDER".split(separator: " ")
        guard fixture.count == 2 else { XCTFail("Missing validated recovery fixture"); return }
        let project = String(fixture[0])
        let checksum = String(fixture[1])
        try openProject(project)
        XCTAssertEqual(try projectID(), project)
        XCTAssertEqual(try state()["revision"], 1)
        XCTAssertEqual(try observation("checksum"), checksum)
        XCTAssertEqual(try state()["ink"], 1)
        XCTAssertEqual(try observation("readOnly"), "1", "Recovered predecessor controller must be read only")
        exampleStroke()
        XCTAssertEqual(try observation("checksum"), checksum)
        XCTAssertEqual(try state()["ink"], 1, "Attempted draw modified a read-only predecessor")
        capture("Recovered predecessor")
        tapButton("Export editable backup")
        deliverToLocalReceiver()
        app.terminate()
        XCTAssertTrue(app.wait(for: .notRunning, timeout: 10))
    }

    private func openProject(_ id: String) throws {
        let projects = app.descendants(matching: .any)["home.my-projects"].firstMatch
        XCTAssertTrue(projects.waitForExistence(timeout: 12))
        projects.tap()
        let row = app.descendants(matching: .any)["project." + id].firstMatch
        XCTAssertTrue(row.waitForExistence(timeout: 12))
        row.tap()
        XCTAssertTrue(canvas.waitForExistence(timeout: 12))
    }

    func testCancelDocumentPicker() {
        let projects = app.descendants(matching: .any)["home.my-projects"].firstMatch
        XCTAssertTrue(projects.waitForExistence(timeout: 12))
        projects.tap()
        let importButton = app.buttons["Import backup"].firstMatch
        XCTAssertTrue(importButton.waitForExistence(timeout: 12))
        let before = projectRows()
        XCTAssertTrue(before.isEmpty, "Cancellation test requires fresh isolated storage")
        importButton.tap()
        let cancel = app.buttons["Cancel"].firstMatch
        XCTAssertTrue(cancel.waitForExistence(timeout: 12), "System document picker Cancel was not found")
        capture("System document picker")
        cancel.tap()
        XCTAssertTrue(importButton.waitForExistence(timeout: 12))
        XCTAssertFalse(cancel.exists, "System picker did not dismiss")
        XCTAssertEqual(projectRows(), before)
    }

    func testSharePNG() throws { try shareImage("PNG") }
    func testShareJPEG() throws { try shareImage("JPEG") }

    private func shareImage(_ format: String) throws {
        exampleStroke()
        waitForState(";saved=1;")
        tapButton("Export image")
        tapButton("Export " + format)
        tapButton("Download image")
        deliverToLocalReceiver()
    }

    func testShareEditableBackup() throws {
        exampleStroke()
        waitForState(";saved=1;")
        _ = try state()
        tapButton("Export editable backup")
        deliverToLocalReceiver()
    }

    func testShareWorksheet() {
        let paper = app.descendants(matching: .any)["home.paper-companion"].firstMatch
        XCTAssertTrue(paper.waitForExistence(timeout: 12))
        paper.tap()
        let worksheet = app.descendants(matching: .any)["Kite drawing worksheet"].firstMatch
        XCTAssertTrue(worksheet.waitForExistence(timeout: 12))
        worksheet.tap()
        tapButton("Download printable worksheet")
        deliverToLocalReceiver()
    }

    private func tapButton(_ label: String) {
        let button = app.buttons[label].firstMatch
        XCTAssertTrue(button.waitForExistence(timeout: 12), "Expected control: \(label)")
        button.tap()
    }

    private func deliverToLocalReceiver() {
        print("NATIVE_ACCEPTANCE_INTERACTION system share to isolated receiver")
        let receiver = app.buttons["Acceptance local receiver"].firstMatch
        XCTAssertTrue(receiver.waitForExistence(timeout: 12), "Isolated receiver missing from native share sheet")
        receiver.tap()
        let dismissed = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in !receiver.exists }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [dismissed], timeout: 12), .completed, "Native share sheet did not close")
    }

    private func projectRows() -> [String] {
        app.descendants(matching: .any)
            .matching(NSPredicate(format: "identifier BEGINSWITH %@", "project."))
            .allElementsBoundByIndex.map(\.identifier).sorted()
    }

    private func verifyCenteredStroke() throws {
        let before = try state()
        let frame = canvas.frame
        let scale = try XCTUnwrap(before["scale"])
        XCTAssertGreaterThan(scale, 0)
        let expectedX = (frame.width / 2 - (try XCTUnwrap(before["originX"]))) / scale
        let expectedY = (frame.height / 2 - (try XCTUnwrap(before["originY"]))) / scale
        exampleStroke()
        let stroke = try state()
        // XCTest's synthesized point is quantized to the platform coordinate grid.
        let oneInputPoint = 1 / scale
        XCTAssertEqual(try XCTUnwrap(stroke["lastX"]), expectedX, accuracy: oneInputPoint)
        XCTAssertEqual(try XCTUnwrap(stroke["lastY"]), expectedY, accuracy: oneInputPoint)
    }

    func testNativePinch() throws {
        print("NATIVE_ACCEPTANCE_INTERACTION native pinch")
        exampleStroke()
        let baseline = try state()
        XCTAssertEqual(baseline["ink"], 1)
        canvas.pinch(withScale: 1.7, velocity: 1)
        let enlarged = try state()
        XCTAssertGreaterThan(enlarged["zoom"] ?? 0, baseline["zoom"] ?? 0)
        XCTAssertEqual(enlarged["ink"], baseline["ink"])
        XCTAssertEqual(enlarged["hash"], baseline["hash"])
        XCTAssertGreaterThanOrEqual(enlarged["contacts"] ?? 0, 2)
        XCTAssertLessThanOrEqual(enlarged["zoom"] ?? .infinity, 4)
        canvas.pinch(withScale: 0.65, velocity: -1)
        let reduced = try state()
        XCTAssertLessThan(reduced["zoom"] ?? 0, enlarged["zoom"] ?? 0)
        XCTAssertGreaterThanOrEqual(reduced["zoom"] ?? 0, 0.5)
        XCTAssertEqual(reduced["hash"], baseline["hash"])
        try verifyCenteredStroke()
        XCTAssertEqual(try state()["ink"], 2)
    }

    func testLandscapeAndSubsequentDrawing() throws {
        addTeardownBlock { XCUIDevice.shared.orientation = .portrait }
        XCUIDevice.shared.orientation = .portrait
        assertOrientation(landscape: false)
        exampleStroke()
        let before = try state()
        XCTAssertEqual(before["ink"], 1)
        waitForState(";saved=1;")
        let revision = try XCTUnwrap(state()["revision"])
        let checksum = try observation("checksum")
        XCTAssertGreaterThan(revision, 0)
        XCTAssertFalse(checksum.isEmpty)
        capture("Portrait before rotation")
        print("NATIVE_ACCEPTANCE_INTERACTION rotate to landscape")
        XCUIDevice.shared.orientation = .landscapeLeft
        assertOrientation(landscape: true)
        XCTAssertTrue(app.frame.contains(canvas.frame))
        XCTAssertEqual(try state()["hash"], before["hash"])
        XCTAssertEqual(try observation("checksum"), checksum)
        let layout = try state()
        let safe = app.frame.inset(by: UIEdgeInsets(
            top: try XCTUnwrap(layout["safeTop"]), left: try XCTUnwrap(layout["safeLeft"]),
            bottom: try XCTUnwrap(layout["safeBottom"]), right: try XCTUnwrap(layout["safeRight"])))
        XCTAssertTrue(safe.contains(canvas.frame), "Landscape canvas intersects unsafe edges: \(canvas.frame), allowed \(safe)")
        capture("Landscape before drawing")
        try verifyCenteredStroke()
        let after = try state()
        XCTAssertEqual(after["ink"], 2)
        XCTAssertNotEqual(after["hash"], before["hash"])
        waitForState(";revision=\(Int(revision) + 1);checksum=[0-9a-f]+;saved=1;")
        let committedChecksum = try observation("checksum")
        XCTAssertNotEqual(committedChecksum, checksum)
        XCUIDevice.shared.orientation = .portrait
        assertOrientation(landscape: false)
        XCTAssertTrue(app.frame.contains(canvas.frame))
        XCTAssertEqual(try state()["hash"], after["hash"])
        XCTAssertEqual(try observation("checksum"), committedChecksum)
        capture("Portrait after rotation")
    }

    private func assertOrientation(landscape: Bool) {
        let expectation = XCTNSPredicateExpectation(
            predicate: NSPredicate { _, _ in
                let frame = self.app.frame
                return frame.width > 0 && frame.height > 0 &&
                    (frame.width > frame.height) == landscape
            }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [expectation], timeout: 10), .completed)
        print("NATIVE_ACCEPTANCE_LAYOUT window=\(app.frame) canvas=\(canvas.frame)")
    }

    private func capture(_ name: String) {
        let image = XCTAttachment(screenshot: app.screenshot())
        image.name = name
        image.lifetime = .keepAlways
        add(image)
    }
}
