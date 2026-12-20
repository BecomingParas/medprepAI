import { syllabusGroups } from './entrance-syllabus-data.js';

export const mecGroupIRevision = {
  code: 'MEC-BL-2026-04-28-THIRD',
  authority: 'Medical Education Commission',
  title: 'Bachelor Level Common Entrance Examination Syllabus',
  revisionLabel: 'Third revision',
  effectiveDate: new Date('2026-04-28T00:00:00.000Z'),
  sourceNotes:
    'Based on the official syllabus document supplied for MedPrep AI alignment.',
} as const;

export type MecSyllabusNodeSeed = {
  nodeCode: string;
  parentCode: string | null;
  type: 'GROUP' | 'SUBJECT' | 'UNIT';
  name: string;
  summary: string;
  questionCount: number | null;
  position: number;
};

const groupCode = 'group-1';

function toCode(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getMecGroupINodes(): MecSyllabusNodeSeed[] {
  const group = syllabusGroups[1];
  const nodes: MecSyllabusNodeSeed[] = [
    {
      nodeCode: groupCode,
      parentCode: null,
      type: 'GROUP',
      name: 'Group I',
      summary: group.programs,
      questionCount: 200,
      position: 0,
    },
  ];

  group.subjects.forEach((subject, subjectIndex) => {
    const subjectCode = `${groupCode}/${toCode(subject.name)}`;
    nodes.push({
      nodeCode: subjectCode,
      parentCode: groupCode,
      type: 'SUBJECT',
      name: subject.name,
      summary: '',
      questionCount: subject.questions,
      position: subjectIndex,
    });

    subject.topics.forEach((topic, topicIndex) => {
      nodes.push({
        nodeCode: `${subjectCode}/${toCode(topic.name)}`,
        parentCode: subjectCode,
        type: 'UNIT',
        name: topic.name,
        summary: topic.coverage,
        questionCount: topic.questions ?? null,
        position: topicIndex,
      });
    });
  });

  return nodes;
}

export function validateMecGroupIAllocations(): void {
  const group = syllabusGroups[1];
  const subjectTotal = group.subjects.reduce(
    (total, subject) => total + subject.questions,
    0,
  );
  if (subjectTotal !== 200) {
    throw new Error(`MEC Group I subject allocation must total 200; got ${subjectTotal}.`);
  }

  for (const subject of group.subjects) {
    const topicTotal = subject.topics.reduce(
      (total, topic) => total + (topic.questions ?? 0),
      0,
    );
    if (topicTotal !== subject.questions) {
      throw new Error(
        `MEC Group I ${subject.name} topics total ${topicTotal}; expected ${subject.questions}.`,
      );
    }
  }
}

export const mecGroupIBlueprintSeed = {
  code: 'GROUP-I-FULL',
  title: 'MEC Group I Full Mock',
  groupNumber: 1,
  questionCount: 200,
  durationSeconds: 10_800,
  correctMark: '1.00',
  incorrectMark: '-0.25',
  unansweredMark: '0.00',
  recallPercent: 50,
  understandingPercent: 30,
  applicationPercent: 20,
} as const;
