export 'project_platform_stub.dart'
    if (dart.library.io) 'project_platform_native.dart'
    if (dart.library.js_interop) 'project_platform_web.dart';
