package com.kayakaspa.buyukpil;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Color;
import android.os.BatteryManager;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.TypedValue;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Ana ekranda pil yüzdesini büyük rakamlarla gösteren widget. */
public class PilWidget extends AppWidgetProvider {

    static final String YENILE = "com.kayakaspa.buyukpil.YENILE";
    private static final long ARALIK_MS = 5 * 60 * 1000L; // 5 dakika

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent.getAction();
        if (YENILE.equals(action)
                || Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            hepsiniGuncelle(context);
            zamanla(context);
            Hava.gerekirseYenile(context, this);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) guncelle(context, mgr, id);
        zamanla(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager mgr, int id, Bundle opts) {
        guncelle(context, mgr, id);
    }

    @Override
    public void onEnabled(Context context) {
        zamanla(context);
    }

    @Override
    public void onDisabled(Context context) {
        gerekmiyorsaDurdur(context);
    }

    /** Ekranda hiç widget kalmadıysa yenileme zamanlayıcısını kapat. */
    static void gerekmiyorsaDurdur(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int kare = mgr.getAppWidgetIds(new ComponentName(context, PilWidget.class)).length;
        int genis = mgr.getAppWidgetIds(new ComponentName(context, PilGenisWidget.class)).length;
        if (kare + genis + HavaWidget.sayi(context) + SporWidget.sayi(context) > 0) return;
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(yenileIntent(context));
    }

    // ---------------------------------------------------------------

    static void hepsiniGuncelle(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, PilWidget.class));
        for (int id : ids) guncelle(context, mgr, id);
        PilGenisWidget.hepsiniGuncelle(context);
        HavaWidget.hepsiniGuncelle(context);
        SporWidget.hepsiniGuncelle(context);
    }

    /** Ekran açıkken her 5 dakikada bir yeniler; telefon uykudayken uyandırmaz (pil harcamaz). */
    static void zamanla(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = yenileIntent(context);
        am.cancel(pi);
        am.setInexactRepeating(AlarmManager.ELAPSED_REALTIME,
                SystemClock.elapsedRealtime() + ARALIK_MS, ARALIK_MS, pi);
    }

    static PendingIntent yenileIntent(Context context) {
        Intent i = new Intent(context, PilWidget.class).setAction(YENILE);
        return PendingIntent.getBroadcast(context, 0, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static int[] pilDurumu(Context context) {
        Intent b = context.getApplicationContext()
                .registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        int yuzde = -1;
        boolean sarj = false;
        if (b != null) {
            int level = b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
            int scale = b.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
            if (level >= 0 && scale > 0) yuzde = Math.round(level * 100f / scale);
            int status = b.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
            sarj = status == BatteryManager.BATTERY_STATUS_CHARGING
                    || status == BatteryManager.BATTERY_STATUS_FULL;
        }
        if (yuzde < 0) {
            BatteryManager bm = (BatteryManager) context.getSystemService(Context.BATTERY_SERVICE);
            if (bm != null) yuzde = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
        }
        return new int[]{Math.max(0, yuzde), sarj ? 1 : 0};
    }

    static int renk(int yuzde) {
        if (yuzde > 50) return Color.parseColor("#66E07A");
        if (yuzde > 20) return Color.parseColor("#FFC940");
        return Color.parseColor("#FF5A4E");
    }

    static void guncelle(Context context, AppWidgetManager mgr, int id) {
        int[] d = pilDurumu(context);
        int yuzde = d[0];
        boolean sarj = d[1] == 1;

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.pil_widget);
        v.setTextViewText(R.id.yuzde, yuzde + "%");
        v.setTextColor(R.id.yuzde, renk(yuzde));

        String alt;
        if (sarj) {
            alt = yuzde >= 100 ? "⚡ Dolu" : "⚡ Şarj oluyor";
        } else {
            alt = new SimpleDateFormat("HH:mm", Locale.getDefault()).format(new Date());
        }
        v.setTextViewText(R.id.alt, alt);

        // Yazı boyutunu widget'ın boyutuna göre ayarla: büyüttükçe rakam da büyür.
        Bundle o = mgr.getAppWidgetOptions(id);
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 110);
        int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110);
        if (w <= 0) w = 110;
        if (h <= 0) h = 110;
        float boyut = Math.min(h * 0.50f, w / 2.4f);
        boyut = Math.max(30f, Math.min(boyut, 170f));
        v.setTextViewTextSize(R.id.yuzde, TypedValue.COMPLEX_UNIT_SP, boyut);
        v.setTextViewTextSize(R.id.alt, TypedValue.COMPLEX_UNIT_SP, Math.max(13f, boyut * 0.22f));

        // Dokununca hemen yenile.
        v.setOnClickPendingIntent(R.id.kok, yenileIntent(context));

        mgr.updateAppWidget(id, v);
    }
}
