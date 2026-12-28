export type MecLearningTopicSeed = {
  id: string;
  subjectName: 'Physics' | 'Chemistry' | 'Zoology' | 'Botany';
  unitName: string;
  name: string;
  chapter: string;
  questionChapterAliases?: string[];
  description: string;
};

export const mecLearningTopicSeeds: MecLearningTopicSeed[] = [
  {
    id: 'PHYSICS_MECHANICS_KINEMATICS',
    subjectName: 'Physics',
    unitName: 'Mechanics',
    name: 'Kinematics',
    chapter: 'Kinematics',
    description:
      'Describe motion using position, displacement, velocity and acceleration.',
  },
  {
    id: 'PHYSICS_MECHANICS_FREE_FALL',
    subjectName: 'Physics',
    unitName: 'Mechanics',
    name: 'Freely Falling Bodies',
    chapter: 'Motion of a Freely Falling Body',
    description:
      'Apply the equations of motion to bodies moving under gravity.',
  },
  {
    id: 'PHYSICS_MECHANICS_PROJECTILE',
    subjectName: 'Physics',
    unitName: 'Mechanics',
    name: 'Projectile Motion',
    chapter: 'Projectile Motion',
    description:
      'Resolve motion into horizontal and vertical components.',
  },
  {
    id: 'PHYSICS_MECHANICS_NEWTONS_LAWS',
    subjectName: 'Physics',
    unitName: 'Mechanics',
    name: "Newton's Laws",
    chapter: "Newton's Laws",
    questionChapterAliases: ["Newton's second law", 'Newton’s second law'],
    description: 'Explain how forces influence the motion of objects.',
  },
  {
    id: 'PHYSICS_MECHANICS_SOLID_FRICTION',
    subjectName: 'Physics',
    unitName: 'Mechanics',
    name: 'Solid Friction',
    chapter: 'Solid Friction',
    description:
      'Understand limiting friction, coefficients and inclined-plane motion.',
  },
  {
    id: 'PHYSICS_MECHANICS_WORK_ENERGY',
    subjectName: 'Physics',
    unitName: 'Mechanics',
    name: 'Work & Energy',
    chapter: 'Work and Energy',
    description: 'Connect work, energy and changes in motion.',
  },
  {
    id: 'PHYSICS_MECHANICS_ROTATION',
    subjectName: 'Physics',
    unitName: 'Mechanics',
    name: 'Rotational Motion',
    chapter: 'Rotational Motion',
    description: 'Explore angular motion, torque and rotational dynamics.',
  },
  {
    id: 'CHEMISTRY_PHYSICAL',
    subjectName: 'Chemistry',
    unitName: 'Physical chemistry',
    name: 'Physical Chemistry',
    chapter: 'Physical chemistry',
    description:
      'Study chemical calculations, states of matter and reaction concepts.',
  },
  {
    id: 'CHEMISTRY_BONDING',
    subjectName: 'Chemistry',
    unitName: 'Inorganic chemistry',
    name: 'Chemical Bonding',
    chapter: 'Chemical bonds',
    description:
      'Explore how atoms share or transfer electrons to form bonds.',
  },
  {
    id: 'CHEMISTRY_ORGANIC',
    subjectName: 'Chemistry',
    unitName: 'Organic chemistry',
    name: 'Organic Chemistry',
    chapter: 'Organic chemistry',
    description:
      'Explore the structures and reactions of carbon compounds.',
  },
  {
    id: 'BIOLOGY_HUMAN_PHYSIOLOGY',
    subjectName: 'Zoology',
    unitName: 'Human biology and physiology',
    name: 'Human Physiology',
    chapter: 'Human physiology',
    questionChapterAliases: ['Human biology and physiology'],
    description:
      'Study the systems that support the function of the human body.',
  },
  {
    id: 'BIOLOGY_HEART_CIRCULATION',
    subjectName: 'Zoology',
    unitName: 'Human biology and physiology',
    name: 'Heart & Circulation',
    chapter: 'Heart and circulation',
    questionChapterAliases: ['Heart & circulation'],
    description:
      'Trace how blood moves through the pulmonary and systemic circuits.',
  },
  {
    id: 'BIOLOGY_BRAIN_AND_NERVOUS_SYSTEM',
    subjectName: 'Zoology',
    unitName: 'Human biology and physiology',
    name: 'Brain & Nervous System',
    chapter: 'Nervous system',
    description:
      'Identify major brain regions and relate their structures to nervous-system function.',
  },
  {
    id: 'BIOLOGY_FROG_ANATOMY',
    subjectName: 'Zoology',
    unitName: 'Study of selected animals',
    name: 'Frog Anatomy',
    chapter: 'Study of selected animals',
    description:
      'Explore the external and internal anatomy of the frog as a representative vertebrate.',
  },
  {
    id: 'BIOLOGY_HUMAN_EVOLUTION',
    subjectName: 'Zoology',
    unitName: 'Evolutionary biology',
    name: 'Human Evolution',
    chapter: 'Evolutionary biology',
    description:
      'Compare fossil evidence and anatomical changes in human evolutionary history.',
  },
  {
    id: 'BIOLOGY_CELLS',
    subjectName: 'Botany',
    unitName: 'Cell biology',
    name: 'Cell Biology',
    chapter: 'Cell biology',
    description: 'Explore cell structures, organelles and cell division.',
  },
  {
    id: 'BIOLOGY_DNA_REPLICATION',
    subjectName: 'Botany',
    unitName: 'Genetics',
    name: 'DNA & Replication',
    chapter: 'Genetics',
    description:
      'Examine DNA structure and the enzymes and stages involved in replication.',
  },
  {
    id: 'BIOLOGY_PLANT_ANATOMY',
    subjectName: 'Botany',
    unitName: 'Plant anatomy',
    name: 'Plant Anatomy',
    chapter: 'Plant anatomy',
    description:
      'Study plant tissues and the internal organization of roots, stems and leaves.',
  },
  {
    id: 'BIOLOGY_FLOWER_STRUCTURE',
    subjectName: 'Botany',
    unitName: 'Developmental botany',
    name: 'Flower Structure & Reproduction',
    chapter: 'Developmental botany',
    description:
      'Identify floral structures and relate them to pollination and reproduction.',
  },
];
