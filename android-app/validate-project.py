from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parent
manifest = ET.parse(root / "app/src/main/AndroidManifest.xml").getroot()
app = manifest.find("application")
assert app is not None
assert app.attrib["{http://schemas.android.com/apk/res/android}allowBackup"] == "false"
activity = app.find("activity")
assert activity is not None and activity.attrib["{http://schemas.android.com/apk/res/android}exported"] == "true"

gradle = (root / "app/build.gradle").read_text(encoding="utf-8")
main = (root / "app/src/main/java/ru/erop/nativeapp/MainActivity.kt").read_text(encoding="utf-8")
store = (root / "app/src/main/java/ru/erop/nativeapp/PortalStore.kt").read_text(encoding="utf-8")
assert "versionCode 26413" in gradle and "versionName '2.6.4.13-alpha'" in gradle
assert "class MainActivity" in main and "setContent" in main
assert "ModalNavigationDrawer" in main and "RoleChooser" in main
assert "class PortalStore" in store and "SQLiteOpenHelper" in store
assert "EROP_NATIVE_READY" in main
assert "android.webkit.WebView" not in main
assert "android.permission.INTERNET" not in (root / "app/src/main/AndroidManifest.xml").read_text(encoding="utf-8")
for path in (root / "app/src/main").rglob("*.xml"):
    ET.parse(path)
print("PASS: native Kotlin/Compose application structure")
print("PASS: offline manifest and SQLite persistence")
print("PASS: version and XML resources")
