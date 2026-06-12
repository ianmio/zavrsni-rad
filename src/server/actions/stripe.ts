'use server';

import { auth } from '@auth';
import env from '@env';
import { PaymentStatus } from '@prisma/client';
import { db } from '@server/db';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { z } from 'zod';

import {
  DEFAULT_TIMEZONE,
  MIN_NUMBER_OF_GUESTS,
  TOURS_PAGE_PATH,
} from '@utils/constants';
import { convertEuroToCents } from '@utils/currencyFormatter';
import { getErrorMessage } from '@utils/error';
import stripe from '@utils/stripe';

import { getTour } from './tour';

dayjs.extend(utc);
dayjs.extend(timezone);

const createCheckoutSessionSchema = z.object({
  tourId: z.number().int().positive(),
  numberOfGuests: z.number().int().min(MIN_NUMBER_OF_GUESTS),
  bookedDate: z.string(),
});

type CreateCheckoutSessionProps = z.infer<typeof createCheckoutSessionSchema>;

export async function createCheckoutSession(input: CreateCheckoutSessionProps) {
  let bookingId: number | null = null;
  let sessionCreated = false;

  try {
    const { tourId, numberOfGuests, bookedDate } =
      createCheckoutSessionSchema.parse(input);

    const isInPast = dayjs(bookedDate).isBefore(dayjs());

    if (isInPast) {
      throw new Error('The booked date cannot be in the past.');
    }

    const tour = await getTour(tourId);

    if (!tour) {
      throw new Error(`Tour with ID ${tourId} does not exist!`);
    }

    const formattedBookedDate = dayjs(bookedDate)
      .tz(DEFAULT_TIMEZONE)
      .format('YYYY-MM-DD');

    const availableSpotsForSelectedDate =
      tour.maxGuests - (tour.bookedDates[formattedBookedDate] || 0);

    if (
      numberOfGuests < MIN_NUMBER_OF_GUESTS ||
      numberOfGuests > availableSpotsForSelectedDate
    ) {
      throw new Error('Invalid amount for number of guests!');
    }

    const authSession = await auth();

    if (!authSession?.user.id || !authSession.user.email || !authSession.user.name) {
      throw new Error('You need to be logged in to book a tour!');
    }

    const totalPriceInEuro = numberOfGuests * tour.pricePerPersonInEuro;

    const pendingBooking = await db.booking.create({
      data: {
        bookedDate: new Date(bookedDate),
        tourId,
        numberOfGuests,
        totalPriceInEuro,
        paymentStatus: PaymentStatus.PENDING,
        userId: authSession.user.id,
      },
    });

    bookingId = pendingBooking.id;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `Tour Booking: ${tour.nameENG}`,
              description: `Booking for ${numberOfGuests} guest${
                numberOfGuests > 1 ? 's' : ''
              } at ${dayjs(bookedDate)
                .tz(DEFAULT_TIMEZONE)
                .format('MMMM D, YYYY h:mm A')}`,
              images: tour.imageUrl ? [tour.imageUrl] : [],
            },
            unit_amount: convertEuroToCents(tour.pricePerPersonInEuro),
          },
          quantity: numberOfGuests,
        },
      ],
      mode: 'payment',
      success_url: `${env.NEXT_PUBLIC_SITE_URL}/tours/${tourId}`,
      cancel_url: `${env.NEXT_PUBLIC_SITE_URL}${TOURS_PAGE_PATH}`,
      metadata: {
        bookingId: String(pendingBooking.id),
        tourId: String(tourId),
        numberOfGuests: String(numberOfGuests),
        bookedDate,
        tourName: tour.nameENG,
        userId: authSession.user.id,
        email: authSession.user.email,
        name: authSession.user.name,
        role: authSession.user.role!,
      },
    });

    sessionCreated = true;

    await db.booking.update({
      where: {
        id: pendingBooking.id,
      },
      data: {
        stripeSessionId: session.id,
      },
    });

    return session.id;
  } catch (error) {
    if (bookingId && !sessionCreated) {
      await db.booking.delete({
        where: {
          id: bookingId,
        },
      });
    }

    const errorMessage = getErrorMessage(error);
    throw new Error(errorMessage);
  }
}
