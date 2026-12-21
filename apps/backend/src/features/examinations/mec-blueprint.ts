export type MecCognitiveLevel = 'RECALL' | 'UNDERSTANDING' | 'APPLICATION';

export type MecBlueprintAllocationInput = {
  syllabusNodeId: string;
  questionCount: number;
};

export type MecEligibleQuestion = {
  id: string;
  syllabusNodeId: string;
  cognitiveLevel: MecCognitiveLevel;
};

export type MecCognitivePercentages = Record<MecCognitiveLevel, number>;

export type MecSelectedQuestion = MecEligibleQuestion;

const cognitiveLevels: MecCognitiveLevel[] = [
  'RECALL',
  'UNDERSTANDING',
  'APPLICATION',
];

type FlowEdge = {
  to: number;
  reverseIndex: number;
  capacity: number;
  initialCapacity: number;
};

function addEdge(graph: FlowEdge[][], from: number, to: number, capacity: number) {
  const forward: FlowEdge = {
    to,
    reverseIndex: graph[to].length,
    capacity,
    initialCapacity: capacity,
  };
  const reverse: FlowEdge = {
    to: from,
    reverseIndex: graph[from].length,
    capacity: 0,
    initialCapacity: 0,
  };
  graph[from].push(forward);
  graph[to].push(reverse);
}

function getCognitiveQuotas(
  totalQuestions: number,
  percentages: MecCognitivePercentages,
): Record<MecCognitiveLevel, number> {
  const percentageTotal = cognitiveLevels.reduce(
    (total, level) => total + percentages[level],
    0,
  );
  if (
    !Number.isInteger(totalQuestions) ||
    totalQuestions < 1 ||
    percentageTotal !== 100 ||
    cognitiveLevels.some(
      (level) =>
        !Number.isInteger(percentages[level]) ||
        percentages[level] < 0 ||
        percentages[level] > 100,
    )
  ) {
    throw new Error('The MEC cognitive-level allocation must total 100%.');
  }

  const rawQuotas = cognitiveLevels.map((level) => ({
    level,
    exact: (totalQuestions * percentages[level]) / 100,
  }));
  const quotas = Object.fromEntries(
    rawQuotas.map(({ level, exact }) => [level, Math.floor(exact)]),
  ) as Record<MecCognitiveLevel, number>;
  let remaining =
    totalQuestions -
    cognitiveLevels.reduce((total, level) => total + quotas[level], 0);

  rawQuotas
    .sort((left, right) => right.exact % 1 - (left.exact % 1))
    .some(({ level }) => {
      if (remaining === 0) return true;
      quotas[level] += 1;
      remaining -= 1;
      return false;
    });

  return quotas;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function selectMecBlueprintQuestions(
  allocations: MecBlueprintAllocationInput[],
  candidates: MecEligibleQuestion[],
  percentages: MecCognitivePercentages,
  random: () => number = Math.random,
): MecSelectedQuestion[] {
  if (
    allocations.length === 0 ||
    allocations.some(
      ({ questionCount }) =>
        !Number.isInteger(questionCount) || questionCount < 1,
    )
  ) {
    throw new Error('The MEC blueprint has invalid topic allocations.');
  }

  const totalQuestions = allocations.reduce(
    (total, allocation) => total + allocation.questionCount,
    0,
  );
  const quotas = getCognitiveQuotas(totalQuestions, percentages);
  const allocationIndex = new Map(
    allocations.map(({ syllabusNodeId }, index) => [syllabusNodeId, index]),
  );
  const cells = allocations.map(() =>
    cognitiveLevels.map(() => [] as MecEligibleQuestion[]),
  );
  const seenQuestionIds = new Set<string>();

  for (const candidate of candidates) {
    const rowIndex = allocationIndex.get(candidate.syllabusNodeId);
    const columnIndex = cognitiveLevels.indexOf(candidate.cognitiveLevel);
    if (
      rowIndex === undefined ||
      columnIndex < 0 ||
      seenQuestionIds.has(candidate.id)
    ) {
      continue;
    }
    seenQuestionIds.add(candidate.id);
    cells[rowIndex][columnIndex].push(candidate);
  }

  const source = 0;
  const allocationStart = 1;
  const cognitiveStart = allocationStart + allocations.length;
  const sink = cognitiveStart + cognitiveLevels.length;
  const graph = Array.from({ length: sink + 1 }, () => [] as FlowEdge[]);

  allocations.forEach((allocation, rowIndex) => {
    const allocationNode = allocationStart + rowIndex;
    addEdge(graph, source, allocationNode, allocation.questionCount);
    cognitiveLevels.forEach((_level, columnIndex) => {
      addEdge(
        graph,
        allocationNode,
        cognitiveStart + columnIndex,
        cells[rowIndex][columnIndex].length,
      );
    });
  });
  cognitiveLevels.forEach((level, columnIndex) => {
    addEdge(graph, cognitiveStart + columnIndex, sink, quotas[level]);
  });

  let flow = 0;
  while (true) {
    const parents = Array.from({ length: graph.length }, () => ({
      node: -1,
      edgeIndex: -1,
    }));
    const queue = [source];
    parents[source].node = source;

    for (let queueIndex = 0; queueIndex < queue.length; queueIndex += 1) {
      const current = queue[queueIndex];
      for (let edgeIndex = 0; edgeIndex < graph[current].length; edgeIndex += 1) {
        const edge = graph[current][edgeIndex];
        if (edge.capacity <= 0 || parents[edge.to].node !== -1) continue;
        parents[edge.to] = { node: current, edgeIndex };
        queue.push(edge.to);
        if (edge.to === sink) break;
      }
      if (parents[sink].node !== -1) break;
    }

    if (parents[sink].node === -1) break;
    let pathCapacity = Number.MAX_SAFE_INTEGER;
    for (let node = sink; node !== source; node = parents[node].node) {
      const parent = parents[node];
      pathCapacity = Math.min(
        pathCapacity,
        graph[parent.node][parent.edgeIndex].capacity,
      );
    }
    for (let node = sink; node !== source; node = parents[node].node) {
      const parent = parents[node];
      const edge = graph[parent.node][parent.edgeIndex];
      edge.capacity -= pathCapacity;
      graph[node][edge.reverseIndex].capacity += pathCapacity;
    }
    flow += pathCapacity;
  }

  if (flow !== totalQuestions) {
    throw new Error(
      `The Group I blueprint needs ${totalQuestions} approved, mapped questions across its topic and cognitive allocations; the available bank cannot satisfy that blueprint.`,
    );
  }

  const selected: MecEligibleQuestion[] = [];
  allocations.forEach((allocation, rowIndex) => {
    cognitiveLevels.forEach((level, columnIndex) => {
      const allocationNode = allocationStart + rowIndex;
      const cognitiveNode = cognitiveStart + columnIndex;
      const edge = graph[allocationNode].find(
        (candidate) => candidate.to === cognitiveNode,
      );
      if (!edge) return;
      const selectedCount = edge.initialCapacity - edge.capacity;
      selected.push(
        ...shuffle(cells[rowIndex][columnIndex], random).slice(0, selectedCount),
      );
    });
  });

  return shuffle(selected, random);
}

export function calculateMecScore(
  correctCount: number,
  incorrectCount: number,
  unansweredCount: number,
  marks: { correct: number; incorrect: number; unanswered: number },
): number {
  const counts = [correctCount, incorrectCount, unansweredCount];
  if (
    counts.some((count) => !Number.isInteger(count) || count < 0) ||
    ![marks.correct, marks.incorrect, marks.unanswered].every(Number.isFinite)
  ) {
    throw new Error('MEC exam score inputs must be valid counts and marks.');
  }
  const rawScore =
    correctCount * marks.correct +
    incorrectCount * marks.incorrect +
    unansweredCount * marks.unanswered;
  return Math.round((rawScore + Number.EPSILON) * 100) / 100;
}
