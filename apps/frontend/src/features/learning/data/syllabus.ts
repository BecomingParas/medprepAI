import { syllabusGroups } from '@sass-project/shared/entrance-syllabus-data';

export type LearningSubject = 'Physics' | 'Chemistry' | 'Zoology' | 'Botany';
export type QuestionSubject = 'Physics' | 'Chemistry' | 'Biology';

export type LearningTopic = {
  id: string;
  name: string;
  slug: string;
  chapter: string;
  questionChapterAliases?: string[];
  description: string;
  subject: LearningSubject;
  subjectSlug: string;
  unitSlug: string;
  questionSubject: QuestionSubject;
  questionSubjectAliases?: string[];
};

export type LearningSection = {
  id: string;
  slug: string;
  name: string;
  questions: number | null;
  coverage: string;
  topics: LearningTopic[];
};

export type LearningSyllabusSubject = {
  id: LearningSubject;
  slug: string;
  name: LearningSubject;
  questions: number;
  sections: LearningSection[];
};

type LearningTopicTemplate = Omit<
  LearningTopic,
  'slug' | 'subject' | 'subjectSlug' | 'unitSlug' | 'questionSubject'
>;

export function curriculumSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const availableTopics: Partial<
  Record<LearningSubject, Record<string, LearningTopicTemplate[]>>
> = {
  Physics: {
    Mechanics: [
      {
        id: 'PHYSICS_MECHANICS_KINEMATICS',
        name: 'Kinematics',
        chapter: 'Kinematics',
        description:
          'Describe motion using position, displacement, velocity and acceleration.',
      },
      {
        id: 'PHYSICS_MECHANICS_FREE_FALL',
        name: 'Freely Falling Bodies',
        chapter: 'Motion of a Freely Falling Body',
        description:
          'Apply the equations of motion to bodies moving under gravity.',
      },
      {
        id: 'PHYSICS_MECHANICS_PROJECTILE',
        name: 'Projectile Motion',
        chapter: 'Projectile Motion',
        description:
          'Resolve motion into horizontal and vertical components.',
      },
      {
        id: 'PHYSICS_MECHANICS_NEWTONS_LAWS',
        name: "Newton's Laws",
        chapter: "Newton's Laws",
        questionChapterAliases: ["Newton's second law", 'Newton’s second law'],
        description:
          'Explain how forces influence the motion of objects.',
      },
      {
        id: 'PHYSICS_MECHANICS_SOLID_FRICTION',
        name: 'Solid Friction',
        chapter: 'Solid Friction',
        description:
          'Understand limiting friction, coefficients and inclined-plane motion.',
      },
      {
        id: 'PHYSICS_MECHANICS_WORK_ENERGY',
        name: 'Work & Energy',
        chapter: 'Work and Energy',
        description: 'Connect work, energy and changes in motion.',
      },
      {
        id: 'PHYSICS_MECHANICS_ROTATION',
        name: 'Rotational Motion',
        chapter: 'Rotational Motion',
        description: 'Explore angular motion, torque and rotational dynamics.',
      },
    ],
  },
  Chemistry: {
    'Physical chemistry': [
      {
        id: 'CHEMISTRY_PHYSICAL',
        name: 'Physical Chemistry',
        chapter: 'Physical chemistry',
        description:
          'Study chemical calculations, states of matter and reaction concepts.',
      },
    ],
    'Inorganic chemistry': [
      {
        id: 'CHEMISTRY_BONDING',
        name: 'Chemical Bonding',
        chapter: 'Chemical bonds',
        description:
          'Explore how atoms share or transfer electrons to form bonds.',
      },
    ],
    'Organic chemistry': [
      {
        id: 'CHEMISTRY_ORGANIC',
        name: 'Organic Chemistry',
        chapter: 'Organic chemistry',
        description:
          'Explore the structures and reactions of carbon compounds.',
      },
    ],
  },
  Zoology: {
    'Human biology and physiology': [
      {
        id: 'BIOLOGY_HUMAN_PHYSIOLOGY',
        name: 'Human Physiology',
        chapter: 'Human physiology',
        questionChapterAliases: ['Human biology and physiology'],
        description:
          'Study the systems that support the function of the human body.',
      },
      {
        id: 'BIOLOGY_HEART_CIRCULATION',
        name: 'Heart & Circulation',
        chapter: 'Heart and circulation',
        questionChapterAliases: ['Heart & circulation'],
        description:
          'Trace how blood moves through the pulmonary and systemic circuits.',
      },
    ],
  },
  Botany: {
    'Cell biology': [
      {
        id: 'BIOLOGY_CELLS',
        name: 'Cell Biology',
        chapter: 'Cell biology',
        description: 'Explore cell structures, organelles and cell division.',
      },
    ],
  },
};

const supportedSubjectNames: LearningSubject[] = [
  'Physics',
  'Chemistry',
  'Zoology',
  'Botany',
];

export const learningSyllabus: LearningSyllabusSubject[] =
  supportedSubjectNames.map((subjectName) => {
    const source = syllabusGroups[1].subjects.find(
      (subject) => subject.name === subjectName,
    );
    if (!source) {
      throw new Error(`MEC Group I syllabus is missing ${subjectName}.`);
    }

    const subjectSlug = curriculumSlug(subjectName);
    const questionSubject: QuestionSubject =
      subjectName === 'Zoology' || subjectName === 'Botany'
        ? 'Biology'
        : subjectName;

    return {
      id: subjectName,
      slug: subjectSlug,
      name: subjectName,
      questions: source.questions,
      sections: source.topics.map((unit) => {
        const unitSlug = curriculumSlug(unit.name);
        const topics = availableTopics[subjectName]?.[unit.name] ?? [];
        return {
          id: `${subjectSlug}/${unitSlug}`,
          slug: unitSlug,
          name: unit.name,
          questions: unit.questions ?? null,
          coverage: unit.coverage,
          topics: topics.map((topic) => ({
            ...topic,
            slug: curriculumSlug(topic.name),
            subject: subjectName,
            subjectSlug,
            unitSlug,
            questionSubject,
            questionSubjectAliases:
              subjectName === 'Zoology'
                ? ['Zoology']
                : subjectName === 'Botany'
                  ? ['Botany']
                  : undefined,
          })),
        };
      }),
    };
  });

export function getLearningSubject(slug: string) {
  return learningSyllabus.find((subject) => subject.slug === slug);
}

export function getLearningUnit(subjectSlug: string, unitSlug: string) {
  const subject = getLearningSubject(subjectSlug);
  const unit = subject?.sections.find((section) => section.slug === unitSlug);
  return subject && unit ? { subject, unit } : undefined;
}

export function getLearningTopic(
  subjectSlug: string,
  unitSlug: string,
  topicSlug: string,
) {
  const parent = getLearningUnit(subjectSlug, unitSlug);
  const topic = parent?.unit.topics.find((item) => item.slug === topicSlug);
  return parent && topic ? { ...parent, topic } : undefined;
}

export function getLearningSubjectPath(subject: LearningSyllabusSubject) {
  return `/learn/${subject.slug}`;
}

export function getLearningUnitPath(
  subject: LearningSyllabusSubject,
  unit: LearningSection,
) {
  return `/learn/${subject.slug}/${unit.slug}`;
}

export function getLearningTopicPath(topic: LearningTopic) {
  return `/learn/${topic.subjectSlug}/${topic.unitSlug}/${topic.slug}`;
}

const defaultLearningTopic = learningSyllabus
  .flatMap((subject) => subject.sections.flatMap((unit) => unit.topics))
  .find((topic) => topic.id === 'PHYSICS_MECHANICS_NEWTONS_LAWS');

if (!defaultLearningTopic) {
  throw new Error('MEC learning navigation requires a default Physics topic.');
}

export const defaultTopic = defaultLearningTopic;
