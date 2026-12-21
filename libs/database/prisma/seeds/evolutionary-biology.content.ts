export type EvolutionResourceSeed = {
  type: 'FIGURE' | 'REFERENCE';
  title: string;
  url?: string;
  citation?: string;
  caption?: string;
  altText?: string;
  attribution?: string;
  license?: string;
  isVerified: boolean;
  position: number;
};

export type EvolutionSectionSeed = {
  slug: string;
  title: string;
  definition: string;
  studyNotes: string;
  examFocus: string[];
  commonMisconceptions: string[];
  objectives: { code: string; statement: string }[];
  resources: EvolutionResourceSeed[];
  comparisonTables?: {
    title: string;
    leftHeading: string;
    rightHeading: string;
    rows: { criterion: string; leftValue: string; rightValue: string }[];
  }[];
  flashcards: { front: string; back: string }[];
};

const originalFigure = (
  slug: string,
  title: string,
  caption: string,
  altText: string,
): EvolutionResourceSeed => ({
  type: 'FIGURE',
  title,
  url: `/images/evolution/${slug}.svg`,
  caption,
  altText,
  attribution: 'Original diagram created for MedPrep AI.',
  license: 'Original MedPrep AI educational diagram.',
  isVerified: true,
  position: 0,
});

const reference = (
  title: string,
  citation: string,
  url: string,
  position: number,
): EvolutionResourceSeed => ({
  type: 'REFERENCE',
  title,
  citation,
  url,
  attribution: title,
  isVerified: true,
  position,
});

export const evolutionSections: EvolutionSectionSeed[] = [
  {
    slug: 'origin-of-life',
    title: 'Origin of life and prebiotic chemistry',
    definition:
      'Origin-of-life research investigates how the first life-like systems could have arisen from non-living chemistry; biological evolution explains changes in populations after life exists.',
    studyNotes:
      'Keep two questions separate: how life first began, and how living populations diversified. The first is studied through chemistry, geology and astrobiology; the second is studied through genetics, fossils and observations of populations. No complete pathway from early Earth chemistry to the first cell has been established.\n\nThe Oparin-Haldane proposal suggested that simple compounds on early Earth could have reacted over time to form more complex organic molecules. The Miller-Urey experiment tested one proposed atmospheric mixture with electrical discharges and produced several organic compounds. It did not create life, and its result does not prove that the tested atmosphere exactly matched early Earth.\n\nCurrent origin-of-life research examines several compatible or competing ideas, including RNA-first scenarios, metabolism-first chemistry, mineral-surface catalysis and protocell membranes. RNA is interesting because some RNA molecules can both carry sequence information and catalyse reactions. These are research hypotheses, not a settled step-by-step account. A protocell is a model of a bounded chemical system, not a modern cell.\n\nThe historical phrase spontaneous generation referred to the claim that organisms routinely arise from non-living material under present-day conditions; controlled experiments rejected that claim. Abiogenesis refers to the much earlier origin of life from non-living chemistry under conditions unlike those of today. Disproving spontaneous generation does not solve the origin-of-life question.',
    examFocus: [
      'Distinguish origin-of-life research from evolution of existing populations.',
      'Miller-Urey produced some organic molecules in an experimental setup; it did not produce living cells.',
      'RNA-world and protocell ideas are hypotheses, not a fully confirmed historical sequence.',
      'Biogenesis under present conditions and ancient abiogenesis are different claims.',
    ],
    commonMisconceptions: [
      '“The Miller-Urey experiment created life.” It produced organic compounds, not a cell.',
      '“Evolution explains the first life.” Evolutionary biology primarily explains changes and diversification after replicating life exists.',
      '“There is one proven origin-of-life pathway.” Research has not established a complete pathway.',
      '“Rejecting spontaneous generation disproves abiogenesis.” The claims concern different conditions and times.',
    ],
    objectives: [
      {
        code: 'ORG-01',
        statement:
          'Differentiate origin-of-life research from biological evolution using one example of each.',
      },
      {
        code: 'ORG-02',
        statement:
          'State what the Miller-Urey experiment demonstrated and identify one conclusion it cannot establish.',
      },
      {
        code: 'ORG-03',
        statement:
          'Compare the spontaneous-generation claim with abiogenesis in the context of early Earth.',
      },
    ],
    resources: [
      originalFigure(
        'origin-chemistry',
        'A research model for prebiotic chemistry',
        'An illustrative research framework, not a proven historical pathway.',
        'A left-to-right sequence from simple compounds to organic molecules, bounded chemical compartments and early replicating systems, with a dashed line marking that the exact pathway is unknown.',
      ),
      reference(
        'NASA Astrobiology',
        'NASA. Astrobiology. Research overview includes how life began and evolved on Earth.',
        'https://science.nasa.gov/astrobiology/',
        1,
      ),
      reference(
        'UC Berkeley Understanding Evolution: The history of life',
        'University of California Museum of Paleontology. The history of life: looking at the patterns.',
        'https://evolution.berkeley.edu/evolution-101/the-history-of-life-looking-at-the-patterns/',
        2,
      ),
    ],
    flashcards: [
      {
        front: 'What is the key distinction between abiogenesis and evolution?',
        back: 'Abiogenesis concerns the first life-like systems; evolution concerns inherited change in populations across generations.',
      },
      {
        front: 'What did the Miller-Urey experiment produce?',
        back: 'Several organic compounds from a proposed simple-gas mixture under laboratory conditions; it did not produce life.',
      },
      {
        front: 'Why is RNA considered in origin-of-life hypotheses?',
        back: 'Some RNA molecules can store sequence information and catalyse chemical reactions.',
      },
      {
        front: 'What does “protocell” mean in origin research?',
        back: 'A simplified model of a bounded chemical system; it is not the same as a modern cell.',
      },
      {
        front: 'Why is spontaneous generation not equivalent to abiogenesis?',
        back: 'Spontaneous generation proposed routine formation under present conditions; abiogenesis concerns ancient prebiotic conditions.',
      },
    ],
  },
  {
    slug: 'fossil-evidence',
    title: 'Fossils and the history of life',
    definition:
      'Fossils are preserved traces or remains of past organisms that document life through geological time.',
    studyNotes:
      'The fossil record is assembled from body fossils, trace fossils and chemical or structural clues preserved in rocks. Fossils occur in a chronological context: in an undisturbed sequence of sedimentary strata, lower layers are generally older than layers above them. This is the principle of superposition. Relative dating orders events; radiometric dating estimates ages from measured isotope decay and calibrated decay rates.\n\nThe record shows change in the kinds of organisms found through time, extinction, and the appearance of new forms. Transitional fossils have combinations of ancestral and derived features expected from branching lineages. “Transitional” describes evidence about traits; it does not mean that a fossil is the direct ancestor of every later group.\n\nFossilization is uncommon and strongly biased. Organisms with hard parts, those living in environments where burial is rapid, and sites that have remained exposed to discovery are overrepresented. The record is therefore incomplete, but independent dated fossils from many places still provide a consistent history. A missing fossil is not evidence that a lineage never existed.',
    examFocus: [
      'Use superposition only for undisturbed strata; folding or overturning can alter the order.',
      'Relative dating gives order; radiometric dating estimates numerical ages.',
      'A transitional fossil combines features; it need not be a direct ancestor.',
      'Preservation and sampling biases make the fossil record incomplete.',
    ],
    commonMisconceptions: [
      '“Every fossil is a direct ancestor.” Most fossils are relatives or side branches.',
      '“An incomplete record is useless.” Multiple dated fossils still show consistent patterns.',
      '“All rocks can be radiometrically dated in the same way.” Dating methods depend on suitable minerals and materials.',
      '“A transitional form is half of one modern species and half of another.” It is a historical combination of traits in a lineage.',
    ],
    objectives: [
      {
        code: 'FOS-01',
        statement:
          'Interpret the relative order of fossils in an undisturbed sequence of rock layers.',
      },
      {
        code: 'FOS-02',
        statement:
          'Distinguish relative dating from radiometric dating by describing the output of each.',
      },
      {
        code: 'FOS-03',
        statement:
          'Explain one preservation bias and interpret the meaning of a transitional fossil.',
      },
    ],
    resources: [
      originalFigure(
        'fossil-strata',
        'Fossils through rock strata',
        'A simplified undisturbed sequence; real geological histories can be disturbed.',
        'Three horizontal sedimentary layers labelled oldest, intermediate and youngest, containing distinct fossil shapes and one transitional feature combination.',
      ),
      reference(
        'UC Berkeley Understanding Evolution: Lines of Evidence',
        'University of California Museum of Paleontology. Lines of Evidence; includes fossil evidence, distribution, homologies and other independent evidence.',
        'https://evolution.berkeley.edu/lines-of-evidence/',
        1,
      ),
      reference(
        'OpenStax Biology 2e, section 18.1',
        'Clark, M. A., Choi, J., & Douglas, M. Biology 2e. Section 18.1, Understanding Evolution.',
        'https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution',
        2,
      ),
    ],
    flashcards: [
      {
        front: 'What does the principle of superposition predict?',
        back: 'In an undisturbed sedimentary sequence, lower layers are generally older than layers above them.',
      },
      {
        front: 'Relative dating versus radiometric dating?',
        back: 'Relative dating orders events; radiometric dating estimates numerical ages using isotope decay.',
      },
      {
        front: 'What is a transitional fossil?',
        back: 'A fossil with a combination of traits that helps document change between groups or along a lineage.',
      },
      {
        front: 'Name one reason the fossil record is incomplete.',
        back: 'Fossilization is rare and depends on preservation conditions; soft-bodied organisms are less likely to fossilize.',
      },
      {
        front: 'Does a transitional fossil have to be a direct ancestor?',
        back: 'No. It can be a related side branch that preserves a useful combination of ancestral and derived traits.',
      },
    ],
  },
  {
    slug: 'comparative-evidence',
    title: 'Comparative anatomy, development and molecular evidence',
    definition:
      'Comparative evidence tests evolutionary relationships by looking for shared patterns in anatomy, development, geography and biological molecules.',
    studyNotes:
      'Homologous structures share an underlying structural pattern because of common ancestry, even when their functions differ. The forelimbs of many tetrapods contain corresponding bones arranged in a shared pattern. Divergent evolution can modify that inherited structure for different uses. Analogous structures perform similar functions but evolved independently; similarity of function alone does not demonstrate close ancestry.\n\nVestigial structures are reduced or modified features whose present function differs from, or is smaller than, the function in ancestors. A vestigial structure can still have a function. Similarities in DNA and protein sequences provide another independent line of evidence: closely related groups tend to share more sequence similarities, interpreted alongside mutation, gene duplication and lineage history.\n\nBiogeography asks how organisms are distributed across space and time. Island species often resemble species from nearby mainland regions while also showing distinctive adaptations. Developmental biology and comparative embryos can reveal shared developmental features, but embryos do not pass through a literal replay of adult evolutionary stages. The strongest inferences come from several independent evidence types that converge, not from one superficial resemblance.',
    examFocus: [
      'Homology is evidence of shared ancestry; analogy is similarity of function from independent evolution.',
      'A vestigial structure may retain a current function.',
      'DNA/protein similarity is interpreted with other evidence and a branching history.',
      'Embryos do not literally replay adult ancestral forms.',
      'Converging independent evidence is stronger than one isolated resemblance.',
    ],
    commonMisconceptions: [
      '“Similar function proves close relationship.” Analogous structures can evolve independently.',
      '“Vestigial means completely useless.” It means reduced or modified relative to ancestral form/function.',
      '“Embryos replay evolution.” Development reflects inherited developmental processes, not a literal adult-stage replay.',
      '“One molecular match proves a complete family tree.” Relationships use many sequences and other evidence.',
    ],
    objectives: [
      {
        code: 'CMP-01',
        statement:
          'Classify an example as homologous or analogous and justify the classification using structure and function.',
      },
      {
        code: 'CMP-02',
        statement:
          'Interpret DNA similarity, vestigial features and developmental patterns as evidence without overclaiming.',
      },
      {
        code: 'CMP-03',
        statement:
          'Combine at least two independent evidence types to support a common-ancestry inference.',
      },
    ],
    resources: [
      originalFigure(
        'evidence-convergence',
        'Independent evidence converges on a branching history',
        'Illustrative evidence categories; no single branch is inferred from one clue alone.',
        'Fossils, limb anatomy, geographic distribution and DNA sequences are shown as separate evidence streams converging on a branching evolutionary tree.',
      ),
      reference(
        'UC Berkeley Understanding Evolution: Lines of Evidence',
        'University of California Museum of Paleontology. Lines of Evidence.',
        'https://evolution.berkeley.edu/lines-of-evidence/',
        1,
      ),
      reference(
        'OpenStax Biology 2e, section 18.1',
        'Clark, M. A., Choi, J., & Douglas, M. Biology 2e. Section 18.1, Understanding Evolution.',
        'https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution',
        2,
      ),
    ],
    comparisonTables: [
      {
        title: 'Homologous and analogous structures',
        leftHeading: 'Homologous',
        rightHeading: 'Analogous',
        rows: [
          {
            criterion: 'Underlying structure',
            leftValue: 'Similar inherited structural pattern',
            rightValue: 'May differ substantially',
          },
          {
            criterion: 'Typical evolutionary explanation',
            leftValue: 'Common ancestry; functions may diverge',
            rightValue: 'Independent evolution of similar function',
          },
          {
            criterion: 'Example',
            leftValue: 'Corresponding tetrapod forelimb bones',
            rightValue: 'Bird wing and insect wing as flight structures',
          },
        ],
      },
    ],
    flashcards: [
      {
        front: 'What makes structures homologous?',
        back: 'They share an underlying inherited structural pattern due to common ancestry, even if their functions differ.',
      },
      {
        front: 'What makes structures analogous?',
        back: 'They perform similar functions but evolved independently; function alone does not prove close ancestry.',
      },
      {
        front: 'Does vestigial mean functionless?',
        back: 'No. A vestigial feature is reduced or modified relative to its ancestral form or function and can still be useful.',
      },
      {
        front: 'How is molecular similarity used as evidence?',
        back: 'DNA or protein sequences are compared; shared patterns support relatedness when interpreted in a broader evolutionary framework.',
      },
      {
        front: 'Why is converging evidence useful?',
        back: 'Independent evidence types reduce reliance on one ambiguous observation and can support the same branching history.',
      },
    ],
  },
  {
    slug: 'lamarckism',
    title: 'Lamarckism and historical explanations',
    definition:
      'Lamarckism is a historical proposal that use and disuse change organs and that acquired modifications can be inherited.',
    studyNotes:
      'Jean-Baptiste Lamarck argued that organisms change over time and proposed a mechanism involving use and disuse and inheritance of acquired characteristics. In the classic example, repeated use was proposed to enlarge a structure and the change was thought to pass to offspring. The broad recognition that species are not fixed was historically important, but the proposed general mechanism is not the modern explanation for evolutionary change.\n\nModern population genetics requires heritable variation. An acquired change in an individual’s body, such as a scar or trained muscle, does not ordinarily alter the DNA in the gametes and therefore is not automatically inherited by offspring. Natural selection acts on inherited differences in reproductive success across a population; it does not produce a needed trait because an individual wants or uses it.\n\nSome environmental effects can influence gene regulation, and certain epigenetic marks can persist across generations in particular organisms or conditions. This does not restore Lamarck’s general use-and-disuse mechanism: the effects, persistence and biological limits must be tested. For entrance questions, distinguish Lamarck’s historical proposal from inherited genetic variation and selection in modern evolutionary biology.',
    examFocus: [
      'Lamarck: use/disuse plus inheritance of acquired characteristics.',
      'Modern evolutionary change requires heritable variation in populations.',
      'An individual does not evolve genetically simply by using an organ more.',
      'Epigenetic inheritance in some cases is not evidence that all acquired traits are inherited.',
    ],
    commonMisconceptions: [
      '“Lamarck said organisms evolve by natural selection.” Natural selection is associated with Darwin and Wallace.',
      '“Any change acquired during life is passed to offspring.” Most acquired body changes are not inherited genetically.',
      '“Epigenetics proves Lamarck was entirely right.” Specific transgenerational effects do not validate his general mechanism.',
      '“Evolution happens because a species needs a trait.” Variation is not produced on demand.',
    ],
    objectives: [
      {
        code: 'LAM-01',
        statement:
          'Describe Lamarck’s use-and-disuse and inheritance-of-acquired-characteristics proposal.',
      },
      {
        code: 'LAM-02',
        statement:
          'Contrast a non-heritable acquired change with a heritable population-level change.',
      },
      {
        code: 'LAM-03',
        statement:
          'Explain why limited epigenetic inheritance does not establish Lamarck’s general mechanism.',
      },
    ],
    resources: [
      originalFigure(
        'lamarck-and-heredity',
        'Acquired change versus inherited variation',
        'The contrast is schematic; inheritance depends on the biological mechanism and organism.',
        'Two panels compare a lifetime-acquired body change that does not alter gamete DNA with inherited genetic variation that can be passed to offspring.',
      ),
      reference(
        'OpenStax Biology 2e, section 18.1',
        'Clark, M. A., Choi, J., & Douglas, M. Biology 2e. Section 18.1, Understanding Evolution; historical discussion of Lamarck and later evolutionary theory.',
        'https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution',
        1,
      ),
      reference(
        'OpenStax Biology 2e, section 19.2',
        'Clark, M. A., Choi, J., & Douglas, M. Biology 2e. Section 19.2, Population Genetics; heritable variation and evolutionary forces.',
        'https://openstax.org/books/biology-2e/pages/19-2-population-genetics',
        2,
      ),
    ],
    comparisonTables: [
      {
        title: 'Lamarck’s historical proposal and modern population genetics',
        leftHeading: 'Lamarck’s proposal',
        rightHeading: 'Modern evolutionary account',
        rows: [
          {
            criterion: 'Main change',
            leftValue: 'Use or disuse modifies an individual organ',
            rightValue: 'Allele frequencies change in populations over generations',
          },
          {
            criterion: 'Source of change',
            leftValue: 'Needs and use were proposed to produce adaptive modifications',
            rightValue: 'Mutation and recombination generate variation; several forces alter frequencies',
          },
          {
            criterion: 'Inheritance',
            leftValue: 'Acquired modifications were proposed to pass to offspring',
            rightValue: 'Only variation with a heritable basis can be transmitted genetically',
          },
        ],
      },
    ],
    flashcards: [
      {
        front: 'What are the two key parts of Lamarck’s classic mechanism?',
        back: 'Use and disuse of structures, and inheritance of acquired characteristics.',
      },
      {
        front: 'Why does a scar not normally become an inherited evolutionary trait?',
        back: 'It usually does not change the heritable genetic material passed through gametes.',
      },
      {
        front: 'What is the unit of evolutionary change in modern population genetics?',
        back: 'A population’s inherited genetic variation, often described as allele-frequency change over generations.',
      },
      {
        front: 'Does epigenetic inheritance make all acquired traits hereditary?',
        back: 'No. Some epigenetic effects can persist in specific contexts, but they do not establish a general use-and-disuse mechanism.',
      },
      {
        front: 'Was Lamarck’s historical contribution limited to a correct mechanism?',
        back: 'No. He helped argue that species change, although his proposed general mechanism is not the modern account.',
      },
    ],
  },
  {
    slug: 'darwinism',
    title: 'Darwinism and natural selection',
    definition:
      'Natural selection is the process by which heritable variants that yield greater reproductive success become more common in a population.',
    studyNotes:
      'Darwin and Alfred Russel Wallace independently developed natural selection as a mechanism for evolution. The reasoning joins four ideas: individuals vary; some variation is heritable; organisms produce more offspring than can all survive and reproduce; and individuals differ in reproductive success. Across generations, heritable variants associated with greater reproductive output become more frequent.\n\nFitness is relative reproductive contribution in a particular environment, not strength, health or moral worth. Selection acts through differences among individuals, but evolutionary change is measured across populations and generations. A trait that is advantageous in one environment can be neutral or disadvantageous elsewhere.\n\nNatural selection is not goal-directed. Mutations do not appear because an organism needs them, although selection is non-random with respect to which heritable variants leave more descendants in a given environment. Selection can change trait distributions quickly when conditions shift, as observed in documented populations. It does not always produce perfection: constraints, trade-offs, drift and changing environments matter.',
    examFocus: [
      'Natural selection requires variation, heritability and differential reproductive success.',
      'Fitness means relative reproductive success in a specified environment.',
      'Individuals are selected; populations evolve across generations.',
      'Mutation is not produced to meet a need; selection changes the representation of existing heritable variants.',
      'Adaptation is environment-dependent and does not imply perfection.',
    ],
    commonMisconceptions: [
      '“The strongest individuals always have the highest fitness.” Fitness is reproductive contribution in context.',
      '“Individuals evolve during their lifetimes.” Natural selection changes population composition across generations.',
      '“Selection creates the variation organisms need.” Mutations arise without regard to future need.',
      '“Survival alone determines fitness.” Reproduction and transmission of heritable traits are essential.',
    ],
    objectives: [
      {
        code: 'DAR-01',
        statement:
          'Identify variation, heritability and differential reproductive success in a natural-selection scenario.',
      },
      {
        code: 'DAR-02',
        statement:
          'Predict the direction of a population trait-frequency change from an explicitly stated environment.',
      },
      {
        code: 'DAR-03',
        statement:
          'Distinguish individual selection from population evolution and define fitness in context.',
      },
    ],
    resources: [
      originalFigure(
        'natural-selection',
        'Natural selection across generations',
        'A simplified example: the environmental change affects relative reproductive success, not the creation of a needed variant.',
        'Three generations of a population show inherited light and dark variants; after an environmental shift, the better-reproducing variant increases in frequency.',
      ),
      reference(
        'OpenStax Biology 2e, section 18.1',
        'Clark, M. A., Choi, J., & Douglas, M. Biology 2e. Section 18.1, Understanding Evolution; Darwin, Wallace and natural selection.',
        'https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution',
        1,
      ),
    ],
    flashcards: [
      {
        front: 'What three conditions are central to natural selection?',
        back: 'Variation among individuals, heritability of some variation, and differential reproductive success.',
      },
      {
        front: 'What does biological fitness mean?',
        back: 'Relative contribution of offspring to later generations in a particular environment.',
      },
      {
        front: 'Do individuals evolve by natural selection?',
        back: 'Individuals experience selection; evolution is measured as inherited population change across generations.',
      },
      {
        front: 'Is natural selection random?',
        back: 'Mutation is not directed toward need, but selection is non-random in how heritable variants reproduce in an environment.',
      },
      {
        front: 'Can an adaptation be perfect?',
        back: 'No. Adaptations are constrained, trade off with other traits and depend on the current environment.',
      },
    ],
  },
  {
    slug: 'modern-synthesis',
    title: 'Neo-Darwinism and the modern synthesis',
    definition:
      'The modern synthesis combines Darwinian natural selection with Mendelian genetics and population genetics to explain evolutionary change.',
    studyNotes:
      'Darwin described selection but did not know the genetic mechanism of inheritance. The modern synthesis joined Mendelian inheritance with evolution by natural selection. In population genetics, evolution is commonly measured as a change in allele frequencies across generations.\n\nMutation introduces new alleles. Recombination reshuffles existing alleles into new combinations. Natural selection changes frequencies when heritable variants differ in reproductive success. Genetic drift is random frequency change, especially influential in small populations. Gene flow moves alleles between populations. These forces can operate together; they do not all have the same direction or cause.\n\nThe Hardy-Weinberg principle provides a null model. For a two-allele locus with frequencies p and q, p + q = 1 and expected genotype frequencies are p², 2pq and q² when assumptions such as random mating, very large population size, no mutation, no migration and no selection are met. Deviations prompt investigation; they are not by themselves proof of a particular force. Speciation can occur when populations become reproductively isolated and diverge.',
    examFocus: [
      'Modern synthesis integrates Mendelian genetics, natural selection and population genetics.',
      'For two alleles, p + q = 1 and p² + 2pq + q² = 1 under Hardy-Weinberg assumptions.',
      'Mutation creates new alleles; recombination reshuffles alleles.',
      'Selection is non-random differential reproduction; drift is random frequency change.',
      'Gene flow transfers alleles among populations; reproductive isolation can support speciation.',
    ],
    commonMisconceptions: [
      '“Recombination creates new alleles.” It mainly creates new combinations of existing alleles.',
      '“Genetic drift is strongest in large populations.” Sampling effects are proportionally stronger in small populations.',
      '“Hardy-Weinberg equilibrium describes every real population.” It is a comparison model with explicit assumptions.',
      '“All evolutionary forces make populations better adapted.” Drift and gene flow are not inherently adaptive.',
    ],
    objectives: [
      {
        code: 'SYN-01',
        statement:
          'Calculate genotype frequencies from allele frequencies using p + q = 1 and p² + 2pq + q² = 1.',
      },
      {
        code: 'SYN-02',
        statement:
          'Distinguish mutation, recombination, selection, genetic drift and gene flow by their effects on variation or allele frequencies.',
      },
      {
        code: 'SYN-03',
        statement:
          'Identify Hardy-Weinberg assumptions and explain how reproductive isolation can contribute to speciation.',
      },
    ],
    resources: [
      originalFigure(
        'modern-synthesis',
        'Sources of variation and changes in allele frequency',
        'Arrows distinguish generation of variation from forces that alter its frequency.',
        'Mutation and recombination feed heritable variation into a population; natural selection, drift and gene flow are shown as distinct influences on allele frequencies across generations.',
      ),
      reference(
        'OpenStax Biology 2e, section 19.1',
        'Clark, M. A., Choi, J., & Douglas, M. Biology 2e. Section 19.1, Population Evolution; modern synthesis and Hardy-Weinberg principle.',
        'https://openstax.org/books/biology-2e/pages/19-1-population-evolution',
        1,
      ),
      reference(
        'OpenStax Biology 2e, section 19.2',
        'Clark, M. A., Choi, J., & Douglas, M. Biology 2e. Section 19.2, Population Genetics; heritable variation, drift and evolutionary forces.',
        'https://openstax.org/books/biology-2e/pages/19-2-population-genetics',
        2,
      ),
      reference(
        'OpenStax Biology 2e, section 18.2',
        'Clark, M. A., Choi, J., & Douglas, M. Biology 2e. Section 18.2, Formation of New Species.',
        'https://openstax.org/books/biology-2e/pages/18-2-formation-of-new-species',
        3,
      ),
    ],
    comparisonTables: [
      {
        title: 'Evolutionary forces in population genetics',
        leftHeading: 'Force',
        rightHeading: 'Typical effect',
        rows: [
          {
            criterion: 'Mutation',
            leftValue: 'Changes DNA sequence',
            rightValue: 'Introduces new alleles; usually slowly changes frequencies',
          },
          {
            criterion: 'Recombination',
            leftValue: 'Reshuffles alleles during reproduction',
            rightValue: 'Creates new combinations, not usually new alleles',
          },
          {
            criterion: 'Natural selection',
            leftValue: 'Heritable variants differ in reproductive success',
            rightValue: 'Non-random frequency change that can increase local adaptation',
          },
          {
            criterion: 'Genetic drift',
            leftValue: 'Random sampling across generations',
            rightValue: 'Random frequency change, proportionally strong in small populations',
          },
          {
            criterion: 'Gene flow',
            leftValue: 'Movement of individuals or gametes between populations',
            rightValue: 'Transfers alleles and can reduce differences between populations',
          },
        ],
      },
    ],
    flashcards: [
      {
        front: 'What did the modern synthesis combine?',
        back: 'Darwinian evolution by natural selection with Mendelian inheritance and population genetics.',
      },
      {
        front: 'What is evolution in population-genetic terms?',
        back: 'A change in allele frequencies in a population across generations.',
      },
      {
        front: 'What is the Hardy-Weinberg genotype-frequency equation?',
        back: 'For two alleles, p² + 2pq + q² = 1, with p + q = 1.',
      },
      {
        front: 'Which force is random with respect to fitness?',
        back: 'Genetic drift is random sampling change; natural selection is differential reproductive success.',
      },
      {
        front: 'What is gene flow?',
        back: 'Transfer of alleles between populations through movement of individuals or their gametes.',
      },
    ],
  },
  {
    slug: 'human-evolution',
    title: 'Human evolution',
    definition:
      'Human evolution is the branching history of hominin populations, including the origin and diversification of Homo sapiens.',
    studyNotes:
      'Humans are primates. Fossils, archaeological remains, comparative anatomy and molecular evidence are used together to reconstruct human evolutionary history. Humans did not descend from living chimpanzees; humans and chimpanzees share an extinct common ancestor. The Smithsonian describes that ancestor as living roughly 8–6 million years ago, while estimates are refined as evidence changes.\n\nBipedalism evolved before the large brains and many later cultural traits associated with modern humans. The Smithsonian notes that bipedalism arose over four million years ago, while several other traits developed later. Human evolution is therefore a mosaic: traits appeared at different times and in different populations.\n\nHuman evolution is a branching tree, not a ladder from “primitive” to “advanced.” Many early human species left no living descendants, and scientists continue to debate how some fossils should be classified and related. Evidence indicates that early human fossils from roughly 6–2 million years ago are from Africa; later populations dispersed beyond Africa. Dates and classifications should be stated with appropriate uncertainty.',
    examFocus: [
      'Humans are primates and share a common ancestor with other living apes.',
      'Humans did not evolve from modern chimpanzees.',
      'Bipedalism preceded several later human traits, including substantial brain expansion.',
      'Human evolution is branching and mosaic, not a straight ladder.',
      'Fossil classification and lineage relationships can remain uncertain.',
    ],
    commonMisconceptions: [
      '“Humans descended from modern monkeys or chimpanzees.” Living species share ancestors; one is not the other’s ancestor.',
      '“Human evolution is a straight line.” Multiple hominin lineages branched, overlapped and went extinct.',
      '“A larger brain appeared before bipedalism.” Bipedalism evolved earlier than many later traits.',
      '“Every fossil is assigned to an uncontested species.” Classification and relationships are actively studied.',
    ],
    objectives: [
      {
        code: 'HUM-01',
        statement:
          'Explain the common-ancestor relationship between humans and other living apes without describing modern apes as human ancestors.',
      },
      {
        code: 'HUM-02',
        statement:
          'Order the emergence of bipedalism and later human traits using the evidence-based timeline.',
      },
      {
        code: 'HUM-03',
        statement:
          'Interpret a branching hominin tree and state one reason fossil relationships remain uncertain.',
      },
    ],
    resources: [
      originalFigure(
        'human-branching',
        'A branching view of human evolution',
        'A simplified schematic, not a complete or definitive species tree.',
        'Several hominin branches diverge from shared ancestors, with some branches ending in extinction and one continuing to Homo sapiens; a label states that humans did not descend from living chimpanzees.',
      ),
      reference(
        'Smithsonian Human Origins Program: Introduction to Human Evolution',
        'Smithsonian National Museum of Natural History. Introduction to Human Evolution.',
        'https://humanorigins.si.edu/education/introduction-human-evolution',
        1,
      ),
      reference(
        'Smithsonian Human Origins Program: Human Family Tree',
        'Smithsonian National Museum of Natural History. Human Family Tree.',
        'https://humanorigins.si.edu/evidence/human-family-tree',
        2,
      ),
      reference(
        'UC Berkeley Understanding Evolution: The history of life',
        'University of California Museum of Paleontology. The history of life: looking at the patterns.',
        'https://evolution.berkeley.edu/evolution-101/the-history-of-life-looking-at-the-patterns/',
        3,
      ),
    ],
    flashcards: [
      {
        front: 'Did humans descend from living chimpanzees?',
        back: 'No. Humans and chimpanzees share an extinct common ancestor.',
      },
      {
        front: 'What major locomotor trait evolved early in human evolution?',
        back: 'Bipedalism, which evolved before several later traits such as larger brains.',
      },
      {
        front: 'Why is human evolution described as branching?',
        back: 'Multiple hominin lineages diverged; many ended in extinction and not all were direct ancestors of Homo sapiens.',
      },
      {
        front: 'What is mosaic evolution?',
        back: 'Different traits evolve at different times and rates rather than appearing together as one package.',
      },
      {
        front: 'Name two evidence sources used to study human evolution.',
        back: 'Examples include fossils, archaeological remains, comparative anatomy and molecular evidence.',
      },
    ],
  },
];

export const evolutionModuleReferences: EvolutionResourceSeed[] = [
  {
    type: 'REFERENCE',
    title: 'MEC Group I Evolutionary Biology scope',
    citation:
      'Medical Education Commission, Bachelor Level Common Entrance Examination Syllabus, Third revision. The project seed records this unit as 3 questions and lists origin-of-life theories, evidence for evolution, Lamarckism, Darwinism, Neo-Darwinism and human evolution. The supplied source document URL was not available for independent verification.',
    attribution: 'Project-supplied MEC syllabus alignment record.',
    isVerified: false,
    position: 0,
  },
];

export const evolutionModuleIntroduction =
  'This unit follows the MEC Evolutionary Biology scope and is organized into seven short sections. It distinguishes origin-of-life hypotheses from evolution, compares historical and modern explanations, and connects evidence from fossils, anatomy, molecules and human origins. The lesson text and original practice questions are AI-authored; they are not official MEC questions and have not received independent subject-matter sign-off.';

export const evolutionModuleReviewNotes =
  'AI-authored and source-cross-checked for study use. Human subject-matter review is still recommended. No historical past-paper question is included because an original paper and exact provenance could not be independently verified.';

export type EvolutionQuestionSeed = {
  objectiveCode: string;
  stem: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  cognitiveLevel: 'RECALL' | 'UNDERSTANDING' | 'APPLICATION';
};

function question(
  objectiveCode: string,
  stem: string,
  options: [string, string, string, string],
  correctIndex: number,
  explanation: string,
  difficulty: EvolutionQuestionSeed['difficulty'],
  cognitiveLevel: EvolutionQuestionSeed['cognitiveLevel'],
): EvolutionQuestionSeed {
  return {
    objectiveCode,
    stem,
    options,
    correctIndex,
    explanation,
    difficulty,
    cognitiveLevel,
  };
}

export const evolutionQuestions: EvolutionQuestionSeed[] = [
  question(
    'ORG-01',
    'Which research question is about the origin of life rather than the evolution of existing populations?',
    ['How did early chemistry produce the first replicating systems?', 'How did an allele become more common in a finch population?', 'Why do related species share homologous bones?', 'How does selection change a population over generations?'],
    0,
    'Origin-of-life research investigates possible chemical transitions before the first life-like systems. The other choices concern evolutionary change after life exists.',
    'easy',
    'UNDERSTANDING',
  ),
  question(
    'ORG-01',
    'In population genetics, which observation is a direct definition of evolution?',
    ['A single animal learns a new behaviour', 'An inherited allele changes in frequency across generations', 'A cell increases in size during growth', 'A population moves to a new habitat without reproduction'],
    1,
    'Population-genetic evolution is measured as a change in allele frequencies across generations.',
    'easy',
    'RECALL',
  ),
  question(
    'ORG-01',
    'Which statement best distinguishes ancient abiogenesis from spontaneous generation?',
    ['Abiogenesis concerns early-Earth chemistry; spontaneous generation claimed routine life formation under present conditions', 'Abiogenesis is natural selection; spontaneous generation is mutation', 'They are two names for the same modern laboratory process', 'Spontaneous generation concerns fossils; abiogenesis concerns genes'],
    0,
    'The historical spontaneous-generation claim concerned routine formation under current conditions. Abiogenesis refers to the much earlier origin of life from non-living chemistry.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'ORG-02',
    'What did the Miller-Urey experiment demonstrate most directly?',
    ['A living cell formed from gases', 'Some organic molecules can form under a tested set of simulated conditions', 'The exact composition of early Earth’s atmosphere is known', 'Natural selection produced the first organism'],
    1,
    'The experiment produced organic compounds from a proposed gas mixture and energy source; it did not create life or establish the exact early atmosphere.',
    'easy',
    'RECALL',
  ),
  question(
    'ORG-02',
    'Why is RNA considered in some origin-of-life hypotheses?',
    ['RNA is the only molecule found in fossils', 'Some RNA molecules can carry sequence information and catalyse reactions', 'RNA is always more stable than DNA', 'RNA spontaneously forms complete cells in water'],
    1,
    'Some RNA molecules have catalytic activity as well as sequence information, making them relevant to hypotheses about early replicating chemistry.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'ORG-02',
    'A student concludes that Miller-Urey proved the first cells formed in the same gas mixture used in the apparatus. What is the main flaw?',
    ['The experiment did not create living cells or verify the exact early atmosphere', 'The experiment tested only natural selection', 'The experiment used fossilized organisms', 'The experiment measured allele frequencies'],
    0,
    'The experiment supported the possibility of abiotic organic-molecule formation under its test conditions, not a complete or confirmed history of life’s origin.',
    'medium',
    'APPLICATION',
  ),
  question(
    'ORG-03',
    'Which statement about the origin of life is best supported by current scientific caution?',
    ['A complete pathway from early chemistry to the first cell is established', 'Several hypotheses are studied, but no complete pathway is established', 'Origin-of-life research ended after Miller-Urey', 'Biological evolution and origin-of-life research are identical'],
    1,
    'Research examines multiple possible chemical pathways, but a complete historical sequence has not been demonstrated.',
    'easy',
    'UNDERSTANDING',
  ),
  question(
    'ORG-03',
    'What is a protocell in origin-of-life research?',
    ['A modern cell with a nucleus', 'A model of a bounded chemical system that may help explain early life-like organization', 'A fossil of the first mammal', 'An organism produced by natural selection in a single generation'],
    1,
    'Protocells are simplified models of compartmentalized chemical systems, not fully modern cells.',
    'medium',
    'RECALL',
  ),
  question(
    'FOS-01',
    'In an undisturbed sequence of sedimentary rocks, where are older layers generally found?',
    ['Above younger layers', 'Below younger layers', 'Only at the surface', 'Their order cannot be inferred at all'],
    1,
    'By the principle of superposition, lower sedimentary layers are generally older when the sequence has not been overturned or disturbed.',
    'easy',
    'RECALL',
  ),
  question(
    'FOS-01',
    'A fossil occurs in a lower undisturbed layer than another fossil. What can be concluded from superposition?',
    ['The lower fossil is generally older', 'The lower fossil is always a direct ancestor', 'The upper fossil is genetically more complex', 'Both fossils lived at the same time'],
    0,
    'Superposition supports relative ordering of layers, not direct ancestry or a ranking of complexity.',
    'easy',
    'APPLICATION',
  ),
  question(
    'FOS-01',
    'A rock sequence is folded and overturned. Which interpretation is most appropriate?',
    ['Assume the original top-to-bottom order is unchanged', 'Check for geological disturbance before applying simple superposition', 'Conclude that all fossils are the same age', 'Use body size to determine which layer is older'],
    1,
    'Superposition applies to an undisturbed sequence; folding or overturning can change the present spatial order.',
    'medium',
    'APPLICATION',
  ),
  question(
    'FOS-02',
    'Which method estimates a numerical age using radioactive isotope decay?',
    ['Superposition', 'Radiometric dating', 'Anatomical comparison', 'Biogeography'],
    1,
    'Radiometric dating uses isotope decay and calibrated decay rates to estimate numerical ages.',
    'easy',
    'RECALL',
  ),
  question(
    'FOS-02',
    'What is the key difference between relative and radiometric dating?',
    ['Relative dating orders events; radiometric dating estimates numerical ages', 'Relative dating uses DNA; radiometric dating uses anatomy', 'Relative dating estimates exact years; radiometric dating only orders layers', 'They are identical methods with different names'],
    0,
    'Relative dating determines which event or layer is older; radiometric methods estimate ages from isotope measurements.',
    'easy',
    'UNDERSTANDING',
  ),
  question(
    'FOS-02',
    'A fossil has traits seen in both older and later groups. What does “transitional” mean here?',
    ['It must be the direct ancestor of every later species', 'It preserves a combination of traits useful for understanding evolutionary change', 'It is an organism halfway through its lifetime', 'It proves that evolution proceeds in a straight line'],
    1,
    'A transitional fossil documents a combination of traits; it need not be a direct ancestor of later groups.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'FOS-03',
    'Why are hard-bodied organisms often better represented in the fossil record than soft-bodied organisms?',
    ['Hard parts are more likely to preserve under many burial conditions', 'Soft-bodied organisms cannot evolve', 'Hard parts are always older', 'Only hard-bodied organisms lived in the past'],
    0,
    'Preservation conditions bias the record; hard structures are more likely to fossilize than many soft tissues.',
    'easy',
    'UNDERSTANDING',
  ),
  question(
    'FOS-03',
    'The fossil record is incomplete. Which explanation is most reasonable?',
    ['Fossilization and discovery are selective processes', 'Evolution leaves no physical evidence', 'All fossils dissolve at the same rate', 'Every ancient habitat has been excavated'],
    0,
    'Fossil formation, preservation, exposure and discovery are uneven, creating sampling biases.',
    'easy',
    'RECALL',
  ),
  question(
    'CMP-01',
    'The forelimbs of a whale, bat and human contain corresponding bones arranged in a shared pattern. This is evidence of:',
    ['Homology', 'Analogy only', 'Genetic drift', 'Spontaneous generation'],
    0,
    'The shared underlying bone pattern is homologous, even though the limbs perform different functions.',
    'easy',
    'APPLICATION',
  ),
  question(
    'CMP-01',
    'Bird wings and insect wings both enable flight but have very different structural origins. They are commonly treated as:',
    ['Analogous structures', 'Homologous limbs with identical bones', 'Vestigial organs', 'Evidence against selection'],
    0,
    'Similar functions can evolve independently; this is analogy rather than evidence of close ancestry by itself.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'CMP-01',
    'Two structures have the same basic arrangement of bones but different uses. Which interpretation is strongest?',
    ['They may be homologous and reflect common ancestry', 'They must have evolved independently because function differs', 'They prove that both organisms have identical lifestyles', 'They are necessarily vestigial'],
    0,
    'A shared underlying structural pattern supports homology even when functions have diverged.',
    'medium',
    'APPLICATION',
  ),
  question(
    'CMP-02',
    'A reduced anatomical feature still has a minor present-day function. Can it be vestigial?',
    ['Yes; vestigial features can retain or acquire functions', 'No; vestigial always means entirely useless', 'No; only fossils can be vestigial', 'Yes, but only if it is inherited from a parent during life'],
    0,
    'Vestigial refers to reduction or modification relative to ancestral form or function, not necessarily complete uselessness.',
    'easy',
    'UNDERSTANDING',
  ),
  question(
    'CMP-02',
    'Two species share many similar DNA sequences and also share homologous structures. What is the most supported inference?',
    ['The independent evidence supports a closer common ancestry', 'They must live in the same habitat', 'One modern species is necessarily the direct parent of the other', 'Their genes cannot have changed'],
    0,
    'Molecular and anatomical patterns can independently support relatedness, while not proving direct parentage.',
    'medium',
    'APPLICATION',
  ),
  question(
    'CMP-02',
    'Why should similarities in embryos not be described as a literal replay of adult ancestors?',
    ['Development reflects inherited processes but does not pass through adult ancestral forms', 'Embryos contain no inherited information', 'All species develop in exactly the same way', 'Embryonic evidence is unrelated to evolution'],
    0,
    'Developmental similarities can be evidence, but embryos do not literally reproduce the adult stages of their ancestors.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'CMP-03',
    'Island species resemble nearby mainland species but differ in traits suited to island conditions. Which evidence is especially relevant?',
    ['Biogeography combined with adaptation and common ancestry', 'Spontaneous generation', 'Only the current body size', 'The absence of all fossils'],
    0,
    'Geographic distribution and relatedness can explain why island species resemble nearby mainland groups while diverging.',
    'medium',
    'APPLICATION',
  ),
  question(
    'CMP-03',
    'A set of species shares nested patterns of anatomical and molecular traits. What do nested hierarchies support?',
    ['A branching pattern of common ancestry', 'A fixed ladder of increasing perfection', 'The claim that all traits have the same function', 'A single generation of change'],
    0,
    'Nested shared traits are expected when groups inherit features from successive common ancestors.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'CMP-03',
    'Which is the strongest overall evidence-based approach to evaluating a proposed relationship?',
    ['Check whether fossils, anatomy, molecules and distribution converge', 'Use one superficial similarity only', 'Assume organisms in the same habitat are closest relatives', 'Ignore evidence that disagrees'],
    0,
    'Independent evidence types that converge provide a stronger inference than a single ambiguous observation.',
    'easy',
    'APPLICATION',
  ),
  question(
    'LAM-01',
    'Which pair describes Lamarck’s classic mechanism?',
    ['Use and disuse; inheritance of acquired characteristics', 'Mutation and genetic drift', 'Gene flow and recombination', 'Natural selection and Hardy-Weinberg equilibrium'],
    0,
    'Lamarck proposed that use or disuse modified structures and that acquired modifications could be inherited.',
    'easy',
    'RECALL',
  ),
  question(
    'LAM-01',
    'In the classic Lamarckian account of giraffe necks, what was proposed?',
    ['Repeated stretching lengthened necks and the acquired change passed to offspring', 'A mutation appeared because giraffes needed it', 'Predators directly changed allele frequencies', 'Short-necked giraffes deliberately chose not to reproduce'],
    0,
    'The historical example invokes use and inheritance of an acquired modification; it is not the modern population-genetic explanation.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'LAM-01',
    'Which statement is a fair historical assessment of Lamarck?',
    ['He argued that species change, but his general mechanism is not the modern account', 'He discovered DNA and Mendelian inheritance', 'He proposed the modern synthesis', 'He showed that fossils cannot record change'],
    0,
    'Lamarck was important in arguing for species change, while the proposed inheritance of acquired characteristics is not the general modern mechanism.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'LAM-02',
    'An athlete builds muscle through training. Why is that muscle increase not automatically inherited by offspring?',
    ['The change usually does not alter heritable DNA in gametes', 'Muscles are never influenced by genes', 'Offspring inherit only learned behaviours', 'Natural selection prevents all variation'],
    0,
    'An acquired body change is not automatically transmitted genetically; inheritance depends on the heritable material passed to offspring.',
    'easy',
    'APPLICATION',
  ),
  question(
    'LAM-02',
    'Which case can contribute directly to genetic evolution in a population?',
    ['A heritable allele becomes more common over several generations', 'One individual learns a route during its life', 'A single animal loses a limb in an accident', 'A population changes colour temporarily under lighting'],
    0,
    'Evolutionary change requires inherited variation whose frequency changes across generations.',
    'easy',
    'UNDERSTANDING',
  ),
  question(
    'LAM-02',
    'A student claims that organisms develop traits because they need them. Which correction best fits modern evolutionary biology?',
    ['Variation arises without regard to future need; selection can change inherited variant frequencies', 'Every mutation is produced by natural selection', 'An individual intentionally changes its genes', 'Evolution stops whenever an environment changes'],
    0,
    'Mutations are not directed toward future needs; selection can favour existing heritable variants in a given environment.',
    'medium',
    'APPLICATION',
  ),
  question(
    'LAM-03',
    'Some epigenetic marks can persist across generations in particular conditions. What does this establish?',
    ['Specific cases of inherited regulation, not a universal inheritance of acquired body traits', 'That every acquired trait is inherited', 'That DNA sequence never matters', 'That natural selection cannot occur'],
    0,
    'Limited epigenetic inheritance is biologically important but does not validate Lamarck’s broad use-and-disuse mechanism.',
    'hard',
    'UNDERSTANDING',
  ),
  question(
    'LAM-03',
    'Which difference separates Lamarck’s historical mechanism from natural selection?',
    ['Lamarck emphasized acquired modifications; selection changes representation of heritable variation', 'Lamarck studied fossils; selection studies only rocks', 'Lamarck proposed mutation; selection proposed abiogenesis', 'There is no difference'],
    0,
    'Natural selection depends on inherited variation and differential reproduction, rather than a need directly producing an inherited change.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'DAR-01',
    'Which set of conditions is required for natural selection to cause inherited population change?',
    ['Variation, heritability and differential reproductive success', 'Identical individuals and no reproduction', 'Need, intention and use of an organ', 'Fossils, rocks and geographic isolation only'],
    0,
    'Selection can change a population when individuals vary, some variation is heritable, and reproductive success differs.',
    'easy',
    'RECALL',
  ),
  question(
    'DAR-01',
    'A heritable colour variant leaves more offspring in a particular habitat. What is expected over generations?',
    ['The variant may become more common in that population', 'Every individual changes colour during life', 'The variant disappears because it is selected', 'The population must become perfectly adapted'],
    0,
    'Higher reproductive contribution can increase the frequency of a heritable variant over generations.',
    'medium',
    'APPLICATION',
  ),
  question(
    'DAR-01',
    'A population has variation in beak depth, but beak depth is not heritable. Can selection on beak depth produce an inherited response?',
    ['Not through that non-heritable variation alone', 'Yes, because any survival difference is inherited', 'Yes, because needs create alleles', 'No, because selection never affects populations'],
    0,
    'An inherited response requires heritable variation; a survival difference alone does not transmit a non-heritable trait.',
    'hard',
    'APPLICATION',
  ),
  question(
    'DAR-02',
    'After a drought, birds with deeper beaks leave more offspring because hard seeds are common. What change is predicted?',
    ['The average inherited beak depth may increase in later generations', 'All birds deepen their beaks by exercising', 'The drought creates the exact needed mutation', 'Beak depth cannot change if food changes'],
    0,
    'If beak depth is heritable, greater reproductive success of deeper-beaked birds can shift the population distribution.',
    'medium',
    'APPLICATION',
  ),
  question(
    'DAR-02',
    'A trait improves survival but reduces the number of offspring so much that carriers leave fewer descendants. Which statement about fitness is best?',
    ['The trait may not increase in frequency because fitness includes reproductive contribution', 'The trait must increase because survival alone defines fitness', 'The trait is automatically dominant', 'The population stops evolving'],
    0,
    'Biological fitness concerns relative contribution to later generations; survival without reproduction is not enough.',
    'hard',
    'APPLICATION',
  ),
  question(
    'DAR-02',
    'A colour is advantageous in a dark habitat but disadvantageous in a pale habitat. What does this illustrate?',
    ['Fitness depends on environmental context', 'A trait has the same fitness in every environment', 'Adaptation is always permanent', 'Natural selection has a fixed goal'],
    0,
    'A variant’s effect on reproductive success depends on the environment and may change if conditions change.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'DAR-03',
    'Who experiences selection, and what evolves?',
    ['Individuals experience selection; populations evolve across generations', 'Populations experience selection; individuals evolve genetically in one lifetime', 'Only fossils experience selection', 'Neither individuals nor populations are affected'],
    0,
    'Selection acts through differences among individuals; inherited population composition changes over generations.',
    'easy',
    'RECALL',
  ),
  question(
    'DAR-03',
    'What is biological fitness in a natural-selection question?',
    ['Relative reproductive contribution in a specified environment', 'Physical strength measured without context', 'Age at death only', 'The number of traits an organism has'],
    0,
    'Fitness is defined by contribution of offspring to subsequent generations in a particular context.',
    'easy',
    'RECALL',
  ),
  question(
    'DAR-03',
    'Which statement about mutation and natural selection is most accurate?',
    ['Mutations are not directed toward need; selection can non-randomly favour heritable variants', 'Selection creates every useful mutation when needed', 'Mutations always improve fitness', 'Both mutation and selection are goal-directed'],
    0,
    'Mutation is not produced to meet future needs, while selection filters heritable variants through reproductive success.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'SYN-01',
    'A population has allele frequencies p = 0.7 and q = 0.3. Under Hardy-Weinberg assumptions, what is the expected heterozygote frequency?',
    ['0.09', '0.21', '0.42', '0.49'],
    2,
    'The heterozygote frequency is 2pq = 2 × 0.7 × 0.3 = 0.42.',
    'medium',
    'APPLICATION',
  ),
  question(
    'SYN-01',
    'For a two-allele locus in Hardy-Weinberg equilibrium, if q = 0.2, what is p?',
    ['0.2', '0.4', '0.8', '1.2'],
    2,
    'Allele frequencies satisfy p + q = 1, so p = 1 − 0.2 = 0.8.',
    'easy',
    'APPLICATION',
  ),
  question(
    'SYN-01',
    'If p = 0.6 and q = 0.4, what is the expected frequency of homozygous recessive individuals under Hardy-Weinberg assumptions?',
    ['0.16', '0.24', '0.36', '0.48'],
    0,
    'The homozygous recessive genotype frequency is q² = 0.4² = 0.16.',
    'medium',
    'APPLICATION',
  ),
  question(
    'SYN-02',
    'Which process introduces a new allele by changing a DNA sequence?',
    ['Mutation', 'Recombination alone', 'Gene flow only', 'Random mating'],
    0,
    'Mutation changes DNA sequence and is the ultimate source of new alleles.',
    'easy',
    'RECALL',
  ),
  question(
    'SYN-02',
    'Which force causes random allele-frequency changes that are proportionally stronger in small populations?',
    ['Genetic drift', 'Natural selection', 'Artificial selection only', 'Development'],
    0,
    'Drift is random sampling change, whose proportional effect is stronger in smaller populations.',
    'easy',
    'RECALL',
  ),
  question(
    'SYN-02',
    'Birds from one population migrate and reproduce in another. Which evolutionary force directly transfers alleles?',
    ['Gene flow', 'Genetic drift', 'Mutation only', 'Use and disuse'],
    0,
    'Movement of individuals or gametes that reproduce transfers alleles between populations; this is gene flow.',
    'medium',
    'APPLICATION',
  ),
  question(
    'SYN-03',
    'Which set lists assumptions of the simplest Hardy-Weinberg model?',
    ['Very large population, random mating, no mutation, no migration and no selection', 'Small population, non-random mating and strong selection', 'Mutation, migration and selection in every generation', 'Asexual reproduction and no alleles'],
    0,
    'The idealized model assumes a very large population, random mating, and no mutation, migration or selection.',
    'medium',
    'RECALL',
  ),
  question(
    'SYN-03',
    'Two populations become reproductively isolated and accumulate different heritable changes. What outcome may follow?',
    ['Speciation', 'Spontaneous generation', 'Immediate genetic identity', 'Loss of all mutation'],
    0,
    'Reproductive isolation can reduce gene flow; divergence may eventually contribute to the formation of separate species.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'SYN-03',
    'Which statement correctly compares genetic drift with natural selection?',
    ['Drift is random sampling change; selection is differential reproductive success', 'Drift always improves adaptation; selection is random', 'Both require organisms to choose traits', 'Neither can change allele frequencies'],
    0,
    'Drift changes frequencies through random sampling, whereas selection is associated with heritable differences in reproductive success.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'HUM-01',
    'What is the accepted relationship between humans and living chimpanzees?',
    ['Humans and chimpanzees share an extinct common ancestor', 'Humans descended from the chimpanzees alive today', 'Chimpanzees descended from modern humans', 'They have no evolutionary relationship'],
    0,
    'Humans did not descend from living chimpanzees; the two lineages share an extinct common ancestor.',
    'easy',
    'RECALL',
  ),
  question(
    'HUM-01',
    'Which evidence types can be used together to study human evolution?',
    ['Fossils, archaeological remains, anatomy and molecular evidence', 'Only modern language', 'Only body size', 'Only one living species'],
    0,
    'Human evolutionary history is reconstructed from multiple evidence types, including fossils, archaeology, anatomy and molecules.',
    'easy',
    'RECALL',
  ),
  question(
    'HUM-01',
    'The Smithsonian describes the human–chimpanzee common ancestor as living approximately within which interval?',
    ['8–6 million years ago', '800–600 million years ago', '80–60 thousand years ago', '8–6 thousand years ago'],
    0,
    'The Smithsonian Human Origins Program gives an approximate common-ancestor interval of 8–6 million years ago; estimates may be refined.',
    'medium',
    'RECALL',
  ),
  question(
    'HUM-02',
    'Which major human trait evolved earlier than many later traits such as substantial brain expansion?',
    ['Bipedalism', 'Agriculture', 'Written language', 'Modern cities'],
    0,
    'Bipedalism evolved millions of years before agriculture, cities and several later traits.',
    'easy',
    'UNDERSTANDING',
  ),
  question(
    'HUM-02',
    'The Smithsonian notes bipedalism evolved over four million years ago. Which inference follows?',
    ['Walking on two legs predates several later human traits', 'All human traits evolved at the same time', 'Bipedalism began after agriculture', 'The fossil record has no chronological value'],
    0,
    'The timeline supports a mosaic sequence: bipedalism appeared earlier than many later traits.',
    'medium',
    'APPLICATION',
  ),
  question(
    'HUM-02',
    'Different human traits appear at different times in the fossil record. This pattern is called:',
    ['Mosaic evolution', 'Spontaneous generation', 'Uniform inheritance of acquired traits', 'Hardy-Weinberg equilibrium'],
    0,
    'Mosaic evolution describes traits emerging at different times and rates rather than as one simultaneous package.',
    'easy',
    'RECALL',
  ),
  question(
    'HUM-03',
    'Which diagram best represents human evolution?',
    ['A branching tree with extinct side branches', 'A straight ladder from apes to humans', 'A circle with no shared ancestors', 'A chain where every fossil is a direct ancestor'],
    0,
    'Human evolution is branching; many hominin groups were side branches and left no living descendants.',
    'easy',
    'UNDERSTANDING',
  ),
  question(
    'HUM-03',
    'Why can relationships among early human fossils remain uncertain?',
    ['The fossil record is incomplete and species classification is debated', 'All fossils have identical DNA', 'Evolution has no branching patterns', 'Scientists never compare anatomical traits'],
    0,
    'Preservation is incomplete, and scientists may differ about how fossil species should be classified and related.',
    'medium',
    'UNDERSTANDING',
  ),
  question(
    'HUM-03',
    'What is a cautious statement about early human fossils from roughly 6–2 million years ago?',
    ['Known fossils from this interval come from Africa, while later dispersals occurred beyond Africa', 'They all came from every continent equally', 'They prove a straight-line ancestry', 'They are all fossils of modern Homo sapiens'],
    0,
    'The Smithsonian summary states that early human fossils from about 6–2 million years ago are from Africa; this does not imply a straight-line lineage.',
    'medium',
    'APPLICATION',
  ),
];

export function validateEvolutionContent(): void {
  const expectedCounts: Record<string, number> = {
    'origin-of-life': 8,
    'fossil-evidence': 8,
    'comparative-evidence': 9,
    lamarckism: 8,
    darwinism: 9,
    'modern-synthesis': 9,
    'human-evolution': 9,
  };
  const sectionByObjective = new Map(
    evolutionSections.flatMap((section) =>
      section.objectives.map((objective) => [objective.code, section.slug] as const),
    ),
  );
  const counts = new Map<string, number>();

  for (const item of evolutionQuestions) {
    const sectionSlug = sectionByObjective.get(item.objectiveCode);
    if (!sectionSlug) {
      throw new Error(`Evolution question objective ${item.objectiveCode} is missing.`);
    }
    if (
      item.options.length !== 4 ||
      new Set(item.options).size !== 4 ||
      item.correctIndex < 0 ||
      item.correctIndex > 3
    ) {
      throw new Error(`Evolution question has invalid options: ${item.stem}`);
    }
    counts.set(sectionSlug, (counts.get(sectionSlug) ?? 0) + 1);
  }

  if (evolutionQuestions.length !== 60) {
    throw new Error(`Evolution unit must contain 60 practice questions; found ${evolutionQuestions.length}.`);
  }
  for (const [sectionSlug, expected] of Object.entries(expectedCounts)) {
    const actual = counts.get(sectionSlug) ?? 0;
    if (actual !== expected) {
      throw new Error(
        `Evolution section ${sectionSlug} must contain ${expected} questions; found ${actual}.`,
      );
    }
  }
}
