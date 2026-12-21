import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readResume } from '../scripts/resume.js';

test('selects a single PDF regardless of filename and rejects ambiguous versions', t => {
  const directory = mkdtempSync(join(tmpdir(), 'portfolio-resume-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  assert.throws(() => readResume(directory), /exactly one resume PDF/);
  const content = Buffer.from('%PDF-1.4\nexample');
  writeFileSync(join(directory, 'new version.PDF'), content);
  writeFileSync(join(directory, 'profile.json'), '{}');
  assert.deepEqual(readResume(directory), content);
  writeFileSync(join(directory, 'old-version.pdf'), content);
  assert.throws(() => readResume(directory), /found 2/);
});

test('rejects files that are not PDFs despite their filename', t => {
  const directory = mkdtempSync(join(tmpdir(), 'portfolio-resume-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  writeFileSync(join(directory, 'resume.pdf'), '<html>');
  assert.throws(() => readResume(directory), /not a valid PDF/);
});
