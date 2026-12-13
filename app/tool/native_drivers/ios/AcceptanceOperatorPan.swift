
// Installed only in the isolated operator-assisted N07 simulator build.
private func installAcceptanceOperatorPan(_ delegate: NSObject) {
  guard let identity = Bundle.main.bundleIdentifier,
        identity.range(of: #"^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$"#,
                       options: .regularExpression) != nil else { return }
  for command in ["arm", "flush"] {
    CFNotificationCenterAddObserver(CFNotificationCenterGetDarwinNotifyCenter(),
      Unmanaged.passUnretained(delegate).toOpaque(),
      { _, _, notification, _, _ in
        guard let notification else { return }
        let name = notification.rawValue as String
        DispatchQueue.main.async {
          if name.hasSuffix(".arm") {
            AcceptanceOperatorPan.arm()
          } else if name.hasSuffix(".flush") {
            AcceptanceOperatorPan.flush()
          }
        }
      }, "\(identity).n07-pan.\(command)" as CFString, nil, .deliverImmediately)
  }
}

private final class AcceptanceOperatorPan: UIGestureRecognizer {
  private var contacts: [ObjectIdentifier: Int] = [:]
  private var active: Set<ObjectIdentifier> = []
  private var events: [[String: Any]] = []
  private var pairs: [[String: Any]] = []
  private static var current: AcceptanceOperatorPan?
  private let identity: String
  private let armedAt = ProcessInfo.processInfo.systemUptime
  private var finished = false

  private init(identity: String) {
    self.identity = identity
    super.init(target: nil, action: nil)
    cancelsTouchesInView = false
    delaysTouchesBegan = false
    delaysTouchesEnded = false
  }

  static func arm() {
    guard let identity = Bundle.main.bundleIdentifier,
          let window = UIApplication.shared.connectedScenes
            .compactMap({ $0 as? UIWindowScene })
            .first(where: { $0.activationState == .foregroundActive })?
            .windows.first(where: { $0.isKeyWindow }) else { return }
    guard current == nil else { return }
    let observer = AcceptanceOperatorPan(identity: identity)
    current = observer
    window.addGestureRecognizer(observer)
    post(identity, "ready")
  }

  static func flush() {
    guard let current else { return }
    current.finish("timeout")
  }

  private static func post(_ identity: String, _ suffix: String) {
    CFNotificationCenterPostNotification(CFNotificationCenterGetDarwinNotifyCenter(),
      CFNotificationName("\(identity).n07-pan.\(suffix)" as CFString), nil, nil, true)
  }

  override func canPrevent(_ preventedGestureRecognizer: UIGestureRecognizer) -> Bool { false }
  override func canBePrevented(by preventingGestureRecognizer: UIGestureRecognizer) -> Bool { false }

  override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) { record(touches, "began") }
  override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent) {
    record(touches, "moved")
    guard let window = view as? UIWindow, let screen = window.windowScene?.screen,
          active.count == 2, pairs.count < 4096 else { return }
    let samples = (event.allTouches ?? []).compactMap { touch -> [String: Any]? in
      let key = ObjectIdentifier(touch)
      guard active.contains(key), let id = contacts[key] else { return nil }
      let coordinate = window.convert(touch.location(in: window), to: screen.coordinateSpace)
      return ["id": id, "x": coordinate.x, "y": coordinate.y]
    }
    if samples.count == 2 { pairs.append(["time": event.timestamp, "contacts": samples]) }
  }
  override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent) { record(touches, "ended") }
  override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent) { record(touches, "cancelled") }

  private func record(_ touches: Set<UITouch>, _ phase: String) {
    guard !finished, let window = view as? UIWindow else { return }
    for touch in touches.sorted(by: { $0.timestamp < $1.timestamp }) {
      let key = ObjectIdentifier(touch)
      if phase == "began" {
        contacts[key] = contacts.count + 1
        active.insert(key)
      }
      guard let id = contacts[key], events.count < 4096 else { finish("overflow"); return }
      guard let screen = window.windowScene?.screen else { finish("no-screen"); return }
      let coordinate = window.convert(touch.location(in: window), to: screen.coordinateSpace)
      events.append(["id": id, "phase": phase, "time": touch.timestamp,
        "x": coordinate.x, "y": coordinate.y, "type": touch.type == .direct ? "direct" : "indirect"])
      if phase == "ended" || phase == "cancelled" { active.remove(key) }
    }
    if !events.isEmpty && active.isEmpty { finish("released") }
  }

  private func finish(_ stop: String) {
    guard !finished, let window = view else { return }
    finished = true
    var saved = false
    do {
      let support = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                               appropriateFor: nil, create: true)
      let trace: [String: Any] = ["identity": identity, "session": identity + ".n07-pan",
        "space": "UIKit screen points", "stop": stop, "events": events, "pairs": pairs,
        "armedAt": armedAt, "finishedAt": ProcessInfo.processInfo.systemUptime,
        "activeIDs": active.compactMap { contacts[$0] }.sorted()]
      try JSONSerialization.data(withJSONObject: trace).write(
        to: support.appendingPathComponent("acceptance-n07-pan.json"), options: .atomic)
      saved = true
    } catch {
      NSLog("Operator pan trace could not be saved")
    }
    if stop != "timeout" || saved {
      Self.post(identity, stop == "timeout" ? "flushed" : "done")
    }
    // Remove only this observer after forwarding the event.
    DispatchQueue.main.async {
      window.removeGestureRecognizer(self)
      Self.current = nil
    }
  }
}
