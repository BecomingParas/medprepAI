export type LearningSubject = 'Physics' | 'Chemistry' | 'Zoology' | 'Botany';
export type QuestionSubject = 'Physics' | 'Chemistry' | 'Biology';

export type LearningTopic = {
  id: string;
  name: string;
  slug: string;
  chapter: string;
  questionChapterAliases: string[];
  description: string;
  subject: LearningSubject;
  subjectSlug: string;
  unitSlug: string;
  questionSubject: QuestionSubject;
  questionSubjectAliases: string[];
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

export function curriculumSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getLearningSubject(
  syllabus: LearningSyllabusSubject[],
  slug: string,
) {
  return syllabus.find((subject) => subject.slug === slug);
}

export function getLearningUnit(
  syllabus: LearningSyllabusSubject[],
  subjectSlug: string,
  unitSlug: string,
) {
  const subject = getLearningSubject(syllabus, subjectSlug);
  const unit = subject?.sections.find((section) => section.slug === unitSlug);
  return subject && unit ? { subject, unit } : undefined;
}

export function getLearningTopic(
  syllabus: LearningSyllabusSubject[],
  subjectSlug: string,
  unitSlug: string,
  topicSlug: string,
) {
  const parent = getLearningUnit(syllabus, subjectSlug, unitSlug);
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
