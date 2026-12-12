import 'dart:typed_data';

import 'image_delivery.dart';

import 'dart:convert';
import 'dart:js_interop';

import 'package:platform_adapters/platform_adapters.dart';

@JS('drawBuddyProjects')
external JSPromise<JSString> _projects(JSString request);
@JS('drawBuddyPickBackup')
external JSPromise<JSString?> _pick(JSNumber limit);
@JS('drawBuddyDownloadBackup')
external void _download(JSString name, JSString text);

ProjectRepository createProjectRepository() => ProjectRepository(
  (request) async => decodeProjectResponse(
    (await _projects(jsonEncode(request).toJS).toDart).toDart,
  ),
);

ProjectBackupAccess createProjectBackupAccess() => _BackupAccess();

final class _BackupAccess implements ProjectBackupAccess {
  @override
  Future<String?> pick(int sizeLimit) async =>
      (await _pick(sizeLimit.toJS).toDart)?.toDart;

  @override
  Future<void> download(String name, String text) async =>
      _download(name.toJS, text.toJS);
}

@JS('drawBuddyUnsaved')
external void _warnUnsaved(JSBoolean dirty);
void warnUnsavedProject(bool dirty) => _warnUnsaved(dirty.toJS);

@JS('drawBuddyEncodeJpeg')
external JSPromise<JSUint8Array> _encodeJpeg(JSUint8Array bytes);
@JS('drawBuddyDownloadImage')
external void _downloadImage(JSString name, JSString mime, JSUint8Array bytes);

ImageDelivery createImageDelivery() => _ImageDelivery();

final class _ImageDelivery implements ImageDelivery {
  @override
  Future<Uint8List> encodeJpeg(Uint8List whiteBackedPng) async =>
      (await _encodeJpeg(whiteBackedPng.toJS).toDart).toDart;

  @override
  Future<void> download(String filename, String mime, Uint8List bytes) async =>
      _downloadImage(filename.toJS, mime.toJS, bytes.toJS);
}
