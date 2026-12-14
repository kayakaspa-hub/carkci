package com.kayakaspa.buyukpil;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.text.style.StyleSpan;
import android.util.TypedValue;
import android.widget.RemoteViews;

/** Koyu petrol renkli ince şerit: Şanlıurfa — dün / bugün / yarın. */
public class HavaWidget extends AppWidgetProvider {

    private static final int ETIKET = Color.parseColor("#A9CDD3");
    private static final int BUGUN = Color.parseColor("#8FDCEB");
    private static final int BEYAZ = Color.WHITE;

    @Override
    public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) guncelle(context, mgr, id);
        PilWidget.zamanla(context);
        Hava.gerekirseYenile(context, this);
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
                .getAppWidgetIds(new ComponentName(context, HavaWidget.class)).length;
    }

    static void hepsiniGuncelle(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, HavaWidget.class));
        for (int id : ids) guncelle(context, mgr, id);
    }

    private static void ekle(SpannableStringBuilder sb, String metin, int renk, boolean kalin) {
        int bas = sb.length();
        sb.append(metin);
        sb.setSpan(new ForegroundColorSpan(renk), bas, sb.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        if (kalin) sb.setSpan(new StyleSpan(Typeface.BOLD), bas, sb.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
    }

    static void guncelle(Context context, AppWidgetManager mgr, int id) {
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.hava_widget);

        int[] dun = Hava.gun(context, 0);
        int[] bugun = Hava.gun(context, 1);
        int[] yarin = Hava.gun(context, 2);

        SpannableStringBuilder s0 = new SpannableStringBuilder();
        ekle(s0, "Dün ", ETIKET, false);
        ekle(s0, dun == null ? "—" : dun[1] + "°", BEYAZ, true);
        v.setTextViewText(R.id.dun, s0);

        SpannableStringBuilder s1 = new SpannableStringBuilder();
        if (bugun != null) ekle(s1, Hava.simge(bugun[0]) + " ", BEYAZ, false);
        ekle(s1, "Bugün ", BUGUN, false);
        ekle(s1, bugun == null ? "—" : bugun[1] + "° / " + bugun[2] + "°", BEYAZ, true);
        v.setTextViewText(R.id.bugun, s1);

        SpannableStringBuilder s2 = new SpannableStringBuilder();
        ekle(s2, "Yarın ", ETIKET, false);
        ekle(s2, yarin == null ? "—" : yarin[1] + "°", BEYAZ, true);
        v.setTextViewText(R.id.yarin, s2);

        // Şerit büyütülürse yazılar da biraz büyür.
        Bundle o = mgr.getAppWidgetOptions(id);
        int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 50);
        if (h <= 0) h = 50;
        float orta = Math.max(15f, Math.min(h * 0.30f, 26f));
        float yan = Math.max(13f, orta - 2f);
        v.setTextViewTextSize(R.id.bugun, TypedValue.COMPLEX_UNIT_SP, orta);
        v.setTextViewTextSize(R.id.dun, TypedValue.COMPLEX_UNIT_SP, yan);
        v.setTextViewTextSize(R.id.yarin, TypedValue.COMPLEX_UNIT_SP, yan);

        v.setOnClickPendingIntent(R.id.kok, PilWidget.yenileIntent(context));
        mgr.updateAppWidget(id, v);
    }
}
