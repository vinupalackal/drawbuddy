import 'dart:typed_data';

abstract interface class ImageDelivery {
  Future<Uint8List> encodeJpeg(Uint8List whiteBackedPng);
  Future<void> download(String filename, String mime, Uint8List bytes);
}
