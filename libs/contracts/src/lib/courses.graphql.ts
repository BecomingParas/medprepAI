import { gql } from 'graphql-tag';

export const coursesTypeDefs = `#graphql
  # Scalars (if not already defined in other schemas)
  scalar DateTime
  scalar BigInt
  scalar JSON

  # User type for instructor reference
  type User {
    id: ID!
    name: String!
    image: String
  }

  type Course {
    id: ID!
    title: String!
    slug: String!
    description: String
    thumbnail: String
    level: CourseLevel!
    status: CourseStatus!
    price: Float!
    currency: String!
    isFeatured: Boolean!
    publishedAt: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
    instructor: User!
    modules: [CourseModule!]!
    _count: CourseCount
  }

  type CourseCount {
    modules: Int!
    enrollments: Int!
  }

  type AdminCoursePage {
    rows: [Course!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  enum AdminCourseSort {
    UPDATED_DESC
    TITLE_ASC
  }

  type CourseModule {
    id: ID!
    title: String!
    description: String
    position: Int!
    isPublished: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    course: Course!
    lessons: [Lesson!]!
  }

  type Lesson {
    id: ID!
    title: String!
    slug: String!
    description: String
    type: LessonType!
    content: String
    videoUrl: String
    duration: Int!
    position: Int!
    isFreePreview: Boolean!
    isPublished: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    module: CourseModule!
    resources: [LessonResource!]!
    lessonQuestions: [LessonQuestion!]!
  }

  type LessonResource {
    id: ID!
    title: String!
    type: ResourceType!
    url: String!
    fileSize: BigInt
    mimeType: String
    createdAt: DateTime!
  }

  type LessonQuestion {
    id: ID!
    position: Int!
    question: LearningQuestion!
    createdAt: DateTime!
  }

  type LessonProgress {
    id: ID!
    isCompleted: Boolean!
    completedAt: DateTime
    lastPosition: Int!
    lastAccessedAt: DateTime!
  }

  type LessonNavigation {
    prevLesson: LessonSummary
    nextLesson: LessonSummary
  }

  type LessonSummary {
    id: ID!
    title: String!
    slug: String!
  }

  type LessonDetail {
    id: ID!
    updatedAt: DateTime!
    title: String!
    slug: String!
    description: String
    type: LessonType!
    content: String
    contentBlocks: JSON
    adminContentVersions: LessonContentVersions
    learningObjectives: [String!]!
    difficulty: CourseLevel
    seoTitle: String
    seoDescription: String
    featuredImage: String
    videoUrl: String
    duration: Int!
    isPublished: Boolean!
    isFreePreview: Boolean!
    module: CourseModule!
    resources: [LessonResource!]!
    relatedQuestions: [LearningQuestion!]!
    navigation: LessonNavigation!
  }

  type LessonContentVersions {
    draft: JSON
    published: JSON
  }

  enum CourseLevel {
    BEGINNER
    INTERMEDIATE
    ADVANCED
  }

  enum CourseStatus {
    DRAFT
    REVIEW
    PUBLISHED
    ARCHIVED
  }

  enum LessonType {
    VIDEO
    ARTICLE
    PDF
    QUIZ
    LIVE
  }

  enum ResourceType {
    PDF
    IMAGE
    DOCUMENT
    LINK
    VIDEO
  }

  input CourseInput {
    title: String!
    slug: String
    description: String
    thumbnail: String
    instructorId: ID
    level: CourseLevel
    price: Float
    currency: String
    isFeatured: Boolean
  }

  input ModuleInput {
    title: String!
    description: String
    position: Int
    isPublished: Boolean
  }

  input LessonInput {
    title: String!
    slug: String
    description: String
    type: LessonType
    content: String
    contentBlocks: JSON
    learningObjectives: [String!]
    difficulty: CourseLevel
    seoTitle: String
    seoDescription: String
    featuredImage: String
    expectedUpdatedAt: String
    videoUrl: String
    duration: Int
    isFreePreview: Boolean
    isPublished: Boolean
  }

  input LessonResourceInput {
    title: String!
    type: ResourceType!
    url: String!
    fileSize: BigInt
    mimeType: String
  }

  extend type Query {
    publishedCourses: [Course!]!
    courseBySlug(slug: String!): Course
    lessonBySlug(courseSlug: String!, lessonSlug: String!): LessonDetail
    myLessonProgress(lessonId: ID!): LessonProgress
    myCourseEnrollment(courseId: ID!): Boolean!
    adminCourses: [Course!]!
    adminCoursesPage(
      limit: Int!
      offset: Int!
      search: String
      status: CourseStatus
      level: CourseLevel
      featured: Boolean
      sortBy: AdminCourseSort = UPDATED_DESC
    ): AdminCoursePage!
    adminInstructors: [User!]!
    adminCourseQuestions(search: String): [LearningQuestion!]!
    adminCourseDetail(id: ID!): Course
    adminLessonDetail(id: ID!): LessonDetail
  }

  extend type Mutation {
    markLessonComplete(lessonId: ID!): LessonProgress!
    updateLessonProgress(lessonId: ID!, position: Int!): LessonProgress!
    enrollInCourse(courseId: ID!): Boolean!
    createCourse(input: CourseInput!): Course!
    updateCourse(id: ID!, input: CourseInput!): Course!
    deleteCourse(id: ID!): Boolean!
    publishCourse(id: ID!): Course!
    unpublishCourse(id: ID!): Course!
    setLessonQuestions(lessonId: ID!, questionIds: [ID!]!): Boolean!
    createModule(courseId: ID!, input: ModuleInput!): CourseModule!
    updateModule(id: ID!, input: ModuleInput!): CourseModule!
    deleteModule(id: ID!): Boolean!
    reorderModules(courseId: ID!, moduleIds: [ID!]!): Boolean!
    createLesson(moduleId: ID!, input: LessonInput!): Lesson!
    updateLesson(id: ID!, input: LessonInput!): Lesson!
    deleteLesson(id: ID!): Boolean!
    createLessonResource(lessonId: ID!, input: LessonResourceInput!): LessonResource!
    deleteLessonResource(id: ID!): Boolean!
    reorderLessons(moduleId: ID!, lessonIds: [ID!]!): Boolean!
    publishLesson(id: ID!): Lesson!
  }
`;

export const PUBLISHED_COURSES_QUERY = gql`
  query PublishedCourses {
    publishedCourses {
      id
      title
      slug
      description
      thumbnail
      level
      status
      price
      currency
      isFeatured
      publishedAt
      instructor {
        id
        name
        image
      }
    }
  }
`;

export const COURSE_DETAIL_QUERY = gql`
  query CourseDetail($slug: String!) {
    courseBySlug(slug: $slug) {
      id
      title
      slug
      description
      thumbnail
      level
      status
      price
      currency
      isFeatured
      publishedAt
      instructor {
        id
        name
        image
      }
      modules {
        id
        title
        description
        position
        isPublished
        lessons {
          id
          title
          slug
          description
          type
          duration
          position
          isPublished
          isFreePreview
        }
      }
    }
  }
`;

export const LESSON_DETAIL_QUERY = gql`
  query LessonDetail($courseSlug: String!, $lessonSlug: String!) {
    lessonBySlug(courseSlug: $courseSlug, lessonSlug: $lessonSlug) {
      id
      title
      slug
      description
      type
      content
      contentBlocks
      learningObjectives
      difficulty
      videoUrl
      duration
      isPublished
      isFreePreview
      module {
        id
        title
        course {
          id
          title
          slug
        }
      }
      resources {
        id
        title
        type
        url
        fileSize
        mimeType
      }
      relatedQuestions {
        id
        stem
        options
        difficulty
        subject
        chapter
      }
      navigation {
        prevLesson {
          id
          title
          slug
        }
        nextLesson {
          id
          title
          slug
        }
      }
    }
  }
`;

export const MY_COURSE_ENROLLMENT_QUERY = gql`
  query MyCourseEnrollment($courseId: ID!) {
    myCourseEnrollment(courseId: $courseId)
  }
`;

export const ENROLL_IN_COURSE_MUTATION = gql`
  mutation EnrollInCourse($courseId: ID!) {
    enrollInCourse(courseId: $courseId)
  }
`;

export const MY_LESSON_PROGRESS_QUERY = gql`
  query MyLessonProgress($lessonId: ID!) {
    myLessonProgress(lessonId: $lessonId) {
      id
      isCompleted
      completedAt
      lastPosition
      lastAccessedAt
    }
  }
`;

export const MARK_LESSON_COMPLETE_MUTATION = gql`
  mutation MarkLessonComplete($lessonId: ID!) {
    markLessonComplete(lessonId: $lessonId) {
      id
      isCompleted
      completedAt
    }
  }
`;

export const UPDATE_LESSON_PROGRESS_MUTATION = gql`
  mutation UpdateLessonProgress($lessonId: ID!, $position: Int!) {
    updateLessonProgress(lessonId: $lessonId, position: $position) {
      id
      lastPosition
      lastAccessedAt
    }
  }
`;

// Admin Queries
export const ADMIN_COURSES_QUERY = gql`
  query AdminCourses {
    adminCourses {
      id
      title
      slug
      description
      thumbnail
      level
      status
      isFeatured
      publishedAt
      createdAt
      updatedAt
      instructor {
        id
        name
      }
      _count {
        modules
        enrollments
      }
    }
  }
`;

export const ADMIN_COURSES_PAGE_QUERY = gql`
  query AdminCoursesPage(
    $limit: Int!
    $offset: Int!
    $search: String
    $status: CourseStatus
    $level: CourseLevel
    $featured: Boolean
    $sortBy: AdminCourseSort
  ) {
    adminCoursesPage(
      limit: $limit
      offset: $offset
      search: $search
      status: $status
      level: $level
      featured: $featured
      sortBy: $sortBy
    ) {
      rows {
        id
        title
        slug
        description
        thumbnail
        level
        status
        isFeatured
        publishedAt
        createdAt
        updatedAt
        instructor {
          id
          name
        }
        _count {
          modules
          enrollments
        }
      }
      total
      limit
      offset
    }
  }
`;

export const ADMIN_INSTRUCTORS_QUERY = gql`
  query AdminInstructors {
    adminInstructors {
      id
      name
      image
    }
  }
`;

export const ADMIN_COURSE_QUESTIONS_QUERY = gql`
  query AdminCourseQuestions($search: String) {
    adminCourseQuestions(search: $search) {
      id
      subject
      chapter
      difficulty
      stem
    }
  }
`;

export const ADMIN_COURSE_DETAIL_QUERY = gql`
  query AdminCourseDetail($id: ID!) {
    adminCourseDetail(id: $id) {
      id
      title
      slug
      description
      thumbnail
      level
      status
      price
      currency
      isFeatured
      publishedAt
      createdAt
      updatedAt
      instructor {
        id
        name
      }
      modules {
        id
        title
        description
        position
        isPublished
        createdAt
        updatedAt
        lessons {
          id
          title
          slug
          type
          duration
          position
          isPublished
          isFreePreview
          createdAt
          updatedAt
          lessonQuestions {
            id
            position
            question {
              id
              subject
              chapter
              difficulty
              stem
              is_archived
            }
          }
        }
      }
    }
  }
`;

export const ADMIN_LESSON_DETAIL_QUERY = gql`
  query AdminLessonDetail($id: ID!) {
    adminLessonDetail(id: $id) {
      id
      updatedAt
      title
      slug
      description
      type
      content
      adminContentVersions {
        draft
        published
      }
      learningObjectives
      difficulty
      seoTitle
      seoDescription
      featuredImage
      videoUrl
      duration
      isPublished
      isFreePreview
      module {
        id
        title
        course {
          id
          title
          slug
        }
      }
      resources {
        id
        title
        type
        url
        fileSize
        mimeType
      }
      relatedQuestions {
        id
        stem
        difficulty
        subject
        chapter
      }
    }
  }
`;

// Admin Mutations - Course Management
export const CREATE_COURSE_MUTATION = gql`
  mutation CreateCourse($input: CourseInput!) {
    createCourse(input: $input) {
      id
      title
      slug
    }
  }
`;

export const UPDATE_COURSE_MUTATION = gql`
  mutation UpdateCourse($id: ID!, $input: CourseInput!) {
    updateCourse(id: $id, input: $input) {
      id
      title
      slug
      updatedAt
    }
  }
`;

export const DELETE_COURSE_MUTATION = gql`
  mutation DeleteCourse($id: ID!) {
    deleteCourse(id: $id)
  }
`;

export const PUBLISH_COURSE_MUTATION = gql`
  mutation PublishCourse($id: ID!) {
    publishCourse(id: $id) {
      id
      status
      publishedAt
    }
  }
`;

export const UNPUBLISH_COURSE_MUTATION = gql`
  mutation UnpublishCourse($id: ID!) {
    unpublishCourse(id: $id) {
      id
      status
      publishedAt
    }
  }
`;

export const SET_LESSON_QUESTIONS_MUTATION = gql`
  mutation SetLessonQuestions($lessonId: ID!, $questionIds: [ID!]!) {
    setLessonQuestions(lessonId: $lessonId, questionIds: $questionIds)
  }
`;

// Admin Mutations - Module Management
export const CREATE_MODULE_MUTATION = gql`
  mutation CreateModule($courseId: ID!, $input: ModuleInput!) {
    createModule(courseId: $courseId, input: $input) {
      id
      title
      position
    }
  }
`;

export const UPDATE_MODULE_MUTATION = gql`
  mutation UpdateModule($id: ID!, $input: ModuleInput!) {
    updateModule(id: $id, input: $input) {
      id
      title
      updatedAt
    }
  }
`;

export const DELETE_MODULE_MUTATION = gql`
  mutation DeleteModule($id: ID!) {
    deleteModule(id: $id)
  }
`;

export const REORDER_MODULES_MUTATION = gql`
  mutation ReorderModules($courseId: ID!, $moduleIds: [ID!]!) {
    reorderModules(courseId: $courseId, moduleIds: $moduleIds)
  }
`;

// Admin Mutations - Lesson Management
export const CREATE_LESSON_MUTATION = gql`
  mutation CreateLesson($moduleId: ID!, $input: LessonInput!) {
    createLesson(moduleId: $moduleId, input: $input) {
      id
      title
      slug
    }
  }
`;

export const UPDATE_LESSON_MUTATION = gql`
  mutation UpdateLesson($id: ID!, $input: LessonInput!) {
    updateLesson(id: $id, input: $input) {
      id
      title
      updatedAt
      isPublished
    }
  }
`;

export const CREATE_LESSON_RESOURCE_MUTATION = gql`
  mutation CreateLessonResource($lessonId: ID!, $input: LessonResourceInput!) {
    createLessonResource(lessonId: $lessonId, input: $input) {
      id
      title
      type
      url
      fileSize
      mimeType
      createdAt
    }
  }
`;

export const DELETE_LESSON_RESOURCE_MUTATION = gql`
  mutation DeleteLessonResource($id: ID!) {
    deleteLessonResource(id: $id)
  }
`;

export const DELETE_LESSON_MUTATION = gql`
  mutation DeleteLesson($id: ID!) {
    deleteLesson(id: $id)
  }
`;

export const REORDER_LESSONS_MUTATION = gql`
  mutation ReorderLessons($moduleId: ID!, $lessonIds: [ID!]!) {
    reorderLessons(moduleId: $moduleId, lessonIds: $lessonIds)
  }
`;

export const PUBLISH_LESSON_MUTATION = gql`
  mutation PublishLesson($id: ID!) {
    publishLesson(id: $id) {
      id
      isPublished
      updatedAt
    }
  }
`;
