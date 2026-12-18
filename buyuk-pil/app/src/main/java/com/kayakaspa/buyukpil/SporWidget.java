package com.kayakaspa.buyukpil;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.os.Bundle;
import android.widget.RemoteViews;

import java.text.NumberFormat;
import java.util.Calendar;
import java.util.Locale;

/** Siyah şerit: son 7 (veya 30) günün spor çubukları, altında toplam. */
public class SporWidget extends AppWidgetProvider {

    static final String HAFTA = "com.kayakaspa.buyukpil.SPOR_HAFTA";
    static final String AY = "com.kayakaspa.buyukpil.SPOR_AY";

    private static final int YESIL = Color.parseColor("#66E07A");
    private static final int KOYU_YESIL = Color.parseColor("#3D8A4E");
    private static final int BOS = Color.parseColor("#2A3038");
    private static final int GRI = Color.parseColor("#9AA3AD");
    private static final String[] GUNLER = {"", "Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"};

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String a = intent.getAction();
        if (HAFTA.equals(a) || AY.equals(a)) {
            Spor.aylikYap(context, AY.equals(a));
            hepsiniGuncelle(context);
        }
    }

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
                .getAppWidgetIds(new ComponentName(context, SporWidget.class)).length;
    }

    static void hepsiniGuncelle(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, SporWidget.class));
        for (int id : ids) guncelle(context, mgr, id);
    }

    private static PendingIntent yayin(Context c, String action, int kod) {
        Intent i = new Intent(c, SporWidget.class).setAction(action);
        return PendingIntent.getBroadcast(c, kod, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static String sayiYaz(int n) {
        return NumberFormat.getIntegerInstance(new Locale("tr", "TR")).format(n);
    }

    static void guncelle(Context context, AppWidgetManager mgr, int id) {
        boolean aylik = Spor.aylik(context);
        int gun = aylik ? 30 : 7;
        int[] veri = Spor.sonGunler(context, gun);
        int toplam = 0;
        for (int x : veri) toplam += x;

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.spor_widget);
        v.setTextViewText(R.id.spor_baslik, "🏋 " + Spor.hareket(context));

        // Hafta / Ay düğmeleri: seçili olan yeşil dolu.
        v.setInt(R.id.dugme_hafta, "setBackgroundResource", aylik ? R.drawable.dugme_bos : R.drawable.dugme_secili);
        v.setInt(R.id.dugme_ay, "setBackgroundResource", aylik ? R.drawable.dugme_secili : R.drawable.dugme_bos);
        v.setTextColor(R.id.dugme_hafta, aylik ? Color.parseColor("#C8CDD3") : Color.parseColor("#10301A"));
        v.setTextColor(R.id.dugme_ay, aylik ? Color.parseColor("#10301A") : Color.parseColor("#C8CDD3"));

        v.setOnClickPendingIntent(R.id.dugme_hafta, yayin(context, HAFTA, 11));
        v.setOnClickPendingIntent(R.id.dugme_ay, yayin(context, AY, 12));
        Intent kayit = new Intent(context, KayitActivity.class)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        v.setOnClickPendingIntent(R.id.dugme_kayit, PendingIntent.getActivity(context, 13, kayit,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));

        // Alt satır
        if (aylik) {
            v.setTextViewText(R.id.spor_sol, "Günlük ort. " + sayiYaz(Math.round(toplam / 30f)));
            v.setTextViewText(R.id.spor_sag, "Aylık = " + sayiYaz(toplam));
        } else {
            String y = Spor.bugunYazi(context);
            int bt = Spor.bugunToplam(context);
            v.setTextViewText(R.id.spor_sol, y.isEmpty() ? "Bugün —" : "Bugün " + y + " = " + sayiYaz(bt));
            v.setTextViewText(R.id.spor_sag, "Haftalık = " + sayiYaz(toplam));
        }

        // Grafik: widget boyutuna göre çizilir.
        Bundle o = mgr.getAppWidgetOptions(id);
        int wDp = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 320);
        int hDp = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 150);
        if (wDp <= 0) wDp = 320;
        if (hDp <= 0) hDp = 150;
        int grafikDp = Math.max(48, Math.min(hDp - 82, 220));
        int genislikDp = Math.max(160, wDp - 28);
        v.setImageViewBitmap(R.id.spor_grafik, ciz(context, veri, aylik, genislikDp, grafikDp));

        mgr.updateAppWidget(id, v);
    }

    private static Bitmap ciz(Context c, int[] veri, boolean aylik, int wDp, int hDp) {
        float d = c.getResources().getDisplayMetrics().density;
        // Belleği sınırlı tut: çok büyük ekranlarda ölçeği düşür.
        float olcek = Math.min(d, 2.5f);
        int w = Math.round(wDp * olcek), h = Math.round(hDp * olcek);
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bmp);

        Paint yazi = new Paint(Paint.ANTI_ALIAS_FLAG);
        yazi.setTextAlign(Paint.Align.CENTER);
        yazi.setTextSize(11 * olcek);
        Paint cubuk = new Paint(Paint.ANTI_ALIAS_FLAG);

        int n = veri.length;
        int enBuyuk = 1;
        for (int x : veri) enBuyuk = Math.max(enBuyuk, x);

        float altEtiket = 15 * olcek;               // gün adları için alt boşluk
        float ustEtiket = aylik ? 2 * olcek : 15 * olcek; // haftalıkta değer yazısı
        float alan = h - altEtiket - ustEtiket;
        float bosluk = (aylik ? 2.5f : 8f) * olcek;
        float cw = (w - bosluk * (n - 1)) / n;
        float r = Math.min(4 * olcek, cw / 2);

        Calendar gun = Calendar.getInstance();
        gun.add(Calendar.DAY_OF_YEAR, -(n - 1));

        for (int i = 0; i < n; i++) {
            float x = i * (cw + bosluk);
            boolean bugun = i == n - 1;
            int deger = veri[i];
            float bh = deger == 0 ? 2 * olcek : Math.max(3 * olcek, alan * deger / enBuyuk);
            float tepe = ustEtiket + alan - bh;
            cubuk.setColor(deger == 0 ? BOS : (bugun ? YESIL : KOYU_YESIL));
            cv.drawRoundRect(new RectF(x, tepe, x + cw, ustEtiket + alan), r, r, cubuk);

            if (!aylik) {
                yazi.setColor(bugun ? YESIL : GRI);
                yazi.setTypeface(bugun ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
                cv.drawText(sayiYaz(deger), x + cw / 2, tepe - 3 * olcek, yazi);
                String ad = bugun ? "Bugün" : GUNLER[gun.get(Calendar.DAY_OF_WEEK)];
                cv.drawText(ad, x + cw / 2, h - 3 * olcek, yazi);
            }
            gun.add(Calendar.DAY_OF_YEAR, 1);
        }

        if (aylik) {
            yazi.setTypeface(Typeface.DEFAULT);
            yazi.setColor(GRI);
            yazi.setTextAlign(Paint.Align.LEFT);
            cv.drawText("30 gün önce", 0, h - 3 * olcek, yazi);
            yazi.setColor(YESIL);
            yazi.setTextAlign(Paint.Align.RIGHT);
            cv.drawText("Bugün", w, h - 3 * olcek, yazi);
        }
        return bmp;
    }
}
