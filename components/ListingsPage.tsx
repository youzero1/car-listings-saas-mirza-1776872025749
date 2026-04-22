'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/components/AuthProvider';
import { getSupabaseClient } from '@/lib/supabase';
import { Search, Plus, Car, DollarSign, Calendar, Edit, Trash2, AlertCircle, Database } from 'lucide-react';
import type { Listing } from '@/types';

export default function ListingsPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dbConfigured, setDbConfigured] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchListings = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setDbConfigured(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    let query = supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (debouncedSearch.trim()) {
      const term = `%${debouncedSearch.trim()}%`;
      query = query.or(`make.ilike.${term},model.ilike.${term}`);
    }

    const { data, error: fetchError } = await query;

    if (fetchError) {
      setError('Failed to load listings: ' + fetchError.message);
    } else {
      setListings((data as Listing[]) || []);
    }
    setLoading(false);
  }, [debouncedSearch]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleDelete = async (listing: Listing) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setDeletingId(listing.id);
    const { error: deleteError } = await supabase
      .from('listings')
      .delete()
      .eq('id', listing.id)
      .eq('user_id', user?.id);

    if (deleteError) {
      setError('Failed to delete listing');
    } else {
      setListings(prev => prev.filter(l => l.id !== listing.id));
    }
    setDeletingId(null);
  };

  if (!dbConfigured) {
    return (
      <div className="text-center py-20">
        <Database className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Database Not Configured</h2>
        <p className="text-gray-500 max-w-md mx-auto">
          Please set up your Supabase environment variables (<code className="bg-gray-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="bg-gray-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) to get started.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Car Listings</h1>
          <p className="text-gray-500 mt-1">Find your perfect car</p>
        </div>
        <Link href="/listings/new" className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" />
          Post a Listing
        </Link>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          placeholder="Search by make or model..."
          className="input-field pl-11 py-3 text-base"
        />
      </div>

      {error && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card animate-pulse">
              <div className="h-48 bg-gray-200"></div>
              <div className="p-4 space-y-3">
                <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-20">
          <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            {debouncedSearch ? 'No listings found' : 'No listings yet'}
          </h2>
          <p className="text-gray-500 mb-6">
            {debouncedSearch
              ? `No cars match "${debouncedSearch}". Try a different search.`
              : 'Be the first to post a car listing!'}
          </p>
          {!debouncedSearch && (
            <Link href="/listings/new" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Post First Listing
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map(listing => (
            <ListingCard
              key={listing.id}
              listing={listing}
              isOwner={user?.id === listing.user_id}
              onDelete={handleDelete}
              isDeleting={deletingId === listing.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ListingCard({
  listing,
  isOwner,
  onDelete,
  isDeleting,
}: {
  listing: Listing;
  isOwner: boolean;
  onDelete: (listing: Listing) => void;
  isDeleting: boolean;
}) {
  return (
    <div className="card group hover:shadow-md transition-shadow duration-200">
      <Link href={`/listings/${listing.id}`}>
        <div className="relative h-48 bg-gray-100">
          {listing.photo_url ? (
            <Image
              src={listing.photo_url}
              alt={`${listing.year} ${listing.make} ${listing.model}`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-200"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <Car className="w-12 h-12 text-gray-300" />
            </div>
          )}
          {isOwner && (
            <span className="absolute top-2 right-2 bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-full">
              Your listing
            </span>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/listings/${listing.id}`}>
          <h3 className="font-bold text-gray-900 text-lg hover:text-blue-600 transition-colors">
            {listing.year} {listing.make} {listing.model}
          </h3>
        </Link>

        <div className="flex items-center gap-1 mt-1">
          <DollarSign className="w-4 h-4 text-blue-600" />
          <span className="text-blue-600 font-bold text-lg">
            {Number(listing.price).toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-1 text-gray-500 text-sm mt-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{new Date(listing.created_at).toLocaleDateString()}</span>
        </div>

        {isOwner && (
          <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
            <Link
              href={`/listings/${listing.id}/edit`}
              className="flex-1 btn-secondary flex items-center justify-center gap-1.5 text-sm py-1.5"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit
            </Link>
            <button
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.preventDefault();
                onDelete(listing);
              }}
              disabled={isDeleting}
              className="flex-1 btn-danger flex items-center justify-center gap-1.5 text-sm py-1.5 disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isDeleting ? '...' : 'Delete'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
