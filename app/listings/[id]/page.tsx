'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/components/AuthProvider';
import { getSupabaseClient } from '@/lib/supabase';
import Header from '@/components/Header';
import { ArrowLeft, Edit, Trash2, Calendar, DollarSign, Car, User, AlertCircle } from 'lucide-react';
import type { Listing } from '@/types';

export default function ListingDetailPage({ params }: { params: { id: string } }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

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
      .single();

    if (fetchError) {
      setError('Listing not found');
    } else {
      setListing(data as Listing);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!listing || !confirm('Are you sure you want to delete this listing?')) return;

    const supabase = getSupabaseClient();
    if (!supabase) return;

    setDeleting(true);
    const { error: deleteError } = await supabase
      .from('listings')
      .delete()
      .eq('id', listing.id)
      .eq('user_id', user?.id);

    if (deleteError) {
      setError('Failed to delete listing');
      setDeleting(false);
    } else {
      router.push('/');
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

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-gray-600">{error || 'Listing not found'}</p>
            <Link href="/" className="mt-4 inline-block text-blue-600 hover:underline">Go back home</Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === listing.user_id;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to listings
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="relative h-80 sm:h-96 bg-gray-100">
            {listing.photo_url ? (
              <Image
                src={listing.photo_url}
                alt={`${listing.year} ${listing.make} ${listing.model}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 896px"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <Car className="w-20 h-20 text-gray-300" />
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {listing.year} {listing.make} {listing.model}
                </h1>
                <div className="flex items-center gap-1 mt-2">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                  <span className="text-2xl font-bold text-blue-600">
                    {Number(listing.price).toLocaleString('en-US', { minimumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              {isOwner && (
                <div className="flex gap-3">
                  <Link
                    href={`/listings/${listing.id}/edit`}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="btn-danger flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    {deleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Car className="w-4 h-4" />
                  Make
                </div>
                <p className="font-semibold text-gray-900">{listing.make}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Car className="w-4 h-4" />
                  Model
                </div>
                <p className="font-semibold text-gray-900">{listing.model}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Calendar className="w-4 h-4" />
                  Year
                </div>
                <p className="font-semibold text-gray-900">{listing.year}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <DollarSign className="w-4 h-4" />
                  Price
                </div>
                <p className="font-semibold text-gray-900">
                  ${Number(listing.price).toLocaleString()}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <User className="w-4 h-4" />
                  Listed by
                </div>
                <p className="font-semibold text-gray-900">
                  {isOwner ? 'You' : 'Another user'}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Calendar className="w-4 h-4" />
                  Listed on
                </div>
                <p className="font-semibold text-gray-900">
                  {new Date(listing.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
