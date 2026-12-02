package com.busandrop.app;

import java.net.URI;

/** Pure URI policy shared by the activity and host-side tests. */
public final class NavigationPolicy {
    public static final String ORIGIN = "https://busandrop.vercel.app";
    public static final String CALLBACK = ORIGIN + "/busandrop/auth/callback";
    public static final String LOGIN = ORIGIN + "/busandrop/login";
    private NavigationPolicy() {}
    static URI parse(String value) {
        try { return new URI(value); } catch (Exception ignored) { return null; }
    }
    static boolean isCleanHttps(URI uri) {
        return uri != null && "https".equals(uri.getScheme()) && uri.getHost() != null
            && uri.getUserInfo() == null && uri.getPort() == -1;
    }
    public static boolean isAppUrl(String value) {
        URI uri = parse(value);
        if (!isCleanHttps(uri) || !"busandrop.vercel.app".equals(uri.getHost())) return false;
        String path = uri.normalize().getPath();
        return path != null && (path.equals("/busandrop") || path.startsWith("/busandrop/"))
            && !uri.getRawPath().contains("%") && !path.contains("\\");
    }
    public static boolean isExternalUrl(String value) {
        URI uri = parse(value);
        if (uri == null || uri.getUserInfo() != null) return false;
        if ("https".equals(uri.getScheme())) return isCleanHttps(uri);
        return "mailto".equals(uri.getScheme()) || "tel".equals(uri.getScheme());
    }
}
