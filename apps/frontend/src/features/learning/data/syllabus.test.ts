import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getLearningSubject,
  getLearningTopic,
  getLearningTopicPath,
  getLearningUnit,
  type LearningSyllabusSubject,
} from './syllabus';

const syllabus: LearningSyllabusSubject[] = [
  {
    id: 'Physics',
    slug: 'physics',
    name: 'Physics',
    questions: 50,
    sections: [
      {
        id: 'physics/mechanics',
        slug: 'mechanics',
        name: 'Mechanics',
        questions: 12,
        coverage: 'Motion and forces.',
        topics: [
          {
            id: 'PHYSICS_MECHANICS_SOLID_FRICTION',
            name: 'Solid Friction',
            slug: 'solid-friction',
            chapter: 'Solid Friction',
            questionChapterAliases: [],
            description: 'Understand limiting friction and inclined planes.',
            subject: 'Physics',
            subjectSlug: 'physics',
            unitSlug: 'mechanics',
            questionSubject: 'Physics',
            questionSubjectAliases: [],
          },
        ],
      },
    ],
  },
  {
    id: 'Botany',
    slug: 'botany',
    name: 'Botany',
    questions: 40,
    sections: [
      {
        id: 'botany/cell-biology',
        slug: 'cell-biology',
        name: 'Cell biology',
        questions: 5,
        coverage: 'Cell structure and division.',
        topics: [
          {
            id: 'BIOLOGY_CELLS',
            name: 'Cell Biology',
            slug: 'cell-biology',
            chapter: 'Cell biology',
            questionChapterAliases: [],
            description: 'Explore cell structures, organelles and cell division.',
            subject: 'Botany',
            subjectSlug: 'botany',
            unitSlug: 'cell-biology',
            questionSubject: 'Biology',
            questionSubjectAliases: ['Botany'],
          },
        ],
      },
    ],
  },
];

describe('MEC learning syllabus API data helpers', () => {
  it('resolves subjects and official units from fetched syllabus data', () => {
    assert.equal(getLearningSubject(syllabus, 'physics')?.questions, 50);
    assert.equal(
      getLearningUnit(syllabus, 'botany', 'cell-biology')?.unit.name,
      'Cell biology',
    );
    assert.equal(getLearningUnit(syllabus, 'unknown', 'mechanics'), undefined);
  });

  it('resolves topic routes and maps Botany lessons to Biology questions', () => {
    const friction = getLearningTopic(
      syllabus,
      'physics',
      'mechanics',
      'solid-friction',
    );
    const botany = getLearningTopic(
      syllabus,
      'botany',
      'cell-biology',
      'cell-biology',
    );

    assert.equal(friction?.topic.id, 'PHYSICS_MECHANICS_SOLID_FRICTION');
    assert.equal(
      friction && getLearningTopicPath(friction.topic),
      '/learn/physics/mechanics/solid-friction',
    );
    assert.equal(botany?.topic.questionSubject, 'Biology');
    assert.deepEqual(botany?.topic.questionSubjectAliases, ['Botany']);
  });
});
