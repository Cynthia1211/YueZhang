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

test('collection groups referenced projects and combines their detail images in order', () => {
  const docs = [
    { id: 'Project_10', data: { title: 'Other' } },
    { id: 'Project_07', data: { title: 'Smith', img_2: 'smith.png', projectUrl: 'https://example.com/smith' } },
    { id: 'Project_06', data: { title: 'Bubble', img_2: ['bubble-1.png', 'bubble-2.png'] } },
    { id: 'Project_03', data: { title: 'Pictionary', img_2: 'draw.png' } },
    { id: 'Collection_SanskritGames', data: { type: 'collection', title: 'Sanskrit Learning Games', projectIds: ['Project_07', 'Project_06', 'Project_03'], sortId: 'Project_07' } },
  ];
  const result = normalizeProjects(docs);
  assert.deepEqual(result.map(project => project.id), ['Project_10', 'Collection_SanskritGames']);
  const collection = result[1];
  assert.deepEqual(collection.subprojects.map(project => project.id), ['Project_07', 'Project_06', 'Project_03']);
  assert.deepEqual(collection.img_2, ['smith.png', 'bubble-1.png', 'bubble-2.png', 'draw.png']);
  assert.equal(collection.subprojects[0].projectUrl, 'https://example.com/smith');
  assert.equal(docs[1].data.img_2, 'smith.png');
});

test('incomplete or invalid collection records do not hide existing projects', () => {
  const result = normalizeProjects([
    { id: 'Project_07', data: { title: 'Smith' } },
    { id: 'Collection_Invalid', data: { type: 'collection', projectIds: ['Project_07', 'Project_06'] } },
  ]);
  assert.deepEqual(result.map(project => project.id), ['Project_07']);
});

test('multiple collections keep their members, image order, and positions separate', () => {
  const data = [
    { id: 'Project_10', data: { title: 'Other' } },
    ...['Project_07', 'Project_06', 'Project_03', 'Project_05', 'Project_04', 'Project_02', 'Project_01'].map(id => ({ id, data: { title: id, img_2: `${id}.png` } })),
    { id: 'Collection_SanskritGames', data: { type: 'collection', projectIds: ['Project_07', 'Project_06', 'Project_03'], sortId: 'Project_07' } },
    { id: 'Collection_CourseProjects', data: { type: 'collection', projectIds: ['Project_05', 'Project_04', 'Project_02', 'Project_01'], sortId: 'Project_05' } },
  ];
  const result = normalizeProjects(data);
  assert.deepEqual(result.map(item => item.id), ['Project_10', 'Collection_SanskritGames', 'Collection_CourseProjects']);
  assert.deepEqual(result[2].subprojects.map(item => item.id), ['Project_05', 'Project_04', 'Project_02', 'Project_01']);
  assert.deepEqual(result[2].img_2, ['Project_05.png', 'Project_04.png', 'Project_02.png', 'Project_01.png']);
});
