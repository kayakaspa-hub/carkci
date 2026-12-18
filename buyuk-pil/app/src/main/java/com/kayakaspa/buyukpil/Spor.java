package com.kayakaspa.buyukpil;

import android.content.Context;
import android.content.SharedPreferences;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Spor kayıtları: her gün için toplam tekrar sayısı ve o günün yazılışı ("2x30 + 1x30"). */
final class Spor {

    private Spor() {}

    private static final Pattern SET_TEKRAR = Pattern.compile("^\\s*(\\d{1,3})\\s*[xX×*]\\s*(\\d{1,4})\\s*$");
    private static final Pattern SAYI = Pattern.compile("^\\s*(\\d{1,5})\\s*$");

    static SharedPreferences ayar(Context c) {
        return c.getApplicationContext().getSharedPreferences("spor", Context.MODE_PRIVATE);
    }

    static String anahtar(Calendar gun) {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(gun.getTime());
    }

    /** "3x30" → {3, 30}; "50" → {1, 50}; anlaşılmazsa null. */
    static int[] coz(String girdi) {
        if (girdi == null) return null;
        Matcher m = SET_TEKRAR.matcher(girdi);
        if (m.matches()) {
            int set = Integer.parseInt(m.group(1));
            int tekrar = Integer.parseInt(m.group(2));
            return (set > 0 && tekrar > 0) ? new int[]{set, tekrar} : null;
        }
        m = SAYI.matcher(girdi);
        if (m.matches()) {
            int tekrar = Integer.parseInt(m.group(1));
            return tekrar > 0 ? new int[]{1, tekrar} : null;
        }
        return null;
    }

    /** Bugüne ekler (her kayıt öncekilerle toplanır). Yeni günlük toplamı döner. */
    static int bugunEkle(Context c, int set, int tekrar) {
        String k = anahtar(Calendar.getInstance());
        SharedPreferences p = ayar(c);
        int toplam = p.getInt("t_" + k, 0) + set * tekrar;
        String yazi = p.getString("y_" + k, "");
        yazi = yazi.isEmpty() ? set + "x" + tekrar : yazi + " + " + set + "x" + tekrar;
        p.edit().putInt("t_" + k, toplam).putString("y_" + k, yazi).apply();
        return toplam;
    }

    static void bugunuSil(Context c) {
        String k = anahtar(Calendar.getInstance());
        ayar(c).edit().remove("t_" + k).remove("y_" + k).apply();
    }

    static String bugunYazi(Context c) {
        return ayar(c).getString("y_" + anahtar(Calendar.getInstance()), "");
    }

    static int bugunToplam(Context c) {
        return ayar(c).getInt("t_" + anahtar(Calendar.getInstance()), 0);
    }

    /** Son n günün toplamları, en eskiden bugüne. */
    static int[] sonGunler(Context c, int n) {
        SharedPreferences p = ayar(c);
        int[] d = new int[n];
        Calendar gun = Calendar.getInstance();
        gun.add(Calendar.DAY_OF_YEAR, -(n - 1));
        for (int i = 0; i < n; i++) {
            d[i] = p.getInt("t_" + anahtar(gun), 0);
            gun.add(Calendar.DAY_OF_YEAR, 1);
        }
        return d;
    }

    static String hareket(Context c) {
        return ayar(c).getString("hareket", "Spor");
    }

    static void hareketKaydet(Context c, String ad) {
        if (ad == null) return;
        ad = ad.trim();
        if (ad.isEmpty()) ad = "Spor";
        if (ad.length() > 18) ad = ad.substring(0, 18);
        ayar(c).edit().putString("hareket", ad).apply();
    }

    static boolean aylik(Context c) {
        return ayar(c).getBoolean("aylik", false);
    }

    static void aylikYap(Context c, boolean aylik) {
        ayar(c).edit().putBoolean("aylik", aylik).apply();
    }
}
