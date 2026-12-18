package com.kayakaspa.buyukpil;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.os.Bundle;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.RelativeSizeSpan;
import android.util.TypedValue;
import android.widget.RemoteViews;

import java.util.Calendar;

/** Koyu petrol şerit: Şanlıurfa — 2 gün önce, dün, bugün, yarın, öbür gün. */
public class HavaWidget extends AppWidgetProvider {

    private static final String[] GUN_ADI = {"", "Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"};
    private static final int[] AD = {R.id.g0_ad, R.id.g1_ad, R.id.g2_ad, R.id.g3_ad, R.id.g4_ad};
    private static final int[] UST = {R.id.g0_ust, R.id.g1_ust, R.id.g2_ust, R.id.g3_ust, R.id.g4_ust};
    private static final int[] ALT = {R.id.g0_alt, R.id.g1_alt, R.id.g2_alt, R.id.g3_alt, R.id.g4_alt};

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

    private static String etiket(int i) {
        if (i == 1) return "Dün";
        if (i == 2) return "Bugün";
        if (i == 3) return "Yarın";
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_YEAR, i - 2);
        return GUN_ADI[c.get(Calendar.DAY_OF_WEEK)];
    }

    static void guncelle(Context context, AppWidgetManager mgr, int id) {
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.hava_widget);

        // Şerit büyütülürse yazılar da büyür.
        Bundle o = mgr.getAppWidgetOptions(id);
        int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 70);
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 320);
        if (h <= 0) h = 70;
        if (w <= 0) w = 320;
        float olcek = Math.max(0.8f, Math.min(Math.min(h / 72f, w / 330f), 1.7f));

        for (int i = 0; i < 5; i++) {
            boolean bugun = i == 2;
            v.setTextViewText(AD[i], etiket(i));

            int[] g = Hava.gun(context, i);
            if (g == null) {
                v.setTextViewText(UST[i], "—");
                v.setTextViewText(ALT[i], " ");
            } else {
                SpannableStringBuilder sb = new SpannableStringBuilder();
                sb.append(Hava.simge(g[0]));
                sb.setSpan(new RelativeSizeSpan(0.85f), 0, sb.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                sb.append(" ").append(String.valueOf(g[1])).append("°");
                v.setTextViewText(UST[i], sb);
                v.setTextViewText(ALT[i], g[2] + "°");
            }

            v.setTextViewTextSize(AD[i], TypedValue.COMPLEX_UNIT_SP, 12 * olcek);
            v.setTextViewTextSize(UST[i], TypedValue.COMPLEX_UNIT_SP, (bugun ? 18 : 16) * olcek);
            v.setTextViewTextSize(ALT[i], TypedValue.COMPLEX_UNIT_SP, 12 * olcek);
        }

        v.setOnClickPendingIntent(R.id.kok, PilWidget.yenileIntent(context));
        mgr.updateAppWidget(id, v);
    }
}
