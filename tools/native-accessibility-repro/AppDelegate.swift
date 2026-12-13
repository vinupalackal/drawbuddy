import Flutter
import UIKit

@main
@objc class AppDelegate: FlutterAppDelegate, FlutterImplicitEngineDelegate {
  private var controlWindow: UIWindow?

  func didInitializeImplicitFlutterEngine(_ bridge: FlutterImplicitEngineBridge) {
    GeneratedPluginRegistrant.register(with: bridge.pluginRegistry)
    let channel = FlutterMethodChannel(name: "drawbuddy/repro",
      binaryMessenger: bridge.applicationRegistrar.messenger())
    channel.setMethodCallHandler { [weak self] call, result in
      guard call.method == "sample", let sample = call.arguments as? [String: Any],
            let self else { result(FlutterMethodNotImplemented); return }
      do {
        try self.record(sample)
        result(nil)
      } catch {
        result(FlutterError(code: "REPRO_RECORD", message: "Could not save probe sample", details: nil))
      }
    }
  }

  private func record(_ sample: [String: Any]) throws {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let scene = scenes.first { $0.activationState == .foregroundActive } ?? scenes.first
    let window = scene?.windows.first { $0.isKeyWindow }
    let flutterView = window?.rootViewController?.viewIfLoaded
    if controlWindow == nil, let scene, window != nil {
      let button = UIButton(type: .system)
      button.setTitle("UIKit control", for: .normal)
      button.accessibilityIdentifier = "repro.uikit"
      let controller = UIViewController()
      controller.view = button
      let overlay = UIWindow(windowScene: scene)
      overlay.rootViewController = controller
      overlay.frame = CGRect(x: 16, y: 100, width: 132, height: 44)
      overlay.windowLevel = .normal + 1
      overlay.isHidden = false
      controlWindow = overlay
    }
    let (ids, visited, truncated) = identifiers(in: flutterView)
    var line = sample
    line["identity"] = Bundle.main.bundleIdentifier
    line["uptime"] = ProcessInfo.processInfo.systemUptime
    line["scene"] = scene?.activationState.rawValue
    line["keyWindow"] = window != nil
    line["flutterView"] = flutterView.map { String(describing: type(of: $0)) }
    line["rootPresent"] = flutterView?.accessibilityElements?.isEmpty == false
    line["flutterViewHidden"] = flutterView?.isHidden
    line["accessibilityHidden"] = flutterView?.accessibilityElementsHidden
    line["uikitButton"] = ids.contains("repro.button")
    line["uikitCanvas"] = ids.contains("repro.canvas")
    line["traversalCount"] = visited
    line["truncated"] = truncated
    line["controlVisible"] = controlWindow?.isHidden == false
    line["controlIsKey"] = controlWindow?.isKeyWindow == true
    let file = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
      .appendingPathComponent("accessibility-repro.ndjson")
    try FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
    if !FileManager.default.fileExists(atPath: file.path) { try Data().write(to: file) }
    let handle = try FileHandle(forWritingTo: file)
    defer { try? handle.close() }
    guard try handle.seekToEnd() < 131072 else { return }
    var bytes = try JSONSerialization.data(withJSONObject: line, options: [.sortedKeys])
    bytes.append(10)
    try handle.write(contentsOf: bytes)
  }

  private func identifiers(in view: UIView?) -> (Set<String>, Int, Bool) {
    let limit = 256
    let roots = view?.accessibilityElements ?? []
    var pending = Array(roots.prefix(limit))
    var seen = Set<ObjectIdentifier>()
    var result = Set<String>()
    var truncated = roots.count > limit
    while let element = pending.popLast() {
      guard let object = element as? NSObject, seen.insert(ObjectIdentifier(object)).inserted else { continue }
      if let id = (object as? UIAccessibilityIdentification)?.accessibilityIdentifier { result.insert(id) }
      let count = object.accessibilityElementCount()
      if count == NSNotFound { continue }
      let remaining = limit - seen.count - pending.count
      if count > remaining { truncated = true }
      for index in 0..<max(0, min(count, remaining)) {
        if let child = object.accessibilityElement(at: index) { pending.append(child) }
      }
    }
    return (result, seen.count, truncated)
  }
}
