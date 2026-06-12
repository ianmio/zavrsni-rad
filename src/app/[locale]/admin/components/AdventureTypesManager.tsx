'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';

import {
  createAdventureType,
  deleteAdventureType,
  updateAdventureType,
} from '@server/actions/adventure-type';

type AdventureTypeOption = {
  id: number;
  slug: string;
  nameENG: string;
  nameCRO: string;
};

type AdventureTypesManagerProps = {
  adventureTypes: AdventureTypeOption[];
};

const emptyFormState = {
  id: null as number | null,
  slug: '',
  nameENG: '',
  nameCRO: '',
};

const AdventureTypesManager = ({
  adventureTypes,
}: AdventureTypesManagerProps) => {
  const router = useRouter();
  const [formState, setFormState] = useState(emptyFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = formState.id !== null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    const payload = {
      slug: formState.slug.trim(),
      nameENG: formState.nameENG.trim(),
      nameCRO: formState.nameCRO.trim(),
    };

    const result = isEditing
      ? await updateAdventureType(formState.id!, payload)
      : await createAdventureType(payload);

    if (result.success) {
      toast.success(result.message);
      setFormState(emptyFormState);
      router.refresh();
    } else {
      toast.error(result.message);
    }

    setIsSubmitting(false);
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      'Delete this adventure type? It will also remove the category assignment from tours.'
    );

    if (!confirmed) {
      return;
    }

    const result = await deleteAdventureType(id);

    if (result.success) {
      toast.success(result.message);

      if (formState.id === id) {
        setFormState(emptyFormState);
      }

      router.refresh();
      return;
    }

    toast.error(result.message);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-2">Adventure Types</h1>
        <p className="text-sm text-gray-600">
          Manage reusable categories used across tours and public filters.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white-100 p-4 rounded space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-1">
              Slug
            </label>
            <input
              id="slug"
              type="text"
              value={formState.slug}
              onChange={event =>
                setFormState(prev => ({
                  ...prev,
                  slug: event.target.value,
                }))
              }
              className="py-2 px-4 border rounded w-full"
              placeholder="via-ferrata"
              required
            />
          </div>

          <div>
            <label
              htmlFor="nameENG"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Name (English)
            </label>
            <input
              id="nameENG"
              type="text"
              value={formState.nameENG}
              onChange={event =>
                setFormState(prev => ({
                  ...prev,
                  nameENG: event.target.value,
                }))
              }
              className="py-2 px-4 border rounded w-full"
              required
            />
          </div>

          <div>
            <label
              htmlFor="nameCRO"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Name (Croatian)
            </label>
            <input
              id="nameCRO"
              type="text"
              value={formState.nameCRO}
              onChange={event =>
                setFormState(prev => ({
                  ...prev,
                  nameCRO: event.target.value,
                }))
              }
              className="py-2 px-4 border rounded w-full"
              required
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-500 text-white-100 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {isEditing ? 'Update Adventure Type' : 'Create Adventure Type'}
          </button>
          {isEditing && (
            <button
              type="button"
              onClick={() => setFormState(emptyFormState)}
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
            >
              Cancel Editing
            </button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="table-auto w-full border-collapse border border-gray-200 bg-white-100">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left border border-gray-200">Slug</th>
              <th className="px-4 py-2 text-left border border-gray-200">
                English Name
              </th>
              <th className="px-4 py-2 text-left border border-gray-200">
                Croatian Name
              </th>
              <th className="px-4 py-2 text-left border border-gray-200">Actions</th>
            </tr>
          </thead>
          <tbody>
            {adventureTypes.map(adventureType => (
              <tr key={adventureType.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 border border-gray-200">
                  {adventureType.slug}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {adventureType.nameENG}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  {adventureType.nameCRO}
                </td>
                <td className="px-4 py-2 border border-gray-200">
                  <div className="flex gap-2">
                    <button
                      className="px-3 py-1 bg-green-500 text-white-100 rounded"
                      onClick={() => setFormState(adventureType)}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      className="px-3 py-1 bg-red-500 text-white-100 rounded"
                      onClick={() => handleDelete(adventureType.id)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdventureTypesManager;
