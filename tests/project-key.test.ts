import test from 'node:test';
import assert from 'node:assert/strict';
import { projectKeyPattern, projectKeyProblem, suggestProjectKey, typedProjectKey } from '../src/editor/project-key';

test('a project ID must be lower-case letters, digits and single hyphens, and not taken', () => {
    for (const ok of ['mitzi', 'tony-blob', 'game-2026', 'a1'])
        assert.equal(projectKeyProblem(ok, new Set(['wuehans'])), null, ok);
    assert.match(projectKeyProblem('', new Set())!, /Kennung eingeben/);
    for (const bad of ['DontCandyCrash', 'dont candy', 'dont--candy', '-start', 'ende-', 'über'])
        assert.match(projectKeyProblem(bad)!, /Kleinbuchstaben/, bad);
    assert.match(projectKeyProblem('mitzi', new Set(['mitzi']))!, /schon ein anderes Projekt/);
    assert.ok(projectKeyPattern.test('dont-candy-crash'));
});

test('a usable ID is suggested from what was typed', () => {
    assert.equal(suggestProjectKey('DontCandyCrash'), 'dont-candy-crash');
    assert.equal(suggestProjectKey("Tony Blob's Pro Bouncer!"), 'tony-blob-s-pro-bouncer');
    assert.equal(suggestProjectKey('Größter Käfer'), 'groesster-kaefer');
    assert.equal(suggestProjectKey('  Café 2026  '), 'cafe-2026');
});

test('only allowed characters can be typed or pasted into the ID field', () => {
    // typed letter by letter, as the field sees it
    let value = '';
    for (const ch of 'DontCandyCrash') value = typedProjectKey(value + ch);
    assert.equal(value, 'dont-candy-crash');
    assert.equal(typedProjectKey('DontCandyCrash'), 'dont-candy-crash'); // pasted
    assert.equal(typedProjectKey('Mein Spiel'), 'mein-spiel');
    assert.equal(typedProjectKey('Größe  2!'), 'groesse-2-');            // a trailing hyphen may stay while typing
    assert.equal(typedProjectKey(' -start'), 'start');
    for (const s of ['A', 'Ab Cd', 'x__y', 'Ü?', "Tony Blob's"]) assert.match(typedProjectKey(s), /^[a-z0-9-]*$/, s);
});
