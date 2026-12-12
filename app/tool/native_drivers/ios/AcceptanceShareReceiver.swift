
// Appended only to the generated simulator test app.
private final class AcceptanceShareReceiver: UIActivity {
  override var activityType: UIActivity.ActivityType? { .init("app.drawbuddy.acceptance.receive") }
  override var activityTitle: String? { "Acceptance local receiver" }
  override class var activityCategory: UIActivity.Category { .action }
  private var source: URL?

  override func canPerform(withActivityItems items: [Any]) -> Bool {
    items.contains { ($0 as? URL)?.isFileURL == true }
  }

  override func prepare(withActivityItems items: [Any]) {
    source = items.compactMap { $0 as? URL }.first { $0.isFileURL }
  }

  override func perform() {
    do {
      guard Bundle.main.bundleIdentifier?.range(
        of: #"^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$"#, options: .regularExpression) != nil,
        let source else { activityDidFinish(false); return }
      let manager = FileManager.default
      let directory = try manager.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                      appropriateFor: nil, create: true)
        .appendingPathComponent("acceptance-received", isDirectory: true)
      try manager.createDirectory(at: directory, withIntermediateDirectories: true)
      try manager.copyItem(at: source, to: directory.appendingPathComponent(source.lastPathComponent))
      if ["png", "jpg"].contains(source.pathExtension) {
        guard let image = UIImage(contentsOfFile: source.path)?.cgImage,
              image.width == 2048, image.height == 2048,
              let context = CGContext(data: nil, width: image.width, height: image.height,
                                      bitsPerComponent: 8, bytesPerRow: image.width * 4,
                                      space: CGColorSpaceCreateDeviceRGB(),
                                      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue),
              let pixels = context.data?.assumingMemoryBound(to: UInt8.self) else {
          activityDidFinish(false); return
        }
        context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
        let center = (1024 * image.width + 1024) * 4
        let validInk = pixels[center + 3] >= 240 && pixels[center] < 100 &&
          pixels[center + 1] < 100 && pixels[center + 2] < 100
        let validCorner = source.pathExtension == "png" ? pixels[3] == 0 :
          pixels[3] == 255 && pixels[0] >= 245 && pixels[1] >= 245 && pixels[2] >= 245
        guard validInk && validCorner else { activityDidFinish(false); return }
      }
      try Data("received".utf8).write(to: directory.appendingPathComponent("complete"), options: .atomic)
      activityDidFinish(true)
    } catch { activityDidFinish(false) }
  }
}
