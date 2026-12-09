import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeterministicMatrix,
  calculateBundleSizeKb,
  createCloneBundle,
  exportContactsAsVCard,
  formatStorageSize,
  generatePairingCode,
  mergeContactsUnique,
  parseCloneBundleJson,
  parseVCardText,
} from './cloneEngine';
import {
  DEFAULT_SETTINGS,
  INITIAL_CALL_LOGS,
  INITIAL_CONTACTS,
  INITIAL_PHOTOS,
  INITIAL_THREADS,
  INITIAL_TRACKS,
} from './seedData';

test('parseVCardText extracts contacts from standard Apple vCard exports', () => {
  const sampleVcf = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Sterling;Elena;;;',
    'FN:Elena Sterling',
    'ORG:Northwind Studio',
    'TEL;TYPE=CELL:+1 (415) 555-0199',
    'EMAIL;TYPE=INTERNET:elena@northwind.example',
    'END:VCARD',
    'BEGIN:VCARD',
    'VERSION:3.0',
    'FN:Incomplete Entry',
    'END:VCARD',
  ].join('\n');

  const contacts = parseVCardText(sampleVcf);
  assert.equal(contacts.length, 1);
  assert.equal(contacts[0].name, 'Elena Sterling');
  assert.equal(contacts[0].number, '+1 (415) 555-0199');
  assert.equal(contacts[0].role, 'Northwind Studio');
  assert.equal(contacts[0].email, 'elena@northwind.example');
});

test('exportContactsAsVCard round-trips cleanly through parseVCardText', () => {
  const vcf = exportContactsAsVCard(INITIAL_CONTACTS);
  const parsed = parseVCardText(vcf);
  assert.equal(parsed.length, INITIAL_CONTACTS.length);
  assert.equal(parsed[0].name, INITIAL_CONTACTS[0].name);
  assert.equal(parsed[0].number, INITIAL_CONTACTS[0].number);
});

test('mergeContactsUnique prevents duplicate contacts by name and digits', () => {
  const duplicate = {
    id: 'dup-1',
    name: 'Maya Lin',
    number: '415-555-0142',
    role: 'Duplicate',
  };
  const fresh = {
    id: 'new-1',
    name: 'Soren Park',
    number: '(206) 555-0133',
    role: 'Audio Lead',
  };
  const merged = mergeContactsUnique(INITIAL_CONTACTS, [duplicate, fresh]);
  assert.equal(merged.length, INITIAL_CONTACTS.length + 1);
  assert.equal(merged[merged.length - 1].name, 'Soren Park');
});

test('createCloneBundle and parseCloneBundleJson validate backup files accurately', () => {
  const bundle = createCloneBundle({
    deviceName: 'iPhone 15 Pro',
    iosVersion: 'iOS 18.2',
    contacts: INITIAL_CONTACTS,
    callLogs: INITIAL_CALL_LOGS,
    threads: INITIAL_THREADS,
    photos: INITIAL_PHOTOS,
    tracks: INITIAL_TRACKS,
    settings: DEFAULT_SETTINGS,
  });

  const parsed = parseCloneBundleJson(JSON.stringify(bundle));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.bundle.deviceName, 'iPhone 15 Pro');
    assert.equal(parsed.bundle.contacts.length, INITIAL_CONTACTS.length);
  }

  const invalidJson = parseCloneBundleJson('not json');
  assert.equal(invalidJson.ok, false);

  const wrongFormat = parseCloneBundleJson(JSON.stringify({ hello: 'world' }));
  assert.equal(wrongFormat.ok, false);
});

test('calculateBundleSizeKb and formatStorageSize reflect selected categories', () => {
  const allOn = calculateBundleSizeKb(
    {
      contacts: INITIAL_CONTACTS,
      threads: INITIAL_THREADS,
      photos: INITIAL_PHOTOS,
      tracks: INITIAL_TRACKS,
    },
    { contacts: true, messages: true, photos: true, music: true, settings: true }
  );
  const noneOn = calculateBundleSizeKb(
    {
      contacts: INITIAL_CONTACTS,
      threads: INITIAL_THREADS,
      photos: INITIAL_PHOTOS,
      tracks: INITIAL_TRACKS,
    },
    { contacts: false, messages: false, photos: false, music: false, settings: false }
  );
  assert.equal(noneOn, 0);
  assert.ok(allOn > 1024);
  assert.ok(formatStorageSize(allOn).endsWith('MB'));
  assert.equal(formatStorageSize(512), '512 KB');
});

test('generatePairingCode and buildDeterministicMatrix produce valid outputs', () => {
  const code = generatePairingCode();
  assert.equal(code.length, 6);
  const m1 = buildDeterministicMatrix(code);
  const m2 = buildDeterministicMatrix(code);
  assert.equal(m1.length, 13);
  assert.deepEqual(m1, m2);
});
