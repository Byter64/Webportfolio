import test from 'node:test';
import assert from 'node:assert/strict';
import {mediaOverviewRedirect, projectOverviewRedirect, MEDIA_OVERVIEW, PROJECT_OVERVIEW} from '../src/editor/routes';

test('retired media list redirects without touching media editing or external URLs', () => {
  const base='http://127.0.0.1:8080/keystatic/collection/media/item/portrait';
  for (const path of ['/keystatic/collection/media', '/keystatic/collection/media/', '/keystatic/collection/media?sort=slug']) assert.equal(mediaOverviewRedirect(path,base),MEDIA_OVERVIEW);
  for (const path of ['/keystatic/collection/media/create', '/keystatic/collection/media/item/portrait', MEDIA_OVERVIEW, '/keystatic/collection/projects', 'https://example.com/keystatic/collection/media', null]) assert.equal(mediaOverviewRedirect(path,base),null);
});

test('project list redirects to the preview overview', () => {
  const base='http://127.0.0.1:8080';
  assert.equal(projectOverviewRedirect('/keystatic/collection/projects',base),PROJECT_OVERVIEW);
  assert.equal(projectOverviewRedirect('/keystatic/collection/projects/item/wuehans',base),null);
  assert.equal(projectOverviewRedirect('https://example.com/keystatic/collection/projects',base),null);
});
