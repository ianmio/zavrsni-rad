'use server';

import { revalidatePath } from 'next/cache';

import { db } from '@server/db';
import { formatError } from '@utils/error';
import { z } from 'zod';

const adventureTypeSchema = z.object({
  slug: z
    .string()
    .min(1, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug can contain only lowercase letters, numbers, and hyphens'),
  nameENG: z.string().min(1, 'English name is required'),
  nameCRO: z.string().min(1, 'Croatian name is required'),
});

export async function getAdventureTypes() {
  return db.adventureType.findMany({
    orderBy: {
      nameENG: 'asc',
    },
  });
}

export async function createAdventureType(data: unknown) {
  try {
    const parsedData = adventureTypeSchema.parse(data);

    await db.adventureType.create({
      data: parsedData,
    });

    revalidateAdventureTypePaths();

    return {
      success: true,
      message: 'Adventure type created successfully',
    };
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    };
  }
}

export async function updateAdventureType(id: number, data: unknown) {
  try {
    const parsedData = adventureTypeSchema.parse(data);

    await db.adventureType.update({
      where: {
        id,
      },
      data: parsedData,
    });

    revalidateAdventureTypePaths();

    return {
      success: true,
      message: 'Adventure type updated successfully',
    };
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    };
  }
}

export async function deleteAdventureType(id: number) {
  try {
    await db.adventureType.delete({
      where: {
        id,
      },
    });

    revalidateAdventureTypePaths();

    return {
      success: true,
      message: 'Adventure type deleted successfully',
    };
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    };
  }
}

function revalidateAdventureTypePaths() {
  revalidatePath('/');
  revalidatePath('/tours');
  revalidatePath('/admin/tours');
  revalidatePath('/admin/adventure-types');
}
