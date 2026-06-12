'use client';

import { useState } from 'react';

import { PaymentStatus } from '@prisma/client';

type BookingListItem = {
  id: number;
  createdAt: string;
  bookedDate: string;
  numberOfGuests: number;
  totalPriceInEuro: number;
  paymentStatus: PaymentStatus;
  tourName: string;
  userName: string;
  userEmail: string;
};

type SortBy =
  | 'createdAt'
  | 'bookedDate'
  | 'numberOfGuests'
  | 'totalPriceInEuro'
  | 'paymentStatus'
  | 'tourName'
  | 'userName'
  | 'userEmail';

type BookingsClientProps = {
  bookings: BookingListItem[];
};

const BookingsClient = ({ bookings }: BookingsClientProps) => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<PaymentStatus | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const normalizedSearch = search.trim().toLowerCase();

  const filteredBookings = bookings
    .filter(booking => {
      if (status && booking.paymentStatus !== status) {
        return false;
      }

      if (dateFrom) {
        const fromDate = new Date(`${dateFrom}T00:00:00`).getTime();
        if (new Date(booking.createdAt).getTime() < fromDate) {
          return false;
        }
      }

      if (dateTo) {
        const toDate = new Date(`${dateTo}T23:59:59.999`).getTime();
        if (new Date(booking.createdAt).getTime() > toDate) {
          return false;
        }
      }

      if (normalizedSearch) {
        const searchableText = [
          booking.tourName,
          booking.userName,
          booking.userEmail,
        ]
          .join(' ')
          .toLowerCase();

        if (!searchableText.includes(normalizedSearch)) {
          return false;
        }
      }

      return true;
    })
    .sort((firstBooking, secondBooking) => {
      const direction = sortOrder === 'asc' ? 1 : -1;

      switch (sortBy) {
        case 'createdAt':
          return (
            (new Date(firstBooking.createdAt).getTime() -
              new Date(secondBooking.createdAt).getTime()) *
            direction
          );
        case 'bookedDate':
          return (
            (new Date(firstBooking.bookedDate).getTime() -
              new Date(secondBooking.bookedDate).getTime()) *
            direction
          );
        case 'numberOfGuests':
          return (
            (firstBooking.numberOfGuests - secondBooking.numberOfGuests) *
            direction
          );
        case 'totalPriceInEuro':
          return (
            (firstBooking.totalPriceInEuro - secondBooking.totalPriceInEuro) *
            direction
          );
        case 'paymentStatus':
          return (
            firstBooking.paymentStatus.localeCompare(secondBooking.paymentStatus) *
            direction
          );
        case 'tourName':
          return firstBooking.tourName.localeCompare(secondBooking.tourName) * direction;
        case 'userName':
          return firstBooking.userName.localeCompare(secondBooking.userName) * direction;
        case 'userEmail':
          return (
            firstBooking.userEmail.localeCompare(secondBooking.userEmail) * direction
          );
        default:
          return 0;
      }
    });

  const toggleSort = (nextSortBy: SortBy) => {
    if (sortBy === nextSortBy) {
      setSortOrder(currentOrder => (currentOrder === 'asc' ? 'desc' : 'asc'));
      return;
    }

    setSortBy(nextSortBy);
    setSortOrder('asc');
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('');
    setDateFrom('');
    setDateTo('');
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  const renderSortLabel = (label: string, column: SortBy) => {
    const isActive = sortBy === column;
    const arrow = isActive ? (sortOrder === 'asc' ? ' ↑' : ' ↓') : '';

    return `${label}${arrow}`;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Bookings & Payments</h1>
      </div>

      <div className="bg-white-100 p-4 rounded grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <div className="xl:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search
          </label>
          <input
            type="text"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Tour, customer name, or email"
            className="w-full border border-gray-300 px-4 py-3 rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Status
          </label>
          <select
            value={status}
            onChange={event =>
              setStatus(event.target.value as PaymentStatus | '')
            }
            className="w-full border border-gray-300 px-4 py-3 rounded bg-white-100"
          >
            <option value="">All statuses</option>
            <option value={PaymentStatus.PENDING}>Pending</option>
            <option value={PaymentStatus.DECLINED}>Declined</option>
            <option value={PaymentStatus.COMPLETED}>Completed</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date From
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={event => setDateFrom(event.target.value)}
            className="w-full border border-gray-300 px-4 py-3 rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date To
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={event => setDateTo(event.target.value)}
            className="w-full border border-gray-300 px-4 py-3 rounded"
          />
        </div>
        <div className="flex gap-3 xl:col-span-5">
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 border border-gray-400 rounded hover:bg-gray-100"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="table-auto w-full border-collapse border border-gray-200 bg-white-100">
          <thead className="bg-gray-100">
            <tr>
              <SortableHeader onClick={() => toggleSort('createdAt')}>
                {renderSortLabel('Payment Recorded At', 'createdAt')}
              </SortableHeader>
              <SortableHeader onClick={() => toggleSort('bookedDate')}>
                {renderSortLabel('Booked Date', 'bookedDate')}
              </SortableHeader>
              <SortableHeader onClick={() => toggleSort('numberOfGuests')}>
                {renderSortLabel('Number of Guests', 'numberOfGuests')}
              </SortableHeader>
              <SortableHeader onClick={() => toggleSort('totalPriceInEuro')}>
                {renderSortLabel('Total Price (€)', 'totalPriceInEuro')}
              </SortableHeader>
              <SortableHeader onClick={() => toggleSort('paymentStatus')}>
                {renderSortLabel('Payment Status', 'paymentStatus')}
              </SortableHeader>
              <SortableHeader onClick={() => toggleSort('tourName')}>
                {renderSortLabel('Tour Name', 'tourName')}
              </SortableHeader>
              <SortableHeader onClick={() => toggleSort('userName')}>
                {renderSortLabel('User Name', 'userName')}
              </SortableHeader>
              <SortableHeader onClick={() => toggleSort('userEmail')}>
                {renderSortLabel('User Email', 'userEmail')}
              </SortableHeader>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.map(booking => (
              <tr key={booking.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 border border-gray-200">
                  {new Date(booking.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {new Date(booking.bookedDate).toLocaleString()}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {booking.numberOfGuests}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {booking.totalPriceInEuro.toFixed(2)}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {formatPaymentStatus(booking.paymentStatus)}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {booking.tourName}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {booking.userName}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {booking.userEmail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filteredBookings.length && (
          <p className="py-6 text-center text-gray-500">
            No bookings match the current filters.
          </p>
        )}
      </div>
    </div>
  );
};

const SortableHeader = ({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) => (
  <th className="px-4 py-2 text-left border border-gray-200 whitespace-nowrap">
    <button type="button" onClick={onClick} className="hover:underline">
      {children}
    </button>
  </th>
);

function formatPaymentStatus(status: PaymentStatus) {
  switch (status) {
    case PaymentStatus.PENDING:
      return 'Pending';
    case PaymentStatus.DECLINED:
      return 'Declined';
    case PaymentStatus.COMPLETED:
      return 'Completed';
    default:
      return status;
  }
}

export default BookingsClient;
