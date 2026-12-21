import { syllabusGroups } from './entrance-syllabus-data.js';
import { mecLearningTopicSeeds } from './mec-learning-topics.js';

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
  type: 'GROUP' | 'SUBJECT' | 'UNIT' | 'TOPIC';
  name: string;
  summary: string;
  questionCount: number | null;
  position: number;
  metadata?: {
    topicId: string;
    slug: string;
    chapter: string;
    questionChapterAliases: string[];
    questionSubject: string;
    questionSubjectAliases: string[];
  };
};

const groupCode = 'group-1';

export function curriculumSlug(value: string): string {
  return value
    .trim()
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
    const subjectCode = `${groupCode}/${curriculumSlug(subject.name)}`;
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
        nodeCode: `${subjectCode}/${curriculumSlug(topic.name)}`,
        parentCode: subjectCode,
        type: 'UNIT',
        name: topic.name,
        summary: topic.coverage,
        questionCount: topic.questions ?? null,
        position: topicIndex,
      });
    });
  });

  mecLearningTopicSeeds.forEach((topic) => {
    const subjectCode = `${groupCode}/${curriculumSlug(topic.subjectName)}`;
    const unitCode = `${subjectCode}/${curriculumSlug(topic.unitName)}`;
    const subject = group.subjects.find(
      (item) => item.name === topic.subjectName,
    );
    const unit = subject?.topics.find((item) => item.name === topic.unitName);
    if (!unit) {
      throw new Error(
        `MEC learning topic ${topic.id} references missing unit ${topic.unitName}.`,
      );
    }

    nodes.push({
      nodeCode: `${unitCode}/${curriculumSlug(topic.id)}`,
      parentCode: unitCode,
      type: 'TOPIC',
      name: topic.name,
      summary: topic.description,
      questionCount: null,
      position: nodes.filter(
        (node) => node.parentCode === unitCode && node.type === 'TOPIC',
      ).length,
      metadata: {
        topicId: topic.id,
        slug: curriculumSlug(topic.name),
        chapter: topic.chapter,
        questionChapterAliases: topic.questionChapterAliases ?? [],
        questionSubject:
          topic.subjectName === 'Zoology' || topic.subjectName === 'Botany'
            ? 'Biology'
            : topic.subjectName,
        questionSubjectAliases:
          topic.subjectName === 'Zoology' || topic.subjectName === 'Botany'
            ? [topic.subjectName]
            : [],
      },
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
