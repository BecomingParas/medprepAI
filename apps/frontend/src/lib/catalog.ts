import { queryOptions } from '@tanstack/react-query';
import {
  ADMIN_CATALOG_PROGRAMS_QUERY,
  ADMIN_ENTRANCE_SYLLABUS_GROUPS_QUERY,
  CATALOG_PROGRAM_QUERY,
  CATALOG_PROGRAMS_QUERY,
  DELETE_CATALOG_PROGRAM_MUTATION,
  DELETE_ENTRANCE_SYLLABUS_GROUP_MUTATION,
  ENTRANCE_SYLLABUS_GROUPS_QUERY,
  SAVE_CATALOG_PROGRAM_MUTATION,
  SAVE_ENTRANCE_SYLLABUS_GROUP_MUTATION,
} from '@sass-project/contracts';
import { graphqlRequest } from '@/lib/graphql-client';

export type CatalogProgramCategory =
  | 'MEDICAL'
  | 'PARAMEDICAL'
  | 'APPLIED_SCIENCE_TECHNOLOGY';

export type CatalogProgram = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: CatalogProgramCategory;
  image: string;
  position: number;
  isPublished: boolean;
};

export type CatalogProgramInput = Omit<CatalogProgram, 'id'> & {
  id?: string;
};

export type SyllabusColor =
  | 'blue'
  | 'green'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'slate';

export type SyllabusTopic = {
  name: string;
  questions: number | null;
  coverage: string;
};

export type SyllabusSubject = {
  name: string;
  questions: number;
  color: SyllabusColor;
  topics: SyllabusTopic[];
};

export type EntranceSyllabusGroup = {
  id: string;
  groupNumber: number;
  title: string;
  programs: string;
  description: string;
  image: string;
  subjects: SyllabusSubject[];
  position: number;
  isPublished: boolean;
};

export type EntranceSyllabusGroupInput = Omit<EntranceSyllabusGroup, 'id'> & {
  id?: string;
};

export const catalogProgramsOptions = () =>
  queryOptions({
    queryKey: ['catalog-programs'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        catalogPrograms: CatalogProgram[];
      }>(CATALOG_PROGRAMS_QUERY);
      return result.catalogPrograms;
    },
    staleTime: 30_000,
  });

export const catalogProgramOptions = (slug: string) =>
  queryOptions({
    queryKey: ['catalog-program', slug],
    queryFn: async () => {
      const result = await graphqlRequest<{
        catalogProgram: CatalogProgram | null;
      }>(CATALOG_PROGRAM_QUERY, { slug });
      return result.catalogProgram;
    },
    staleTime: 30_000,
  });

export const adminCatalogProgramsOptions = () =>
  queryOptions({
    queryKey: ['admin', 'catalog-programs'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminCatalogPrograms: CatalogProgram[];
      }>(ADMIN_CATALOG_PROGRAMS_QUERY);
      return result.adminCatalogPrograms;
    },
    staleTime: 10_000,
  });

export const entranceSyllabusGroupsOptions = () =>
  queryOptions({
    queryKey: ['entrance-syllabus-groups'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        entranceSyllabusGroups: EntranceSyllabusGroup[];
      }>(ENTRANCE_SYLLABUS_GROUPS_QUERY);
      return result.entranceSyllabusGroups;
    },
    staleTime: 30_000,
  });

export const adminEntranceSyllabusGroupsOptions = () =>
  queryOptions({
    queryKey: ['admin', 'entrance-syllabus-groups'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminEntranceSyllabusGroups: EntranceSyllabusGroup[];
      }>(ADMIN_ENTRANCE_SYLLABUS_GROUPS_QUERY);
      return result.adminEntranceSyllabusGroups;
    },
    staleTime: 10_000,
  });

export async function saveCatalogProgram(
  input: CatalogProgramInput,
): Promise<void> {
  await graphqlRequest<{ saveCatalogProgram: boolean }>(
    SAVE_CATALOG_PROGRAM_MUTATION,
    { input },
  );
}

export async function deleteCatalogProgram(id: string): Promise<void> {
  await graphqlRequest<{ deleteCatalogProgram: boolean }>(
    DELETE_CATALOG_PROGRAM_MUTATION,
    { id },
  );
}

export async function saveEntranceSyllabusGroup(
  input: EntranceSyllabusGroupInput,
): Promise<void> {
  await graphqlRequest<{ saveEntranceSyllabusGroup: boolean }>(
    SAVE_ENTRANCE_SYLLABUS_GROUP_MUTATION,
    { input },
  );
}

export async function deleteEntranceSyllabusGroup(id: string): Promise<void> {
  await graphqlRequest<{ deleteEntranceSyllabusGroup: boolean }>(
    DELETE_ENTRANCE_SYLLABUS_GROUP_MUTATION,
    { id },
  );
}
