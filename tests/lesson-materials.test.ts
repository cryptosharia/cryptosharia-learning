import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseLessonMaterials } from '../src/lib/lessonMaterials.ts';

test('parses titled and bare material links', () =>
	assert.deepEqual(
		parseLessonMaterials(['Slide Bab 1 | https://example.com/a.pdf', 'https://example.com/b.pptx']),
		[
			{ title: 'Slide Bab 1', url: 'https://example.com/a.pdf' },
			{ title: 'Materi pendukung', url: 'https://example.com/b.pptx' }
		]
	));

test('drops unsafe or broken links', () =>
	assert.deepEqual(
		parseLessonMaterials([
			'X | javascript:alert(1)',
			'X | http://example.com/a.pdf',
			'X | https://user:pass@example.com/',
			'catatan saja',
			''
		]),
		[]
	));
