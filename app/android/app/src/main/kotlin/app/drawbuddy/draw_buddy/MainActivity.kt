package app.drawbuddy.draw_buddy

import android.app.Activity
import android.content.ClipData
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Bundle
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.UUID

class MainActivity : FlutterActivity() {
    private var picker: Pair<MethodChannel.Result, Int>? = null
    private val pickRequest = 18490
    private val exports get() = File(cacheDir, "draw-buddy-exports")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val cutoff = System.currentTimeMillis() - 24 * 60 * 60 * 1000L
        exports.listFiles()?.filter { it.lastModified() < cutoff }?.forEach { it.deleteRecursively() }
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "app.drawbuddy/local-projects")
            .setMethodCallHandler { call, result ->
                try {
                    when (call.method) {
                        "applicationId" -> result.success(packageName)
                        "storageDirectory" -> result.success(File(noBackupFilesDir, "draw-buddy-projects").absolutePath)
                        "pickBackup" -> {
                            val limit = call.argument<Int>("limit") ?: error("Missing import limit")
                            require(limit in 1..12 * 1024 * 1024)
                            check(picker == null)
                            val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                                addCategory(Intent.CATEGORY_OPENABLE)
                                type = "*/*"
                            }
                            startActivityForResult(intent, pickRequest)
                            picker = result to limit
                        }
                        "shareFile" -> {
                            share(
                                requireNotNull(call.argument<String>("name")),
                                requireNotNull(call.argument<String>("mime")),
                                requireNotNull(call.argument<ByteArray>("bytes"))
                            )
                            result.success(null)
                        }
                        "encodeJpeg" -> result.success(encodeJpeg(call.arguments as ByteArray))
                        else -> result.notImplemented()
                    }
                } catch (_: Exception) {
                    result.error("NATIVE_FILE", "Draw Buddy could not complete the file operation.", null)
                }
            }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != pickRequest) return
        val (result, limit) = picker ?: return
        picker = null
        val uri = data?.data
        if (resultCode != Activity.RESULT_OK || uri == null) {
            result.success(null)
            return
        }
        try {
            val bytes = requireNotNull(contentResolver.openInputStream(uri)).use { stream ->
                val output = ByteArrayOutputStream()
                val buffer = ByteArray(16_384)
                while (true) {
                    val read = stream.read(buffer)
                    if (read < 0) break
                    require(output.size() + read <= limit)
                    output.write(buffer, 0, read)
                }
                output.toByteArray()
            }
            result.success(bytes)
        } catch (_: Exception) {
            result.error("BACKUP_READ", "The selected backup could not be read or exceeded the import limit.", null)
        }
    }

    private fun share(name: String, mime: String, bytes: ByteArray) {
        require(name.length <= 200 && name.matches(Regex("[A-Za-z0-9_-]+\\.[A-Za-z0-9]+")))
        require(mime in setOf("application/json", "image/png", "image/jpeg", "image/svg+xml"))
        require(bytes.size in 1..(64 * 1024 * 1024))
        val folder = File(exports, UUID.randomUUID().toString())
        check(folder.mkdirs())
        try {
            val file = File(folder, name)
            file.writeBytes(bytes)
            val uri = android.net.Uri.Builder()
                .scheme("content").authority("${packageName}.drawbuddy.exports")
                .appendPath(folder.name).appendPath(name).build()
            val payload = Intent(Intent.ACTION_SEND).apply {
                type = mime
                putExtra(Intent.EXTRA_STREAM, uri)
                clipData = ClipData.newUri(contentResolver, name, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(Intent.createChooser(payload, null))
        } catch (error: Exception) {
            folder.deleteRecursively()
            throw error
        }
    }

    private fun encodeJpeg(source: ByteArray): ByteArray {
        val bitmap = requireNotNull(BitmapFactory.decodeByteArray(source, 0, source.size))
        try {
            val stream = ByteArrayOutputStream()
            check(bitmap.compress(Bitmap.CompressFormat.JPEG, 92, stream))
            return stream.toByteArray()
        } finally {
            bitmap.recycle()
        }
    }
}
