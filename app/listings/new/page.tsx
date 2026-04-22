'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { getSupabaseClient } from '@/lib/supabase';
import Header from '@/components/Header';
import ListingForm from '@/components/ListingForm';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import type { ListingFormData } from '@/types';

export default function NewListingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (formData: ListingFormData) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    setSubmitting(true);
    setError('');

    const { data, error: insertError } = await supabase
      .from('listings')
      .insert({
        user_id: user.id,
        make: formData.make,
        model: formData.model,
        year: Number(formData.year),
        price: Number(formData.price),
        photo_url: formData.photo_url || null,
      })
      .select()
      .single();

    setSubmitting(false);

    if (insertError) {
      setError('Failed to create listing: ' + insertError.message);
    } else if (data) {
      router.push(`/listings/${data.id}`);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to listings
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Listing</h1>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <ListingForm
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel="Create Listing"
          />
        </div>
      </main>
    </div>
  );
}
