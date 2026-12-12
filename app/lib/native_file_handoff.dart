import 'dart:convert';

import 'package:flutter/services.dart';
import 'package:platform_adapters/platform_adapters.dart';

import 'image_delivery.dart';

Future<void> _share(
  MethodChannel channel,
  String filename,
  String mime,
  Uint8List bytes,
) => channel.invokeMethod<void>('shareFile', {
  'name': filename,
  'mime': mime,
  'bytes': bytes,
});

final class NativeBackup implements ProjectBackupAccess {
  const NativeBackup(this.channel);
  final MethodChannel channel;
  @override
  Future<String?> pick(int sizeLimit) async {
    final bytes = await channel.invokeMethod<Uint8List>('pickBackup', {
      'limit': sizeLimit,
    });
    if (bytes == null) return null;
    if (bytes.length > sizeLimit) {
      throw const FormatException('Backup exceeds the import limit.');
    }
    return utf8.decode(bytes);
  }

  @override
  Future<void> download(String name, String text) => _share(
    channel,
    name,
    'application/json',
    Uint8List.fromList(utf8.encode(text)),
  );
}

final class NativeImageDelivery implements ImageDelivery {
  const NativeImageDelivery(this.channel);
  final MethodChannel channel;
  @override
  Future<Uint8List> encodeJpeg(Uint8List whiteBackedPng) async {
    final bytes = await channel.invokeMethod<Uint8List>(
      'encodeJpeg',
      whiteBackedPng,
    );
    if (bytes == null || bytes.isEmpty) {
      throw StateError('JPEG encoder produced no output.');
    }
    return bytes;
  }

  @override
  Future<void> download(String filename, String mime, Uint8List bytes) =>
      _share(channel, filename, mime, bytes);
}
