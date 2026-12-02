import Foundation

/// Only a PKCE authorization code crosses back into the original WKWebView.
/// The verifier, access token and refresh token stay in the existing web auth client.
struct OAuthRoute {
    let callbackScheme: String
    let appOrigin = "https://busandrop.vercel.app"
    let authHost = "yinxfrdkxohyttmkuaxa.supabase.co"
    var callbackURL: String { "\(callbackScheme)://auth/callback" }

    func authorizationURL(from url: URL) -> URL? {
        guard var parts = URLComponents(url: url, resolvingAgainstBaseURL: false),
              parts.scheme == "https", parts.host == authHost,
              parts.port == nil, parts.user == nil, parts.password == nil,
              parts.path == "/auth/v1/authorize", parts.fragment == nil else { return nil }
        let items = parts.queryItems ?? []
        func value(_ name: String) -> String? {
            let matches = items.filter { $0.name == name }
            return matches.count == 1 ? matches[0].value : nil
        }
        guard let provider = value("provider"), ["google", "apple"].contains(provider),
              value("redirect_to") == appOrigin + "/busandrop/auth/callback",
              value("code_challenge_method")?.lowercased() == "s256",
              let challenge = value("code_challenge"),
              challenge.range(of: "^[A-Za-z0-9_-]{43}$", options: .regularExpression) != nil else { return nil }
        parts.queryItems = items.filter { $0.name != "redirect_to" } + [
            URLQueryItem(name: "redirect_to", value: callbackURL)
        ]
        return parts.url
    }

    // Supabase may append an empty fragment or its non-secret Auth marker.
    // Keep rejecting credentials, provider errors and arbitrary fragment content.
    private func isSafeCallbackFragment(_ fragment: String?) -> Bool {
        fragment == nil || fragment == "" || fragment == "sb" || fragment == "sb="
    }

    func webCallback(from url: URL) -> URL? {
        guard let parts = URLComponents(url: url, resolvingAgainstBaseURL: false),
              parts.scheme == callbackScheme, parts.host == "auth", parts.path == "/callback",
              parts.port == nil, parts.user == nil, parts.password == nil,
              isSafeCallbackFragment(parts.fragment) else { return nil }
        let items = parts.queryItems ?? []
        // Never forward provider error descriptions, tokens, or arbitrary callback parameters.
        guard !items.contains(where: { ["error", "error_code", "access_token", "refresh_token"].contains($0.name) }),
              items.filter({ $0.name == "code" }).count == 1,
              let code = items.first(where: { $0.name == "code" })?.value,
              !code.isEmpty, code.count <= 4096 else { return nil }
        var callback = URLComponents(string: appOrigin + "/busandrop/auth/callback")!
        callback.queryItems = [URLQueryItem(name: "code", value: code)]
        return callback.url
    }
}
