import type { SyllabusGroup } from './entrance-syllabus-data.js';

export type CatalogProgramCategory =
  | 'MEDICAL'
  | 'PARAMEDICAL'
  | 'APPLIED_SCIENCE_TECHNOLOGY';

export type CatalogProgramSeed = {
  name: string;
  slug: string;
  description: string;
  category: CatalogProgramCategory;
  image: string;
  entranceGroup?: SyllabusGroup;
};

export const courseCatalogSeedPrograms: CatalogProgramSeed[] = [
  {
    name: 'MBBS',
    slug: 'mbbs',
    description: 'Bachelor of Medicine, Bachelor of Surgery',
    category: 'MEDICAL',
    entranceGroup: 1,
    image:
      'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BDS',
    slug: 'bds',
    description: 'Bachelor of Dental Surgery',
    category: 'MEDICAL',
    entranceGroup: 1,
    image:
      'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BSc Nursing',
    slug: 'bsc-nursing',
    description: 'Bachelor of Science in Nursing',
    category: 'MEDICAL',
    entranceGroup: 1,
    image:
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'B Pharmacy',
    slug: 'b-pharmacy',
    description: 'Bachelor of Pharmacy',
    category: 'PARAMEDICAL',
    entranceGroup: 2,
    image:
      'https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'B Optometry',
    slug: 'b-optometry',
    description: 'Bachelor of Optometry',
    category: 'PARAMEDICAL',
    entranceGroup: 2,
    image:
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BMLT',
    slug: 'bmlt',
    description: 'Bachelor of Medical Laboratory Technology',
    category: 'PARAMEDICAL',
    entranceGroup: 2,
    image:
      'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BMIT',
    slug: 'bmit',
    description: 'Bachelor of Medical Imaging Technology',
    category: 'PARAMEDICAL',
    entranceGroup: 2,
    image:
      'https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BPH',
    slug: 'bph',
    description: 'Bachelor of Public Health',
    category: 'PARAMEDICAL',
    entranceGroup: 3,
    image:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BPT',
    slug: 'bpt',
    description: 'Bachelor of Physiotherapy',
    category: 'PARAMEDICAL',
    entranceGroup: 2,
    image:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BASLP',
    slug: 'baslp',
    description: 'Bachelor of Audiology and Speech-Language Pathology',
    category: 'PARAMEDICAL',
    entranceGroup: 1,
    image:
      'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BSc Agriculture',
    slug: 'bsc-agriculture',
    description: 'Bachelor of Science in Agriculture',
    category: 'APPLIED_SCIENCE_TECHNOLOGY',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Veterinary Science',
    slug: 'veterinary-science',
    description: 'Bachelor of Veterinary Science & Animal Husbandry',
    category: 'APPLIED_SCIENCE_TECHNOLOGY',
    image:
      'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'BSc Forestry',
    slug: 'bsc-forestry',
    description: 'Bachelor of Science in Forestry',
    category: 'APPLIED_SCIENCE_TECHNOLOGY',
    image:
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'B Technology',
    slug: 'b-technology',
    description: 'Bachelor of Technology',
    category: 'APPLIED_SCIENCE_TECHNOLOGY',
    image:
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Food Technology',
    slug: 'food-technology',
    description: 'Bachelor of Science in Food Technology',
    category: 'APPLIED_SCIENCE_TECHNOLOGY',
    image:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85',
  },
];
