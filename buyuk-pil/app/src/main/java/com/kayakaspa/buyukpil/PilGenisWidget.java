package com.kayakaspa.buyukpil;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

/** Ekran boyunca uzanan widget: solda saat/tarih/gün, sağda pil. Saat ve yüzde aynı boyutta. */
public class PilGenisWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) guncelle(context, mgr, id);
        PilWidget.zamanla(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager mgr, int id, Bundle opts) {
        guncelle(context, mgr, id);
    }

    @Override
    public void onEnabled(Context context) {
        PilWidget.zamanla(context);
    }

    @Override
    public void onDisabled(Context context) {
        PilWidget.gerekmiyorsaDurdur(context);
    }

    static int sayi(Context context) {
        return AppWidgetManager.getInstance(context)
                .getAppWidgetIds(new ComponentName(context, PilGenisWidget.class)).length;
    }

    static void hepsiniGuncelle(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, PilGenisWidget.class));
        for (int id : ids) guncelle(context, mgr, id);
    }

    static void guncelle(Context context, AppWidgetManager mgr, int id) {
        int[] d = PilWidget.pilDurumu(context);
        int yuzde = d[0];
        boolean sarj = d[1] == 1;

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.pil_genis_widget);
        v.setTextViewText(R.id.yuzde, yuzde + "%");
        v.setTextColor(R.id.yuzde, PilWidget.renk(yuzde));

        // Renge uygun çubuğu göster, diğerlerini gizle.
        int goster = yuzde > 50 ? R.id.cubuk_yesil : (yuzde > 20 ? R.id.cubuk_sari : R.id.cubuk_kirmizi);
        int[] cubuklar = {R.id.cubuk_yesil, R.id.cubuk_sari, R.id.cubuk_kirmizi};
        for (int c : cubuklar) {
            v.setViewVisibility(c, c == goster ? View.VISIBLE : View.GONE);
        }
        v.setProgressBar(goster, 100, yuzde, false);

        String alt;
        if (sarj) alt = yuzde >= 100 ? "⚡ Dolu" : "⚡ Şarj oluyor";
        else if (yuzde <= 20) alt = "Şarja takın";
        else alt = yuzde > 50 ? "Pil iyi" : "Pil orta";
        v.setTextViewText(R.id.alt, alt);

        // Boyut: saat ve yüzde her zaman aynı büyüklükte, widget büyüdükçe büyür.
        Bundle o = mgr.getAppWidgetOptions(id);
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 320);
        int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110);
        if (w <= 0) w = 320;
        if (h <= 0) h = 110;

        float ustYukseklik = h - 20;
        float yarim = (w - 32 - 29) / 2f;          // kenar boşlukları ve ayırıcı çizgi düşülür
        float buyuk = Math.min(yarim / 3.1f, ustYukseklik - 62);
        buyuk = Math.max(26f, Math.min(buyuk, 96f));
        float kucuk = Math.max(12f, Math.min(buyuk * 0.30f, 20f));
        float enKucuk = Math.max(11f, kucuk - 1f);

        v.setTextViewTextSize(R.id.saat, TypedValue.COMPLEX_UNIT_SP, buyuk);
        v.setTextViewTextSize(R.id.yuzde, TypedValue.COMPLEX_UNIT_SP, buyuk);
        v.setTextViewTextSize(R.id.tarih, TypedValue.COMPLEX_UNIT_SP, kucuk);
        v.setTextViewTextSize(R.id.alt, TypedValue.COMPLEX_UNIT_SP, kucuk);
        v.setTextViewTextSize(R.id.gun, TypedValue.COMPLEX_UNIT_SP, enKucuk);
        v.setTextViewTextSize(R.id.alt2, TypedValue.COMPLEX_UNIT_SP, enKucuk);

        // Çok alçak boyutta gün satırını da gizle ki sığsın.
        int gunGorunur = ustYukseklik < 90 ? View.GONE : View.VISIBLE;
        v.setViewVisibility(R.id.gun, gunGorunur);
        v.setViewVisibility(R.id.alt2, gunGorunur);

        v.setOnClickPendingIntent(R.id.kok, PilWidget.yenileIntent(context));
        mgr.updateAppWidget(id, v);
    }
}
