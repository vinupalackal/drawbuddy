package app.drawbuddy.draw_buddy

import android.accessibilityservice.AccessibilityServiceInfo
import android.app.Activity
import android.app.Instrumentation
import android.os.Bundle
import android.os.SystemClock
import android.graphics.Rect
import android.view.InputDevice
import android.view.MotionEvent
import android.view.accessibility.AccessibilityNodeInfo

/** OS-injected input driver. Targets exclusively an isolated acceptance package. */
class NativeAcceptanceInstrumentation : Instrumentation() {
    private lateinit var args: Bundle

    override fun onCreate(arguments: Bundle?) {
        super.onCreate(arguments)
        args = arguments ?: Bundle()
        start()
    }

    override fun onStart() {
        val result = Bundle()
        try {
            val id = targetContext.packageName
            check(Regex("app\\.drawbuddy\\.acceptance\\.r[a-f0-9]{12}").matches(id))
            uiAutomation.serviceInfo = uiAutomation.serviceInfo.apply {
                flags = flags or AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS
            }
            val launch = checkNotNull(targetContext.packageManager.getLaunchIntentForPackage(id))
            startActivitySync(launch)
            val home = node("home.free-drawing-studio")
            val bounds = Rect().also(home::getBoundsInScreen)
            tap(bounds.exactCenterX(), bounds.exactCenterY())
            when (args.getString("scenario")) {
                "N07" -> pinch()
                "N09", "N11" -> landscape(args.getString("scenario") == "N11")
                else -> error("Unsupported instrumentation scenario")
            }
            result.putString("nativeAcceptance", "PASS")
            finish(Activity.RESULT_OK, result)
        } catch (error: Exception) {
            result.putString("nativeAcceptance", "FAIL")
            result.putString("message", error.message)
            finish(Activity.RESULT_CANCELED, result)
        }
    }

    private fun node(id: String): AccessibilityNodeInfo {
        val end = SystemClock.uptimeMillis() + 12000
        while (SystemClock.uptimeMillis() < end) {
            val root = uiAutomation.rootInActiveWindow
            val found = root?.let { find(it, id) }
            if (found != null) return found
            SystemClock.sleep(100)
        }
        error("Missing semantic identifier $id")
    }

    private fun find(node: AccessibilityNodeInfo, id: String): AccessibilityNodeInfo? {
        if (node.viewIdResourceName == id || node.viewIdResourceName?.endsWith(":id/$id") == true) return node
        for (index in 0 until node.childCount) {
            val hit = node.getChild(index)?.let { find(it, id) }
            if (hit != null) return hit
        }
        return null
    }

    private fun canvas(): Rect = Rect().also(node("studio.canvas")::getBoundsInScreen)
    private fun field(name: String): Double {
        val state = node("studio.canvas")
        val parts = listOf(state.text, state.contentDescription, state.stateDescription)
        return parts.firstNotNullOfOrNull { text ->
            Regex("$name=(-?[0-9]+(?:\\.[0-9]+)?)").find(text.orEmpty())?.groupValues?.get(1)?.toDouble()
        } ?: error("Canvas did not expose $name")
    }
    private fun event(down: Long, action: Int, vararg coordinates: Pair<Float, Float>) {
        val props = Array(coordinates.size) { index ->
            MotionEvent.PointerProperties().apply { id = index; toolType = MotionEvent.TOOL_TYPE_FINGER }
        }
        val points = Array(coordinates.size) { index ->
            MotionEvent.PointerCoords().apply {
                x = coordinates[index].first; y = coordinates[index].second; pressure = 1f; size = 1f
            }
        }
        val input = MotionEvent.obtain(down, SystemClock.uptimeMillis(), action, points.size, props, points,
            0, 0, 1f, 1f, 0, 0, InputDevice.SOURCE_TOUCHSCREEN, 0)
        try { check(uiAutomation.injectInputEvent(input, true)) } finally { input.recycle() }
        SystemClock.sleep(35)
    }

    private fun tap(x: Float, y: Float) {
        val start = SystemClock.uptimeMillis()
        event(start, MotionEvent.ACTION_DOWN, x to y)
        event(start, MotionEvent.ACTION_UP, x to y)
    }

    private fun draw(bounds: Rect) {
        val x = bounds.exactCenterX()
        val y = bounds.exactCenterY()
        val end = x + bounds.width() * 0.08f to y + bounds.height() * 0.06f
        val start = SystemClock.uptimeMillis()
        event(start, MotionEvent.ACTION_DOWN, x to y)
        event(start, MotionEvent.ACTION_MOVE, end)
        event(start, MotionEvent.ACTION_UP, end)
    }

    private fun twoFinger(from: Float, to: Float, translation: Float = 6f) {
        val bounds = canvas()
        val half = minOf(bounds.width(), bounds.height()) / 2f
        val y = bounds.exactCenterY()
        val x = bounds.exactCenterX()
        val start = SystemClock.uptimeMillis()
        event(start, MotionEvent.ACTION_DOWN, x - from * half to y)
        event(start, MotionEvent.ACTION_MOVE, x - from * half + 4 to y)
        event(start, MotionEvent.ACTION_MOVE, x - from * half to y)
        event(start, MotionEvent.ACTION_POINTER_DOWN or (1 shl MotionEvent.ACTION_POINTER_INDEX_SHIFT),
            x - from * half to y, x + from * half to y)
        val destinationY = y + translation
        event(start, MotionEvent.ACTION_MOVE, x - to * half to destinationY, x + to * half to destinationY)
        event(start, MotionEvent.ACTION_POINTER_UP or (1 shl MotionEvent.ACTION_POINTER_INDEX_SHIFT),
            x - to * half to destinationY, x + to * half to destinationY)
        event(start, MotionEvent.ACTION_MOVE, x - to * half to destinationY + 4)
        event(start, MotionEvent.ACTION_UP, x - to * half to destinationY + 4)
    }

    private fun pinch() {
        draw(canvas())
        check(field("ink") == 1.0)
        val zoom = field("zoom")
        val pan = field("panY")
        val inkHash = field("hash")
        twoFinger(.2f, .4f)
        val enlarged = field("zoom")
        check(enlarged > zoom && field("panY") != pan && field("ink") == 1.0)
        twoFinger(.4f, .25f)
        val beforePan = field("zoom")
        check(beforePan < enlarged && field("ink") == 1.0 && field("hash") == inkHash)
        val beforePanY = field("panY")
        val dpr = field("dpr")
        val translation = 12f
        twoFinger(.25f, .25f, translation)
        val afterPan = field("zoom")
        val afterPanY = field("panY")
        // One native input pixel in the app's logical viewport coordinates.
        check(kotlin.math.abs((afterPanY - beforePanY) * dpr - translation) <= 1.0) {
            "Equal-spacing native pan: expected ${translation}px; observed ${(afterPanY - beforePanY) * dpr}px"
        }
        val panBounds = canvas()
        val contactSpan = minOf(panBounds.width(), panBounds.height()) * .25
        check(kotlin.math.abs(afterPan / beforePan - 1) * contactSpan <= 1.0)
        check(field("ink") == 1.0 && field("hash") == inkHash)
        val bounds = canvas()
        val x = bounds.exactCenterX()
        val y = bounds.exactCenterY()
        val start = SystemClock.uptimeMillis()
        event(start, MotionEvent.ACTION_DOWN, x to y)
        event(start, MotionEvent.ACTION_MOVE, x + 10f to y + 10f)
        event(start, MotionEvent.ACTION_CANCEL, x + 10f to y + 10f)
        check(field("ink") == 1.0)
        draw(bounds)
        check(field("ink") == 2.0)
    }

    private fun landscape(drawAfter: Boolean) {
        draw(canvas())
        check(field("ink") == 1.0)
        try {
            check(uiAutomation.setRotation(android.app.UiAutomation.ROTATION_FREEZE_90))
            SystemClock.sleep(1200)
            val bounds = canvas()
            check(bounds.width() > bounds.height() && field("ink") == 1.0)
            if (drawAfter) {
                draw(bounds)
                check(field("ink") == 2.0)
            }
        } finally {
            uiAutomation.setRotation(android.app.UiAutomation.ROTATION_UNFREEZE)
        }
    }
}
