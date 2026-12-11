import { PrismaClient } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient();

export const sampleCourses = [
  {
    title: 'Complete MBBS Biology Preparation 2025',
    slug: 'mbbs-biology-2025',
    description:
      'Comprehensive biology course covering cell biology, genetics, human anatomy, and physiology for MBBS entrance exam preparation.',
    thumbnail:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=85',
    level: 'INTERMEDIATE' as const,
    price: 0,
    currency: 'NPR',
    isFeatured: true,
    modules: [
      {
        title: 'Cell Biology',
        description:
          'Introduction to cell structure, function, and cellular processes',
        isPublished: true,
        lessons: [
          {
            title: 'Cell Structure and Organization',
            slug: 'cell-structure-organization',
            description:
              'Understanding the basic structure and organization of cells',
            type: 'ARTICLE' as const,
            duration: 30,
            isFreePreview: true,
            isPublished: true,
            content: `# Cell Structure and Organization

## Introduction
Cells are the fundamental units of life. All living organisms are composed of one or more cells, and all cells arise from pre-existing cells through cell division.

## Types of Cells
There are two main types of cells:

### Prokaryotic Cells
- Do not have a nucleus
- Genetic material is in the nucleoid region
- Examples: bacteria and archaea
- Simpler in structure

### Eukaryotic Cells
- Have a true nucleus with nuclear membrane
- Contain membrane-bound organelles
- Examples: animal cells, plant cells, fungi
- More complex organization

## Cell Membrane
The cell membrane is a selectively permeable barrier that:
- Controls what enters and exits the cell
- Made of phospholipid bilayer
- Contains proteins for transport and signaling
- Maintains cell shape and structure

## Key Organelles

### Nucleus
- Control center of the cell
- Contains DNA and genetic information
- Surrounded by nuclear envelope
- Site of DNA replication and transcription

### Mitochondria
- Known as the "powerhouse of the cell"
- Produces ATP through cellular respiration
- Has its own DNA (inherited maternally)
- Double membrane structure

### Endoplasmic Reticulum (ER)
**Rough ER:**
- Has ribosomes attached
- Protein synthesis and processing
- Protein folding and modification

**Smooth ER:**
- No ribosomes
- Lipid synthesis
- Calcium storage
- Detoxification

### Golgi Apparatus
- Modifies, sorts, and packages proteins
- Forms lysosomes and secretory vesicles
- Post-translational modifications

## Cell Theory
The modern cell theory states:
1. All living organisms are composed of cells
2. The cell is the basic unit of life
3. All cells arise from pre-existing cells

> "The cell is the fundamental unit of structure and function in living things" - Cell Theory

## Practice Questions
1. What are the main differences between prokaryotic and eukaryotic cells?
2. Describe the functions of the cell membrane.
3. Why are mitochondria called the "powerhouse of the cell"?`,
          },
          {
            title: 'Cell Membrane and Transport',
            slug: 'cell-membrane-transport',
            description: 'Membrane structure and transport mechanisms',
            type: 'ARTICLE' as const,
            duration: 25,
            isFreePreview: false,
            isPublished: true,
            content: `# Cell Membrane and Transport

## Membrane Structure
The plasma membrane has a fluid mosaic structure consisting of:
- Phospholipid bilayer
- Integral and peripheral proteins
- Cholesterol molecules
- Glycoproteins and glycolipids

## Types of Transport

### Passive Transport
No energy required, moves along concentration gradient:

**Simple Diffusion:**
- Movement from high to low concentration
- Small, nonpolar molecules (O₂, CO₂)

**Facilitated Diffusion:**
- Uses channel or carrier proteins
- Glucose, ions, amino acids

**Osmosis:**
- Diffusion of water across membrane
- Movement toward higher solute concentration

### Active Transport
Requires ATP energy, moves against gradient:

**Primary Active Transport:**
- Sodium-Potassium Pump (Na⁺/K⁺ ATPase)
- Pumps 3 Na⁺ out, 2 K⁺ in

**Secondary Active Transport:**
- Uses gradient from primary transport
- Cotransport (symport and antiport)

## Bulk Transport

### Endocytosis
Bringing material INTO the cell:
- **Phagocytosis:** "cell eating" (solid particles)
- **Pinocytosis:** "cell drinking" (liquids)
- **Receptor-mediated:** specific molecules

### Exocytosis
Releasing material OUT of the cell:
- Secretion of hormones
- Neurotransmitter release
- Waste removal`,
          },
          {
            title: 'Cell Division: Mitosis and Meiosis',
            slug: 'cell-division-mitosis-meiosis',
            description: 'Understanding cell division processes',
            type: 'ARTICLE' as const,
            duration: 40,
            isFreePreview: false,
            isPublished: true,
            content: `# Cell Division: Mitosis and Meiosis

## Cell Cycle
The cell cycle consists of:
1. **Interphase** (G1, S, G2 phases)
2. **M phase** (Mitosis and Cytokinesis)

## Mitosis
Division that produces two identical daughter cells.

### Phases of Mitosis:
**Prophase:**
- Chromatin condenses into chromosomes
- Nuclear envelope breaks down
- Spindle apparatus forms

**Metaphase:**
- Chromosomes align at cell equator
- Spindle fibers attach to centromeres

**Anaphase:**
- Sister chromatids separate
- Move to opposite poles

**Telophase:**
- Nuclear envelopes reform
- Chromosomes decondense
- Cytokinesis begins

## Meiosis
Division that produces four non-identical gametes.

### Key Features:
- Two successive divisions (Meiosis I and II)
- Produces haploid cells (n)
- Genetic variation through crossing over
- Independent assortment of chromosomes

### Meiosis I (Reductional Division):
- Homologous chromosomes separate
- Chromosome number reduced by half

### Meiosis II (Equational Division):
- Similar to mitosis
- Sister chromatids separate

## Comparison

| Feature | Mitosis | Meiosis |
|---------|---------|---------|
| Number of divisions | 1 | 2 |
| Daughter cells | 2 | 4 |
| Chromosome number | Diploid (2n) | Haploid (n) |
| Genetic variation | No | Yes |
| Purpose | Growth, repair | Gamete production |`,
          },
        ],
      },
      {
        title: 'Genetics and Heredity',
        description: 'Principles of genetics and inheritance patterns',
        isPublished: true,
        lessons: [
          {
            title: 'DNA Structure and Function',
            slug: 'dna-structure-function',
            description: 'Molecular structure of DNA and its role',
            type: 'ARTICLE' as const,
            duration: 35,
            isFreePreview: false,
            isPublished: true,
            content: `# DNA Structure and Function

## The Double Helix
DNA (Deoxyribonucleic acid) has a double helix structure discovered by Watson and Crick in 1953.

## Components of DNA

### Nucleotides
Each nucleotide consists of:
1. **Sugar:** Deoxyribose (5-carbon sugar)
2. **Phosphate group:** Links nucleotides together
3. **Nitrogenous base:** Four types (A, T, G, C)

### Nitrogenous Bases

**Purines (double ring):**
- Adenine (A)
- Guanine (G)

**Pyrimidines (single ring):**
- Thymine (T)
- Cytosine (C)

## Base Pairing Rules
- Adenine pairs with Thymine (A-T) via 2 hydrogen bonds
- Guanine pairs with Cytosine (G-C) via 3 hydrogen bonds

This is called **Chargaff's Rule**: Amount of A = T, Amount of G = C

## DNA Structure Features

### Sugar-Phosphate Backbone
- Phosphodiester bonds link nucleotides
- Forms the "sides" of the DNA ladder
- Provides structural support

### Antiparallel Strands
- One strand runs 5' → 3'
- Other strand runs 3' → 5'
- Important for replication

### Major and Minor Grooves
- Allow protein binding
- Enable gene regulation

## Functions of DNA

### 1. Storage of Genetic Information
- Contains instructions for all proteins
- Determines inherited traits
- Blueprint for life

### 2. Replication
- Makes exact copies before cell division
- Semi-conservative replication
- Ensures genetic continuity

### 3. Gene Expression
- Transcription: DNA → RNA
- Translation: RNA → Protein
- Central Dogma of Molecular Biology

## DNA Replication

### Steps:
1. **Helicase** unwinds the double helix
2. **Primase** synthesizes RNA primers
3. **DNA polymerase** adds nucleotides
4. **Leading strand:** continuous synthesis (5' → 3')
5. **Lagging strand:** discontinuous (Okazaki fragments)
6. **Ligase** joins fragments

> The accuracy of DNA replication is crucial for maintaining genetic integrity across generations.`,
          },
          {
            title: 'Gene Expression and Protein Synthesis',
            slug: 'gene-expression-protein-synthesis',
            description: 'From genes to proteins: transcription and translation',
            type: 'ARTICLE' as const,
            duration: 30,
            isFreePreview: false,
            isPublished: true,
            content: `# Gene Expression and Protein Synthesis

## Central Dogma of Molecular Biology
DNA → RNA → Protein

## Transcription
The process of making RNA from DNA template.

### Steps:
1. **Initiation:**
   - RNA polymerase binds to promoter
   - DNA unwinds
   - Transcription bubble forms

2. **Elongation:**
   - RNA polymerase moves along template strand
   - Adds complementary RNA nucleotides (A-U, G-C)
   - RNA grows 5' → 3'

3. **Termination:**
   - Reaches termination sequence
   - RNA polymerase releases
   - mRNA detaches

### RNA Processing (in Eukaryotes)
- **5' Cap:** protects mRNA, aids translation
- **3' Poly-A tail:** stability and export
- **Splicing:** removes introns, joins exons

## Translation
The process of making proteins from mRNA.

### Key Players:
- **mRNA:** carries genetic code
- **tRNA:** transfers amino acids
- **Ribosomes:** sites of protein synthesis (rRNA + proteins)

### Genetic Code:
- Triplet code: 3 nucleotides = 1 codon
- 64 possible codons
- 20 amino acids
- Start codon: AUG (Methionine)
- Stop codons: UAA, UAG, UGA

### Steps:
1. **Initiation:**
   - Small ribosomal subunit binds mRNA
   - Start codon (AUG) recognized
   - First tRNA with Met arrives
   - Large subunit joins

2. **Elongation:**
   - tRNA brings amino acids
   - Peptide bonds form
   - Ribosome moves along mRNA (5' → 3')

3. **Termination:**
   - Stop codon reached
   - Release factors bind
   - Polypeptide released
   - Ribosomal subunits separate

## Post-Translational Modifications
- Folding into 3D structure
- Addition of chemical groups
- Cleavage of peptides
- Formation of protein complexes`,
          },
          {
            title: 'Mendelian Genetics',
            slug: 'mendelian-genetics',
            description: 'Classical genetics and inheritance patterns',
            type: 'ARTICLE' as const,
            duration: 35,
            isFreePreview: false,
            isPublished: false,
            content: `# Mendelian Genetics

## Gregor Mendel - Father of Genetics
Mendel studied pea plants (Pisum sativum) and discovered the fundamental laws of inheritance.

## Key Terms

### Alleles
Different forms of a gene (e.g., tall vs short)

### Genotype
Genetic makeup (e.g., TT, Tt, tt)

### Phenotype
Physical appearance (e.g., tall, short)

### Homozygous
Same alleles (TT or tt)

### Heterozygous
Different alleles (Tt)

### Dominant
Allele expressed in heterozygous condition (T)

### Recessive
Allele expressed only when homozygous (t)

## Mendel's Laws

### 1. Law of Dominance
When two different alleles are present, one (dominant) masks the other (recessive).

### 2. Law of Segregation
During gamete formation, allele pairs separate so each gamete carries only one allele.

### 3. Law of Independent Assortment
Genes for different traits are inherited independently of each other.

## Monohybrid Cross
Cross between two individuals differing in one trait.

**Example:** Tall (TT) × Short (tt)
- F1 generation: All Tt (tall)
- F2 generation: 3:1 ratio (3 tall : 1 short)
- Genotypic ratio: 1 TT : 2 Tt : 1 tt

## Dihybrid Cross
Cross between two individuals differing in two traits.

**Example:** Round Yellow (RRYY) × Wrinkled Green (rryy)
- F1 generation: All RrYy (round yellow)
- F2 generation: 9:3:3:1 ratio

## Test Cross
Cross with homozygous recessive to determine unknown genotype.
- If all offspring show dominant trait → homozygous dominant
- If 1:1 ratio → heterozygous

## Punnett Square
A diagram used to predict offspring genotypes and phenotypes.`,
          },
        ],
      },
      {
        title: 'Human Anatomy and Physiology',
        description: 'Major organ systems and their functions',
        isPublished: true,
        lessons: [
          {
            title: 'Cardiovascular System',
            slug: 'cardiovascular-system',
            description: 'Heart structure, blood vessels, and circulation',
            type: 'ARTICLE' as const,
            duration: 50,
            isFreePreview: false,
            isPublished: true,
            content: `# Cardiovascular System

## Overview
The cardiovascular system consists of the heart, blood vessels, and blood. It transports oxygen, nutrients, hormones, and waste products throughout the body.

## The Heart

### Structure
- **Four chambers:**
  - Right atrium: receives deoxygenated blood from body
  - Right ventricle: pumps blood to lungs
  - Left atrium: receives oxygenated blood from lungs
  - Left ventricle: pumps blood to body (thickest wall)

- **Valves:**
  - Atrioventricular (AV) valves: tricuspid (right), bicuspid/mitral (left)
  - Semilunar valves: pulmonary, aortic
  - Prevent backflow of blood

### Heart Wall Layers
1. **Pericardium:** outer protective sac
2. **Myocardium:** middle muscular layer
3. **Endocardium:** inner lining

## Blood Circulation

### Pulmonary Circulation
Right side of heart → Lungs → Left side of heart
- Picks up oxygen
- Releases carbon dioxide

### Systemic Circulation
Left side of heart → Body → Right side of heart
- Delivers oxygen and nutrients
- Collects carbon dioxide and waste

## Cardiac Cycle

### Systole
Contraction phase:
- Atrial systole: atria contract
- Ventricular systole: ventricles contract

### Diastole
Relaxation phase:
- Heart fills with blood
- Coronary arteries perfused

## Electrical Conduction System
1. **SA node (Sinoatrial):** natural pacemaker (60-100 bpm)
2. **AV node (Atrioventricular):** delays signal
3. **Bundle of His:** conducts through septum
4. **Purkinje fibers:** spreads through ventricles

## Blood Vessels

### Arteries
- Carry blood AWAY from heart
- Thick, muscular walls
- High pressure
- Most carry oxygenated blood (except pulmonary)

### Veins
- Carry blood TO the heart
- Thinner walls
- Lower pressure
- Have valves to prevent backflow
- Most carry deoxygenated blood (except pulmonary)

### Capillaries
- Smallest blood vessels
- One cell thick
- Site of gas and nutrient exchange
- Connect arteries and veins

## Blood Pressure
Force exerted by blood against vessel walls.
- **Systolic:** pressure during ventricular contraction (top number)
- **Diastolic:** pressure during ventricular relaxation (bottom number)
- Normal: around 120/80 mmHg

## Blood Composition

### Plasma (55%)
- Water, proteins, nutrients, hormones, waste

### Formed Elements (45%)
- **Red blood cells (Erythrocytes):** carry oxygen via hemoglobin
- **White blood cells (Leukocytes):** immune defense
- **Platelets (Thrombocytes):** blood clotting`,
          },
        ],
      },
    ],
  },
  {
    title: 'Physics for MBBS Entrance',
    slug: 'physics-mbbs-entrance',
    description:
      'Complete physics preparation covering mechanics, electricity, optics, and modern physics for medical entrance examinations.',
    thumbnail:
      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=85',
    level: 'INTERMEDIATE' as const,
    price: 0,
    currency: 'NPR',
    isFeatured: true,
    modules: [
      {
        title: 'Mechanics',
        description: 'Fundamental concepts of motion, force, and energy',
        isPublished: true,
        lessons: [
          {
            title: 'Kinematics: Motion in One Dimension',
            slug: 'kinematics-motion-one-dimension',
            description: 'Describing motion with displacement, velocity, and acceleration',
            type: 'ARTICLE' as const,
            duration: 30,
            isFreePreview: true,
            isPublished: true,
            content: `# Kinematics: Motion in One Dimension

## Basic Concepts

### Position and Displacement
- **Position:** location of an object
- **Displacement:** change in position (vector)
- **Distance:** total path traveled (scalar)

### Velocity
- **Average velocity:** v_avg = Δx / Δt
- **Instantaneous velocity:** velocity at a specific instant
- Vector quantity with magnitude and direction

### Acceleration
- **Average acceleration:** a_avg = Δv / Δt
- **Instantaneous acceleration:** acceleration at a specific instant
- Change in velocity over time

## Equations of Motion
For uniform acceleration:

1. v = u + at
2. s = ut + (1/2)at²
3. v² = u² + 2as

Where:
- u = initial velocity
- v = final velocity
- a = acceleration
- t = time
- s = displacement

## Free Fall
Motion under gravity alone:
- Acceleration = g = 9.8 m/s² (downward)
- Same equations apply with a = g

## Graphs

### Position-Time Graph
- Slope = velocity
- Curved line = changing velocity (acceleration)

### Velocity-Time Graph
- Slope = acceleration
- Area under curve = displacement

### Acceleration-Time Graph
- Area under curve = change in velocity`,
          },
          {
            title: 'Newton\'s Laws of Motion',
            slug: 'newtons-laws-motion',
            description: 'Three fundamental laws governing motion',
            type: 'ARTICLE' as const,
            duration: 35,
            isFreePreview: false,
            isPublished: true,
            content: `# Newton's Laws of Motion

## First Law (Law of Inertia)
An object at rest stays at rest, and an object in motion stays in motion with constant velocity, unless acted upon by a net external force.

**Inertia:** resistance to change in motion
- Mass is a measure of inertia
- Greater mass = greater inertia

## Second Law (F = ma)
The acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass.

**F = ma**

Where:
- F = net force (Newtons)
- m = mass (kg)
- a = acceleration (m/s²)

**Key Points:**
- Force and acceleration are in same direction
- 1 Newton = 1 kg⋅m/s²

## Third Law (Action-Reaction)
For every action, there is an equal and opposite reaction.

**Important:**
- Action and reaction forces act on DIFFERENT objects
- Always equal in magnitude
- Opposite in direction
- Occur simultaneously

**Examples:**
- Walking: foot pushes ground (action), ground pushes foot (reaction)
- Rocket: gas expelled downward (action), rocket pushed upward (reaction)

## Applications

### Weight
W = mg
- Force due to gravity
- Acts downward toward Earth's center

### Normal Force
- Perpendicular force from surface
- Prevents objects from falling through

### Friction
**Static friction:** prevents motion
- f_s ≤ μ_s N

**Kinetic friction:** opposes motion
- f_k = μ_k N

Where μ is coefficient of friction, N is normal force

### Tension
- Force transmitted through strings, ropes, cables
- Pulls equally on objects at both ends`,
          },
        ],
      },
      {
        title: 'Electricity and Magnetism',
        description: 'Electric charge, current, circuits, and magnetic fields',
        isPublished: true,
        lessons: [
          {
            title: 'Electric Charge and Coulomb\'s Law',
            slug: 'electric-charge-coulombs-law',
            description: 'Properties of electric charge and electrostatic force',
            type: 'ARTICLE' as const,
            duration: 30,
            isFreePreview: false,
            isPublished: true,
            content: `# Electric Charge and Coulomb's Law

## Electric Charge

### Properties:
1. **Two types:** positive (+) and negative (-)
2. **Like charges repel, unlike charges attract**
3. **Conserved:** total charge in isolated system remains constant
4. **Quantized:** exists in multiples of e = 1.6 × 10⁻¹⁹ C
5. **Additive:** total charge = algebraic sum

### Conductors vs Insulators
**Conductors:**
- Allow charge flow (metals, graphite)
- Free electrons

**Insulators:**
- Resist charge flow (rubber, glass, plastic)
- Electrons bound to atoms

## Coulomb's Law
Force between two point charges:

**F = k(q₁q₂)/r²**

Where:
- k = 9 × 10⁹ N⋅m²/C² (Coulomb's constant)
- q₁, q₂ = charges (Coulombs)
- r = distance between charges (meters)

**Vector form:**
F⃗ = k(q₁q₂)/r² r̂

## Electric Field
Region around charged object where force is exerted on other charges.

**E⃗ = F⃗/q**

For point charge:
**E = kq/r²**

**Direction:**
- Away from positive charge
- Toward negative charge

## Electric Field Lines
- Start on positive charges
- End on negative charges
- Never cross
- Density indicates field strength
- Tangent gives field direction`,
          },
        ],
      },
    ],
  },
  {
    title: 'Chemistry Fundamentals for Medical Entrance',
    slug: 'chemistry-fundamentals-medical',
    description:
      'Comprehensive chemistry course covering general, organic, and inorganic chemistry for MBBS entrance preparation.',
    thumbnail:
      'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=85',
    level: 'INTERMEDIATE' as const,
    price: 0,
    currency: 'NPR',
    isFeatured: false,
    modules: [
      {
        title: 'Atomic Structure',
        description: 'Structure of atoms and electronic configuration',
        isPublished: true,
        lessons: [
          {
            title: 'Discovery of Subatomic Particles',
            slug: 'discovery-subatomic-particles',
            description: 'Electron, proton, and neutron discovery',
            type: 'ARTICLE' as const,
            duration: 25,
            isFreePreview: true,
            isPublished: true,
            content: `# Discovery of Subatomic Particles

## Historical Development

### 1. Discovery of Electron (J.J. Thomson, 1897)
- Cathode ray tube experiment
- Negatively charged particles
- e/m ratio determined
- **Properties:**
  - Charge: -1.6 × 10⁻¹⁹ C
  - Mass: 9.11 × 10⁻³¹ kg
  - Negligible mass compared to atom

### 2. Discovery of Proton (Ernest Rutherford, 1919)
- Positive rays/canal rays
- Positively charged particles in nucleus
- **Properties:**
  - Charge: +1.6 × 10⁻¹⁹ C
  - Mass: 1.67 × 10⁻²⁷ kg
  - ~1836 times mass of electron

### 3. Discovery of Neutron (James Chadwick, 1932)
- Neutral particles in nucleus
- Bombardment experiments
- **Properties:**
  - Charge: 0 (neutral)
  - Mass: 1.67 × 10⁻²⁷ kg
  - Slightly heavier than proton

## Atomic Number and Mass Number

### Atomic Number (Z)
- Number of protons in nucleus
- Defines the element
- Determines chemical properties

### Mass Number (A)
- Total number of protons + neutrons
- A = Z + N (where N = number of neutrons)

**Notation:** ᴬ_Z X

### Isotopes
Same atomic number, different mass number
- Same number of protons
- Different number of neutrons
- Same chemical properties
- Different physical properties

**Examples:**
- ¹²₆C, ¹³₆C, ¹⁴₆C (carbon isotopes)
- ¹H, ²H (Deuterium), ³H (Tritium)`,
          },
        ],
      },
    ],
  },
  {
    title: 'BDS Dental Anatomy',
    slug: 'bds-dental-anatomy',
    description:
      'Complete dental anatomy course for Bachelor of Dental Surgery entrance preparation.',
    thumbnail:
      'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1200&q=85',
    level: 'BEGINNER' as const,
    price: 0,
    currency: 'NPR',
    isFeatured: false,
    modules: [
      {
        title: 'Introduction to Dental Anatomy',
        description: 'Basic dental terminology and tooth structure',
        isPublished: true,
        lessons: [
          {
            title: 'Tooth Morphology Basics',
            slug: 'tooth-morphology-basics',
            description: 'Basic structure and types of teeth',
            type: 'ARTICLE' as const,
            duration: 30,
            isFreePreview: true,
            isPublished: true,
            content: `# Tooth Morphology Basics

## Types of Teeth

### Primary (Deciduous) Dentition
Total: 20 teeth (baby teeth)
- 8 Incisors
- 4 Canines
- 8 Molars

### Permanent Dentition
Total: 32 teeth (adult teeth)
- 8 Incisors (4 central, 4 lateral)
- 4 Canines
- 8 Premolars (Bicuspids)
- 12 Molars (including 4 wisdom teeth)

## Tooth Surfaces

### Crown Surfaces:
- **Labial/Buccal:** facing lips/cheeks
- **Lingual/Palatal:** facing tongue/palate
- **Mesial:** toward midline
- **Distal:** away from midline
- **Occlusal:** chewing surface (posterior teeth)
- **Incisal:** cutting edge (anterior teeth)

## Tooth Structure

### Enamel
- Hardest substance in human body
- 96% mineral (hydroxyapatite)
- Covers crown
- Cannot regenerate

### Dentin
- Beneath enamel
- 70% mineral
- More elastic than enamel
- Contains tubules

### Pulp
- Soft tissue center
- Contains nerves and blood vessels
- Vital tissue
- Supplies nutrients

### Cementum
- Covers root surface
- Similar to bone
- Attachment site for periodontal ligament`,
          },
        ],
      },
    ],
  },
];

export async function seedCourses(instructorId: string) {
  console.log('🌱 Seeding courses...');

  for (const courseData of sampleCourses) {
    const { modules, ...courseInfo } = courseData;

    // Create course
    const course = await prisma.course.upsert({
      where: { slug: courseInfo.slug },
      create: {
        ...courseInfo,
        status: courseInfo.isFeatured ? 'PUBLISHED' : 'DRAFT',
        publishedAt: courseInfo.isFeatured ? new Date() : null,
        instructorId,
      },
      update: {},
    });

    console.log(`  ✓ Course: ${course.title}`);

    // Create modules and lessons
    for (const [moduleIndex, moduleData] of modules.entries()) {
      const { lessons, ...moduleInfo } = moduleData;

      const module = await prisma.courseModule.upsert({
        where: {
          courseId_position: {
            courseId: course.id,
            position: moduleIndex,
          },
        },
        create: {
          ...moduleInfo,
          courseId: course.id,
          position: moduleIndex,
        },
        update: {},
      });

      console.log(`    ↳ Module: ${module.title}`);

      // Create lessons
      for (const [lessonIndex, lessonData] of lessons.entries()) {
        await prisma.lesson.upsert({
          where: {
            moduleId_slug: {
              moduleId: module.id,
              slug: lessonData.slug,
            },
          },
          create: {
            ...lessonData,
            moduleId: module.id,
            position: lessonIndex,
          },
          update: {},
        });

        console.log(`      • Lesson: ${lessonData.title}`);
      }
    }
  }

  console.log('✅ Course seeding complete!');
}
