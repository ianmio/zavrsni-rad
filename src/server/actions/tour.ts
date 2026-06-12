'use server';

import { revalidatePath } from 'next/cache';

import { PaymentStatus, Prisma } from '@prisma/client';
import { db } from '@server/db';
import { z } from 'zod';

import { aggregateBookingsByDate } from '@utils/booking';

const tourSchema = z.object({
  nameENG: z.string().min(1, 'English name is required'),
  nameCRO: z.string().min(1, 'Croatian name is required'),
  descriptionENG: z.string().min(1, 'English description is required'),
  descriptionCRO: z.string().min(1, 'Croatian description is required'),
  latitude: z
    .number()
    .min(-90, 'Latitude must be ≥ -90')
    .max(90, 'Latitude must be ≤ 90'),
  longitude: z
    .number()
    .min(-180, 'Longitude must be ≥ -180')
    .max(180, 'Longitude must be ≤ 180'),
  address: z.string().min(1, 'Address is required'),
  pricePerPersonInEuro: z.number().positive('Price must be a positive number'),
  maxGuests: z.number().int().positive('Max guests must be a positive integer'),
  durationInMinutes: z
    .number()
    .int()
    .positive('Duration must be a positive integer'),
  startTime: z.string().min(1, 'Start time is required'),
  imageUrl: z.string().url('Image URL must be a valid URL'),
  adventureTypeIds: z
    .array(z.number().int().positive())
    .min(1, 'At least one adventure type is required'),
});

const tourInclude = {
  booking: {
    where: {
      paymentStatus: {
        not: PaymentStatus.DECLINED,
      },
    },
  },
  adventureTypes: {
    include: {
      adventureType: true,
    },
  },
} satisfies Prisma.TourInclude;

type TourWithRelations = Prisma.TourGetPayload<{
  include: typeof tourInclude;
}>;

type TourFilters = {
  category?: string[];
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  duration?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export async function getTours(filters: TourFilters = {}) {
  const where = buildTourWhere(filters);
  const orderBy = buildTourOrderBy(filters.sortBy, filters.sortOrder);

  const tours = await db.tour.findMany({
    where,
    include: tourInclude,
    orderBy,
  });

  return tours.map(mapTourListItem);
}

export async function getTour(tourId: number) {
  const tour = await db.tour.findUnique({
    where: {
      id: tourId,
    },
    include: {
      booking: {
        where: {
          bookedDate: {
            gt: new Date(),
          },
          paymentStatus: {
            not: PaymentStatus.DECLINED,
          },
        },
      },
      adventureTypes: {
        include: {
          adventureType: true,
        },
      },
    },
  });

  if (!tour) {
    return null;
  }

  return mapTourDetails(tour);
}

export async function getTourForAdmin(tourId: number) {
  const tour = await db.tour.findUnique({
    where: {
      id: tourId,
    },
    include: {
      adventureTypes: {
        include: {
          adventureType: true,
        },
      },
    },
  });

  if (!tour) {
    return null;
  }

  return {
    nameENG: tour.nameENG,
    nameCRO: tour.nameCRO,
    descriptionENG: tour.descriptionENG,
    descriptionCRO: tour.descriptionCRO,
    latitude: String(tour.latitude),
    longitude: String(tour.longitude),
    address: tour.address,
    pricePerPersonInEuro: tour.pricePerPersonInEuro.toString(),
    maxGuests: String(tour.maxGuests),
    durationInMinutes: String(tour.durationInMinutes),
    startTime: tour.startTime,
    imageUrl: tour.imageUrl,
    adventureTypeIds: tour.adventureTypes.map(
      relation => relation.adventureTypeId
    ),
  };
}

export async function createTour(data: unknown) {
  const parsedData = tourSchema.safeParse(data);

  if (!parsedData.success) {
    console.error('Validation errors:', parsedData.error.errors);
    return null;
  }

  const tour = await db.tour.create({
    data: buildTourCreateData(parsedData.data),
    include: tourInclude,
  });

  revalidateTourPaths(tour.id);

  return {
    data: mapTourListItem(tour),
    success: true,
  };
}

export async function deleteTour(tourId: number) {
  const tour = await db.tour.findUnique({
    where: {
      id: tourId,
    },
  });

  if (!tour) {
    console.error(`Tour with ID ${tourId} not found`);
    return { success: false, message: 'Tour not found' };
  }

  await db.tour.delete({
    where: {
      id: tourId,
    },
  });

  revalidateTourPaths(tourId);

  return {
    success: true,
    message: `Tour with ID ${tourId} successfully deleted`,
  };
}

export async function editTour(tourId: number, data: unknown) {
  const parsedData = tourSchema.safeParse(data);

  if (!parsedData.success) {
    console.error('Validation errors:', parsedData.error.errors);
    return null;
  }

  const existingTour = await db.tour.findUnique({
    where: {
      id: tourId,
    },
  });

  if (!existingTour) {
    console.error(`Tour with ID ${tourId} not found`);
    return { success: false, message: 'Tour not found' };
  }

  const updatedTour = await db.tour.update({
    where: {
      id: tourId,
    },
    data: buildTourUpdateData(parsedData.data),
    include: tourInclude,
  });

  revalidateTourPaths(tourId);

  return {
    data: mapTourListItem(updatedTour),
    success: true,
  };
}

function buildTourWhere(filters: TourFilters): Prisma.TourWhereInput {
  const conditions: Prisma.TourWhereInput[] = [];

  if (filters.search) {
    conditions.push({
      OR: [
        {
          nameENG: {
            contains: filters.search,
            mode: 'insensitive',
          },
        },
        {
          nameCRO: {
            contains: filters.search,
            mode: 'insensitive',
          },
        },
        {
          descriptionENG: {
            contains: filters.search,
            mode: 'insensitive',
          },
        },
        {
          descriptionCRO: {
            contains: filters.search,
            mode: 'insensitive',
          },
        },
        {
          address: {
            contains: filters.search,
            mode: 'insensitive',
          },
        },
      ],
    });
  }

  if (filters.category?.length) {
    conditions.push({
      adventureTypes: {
        some: {
          adventureType: {
            is: {
              slug: {
                in: filters.category,
              },
            },
          },
        },
      },
    });
  }

  if (typeof filters.minPrice === 'number') {
    conditions.push({
      pricePerPersonInEuro: {
        gte: filters.minPrice,
      },
    });
  }

  if (typeof filters.maxPrice === 'number') {
    conditions.push({
      pricePerPersonInEuro: {
        lte: filters.maxPrice,
      },
    });
  }

  const durationFilter = getDurationWhere(filters.duration);

  if (durationFilter) {
    conditions.push(durationFilter);
  }

  return conditions.length ? { AND: conditions } : {};
}

function getDurationWhere(
  duration: string | undefined
): Prisma.TourWhereInput | null {
  switch (duration) {
    case 'short':
      return {
        durationInMinutes: {
          lte: 120,
        },
      };
    case 'medium':
      return {
        durationInMinutes: {
          gt: 120,
          lte: 240,
        },
      };
    case 'long':
      return {
        durationInMinutes: {
          gt: 240,
          lte: 360,
        },
      };
    case 'full-day':
      return {
        durationInMinutes: {
          gt: 360,
        },
      };
    default:
      return null;
  }
}

function buildTourOrderBy(
  sortBy: string | undefined,
  sortOrder: 'asc' | 'desc' | undefined
): Prisma.TourOrderByWithRelationInput[] {
  const order = sortOrder ?? 'desc';

  switch (sortBy) {
    case 'name':
      return [{ nameENG: order }];
    case 'price':
      return [{ pricePerPersonInEuro: order }];
    case 'duration':
      return [{ durationInMinutes: order }];
    case 'newest':
    default:
      return [{ createdAt: order }];
  }
}

function buildTourCreateData(data: z.infer<typeof tourSchema>): Prisma.TourCreateInput {
  return {
    nameENG: data.nameENG,
    nameCRO: data.nameCRO,
    descriptionENG: data.descriptionENG,
    descriptionCRO: data.descriptionCRO,
    latitude: data.latitude,
    longitude: data.longitude,
    address: data.address,
    pricePerPersonInEuro: data.pricePerPersonInEuro,
    maxGuests: data.maxGuests,
    durationInMinutes: data.durationInMinutes,
    startTime: data.startTime,
    imageUrl: data.imageUrl,
    adventureTypes: {
      create: data.adventureTypeIds.map(adventureTypeId => ({
        adventureType: {
          connect: {
            id: adventureTypeId,
          },
        },
      })),
    },
  };
}

function buildTourUpdateData(data: z.infer<typeof tourSchema>): Prisma.TourUpdateInput {
  return {
    nameENG: data.nameENG,
    nameCRO: data.nameCRO,
    descriptionENG: data.descriptionENG,
    descriptionCRO: data.descriptionCRO,
    latitude: data.latitude,
    longitude: data.longitude,
    address: data.address,
    pricePerPersonInEuro: data.pricePerPersonInEuro,
    maxGuests: data.maxGuests,
    durationInMinutes: data.durationInMinutes,
    startTime: data.startTime,
    imageUrl: data.imageUrl,
    adventureTypes: {
      deleteMany: {},
      create: data.adventureTypeIds.map(adventureTypeId => ({
        adventureType: {
          connect: {
            id: adventureTypeId,
          },
        },
      })),
    },
  };
}

function mapTourCategories(tour: TourWithRelations) {
  return tour.adventureTypes.map(({ adventureType }) => ({
    id: adventureType.id,
    slug: adventureType.slug,
    nameENG: adventureType.nameENG,
    nameCRO: adventureType.nameCRO,
  }));
}

function mapTourListItem(tour: TourWithRelations) {
  return {
    ...tour,
    pricePerPersonInEuro: tour.pricePerPersonInEuro.toNumber(),
    categories: mapTourCategories(tour),
  };
}

function mapTourDetails(tour: TourWithRelations) {
  return {
    ...mapTourListItem(tour),
    bookedDates: aggregateBookingsByDate(tour.booking),
  };
}

function revalidateTourPaths(tourId?: number) {
  revalidatePath('/');
  revalidatePath('/tours');
  revalidatePath('/admin/tours');

  if (tourId) {
    revalidatePath(`/tours/${tourId}`);
    revalidatePath(`/admin/tours/edit/${tourId}`);
  }
}
