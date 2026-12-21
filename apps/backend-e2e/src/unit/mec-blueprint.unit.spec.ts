import {
  getMecGroupINodes,
  mecGroupIBlueprintSeed,
  validateMecGroupIAllocations,
} from '@sass-project/shared/mec-syllabus-data';
import {
  calculateMecScore,
  selectMecBlueprintQuestions,
} from '../../../backend/src/features/examinations/mec-blueprint';

describe('MEC Group I syllabus and blueprint', () => {
  it('keeps subject and unit allocations aligned to the 200-question blueprint', () => {
    expect(() => validateMecGroupIAllocations()).not.toThrow();
    expect(mecGroupIBlueprintSeed).toMatchObject({
      questionCount: 200,
      durationSeconds: 10_800,
      correctMark: '1.00',
      incorrectMark: '-0.25',
      unansweredMark: '0.00',
      recallPercent: 50,
      understandingPercent: 30,
      applicationPercent: 20,
    });
    expect(
      getMecGroupINodes()
        .filter((node) => node.type === 'UNIT')
        .reduce((total, node) => total + (node.questionCount ?? 0), 0),
    ).toBe(200);
    const learningTopics = getMecGroupINodes().filter(
      (node) => node.type === 'TOPIC',
    );
    expect(learningTopics).toHaveLength(13);
    expect(
      learningTopics.find(
        (node) => node.metadata?.topicId === 'BIOLOGY_CELLS',
      )?.metadata,
    ).toMatchObject({
      questionSubject: 'Biology',
      questionSubjectAliases: ['Botany'],
    });
    expect(
      learningTopics.find(
        (node) => node.metadata?.topicId === 'BIOLOGY_HUMAN_PHYSIOLOGY',
      )?.metadata,
    ).toMatchObject({
      questionSubject: 'Biology',
      questionSubjectAliases: ['Zoology'],
    });
  });

  it('selects exact topic and cognitive allocations without reusing questions', () => {
    const allocations = [
      { syllabusNodeId: 'physics', questionCount: 2 },
      { syllabusNodeId: 'chemistry', questionCount: 1 },
    ];
    const levels = ['RECALL', 'UNDERSTANDING', 'APPLICATION'] as const;
    const candidates = allocations.flatMap(({ syllabusNodeId }) =>
      levels.map((cognitiveLevel) => ({
        id: `${syllabusNodeId}-${cognitiveLevel}`,
        syllabusNodeId,
        cognitiveLevel,
      })),
    );

    const selected = selectMecBlueprintQuestions(
      allocations,
      candidates,
      { RECALL: 34, UNDERSTANDING: 33, APPLICATION: 33 },
      () => 0.5,
    );

    expect(selected).toHaveLength(3);
    expect(new Set(selected.map(({ id }) => id)).size).toBe(3);
    expect(selected.filter(({ syllabusNodeId }) => syllabusNodeId === 'physics'))
      .toHaveLength(2);
    expect(selected.filter(({ syllabusNodeId }) => syllabusNodeId === 'chemistry'))
      .toHaveLength(1);
    expect(selected.map(({ cognitiveLevel }) => cognitiveLevel).sort()).toEqual(
      ['APPLICATION', 'RECALL', 'UNDERSTANDING'],
    );
  });

  it('rejects a bank that cannot satisfy every blueprint dimension', () => {
    expect(() =>
      selectMecBlueprintQuestions(
        [{ syllabusNodeId: 'physics', questionCount: 1 }],
        [
          {
            id: 'physics-application',
            syllabusNodeId: 'physics',
            cognitiveLevel: 'APPLICATION',
          },
        ],
        { RECALL: 100, UNDERSTANDING: 0, APPLICATION: 0 },
      ),
    ).toThrow('available bank cannot satisfy that blueprint');
  });

  it('scores correct, incorrect and unanswered responses using quarter marks', () => {
    const marks = { correct: 1, incorrect: -0.25, unanswered: 0 };
    expect(calculateMecScore(3, 2, 4, marks)).toBe(2.5);
    expect(calculateMecScore(0, 10, 0, marks)).toBe(-2.5);
    expect(calculateMecScore(0, 0, 10, marks)).toBe(0);
    expect(() => calculateMecScore(-1, 0, 0, marks)).toThrow(
      'valid counts and marks',
    );
  });
});
