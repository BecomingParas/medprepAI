export const learningTypeDefs = `#graphql
  type LearningQuestion {
    id: ID!
    subject: String!
    chapter: String!
    difficulty: String!
    stem: String!
    options: [String!]!
    correct_index: Int
    explanation: String
    is_archived: Boolean!
    image_url: String
    provenance: String!
    source_title: String
    source_url: String
    source_year: Int
    source_notes: String
    source_exam: String
    source_set: String
    source_question_number: String
    source_origin: String
    cognitive_level: String
    review_status: String!
    mec_topic_code: String
    visual_prompt: String!
  }

  type LearningAttempt {
    question_id: ID
    is_correct: Boolean!
    created_at: String!
    subject: String
    chapter: String
    question_stem: String
    question: LearningQuestion
  }

  type AttemptHistoryPage {
    attempts: [LearningAttempt!]!
    hasMore: Boolean!
  }

  type AnswerFeedback {
    is_correct: Boolean!
    correct_index: Int!
    explanation: String!
  }

  type LearningBookmark {
    question_id: ID!
  }

  type LearningChapter {
    id: ID!
    subject: String!
    name: String!
    overview: String!
  }

  type LearningData {
    questions: [LearningQuestion!]!
    attempts: [LearningAttempt!]!
    attemptsTruncated: Boolean!
    bookmarks: [LearningBookmark!]!
    chapters: [LearningChapter!]!
    isAdmin: Boolean!
    canManageUsers: Boolean!
    roleKeys: [String!]!
    permissions: [String!]!
    dailyQuestionGoal: Int!
  }

  type AccuracySummary {
    name: String!
    attempts: Int!
    correct: Int!
    accuracy: Int!
  }

  type ChapterAccuracySummary {
    subject: String!
    chapter: String!
    attempts: Int!
    correct: Int!
    accuracy: Int!
    mastered: Boolean!
  }

  type MecTopicAccuracySummary {
    topicCode: String!
    attempts: Int!
    correct: Int!
    accuracy: Int!
  }

  type CognitiveLevelAccuracySummary {
    level: String!
    attempts: Int!
    correct: Int!
    accuracy: Int!
  }

  type DailyAccuracySummary {
    date: String!
    attempts: Int!
    correct: Int!
    accuracy: Int!
  }

  type CourseProgressSummary {
    courseId: ID!
    title: String!
    slug: String!
    completedLessons: Int!
    totalLessons: Int!
    completion: Int!
  }

  type MockExamHistorySummary {
    id: ID!
    title: String!
    score: Int
    scoreValue: Float!
    blueprintCode: String
    totalQuestions: Int!
    startedAt: String!
    submittedAt: String
    timeSpentMs: Int
  }

  type DashboardAnalytics {
    totalQuestionsAttempted: Int!
    correctAnswers: Int!
    overallAccuracy: Int
    subjectAccuracy: [AccuracySummary!]!
    chapterAccuracy: [ChapterAccuracySummary!]!
    mecTopicAccuracy: [MecTopicAccuracySummary!]!
    cognitiveLevelAccuracy: [CognitiveLevelAccuracySummary!]!
    chaptersMastered: Int!
    dailyQuestionGoal: Int!
    dailyQuestionsCompleted: Int!
    dailyCorrectAnswers: Int!
    dailyAccuracy: Int
    studyStreak: Int!
    studyTimeMs: Int!
    dailyTrend: [DailyAccuracySummary!]!
    recentActivity: [LearningAttempt!]!
    bookmarkedQuestionCount: Int!
    enrollments: [CourseProgressSummary!]!
    mockExams: [MockExamHistorySummary!]!
  }

  type StudySessionState {
    id: ID!
    startedAt: String!
    durationMs: Int!
  }

  type MockExamQuestionView {
    id: ID!
    questionId: ID
    subject: String!
    chapter: String!
    stem: String!
    options: [String!]!
  }

  type StartedMockExam {
    attemptId: ID!
    examId: ID!
    title: String!
    durationSeconds: Int!
    startedAt: String!
    blueprintCode: String
    syllabusRevisionCode: String
    correctMark: Float
    incorrectMark: Float
    unansweredMark: Float
    recallPercent: Int
    understandingPercent: Int
    applicationPercent: Int
    questions: [MockExamQuestionView!]!
  }

  input MockExamAnswerInput {
    examQuestionId: ID!
    selectedIndex: Int!
  }

  type MockExamAnswerResult {
    examQuestionId: ID!
    questionId: ID
    selectedIndex: Int
    isCorrect: Boolean
    correctIndex: Int!
    explanation: String!
  }

  type MockExamResult {
    attemptId: ID!
    score: Int!
    scoreValue: Float!
    correctCount: Int!
    incorrectCount: Int!
    unansweredCount: Int!
    totalQuestions: Int!
    submittedAt: String!
    timeSpentMs: Int
    questions: [MockExamAnswerResult!]!
  }

  enum StudySessionKind {
    LEARNING
    PRACTICE
    LESSON
    MOCK_EXAM
  }

  type CourseCurriculum {
    id : ID!
    title : String!
    modules: [CourseCurriculumModule!]!
  }
  type CourseCurriculumModule {
    id: ID!
    title: String!
    lessons: [CourseCurriculumLesson!]!
  }
  type CourseCurriculumLesson {
    id: ID!
    title: String!
    description: String
    content: String
    isPublished: Boolean!
  }

  type CatalogProgram {
    id: ID!
    name: String!
    slug: String!
    description: String!
    category: String!
    image: String!
    position: Int!
    isPublished: Boolean!
  }

  type EntranceSyllabusTopic {
    name: String!
    questions: Int
    coverage: String!
  }

  type EntranceSyllabusSubject {
    name: String!
    questions: Int!
    color: String!
    topics: [EntranceSyllabusTopic!]!
  }

  type EntranceSyllabusGroup {
    id: ID!
    groupNumber: Int!
    title: String!
    programs: String!
    description: String!
    image: String!
    subjects: [EntranceSyllabusSubject!]!
    position: Int!
    isPublished: Boolean!
  }

  type MecSyllabusNodeView {
    nodeCode: String!
    type: String!
    name: String!
    summary: String!
    questionCount: Int
    parentCode: String
    position: Int!
  }

  type MecLearningTopic {
    id: ID!
    name: String!
    slug: String!
    chapter: String!
    questionChapterAliases: [String!]!
    description: String!
    subject: String!
    subjectSlug: String!
    unitSlug: String!
    questionSubject: String!
    questionSubjectAliases: [String!]!
  }

  type MecLearningUnit {
    id: ID!
    slug: String!
    name: String!
    questions: Int
    coverage: String!
    topics: [MecLearningTopic!]!
  }

  enum MecLearningContentStatus {
    DRAFT
    IN_REVIEW
    PUBLISHED
  }

  enum MecLearningResourceType {
    FIGURE
    REFERENCE
    EXTERNAL_LINK
  }

  type MecLearningModule {
    id: ID!
    title: String!
    introduction: String!
    status: MecLearningContentStatus!
    reviewNotes: String
    sections: [MecLearningSection!]!
    resources: [MecLearningResource!]!
  }

  type MecLearningSection {
    id: ID!
    slug: String!
    title: String!
    definition: String!
    studyNotes: String!
    examFocus: String!
    commonMisconceptions: String!
    position: Int!
    objectives: [MecLearningObjective!]!
    resources: [MecLearningResource!]!
    comparisonTables: [MecLearningComparisonTable!]!
    flashcards: [MecLearningFlashcard!]!
    state: MecLearningSectionState
  }

  type MecLearningObjective {
    id: ID!
    code: String!
    statement: String!
    position: Int!
    questions: [LearningQuestion!]!
  }

  type MecLearningResource {
    id: ID!
    type: MecLearningResourceType!
    title: String!
    url: String
    citation: String
    caption: String
    altText: String
    attribution: String
    license: String
    isVerified: Boolean!
    position: Int!
  }

  type MecLearningComparisonTable {
    id: ID!
    title: String!
    leftHeading: String!
    rightHeading: String!
    rows: [MecLearningComparisonTableRow!]!
  }

  type MecLearningComparisonTableRow {
    id: ID!
    criterion: String!
    leftValue: String!
    rightValue: String!
    position: Int!
  }

  type MecLearningFlashcard {
    id: ID!
    front: String!
    back: String!
    position: Int!
  }

  type MecLearningSectionState {
    isBookmarked: Boolean!
    isCompleted: Boolean!
    completedAt: String
    note: String
    lastAccessedAt: String!
  }

  input MecLearningSectionInput {
    id: ID!
    title: String!
    definition: String!
    studyNotes: String!
    examFocus: String!
    commonMisconceptions: String!
  }

  type MecLearningSubject {
    id: String!
    slug: String!
    name: String!
    questions: Int!
    sections: [MecLearningUnit!]!
  }

  type MecGroupISyllabus {
    revisionCode: String!
    authority: String!
    title: String!
    revisionLabel: String!
    effectiveDate: String!
    questionCount: Int!
    durationSeconds: Int!
    correctMark: Float!
    incorrectMark: Float!
    unansweredMark: Float!
    recallPercent: Int!
    understandingPercent: Int!
    applicationPercent: Int!
    nodes: [MecSyllabusNodeView!]!
  }

  input QuestionInput {
    id: ID
    subject: String!
    chapter: String!
    difficulty: String!
    stem: String!
    options: [String!]!
    correct_index: Int!
    explanation: String!
    visual_prompt: String
    provenance: String!
    source_title: String
    source_url: String
    source_year: Int
    source_notes: String
    source_exam: String
    source_set: String
    source_question_number: String
    source_origin: String
    cognitive_level: String
    review_status: String
    mec_topic_code: String
  }

  input ChapterInput {
    id: ID
    subject: String!
    name: String!
    overview: String!
  }
  
  input CourseLessonInput {
    id : ID!
    title : String!
    description: String
    content: String!
    isPublished: Boolean!
  }

  input CatalogProgramInput {
    id: ID
    name: String!
    slug: String!
    description: String!
    category: String!
    image: String!
    position: Int!
    isPublished: Boolean!
  }

  input EntranceSyllabusTopicInput {
    name: String!
    questions: Int
    coverage: String!
  }

  input EntranceSyllabusSubjectInput {
    name: String!
    questions: Int!
    color: String!
    topics: [EntranceSyllabusTopicInput!]!
  }

  input EntranceSyllabusGroupInput {
    id: ID
    groupNumber: Int!
    title: String!
    programs: String!
    description: String!
    image: String!
    subjects: [EntranceSyllabusSubjectInput!]!
    position: Int!
    isPublished: Boolean!
  }

  type AdminOverview {
    totalStudents: Int!
    activeStudents: Int!
    totalTeachers: Int!
    totalCourses: Int!
    publishedCourses: Int!
    totalQuestions: Int!
    totalExams: Int!
    publishedExams: Int!
    totalEnrollments: Int!
    totalRevenue: Float!
    studentRegistrations: [StudentRegistrationDay!]!
  }

  type StudentRegistrationDay {
    date: String!
    registrations: Int!
  }

  type AdminUser {
    id: ID!
    name: String!
    email: String!
    role: String!
    createdAt: DateTime!
    courseCount: Int!
    enrollmentCount: Int!
    attemptCount: Int!
  }

  type AdminUserPage {
    users: [AdminUser!]!
    total: Int!
  }

  extend type Query {
    adminOverview(range: String!): AdminOverview!
    adminUsers(role: String!, search: String, limit: Int!, offset: Int!): AdminUserPage!
    learningData: LearningData!
    attemptHistory(limit: Int!, offset: Int!): AttemptHistoryPage!
    questionFeedback(questionId: ID!): AnswerFeedback
    dashboardAnalytics(range: String, timeZone: String): DashboardAnalytics!
    courseCurriculum(slug: String!): CourseCurriculum
    adminCourseCurriculum(slug: String!): CourseCurriculum
    catalogProgram(slug: String!): CatalogProgram
    catalogPrograms: [CatalogProgram!]!
    adminCatalogPrograms: [CatalogProgram!]!
    entranceSyllabusGroups: [EntranceSyllabusGroup!]!
    adminEntranceSyllabusGroups: [EntranceSyllabusGroup!]!
    mecGroupISyllabus: MecGroupISyllabus
    mecLearningSyllabus: [MecLearningSubject!]!
    mecLearningModule(unitNodeCode: String!): MecLearningModule
    adminMecLearningModule(unitNodeCode: String!): MecLearningModule
  }

  extend type Mutation {
    saveAttempt(questionId: ID!, selectedIndex: Int!): Boolean!
    submitPracticeAnswer(questionId: ID!, selectedIndex: Int!, timeSpentMs: Int): AnswerFeedback!
    archiveQuestion(id: ID!, archived: Boolean!): Boolean!
    startStudySession(sessionType: StudySessionKind): StudySessionState!
    touchStudySession(sessionId: ID!): StudySessionState!
    endStudySession(sessionId: ID!): Boolean!
    startMockExam(questionCount: Int!): StartedMockExam!
    startMecGroupIMockExam: StartedMockExam!
    submitMockExam(attemptId: ID!, answers: [MockExamAnswerInput!]!): MockExamResult!
    setDailyQuestionGoal(target: Int!): Boolean!
    setBookmark(questionId: ID!, saved: Boolean!): Boolean!
    saveQuestion(input: QuestionInput!): Boolean!
    deleteQuestion(id: ID!): Boolean!
    saveChapter(input: ChapterInput!): Boolean!
    deleteChapter(id: ID!): Boolean!
    saveCourseLesson(input: CourseLessonInput!): Boolean!
    saveCatalogProgram(input: CatalogProgramInput!): Boolean!
    deleteCatalogProgram(id: ID!): Boolean!
    saveEntranceSyllabusGroup(input: EntranceSyllabusGroupInput!): Boolean!
    deleteEntranceSyllabusGroup(id: ID!): Boolean!
    saveMecLearningSection(input: MecLearningSectionInput!): Boolean!
    setMecLearningModuleStatus(unitNodeCode: String!, status: MecLearningContentStatus!): Boolean!
    setMecLearningSectionState(sectionId: ID!, isBookmarked: Boolean, isCompleted: Boolean, note: String): MecLearningSectionState!
  }
`;

export const LEARNING_DATA_QUERY = `query LearningData {
  learningData {
    questions {
      id subject chapter difficulty stem options correct_index explanation image_url is_archived
      provenance source_title source_url source_year source_notes visual_prompt
      source_exam source_set source_question_number source_origin cognitive_level review_status mec_topic_code
    }
    attempts {
      question_id is_correct created_at subject chapter question_stem
      question {
        id subject chapter stem
      }
    }
    attemptsTruncated
    bookmarks { question_id }
    chapters { id subject name overview }
    isAdmin
    canManageUsers
    roleKeys
    permissions
    dailyQuestionGoal
  }
}`;

export const DASHBOARD_ANALYTICS_QUERY = `query DashboardAnalytics($range: String, $timeZone: String) {
  dashboardAnalytics(range: $range, timeZone: $timeZone) {
    totalQuestionsAttempted correctAnswers overallAccuracy chaptersMastered
    dailyQuestionGoal dailyQuestionsCompleted dailyCorrectAnswers dailyAccuracy
    studyStreak studyTimeMs bookmarkedQuestionCount
    subjectAccuracy { name attempts correct accuracy }
    chapterAccuracy { subject chapter attempts correct accuracy mastered }
    mecTopicAccuracy { topicCode attempts correct accuracy }
    cognitiveLevelAccuracy { level attempts correct accuracy }
    dailyTrend { date attempts correct accuracy }
    recentActivity {
      question_id is_correct created_at subject chapter question_stem
      question { id subject chapter stem }
    }
    enrollments { courseId title slug completedLessons totalLessons completion }
    mockExams { id title score scoreValue blueprintCode totalQuestions startedAt submittedAt timeSpentMs }
  }
}`;

export const SUBMIT_PRACTICE_ANSWER_MUTATION = `mutation SubmitPracticeAnswer($questionId: ID!, $selectedIndex: Int!, $timeSpentMs: Int) {
  submitPracticeAnswer(questionId: $questionId, selectedIndex: $selectedIndex, timeSpentMs: $timeSpentMs) {
    is_correct correct_index explanation
  }
}`;

export const QUESTION_FEEDBACK_QUERY = `query QuestionFeedback($questionId: ID!) {
  questionFeedback(questionId: $questionId) {
    is_correct correct_index explanation
  }
}`;

export const ATTEMPT_HISTORY_QUERY = `query AttemptHistory($limit: Int!, $offset: Int!) {
  attemptHistory(limit: $limit, offset: $offset) {
    hasMore
    attempts {
      question_id is_correct created_at subject chapter question_stem
      question { id subject chapter stem }
    }
  }
}`;

export const ARCHIVE_QUESTION_MUTATION = `mutation ArchiveQuestion($id: ID!, $archived: Boolean!) {
  archiveQuestion(id: $id, archived: $archived)
}`;

export const START_STUDY_SESSION_MUTATION = `mutation StartStudySession($sessionType: StudySessionKind) {
  startStudySession(sessionType: $sessionType) { id startedAt durationMs }
}`;

export const TOUCH_STUDY_SESSION_MUTATION = `mutation TouchStudySession($sessionId: ID!) {
  touchStudySession(sessionId: $sessionId) { id startedAt durationMs }
}`;

export const END_STUDY_SESSION_MUTATION = `mutation EndStudySession($sessionId: ID!) {
  endStudySession(sessionId: $sessionId)
}`;

export const START_MOCK_EXAM_MUTATION = `mutation StartMockExam($questionCount: Int!) {
  startMockExam(questionCount: $questionCount) {
    attemptId examId title durationSeconds startedAt blueprintCode syllabusRevisionCode
    correctMark incorrectMark unansweredMark recallPercent understandingPercent applicationPercent
    questions { id questionId subject chapter stem options }
  }
}`;

export const START_MEC_GROUP_I_MOCK_EXAM_MUTATION = `mutation StartMecGroupIMockExam {
  startMecGroupIMockExam {
    attemptId examId title durationSeconds startedAt blueprintCode syllabusRevisionCode
    correctMark incorrectMark unansweredMark recallPercent understandingPercent applicationPercent
    questions { id questionId subject chapter stem options }
  }
}`;

export const MEC_GROUP_I_SYLLABUS_QUERY = `query MecGroupISyllabus {
  mecGroupISyllabus {
    revisionCode authority title revisionLabel effectiveDate
    questionCount durationSeconds correctMark incorrectMark unansweredMark
    recallPercent understandingPercent applicationPercent
    nodes { nodeCode type name summary questionCount parentCode position }
  }
}`;

export const MEC_LEARNING_SYLLABUS_QUERY = `query MecLearningSyllabus {
  mecLearningSyllabus {
    id slug name questions
    sections {
      id slug name questions coverage
      topics {
        id name slug chapter questionChapterAliases description
        subject subjectSlug unitSlug questionSubject questionSubjectAliases
      }
    }
  }
}`;

const MEC_LEARNING_MODULE_FIELDS = `
  id title introduction status reviewNotes
  sections {
    id slug title definition studyNotes examFocus commonMisconceptions position
    objectives {
      id code statement position
      questions {
        id subject chapter difficulty stem options correct_index explanation image_url
        provenance source_title source_url source_year source_notes source_exam
        source_set source_question_number source_origin cognitive_level review_status
        mec_topic_code visual_prompt is_archived
      }
    }
    resources {
      id type title url citation caption altText attribution license isVerified position
    }
    comparisonTables {
      id title leftHeading rightHeading
      rows { id criterion leftValue rightValue position }
    }
    flashcards { id front back position }
    state { isBookmarked isCompleted completedAt note lastAccessedAt }
  }
  resources {
    id type title url citation caption altText attribution license isVerified position
  }
`;

export const MEC_LEARNING_MODULE_QUERY = `query MecLearningModule($unitNodeCode: String!) {
  mecLearningModule(unitNodeCode: $unitNodeCode) {
    ${MEC_LEARNING_MODULE_FIELDS}
  }
}`;

export const ADMIN_MEC_LEARNING_MODULE_QUERY = `query AdminMecLearningModule($unitNodeCode: String!) {
  adminMecLearningModule(unitNodeCode: $unitNodeCode) {
    ${MEC_LEARNING_MODULE_FIELDS}
  }
}`;

export const SAVE_MEC_LEARNING_SECTION_MUTATION = `mutation SaveMecLearningSection($input: MecLearningSectionInput!) {
  saveMecLearningSection(input: $input)
}`;

export const SET_MEC_LEARNING_MODULE_STATUS_MUTATION = `mutation SetMecLearningModuleStatus($unitNodeCode: String!, $status: MecLearningContentStatus!) {
  setMecLearningModuleStatus(unitNodeCode: $unitNodeCode, status: $status)
}`;

export const SET_MEC_LEARNING_SECTION_STATE_MUTATION = `mutation SetMecLearningSectionState($sectionId: ID!, $isBookmarked: Boolean, $isCompleted: Boolean, $note: String) {
  setMecLearningSectionState(sectionId: $sectionId, isBookmarked: $isBookmarked, isCompleted: $isCompleted, note: $note) {
    isBookmarked isCompleted completedAt note lastAccessedAt
  }
}`;

export const SUBMIT_MOCK_EXAM_MUTATION = `mutation SubmitMockExam($attemptId: ID!, $answers: [MockExamAnswerInput!]!) {
  submitMockExam(attemptId: $attemptId, answers: $answers) {
    attemptId score scoreValue correctCount incorrectCount unansweredCount totalQuestions submittedAt timeSpentMs
    questions { examQuestionId questionId selectedIndex isCorrect correctIndex explanation }
  }
}`;

export const SAVE_ATTEMPT_MUTATION = `mutation SaveAttempt($questionId: ID!, $selectedIndex: Int!) {
  saveAttempt(questionId: $questionId, selectedIndex: $selectedIndex)
}`;

export const SET_DAILY_QUESTION_GOAL_MUTATION = `mutation SetDailyQuestionGoal($target: Int!) {
  setDailyQuestionGoal(target: $target)
}`;

export const SET_BOOKMARK_MUTATION = `mutation SetBookmark($questionId: ID!, $saved: Boolean!) {
  setBookmark(questionId: $questionId, saved: $saved)
}`;

export const SAVE_QUESTION_MUTATION = `mutation SaveQuestion($input: QuestionInput!) {
  saveQuestion(input: $input)
}`;

export const DELETE_QUESTION_MUTATION = `mutation DeleteQuestion($id: ID!) {
  deleteQuestion(id: $id)
}`;

export const SAVE_CHAPTER_MUTATION = `mutation SaveChapter($input: ChapterInput!) {
  saveChapter(input: $input)
}`;

export const DELETE_CHAPTER_MUTATION = `mutation DeleteChapter($id: ID!) {
  deleteChapter(id: $id)
}`;

export const COURSE_CURRICULUM_QUERY = `query CourseCurriculum($slug: String!) {
        courseCurriculum (slug: $slug){
        title
        modules {
              id title
              lessons {
                   
                  id 
                  title
                  description
                  content
                  isPublished
                  }}}}`;

export const ADMIN_COURSE_CURRICULUM_QUERY = `query AdminCourseCurriculum ($slug: String!){
          adminCourseCurriculum(slug: $slug){
          
          title 
          modules {
              id title
              lessons {
                  id  
                  title 
                  description
                  content
                  isPublished
                  }}}}`;
export const SAVE_COURSE_LESSON_MUTATION = `mutation SaveCourseLesson($input: CourseLessonInput!){
          saveCourseLesson(input: $input)}`;

export const CATALOG_PROGRAMS_QUERY = `query CatalogPrograms {
  catalogPrograms {
    id name slug description category image position isPublished
  }
}`;

export const CATALOG_PROGRAM_QUERY = `query CatalogProgram($slug: String!) {
  catalogProgram(slug: $slug) {
    id name slug description category image position isPublished
  }
}`;

export const ADMIN_CATALOG_PROGRAMS_QUERY = `query AdminCatalogPrograms {
  adminCatalogPrograms {
    id name slug description category image position isPublished
  }
}`;

export const ENTRANCE_SYLLABUS_GROUPS_QUERY = `query EntranceSyllabusGroups {
  entranceSyllabusGroups {
    id groupNumber title programs description image position isPublished
    subjects {
      name questions color
      topics { name questions coverage }
    }
  }
}`;

export const ADMIN_ENTRANCE_SYLLABUS_GROUPS_QUERY = `query AdminEntranceSyllabusGroups {
  adminEntranceSyllabusGroups {
    id groupNumber title programs description image position isPublished
    subjects {
      name questions color
      topics { name questions coverage }
    }
  }
}`;

export const ADMIN_OVERVIEW_QUERY = `query AdminOverview($range: String!) {
  adminOverview(range: $range) {
    totalStudents
    activeStudents
    totalTeachers
    totalCourses
    publishedCourses
    totalQuestions
    totalExams
    publishedExams
    totalEnrollments
    totalRevenue
    studentRegistrations {
      date
      registrations
    }
  }
}`;

export const ADMIN_USERS_QUERY = `query AdminUsers($role: String!, $search: String, $limit: Int!, $offset: Int!) {
  adminUsers(role: $role, search: $search, limit: $limit, offset: $offset) {
    total
    users {
      id
      name
      email
      role
      createdAt
      courseCount
      enrollmentCount
      attemptCount
    }
  }
}`;

export const SAVE_CATALOG_PROGRAM_MUTATION = `mutation SaveCatalogProgram($input: CatalogProgramInput!) {
  saveCatalogProgram(input: $input)
}`;

export const DELETE_CATALOG_PROGRAM_MUTATION = `mutation DeleteCatalogProgram($id: ID!) {
  deleteCatalogProgram(id: $id)
}`;

export const SAVE_ENTRANCE_SYLLABUS_GROUP_MUTATION = `mutation SaveEntranceSyllabusGroup($input: EntranceSyllabusGroupInput!) {
  saveEntranceSyllabusGroup(input: $input)
}`;

export const DELETE_ENTRANCE_SYLLABUS_GROUP_MUTATION = `mutation DeleteEntranceSyllabusGroup($id: ID!) {
  deleteEntranceSyllabusGroup(id: $id)
}`;
