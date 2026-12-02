package com.busandrop.app;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

public final class RouteTests {
    private static int count;
    private static void check(boolean result, String name) { count++; if(!result)throw new AssertionError(name); }
    private static String enc(String value) { return URLEncoder.encode(value,StandardCharsets.UTF_8); }
    public static void main(String[] args) {
        String auth="https://yinxfrdkxohyttmkuaxa.supabase.co/auth/v1/authorize?provider=google&redirect_to="+enc(NavigationPolicy.CALLBACK)+"&code_challenge="+"a".repeat(43)+"&code_challenge_method=s256";
        check(OAuthRoute.authorizationUrl(auth).contains(enc(OAuthRoute.NATIVE_CALLBACK)),"PKCE native callback rewrite");
        check(OAuthRoute.authorizationUrl(auth.replace("provider=google","provider=apple"))!=null,"Apple supported");
        for(String invalid:List.of(auth.replace("https:","http:"),auth.replace("supabase.co/","supabase.co.evil.test/"),auth.replace("https://","https://evil@"),auth.replace("/auth/v1/authorize","/auth/v1/token"),auth+"&provider=apple",auth+"&redirect_to="+enc("https://evil.test"),auth.replace("s256","plain"),auth.replace("a".repeat(43),"short"),auth.replace("provider=google","provider=github"),auth.replace(enc(NavigationPolicy.CALLBACK),enc("https://evil.test")),auth+"#token"))check(OAuthRoute.authorizationUrl(invalid)==null,"invalid authorization rejected");
        for(String suffix:List.of("","#","#sb","#sb="))check((NavigationPolicy.CALLBACK+"?code=a%2Bb").equals(OAuthRoute.webCallback(OAuthRoute.NATIVE_CALLBACK+"?code=a%2Bb"+suffix)),"code encoding and safe fragment");
        for(String invalid:List.of("com.busandrop.preview://auth/callback?code=x","com.busandrop.app://evil/callback?code=x","com.busandrop.app://auth/callback/extra?code=x","com.busandrop.app://evil@auth/callback?code=x","com.busandrop.app://auth:443/callback?code=x",OAuthRoute.NATIVE_CALLBACK+"?code=",OAuthRoute.NATIVE_CALLBACK+"?code=x&code=y",OAuthRoute.NATIVE_CALLBACK+"?code=x&access_token=secret",OAuthRoute.NATIVE_CALLBACK+"?error=denied",OAuthRoute.NATIVE_CALLBACK+"?code=x#access_token=secret",OAuthRoute.NATIVE_CALLBACK+"?code=%0A",OAuthRoute.NATIVE_CALLBACK+"?code=%xx",OAuthRoute.NATIVE_CALLBACK+"?code="+"a".repeat(4097)))check(OAuthRoute.webCallback(invalid)==null,"invalid callback rejected");
        for(String valid:List.of(NavigationPolicy.LOGIN,NavigationPolicy.CALLBACK+"?code=x",NavigationPolicy.ORIGIN+"/busandrop/home",NavigationPolicy.ORIGIN+"/busandrop"))check(NavigationPolicy.isAppUrl(valid),"internal app route");
        for(String invalid:List.of("http://busandrop.vercel.app/busandrop/home","https://busandrop.vercel.app.evil.test/busandrop/","https://evil@busandrop.vercel.app/busandrop/","https://busandrop.vercel.app:443/busandrop/",NavigationPolicy.ORIGIN+"/api/admin",NavigationPolicy.ORIGIN+"/busandrop/../api/admin",NavigationPolicy.ORIGIN+"/busandrop/%2e%2e/api",NavigationPolicy.ORIGIN+"/busandropx/home","javascript:alert(1)","file:///busandrop/home"))check(!NavigationPolicy.isAppUrl(invalid),"navigation bypass blocked");
        for(String valid:List.of("https://www.google.com/maps/dir/?api=1&destination=35,129","mailto:manok2ne@gmail.com","tel:+821000000000"))check(NavigationPolicy.isExternalUrl(valid),"external safe link");
        for(String invalid:List.of("intent://evil","javascript:alert(1)","file:///etc/passwd","content://evil","http://evil.test","https://user:secret@evil.test"))check(!NavigationPolicy.isExternalUrl(invalid),"unsafe external link blocked");
        System.out.println("Passed "+count+" Android OAuth/navigation checks");
    }
}
