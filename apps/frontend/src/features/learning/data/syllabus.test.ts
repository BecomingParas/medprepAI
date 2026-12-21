import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getLearningTopic,
  getLearningTopicPath,
  getLearningUnit,
  learningSyllabus,
} from './syllabus';

describe('MEC learning syllabus navigation', () => {
  it('uses the four Group I subjects and their published question allocations', () => {
    assert.deepEqual(
      learningSyllabus.map(({ name, questions }) => [name, questions]),
      [
        ['Physics', 50],
        ['Chemistry', 50],
        ['Zoology', 40],
        ['Botany', 40],
      ],
    );
    assert.deepEqual(
      learningSyllabus.map(({ sections }) => sections.length),
      [6, 5, 8, 9],
    );
  });

  it('resolves official units even when no detailed lesson is published', () => {
    const result = getLearningUnit('botany', 'plant-physiology');

    assert.equal(result?.unit.name, 'Plant physiology');
    assert.equal(result?.unit.topics.length, 0);
  });

  it('resolves available nested lessons to stable curriculum routes', () => {
    const result = getLearningTopic(
      'physics',
      'mechanics',
      'solid-friction',
    );

    assert.equal(result?.topic.id, 'PHYSICS_MECHANICS_SOLID_FRICTION');
    assert.equal(
      result && getLearningTopicPath(result.topic),
      '/learn/physics/mechanics/solid-friction',
    );
  });

  it('maps Zoology and Botany lessons to Biology question-bank data', () => {
    const zoology = getLearningTopic(
      'zoology',
      'human-biology-and-physiology',
      'human-physiology',
    );
    const botany = getLearningTopic('botany', 'cell-biology', 'cell-biology');

    assert.equal(zoology?.topic.questionSubject, 'Biology');
    assert.equal(zoology?.topic.questionSubjectAliases?.[0], 'Zoology');
    assert.equal(botany?.topic.questionSubject, 'Biology');
    assert.equal(botany?.topic.questionSubjectAliases?.[0], 'Botany');
  });
});
