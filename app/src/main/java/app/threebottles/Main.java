package app.threebottles;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.*;
import android.widget.*;
import java.time.*;
import java.time.format.TextStyle;
import java.util.Locale;

/** The app and the widget's edit screen: pick the design, motion on or off, and see the week. */
public class Main extends Activity {
  int id;
  float dp;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    dp = getResources().getDisplayMetrics().density;
    id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0);
    if (id != 0) setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
    show();
  }
  @Override protected void onResume() { super.onResume(); show(); }

  int px(float v) { return Math.round(v * dp); }
  TextView text(String s, float size, int color, boolean bold) { TextView t = new TextView(this); t.setText(s); t.setTextSize(size); t.setTextColor(getColor(color)); if (bold) t.setTypeface(Typeface.create("sans-serif", Typeface.BOLD)); return t; }
  LinearLayout.LayoutParams at(int w, int h, float top) { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(w, h); p.topMargin = px(top); return p; }
  GradientDrawable box(int color, float r, int line) { GradientDrawable g = new GradientDrawable(); g.setColor(color); g.setCornerRadius(px(r)); if (line != 0) g.setStroke(px(3), line); return g; }

  void show() {
    int full = ViewGroup.LayoutParams.MATCH_PARENT, wrap = ViewGroup.LayoutParams.WRAP_CONTENT, now = id != 0 ? Water.choice(this, id) : Water.store(this).getInt("design", 0);
    LinearLayout col = new LinearLayout(this);
    col.setOrientation(LinearLayout.VERTICAL);
    col.setPadding(px(20), px(28), px(20), px(32));
    col.addView(text(id != 0 ? "Edit widget" : "Three Bottles", 32, R.color.ink, true));
    col.addView(text("Choose a design", 16, R.color.soft, false), at(full, wrap, 4));
    int n = Math.min(Water.GOAL, Water.on(this, LocalDate.now()));
    int high = Math.round((getResources().getDisplayMetrics().widthPixels - px(52)) / 2 / 1.585f); // the shape of the pictures, so that no word is cut
    LinearLayout row = null;
    int cards = 0;
    for (int i = 0; i < Water.FILES.length; i++) {
      if (i == Water.MIX) continue;
      final int pick = i;
      if (cards % 2 == 0) { row = new LinearLayout(this); col.addView(row, at(full, wrap, 16)); }
      LinearLayout cell = new LinearLayout(this);
      cell.setOrientation(LinearLayout.VERTICAL);
      FrameLayout card = new FrameLayout(this);
      ImageView pic = new ImageView(this);
      pic.setImageResource(Water.res(this, "drawable", Water.FILES[i] + "_w2"));
      pic.setScaleType(ImageView.ScaleType.CENTER_CROP);
      card.addView(pic, new FrameLayout.LayoutParams(full, full));
      card.setBackground(box(0xFF1A1E28, 18, 0));
      card.setClipToOutline(true);
      card.setForeground(box(0, 18, now == i ? 0xFFC8FFF2 : 0));
      cell.addView(card, at(full, high, 0));
      cell.addView(text((now == i ? "✓ " : "") + Water.NAMES[i], 16, R.color.ink, true), at(full, wrap, 6));
      cell.setContentDescription(Water.NAMES[i] + (now == i ? ", chosen" : ""));
      cell.setOnClickListener(v -> choose(pick));
      LinearLayout.LayoutParams half = new LinearLayout.LayoutParams(0, wrap, 1);
      if (cards % 2 == 1) half.leftMargin = px(12);
      row.addView(cell, half);
      cards++;
    }
    if (cards % 2 == 1) { // an odd last card keeps the size of the others
      LinearLayout.LayoutParams rest = new LinearLayout.LayoutParams(0, 1, 1);
      rest.leftMargin = px(12);
      row.addView(new View(this), rest);
    }
    col.addView(line((now == Water.MIX ? "✓ " : "") + "New one each day", now == Water.MIX, v -> choose(Water.MIX)), at(full, px(56), 20));
    Switch s = new Switch(this);
    s.setText("Keep the scene moving");
    s.setTextSize(17); s.setTextColor(getColor(R.color.ink)); s.setPadding(px(18), 0, px(14), 0); s.setBackground(box(0xFF1A1E28, 18, 0));
    s.setChecked(Water.moving(this));
    s.setOnCheckedChangeListener((v, on) -> { Water.store(this).edit().putBoolean("moving", on).commit(); Water.draw(this, -1); });
    col.addView(s, at(full, px(56), 12));
    col.addView(text("Off saves a little battery. Taps still animate.", 14, R.color.soft, false), at(full, wrap, 8));

    col.addView(text("Your last 7 days", 20, R.color.ink, true), at(full, wrap, 28));
    LinearLayout week = new LinearLayout(this);
    for (int k = 6; k >= 0; k--) {
      LocalDate day = LocalDate.now().minusDays(k);
      int v = Math.min(Water.GOAL, Water.on(this, day));
      LinearLayout one = new LinearLayout(this);
      one.setOrientation(LinearLayout.VERTICAL);
      one.setGravity(Gravity.CENTER_HORIZONTAL);
      for (int j = Water.GOAL; j >= 1; j--) { View cell = new View(this); cell.setBackground(box(j <= v ? 0xFF25C8F0 : 0xFF2A3140, 5, 0)); LinearLayout.LayoutParams p = at(full, px(18), 4); p.leftMargin = p.rightMargin = px(3); one.addView(cell, p); }
      TextView t = text(day.getDayOfWeek().getDisplayName(TextStyle.NARROW, Locale.getDefault()), 14, k == 0 ? R.color.ink : R.color.soft, k == 0);
      t.setGravity(Gravity.CENTER);
      one.addView(t, at(full, wrap, 6));
      one.setContentDescription(day.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.getDefault()) + ", " + v + " of " + Water.GOAL);
      week.addView(one, new LinearLayout.LayoutParams(0, wrap, 1));
    }
    col.addView(week, at(full, wrap, 8));
    AppWidgetManager m = AppWidgetManager.getInstance(this);
    if (id != 0) col.addView(line("Done", true, v -> finish()), at(full, px(56), 24));
    else if (m.isRequestPinAppWidgetSupported()) col.addView(line("Add to home screen", true, v -> m.requestPinAppWidget(new ComponentName(this, Water.class), null, null)), at(full, px(56), 24));

    ScrollView scroll = new ScrollView(this);
    scroll.setFitsSystemWindows(true);
    scroll.addView(col);
    int y = getWindow().findViewById(1000) instanceof ScrollView ? getWindow().findViewById(1000).getScrollY() : 0;
    scroll.setId(1000);
    setContentView(scroll);
    scroll.post(() -> scroll.scrollTo(0, y));
  }
  TextView line(String s, boolean lit, View.OnClickListener tap) {
    TextView t = text(s, 17, lit ? R.color.deep : R.color.ink, true);
    t.setGravity(Gravity.CENTER);
    t.setBackground(box(lit ? 0xFFC8FFF2 : 0xFF1A1E28, 18, 0));
    t.setOnClickListener(tap);
    return t;
  }
  void choose(int d) {
    SharedPreferences.Editor e = Water.store(this).edit();
    if (id != 0) e.putInt("design." + id, d);
    else { e.putInt("design", d); for (int w : AppWidgetManager.getInstance(this).getAppWidgetIds(new ComponentName(this, Water.class))) e.putInt("design." + w, d); }
    e.commit();
    Water.draw(this, -1);
    show();
  }
}
