package com.busandrop.app;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.SslErrorHandler;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.widget.VideoView;

/** Hosted app with persistent WebView storage and OS-browser PKCE sign-in. No JS bridge. */
public final class MainActivity extends ComponentActivity {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private WebView web;
    private FrameLayout root, intro;
    private LinearLayout errorPanel;
    private VideoView video;
    private boolean introDone, coldRoutingPending, mainLoadFailed;
    private String pendingCallback;
    private SharedPreferences authState;
    private static final long AUTH_TIMEOUT_MS = 15 * 60 * 1000L;
    private static final String ROUTE_SCRIPT = "(async()=>{if(window.BUSAN_AUTH&&typeof nav==='function'){const initialPath=location.pathname;try{await window.BUSAN_AUTH.ready();if(location.pathname===initialPath)nav(window.BUSAN_AUTH.getUser()?'home':'signup');}finally{window.__busanNativeLaunchSettled=true;}return true;}return false;})()";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        authState = getSharedPreferences("oauth-pending", MODE_PRIVATE);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
        setContentView(root);
        // Insets are applied once by the native container, including the keyboard.
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else v.setPadding(0,0,0,0);
            return insets;
        });
        configureWebView();
        configureErrorPanel();
        introDone = state != null;
        coldRoutingPending = state == null;
        handleCallback(getIntent());
        if (state == null) {
            loadLogin();
            showIntro();
        } else {
            if (web.restoreState(state) == null) loadLogin();
            deliverCallback();
        }
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { handleBack(); }
        });
    }

    private void configureWebView() {
        web = new WebView(this);
        web.getSettings().setUserAgentString(web.getSettings().getUserAgentString() + " BusanDropApp/1.0");
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setGeolocationEnabled(false);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.setBackgroundColor(Color.WHITE);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return request.isForMainFrame() && navigate(request.getUrl().toString());
            }
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) { mainLoadFailed = false; }
            @Override public void onPageFinished(WebView view, String url) {
                CookieManager.getInstance().flush();
                if (!NavigationPolicy.isAppUrl(url) || mainLoadFailed) return;
                errorPanel.setVisibility(View.GONE);
                web.setVisibility(View.VISIBLE);
                if (pendingCallback != null) deliverCallback();
                else routeAfterIntro(0);
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showLoadError();
            }
            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() >= 400) showLoadError();
            }
            @Override public void onReceivedSslError(WebView view, SslErrorHandler ssl, SslError error) {
                ssl.cancel(); showLoadError();
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onCreateWindow(WebView view, boolean dialog, boolean userGesture, Message message) {
                if (!userGesture) return false;
                WebView popup = new WebView(MainActivity.this);
                popup.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                        String url = request.getUrl().toString();
                        if (!url.equals("about:blank")) { if(NavigationPolicy.isAppUrl(url))web.loadUrl(url);else navigate(url); v.destroy(); }
                        return true;
                    }
                });
                ((WebView.WebViewTransport)message.obj).setWebView(popup);
                message.sendToTarget(); return true;
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));
    }

    private boolean navigate(String value) {
        String auth = OAuthRoute.authorizationUrl(value);
        if (auth != null) {
            authState.edit().putLong("started", System.currentTimeMillis()).commit();
            if (!openExternal(auth)) authState.edit().remove("started").apply();
            return true;
        }
        if (NavigationPolicy.isAppUrl(value)) return false;
        if (NavigationPolicy.isExternalUrl(value)) openExternal(value);
        return true; // Block intent:, javascript:, file:, content:, HTTP and arbitrary schemes.
    }
    private boolean openExternal(String value) {
        try {
            String scheme = Uri.parse(value).getScheme();
            Intent intent = new Intent("tel".equals(scheme) ? Intent.ACTION_DIAL : "mailto".equals(scheme) ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, Uri.parse(value));
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(intent); return true;
        } catch (ActivityNotFoundException | SecurityException ignored) {
            Toast.makeText(this, R.string.external_unavailable, Toast.LENGTH_LONG).show(); return false;
        }
    }
    private void handleCallback(Intent intent) {
        if (intent == null || intent.getData() == null) return;
        String callback = OAuthRoute.webCallback(intent.getData().toString());
        long started = authState.getLong("started",0), now = System.currentTimeMillis();
        intent.setData(null); // Auth codes are never logged or persisted by native code.
        if (callback == null || started == 0 || now < started || now-started > AUTH_TIMEOUT_MS) {
            if (started != 0) authState.edit().remove("started").apply();
            Toast.makeText(this, R.string.auth_failed, Toast.LENGTH_LONG).show(); return;
        }
        authState.edit().remove("started").commit();
        pendingCallback = callback;
        coldRoutingPending = false;
    }
    private void deliverCallback() {
        if (pendingCallback == null || !introDone) return;
        String callback = pendingCallback; pendingCallback = null;
        // Original WebView storage contains the verifier required to exchange this code.
        web.loadUrl(callback);
    }
    @Override public void onNewIntent(Intent intent) {
        super.onNewIntent(intent); setIntent(intent); handleCallback(intent); finishIntro(); deliverCallback();
    }
    private void routeAfterIntro(int attempt) {
        if (!introDone || !coldRoutingPending || !NavigationPolicy.isAppUrl(web.getUrl()) || attempt > 40) return;
        web.evaluateJavascript(ROUTE_SCRIPT, ignored -> {
            // evaluateJavascript cannot await promises; schedule only after the auth object exists.
        });
        web.evaluateJavascript("Boolean(window.BUSAN_AUTH&&typeof nav==='function')", ready -> {
            if ("true".equals(ready)) coldRoutingPending = false;
            else handler.postDelayed(() -> routeAfterIntro(attempt+1),250);
        });
    }
    private void configureErrorPanel() {
        errorPanel = new LinearLayout(this); errorPanel.setOrientation(LinearLayout.VERTICAL);
        errorPanel.setGravity(Gravity.CENTER); errorPanel.setPadding(32,32,32,32); errorPanel.setBackgroundColor(Color.WHITE);
        TextView message = new TextView(this); message.setText(R.string.load_failed); message.setGravity(Gravity.CENTER); message.setTextColor(Color.DKGRAY);
        Button retry = new Button(this); retry.setText(R.string.retry); retry.setOnClickListener(v -> loadLogin());
        errorPanel.addView(message); errorPanel.addView(retry); errorPanel.setVisibility(View.GONE);
        root.addView(errorPanel,new FrameLayout.LayoutParams(-1,-1));
    }
    private void showLoadError() { mainLoadFailed=true; web.setVisibility(View.GONE); errorPanel.setVisibility(View.VISIBLE); }
    private void loadLogin() {
        mainLoadFailed=false;errorPanel.setVisibility(View.GONE);web.setVisibility(View.VISIBLE);
        web.loadUrl(NavigationPolicy.LOGIN);
    }
    private void showIntro() {
        intro = new FrameLayout(this); intro.setBackgroundColor(Color.WHITE);
        video = new VideoView(this);
        intro.addView(video,new FrameLayout.LayoutParams(-1,-1,Gravity.CENTER));
        ImageView poster = new ImageView(this);poster.setImageResource(R.drawable.launch_poster);poster.setScaleType(ImageView.ScaleType.CENTER_CROP);
        intro.addView(poster,new FrameLayout.LayoutParams(-1,-1));
        View skip = new View(this);skip.setContentDescription(getString(R.string.skip_intro));skip.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_YES);skip.setOnClickListener(v -> finishIntro());
        intro.addView(skip,new FrameLayout.LayoutParams(-1,-1));
        root.addView(intro,new FrameLayout.LayoutParams(-1,-1));
        video.setOnPreparedListener(player -> { player.setVolume(0,0);player.setOnInfoListener((p,what,extra)->{if(what==3)poster.setVisibility(View.GONE);return false;});video.start(); });
        video.setOnCompletionListener(player -> finishIntro());
        video.setOnErrorListener((player,what,extra)->{finishIntro();return true;});
        video.setVideoURI(Uri.parse("android.resource://"+getPackageName()+"/"+R.raw.launch_intro));
        handler.postDelayed(this::finishIntro,6500); // Missing/slow decoder must never trap the user.
    }
    private void finishIntro() {
        if (introDone) return;
        introDone=true;
        if(video!=null)video.stopPlayback();
        if(intro!=null)root.removeView(intro);
        if(pendingCallback!=null)deliverCallback();else routeAfterIntro(0);
    }
    private void handleBack() {
        if(!introDone){finishIntro();return;}
        // SPA pushState entries can exist even when WebView.canGoBack() is false.
        web.evaluateJavascript("(()=>{const modal=document.querySelector('#modal');if(modal&&modal.querySelector('.overlay')){modal.innerHTML='';return true;}if(history.length>1){history.back();return true;}return false;})()", handled -> {
            if(!"true".equals(handled)){if(web.canGoBack())web.goBack();else moveTaskToBack(true);}
        });
    }
    @Override protected void onSaveInstanceState(Bundle state) { web.saveState(state);super.onSaveInstanceState(state); }
    @Override protected void onPause() { if(video!=null&&!introDone)video.pause();web.onPause();CookieManager.getInstance().flush();super.onPause(); }
    @Override protected void onResume() { super.onResume();if(web!=null)web.onResume();if(video!=null&&!introDone)video.start(); }
    @Override protected void onDestroy() { handler.removeCallbacksAndMessages(null);if(video!=null)video.stopPlayback();web.destroy();super.onDestroy(); }
}
