import Flutter
import UIKit
import UniformTypeIdentifiers

@main
@objc class AppDelegate: FlutterAppDelegate, FlutterImplicitEngineDelegate, UIDocumentPickerDelegate {
  private var backupPicker: (result: FlutterResult, limit: Int)?
  private let manager = FileManager.default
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
