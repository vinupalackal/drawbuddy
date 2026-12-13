
// Appended only to the N18 isolated simulator app.
private var acceptanceRecoveryRepository: URL?

private func recordAcceptanceRecoveryRepository(_ directory: URL) {
  acceptanceRecoveryRepository = directory.resolvingSymlinksInPath()
}

private func installAcceptanceRecoveryProbe(_ observer: NSObject) {
  guard let identity = Bundle.main.bundleIdentifier,
        identity.range(of: #"^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$"#,
                       options: .regularExpression) != nil else { return }
  let center = CFNotificationCenterGetDarwinNotifyCenter()
  for phase in ["prepared", "acquired", "drawn", "exported"] {
    let name = "\(identity).n18.\(phase)"
    CFNotificationCenterAddObserver(center, Unmanaged.passUnretained(observer).toOpaque(),
      { _, _, notification, _, _ in
        guard let notification else { return }
        let name = notification.rawValue as String
        DispatchQueue.main.async { captureAcceptanceRecovery(name) }
      }, name as CFString, nil, .deliverImmediately)
  }
}

private func captureAcceptanceRecovery(_ name: String) {
  guard let identity = Bundle.main.bundleIdentifier,
        name.hasPrefix(identity + ".n18."), let phase = name.split(separator: ".").last else { return }
  do {
    let manager = FileManager.default
    let support = try manager.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                  appropriateFor: nil, create: false)
    guard let repository = acceptanceRecoveryRepository else { return }
    if phase == "acquired" && manager.fileExists(atPath: support.appendingPathComponent("acceptance-received").path) {
      return
    }
    let directory = support.appendingPathComponent("acceptance-n18", isDirectory: true)
    try manager.createDirectory(at: directory, withIntermediateDirectories: true)
    let entries = try manager.contentsOfDirectory(at: repository,
        includingPropertiesForKeys: [.isRegularFileKey, .fileSizeKey])
      .filter { $0.lastPathComponent != ".projects.lock" }
    guard entries.count == 2 else { return }
    var files: [String: String] = [:]
    for entry in entries {
      let properties = try entry.resourceValues(forKeys: [.isRegularFileKey, .fileSizeKey])
      let id = entry.deletingPathExtension().lastPathComponent
      guard entry.pathExtension == "project",
            id.range(of: #"^[a-f0-9]{32}$"#, options: .regularExpression) != nil,
            properties.isRegularFile == true, let size = properties.fileSize, size <= 256000 else { return }
      files[id] = try Data(contentsOf: entry).base64EncodedString()
    }
    let snapshot: [String: Any] = ["identity": identity, "phase": String(phase),
      "repository": repository.resolvingSymlinksInPath().path, "files": files,
      "observed": Int(Date().timeIntervalSince1970 * 1000)]
    try JSONSerialization.data(withJSONObject: snapshot).write(
      to: directory.appendingPathComponent("\(phase).json"), options: .atomic)
    CFNotificationCenterPostNotification(CFNotificationCenterGetDarwinNotifyCenter(),
      CFNotificationName((name + ".complete") as CFString), nil, nil, true)
  } catch {
    NSLog("N18 snapshot failed for phase %@", String(phase))
  }
}
