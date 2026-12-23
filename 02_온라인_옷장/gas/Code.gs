/**
 * 온라인 옷장 — 구글 시트 + Apps Script 저장 기능
 *
 * 시트 컬럼: id | 등록일시 | 종류 | 사이즈 | 브랜드 | 이미지ID | 이미지주소 | 이름
 * 사진은 구글 드라이브 "옷장앱_사진" 폴더에 저장하고, 시트에는 주소만 적는다.
 */

var SHEET_NAME = '옷장';
var FOLDER_NAME = '옷장앱_사진';
var HEADERS = ['id', '등록일시', '종류', '사이즈', '브랜드', '이미지ID', '이미지주소', '이름'];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  } else if (sheet.getRange(1, HEADERS.length).getValue() !== HEADERS[HEADERS.length - 1]) {
    sheet.getRange(1, HEADERS.length).setValue(HEADERS[HEADERS.length - 1]);
  }
  return sheet;
}

function getFolder_() {
  var it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** 옷 목록 불러오기: GET ?action=list */
function doGet(e) {
  try {
    var sheet = getSheet_();
    var rows = sheet.getDataRange().getValues();
    var items = [];
    for (var i = 1; i < rows.length; i++) {
      var r = rows[i];
      items.push({
        id: r[0], createdAt: r[1], category: r[2],
        size: r[3], brand: r[4], imageId: r[5], imageUrl: r[6], name: r[7] || ''
      });
    }
    return json_({ ok: true, items: items });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/**
 * 옷 저장: POST (본문은 JSON 글자)
 * { name, category, size, brand, image: "data:image/webp;base64,...." }
 * 삭제: { action: "delete", id }
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = getSheet_();

    if (data.action === 'delete') {
      var rows = sheet.getDataRange().getValues();
      for (var i = 1; i < rows.length; i++) {
        if (rows[i][0] === data.id) {
          try { DriveApp.getFileById(rows[i][5]).setTrashed(true); } catch (x) {}
          sheet.deleteRow(i + 1);
          return json_({ ok: true });
        }
      }
      return json_({ ok: false, error: '해당 옷을 찾지 못했습니다.' });
    }

    if (!data.category || !data.size) {
      return json_({ ok: false, error: '종류와 사이즈는 꼭 필요합니다.' });
    }

    var id = Utilities.getUuid();
    var imageId = '';
    var imageUrl = '';

    if (data.image) {
      var m = /^data:(.+?);base64,(.+)$/.exec(data.image);
      if (!m) return json_({ ok: false, error: '이미지 형식이 올바르지 않습니다.' });
      var ext = m[1].split('/')[1] || 'png';
      var blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], id + '.' + ext);
      var file = getFolder_().createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      imageId = file.getId();
      imageUrl = 'https://lh3.googleusercontent.com/d/' + imageId;
    }

    sheet.appendRow([id, new Date(), data.category, data.size, data.brand || '', imageId, imageUrl, data.name || '']);
    return json_({ ok: true, id: id, imageUrl: imageUrl });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** 설치 확인용: Apps Script 편집기에서 이 함수를 한 번 실행하면 권한 승인 창이 뜬다. */
function setup() {
  getSheet_();
  getFolder_();
}
