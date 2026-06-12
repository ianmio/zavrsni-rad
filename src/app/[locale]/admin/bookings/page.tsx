import { getAllBookings } from '@server/actions/booking';

import BookingsClient from './BookingsClient';

const Bookings = async () => {
  const bookings = await getAllBookings();

  const normalizedBookings = bookings.map(booking => ({
    id: booking.id,
    createdAt: booking.createdAt.toISOString(),
    bookedDate: booking.bookedDate.toISOString(),
    numberOfGuests: booking.numberOfGuests,
    totalPriceInEuro: Number(booking.totalPriceInEuro),
    paymentStatus: booking.paymentStatus,
    tourName: booking.tour.nameENG,
    userName: booking.user.name,
    userEmail: booking.user.email,
  }));

  return <BookingsClient bookings={normalizedBookings} />;
};

export default Bookings;
