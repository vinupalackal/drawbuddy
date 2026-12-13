import Flutter
import UIKit
import UniformTypeIdentifiers

@main
@objc class AppDelegate: FlutterAppDelegate, FlutterImplicitEngineDelegate, UIDocumentPickerDelegate {
  private var backupPicker: (result: FlutterResult, limit: Int)?
  private let manager = FileManager.default
  #if DRAW_BUDDY_N15_LOOKUP
  private var lookupChannel: FlutterMethodChannel?
  private var lookupIdentity: String?
  private var lookupKeys = Set<String>()
  private var lookupRecoveryCycle = 0
  #endif
  private var exportDirectory: URL {
    manager.temporaryDirectory.appendingPathComponent("draw-buddy-exports", isDirectory: true)
  }

  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    let cutoff = Date().addingTimeInterval(-24 * 60 * 60)
    if let entries = try? manager.contentsOfDirectory(at: exportDirectory, includingPropertiesForKeys: [.contentModificationDateKey]) {
      for entry in entries {
        if let modified = try? entry.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate,
           modified < cutoff {
          try? manager.removeItem(at: entry)
        }
      }
    }
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  func didInitializeImplicitFlutterEngine(_ engineBridge: FlutterImplicitEngineBridge) {
    GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)
    #if DRAW_BUDDY_N15_LOOKUP
    installLookupProbe(engineBridge.applicationRegistrar.messenger())
    #endif
    let channel = FlutterMethodChannel(
      name: "app.drawbuddy/local-projects",
      binaryMessenger: engineBridge.applicationRegistrar.messenger())
    channel.setMethodCallHandler { [weak self] call, result in
      guard let self else {
        result(FlutterError(code: "NATIVE_FILE", message: "Draw Buddy is unavailable.", details: nil))
        return
      }
      self.handle(call, result: result)
    }
  }

  private func handle(_ call: FlutterMethodCall, result: @escaping FlutterResult) {
    do {
      switch call.method {
      case "applicationId":
        result(Bundle.main.bundleIdentifier)
      #if DRAW_BUDDY_ACCEPTANCE_PROBE
      case "recordAcceptanceSemantics":
        try recordAcceptanceSemantics(call.arguments)
        result(nil)
      #endif
      case "storageDirectory":
        let support = try manager.url(
          for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        var directory = support.appendingPathComponent("draw-buddy-projects", isDirectory: true)
        try manager.createDirectory(at: directory, withIntermediateDirectories: true)
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try directory.setResourceValues(values)
        result(directory.path)
      case "pickBackup":
        guard let args = call.arguments as? [String: Any],
              let limit = args["limit"] as? Int, (1...(12 * 1024 * 1024)).contains(limit),
              backupPicker == nil, let presenter = presenter() else { throw FileHandoffError.unavailable }
        let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.data], asCopy: false)
        picker.delegate = self
        backupPicker = (result, limit)
        presenter.present(picker, animated: true)
      case "shareFile":
        try share(call.arguments, result: result)
      case "encodeJpeg":
        guard let bytes = call.arguments as? FlutterStandardTypedData,
              let image = UIImage(data: bytes.data),
              let encoded = image.jpegData(compressionQuality: 0.92) else {
          throw FileHandoffError.unavailable
        }
        result(FlutterStandardTypedData(bytes: encoded))
      default:
        result(FlutterMethodNotImplemented)
      }
    } catch {
      result(FlutterError(code: "NATIVE_FILE", message: "Draw Buddy could not complete the file operation.", details: nil))
    }
  }

  #if DRAW_BUDDY_ACCEPTANCE_PROBE
  private func recordAcceptanceSemantics(_ arguments: Any?) throws {
    guard let identity = Bundle.main.bundleIdentifier,
          identity.range(of: #"^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$"#,
                         options: .regularExpression) != nil,
          let data = arguments as? [String: Any],
          let stage = data["stage"] as? String, stage.count <= 40,
          let enabled = data["semanticsEnabled"] as? Bool,
          let platformEnabled = data["platformSemanticsEnabled"] as? Bool,
          let canvas = data["canvas"] as? Bool,
          let home = data["home"] as? Bool else { throw FileHandoffError.unavailable }
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let scene = scenes.first { $0.activationState == .foregroundActive } ?? scenes.first
    let window = scene?.windows.first { $0.isKeyWindow } ?? scene?.windows.first
    let view = window?.rootViewController?.viewIfLoaded
    var record: [String: Any] = [
      "identity": identity, "stage": stage, "nativeUptime": ProcessInfo.processInfo.systemUptime,
      "semanticsEnabled": enabled, "platformSemanticsEnabled": platformEnabled,
      "canvas": canvas, "home": home, "sceneState": scene?.activationState.rawValue ?? -1,
      "keyWindow": window?.isKeyWindow ?? false,
      "nativeView": view.map { String(describing: type(of: $0)) } ?? "",
      "nativeViewHidden": view?.isHidden ?? false,
      "nativeAccessibilityHidden": view?.accessibilityElementsHidden ?? false
    ]
    if canvas || stage == "resumed:after-frame" {
      record["nativeAX"] = studioAccessibility(in: view)
    }
    #if DRAW_BUDDY_N15_LOOKUP
    if stage.hasPrefix("resumed:") {
      record.merge(lookupStructure(window, view), uniquingKeysWith: { _, newer in newer })
      record["generation"] = data["generation"]
      record["resumeFrameGeneration"] = data["resumeFrameGeneration"]
    }
    #endif
    let directory = try manager.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                    appropriateFor: nil, create: true)
    let file = directory.appendingPathComponent("acceptance-semantics.ndjson")
    if !manager.fileExists(atPath: file.path) {
      try Data().write(to: file, options: .atomic)
    }
    let handle = try FileHandle(forWritingTo: file)
    defer { try? handle.close() }
    guard try handle.seekToEnd() < 65_536 else { return }
    var line = try JSONSerialization.data(withJSONObject: record, options: [.sortedKeys])
    line.append(10)
    try handle.write(contentsOf: line)
  }
  private func studioAccessibility(in view: UIView?, observeIdentifier: ((String) -> Void)? = nil) -> String {
    guard let roots = view?.accessibilityElements,
          roots.contains(where: { !($0 is NSNull) }) else { return "ROOT_ABSENT" }
    let limit = 256
    var truncated = roots.count > limit
    var pending = Array(roots.prefix(limit))
    var visited = Set<ObjectIdentifier>()
    var canvasPresent = false
    while let element = pending.popLast() {
      guard let object = element as? NSObject,
            visited.insert(ObjectIdentifier(object)).inserted else { continue }
      if let identifier = (object as? UIAccessibilityIdentification)?.accessibilityIdentifier {
        observeIdentifier?(identifier)
        if identifier == "studio.canvas" {
          if observeIdentifier == nil { return "CANVAS_PRESENT" }
          canvasPresent = true
        }
      }
      let remaining = limit - visited.count - pending.count
      let count = object.accessibilityElementCount()
      if count == NSNotFound { continue }
      if count > remaining { truncated = true }
      for index in 0..<max(0, min(count, remaining)) {
        if let child = object.accessibilityElement(at: index) { pending.append(child) }
      }
    }
    if canvasPresent { return "CANVAS_PRESENT" }
    return truncated ? "TRAVERSAL_LIMIT" : "CANVAS_ABSENT"
  }
  #endif

  #if DRAW_BUDDY_N15_LOOKUP && DRAW_BUDDY_ACCEPTANCE_PROBE
  private func installLookupProbe(_ messenger: FlutterBinaryMessenger) {
    guard let identity = Bundle.main.bundleIdentifier,
          identity.range(of: #"^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$"#,
                         options: .regularExpression) != nil else { return }
    lookupIdentity = identity
    let channel = FlutterMethodChannel(name: "app.drawbuddy/n15-lookup", binaryMessenger: messenger)
    lookupChannel = channel
    channel.setMethodCallHandler { [weak self] call, result in
      guard call.method == "recoveryComplete", let cycle = call.arguments as? Int,
            (1...2).contains(cycle), let self else { result(FlutterMethodNotImplemented); return }
      self.lookupRecoveryCycle = cycle
      let (window, view) = self.lookupForegroundView()
      var recovery = self.lookupStructure(window, view)
      recovery["kind"] = "recovery"
      recovery["key"] = "c\(cycle).recovery"
      recovery["uptime"] = ProcessInfo.processInfo.systemUptime
      self.writeLookup(recovery)
      result(nil)
    }
    let center = CFNotificationCenterGetDarwinNotifyCenter()
    for cycle in 1...2 {
      for phase in ["lookup-start", "lookup-end", "hierarchy-start", "hierarchy-end"] {
        let name = "\(identity).n15.c\(cycle).\(phase)"
        CFNotificationCenterAddObserver(center, Unmanaged.passUnretained(self).toOpaque(),
          { _, observer, notification, _, _ in
            guard let observer, let notification else { return }
            let delegate = Unmanaged<AppDelegate>.fromOpaque(observer).takeUnretainedValue()
            let label = notification.rawValue as String
            DispatchQueue.main.async { delegate.captureLookup(label) }
          }, name as CFString, nil, .deliverImmediately)
      }
    }
  }

  private func captureLookup(_ label: String) {
    guard let identity = lookupIdentity, label.hasPrefix(identity + ".n15.") else { return }
    let key = String(label.dropFirst(identity.count + 5))
    guard lookupKeys.insert(key).inserted else { return }
    let uptime = ProcessInfo.processInfo.systemUptime
    let scene = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
      .first { $0.activationState == .foregroundActive }
    let window = scene?.windows.first { $0.isKeyWindow }
    let view = window?.rootViewController?.viewIfLoaded
    var identifiers = Set<String>()
    let canvas = studioAccessibility(in: view) { identifier in
      if identifiers.count < 32,
         identifier.range(of: #"^(studio|home)\.[a-zA-Z0-9._-]{1,64}$"#, options: .regularExpression) != nil {
        identifiers.insert(identifier)
      }
    }
    var sample: [String: Any] = [
      "kind": "uikit", "key": key, "uptime": uptime,
      "sceneState": scene?.activationState.rawValue ?? -1,
      "nativeView": view.map { String(describing: type(of: $0)) } ?? "",
      "viewHidden": view?.isHidden ?? true,
      "accessibilityHidden": view?.accessibilityElementsHidden ?? true,
      "nativeAX": canvas, "identifiers": identifiers.sorted(),
      "recoveredCycle": lookupRecoveryCycle
    ]
    sample.merge(lookupStructure(window, view), uniquingKeysWith: { _, newer in newer })
    writeLookup(sample)
    lookupChannel?.invokeMethod("sample", arguments: key) { [weak self] reply in
      guard let data = reply as? [String: Any] else { return }
      self?.writeLookup(["kind": "dart", "key": key, "uptime": ProcessInfo.processInfo.systemUptime,
                         "tree": data])
    }
  }

  private func lookupForegroundView() -> (UIWindow?, UIView?) {
    let scene = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
      .first { $0.activationState == .foregroundActive }
    let window = scene?.windows.first { $0.isKeyWindow }
    return (window, window?.rootViewController?.viewIfLoaded)
  }

  private func lookupStructure(_ window: UIWindow?, _ view: UIView?) -> [String: Any] {
    let roots = view?.accessibilityElements ?? []
    let root = roots.first as? NSObject
    let rawCount = root?.accessibilityElementCount() ?? NSNotFound
    let count = rawCount == NSNotFound ? -1 : rawCount
    let first = count > 0 ? root?.accessibilityElement(at: 0) as? NSObject : nil
    func tag(_ object: AnyObject?) -> String {
      object.map { String(describing: ObjectIdentifier($0).hashValue) } ?? ""
    }
    return [
      "window": tag(window), "view": tag(view), "root": tag(root),
      "rootCount": roots.count, "rootType": root.map { String(describing: type(of: $0)) } ?? "",
      "rootChildCount": count, "rootFirstChildPresent": first != nil,
      "rootFirstChildType": first.map { String(describing: type(of: $0)) } ?? ""
    ]
  }

  private func writeLookup(_ sample: [String: Any]) {
    guard let identity = lookupIdentity else { return }
    do {
      var record = sample
      record["identity"] = identity
      let directory = try manager.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                      appropriateFor: nil, create: true)
      let file = directory.appendingPathComponent("acceptance-lookup.ndjson")
      if !manager.fileExists(atPath: file.path) { try Data().write(to: file, options: .atomic) }
      let handle = try FileHandle(forWritingTo: file)
      defer { try? handle.close() }
      guard try handle.seekToEnd() < 32_768 else { return }
      var bytes = try JSONSerialization.data(withJSONObject: record, options: [.sortedKeys])
      bytes.append(10)
      try handle.write(contentsOf: bytes)
    } catch {
      NSLog("N15 lookup observation could not be recorded")
    }
  }
  #endif

  private func presenter() -> UIViewController? {
    let root = UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .first { $0.activationState == .foregroundActive }?
      .windows.first(where: { $0.isKeyWindow })?.rootViewController
    var current = root
    while let next = current?.presentedViewController { current = next }
    return current
  }

  private func share(_ arguments: Any?, result: @escaping FlutterResult) throws {
    guard let args = arguments as? [String: Any],
          let name = args["name"] as? String, name.count <= 200,
          name.range(of: #"^[A-Za-z0-9_-]+\.[A-Za-z0-9]+$"#, options: .regularExpression) != nil,
          let mime = args["mime"] as? String,
          ["application/json", "image/png", "image/jpeg", "image/svg+xml"].contains(mime),
          let data = (args["bytes"] as? FlutterStandardTypedData)?.data,
          (1...(64 * 1024 * 1024)).contains(data.count),
          let presenter = presenter() else { throw FileHandoffError.unavailable }
    let folder = exportDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
    try manager.createDirectory(at: folder, withIntermediateDirectories: true)
    let document = folder.appendingPathComponent(name)
    do {
      try data.write(to: document, options: .atomic)
    } catch {
      try? manager.removeItem(at: folder)
      throw error
    }
    let sheet = UIActivityViewController(activityItems: [document], applicationActivities: nil)
    sheet.popoverPresentationController?.sourceView = presenter.view
    sheet.popoverPresentationController?.sourceRect = CGRect(
      x: presenter.view.bounds.midX, y: presenter.view.bounds.midY, width: 1, height: 1)
    sheet.completionWithItemsHandler = { [manager] _, completed, _, error in
      // A recipient may consume the URL asynchronously. Keep successful
      // handoffs until the next age-based cleanup; cancel/error need no file.
      if !completed || error != nil { try? manager.removeItem(at: folder) }
      result(error == nil ? nil : FlutterError(code: "SHARE", message: "Sharing failed.", details: nil))
    }
    presenter.present(sheet, animated: true)
  }

  func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
    let pending = backupPicker
    backupPicker = nil
    pending?.result(nil)
  }

  func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
    guard let pending = backupPicker else { return }
    backupPicker = nil
    guard let url = urls.first else { pending.result(nil); return }
    DispatchQueue.global(qos: .userInitiated).async {
      let access = url.startAccessingSecurityScopedResource()
      defer { if access { url.stopAccessingSecurityScopedResource() } }
      var coordinationError: NSError?
      var result: Any?
      NSFileCoordinator().coordinate(readingItemAt: url, options: [], error: &coordinationError) { coordinated in
        do {
          let input = try FileHandle(forReadingFrom: coordinated)
          defer { try? input.close() }
          var bytes = Data()
          while let chunk = try input.read(upToCount: min(16_384, pending.limit + 1 - bytes.count)), !chunk.isEmpty {
            bytes.append(chunk)
            if bytes.count > pending.limit { throw FileHandoffError.unavailable }
          }
          result = FlutterStandardTypedData(bytes: bytes)
        } catch {
          result = FlutterError(code: "BACKUP_READ", message: "The backup could not be read or exceeded the import limit.", details: nil)
        }
      }
      let reply = coordinationError == nil ? result : nil
      DispatchQueue.main.async {
        pending.result(reply ?? FlutterError(code: "BACKUP_READ", message: "The backup could not be opened.", details: nil))
      }
    }
  }

  private enum FileHandoffError: Error { case unavailable }
}
