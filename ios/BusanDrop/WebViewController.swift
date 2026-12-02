import UIKit
import WebKit
import AuthenticationServices
import OSLog

/// First installation build: hosted production web, with no server credentials or admin assets.
final class WebViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, ASWebAuthenticationPresentationContextProviding {
    private let home = URL(string: "https://busandrop.vercel.app/busandrop/login")!
    private var webView: WKWebView!
    private var launchRoutingPending = false
    private let spinner = UIActivityIndicatorView(style: .medium)
    private let errorPanel = UIStackView()
    private let oauth = OAuthRoute(callbackScheme: Bundle.main.bundleIdentifier!)
    private var authenticationSession: ASWebAuthenticationSession?
    private var authenticationID: UUID?
    private let authLog = Logger(subsystem: Bundle.main.bundleIdentifier!, category: "Authentication")

    override var preferredStatusBarStyle: UIStatusBarStyle { .darkContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .white
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.applicationNameForUserAgent = "BusanDropApp/1.0"
        config.userContentController.addUserScript(WKUserScript(
            source: "Object.defineProperty(window, 'BUSAN_NATIVE_PLATFORM', { value: 'ios', writable: false, configurable: false });",
            injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // Keep authoring UI hidden without removing IDs the existing web scripts reference.
        config.userContentController.addUserScript(WKUserScript(source: """
            if (document.documentElement.dataset.production === 'true') {
                const style = document.createElement('style');
                style.textContent = '.tools,.inspector,.stage-head,.stage-foot,.status,.home-indicator{display:none!important}';
                document.head.appendChild(style);
            }
            """, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        if #available(iOS 16.4, *) {
            webView.isInspectable = _isDebugAssertConfiguration()
        }
        webView.backgroundColor = .white
        webView.isOpaque = false
        webView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(webView)
        // The production CSS already consumes env(safe-area-inset-*).
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        spinner.translatesAutoresizingMaskIntoConstraints = false
        spinner.hidesWhenStopped = true
        view.addSubview(spinner)
        NSLayoutConstraint.activate([
            spinner.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            spinner.centerYAnchor.constraint(equalTo: view.centerYAnchor)
        ])
        configureErrorPanel()
        loadHome()
    }

    /// Apply the cold-launch destination after the intro, once the web auth client is ready.
    func finishLaunch() {
        launchRoutingPending = true
        routeAfterIntroIfReady()
    }

    private func routeAfterIntroIfReady() {
        guard launchRoutingPending, !webView.isLoading,
              let url = webView.url, isAppURL(url) else { return }
        launchRoutingPending = false
        webView.callAsyncJavaScript("""
            await window.BUSAN_AUTH.ready();
            nav(window.BUSAN_AUTH.getUser() ? 'home' : 'signup');
            """, arguments: [:], in: nil, in: .page) { _ in }
    }

    private func configureErrorPanel() {
        errorPanel.axis = .vertical
        errorPanel.spacing = 20
        errorPanel.alignment = .center
        errorPanel.backgroundColor = .white
        errorPanel.translatesAutoresizingMaskIntoConstraints = false
        let message = UILabel()
        message.text = "페이지를 불러오지 못했습니다.\n인터넷 연결을 확인한 뒤 다시 시도해 주세요."
        message.textAlignment = .center
        message.numberOfLines = 0
        message.font = .preferredFont(forTextStyle: .body)
        let retry = UIButton(type: .system)
        retry.setTitle("다시 시도", for: .normal)
        retry.addTarget(self, action: #selector(loadHome), for: .touchUpInside)
        errorPanel.addArrangedSubview(message)
        errorPanel.addArrangedSubview(retry)
        view.addSubview(errorPanel)
        NSLayoutConstraint.activate([
            errorPanel.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            errorPanel.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            errorPanel.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, constant: -40)
        ])
        errorPanel.isHidden = true
    }

    @objc private func loadHome() {
        errorPanel.isHidden = true
        webView.isHidden = false
        spinner.startAnimating()
        webView.load(URLRequest(url: home))
    }

    private func isAppURL(_ url: URL) -> Bool {
        url.scheme == "https" && url.host == home.host &&
            (url.path == "/busandrop" || url.path.hasPrefix("/busandrop/"))
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
        // Embedded map frames may navigate; keep top-level navigation restricted to the app.
        if let frame = navigationAction.targetFrame, !frame.isMainFrame {
            decisionHandler(.allow)
            return
        }
        if isAppURL(url) {
            decisionHandler(.allow)
            return
        }
        decisionHandler(.cancel)
        if url.host == oauth.authHost, url.path.hasPrefix("/auth/v1/") {
            guard navigationAction.sourceFrame.isMainFrame,
                  let currentURL = webView.url, isAppURL(currentURL),
                  let authorizationURL = oauth.authorizationURL(from: url) else {
                showAuthenticationMessage("로그인을 시작하지 못했어요. 다시 시도해 주세요.")
                return
            }
            startAuthentication(at: authorizationURL)
            return
        }
        // Never expose the same host's dashboard, studio or admin routes from the app.
        if url.host == home.host { return }
        let allowedSchemes = ["https", "http", "tel", "mailto", "maps", "comgooglemaps", "nmap", "kakaomap"]
        if allowedSchemes.contains(url.scheme?.lowercased() ?? "") {
            UIApplication.shared.open(url, options: [:])
        }
    }

    private func startAuthentication(at url: URL) {
        guard authenticationSession == nil else { return }
        recordAuthentication("started")
        let id = UUID()
        authenticationID = id
        let session = ASWebAuthenticationSession(url: url, callbackURLScheme: oauth.callbackScheme) { [weak self] callback, error in
            DispatchQueue.main.async {
                guard let self, self.authenticationID == id else { return }
                self.authenticationID = nil
                self.authenticationSession = nil
                let parts = callback.flatMap { URLComponents(url: $0, resolvingAgainstBaseURL: false) }
                self.recordAuthentication("returned", flags: [
                    "callback_present": callback != nil,
                    "scheme_matches": parts?.scheme == self.oauth.callbackScheme,
                    "host_matches": parts?.host == "auth",
                    "path_matches": parts?.path == "/callback",
                    "code_present": parts?.queryItems?.contains(where: { $0.name == "code" && !($0.value ?? "").isEmpty }) == true,
                    "provider_error": parts?.queryItems?.contains(where: { ["error", "error_code"].contains($0.name) }) == true,
                    "session_error": error != nil,
                    "fragment_empty": parts?.fragment == "",
                    "fragment_marker": ["sb", "sb="].contains(parts?.fragment ?? ""),
                    "port_present": parts?.port != nil,
                    "userinfo_present": parts?.user != nil || parts?.password != nil,
                    "code_unique": parts?.queryItems?.filter({ $0.name == "code" }).count == 1
                ])
                guard let callback, error == nil,
                      let webCallback = self.oauth.webCallback(from: callback) else {
                    let cancelled = (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin
                    self.recordAuthentication(cancelled ? "cancelled" : "callback_rejected")
                    self.showAuthenticationMessage(cancelled ? "로그인을 취소했어요. 다시 시도할 수 있어요." : "로그인을 완료하지 못했어요. 다시 시도해 주세요.")
                    return
                }
                guard let code = URLComponents(url: webCallback, resolvingAgainstBaseURL: false)?.queryItems?.first(where: { $0.name == "code" })?.value else { return }
                self.finishAuthentication(code: code)
            }
        }
        session.presentationContextProvider = self
        session.prefersEphemeralWebBrowserSession = true
        authenticationSession = session
        if !session.start() {
            authenticationID = nil
            authenticationSession = nil
            recordAuthentication("start_failed")
            showAuthenticationMessage("로그인 창을 열지 못했어요. 다시 시도해 주세요.")
        }
    }

    private func finishAuthentication(code: String) {
        guard let url = webView.url, isAppURL(url) else {
            recordAuthentication("page_unavailable")
            showAuthenticationMessage("로그인 화면으로 돌아온 뒤 다시 시도해 주세요.")
            return
        }
        // Preserve the live client's PKCE context; never reload the entire page on return.
        // Arguments are passed separately, never interpolated into JavaScript or logged.
        spinner.startAnimating()
        recordAuthentication("exchange_started")
        authLog.info("OAuth callback received")
        webView.callAsyncJavaScript("""
            try {
                if (!window.BUSAN_AUTH?.completeOAuthCode) return {ok:false, reason:'client_not_ready'};
                await window.BUSAN_AUTH.completeOAuthCode(code);
                nav('home');
                return {ok:true};
            } catch (error) {
                const safe = ['auth/missing-code','auth/not-configured','auth/verification-failed','auth/cancelled',
                    'flow_state_not_found','flow_state_expired','bad_code_verifier','pkce_verifier_mismatch',
                    'invalid_grant','request_timeout','unexpected_failure'];
                const reason = safe.includes(error?.code) ? error.code :
                    error?.name === 'AuthPKCEGrantCodeExchangeError' ? 'missing_verifier' :
                    error?.name === 'AuthRetryableFetchError' ? 'network_error' : 'exchange_failed';
                return {ok:false, reason};
            }
            """, arguments: ["code": code], in: nil, in: .page) { [weak self] result in
                guard let self else { return }
                self.spinner.stopAnimating()
                switch result {
                case .success(let value):
                    let outcome = value as? [String: Any]
                    if outcome?["ok"] as? Bool == true {
                        self.recordAuthentication("verified")
                        self.authLog.info("OAuth session verified")
                        return
                    }
                    let reason = outcome?["reason"] as? String ?? "exchange_failed"
                    self.recordAuthentication("exchange_failed", reason: reason)
                    self.authLog.error("OAuth completion failed: \(reason, privacy: .public)")
                    self.showAuthenticationMessage(reason == "network_error" ?
                        "인터넷 연결을 확인한 뒤 로그인을 다시 시도해 주세요." :
                        "로그인을 완료하지 못했어요. 로그인 버튼을 눌러 다시 시도해 주세요.")
                case .failure:
                    self.recordAuthentication("script_unavailable")
                    self.authLog.error("OAuth completion failed: script_unavailable")
                    self.showAuthenticationMessage("로그인 화면을 새로 연 뒤 다시 시도해 주세요.")
                }
        }
    }

    /// Local operational trace. No URLs, codes, tokens, account identifiers or raw errors.
    private func recordAuthentication(_ stage: String, reason: String? = nil, flags: [String: Bool] = [:]) {
        #if DEBUG
        guard let directory = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first else { return }
        let file = directory.appendingPathComponent("BusanDropOAuthDiagnostic.json")
        var events = (try? Data(contentsOf: file)).flatMap { try? JSONSerialization.jsonObject(with: $0) as? [[String: Any]] } ?? []
        var event: [String: Any] = ["build": "native-marker-intro-2", "stage": stage, "time": ISO8601DateFormatter().string(from: Date())]
        if let reason { event["reason"] = reason }
        if !flags.isEmpty { event["flags"] = flags }
        events.append(event)
        if let data = try? JSONSerialization.data(withJSONObject: Array(events.suffix(12))) {
            try? data.write(to: file, options: .atomic)
        }
        #endif
    }

    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        view.window!
    }

    private func showAuthenticationMessage(_ message: String) {
        // Return focus to the existing login UI without storing credentials in native code.
        let alert = UIAlertController(title: "BUSAN DROP", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "확인", style: .default))
        guard presentedViewController == nil else { return }
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if navigationAction.targetFrame == nil, let url = navigationAction.request.url, isAppURL(url) {
            webView.load(navigationAction.request)
        }
        return nil
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        spinner.stopAnimating()
        errorPanel.isHidden = true
        routeAfterIntroIfReady()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        showLoadError(error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        showLoadError(error)
    }

    private func showLoadError(_ error: Error) {
        guard (error as NSError).code != NSURLErrorCancelled else { return }
        spinner.stopAnimating()
        webView.isHidden = true
        errorPanel.isHidden = false
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        authenticationID = nil
        authenticationSession?.cancel()
        authenticationSession = nil
        webView.reload()
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = UIAlertController(title: "BUSAN DROP", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "확인", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = UIAlertController(title: "BUSAN DROP", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "취소", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "확인", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }
}
