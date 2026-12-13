import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:platform_adapters/native_project_store.dart';
import 'package:platform_adapters/platform_adapters.dart';

import 'image_delivery.dart';
import 'native_file_handoff.dart';
import 'native_acceptance_lease.dart';

const _channel = MethodChannel('app.drawbuddy/local-projects');
Future<NativeProjectStore>? _store;
Future<NativeAcceptanceLease>? _leaseProbe;

Future<NativeProjectStore> _openStore() async {
  final path = await _channel.invokeMethod<String>('storageDirectory');
  if (path == null || path.isEmpty) {
    throw StateError('Missing native storage directory.');
  }
  return NativeProjectStore(Directory(path));
}

ProjectRepository? createProjectRepository() =>
    Platform.isIOS || Platform.isAndroid
    ? ProjectRepository((request) async {
        final opening = _store ??= _openStore();
        final NativeProjectStore store;
        try {
          store = await opening;
        } catch (_) {
          if (identical(_store, opening)) _store = null;
          rethrow;
        }
        if (Platform.isIOS &&
            kDebugMode &&
            const bool.fromEnvironment(
              'DRAW_BUDDY_RETAIN_ACCEPTANCE_SEMANTICS',
            )) {
          final probe = await (_leaseProbe ??= _openLeaseProbe(store));
          return probe.call(request);
        }
        return store.call(request);
      })
    : null;

Future<NativeAcceptanceLease> _openLeaseProbe(NativeProjectStore store) async {
  final identity = await _channel.invokeMethod<String>('applicationId');
  return NativeAcceptanceLease(store, identity ?? '');
}

bool get _nativeMobile => Platform.isIOS || Platform.isAndroid;

ProjectBackupAccess? createProjectBackupAccess() =>
    _nativeMobile ? const NativeBackup(_channel) : null;
ImageDelivery? createImageDelivery() =>
    _nativeMobile ? const NativeImageDelivery(_channel) : null;
void warnUnsavedProject(bool dirty) {}
