package com.busandrop.app;

import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.util.LinkedHashMap;
import java.util.Map;

/** PKCE verifier and credentials remain in the original WebView's web auth client. */
public final class OAuthRoute {
    public static final String SCHEME = "com.busandrop.app";
    public static final String NATIVE_CALLBACK = SCHEME + "://auth/callback";
    private OAuthRoute() {}
    private static Map<String,String> query(URI uri) {
        Map<String,String> result = new LinkedHashMap<>();
        if (uri.getRawQuery() == null) return result;
        try {
            for (String pair : uri.getRawQuery().split("&")) {
                String[] bits = pair.split("=", 2);
                String key = URLDecoder.decode(bits[0], "UTF-8");
                String val = bits.length == 2 ? URLDecoder.decode(bits[1], "UTF-8") : "";
                if (result.containsKey(key)) return null;
                result.put(key, val);
            }
        } catch (Exception ignored) { return null; }
        return result;
    }
    private static String encode(String value) {
        try { return URLEncoder.encode(value, "UTF-8"); } catch (Exception ignored) { throw new IllegalArgumentException(); }
    }
    public static String authorizationUrl(String value) {
        URI uri = NavigationPolicy.parse(value);
        if (!NavigationPolicy.isCleanHttps(uri) || !"yinxfrdkxohyttmkuaxa.supabase.co".equals(uri.getHost())
            || !"/auth/v1/authorize".equals(uri.getPath()) || uri.getFragment() != null) return null;
        Map<String,String> q = query(uri);
        if (q == null || !("google".equals(q.get("provider")) || "apple".equals(q.get("provider")))
            || !NavigationPolicy.CALLBACK.equals(q.get("redirect_to"))
            || !"s256".equalsIgnoreCase(q.get("code_challenge_method"))
            || q.get("code_challenge") == null || !q.get("code_challenge").matches("[A-Za-z0-9_-]{43}")) return null;
        q.put("redirect_to", NATIVE_CALLBACK);
        StringBuilder url = new StringBuilder("https://yinxfrdkxohyttmkuaxa.supabase.co/auth/v1/authorize?");
        for (Map.Entry<String,String> e : q.entrySet()) url.append(encode(e.getKey())).append('=').append(encode(e.getValue())).append('&');
        return url.substring(0, url.length()-1);
    }
    public static String webCallback(String value) {
        URI uri = NavigationPolicy.parse(value);
        if (uri == null || !SCHEME.equals(uri.getScheme()) || !"auth".equals(uri.getHost())
            || !"/callback".equals(uri.getPath()) || uri.getUserInfo() != null || uri.getPort() != -1) return null;
        String fragment = uri.getRawFragment();
        if (fragment != null && !fragment.isEmpty() && !fragment.equals("sb") && !fragment.equals("sb=")) return null;
        Map<String,String> q = query(uri);
        if (q == null || q.size() != 1 || !q.containsKey("code")) return null;
        String code = q.get("code");
        if (code.isEmpty() || code.length() > 4096 || code.chars().anyMatch(Character::isISOControl)) return null;
        return NavigationPolicy.CALLBACK + "?code=" + encode(code);
    }
}
