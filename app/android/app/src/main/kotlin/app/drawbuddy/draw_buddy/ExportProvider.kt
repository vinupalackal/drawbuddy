package app.drawbuddy.draw_buddy

import android.content.ContentProvider
import android.content.ContentValues
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.OpenableColumns
import java.io.File
import java.io.FileNotFoundException

/** Read-only, URI-granted access to one disposable export. */
class ExportProvider : ContentProvider() {
    override fun onCreate() = true

    private fun file(uri: Uri): File {
        val parts = uri.pathSegments
        if (parts.size != 2 ||
            !parts[0].matches(Regex("[a-f0-9-]{36}")) ||
            !parts[1].matches(Regex("[A-Za-z0-9_-]+\\.[A-Za-z0-9]+"))) {
            throw FileNotFoundException()
        }
        val base = File(requireNotNull(context).cacheDir, "draw-buddy-exports").canonicalFile
        val file = File(File(base, parts[0]), parts[1]).canonicalFile
        if (!file.path.startsWith(base.path + File.separator) || !file.isFile) {
            throw FileNotFoundException()
        }
        return file
    }

    override fun getType(uri: Uri): String = when (file(uri).extension.lowercase()) {
        "drawbuddy" -> "application/json"
        "png" -> "image/png"
        "jpg", "jpeg" -> "image/jpeg"
        "svg" -> "image/svg+xml"
        else -> "application/octet-stream"
    }

    override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor {
        if (mode != "r") throw FileNotFoundException()
        return ParcelFileDescriptor.open(file(uri), ParcelFileDescriptor.MODE_READ_ONLY)
    }

    override fun query(uri: Uri, projection: Array<out String>?, selection: String?,
        selectionArgs: Array<out String>?, sortOrder: String?): Cursor {
        val export = file(uri)
        val columns = projection ?: arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE)
        return MatrixCursor(columns).apply {
            addRow(columns.map { column ->
                when (column) {
                    OpenableColumns.DISPLAY_NAME -> export.name
                    OpenableColumns.SIZE -> export.length()
                    else -> null
                }
            })
        }
    }

    override fun insert(uri: Uri, values: ContentValues?): Uri? = throw UnsupportedOperationException()
    override fun delete(uri: Uri, selection: String?, selectionArgs: Array<out String>?): Int =
        throw UnsupportedOperationException()
    override fun update(uri: Uri, values: ContentValues?, selection: String?, selectionArgs: Array<out String>?): Int =
        throw UnsupportedOperationException()
}
