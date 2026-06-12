'use server';

import { PaymentStatus, Prisma } from '@prisma/client';
import { db } from '@server/db';

type BookingFilters = {
  status?: PaymentStatus;
  dateFrom?: Date;
  dateTo?: Date;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

const bookingInclude = {
  tour: {
    include: {
      adventureTypes: {
        include: {
          adventureType: true,
        },
      },
    },
  },
  user: true,
} satisfies Prisma.BookingInclude;

export async function getAllBookings(filters: BookingFilters = {}) {
  return db.booking.findMany({
    where: buildBookingWhere(filters),
    include: bookingInclude,
    orderBy: buildBookingOrderBy(filters.sortBy, filters.sortOrder),
  });
}

export async function getMyBookings(userId: string) {
  return db.booking.findMany({
    where: {
      userId,
    },
    include: bookingInclude,
    orderBy: {
      createdAt: 'desc',
    },
  });
}

function buildBookingWhere(filters: BookingFilters): Prisma.BookingWhereInput {
  const conditions: Prisma.BookingWhereInput[] = [];

  if (filters.status) {
    conditions.push({
      paymentStatus: filters.status,
    });
  }

  if (filters.dateFrom || filters.dateTo) {
    conditions.push({
      createdAt: {
        gte: filters.dateFrom,
        lte: filters.dateTo,
      },
    });
  }

  if (filters.search) {
    conditions.push({
      OR: [
        {
          tour: {
            is: {
              nameENG: {
                contains: filters.search,
                mode: 'insensitive',
              },
            },
          },
        },
        {
          tour: {
            is: {
              nameCRO: {
                contains: filters.search,
                mode: 'insensitive',
              },
            },
          },
        },
        {
          user: {
            is: {
              name: {
                contains: filters.search,
                mode: 'insensitive',
              },
            },
          },
        },
        {
          user: {
            is: {
              email: {
                contains: filters.search,
                mode: 'insensitive',
              },
            },
          },
        },
      ],
    });
  }

  return conditions.length ? { AND: conditions } : {};
}

function buildBookingOrderBy(
  sortBy: string | undefined,
  sortOrder: 'asc' | 'desc' | undefined
): Prisma.BookingOrderByWithRelationInput[] {
  const order = sortOrder ?? 'desc';

  switch (sortBy) {
    case 'bookedDate':
      return [{ bookedDate: order }];
    case 'paymentStatus':
      return [{ paymentStatus: order }];
    case 'totalPriceInEuro':
      return [{ totalPriceInEuro: order }];
    case 'numberOfGuests':
      return [{ numberOfGuests: order }];
    case 'tourName':
      return [{ tour: { nameENG: order } }];
    case 'userName':
      return [{ user: { name: order } }];
    case 'userEmail':
      return [{ user: { email: order } }];
    case 'createdAt':
    default:
      return [{ createdAt: order }];
  }
}
