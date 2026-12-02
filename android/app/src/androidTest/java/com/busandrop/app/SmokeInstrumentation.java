package com.busandrop.app;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import android.webkit.WebSettings;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Real WebView smoke checks. No user credentials, account creation or cloud writes. */
public final class SmokeInstrumentation extends Instrumentation {
    private int checks;
    private WebView observedWeb;
    @Override public void onCreate(Bundle args) { super.onCreate(args);start(); }
    private void check(boolean value,String name) { checks++;if(!value)throw new AssertionError(name);Bundle progress=new Bundle();progress.putString("check",name);sendStatus(0,progress); }
    private <T extends View> T find(View view,Class<T> type) {
        if(type.isInstance(view))return type.cast(view);
        if(view instanceof ViewGroup)for(int i=0;i<((ViewGroup)view).getChildCount();i++){T result=find(((ViewGroup)view).getChildAt(i),type);if(result!=null)return result;}
        return null;
    }
    private void skip(View view) {
        if("시작 영상 건너뛰기".contentEquals(view.getContentDescription()==null?"":view.getContentDescription()))view.performClick();
        else if(view instanceof ViewGroup)for(int i=0;i<((ViewGroup)view).getChildCount();i++)skip(((ViewGroup)view).getChildAt(i));
    }
    private String js(WebView web,String script) throws Exception {
        CountDownLatch done=new CountDownLatch(1);AtomicReference<String> value=new AtomicReference<>();
        runOnMainSync(()->web.evaluateJavascript(script,result->{value.set(result);done.countDown();}));
        if(!done.await(6,TimeUnit.SECONDS))throw new AssertionError("javascript timeout");return value.get();
    }
    private void await(WebView web,String condition) throws Exception {
        long end=System.currentTimeMillis()+45000;
        while(System.currentTimeMillis()<end){if("true".equals(js(web,condition)))return;Thread.sleep(250);}
        throw new AssertionError("condition not reached: "+condition);
    }
    @Override public void onStart() {
        Bundle results=new Bundle();
        try {
            Activity activity=startActivitySync(new Intent(Intent.ACTION_MAIN).setClassName("com.busandrop.app","com.busandrop.app.MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            AtomicReference<WebView> ref=new AtomicReference<>();
            runOnMainSync(()->{View root=activity.findViewById(android.R.id.content);ref.set(find(root,WebView.class));skip(root);});
            WebView web=ref.get();observedWeb=web;check(web!=null,"WebView exists");
            runOnMainSync(()->{WebSettings s=web.getSettings();check(!s.getAllowFileAccess(),"file access disabled");check(!s.getAllowContentAccess(),"content access disabled");check(s.getMixedContentMode()==WebSettings.MIXED_CONTENT_NEVER_ALLOW,"mixed content blocked");check(s.getDomStorageEnabled(),"persistent DOM storage enabled");});
            await(web,"Boolean(window.BUSAN_AUTH && document.querySelector('[data-bd-account-open]'))");check(true,"intro skip reaches guest login");
            await(web,"window.__busanNativeLaunchSettled===true");
            js(web,"nav('home');true");await(web,"location.pathname==='/busandrop/home'");check(true,"home navigation");
            js(web,"nav('pass');true");await(web,"Boolean(document.querySelector('input[type=date]'))");check(true,"plan dates visible");
            runOnMainSync(()->((MainActivity)activity).getOnBackPressedDispatcher().onBackPressed());
            await(web,"location.pathname==='/busandrop/home'");check(true,"system back restores home");
            runOnMainSync(()->getTargetContext().startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(OAuthRoute.NATIVE_CALLBACK+"?code=unsolicited-test-code")).setClassName("com.busandrop.app","com.busandrop.app.MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)));
            Thread.sleep(750);check("true".equals(js(web,"location.pathname==='/busandrop/home'")),"unsolicited callback rejected");
            js(web,"nav('signup');true");await(web,"Boolean(document.querySelector('[data-bd-account-open]'))");check(true,"login still available");
            results.putString("result","PASS "+checks+" emulator WebView checks");finish(Activity.RESULT_OK,results);
        } catch(Throwable failure) {
            try { if(observedWeb!=null)results.putString("page",js(observedWeb,"JSON.stringify({path:location.pathname,screen:state.screen,history:history.length})")); }catch(Exception ignored){}
            results.putString("result","FAIL after "+checks+" checks: "+failure.getClass().getSimpleName()+": "+failure.getMessage());finish(Activity.RESULT_CANCELED,results);
        }
    }
}
