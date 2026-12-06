/**
 * Read-only income feed for the Expenses app.
 *
 * Install: open your "DPWH Attendance & Salary (data)" sheet →
 * Extensions → Apps Script → paste this file → Project Settings →
 * Script properties → add KEY = a long random secret → Deploy → New deployment →
 * Web app → Execute as: Me, Who has access: Anyone → copy the Web app URL.
 *
 * It only reads the "Months" tab. It never writes to the sheet.
 * Anyone with the URL AND the key can read monthly income totals, so keep both private.
 */
function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var secret = PropertiesService.getScriptProperties().getProperty("KEY");
    if (!secret) return out_({ ok: false, error: "Set the KEY script property first." });
    if (!body.key || body.key !== secret) return out_({ ok: false, error: "Wrong key." });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName("Months");
    if (!sh) return out_({ ok: false, error: 'No "Months" tab found.' });

    var rows = sh.getDataRange().getValues();
    var head = rows[0].map(function (h) { return String(h).trim().toLowerCase(); });
    var iPeriod = head.indexOf("period");
    var iC1 = head.indexOf("1st cut-off");
    var iC2 = head.indexOf("2nd cut-off");
    var iOT = head.indexOf("ot received");
    if (iPeriod < 0 || iC1 < 0 || iC2 < 0 || iOT < 0) {
      return out_({ ok: false, error: "Months tab headers changed. Expected Period, 1st cut-off, 2nd cut-off, OT received." });
    }

    var tz = ss.getSpreadsheetTimeZone();
    var months = {};
    for (var r = 1; r < rows.length; r++) {
      var p = rows[r][iPeriod];
      var key = p instanceof Date ? Utilities.formatDate(p, tz, "yyyy-MM") : String(p).trim();
      if (!/^\d{4}-\d{2}$/.test(key)) continue;
      var cutoffs = [rows[r][iC1], rows[r][iC2]].map(num_).filter(function (n) { return n !== null; });
      var ot = num_(rows[r][iOT]);
      if (!cutoffs.length && ot === null) continue; // no amounts recorded for this month
      months[key] = { cutoffs: cutoffs, ot: ot };
    }
    return out_({ ok: true, months: months });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

function num_(v) {
  if (v === "" || v === null || v === undefined) return null;
  var n = typeof v === "number" ? v : Number(String(v).replace(/[₱,\s]/g, ""));
  return isFinite(n) ? n : null;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
