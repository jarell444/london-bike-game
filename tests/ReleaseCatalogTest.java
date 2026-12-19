package game.londonbike.ridetest;

import java.util.Scanner;

public class ReleaseCatalogTest {
    private static boolean add(ReleaseCatalog catalog, String tag) {
        String name="sodden-green-"+tag+".apk";
        return catalog.consider(tag,name,"uploaded",123,"sha256:"+"a".repeat(64),
            "https://github.com/"+ReleaseCatalog.REPO+"/releases/download/"+tag+"/"+name);
    }

    public static void main(String[] args) {
        ReleaseCatalog c=new ReleaseCatalog();
        assert add(c,"v2.0-beta.9");
        assert !add(c,"v2.0-beta.8");
        assert add(c,"v2.0-beta.10");
        assert !add(c,"v2.0-beta.1-build.49");
        assert !add(c,"v2.0-beta.99999999999");
        assert !c.consider("v2.0-beta.12","sodden-green-v2.0-beta.12.apk","uploaded",1,
            "sha256:"+"b".repeat(64),"https://example.org/file.apk");
        assert "2.0-beta.10".equals(c.version());
        assert add(c,"v2.0-beta.11");
        assert !add(c,"v2.0-beta.11");
        assert add(c,"v2.0");
        assert !add(c,"v2.0-beta.99");
        assert add(c,"v2.1-beta.1");
        if (args.length>0) {
            ReleaseCatalog live=new ReleaseCatalog();
            Scanner rows=new Scanner(System.in);
            while (rows.hasNextLine()) {
                String[] a=rows.nextLine().split("\t",-1);
                live.consider(a[0],a[1],a[2],Long.parseLong(a[3]),a[4],a[5]);
            }
            if (!args[0].equals(live.version())) throw new AssertionError(live.version());
            System.out.println("Selected "+live.version());
        }
    }
}
