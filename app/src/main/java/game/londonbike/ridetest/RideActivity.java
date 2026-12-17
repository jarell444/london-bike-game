package game.londonbike.ridetest;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;

public final class RideActivity extends Activity {
    private static final String APP_HOST = "ride.invalid";
    private static final String APP_URL = "https://" + APP_HOST + "/game.html";
    private WebView game;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        game = new WebView(this);
        setContentView(game);
        WebView.setWebContentsDebuggingEnabled(false);

        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(false);

        // Stream the bundled game.html directly from APK assets over a synthetic HTTPS origin.
        // This avoids Android WebView's data-URI size limit while keeping all external traffic blocked.
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && "https".equals(uri.getScheme()) && APP_HOST.equals(uri.getHost())) {
                    String path = uri.getPath();
                    if ("/game.html".equals(path) || "/".equals(path) || path == null || path.isEmpty()) {
                        try {
                            InputStream assetStream = getAssets().open("game.html");
                            return new WebResourceResponse("text/html", "UTF-8", 200, "OK", null, assetStream);
                        } catch (IOException e) {
                            return new WebResourceResponse("text/plain", "UTF-8", 500, "Asset Error", null,
                                    new ByteArrayInputStream(new byte[0]));
                        }
                    }
                    if ("/favicon.ico".equals(path)) {
                        return new WebResourceResponse("image/x-icon", null, 204, "No Content", null,
                                new ByteArrayInputStream(new byte[0]));
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Blocked", null,
                        new ByteArrayInputStream(new byte[0]));
            }
        });

        game.loadUrl(APP_URL);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override protected void onPause() { game.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); game.onResume(); }
    @Override protected void onDestroy() { game.destroy(); super.onDestroy(); }
}
