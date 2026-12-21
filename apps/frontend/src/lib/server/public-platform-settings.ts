import 'server-only';

import { prisma, Prisma } from '@sass-project/database';

export type PublicPlatformSettings = {
  platformName: string;
  platformDescription: string;
  supportEmail: string;
  contactEmail: string;
  language: 'en' | 'ne';
};

const defaults: PublicPlatformSettings = {
  platformName: 'MedPrep AI Nepal',
  platformDescription:
    'Build your understanding for Nepal’s MECEE-BL with visual lessons, practice questions and an AI study tutor.',
  supportEmail: '',
  contactEmail: '',
  language: 'en',
};

function isJsonObject(value: Prisma.JsonValue): value is Prisma.JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function getPublicPlatformSettings(): Promise<PublicPlatformSettings> {
  const record = await prisma.platformSetting.findUnique({
    where: { key: 'platform.general' },
    select: { value: true },
  });
  if (!record) return defaults;
  if (!isJsonObject(record.value)) {
    throw new Error('Stored public platform settings are invalid.');
  }

  const value = record.value;
  const platformName = value.platformName;
  const platformDescription = value.platformDescription;
  const supportEmail = value.supportEmail;
  const contactEmail = value.contactEmail;
  const language = value.language;
  if (
    typeof platformName !== 'string' ||
    typeof platformDescription !== 'string' ||
    typeof supportEmail !== 'string' ||
    typeof contactEmail !== 'string' ||
    (language !== 'en' && language !== 'ne')
  ) {
    throw new Error('Stored public platform settings are invalid.');
  }
  return {
    platformName,
    platformDescription,
    supportEmail,
    contactEmail,
    language,
  };
}
