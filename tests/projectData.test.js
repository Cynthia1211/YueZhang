import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeProjects } from '../src/lib/projectData.js';

test('normalizes Firestore documents and orders project IDs newest first', () => {
  const images = ['first.png', 'second.png'];
  const result = normalizeProjects([
    { id: 'Project_02', data: { title: 'Older', id: 'Project_02' } },
    { id: 'Project_09', data: { title: 'Gallery', img_2: images } },
    { id: 'Project_10', data: { title: 'Newest', img_2: 'single.png' } },
  ]);
  assert.deepEqual(result.map(project => project.id), ['Project_10', 'Project_09', 'Project_02']);
  assert.equal(result[0].img_2, 'single.png');
  assert.deepEqual(result[1].img_2, images);
});
