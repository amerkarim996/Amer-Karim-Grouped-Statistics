// Amer Karim Grouped Statistics - mean, median and mode from a frequency table with classes (no DOM)
(function (root) {
  'use strict';

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function tidy(x) { return Math.round(x * 1e6) / 1e6; }

  // Read the table: each class has a lower bound, an upper bound and a frequency.
  function classes(list) {
    if (!Array.isArray(list) || list.length === 0) throw new Error('لازم فئة واحدة على الأقل');
    var out = list.map(function (c, i) {
      var o = c || {};
      var from = real(o.from, 'بداية الفئة رقم ' + (i + 1));
      var to = real(o.to, 'نهاية الفئة رقم ' + (i + 1));
      var f = real(o.frequency, 'تكرار الفئة رقم ' + (i + 1));
      if (to <= from) throw new Error('نهاية الفئة رقم ' + (i + 1) + ' لازم تكون أكبر من بدايتها');
      if (f <= 0) throw new Error('تكرار الفئة رقم ' + (i + 1) + ' لازم يكون أكبر من صفر');
      if (f !== Math.round(f)) throw new Error('تكرار الفئة رقم ' + (i + 1) + ' لازم يكون عدد صحيح');
      return { from: from, to: to, frequency: f, midpoint: tidy((from + to) / 2), width: tidy(to - from) };
    });
    for (var i = 1; i < out.length; i++) {
      if (out[i].from < out[i - 1].to) throw new Error('الفئات لازم تكون مرتبة ومش متداخلة');
    }
    return out;
  }

  // The table with midpoints, the total and the running total.
  function table(list) {
    var rows = classes(list);
    var n = 0, i;
    for (i = 0; i < rows.length; i++) n += rows[i].frequency;
    var running = 0;
    for (i = 0; i < rows.length; i++) {
      running += rows[i].frequency;
      rows[i].cumulative = running;
      rows[i].share = tidy(rows[i].frequency / n * 100);
    }
    return { rows: rows, total: n };
  }

  // The mean from the midpoints, which is the estimate a grouped table allows.
  function mean(list) {
    var t = table(list);
    var sum = 0;
    for (var i = 0; i < t.rows.length; i++) sum += t.rows[i].midpoint * t.rows[i].frequency;
    return tidy(sum / t.total);
  }

  // The median class and the median estimated inside it by linear interpolation.
  function median(list) {
    var t = table(list);
    var half = t.total / 2;
    for (var i = 0; i < t.rows.length; i++) {
      if (t.rows[i].cumulative >= half) {
        var before = i === 0 ? 0 : t.rows[i - 1].cumulative;
        var inside = (half - before) / t.rows[i].frequency;
        return {
          className: t.rows[i].from + ' - ' + t.rows[i].to,
          index: i,
          value: tidy(t.rows[i].from + inside * t.rows[i].width)
        };
      }
    }
    throw new Error('مش قادر أحدد فئة الوسيط');
  }

  // The modal class and the mode estimated from the two neighbouring frequencies.
  function mode(list) {
    var t = table(list);
    var best = 0;
    for (var i = 1; i < t.rows.length; i++) if (t.rows[i].frequency > t.rows[best].frequency) best = i;
    var row = t.rows[best];
    var f0 = best === 0 ? 0 : t.rows[best - 1].frequency;
    var f2 = best === t.rows.length - 1 ? 0 : t.rows[best + 1].frequency;
    var denominator = 2 * row.frequency - f0 - f2;
    if (denominator <= 0) throw new Error('التكرارات حوالي الفئة دي مش بتسمح بتقدير المنوال');
    return {
      className: row.from + ' - ' + row.to,
      index: best,
      frequency: row.frequency,
      value: tidy(row.from + (row.frequency - f0) / denominator * row.width)
    };
  }

  // The class the total reaches, and how far into it the middle sits, for the page to show.
  function summary(list) {
    var t = table(list);
    return {
      total: t.total,
      mean: mean(list),
      median: median(list),
      mode: mode(list),
      classes: t.rows.length,
      widest: t.rows.reduce(function (a, b) { return b.width > a.width ? b : a; }).width
    };
  }

  var api = {
    table: table,
    mean: mean,
    median: median,
    mode: mode,
    summary: summary
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.GroupedStatistics = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);