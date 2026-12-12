import 'package:draw_buddy/native_file_handoff.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  const channel = MethodChannel('draw-buddy-test/file-handoff');
  const backup = NativeBackup(channel);
  const images = NativeImageDelivery(channel);
  final messenger =
      TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;

  tearDown(() => messenger.setMockMethodCallHandler(channel, null));

  test(
    'picker cancellation is neutral and bounded import rejects invalid bytes',
    () async {
      messenger.setMockMethodCallHandler(channel, (request) async {
        expect(request.method, 'pickBackup');
        expect(request.arguments, {'limit': 8});
        return null;
      });
      expect(await backup.pick(8), isNull);
      for (final bytes in [
        Uint8List(9),
        Uint8List.fromList([0xff]),
      ]) {
        messenger.setMockMethodCallHandler(channel, (_) async => bytes);
        await expectLater(backup.pick(8), throwsFormatException);
      }
    },
  );

  test(
    'explicit handoff preserves file bytes and propagates platform failure',
    () async {
      final file = Uint8List.fromList([0xff, 0xd8, 0xff]);
      messenger.setMockMethodCallHandler(channel, (request) async {
        if (request.method == 'encodeJpeg') return file;
        expect(request.method, 'shareFile');
        expect(request.arguments, {
          'name': 'fixture.jpg',
          'mime': 'image/jpeg',
          'bytes': file,
        });
        throw PlatformException(code: 'SHARE');
      });
      expect(await images.encodeJpeg(Uint8List(1)), file);
      await expectLater(
        images.download('fixture.jpg', 'image/jpeg', file),
        throwsA(isA<PlatformException>()),
      );
    },
  );
}
