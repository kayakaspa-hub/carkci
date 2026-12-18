package com.kayakaspa.buyukpil;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Şanlıurfa için 5 günlük sıcaklık (2 gün önce … 2 gün sonra) (Open-Meteo, anahtarsız ve ücretsiz). */
final class Hava {

    private static final String ADRES = "https://api.open-meteo.com/v1/forecast"
            + "?latitude=37.16&longitude=38.80"
            + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
            + "&timezone=Europe%2FIstanbul&past_days=2&forecast_days=3";

    private static final long SURE_MS = 60 * 60 * 1000L; // saatte bir
    private static volatile boolean indiriliyor = false;

    private Hava() {}

    private static SharedPreferences ayar(Context c) {
        return c.getSharedPreferences("hava5", Context.MODE_PRIVATE);
    }

    static String bugun() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    static boolean eskiMi(Context c) {
        SharedPreferences p = ayar(c);
        long son = p.getLong("zaman", 0);
        return System.currentTimeMillis() - son > SURE_MS || !bugun().equals(p.getString("gun", ""));
    }

    /** Veri eskiyse arka planda indirir, bitince geniş widget'ı yeniler. */
    static void gerekirseYenile(Context context, BroadcastReceiver alici) {
        final Context c = context.getApplicationContext();
        if (indiriliyor || !eskiMi(c) || HavaWidget.sayi(c) == 0) return;
        indiriliyor = true;
        final BroadcastReceiver.PendingResult sonuc = alici != null ? alici.goAsync() : null;
        new Thread(() -> {
            try {
                if (indir(c)) HavaWidget.hepsiniGuncelle(c);
            } finally {
                indiriliyor = false;
                if (sonuc != null) sonuc.finish();
            }
        }).start();
    }

    private static boolean indir(Context c) {
        HttpURLConnection b = null;
        try {
            b = (HttpURLConnection) new URL(ADRES).openConnection();
            b.setConnectTimeout(7000);
            b.setReadTimeout(7000);
            if (b.getResponseCode() != 200) return false;
            StringBuilder sb = new StringBuilder();
            try (BufferedReader r = new BufferedReader(new InputStreamReader(b.getInputStream(), "UTF-8"))) {
                String s;
                while ((s = r.readLine()) != null) sb.append(s);
            }
            JSONObject g = new JSONObject(sb.toString()).getJSONObject("daily");
            JSONArray gunler = g.getJSONArray("time");
            JSONArray kod = g.getJSONArray("weather_code");
            JSONArray enYuksek = g.getJSONArray("temperature_2m_max");
            JSONArray enDusuk = g.getJSONArray("temperature_2m_min");
            if (gunler.length() < 5) return false;

            SharedPreferences.Editor e = ayar(c).edit();
            for (int i = 0; i < 5; i++) {
                e.putInt("kod" + i, kod.optInt(i, -1));
                e.putInt("max" + i, (int) Math.round(enYuksek.optDouble(i, Double.NaN)));
                e.putInt("min" + i, (int) Math.round(enDusuk.optDouble(i, Double.NaN)));
            }
            e.putString("gun", gunler.getString(2)); // ortadaki gün = bugün
            e.putLong("zaman", System.currentTimeMillis());
            e.apply();
            return true;
        } catch (Exception ex) {
            return false;
        } finally {
            if (b != null) b.disconnect();
        }
    }

    /** i: 0 evvelsi gün, 1 dün, 2 bugün, 3 yarın, 4 öbür gün. Veri bugüne ait değilse null döner. */
    static int[] gun(Context c, int i) {
        SharedPreferences p = ayar(c);
        if (!bugun().equals(p.getString("gun", ""))) return null;
        return new int[]{p.getInt("kod" + i, -1), p.getInt("max" + i, 0), p.getInt("min" + i, 0)};
    }

    static String simge(int kod) {
        if (kod == 0) return "☀️";
        if (kod == 1 || kod == 2) return "⛅";
        if (kod == 3) return "☁️";
        if (kod == 45 || kod == 48) return "🌫️";
        if (kod >= 95) return "⛈️";
        if ((kod >= 71 && kod <= 77) || kod == 85 || kod == 86) return "❄️";
        if (kod >= 51) return "🌧️";
        return "·";
    }
}
