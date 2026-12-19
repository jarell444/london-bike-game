package game.londonbike.ridetest;

import android.app.Activity;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;

public final class RideActivity extends Activity {
    private WebView game;
    private String pendingSave;
    private static final int EXPORT = 41, IMPORT = 42;

    // The WebView only hosts the bundled game. File access stays with the system picker.
    public final class SaveFiles {
        @android.webkit.JavascriptInterface public String readCheckpoint() {
            return getSharedPreferences("progress", MODE_PRIVATE).getString("checkpoint", "");
        }

        @android.webkit.JavascriptInterface public boolean storeCheckpoint(String json) {
            if (json == null || json.length() > 65536) return false;
            // Complete the write before handing control to Android's installer.
            return getSharedPreferences("progress", MODE_PRIVATE).edit()
                    .putString("checkpoint", json).commit();
        }

        @android.webkit.JavascriptInterface public void exportSave(String json) {
            runOnUiThread(() -> {
                pendingSave = json;
                pick(android.content.Intent.ACTION_CREATE_DOCUMENT, EXPORT);
            });
        }
        @android.webkit.JavascriptInterface public void importSave() {
            runOnUiThread(() -> pick(android.content.Intent.ACTION_OPEN_DOCUMENT, IMPORT));
        }
    }

    private void pick(String action, int request) {
        android.content.Intent intent = new android.content.Intent(action);
        intent.addCategory(android.content.Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        if (request == EXPORT) intent.putExtra(android.content.Intent.EXTRA_TITLE, "sodden-green.json");
        try {
            startActivityForResult(intent, request);
        } catch (android.content.ActivityNotFoundException e) {
            game.evaluateJavascript("backupMessage('No document picker available.')", null);
        }
    }

    @Override protected void onActivityResult(int request, int result, android.content.Intent data) {
        super.onActivityResult(request, result, data);
        if (result != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        String save = pendingSave;
        pendingSave = null;
        new Thread(() -> {
            try {
                if (request == EXPORT && save != null) {
                    try (java.io.OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                        out.write(save.getBytes("UTF-8"));
                    }
                    runOnUiThread(() -> game.evaluateJavascript("backupMessage('Progress exported.')", null));
                } else if (request == IMPORT) {
                    try (java.io.InputStream in = getContentResolver().openInputStream(uri)) {
                        java.io.ByteArrayOutputStream buf = new java.io.ByteArrayOutputStream();
                        byte[] bytes = new byte[4096];
                        int n;
                        while ((n = in.read(bytes)) != -1) {
                            if (buf.size() + n > 65536) throw new java.io.IOException();
                            buf.write(bytes, 0, n);
                        }
                        String json = org.json.JSONObject.quote(buf.toString("UTF-8"));
                        runOnUiThread(() -> game.evaluateJavascript("restoreProgress(" + json + ")", null));
                    }
                }
            } catch (Exception e) {
                runOnUiThread(() -> game.evaluateJavascript("backupMessage('Could not read or write backup.')", null));
            }
        }).start();
    }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);

        // Extend edge-to-edge into the display cutout (camera punch-out) area on Android 9+
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        applyImmersiveMode();

        game = new WebView(this);
        game.setWebChromeClient(new android.webkit.WebChromeClient());
        game.addJavascriptInterface(new SaveFiles(), "SaveFiles");
        game.addJavascriptInterface(new Updates(this, game), "GameUpdates");
        setContentView(game);
        WebView.setWebContentsDebuggingEnabled(false);

        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(false);

        // Allow only the bundled APK asset via Android's native /android_asset/ handler.
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && "file".equals(uri.getScheme())
                        && uri.getPath() != null && uri.getPath().startsWith("/android_asset/")) {
                    return null;
                }
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Blocked", null,
                        new ByteArrayInputStream(new byte[0]));
            }
        });

        game.loadUrl("file:///android_asset/game.html");
    }

    private void applyImmersiveMode() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) applyImmersiveMode();
    }

    @Override protected void onPause() {
        game.evaluateJavascript("window.setRidePaused?.(true)", null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        game.evaluateJavascript("window.setRidePaused?.(false)", null);
    }
    @Override protected void onDestroy() { game.destroy(); super.onDestroy(); }
}
