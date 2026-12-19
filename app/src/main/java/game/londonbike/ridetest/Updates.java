package game.londonbike.ridetest;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.*;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONObject;

// Only native code can select a download. The WebView stays offline.
public final class Updates {
    private static final int PAGE_SIZE = 50;
    private static final String MIME = "application/vnd.android.package-archive";
    private final Activity app;
    private final WebView game;
    private final File apk;
    private JSONObject asset;
    private String version;
    private volatile String action = "CHECK";

    Updates(Activity app, WebView game) {
        this.app = app;
        this.game = game;
        apk = new File(app.getCacheDir(), "update.apk");
    }

    private void status(String text, String next) {
        app.runOnUiThread(() -> {
            if (app.isDestroyed()) return;
            action = next;
            game.evaluateJavascript("window.updateStatus(" + JSONObject.quote(text) + "," +
                JSONObject.quote(next) + ")", null);
        });
    }

    private HttpsURLConnection open(String url) throws Exception {
        for (int hop=0; hop<5; hop++) {
            URL address = new URL(url);
            String host = address.getHost();
            if (!"https".equals(address.getProtocol()) ||
                !(host.equals("api.github.com") || host.equals("github.com") ||
                  host.endsWith(".githubusercontent.com"))) throw new IOException();
            HttpsURLConnection c = (HttpsURLConnection)address.openConnection();
            c.setConnectTimeout(12000);
            c.setReadTimeout(25000);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("User-Agent","Sodden-Green-Android");
            c.setUseCaches(false);
            int code = c.getResponseCode();
            if (code == 200) return c;
            String dest = c.getHeaderField("Location");
            c.disconnect();
            if (code<300 || code>=400 || dest==null) throw new IOException();
            url = new URL(address,dest).toString();
        }
        throw new IOException();
    }

    private JSONArray releases(int page) throws Exception {
        HttpsURLConnection c = open("https://api.github.com/repos/"+ReleaseCatalog.REPO+
            "/releases?per_page="+PAGE_SIZE+"&page="+page);
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (InputStream in = c.getInputStream()) {
            byte[] buf = new byte[8192];
            for (int n; (n=in.read(buf))!=-1;) {
                if (bytes.size()+n>2000000) throw new IOException();
                bytes.write(buf,0,n);
            }
        } finally { c.disconnect(); }
        return new JSONArray(bytes.toString("UTF-8"));
    }

    private void check() throws Exception {
        asset=null;
        version=null;
        ReleaseCatalog catalog=new ReleaseCatalog();
        String notes="";
        for (int page=1; ;page++) {
            JSONArray list=releases(page);
            for (int i=0;i<list.length();i++) {
                JSONObject r=list.getJSONObject(i);
                if (r.optBoolean("draft")) continue;
                JSONArray files=r.optJSONArray("assets");
                if (files==null) continue;
                for (int j=0;j<files.length();j++) {
                    JSONObject a=files.getJSONObject(j);
                    if (catalog.consider(r.optString("tag_name"),a.optString("name"),a.optString("state"),
                            a.optLong("size"),a.optString("digest"),a.optString("browser_download_url"))) {
                        asset=a;
                        notes=r.optString("body","");
                    }
                }
            }
            if (list.length()<PAGE_SIZE) break;
        }
        version=catalog.version();
        if (version==null) {
            status("No published beta available yet.","CHECK");
            return;
        }
        String current=app.getPackageManager().getPackageInfo(app.getPackageName(),0).versionName;
        if (!ReleaseCatalog.newer(version,current)) {
            status("Up to date · "+current,"CHECK");
            return;
        }
        status("v"+version+" · "+Math.round(asset.getLong("size")/100000.0)/10.0+" MB\n"+
            notes.substring(0,Math.min(350,notes.length())),"DOWNLOAD");
    }

    private void download() throws Exception {
        long size=asset.getLong("size");
        if (size<1 || size>150000000) throw new IOException();
        HttpsURLConnection c=open(asset.getString("browser_download_url"));
        try (InputStream in=c.getInputStream(); OutputStream out=new FileOutputStream(apk)) {
            byte[] buf=new byte[32768];
            int total=0, last=-1;
            for (int n;(n=in.read(buf))!=-1;) {
                total+=n;
                if (total>size) throw new IOException();
                out.write(buf,0,n);
                int pct=(int)(total*100L/size);
                if (pct!=last) status("Downloading · "+pct+"%","");
                last=pct;
            }
            if (total!=size) throw new IOException();
        } finally { c.disconnect(); }
    }

    @SuppressWarnings("deprecation")
    private void verify() throws Exception {
        MessageDigest md=MessageDigest.getInstance("SHA-256");
        try (InputStream in=new FileInputStream(apk)) {
            byte[] buf=new byte[32768];
            for (int n;(n=in.read(buf))!=-1;) md.update(buf,0,n);
        }
        StringBuilder hex=new StringBuilder("sha256:");
        for (byte b:md.digest()) hex.append(String.format("%02x",b&255));
        if (!hex.toString().equals(asset.getString("digest"))) throw new IOException();
        PackageManager pm=app.getPackageManager();
        PackageInfo self=pm.getPackageInfo(app.getPackageName(),PackageManager.GET_SIGNATURES);
        PackageInfo update=pm.getPackageArchiveInfo(apk.getAbsolutePath(),PackageManager.GET_SIGNATURES);
        if (update==null || !self.packageName.equals(update.packageName) ||
            !version.equals(update.versionName) || update.versionCode<=self.versionCode ||
            self.signatures==null || self.signatures.length==0 ||
            !Arrays.equals(self.signatures,update.signatures)) throw new IOException();
    }

    private void install() {
        if (app.isDestroyed()) return;
        try {
            if (!app.getPackageManager().canRequestPackageInstalls()) {
                status("Allow updates from Sodden Green, then tap Install again.","INSTALL");
                app.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:"+app.getPackageName())));
                return;
            }
            app.startActivity(new Intent(Intent.ACTION_VIEW)
                .setDataAndType(Uri.parse("content://"+app.getPackageName()+".updates/update.apk"),MIME)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
            status("Finish installation in Android.","INSTALL");
        } catch (RuntimeException e) { status("Installer unavailable. Check Android settings.","CHECK"); }
    }

    @JavascriptInterface public synchronized void runAction() {
        String todo=action;
        if (todo.isEmpty()) return;
        action="";
        new Thread(() -> {
            try {
                if ("CHECK".equals(todo)) { check(); return; }
                if ("DOWNLOAD".equals(todo)) download();
                verify();
                if ("INSTALL".equals(todo)) app.runOnUiThread(this::install);
                else status("Verified v"+version+" · Ready to update","INSTALL");
            } catch (Exception e) {
                status("CHECK".equals(todo) ? "Cannot reach GitHub. Check your internet connection or try again later. You can keep playing offline." :
                    "Download or verification failed. Nothing installed.","CHECK");
            }
        }).start();
    }
}
