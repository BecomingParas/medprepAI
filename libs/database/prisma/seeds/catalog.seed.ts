import { PrismaClient } from '../../src/generated/prisma/client.js';
import { CatalogProgramCategory } from '../../src/generated/prisma/enums.js';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL must be set');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function seedCatalog() {
  console.log('🌱 Seeding catalog programs...');

  const programs = [
    {
      name: 'MBBS',
      slug: 'mbbs',
      description: 'Bachelor of Medicine, Bachelor of Surgery',
      category: CatalogProgramCategory.MEDICAL,
      image:
        'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=900&q=85',
      position: 1,
      isPublished: true,
    },
    {
      name: 'BDS',
      slug: 'bds',
      description: 'Bachelor of Dental Surgery',
      category: CatalogProgramCategory.MEDICAL,
      image:
        'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=85',
      position: 2,
      isPublished: true,
    },
    {
      name: 'BSc Nursing',
      slug: 'bsc-nursing',
      description: 'Bachelor of Science in Nursing',
      category: CatalogProgramCategory.MEDICAL,
      image:
        'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=85',
      position: 3,
      isPublished: true,
    },
    {
      name: 'B Pharmacy',
      slug: 'b-pharmacy',
      description: 'Bachelor of Pharmacy',
      category: CatalogProgramCategory.PARAMEDICAL,
      image:
        'https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=900&q=85',
      position: 4,
      isPublished: true,
    },
    {
      name: 'B Optometry',
      slug: 'b-optometry',
      description: 'Bachelor of Optometry',
      category: CatalogProgramCategory.PARAMEDICAL,
      image:
        'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=85',
      position: 5,
      isPublished: true,
    },
    {
      name: 'BMLT',
      slug: 'bmlt',
      description: 'Bachelor of Medical Laboratory Technology',
      category: CatalogProgramCategory.PARAMEDICAL,
      image:
        'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=85',
      position: 6,
      isPublished: true,
    },
    {
      name: 'BMIT',
      slug: 'bmit',
      description: 'Bachelor of Medical Imaging Technology',
      category: CatalogProgramCategory.PARAMEDICAL,
      image:
        'https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?auto=format&fit=crop&w=900&q=85',
      position: 7,
      isPublished: true,
    },
    {
      name: 'BPH',
      slug: 'bph',
      description: 'Bachelor of Public Health',
      category: CatalogProgramCategory.PARAMEDICAL,
      image:
        'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=85',
      position: 8,
      isPublished: true,
    },
    {
      name: 'BPT',
      slug: 'bpt',
      description: 'Bachelor of Physiotherapy',
      category: CatalogProgramCategory.PARAMEDICAL,
      image:
        'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=85',
      position: 9,
      isPublished: true,
    },
    {
      name: 'BASLP',
      slug: 'baslp',
      description: 'Bachelor of Audiology and Speech-Language Pathology',
      category: CatalogProgramCategory.PARAMEDICAL,
      image:
        'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=85',
      position: 10,
      isPublished: true,
    },
    {
      name: 'BSc Agriculture',
      slug: 'bsc-agriculture',
      description: 'Bachelor of Science in Agriculture',
      category: CatalogProgramCategory.APPLIED_SCIENCE_TECHNOLOGY,
      image:
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=85',
      position: 11,
      isPublished: true,
    },
    {
      name: 'Veterinary Science',
      slug: 'veterinary-science',
      description: 'Bachelor of Veterinary Science & Animal Husbandry',
      category: CatalogProgramCategory.APPLIED_SCIENCE_TECHNOLOGY,
      image:
        'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=85',
      position: 12,
      isPublished: true,
    },
    {
      name: 'BSc Forestry',
      slug: 'bsc-forestry',
      description: 'Bachelor of Science in Forestry',
      category: CatalogProgramCategory.APPLIED_SCIENCE_TECHNOLOGY,
      image:
        'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=85',
      position: 13,
      isPublished: true,
    },
    {
      name: 'B Technology',
      slug: 'b-technology',
      description: 'Bachelor of Technology',
      category: CatalogProgramCategory.APPLIED_SCIENCE_TECHNOLOGY,
      image:
        'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=85',
      position: 14,
      isPublished: true,
    },
    {
      name: 'Food Technology',
      slug: 'food-technology',
      description: 'Bachelor of Science in Food Technology',
      category: CatalogProgramCategory.APPLIED_SCIENCE_TECHNOLOGY,
      image:
        'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85',
      position: 15,
      isPublished: true,
    },
  ];

  for (const program of programs) {
    await prisma.catalogProgram.upsert({
      where: { slug: program.slug },
      update: {},
      create: program,
    });
    console.log(`  ✓ ${program.name}`);
  }

  console.log('✅ Catalog programs seeded successfully!');
}
