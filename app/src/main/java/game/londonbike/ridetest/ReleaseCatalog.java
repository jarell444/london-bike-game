package game.londonbike.ridetest;

import java.util.regex.Pattern;

// GitHub's release order is not a version order. Keep the best eligible APK across pages.
final class ReleaseCatalog {
    static final String REPO = "jarell444/london-bike-game";
    private static final Pattern TAG = Pattern.compile("v[0-9]{1,9}[.][0-9]{1,9}(-beta[.][0-9]{1,9})?");
    private String best;

    String version() { return best; }

    boolean consider(String tag, String name, String state, long size, String digest, String url) {
        if (!TAG.matcher(tag).matches() || !"uploaded".equals(state) ||
                !name.equals("sodden-green-"+tag+".apk") || size<1 || size>150000000 ||
                !digest.matches("sha256:[a-f0-9]{64}") ||
                !url.equals("https://github.com/"+REPO+"/releases/download/"+tag+"/"+name)) return false;
        String candidate=tag.substring(1);
        if (best!=null && !newer(candidate,best)) return false;
        best=candidate;
        return true;
    }

    static boolean newer(String candidate, String current) {
        String[] a=candidate.split("-beta[.]|[.]"), b=current.split("-beta[.]|[.]");
        for (int i=0;i<3;i++) {
            // A stable build outranks every beta of the same major and minor version.
            int x=i<a.length?Integer.parseInt(a[i]):Integer.MAX_VALUE;
            int y=i<b.length?Integer.parseInt(b[i]):Integer.MAX_VALUE;
            if (x!=y) return x>y;
        }
        return false;
    }
}
