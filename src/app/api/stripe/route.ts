import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

import env from '@env';
import { PaymentStatus } from '@prisma/client';
import { db } from '@server/db';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import nodemailer from 'nodemailer';
import Stripe from 'stripe';

import { DEFAULT_TIMEZONE, TOURS_PAGE_PATH } from '@utils/constants';
import stripe from '@utils/stripe';

import { SessionMetadata } from '@types';

dayjs.extend(utc);
dayjs.extend(timezone);

async function sendAdminNotificationEmail(
  customerName: string,
  customerEmail: string,
  tourDetails: string
) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: env.GMAIL_USER,
      pass: env.GMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    to: env.TO_GMAIL,
    subject: 'New Booking Received',
    html: `
      <p>Hello Ian,</p>
      <p>A new booking has been made with the following details:</p>
      <p><strong>Customer Name:</strong> ${customerName}</p>
      <p><strong>Email:</strong> ${customerEmail}</p>
      <p>${tourDetails}</p>
      <p>Please check the dashboard for more information.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Admin notification email sent successfully.');
  } catch (error) {
    console.error('Error sending admin email:', error);
  }
}

async function sendConfirmationEmail(
  email: string,
  name: string,
  tourDetails: string
) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: env.GMAIL_USER,
      pass: env.GMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    to: email,
    subject: 'Booking Confirmation',
    html: `
      <p>Dear ${name},</p>
      <p>Thank you for booking with us! Here are your booking details:</p>
      <p>${tourDetails}</p>
      <p>We look forward to seeing you soon!</p>
      <p>Best regards,</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Confirmation email sent successfully.');
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

export async function POST(req: Request) {
  const body = await req.text();
  const sig = (await headers()).get('Stripe-Signature') as string;
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;
  try {
    if (!sig || !webhookSecret) {
      throw new Error('Missing Stripe signature or webhook secret');
    }
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.log(err);
    return new Response('Invalid stripe webhook request', { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const metadata = session.metadata as SessionMetadata | null;

      if (!metadata?.bookingId) {
        break;
      }

      const existingBooking = await db.booking.findUnique({
        where: {
          id: Number(metadata.bookingId),
        },
      });

      if (!existingBooking) {
        break;
      }

      const booking = await db.booking.update({
        where: {
          id: existingBooking.id,
        },
        data: {
          paymentStatus: PaymentStatus.COMPLETED,
          stripeSessionId: session.id,
          stripePaymentIntentId:
            typeof session.payment_intent === 'string'
              ? session.payment_intent
              : session.payment_intent?.id ?? null,
        },
      });

      if (
        existingBooking.paymentStatus !== PaymentStatus.COMPLETED &&
        session.customer_details?.email
      ) {
        const tourDetails = `
        Booking ID: ${booking.id}<br>
        Tour Name: ${metadata.tourName}<br>
        Date: ${dayjs(metadata.bookedDate).tz(DEFAULT_TIMEZONE).format('MMMM D, YYYY h:mm A')}<br>
        Number of Guests: ${metadata.numberOfGuests}<br>
        Total Price: €${Number(booking.totalPriceInEuro).toFixed(2)}
      `;

        await sendConfirmationEmail(
          session.customer_details.email,
          session.customer_details.name || 'Guest',
          tourDetails
        );

        await sendAdminNotificationEmail(
          session.customer_details.name || 'Guest',
          session.customer_details.email,
          tourDetails
        );
      }

      console.log('Booking updated successfully for completed session.');
      break;
    }

    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;

      await db.booking.updateMany({
        where: {
          stripePaymentIntentId: paymentIntent.id,
        },
        data: {
          paymentStatus: PaymentStatus.COMPLETED,
        },
      });
      console.log('Payment succeeded. Status updated.');
      break;
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;

      await db.booking.updateMany({
        where: {
          stripePaymentIntentId: paymentIntent.id,
        },
        data: {
          paymentStatus: PaymentStatus.DECLINED,
        },
      });
      console.log('Payment failed. Status updated.');
      break;
    }

    case 'checkout.session.expired':
    case 'checkout.session.async_payment_failed': {
      const session = event.data.object as Stripe.Checkout.Session;

      await db.booking.updateMany({
        where: {
          stripeSessionId: session.id,
        },
        data: {
          paymentStatus: PaymentStatus.DECLINED,
        },
      });
      console.log('Checkout expired or async payment failed. Status updated.');
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  revalidatePath('/');
  revalidatePath(TOURS_PAGE_PATH);
  revalidatePath('/admin/bookings');
  revalidatePath('/user/bookings');

  return new Response('OK', { status: 200 });
}
