/**
 * ETHEREA Journeys — read-only content API
 *
 * Bind this script to the CONTENT spreadsheet (not the enquiry spreadsheet).
 *
 * Deploy:
 * 1. Extensions → Apps Script (from the content sheet)
 * 2. Paste this file
 * 3. Deploy → New deployment → Web app
 * 4. Execute as: Me
 * 5. Who has access: Anyone
 * 6. Copy the web-app URL into js/content.js as ETHEREA_CONTENT_API_URL
 *
 * This web app is GET-only. It never writes to the sheet.
 */

function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const payload = {
    journeys: readSheet(ss, "Journeys"),
    experiences: readSheet(ss, "Experiences"),
    wellness: readSheet(ss, "Wellness"),
  };

  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost() {
  return ContentService
    .createTextOutput(JSON.stringify({ error: "Method not allowed" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function readSheet(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) return [];

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  const headers = values[0].map(function (header) {
    return String(header || "").trim().toLowerCase();
  });

  const rows = [];
  for (var i = 1; i < values.length; i++) {
    const row = values[i];
    if (row.every(function (cell) { return cell === "" || cell === null; })) continue;

    const item = {};
    headers.forEach(function (header, index) {
      if (!header) return;
      item[header] = row[index];
    });
    rows.push(item);
  }
  return rows;
}
