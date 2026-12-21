// Pure logic, no Google APIs. Apps Script merges all files into one global scope,
// so there is no import/export here.

var FALLBACK_NAME = 'Suikahabat';
var LABEL_GROUP = 'Pengguna grup';
var LABEL_PRIVATE = 'Chat pribadi';

function isDate(v) {
  // instanceof fails across realms (Apps Script runtime, vm contexts in tests)
  return Object.prototype.toString.call(v) === '[object Date]';
}

function cellText(v) {
  if (v === null || v === undefined) return '';
  if (isDate(v)) return isNaN(v.getTime()) ? '' : v.toISOString();
  return String(v).trim();
}

function rowsToObjects(values) {
  if (!values || values.length === 0) return [];
  var headers = values[0].map(function (h) { return cellText(h); });
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var obj = {};
    var any = false;
    for (var c = 0; c < headers.length; c++) {
      if (!headers[c]) continue;
      var cell = row[c] === undefined ? '' : row[c];
      obj[headers[c]] = cell;
      if (cellText(cell) !== '') any = true;
    }
    if (any) out.push(obj);
  }
  return out;
}

function toIso(v) {
  if (isDate(v)) return isNaN(v.getTime()) ? null : v.toISOString();
  var s = cellText(v);
  var zoned = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
  var zoneless = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2}(\.\d+)?)$/;
  var t;
  if (zoned.test(s)) {
    t = Date.parse(s.replace(' ', 'T'));
  } else {
    var m = zoneless.exec(s);
    if (!m) return null;
    t = Date.parse(m[1] + 'T' + m[2] + '+07:00');
  }
  return isNaN(t) ? null : new Date(t).toISOString();
}

function shortHash(s) {
  var h = 0x811c9dc5;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ('00000000' + h.toString(16)).slice(-8);
}

function shortenName(raw) {
  var name = cellText(raw);
  if (!/[\p{L}\p{N}]/u.test(name)) return FALLBACK_NAME;
  var parts = name.split(/\s+/);
  if (parts.length < 2) return name;
  var initial = /[\p{L}\p{N}]/u.exec(parts[1]);
  return initial ? parts[0] + ' ' + initial[0] + '.' : parts[0];
}

function isShown(row) {
  return cellText(row['Status']).toLowerCase() === 'tampil';
}

function labelFromChatId(chatId) {
  if (/@g\.us$/.test(chatId)) return LABEL_GROUP;
  if (/@c\.us$/.test(chatId)) return LABEL_PRIVATE;
  return null;
}

function labelV2(extraInfo) {
  var info;
  try { info = JSON.parse(cellText(extraInfo)); } catch (e) { return null; }
  if (!info || typeof info !== 'object') return null;
  var chatId = typeof info.chatId === 'string' ? info.chatId : '';
  if (info.groupName) return LABEL_GROUP;
  return labelFromChatId(chatId);
}

function displayName(row) {
  var custom = cellText(row['NamaTampil']);
  return custom !== '' ? custom : shortenName(row['Name']);
}

function buildTestimonials(v1Values, v2Values, limit) {
  var max = limit === undefined ? 30 : limit;
  var items = [];

  rowsToObjects(v1Values).forEach(function (row) {
    var message = cellText(row['Message']);
    if (!isShown(row) || message === '') return;
    var time = cellText(row['Time']);
    var source = cellText(row['MsgSource']);
    items.push({
      id: 'v1_' + shortHash(time + '|' + source),
      name: displayName(row),
      label: labelFromChatId(source),
      message: message,
      created_at: toIso(row['Time']) || ''
    });
  });

  rowsToObjects(v2Values).forEach(function (row) {
    var message = cellText(row['Message']);
    if (!isShown(row) || message === '') return;
    items.push({
      id: cellText(row['ID']),
      name: displayName(row),
      label: labelV2(row['ExtraInfo']),
      message: message,
      created_at: toIso(row['Time']) || ''
    });
  });

  items.sort(function (a, b) {
    if (a.created_at === b.created_at) return 0;
    if (a.created_at === '') return 1;
    if (b.created_at === '') return -1;
    return a.created_at < b.created_at ? 1 : -1;
  });
  return items.slice(0, max);
}
