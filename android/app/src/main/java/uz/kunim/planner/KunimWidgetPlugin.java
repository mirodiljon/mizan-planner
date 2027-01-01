package uz.kunim.planner;

import android.graphics.Color;
import android.view.Window;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Ilova bilan vidjetlar va tizim panellari orasidagi ko'prik. */
@CapacitorPlugin(name = "KunimWidget")
public class KunimWidgetPlugin extends Plugin {

    @PluginMethod
    public void refresh(PluginCall call) {
        WidgetStore.refreshAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void setBars(PluginCall call) {
        final String color = call.getString("color", "#3a0b31");
        final boolean light = Boolean.TRUE.equals(call.getBoolean("light", false));
        getActivity().runOnUiThread(() -> {
            try {
                Window w = getActivity().getWindow();
                int c = Color.parseColor(color);
                w.getDecorView().setBackgroundColor(c);
                // Mavzu edge-to-edge'dan chiqarilgan (styles.xml), shuning uchun rang hamma versiyada ishlaydi.
                w.setStatusBarColor(c);
                w.setNavigationBarColor(c);
                WindowInsetsControllerCompat ic = WindowCompat.getInsetsController(w, w.getDecorView());
                ic.setAppearanceLightStatusBars(light);
                ic.setAppearanceLightNavigationBars(light);
            } catch (Exception ignored) {
                // rang qo'yilmasa ham ilova ishlayveradi
            }
        });
        call.resolve();
    }

    /** Vidjetdan ochilganda qaysi bo'lim kerakligini bir marta qaytaradi. */
    @PluginMethod
    public void takeLaunchView(PluginCall call) {
        JSObject r = new JSObject();
        String v = MainActivity.takeLaunchView();
        r.put("view", v == null ? "" : v);
        call.resolve(r);
    }
}
