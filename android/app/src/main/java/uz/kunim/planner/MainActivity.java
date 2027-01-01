package uz.kunim.planner;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    static final String EXTRA_VIEW = "kunim.view";
    private static String launchView = null;

    static synchronized String takeLaunchView() {
        String v = launchView;
        launchView = null;
        return v;
    }

    private static synchronized void remember(Intent i) {
        if (i == null) return;
        String v = i.getStringExtra(EXTRA_VIEW);
        if (v != null && !v.isEmpty()) launchView = v;
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(KunimWidgetPlugin.class);
        remember(getIntent());
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        remember(intent);
        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().post(() -> bridge.getWebView().evaluateJavascript(
                "window.dispatchEvent(new Event('kunim-launch'))", null));
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        WidgetStore.refreshAll(this);
    }
}
