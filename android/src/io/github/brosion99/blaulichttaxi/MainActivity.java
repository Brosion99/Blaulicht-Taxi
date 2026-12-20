package io.github.brosion99.blaulichttaxi;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Blaulicht-Taxi als Android-App: ein Vollbild-WebView, das das Spiel von der GitHub-Seite laedt.
 * Updates des Spiels kommen dadurch automatisch an, die App selbst muss nur selten neu installiert werden.
 * Das Android-WebView kann keine Sprachausgabe (speechSynthesis); die Funkstimme laeuft deshalb ueber
 * die Android-Sprachausgabe (TextToSpeech), angebunden ueber die Bruecke "AndroidTTS" (siehe app-bridge.js).
 */
public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    static final String HOME = "https://brosion99.github.io/Blaulicht-Taxi/";
    static final String HOST = "brosion99.github.io";

    WebView web;
    TextToSpeech tts;
    volatile boolean ttsReady;
    final Map<String, Voice> voices = new HashMap<String, Voice>();
    String voiceJson = "[]";

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B1220);
        setContentView(web);
        immersive();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " BlaulichtTaxiApp/" + BuildConfigInfo.VERSION);
        web.addJavascriptInterface(new Bridge(), "AndroidTTS");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @SuppressWarnings("deprecation")
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {   // ab API 24 ruft die neue Variante diese auf
                Uri u = Uri.parse(url);
                if (HOST.equals(u.getHost()) || "data".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
                return true;   // fremde Links im Browser oeffnen
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) showOffline();
            }
        });

        tts = new TextToSpeech(this, this);
        if (state != null) web.restoreState(state);
        else web.loadUrl(HOME);
    }

    void showOffline() {
        String html = "<!DOCTYPE html><html lang=de><meta name=viewport content='width=device-width,initial-scale=1'>"
                + "<body style='margin:0;height:100vh;display:grid;place-items:center;background:#0b1220;color:#e8eef9;font:18px sans-serif;text-align:center'>"
                + "<div><p style='font-size:26px;font-weight:700;color:#ffd23f'>Blaulicht-Taxi</p>"
                + "<p>Keine Verbindung zur Spielseite.<br>Beim ersten Start braucht das Spiel Internet.</p>"
                + "<p><button style='font:600 20px sans-serif;padding:10px 26px;border:0;border-radius:6px;background:#ffd23f;color:#111' "
                + "onclick=\"location.href='" + HOME + "'\">Nochmal versuchen</button></p></div></body></html>";
        web.loadDataWithBaseURL(HOME, html, "text/html", "utf-8", null);
    }

    @SuppressWarnings("deprecation")
    void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }

    // Zurueck-Taste: wie Esc im Spiel (Menue auf/zu, Karte zu); auf der Startseite beendet sie die App
    @Override
    public boolean onKeyDown(int code, KeyEvent ev) {
        if (code == KeyEvent.KEYCODE_BACK) {
            web.evaluateJavascript("(window.__appBack ? window.__appBack() : 'exit')", new ValueCallback<String>() {
                @Override
                public void onReceiveValue(String v) {
                    if (v == null || v.contains("exit")) finish();
                }
            });
            return true;
        }
        return super.onKeyDown(code, ev);
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.evaluateJavascript("window.__appPause && window.__appPause()", null);
        if (tts != null) tts.stop();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.__appResume && window.__appResume()", null);
        immersive();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        if (web != null) web.destroy();
        super.onDestroy();
    }

    // ---------------------------------------------------------------- Sprachausgabe
    @Override
    public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) return;
        try { tts.setLanguage(Locale.GERMANY); } catch (Exception e) { }
        String engine = "";
        try { engine = tts.getDefaultEngine(); } catch (Exception e) { }
        String label = engine == null ? "Android" : engine.contains("google") ? "Google" : engine.contains("samsung") ? "Samsung" : "Android";
        StringBuilder sb = new StringBuilder("[");
        try {
            for (Voice v : tts.getVoices()) {
                Locale l = v.getLocale();
                if (l == null || !"de".equals(l.getLanguage())) continue;
                if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                boolean net = v.isNetworkConnectionRequired();
                String raw = v.getName(), code = raw;
                int x = raw.indexOf("-x-");
                if (x >= 0) { code = raw.substring(x + 3); int d = code.indexOf('-'); if (d > 0) code = code.substring(0, d); }
                String name = label + " Deutsch " + code + (net ? " online" : "");
                if (voices.containsKey(name)) continue;
                voices.put(name, v);
                if (sb.length() > 1) sb.append(',');
                sb.append("{\"name\":\"").append(name.replace("\\", "").replace("\"", "")).append("\",\"lang\":\"")
                        .append(l.getLanguage()).append('-').append(l.getCountry()).append("\",\"local\":").append(!net).append('}');
            }
        } catch (Exception e) { }
        sb.append(']');
        voiceJson = sb.toString();
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { js(id, "start"); }
            @Override public void onDone(String id) { js(id, "end"); }
            @Override public void onError(String id) { js(id, "error"); }
            @Override public void onStop(String id, boolean interrupted) { js(id, "end"); }
        });
        ttsReady = true;
        web.post(new Runnable() {
            @Override public void run() { web.evaluateJavascript("window.__ttsReady && window.__ttsReady()", null); }
        });
    }

    void js(final String id, final String type) {
        if (id == null || !id.matches("[A-Za-z0-9_]+")) return;
        web.post(new Runnable() {
            @Override public void run() { web.evaluateJavascript("window.__ttsEv && window.__ttsEv('" + id + "','" + type + "')", null); }
        });
    }

    class Bridge {
        @JavascriptInterface
        public boolean ready() { return ttsReady; }

        @JavascriptInterface
        public String voices() { return voiceJson; }

        @JavascriptInterface
        public void speak(String id, String text, String lang, String voice, float rate, float pitch, float volume) {
            if (!ttsReady) { js(id, "error"); return; }
            try {
                Voice v = voice == null ? null : voices.get(voice);
                if (v != null) tts.setVoice(v);
                else tts.setLanguage(lang != null && lang.length() > 0 ? Locale.forLanguageTag(lang) : Locale.GERMANY);
                tts.setSpeechRate(rate > 0 ? rate : 1f);
                tts.setPitch(pitch > 0 ? pitch : 1f);
                Bundle b = new Bundle();
                b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, Math.max(0f, Math.min(1f, volume)));
                if (tts.speak(text, TextToSpeech.QUEUE_ADD, b, id) != TextToSpeech.SUCCESS) js(id, "error");
            } catch (Exception e) { js(id, "error"); }
        }

        @JavascriptInterface
        public void stop() { if (ttsReady) tts.stop(); }
    }
}
