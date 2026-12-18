package com.kayakaspa.buyukpil;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/** Uygulama açılınca: büyük yüzde + widget'ı ana ekrana ekleme düğmesi. */
public class MainActivity extends Activity {

    private TextView yuzdeYazi;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout kok = new LinearLayout(this);
        kok.setOrientation(LinearLayout.VERTICAL);
        kok.setGravity(Gravity.CENTER);
        kok.setBackgroundColor(Color.parseColor("#111418"));
        int p = dp(24);
        kok.setPadding(p, p, p, p);

        yuzdeYazi = new TextView(this);
        yuzdeYazi.setTextSize(110);
        yuzdeYazi.setTypeface(Typeface.DEFAULT_BOLD);
        yuzdeYazi.setGravity(Gravity.CENTER);
        kok.addView(yuzdeYazi);

        Button genis = new Button(this);
        genis.setText("Geniş widget'ı ekle (saat + pil)");
        genis.setTextSize(20);
        genis.setAllCaps(false);
        genis.setOnClickListener(v -> widgetEkle(PilGenisWidget.class));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.topMargin = dp(24);
        kok.addView(genis, lp);

        Button hava = new Button(this);
        hava.setText("Hava şeridini ekle (Şanlıurfa)");
        hava.setTextSize(18);
        hava.setAllCaps(false);
        hava.setOnClickListener(v -> widgetEkle(HavaWidget.class));
        LinearLayout.LayoutParams lp4 = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp4.topMargin = dp(10);
        kok.addView(hava, lp4);

        Button spor = new Button(this);
        spor.setText("Spor şeridini ekle");
        spor.setTextSize(18);
        spor.setAllCaps(false);
        spor.setOnClickListener(v -> widgetEkle(SporWidget.class));
        LinearLayout.LayoutParams lp5 = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp5.topMargin = dp(10);
        kok.addView(spor, lp5);

        Button ekle = new Button(this);
        ekle.setText("Kare widget'ı ekle (sadece pil)");
        ekle.setTextSize(18);
        ekle.setAllCaps(false);
        ekle.setOnClickListener(v -> widgetEkle(PilWidget.class));
        LinearLayout.LayoutParams lp3 = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp3.topMargin = dp(10);
        kok.addView(ekle, lp3);

        TextView bilgi = new TextView(this);
        bilgi.setTextColor(Color.parseColor("#C8CDD3"));
        bilgi.setTextSize(17);
        bilgi.setGravity(Gravity.CENTER);
        bilgi.setText("Düğme çalışmazsa: ana ekranda boş bir yere basılı tutun → Widget'lar → "
                + "\"Büyük Pil – Geniş\" ve \"Büyük Pil – Hava\".\n\nWidget'ı köşesinden çekerek büyütebilirsiniz; rakam da büyür.\n"
                + "Widget'a dokununca hemen yenilenir.");
        LinearLayout.LayoutParams lp2 = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp2.topMargin = dp(20);
        kok.addView(bilgi, lp2);

        setContentView(kok);
    }

    @Override
    protected void onResume() {
        super.onResume();
        int[] d = PilWidget.pilDurumu(this);
        yuzdeYazi.setText(d[0] + "%");
        yuzdeYazi.setTextColor(PilWidget.renk(d[0]));
        PilWidget.hepsiniGuncelle(this);
        PilWidget.zamanla(this);
        Hava.gerekirseYenile(this, null);
    }

    private void widgetEkle(Class<?> tur) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(this);
        boolean oldu = false;
        if (mgr.isRequestPinAppWidgetSupported()) {
            oldu = mgr.requestPinAppWidget(new ComponentName(this, tur), null, null);
        }
        if (!oldu) {
            Toast.makeText(this, "Ana ekranda basılı tutup Widget'lar'dan \"Büyük Pil\"i seçin.",
                    Toast.LENGTH_LONG).show();
        }
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
