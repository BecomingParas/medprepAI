import { PrismaClient } from '../../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

type QuestionSeed = {
  id: string;
  stem: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
};

type PastQuestionReference = {
  label: string;
  year?: number;
  paper?: string;
  question: string;
  solution: string[];
  note: string;
};

type ChapterSeed = {
  name: string;
  overview: {
    version: 1;
    curriculum: string;
    unit: string;
    title: string;
    objectives: string[];
    sections: {
      heading: string;
      body: string;
      equations?: string[];
    }[];
    references: PastQuestionReference[];
  };
  questions: QuestionSeed[];
};

const connectionString =
  process.env.DATABASE_URL_UNPOOLED?.trim() || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL must be set');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const chapters: ChapterSeed[] = [
  {
    name: 'Kinematics',
    overview: {
      version: 1,
      curriculum: 'NEB · Grade 11 Physics',
      unit: 'Kinematics',
      title: 'Describing motion',
      objectives: [
        'Distinguish distance from displacement and speed from velocity.',
        'Use displacement, velocity and acceleration equations for uniformly accelerated motion.',
        'Find acceleration by differentiating a displacement-time relation.',
      ],
      sections: [
        {
          heading: 'Motion variables',
          body:
            'Displacement is the change in position. Velocity is the rate of change of displacement, and acceleration is the rate of change of velocity.',
          equations: ['v = dx/dt', 'a = dv/dt'],
        },
        {
          heading: 'Constant-acceleration equations',
          body:
            'These equations apply when acceleration is constant. Choose a positive direction first and keep the signs of displacement, velocity and acceleration consistent.',
          equations: [
            'v = u + at',
            's = ut + 1/2 at²',
            'v² = u² + 2as',
          ],
        },
      ],
      references: [
        {
          label: 'NEB past-question reference · unverified',
          year: 2076,
          paper: 'GIE Set A, Q.1(c)',
          question:
            'If the displacement of a body is x = at + bt², find its acceleration.',
          solution: [
            'Velocity is the time derivative of displacement: v = dx/dt = a + 2bt.',
            'Acceleration is the time derivative of velocity: d²x/dt² = 2b.',
            'Therefore, the acceleration is constant and equal to 2b.',
          ],
          note:
            'Question citation was supplied by the user and has not been independently checked against the original paper.',
        },
      ],
    },
    questions: [
      {
        id: '30000000-0000-4000-8000-000000000001',
        stem: 'A particle has displacement x = 3t + 2t², where x is in metres and t is in seconds. What is its acceleration?',
        options: ['2 m/s²', '3 m/s²', '4 m/s²', '6 m/s²'],
        correctIndex: 2,
        explanation:
          'Differentiate twice: v = dx/dt = 3 + 4t, so a = dv/dt = 4 m/s².',
        difficulty: 'easy',
      },
    ],
  },
  {
    name: 'Motion of a Freely Falling Body',
    overview: {
      version: 1,
      curriculum: 'NEB · Grade 11 Physics',
      unit: 'Kinematics',
      title: 'Motion of a freely falling body',
      objectives: [
        'Explain free fall as motion under gravity alone, neglecting air resistance.',
        'Apply the equations of uniformly accelerated motion with acceleration due to gravity.',
        'Use a consistent sign convention for upward and downward motion.',
      ],
      sections: [
        {
          heading: 'What free fall means',
          body:
            'A body is in free fall when gravity is the only force considered. Near Earth, its acceleration has magnitude g ≈ 9.8 m/s². The acceleration points downward even when the body is moving upward.',
        },
        {
          heading: 'Taking downward as positive',
          body:
            'For a body moving downward, take downward as the positive direction and substitute a = +g in the constant-acceleration equations. For upward motion, choose upward as positive and use a = −g.',
          equations: [
            'v = u + gt',
            's = ut + 1/2 gt²',
            'v² = u² + 2gs',
          ],
        },
        {
          heading: 'Released from rest',
          body:
            'When an object is released, its initial velocity is zero. Its speed increases by approximately 9.8 m/s each second if air resistance is neglected.',
          equations: ['u = 0', 'v = gt', 's = 1/2 gt²'],
        },
        {
          heading: 'Effect of air resistance',
          body:
            'When air resistance is significant, the resultant acceleration is not constant because drag changes with speed. The constant-g equations above describe the ideal model or an interval where air resistance is negligible.',
        },
      ],
      references: [
        {
          label: 'NEB textbook exercise · not a past-paper claim',
          question:
            'Use conservation of mechanical energy to describe a freely falling body.',
          solution: [
            'As the body falls, its gravitational potential energy decreases.',
            'In the ideal model with no air resistance, the lost potential energy becomes kinetic energy.',
            'The total mechanical energy remains constant.',
          ],
          note:
            'This is recorded as a textbook-style study prompt, not as a verified NEB examination question.',
        },
      ],
    },
    questions: [
      {
        id: '40000000-0000-4000-8000-000000000001',
        stem: 'A stone is released from rest and falls freely for 2 s. Take g = 10 m/s². What is its speed?',
        options: ['5 m/s', '10 m/s', '20 m/s', '40 m/s'],
        correctIndex: 2,
        explanation: 'Using v = u + gt gives v = 0 + 10 × 2 = 20 m/s.',
        difficulty: 'easy',
      },
      {
        id: '40000000-0000-4000-8000-000000000002',
        stem: 'A body is dropped from rest through 45 m. Taking g = 10 m/s² and neglecting air resistance, how long does it take?',
        options: ['1.5 s', '2 s', '3 s', '4.5 s'],
        correctIndex: 2,
        explanation:
          'Use s = 1/2 gt²: 45 = 5t², so t = 3 s.',
        difficulty: 'medium',
      },
      {
        id: '40000000-0000-4000-8000-000000000003',
        stem: 'A ball is thrown vertically upward at 20 m/s. Take g = 10 m/s². What maximum height does it reach?',
        options: ['10 m', '20 m', '30 m', '40 m'],
        correctIndex: 1,
        explanation:
          'At the highest point v = 0. From v² = u² − 2gh, h = u²/(2g) = 400/20 = 20 m.',
        difficulty: 'medium',
      },
    ],
  },
  {
    name: 'Projectile Motion',
    overview: {
      version: 1,
      curriculum: 'NEB · Grade 11 Physics',
      unit: 'Kinematics',
      title: 'Projectile motion',
      objectives: [
        'Resolve the initial velocity into horizontal and vertical components.',
        'Explain the independence of horizontal and vertical motion in the ideal model.',
        'Derive the trajectory equation and use range, time-of-flight and maximum-height relations.',
        'Solve horizontal projection problems separately from equal-height oblique projection.',
      ],
      sections: [
        {
          heading: 'Independent components',
          body:
            'Neglecting air resistance, horizontal acceleration is zero and vertical acceleration is downward with magnitude g. The two components share the same time variable.',
          equations: [
            'uₓ = u cos θ',
            'uᵧ = u sin θ',
            'x = u cos θ · t',
            'y = u sin θ · t − 1/2 gt²',
          ],
        },
        {
          heading: 'Trajectory',
          body:
            'Eliminate time using t = x/(u cos θ). The resulting quadratic relation between y and x is a parabola when air resistance is neglected.',
          equations: [
            'y = x tan θ − gx²/(2u² cos² θ)',
          ],
        },
        {
          heading: 'Same launch and landing height only',
          body:
            'These three results assume the projectile lands at its launch height and air resistance is negligible. Do not use them directly for horizontal projection from a cliff.',
          equations: [
            'H = u² sin² θ/(2g)',
            'T = 2u sin θ/g',
            'R = u² sin 2θ/g',
          ],
        },
        {
          heading: 'Horizontal projection',
          body:
            'For horizontal projection, the initial vertical velocity is zero. Find the flight time from vertical motion, then use x = uₓt for horizontal distance.',
          equations: ['uᵧ = 0', 'h = 1/2 gt²', 'x = uₓt'],
        },
        {
          heading: 'When air resistance matters',
          body:
            'Air resistance acts opposite the projectile’s motion. Horizontal velocity then changes and the ideal parabolic trajectory and equal-height range formulas no longer apply exactly.',
        },
      ],
      references: [
        {
          label: 'NEB past-question reference · unverified',
          year: 2076,
          paper: 'GIE Set A, Q.9(a)',
          question:
            'A stone is projected horizontally at 9 m/s from a 200 m high cliff. Find the time to reach the ground and the horizontal distance travelled. Use g = 9.8 m/s².',
          solution: [
            'Vertical motion: 200 = 1/2 × 9.8 × t², so t = √(400/9.8) ≈ 6.39 s.',
            'Horizontal motion has constant velocity: x = 9 × 6.39 ≈ 57.5 m.',
            'The time and horizontal distance are approximately 6.39 s and 57.5 m.',
          ],
          note:
            'Question citation was supplied by the user and has not been independently checked against the original paper.',
        },
        {
          label: 'NEB past-question reference · unverified',
          year: 2076,
          paper: 'Set B, Q.1(b)',
          question:
            'Why must a body released from a flying aeroplane be dropped before the aeroplane reaches the target?',
          solution: [
            'At release, the body retains the aeroplane’s horizontal velocity.',
            'Gravity accelerates it vertically while it continues moving horizontally.',
            'It therefore travels forward during its fall and must be released before reaching the target’s vertical position.',
          ],
          note:
            'Question citation was supplied by the user and has not been independently checked against the original paper.',
        },
        {
          label: 'NEB past-question reference · unverified',
          year: 2076,
          paper: 'GIE Set B, Q.5(a)',
          question:
            'Define a projectile, show that its path is parabolic, and obtain its maximum height, time of flight and horizontal range.',
          solution: [
            'Use x = u cos θ · t to write t = x/(u cos θ).',
            'Substitute this into y = u sin θ · t − 1/2 gt² to obtain y = x tan θ − gx²/(2u² cos² θ), a quadratic in x.',
            'At maximum height, vertical velocity is zero: H = u² sin² θ/(2g).',
            'At equal launch and landing heights, T = 2u sin θ/g and R = u² sin 2θ/g.',
          ],
          note:
            'Question citation was supplied by the user and has not been independently checked against the original paper.',
        },
      ],
    },
    questions: [
      {
        id: '50000000-0000-4000-8000-000000000001',
        stem: 'A projectile is launched at speed u at angle θ above the horizontal. What is its initial horizontal velocity?',
        options: ['u sin θ', 'u cos θ', 'u tan θ', 'u'],
        correctIndex: 1,
        explanation:
          'Resolve the initial velocity vector into components: the horizontal component is u cos θ.',
        difficulty: 'easy',
      },
      {
        id: '50000000-0000-4000-8000-000000000002',
        stem: 'For a projectile landing at the same height from which it was launched, at what angle is the horizontal range greatest?',
        options: ['30°', '40°', '45°', '60°'],
        correctIndex: 2,
        explanation:
          'For equal launch and landing heights, R = u² sin 2θ/g. Its maximum occurs when sin 2θ = 1, so θ = 45°.',
        difficulty: 'medium',
      },
      {
        id: '50000000-0000-4000-8000-000000000003',
        stem: 'A ball is projected horizontally at 20 m/s from a height of 45 m. Take g = 10 m/s². How far horizontally does it travel before landing?',
        options: ['30 m', '45 m', '60 m', '90 m'],
        correctIndex: 2,
        explanation:
          'Vertical motion gives 45 = 1/2 × 10 × t², so t = 3 s. Horizontally, x = 20 × 3 = 60 m.',
        difficulty: 'medium',
      },
    ],
  },
  {
    name: 'Solid Friction',
    overview: {
      version: 1,
      curriculum: 'NEB Grade 11 Physics · MEC/MECEE-BL Mechanics alignment',
      unit: 'Dynamics',
      title: 'Solid friction',
      objectives: [
        'Distinguish static, limiting and kinetic friction.',
        'State the basic laws of dry friction and explain the coefficient of friction.',
        'Draw a free-body diagram and identify the normal reaction and friction direction.',
        'Use the coefficient of friction in horizontal and inclined-plane problems.',
        'Apply Newton’s second law to a block that slides on a rough surface.',
        'Derive the relation between angle of friction and coefficient of limiting friction.',
        'Derive the relation between angle of repose and coefficient of limiting friction.',
      ],
      sections: [
        {
          heading: 'Static and kinetic friction',
          body:
            'Friction opposes relative sliding or the tendency to slide between surfaces in contact. Static friction adjusts to the applied force up to its limiting value. Once sliding begins, kinetic friction acts opposite the relative motion.',
          equations: [
            '0 ≤ fₛ ≤ fₗᵢₘ',
            'fₗᵢₘ = μₛN',
            'fₖ = μₖN',
            'Usually μₖ < μₛ',
          ],
        },
        {
          heading: 'Nature and laws of solid friction',
          body:
            'Friction is a contact force parallel to the surfaces. It opposes relative sliding or the tendency of relative sliding, not necessarily the direction of an applied force. For dry surfaces, limiting friction is proportional to the normal reaction and depends on the nature of the contacting surfaces; in the introductory model it is approximately independent of the apparent contact area. The coefficient of friction is dimensionless.',
          equations: [
            'fₛ ≤ μₛN',
            'fₗᵢₘ = μₛN',
            'fₖ = μₖN',
            'μ = friction force / normal reaction',
          ],
        },
        {
          heading: 'Horizontal surface and Newton’s second law',
          body:
            'For a block on a horizontal surface with no vertical acceleration, N = mg. Before sliding, actual static friction equals the applied force only as far as needed, up to μₛN. Once the applied force exceeds this limit, kinetic friction acts and the net horizontal force determines acceleration.',
          equations: [
            'N = mg',
            'fₛ = min(F, μₛN)',
            'fₖ = μₖN while sliding',
            'a = (F − fₖ) / m',
          ],
        },
        {
          heading: 'Worked horizontal example',
          body:
            'Take m = 10 kg, g = 10 m/s², μₛ = 0.5 and μₖ = 0.3. Then N = 100 N and the limiting friction is 50 N. An applied force of 20 N is balanced by 20 N of static friction, so the block stays at rest. If the applied force is 60 N, the block slides; kinetic friction is 30 N and acceleration is (60 − 30)/10 = 3 m/s².',
          equations: [
            'N = 10 × 10 = 100 N',
            'fₗᵢₘ = 0.5 × 100 = 50 N',
            'fₛ = 20 N when F = 20 N',
            'a = (60 − 0.3 × 100) / 10 = 3 m/s²',
          ],
        },
        {
          heading: 'Inclined plane and force components',
          body:
            'Resolve weight into mg sin θ down the plane and mg cos θ perpendicular into the plane. The normal reaction is mg cos θ when there are no other forces perpendicular to the surface. If static friction cannot balance the down-slope component, the block slides down and kinetic friction acts up the plane.',
          equations: [
            'N = mg cos θ',
            'Fdown = mg sin θ',
            'fₛ ≤ μₛN',
            'a = g(sin θ − μₖ cos θ) while sliding down',
          ],
        },
        {
          heading: 'Worked inclined-plane example',
          body:
            'For m = 10 kg, θ = 30°, μₛ = 0.5, μₖ = 0.2 and g = 10 m/s², N ≈ 86.60 N and mg sin θ = 50 N. The maximum static friction is about 43.30 N, so the block slides down. Kinetic friction is about 17.32 N and the acceleration down the plane is about 3.27 m/s².',
          equations: [
            'N = 10 × 10 × cos 30° ≈ 86.60 N',
            'mg sin 30° = 50 N > μₛN ≈ 43.30 N',
            'fₖ = 0.2 × 86.60 ≈ 17.32 N',
            'a = 10(sin 30° − 0.2 cos 30°) ≈ 3.27 m/s²',
          ],
        },
        {
          heading: 'Angle of friction theorem',
          body:
            'At limiting equilibrium, the resultant contact force is the vector sum of normal reaction N and limiting friction fₗᵢₘ. If α is the angle between this resultant and the normal, tan α = fₗᵢₘ/N. Since fₗᵢₘ = μₛN, tan α = μₛ.',
          equations: ['tan α = fₗᵢₘ/N', 'μₛ = tan α'],
        },
        {
          heading: 'Angle of repose theorem',
          body:
            'For a block just about to slide down a rough incline of angle θ, the downslope component of weight is balanced by limiting friction and N = mg cos θ. Dividing the limiting-friction relation by N gives μₛ = tan θ. Thus, for the same pair of surfaces at limiting conditions, the angle of repose equals the angle of friction.',
          equations: [
            'mg sin θ = fₗᵢₘ',
            'N = mg cos θ',
            'μₛ = fₗᵢₘ/N = tan θ',
            'θ = α',
          ],
        },
        {
          heading: 'Sliding and rolling friction',
          body:
            'Kinetic friction acts while surfaces slide relative to one another. Rolling friction resists rolling and is usually smaller than sliding friction for comparable conditions. The simple coefficient relations in this lesson are the dry-surface model used for introductory problems.',
        },
        {
          heading: 'Common misconception and exam reminder',
          body:
            'Static friction is not always equal to μₛN: it adjusts from zero to its maximum as needed. Use μₛN only for limiting friction, and use μₖN after sliding begins. On an incline, identify the block’s tendency of motion before choosing the friction direction. These examples are aligned to the Grade 11 Dynamics topic and the supplied MEC/MECEE-BL mechanics scope; question provenance remains separate from teaching content.',
        },
      ],
      references: [
        {
          label: 'NEB past-question reference · unverified',
          year: 2076,
          paper: 'Set B, Q.5(b)',
          question:
            'Define the angle of friction and angle of repose, and establish the relation between them.',
          solution: [
            'At limiting equilibrium, tan α = fₗᵢₘ/N = μₛ.',
            'For a block just about to slide down an incline, tan θ = fₗᵢₘ/N = μₛ.',
            'Therefore tan α = tan θ, so α = θ for the same surfaces at limiting conditions.',
          ],
          note:
            'Question citation was supplied by the user and has not been independently checked against the original paper.',
        },
        {
          label: 'NEB past-question reference · unverified',
          year: 2076,
          paper: 'Set C, Q.9(a)',
          question:
            'A block is on a 30° inclined plane. Find the coefficient of friction for the stated limiting condition.',
          solution: [
            'At the instant the block is about to slide, μₛ = tan θ.',
            'For θ = 30°, μₛ = tan 30° = 1/√3 ≈ 0.577.',
          ],
          note:
            'The archive excerpt supplied by the user does not include the full question statement; verify the limiting condition and original paper before using it as an official past question.',
        },
        {
          label: 'NEB past-question reference · unverified',
          year: 2076,
          paper: 'GIE Set B, Q.9(a)',
          question:
            'Draw a free-body diagram for a chair pushed at 30° below the horizontal and find the normal reaction.',
          solution: [
            'Resolve the applied force into a horizontal component and a downward vertical component.',
            'For no vertical acceleration, N = mg + F sin 30°.',
            'A numerical normal reaction requires the chair’s mass and the applied force magnitude.',
          ],
          note:
            'The supplied archive summary omits numerical values and is not independently verified.',
        },
        {
          label: 'CEE/MECEE-BL reference · unverified; incomplete source',
          year: 2082,
          question:
            'An online-shared question is described as an 8 kg box on a rough inclined plane, with forces F and 2F applied in different motion conditions; determine the coefficient of friction.',
          solution: [],
          note:
            'The full question, incline angle, force directions, conditions and original paper were not supplied. It is kept as an unverified reference and must not be used as a scored question until checked.',
        },
      ],
    },
    questions: [
      {
        id: '60000000-0000-4000-8000-000000000001',
        stem: 'A block is just about to slide on a rough plane inclined at 30° to the horizontal. What is the coefficient of limiting friction?',
        options: ['1/2', '1/√3', '√3', '2'],
        correctIndex: 1,
        explanation:
          'At the angle of repose, μₛ = tan θ = tan 30° = 1/√3.',
        difficulty: 'medium',
      },
      {
        id: '60000000-0000-4000-8000-000000000002',
        stem: 'A 5 kg block rests on a horizontal surface. If μₛ = 0.4 and g = 10 m/s², what is the limiting friction?',
        options: ['10 N', '20 N', '40 N', '50 N'],
        correctIndex: 1,
        explanation:
          'N = mg = 50 N. The limiting friction is μₛN = 0.4 × 50 = 20 N.',
        difficulty: 'easy',
      },
      {
        id: '60000000-0000-4000-8000-000000000003',
        stem: 'A block is sliding to the right across a rough horizontal surface. In which direction does kinetic friction act on the block?',
        options: ['Upward', 'Downward', 'To the left', 'To the right'],
        correctIndex: 2,
        explanation:
          'Kinetic friction opposes relative sliding, so it acts to the left.',
        difficulty: 'easy',
      },
    ],
  },
];

export async function seedPhysicsLearning() {
  console.log('🌱 Seeding NEB Grade 11 Physics lesson content...');

  for (const chapterSeed of chapters) {
    const chapter = await prisma.chapter.upsert({
      where: {
        subject_name: { subject: 'Physics', name: chapterSeed.name },
      },
      update: { overview: JSON.stringify(chapterSeed.overview) },
      create: {
        subject: 'Physics',
        name: chapterSeed.name,
        overview: JSON.stringify(chapterSeed.overview),
      },
    });

    for (const question of chapterSeed.questions) {
      await prisma.question.upsert({
        where: { id: question.id },
        update: {
          chapterId: chapter.id,
          difficulty: question.difficulty,
          stem: question.stem,
          options: question.options,
          correctIndex: question.correctIndex,
          explanation: question.explanation,
          visualPrompt: question.stem,
          provenance: 'sample',
          sourceTitle: null,
          sourceUrl: null,
          sourceYear: null,
          sourceNotes:
            'Generated NEB-aligned practice; not an authenticated past-paper question.',
          isArchived: false,
        },
        create: {
          id: question.id,
          chapterId: chapter.id,
          difficulty: question.difficulty,
          stem: question.stem,
          options: question.options,
          correctIndex: question.correctIndex,
          explanation: question.explanation,
          visualPrompt: question.stem,
          provenance: 'sample',
          sourceTitle: null,
          sourceUrl: null,
          sourceYear: null,
          sourceNotes:
            'Generated NEB-aligned practice; not an authenticated past-paper question.',
        },
      });
    }

    console.log(`  ✓ ${chapterSeed.name}: ${chapterSeed.questions.length} practice questions`);
  }

  await prisma.$disconnect();
  console.log('✅ NEB Grade 11 Physics learning content seeded successfully!');
}
