/**
 * Atithi — Google Apps Script web app. Deploy as:
 *   1. Create a new Google Sheet, name a tab "Leads".
 *   2. Extensions → Apps Script, paste this file.
 *   3. Deploy → New deployment → Web app → "Execute as: me", "Who has access: anyone".
 *   4. Copy the deployment URL into Website/.env.local as NEXT_PUBLIC_LEAD_ENDPOINT.
 *
 * The site POSTs JSON as text/plain (no CORS preflight) with this shape:
 *   { source, name, phone, email, propertyType, message, rooms, categories, utm, page, at }
 */

var SHEET_TAB = 'Leads';

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var body = {};
    try { body = JSON.parse(e.postData.contents || '{}'); } catch (_) { body = {}; }
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_TAB) || ss.insertSheet(SHEET_TAB);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['at', 'source', 'name', 'phone', 'email', 'propertyType', 'rooms', 'categories', 'message', 'page', 'utm_source', 'utm_medium', 'utm_campaign']);
    }
    var utm = body.utm || {};
    sheet.appendRow([
      body.at || new Date().toISOString(),
      body.source || '',
      body.name || '',
      body.phone || '',
      body.email || '',
      body.propertyType || '',
      body.rooms || '',
      Array.isArray(body.categories) ? body.categories.join(',') : (body.categories || ''),
      body.message || '',
      body.page || '',
      utm.utm_source || '',
      utm.utm_medium || '',
      utm.utm_campaign || '',
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('Atithi lead endpoint. Use POST.');
}
