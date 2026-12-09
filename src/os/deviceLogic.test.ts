import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCapturedPhoto,
  appendMessageToThread,
  clampControlValue,
  convertTemp,
  deletePhotoById,
  formatDialNumber,
  formatDuration,
  resolveBrowserQuery,
  toggleAirplaneModeState,
  togglePhotoFavorite,
} from './deviceLogic';
import { DEFAULT_SETTINGS, INITIAL_PHOTOS, INITIAL_THREADS } from './seedData';

test('clampControlValue bounds values cleanly', () => {
  assert.equal(clampControlValue(10, 20, 100), 20);
  assert.equal(clampControlValue(120, 20, 100), 100);
  assert.equal(clampControlValue(64.6, 20, 100), 65);
  assert.equal(clampControlValue(Number.NaN, 20, 100), 20);
});

test('toggleAirplaneModeState disables wifi and bluetooth when enabled, restores wifi when disabled', () => {
  const withBt = { ...DEFAULT_SETTINGS, wifi: true, bluetooth: true, airplaneMode: false };
  const onState = toggleAirplaneModeState(withBt);
  assert.equal(onState.airplaneMode, true);
  assert.equal(onState.wifi, false);
  assert.equal(onState.bluetooth, false);

  const offState = toggleAirplaneModeState(onState);
  assert.equal(offState.airplaneMode, false);
  assert.equal(offState.wifi, true);
});

test('convertTemp converts Celsius to Fahrenheit accurately', () => {
  assert.equal(convertTemp(0, 'C'), 0);
  assert.equal(convertTemp(0, 'F'), 32);
  assert.equal(convertTemp(20, 'F'), 68);
  assert.equal(convertTemp(17.4, 'C'), 17);
});

test('formatDialNumber formats 3, 7, and 10 digit strings', () => {
  assert.equal(formatDialNumber(''), '');
  assert.equal(formatDialNumber('415'), '415');
  assert.equal(formatDialNumber('5551234'), '555-1234');
  assert.equal(formatDialNumber('4155550192'), '(415) 555-0192');
  assert.equal(formatDialNumber('*#06#'), '*#06#');
});

test('formatDuration formats seconds as mm:ss', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(214), '3:34');
});

test('appendMessageToThread adds non-empty message and ignores blank messages', () => {
  const unchanged = appendMessageToThread(INITIAL_THREADS, 't1', '   ', '3:00 PM');
  assert.equal(unchanged[0].messages.length, INITIAL_THREADS[0].messages.length);

  const updated = appendMessageToThread(INITIAL_THREADS, 't1', 'Meet at 5pm', '3:01 PM');
  assert.equal(updated[0].messages.length, INITIAL_THREADS[0].messages.length + 1);
  assert.equal(updated[0].messages[updated[0].messages.length - 1].text, 'Meet at 5pm');
  assert.equal(updated[0].unread, false);
});

test('photo operations prepend captures, toggle favorite, and delete cleanly', () => {
  const captured = {
    id: 'cam-1',
    title: 'Studio Snap',
    gradient: 'linear-gradient(135deg, #38bdf8, #818cf8)',
    location: 'Camera Capture',
    dateLabel: 'Just now',
    favorite: false,
    capturedByCamera: true,
  };
  const withNew = addCapturedPhoto(INITIAL_PHOTOS, captured);
  assert.equal(withNew.length, INITIAL_PHOTOS.length + 1);
  assert.equal(withNew[0].id, 'cam-1');

  const favToggled = togglePhotoFavorite(withNew, 'cam-1');
  assert.equal(favToggled[0].favorite, true);

  const afterDelete = deletePhotoById(favToggled, 'cam-1');
  assert.equal(afterDelete.length, INITIAL_PHOTOS.length);
});

test('resolveBrowserQuery matches known pages and searches summaries', () => {
  const alpine = resolveBrowserQuery('alpine');
  assert.equal(alpine.domain, 'fieldnotes.press');

  const emptySearch = resolveBrowserQuery('nonexistent-xyz');
  assert.equal(emptySearch.title, 'Search: nonexistent-xyz');
  assert.ok(emptySearch.summary.includes('No saved pages matched'));
});
