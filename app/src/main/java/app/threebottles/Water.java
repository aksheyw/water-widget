package app.threebottles;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.*;
import android.os.*;
import android.util.SizeF;
import android.view.View;
import android.widget.RemoteViews;
import java.time.*;
import java.util.*;

/** The widget: one count a day, shown by the scene that each copy has chosen. */
public class Water extends AppWidgetProvider {
  static final int GOAL = 3, STEP_MS = 1150;
  static final String[] FILES = {"core", "hp", "warp"}, NAMES = {"Core", "Three lives", "Warp"};
  static final String[][] SAYS = {{"Core critical", "Core unstable", "Core holding", "Core stable"}, {"Game over?", "Low HP", "Healing", "Full HP"}, {"Adrift", "Warp 1", "Warp 2", "Warp 3"}};
  static final int MIX = 3;

  static SharedPreferences store(Context c) { return c.getSharedPreferences("water", Context.MODE_PRIVATE); }
  static String key(LocalDate day) { return "day." + day; }
  static int on(Context c, LocalDate day) { return store(c).getInt(key(day), 0); }
  static int choice(Context c, int id) { return store(c).getInt("design." + id, store(c).getInt("design", 0)); }
  static int design(Context c, int id) { int d = choice(c, id); return d == MIX ? (int) (LocalDate.now().toEpochDay() % 3) : d; }
  static boolean moving(Context c) { return store(c).getBoolean("moving", true); }

  static int res(Context c, String kind, String name) { return c.getResources().getIdentifier(name, kind, c.getPackageName()); }

  /** from < 0: at rest. Otherwise the change from one count to the next plays once. */
  static RemoteViews view(Context c, int id, float shape, int from, int n) {
    int d = design(c, id);
    String size = shape >= 2 ? "x" : shape >= 1.5f ? "w" : shape >= .97f ? "m" : "s"; // each cut keeps the words and the tanks whole
    boolean lead = d == 0 && !size.equals("s");
    String cut = FILES[d] + "_" + size;
    RemoteViews v = new RemoteViews(c.getPackageName(), lead ? R.layout.shell_start : R.layout.shell);
    int scene = from >= 0 ? res(c, "layout", cut + "_go" + n) : moving(c) ? res(c, "layout", cut + "_idle" + n) : 0;
    v.removeAllViews(R.id.scene);
    RemoteViews s;
    if (scene != 0) s = new RemoteViews(c.getPackageName(), scene);
    else { s = new RemoteViews(c.getPackageName(), R.layout.still); s.setImageViewResource(R.id.still, res(c, "drawable", cut + n)); }
    v.addView(R.id.scene, s);
    v.setContentDescription(R.id.scene, SAYS[d][n] + ", " + n + " of " + GOAL + " bottles today");
    v.setViewVisibility(R.id.plus, n < GOAL ? View.VISIBLE : View.INVISIBLE);
    v.setViewVisibility(R.id.undo, n > 0 ? View.VISIBLE : View.INVISIBLE);
    v.setOnClickPendingIntent(R.id.plus, tap(c, "add", 1));
    v.setOnClickPendingIntent(R.id.undo, tap(c, "undo", 2));
    return v;
  }
  static PendingIntent tap(Context c, String what, int code) {
    return PendingIntent.getBroadcast(c, code, new Intent(c, Water.class).setAction("app.threebottles." + what), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
  }
  static void draw(Context c, int from) {
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    int n = Math.min(GOAL, on(c, LocalDate.now()));
    for (int id : m.getAppWidgetIds(new ComponentName(c, Water.class))) drawOne(c, m, id, from, n);
    midnight(c);
  }
  /** Only the cut that fits this copy is sent, so the launcher never holds two sets of frames. */
  static void drawOne(Context c, AppWidgetManager m, int id, int from, int n) {
    Bundle o = m.getAppWidgetOptions(id);
    ArrayList<SizeF> sizes = o.getParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES);
    float w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 300), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 200);
    if (sizes != null && !sizes.isEmpty()) { SizeF s = sizes.get(0); for (SizeF q : sizes) if (q.getHeight() > s.getHeight()) s = q; w = s.getWidth(); h = s.getHeight(); }
    m.updateAppWidget(id, view(c, id, h <= 0 ? 1.6f : w / h, from, n));
  }
  /** A new day starts at zero. */
  static void midnight(Context c) {
    long at = LocalDate.now().plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli() + 2000;
    c.getSystemService(AlarmManager.class).set(AlarmManager.RTC, at, tap(c, "day", 3));
  }

  @Override public void onReceive(Context c, Intent i) {
    String a = String.valueOf(i.getAction());
    LocalDate day = LocalDate.now();
    int n = Math.min(GOAL, on(c, day));
    if (a.equals("app.threebottles.add")) {
      if (n >= GOAL) return;
      int next = n + 1;
      store(c).edit().putInt(key(day), next).commit();
      draw(c, n);
      // When the change has played, the scene comes to rest.
      PendingResult r = goAsync();
      new Handler(Looper.getMainLooper()).postDelayed(() -> { try { if (on(c, day) == next) draw(c, -1); } finally { r.finish(); } }, STEP_MS);
    } else if (a.equals("app.threebottles.undo")) {
      if (n > 0) store(c).edit().putInt(key(day), n - 1).commit();
      draw(c, -1);
    } else if (a.startsWith("app.threebottles.") || a.startsWith("android.intent.action.")) draw(c, -1);
    else super.onReceive(c, i);
  }
  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, -1); }
  @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { drawOne(c, m, id, -1, Math.min(GOAL, on(c, LocalDate.now()))); }
  @Override public void onDeleted(Context c, int[] ids) { SharedPreferences.Editor e = store(c).edit(); for (int id : ids) e.remove("design." + id); e.apply(); }
}
