/**
 * Example: Using Generated React Query Hooks for Learning
 * 
 * After running `yarn codegen` in libs/contracts, you'll have:
 * - useLearningDataQuery
 * - useSaveAttemptMutation
 * - useSetBookmarkMutation
 * - useSaveQuestionMutation
 * - useDeleteQuestionMutation
 */

'use client';

import { useState } from 'react';
// import { useLearningDataQuery, useSaveAttemptMutation } from '@sass-project/contracts/generated/react-query-hooks';

/**
 * Example Learning Question Component
 */
export function LearningQuestionExample() {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // AFTER CODEGEN: Uncomment
  /*
  const learningQuery = useLearningDataQuery();
  
  const saveAttemptMutation = useSaveAttemptMutation({
    onSuccess: () => {
      setShowExplanation(true);
      learningQuery.refetch(); // Update attempts history
    },
  });
  */

  // BEFORE CODEGEN: Mock data
  const learningQuery = {
    data: {
      learningData: {
        questions: [
          {
            id: '1',
            subject: 'Biology',
            chapter: 'Cell Structure',
            difficulty: 'medium',
            stem: 'What is the powerhouse of the cell?',
            options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi Apparatus'],
            correct_index: 2,
            explanation: 'Mitochondria produce ATP through cellular respiration.',
            visual_prompt: 'cell-diagram',
            provenance: 'textbook',
          },
        ],
        attempts: [],
        bookmarks: [],
        chapters: [],
        isAdmin: false,
      },
    },
    isLoading: false,
    error: null,
  };

  const handleSubmitAnswer = async (questionId: string, answerIndex: number) => {
    // AFTER CODEGEN: Uncomment
    /*
    await saveAttemptMutation.mutateAsync({
      questionId,
      selectedIndex: answerIndex,
    });
    */
    
    setShowExplanation(true);
    alert('Run yarn codegen first, then uncomment the hooks!');
  };

  if (learningQuery.isLoading) {
    return <div>Loading questions...</div>;
  }

  if (learningQuery.error) {
    return <div>Error loading questions</div>;
  }

  const question = learningQuery.data?.learningData.questions[0];
  if (!question) {
    return <div>No questions available</div>;
  }

  const isCorrect = selectedAnswer === question.correct_index;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-4">
        <span className="text-sm text-gray-600">
          {question.subject} • {question.chapter}
        </span>
        <span className={`ml-2 px-2 py-1 text-xs rounded ${
          question.difficulty === 'easy' ? 'bg-green-100' :
          question.difficulty === 'medium' ? 'bg-yellow-100' :
          'bg-red-100'
        }`}>
          {question.difficulty}
        </span>
      </div>

      <h2 className="text-xl font-semibold mb-6">{question.stem}</h2>

      <div className="space-y-3 mb-6">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => {
              setSelectedAnswer(index);
              handleSubmitAnswer(question.id, index);
            }}
            disabled={selectedAnswer !== null}
            className={`w-full p-4 text-left border-2 rounded-lg transition ${
              selectedAnswer === null
                ? 'hover:border-blue-500 cursor-pointer'
                : selectedAnswer === index
                ? isCorrect
                  ? 'border-green-500 bg-green-50'
                  : 'border-red-500 bg-red-50'
                : index === question.correct_index && showExplanation
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200'
            }`}
          >
            <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
            {option}
          </button>
        ))}
      </div>

      {showExplanation && (
        <div className={`p-4 rounded-lg ${isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
          <h3 className="font-semibold mb-2">
            {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
          </h3>
          <p className="text-gray-700">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
