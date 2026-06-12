'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { getAdventureTypes } from '@server/actions/adventure-type';
import { createTour } from '@server/actions/tour';

import TourForm from '../TourForm';

export default function CreateTour() {
  const router = useRouter();
  const [adventureTypes, setAdventureTypes] = useState<
    { id: number; nameENG: string; nameCRO: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAdventureTypes = async () => {
      try {
        const data = await getAdventureTypes();
        setAdventureTypes(data);
      } catch (error) {
        console.error('Error fetching adventure types:', error);
        toast.error('Failed to load adventure types');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdventureTypes();
  }, []);

  const handleCreateTour = async (data: any) => {
    const res = await createTour(data);

    if (res?.success) {
      router.push('/admin/tours');
    } else {
      alert('Error creating tour');
      toast.error('Error creating tour');
    }
  };

  if (isLoading) {
    return <p className="max-w-7xl mx-auto p-4">Loading...</p>;
  }

  return (
    <TourForm
      actionType="create"
      adventureTypes={adventureTypes}
      onSubmit={handleCreateTour}
    />
  );
}
