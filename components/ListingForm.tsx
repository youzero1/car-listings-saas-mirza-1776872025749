'use client';

import { useState } from 'react';

export interface ListingFormData {
  make: string;
  model: string;
  year: string;
  price: string;
  photo_url: string;
}

interface ListingFormProps {
  initialData?: ListingFormData;
  onSubmit: (data: ListingFormData) => Promise<void>;
  submitting: boolean;
  submitLabel: string;
}

export default function ListingForm({
  initialData,
  onSubmit,
  submitting,
  submitLabel,
}: ListingFormProps) {
  const [formData, setFormData] = useState<ListingFormData>(
    initialData || {
      make: '',
      model: '',
      year: '',
      price: '',
      photo_url: '',
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Make
          </label>
          <input
            type="text"
            name="make"
            value={formData.make}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g. Toyota"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Model
          </label>
          <input
            type="text"
            name="model"
            value={formData.model}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g. Camry"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Year
          </label>
          <input
            type="number"
            name="year"
            value={formData.year}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g. 2020"
            min="1900"
            max={new Date().getFullYear() + 1}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Price (USD)
          </label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g. 15000"
            min="0"
            step="1"
            required
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Photo URL (optional)
        </label>
        <input
          type="url"
          name="photo_url"
          value={formData.photo_url}
          onChange={handleChange}
          className="input-field"
          placeholder="https://example.com/photo.jpg"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full py-3 text-base"
      >
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
