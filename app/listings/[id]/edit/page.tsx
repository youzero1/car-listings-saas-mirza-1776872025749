'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { getSupabaseClient } from '@/lib/supabase';
import Header from '@/components/Header';
import ListingForm from '@/components/ListingForm';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import type { Listing, ListingFormData } from '@/types';

export default function EditListingPage({ params }: { params: { id: string } }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchListing();
    }
  }, [user, params.id]);

  const fetchListing = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Database not configured');
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from('listings')
      .select('*')
      .eq('id', params.id)
      .eq('user_id', user?.id)
      .single();

    if (fetchError || !data) {
      setError('Listing not found or you do not have permission to edit it');
    } else {
      setListing(data as Listing);
    }
    setLoading(false);
  };

  const handleSubmit = async (formData: ListingFormData) => {
    const supabase = getSupabaseClient();
    if (!supabase || !listing) return;

    setSaving(true);
    setError('');

    const { error: updateError } = await supabase
      .from('listings')
      .update({
        make: formData.make,
        model: formData.model,
        year: Number(formData.year),
        price: Number(formData.price),
        photo_url: formData.photo_url || null,
      })
      .eq('id', listing.id)
      .eq('user_id', user?.id);

    setSaving(false);

    if (updateError) {
      setError('Failed to update listing: ' + updateError.message);
    } else {
      router.push(`/listings/${listing.id}`);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error && !listing) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-gray-600">{error}</p>
            <Link href="/" className="mt-4 inline-block text-blue-600 hover:underline">Go back home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href={`/listings/${params.id}`} className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to listing
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Listing</h1>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {listing && (
            <ListingForm
              initialData={{
                make: listing.make,
                model: listing.model,
                year: String(listing.year),
                price: String(listing.price),
                photo_url: listing.photo_url || '',
              }}
              onSubmit={handleSubmit}
              submitting={saving}
              submitLabel="Save Changes"
            />
          )}
        </div>
      </main>
    </div>
  );
}
