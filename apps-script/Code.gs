/**
 * Apps Script backend untuk undangan Arya & Titin.
 * Handle: daftar tamu (GET ?action=guest&to=...), daftar ucapan (GET), kirim ucapan (POST).
 *
 * Cara pakai singkat (detail di README.md):
 * 1. Buat Google Spreadsheet baru.
 * 2. Extensions > Apps Script, tempel file ini, simpan.
 * 3. Deploy > New deployment > Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Salin URL /exec ke rsvpScriptUrl di config.js.
 */

const SHEET_WISHES = 'Ucapan';
const SHEET_GUESTS = 'Daftar Tamu';
const WISH_HEADERS = ['Timestamp', 'Nama', 'Kehadiran', 'Ucapan'];
const GUEST_HEADERS = ['Kode', 'Nama'];

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const action = e && e.parameter ? e.parameter.action : '';

  if (action === 'guest') {
    const code = String(e.parameter.to || '').trim().toLowerCase();
    if (!code) return json_({ result: 'not_found' });

    const sheet = getOrCreateSheet_(SHEET_GUESTS, GUEST_HEADERS);
    const rows = sheet.getDataRange().getValues();

    for (let i = 1; i < rows.length; i++) {
      const rowCode = String(rows[i][0] || '').trim().toLowerCase();
      const rowName = String(rows[i][1] || '').trim();
      if (rowCode && rowCode === code) {
        return json_({ result: 'success', name: rowName || rowCode });
      }
    }
    return json_({ result: 'not_found' });
  }

  const sheet = getOrCreateSheet_(SHEET_WISHES, WISH_HEADERS);
  const rows = sheet.getDataRange().getValues();
  const wishes = [];

  for (let i = rows.length - 1; i >= 1; i--) {
    const name = String(rows[i][1] || '').trim();
    const attendance = String(rows[i][2] || '').trim().toLowerCase();
    const message = String(rows[i][3] || '').trim();
    if (!name || !message) continue;

    wishes.push({
      timestamp: rows[i][0] instanceof Date ? rows[i][0].toISOString() : String(rows[i][0] || ''),
      name: name,
      attendance: attendance,
      message: message
    });
  }

  return json_(wishes);
}

function doPost(e) {
  try {
    const params = e && e.parameter ? e.parameter : {};
    const name = String(params.name || '').trim();
    const attendance = String(params.attendance || '').trim().toLowerCase();
    const message = String(params.message || '').trim();

    if (!name || !message) {
      return json_({ result: 'error', error: 'Nama dan ucapan wajib diisi.' });
    }
    if (attendance !== 'hadir' && attendance !== 'tidak') {
      return json_({ result: 'error', error: 'Pilihan kehadiran tidak valid.' });
    }
    if (name.length > 120 || message.length > 1000) {
      return json_({ result: 'error', error: 'Nama atau ucapan terlalu panjang.' });
    }

    const sheet = getOrCreateSheet_(SHEET_WISHES, WISH_HEADERS);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet.appendRow([new Date(), name, attendance, message]);
    } finally {
      lock.releaseLock();
    }

    return json_({ result: 'success' });
  } catch (err) {
    return json_({ result: 'error', error: err.message || 'Terjadi kesalahan.' });
  }
}
