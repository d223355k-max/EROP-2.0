from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parent
ns = {"a": "http://schemas.android.com/apk/res/android"}
manifest = ET.parse(root / "app/src/main/AndroidManifest.xml").getroot()
app = manifest.find("application")
assert app is not None
assert app.attrib[f"{{{ns['a']}}}hardwareAccelerated"] == "true"
assert app.attrib[f"{{{ns['a']}}}usesCleartextTraffic"] == "false"
assert app.attrib[f"{{{ns['a']}}}allowBackup"] == "false"
permissions = {node.attrib[f"{{{ns['a']}}}name"] for node in manifest.findall("uses-permission")}
assert "android.permission.INTERNET" in permissions
activity = app.find("activity")
assert activity is not None and activity.attrib[f"{{{ns['a']}}}exported"] == "true"

gradle = (root / "app/build.gradle").read_text(encoding="utf-8")
java = (root / "app/src/main/java/ru/erop/portal/MainActivity.java").read_text(encoding="utf-8")
assert "versionCode 26410" in gradle
assert "versionName '2.6.4.10-alpha'" in gradle
assert 'START_URL = "https://d223355k-max.github.io/EROP-2.0/"' in java
for expected in (
    "setLayerType(View.LAYER_TYPE_HARDWARE, null)",
    "setJavaScriptEnabled(true)",
    "setDomStorageEnabled(true)",
    "setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW)",
    "setAllowFileAccess(false)",
    "setSafeBrowsingEnabled(true)",
    "onRenderProcessGone",
    "onReceivedHttpError",
    "setOnApplyWindowInsetsListener",
):
    assert expected in java, f"Missing behavior: {expected}"
assert "@JavascriptInterface" not in java
assert "setAllowFileAccess(true)" not in java
for path in (root / "app/src/main").rglob("*.xml"):
    ET.parse(path)
print("PASS: manifest and resource XML")
print("PASS: version, package and portal origin")
print("PASS: WebView security, insets and recovery checks")
