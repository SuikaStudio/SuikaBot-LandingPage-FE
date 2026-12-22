var PUBLISH_SHEET = '_publikasi';
var MAX_JSON_LENGTH = 45000; // a single cell holds 50000 characters
var DISPATCH_URL = 'https://api.github.com/repos/SuikaStudio/SuikaBot-LandingPage-FE/dispatches';
var EMPTY_PUBLISHED = '{"published_at":null,"testimonials":[],"traktir":{"updated_at":null,"items":[]}}';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('SuikaBot')
    .addItem('Pratinjau', 'showPreview')
    .addItem('Publikasikan', 'publish')
    .addToUi();
}

function readTab_(name) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  return sheet ? sheet.getDataRange().getValues() : [];
}

function currentPayload_() {
  return buildPayload(
    readTab_('Feedback v1'),
    readTab_('Feedback v2'),
    readTab_('Traktir'),
    new Date().toISOString()
  );
}

function listHtml_(items) {
  return '<ul>' + items.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') + '</ul>';
}

function showPreview() {
  var payload = currentPayload_();
  var found = findPersonalData(payload);
  var html = '<div style="font:14px/1.5 Arial,sans-serif;color:#202124;padding:4px 8px">';

  if (found.length > 0) {
    html += '<div style="background:#fce8e6;color:#8c1d18;padding:8px 12px;margin-bottom:12px">' +
      '<b>Ada teks yang mirip nomor HP.</b> Publikasi akan dibatalkan sampai teks ini diperbaiki:' +
      listHtml_(found) + '</div>';
  }

  html += '<h3>Testimoni (' + payload.testimonials.length + ')</h3>';
  if (payload.testimonials.length === 0) {
    html += '<p>Belum ada baris dengan Status Tampil.</p>';
  } else {
    html += '<ul>' + payload.testimonials.map(function (t) {
      return '<li><b>' + escapeHtml(t.name) + '</b> (' + escapeHtml(t.label || 'tanpa label') + '): ' +
        escapeHtml(t.message) + '</li>';
    }).join('') + '</ul>';
  }

  html += '<h3>Traktir (top ' + payload.traktir.items.length + ')</h3>';
  if (payload.traktir.items.length === 0) {
    html += '<p>Belum ada transaksi Settlement.</p>';
  } else {
    html += '<table style="border-collapse:collapse;width:100%">' +
      '<tr><th align="left">#</th><th align="left">Nama</th><th align="right">Total</th><th align="right">Transaksi</th></tr>' +
      payload.traktir.items.map(function (t) {
        return '<tr><td>' + escapeHtml(t.rank) + '</td><td>' + escapeHtml(t.name) + '</td>' +
          '<td align="right">Rp ' + escapeHtml(Number(t.total_amount).toLocaleString('id-ID')) + '</td>' +
          '<td align="right">' + escapeHtml(t.count) + '</td></tr>';
      }).join('') + '</table>';
  }
  html += '</div>';

  SpreadsheetApp.getUi().showModalDialog(
    HtmlService.createHtmlOutput(html).setWidth(640).setHeight(520),
    'Pratinjau SuikaBot'
  );
}

function writePublished_(json) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(PUBLISH_SHEET) || ss.insertSheet(PUBLISH_SHEET);
  sheet.getRange('A1').setValue(json);
  sheet.hideSheet();
}

function publish() {
  var ui = SpreadsheetApp.getUi();
  var answer = ui.alert(
    'Publikasikan data?',
    'Testimoni dan leaderboard Traktir seperti di Pratinjau akan dikirim ke website. Lanjutkan?',
    ui.ButtonSet.YES_NO
  );
  if (answer !== ui.Button.YES) return;

  var payload = currentPayload_();

  var found = findPersonalData(payload);
  if (found.length > 0) {
    ui.alert('Publikasi dibatalkan. Ada teks yang mirip nomor HP:\n\n' + found.join('\n'));
    return;
  }

  var json = JSON.stringify(payload);
  if (json.length > MAX_JSON_LENGTH) {
    ui.alert('Publikasi dibatalkan. Data terlalu besar (' + json.length + ' karakter, batas ' + MAX_JSON_LENGTH + '). Kurangi jumlah atau panjang testimoni.');
    return;
  }

  writePublished_(json);

  var token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) {
    ui.alert('Data tersimpan, tapi website belum di-build ulang karena GITHUB_TOKEN belum diisi di Script Properties.');
    return;
  }

  var response;
  try {
    response = UrlFetchApp.fetch(DISPATCH_URL, {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      payload: JSON.stringify({ event_type: 'site-data-published' }),
      muteHttpExceptions: true
    });
  } catch (e) {
    ui.alert('Data tersimpan, tapi gagal menghubungi GitHub: ' + e.message);
    return;
  }
  var code = response.getResponseCode();
  if (code === 204) {
    ui.alert('Data tersimpan. Website sedang di-build ulang, biasanya selesai dalam beberapa menit.');
  } else {
    ui.alert('Data tersimpan, tapi GitHub menolak permintaan build (kode ' + code + '):\n\n' + response.getContentText());
  }
}

function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PUBLISH_SHEET);
  var value = sheet ? sheet.getRange('A1').getValue() : '';
  var text = typeof value === 'string' && value !== '' ? value : EMPTY_PUBLISHED;
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}
