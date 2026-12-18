package com.kayakaspa.buyukpil;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.text.InputType;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/** Widget'taki "+ Kayıt" ile açılan küçük pencere: "3x30" yaz, kaydet; bugünküne eklenir. */
public class KayitActivity extends Activity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setTitle("Spor kaydı");

        LinearLayout kok = new LinearLayout(this);
        kok.setOrientation(LinearLayout.VERTICAL);
        int p = dp(20);
        kok.setPadding(p, p, p, dp(12));

        TextView bugun = new TextView(this);
        bugun.setTextSize(16);
        String y = Spor.bugunYazi(this);
        bugun.setText(y.isEmpty() ? "Bugün henüz kayıt yok."
                : "Bugün: " + y + " = " + Spor.bugunToplam(this));
        kok.addView(bugun);

        EditText girdi = new EditText(this);
        girdi.setHint("3x30");
        girdi.setTextSize(28);
        girdi.setGravity(Gravity.CENTER);
        girdi.setSingleLine(true);
        girdi.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.topMargin = dp(12);
        kok.addView(girdi, lp);

        TextView ipucu = new TextView(this);
        ipucu.setTextSize(13);
        ipucu.setTextColor(Color.GRAY);
        ipucu.setText("Set x tekrar yaz (ör. 3x30). Sadece sayı yazarsan tek set sayılır. Aynı gün girilen kayıtlar toplanır.");
        kok.addView(ipucu);

        EditText hareket = new EditText(this);
        hareket.setHint("Hareket adı (ör. Şınav)");
        hareket.setText(Spor.hareket(this).equals("Spor") ? "" : Spor.hareket(this));
        hareket.setSingleLine(true);
        hareket.setTextSize(16);
        LinearLayout.LayoutParams lp2 = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp2.topMargin = dp(12);
        kok.addView(hareket, lp2);

        LinearLayout dugmeler = new LinearLayout(this);
        dugmeler.setOrientation(LinearLayout.HORIZONTAL);
        dugmeler.setGravity(Gravity.END);
        LinearLayout.LayoutParams lp3 = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp3.topMargin = dp(12);
        kok.addView(dugmeler, lp3);

        Button sil = new Button(this, null, android.R.attr.borderlessButtonStyle);
        sil.setText("Bugünü sıfırla");
        sil.setAllCaps(false);
        sil.setOnClickListener(v -> {
            Spor.bugunuSil(this);
            SporWidget.hepsiniGuncelle(this);
            Toast.makeText(this, "Bugünkü kayıtlar silindi", Toast.LENGTH_SHORT).show();
            finish();
        });
        dugmeler.addView(sil);

        Button iptal = new Button(this, null, android.R.attr.borderlessButtonStyle);
        iptal.setText("İptal");
        iptal.setAllCaps(false);
        iptal.setOnClickListener(v -> finish());
        dugmeler.addView(iptal);

        Button kaydet = new Button(this, null, android.R.attr.borderlessButtonStyle);
        kaydet.setText("Kaydet");
        kaydet.setAllCaps(false);
        kaydet.setTextColor(Color.parseColor("#2E9E4F"));
        kaydet.setOnClickListener(v -> {
            int[] st = Spor.coz(girdi.getText().toString());
            if (st == null) {
                girdi.setError("Örnek: 3x30 ya da 50");
                return;
            }
            Spor.hareketKaydet(this, hareket.getText().toString());
            int toplam = Spor.bugunEkle(this, st[0], st[1]);
            SporWidget.hepsiniGuncelle(this);
            Toast.makeText(this, st[0] + "x" + st[1] + " eklendi · Bugün toplam " + toplam,
                    Toast.LENGTH_SHORT).show();
            finish();
        });
        dugmeler.addView(kaydet);

        setContentView(kok);
        girdi.requestFocus();
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE);
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
