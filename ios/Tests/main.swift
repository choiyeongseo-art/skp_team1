import Foundation

let route = OAuthRoute(callbackScheme: "com.busandrop.app")
let challenge = String(repeating: "A", count: 43)
let authorization = "https://yinxfrdkxohyttmkuaxa.supabase.co/auth/v1/authorize?provider=google&redirect_to=https%3A%2F%2Fbusandrop.vercel.app%2Fbusandrop%2Fauth%2Fcallback&code_challenge=\(challenge)&code_challenge_method=s256&prompt=select_account"
var passed = 0
func check(_ name: String, _ condition: @autoclosure () -> Bool) {
    guard condition() else { fatalError("FAIL: \(name)") }
    passed += 1
    print("PASS: \(name)")
}
func rewrite(_ source: String) -> URL? { route.authorizationURL(from: URL(string: source)!) }
func callback(_ source: String) -> URL? { route.webCallback(from: URL(string: source)!) }

let rewritten = rewrite(authorization)!
let params = URLComponents(url: rewritten, resolvingAgainstBaseURL: false)!.queryItems!
check("Google uses registered native callback", params.first(where: { $0.name == "redirect_to" })?.value == "com.busandrop.app://auth/callback")
check("PKCE challenge preserved", params.first(where: { $0.name == "code_challenge" })?.value == challenge)
check("provider options preserved", params.first(where: { $0.name == "prompt" })?.value == "select_account")
check("Apple uses same secure route", rewrite(authorization.replacingOccurrences(of: "provider=google", with: "provider=apple")) != nil)
check("wrong auth host rejected", rewrite(authorization.replacingOccurrences(of: "yinxfrdkxohyttmkuaxa.supabase.co", with: "example.com")) == nil)
check("HTTP rejected", rewrite(authorization.replacingOccurrences(of: "https://yinx", with: "http://yinx")) == nil)
check("wrong authorization path rejected", rewrite(authorization.replacingOccurrences(of: "/auth/v1/authorize", with: "/auth/v1/token")) == nil)
check("unexpected provider rejected", rewrite(authorization.replacingOccurrences(of: "provider=google", with: "provider=github")) == nil)
check("duplicate provider rejected", rewrite(authorization + "&provider=apple") == nil)
check("duplicate redirect rejected", rewrite(authorization + "&redirect_to=https://example.com") == nil)
check("untrusted original redirect rejected", rewrite(authorization.replacingOccurrences(of: "busandrop.vercel.app", with: "example.com")) == nil)
check("weak PKCE method rejected", rewrite(authorization.replacingOccurrences(of: "method=s256", with: "method=plain")) == nil)
check("missing challenge rejected", rewrite(authorization.replacingOccurrences(of: "&code_challenge=\(challenge)", with: "")) == nil)
check("invalid challenge rejected", rewrite(authorization.replacingOccurrences(of: challenge, with: "short")) == nil)
check("auth URL userinfo rejected", rewrite(authorization.replacingOccurrences(of: "https://", with: "https://user@")) == nil)
check("auth fragment rejected", rewrite(authorization + "#fragment") == nil)
let result = callback("com.busandrop.app://auth/callback?code=sample%2Bcode&ignored=value")!
let returned = URLComponents(url: result, resolvingAgainstBaseURL: false)!
check("callback returns to original web origin", returned.scheme == "https" && returned.host == "busandrop.vercel.app" && returned.path == "/busandrop/auth/callback")
check("only authorization code forwarded", returned.queryItems == [URLQueryItem(name: "code", value: "sample+code")])
check("wrong callback scheme rejected", callback("otherapp://auth/callback?code=test") == nil)
check("wrong callback host rejected", callback("com.busandrop.app://other/callback?code=test") == nil)
check("wrong callback path rejected", callback("com.busandrop.app://auth/other?code=test") == nil)
check("callback without code rejected", callback("com.busandrop.app://auth/callback") == nil)
check("empty code rejected", callback("com.busandrop.app://auth/callback?code=") == nil)
check("duplicate code rejected", callback("com.busandrop.app://auth/callback?code=one&code=two") == nil)
check("provider error never becomes success", callback("com.busandrop.app://auth/callback?code=test&error=access_denied") == nil)
check("access token callback rejected", callback("com.busandrop.app://auth/callback?code=test&access_token=secret") == nil)
check("fragment token rejected", callback("com.busandrop.app://auth/callback?code=test#access_token=secret") == nil)
check("callback userinfo rejected", callback("com.busandrop.app://user@auth/callback?code=test") == nil)
check("oversized code rejected", callback("com.busandrop.app://auth/callback?code=" + String(repeating: "A", count: 4097)) == nil)
check("empty callback fragment accepted", callback("com.busandrop.app://auth/callback?code=test#") != nil)
check("Supabase Auth marker accepted", callback("com.busandrop.app://auth/callback?code=test#sb=") != nil)
check("bare Supabase marker accepted", callback("com.busandrop.app://auth/callback?code=test#sb") != nil)
check("marker never forwards fragment", callback("com.busandrop.app://auth/callback?code=test#sb=")?.fragment == nil)
check("marker with token rejected", callback("com.busandrop.app://auth/callback?code=test#sb=&access_token=secret") == nil)
check("marker with error rejected", callback("com.busandrop.app://auth/callback?code=test#sb=&error=denied") == nil)
check("nonempty marker rejected", callback("com.busandrop.app://auth/callback?code=test#sb=other") == nil)
check("arbitrary fragment rejected", callback("com.busandrop.app://auth/callback?code=test#unknown") == nil)
check("old preview callback rejected by production app", callback("com.busandrop.preview://auth/callback?code=test") == nil)

print("\(passed) OAuth route checks passed")
