package com.juliarizo.collect;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.webkit.*;

public final class MainActivity extends Activity {
    private static final String HOME = "https://collect-production-ad12c399.up.railway.app/";
    private WebView game;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        game.setBackgroundColor(0xff18132d);
        game.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        setContentView(game);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setUserAgentString(settings.getUserAgentString() + " CollectAndroid/1");
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !request.getUrl().toString().startsWith(HOME);
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) retry();
            }

            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse error) {
                if (request.isForMainFrame()) retry();
            }
        });
        game.loadUrl(HOME);
    }

    private void retry() {
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this).setTitle("Collect")
            .setMessage("No s’ha pogut connectar al joc. Comprova la connexió a internet.")
            .setPositiveButton("Torna-ho a provar", (dialog, button) -> game.loadUrl(HOME))
            .setNegativeButton("Surt", (dialog, button) -> finish())
            .setCancelable(false).show();
    }

    @Override protected void onDestroy() {
        setContentView(new android.view.View(this));
        game.destroy();
        super.onDestroy();
    }
}
