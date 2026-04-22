'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { Car, Plus, LogOut, User } from 'lucide-react';

export default function Header() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-gray-900 hover:text-blue-600 transition-colors">
            <div className="bg-blue-600 rounded-lg p-1.5">
              <Car className="w-5 h-5 text-white" />
            </div>
            CarListings
          </Link>

          <nav className="flex items-center gap-3">
            {user && (
              <>
                <span className="hidden sm:flex items-center gap-1.5 text-sm text-gray-600">
                  <User className="w-4 h-4" />
                  {user.email}
                </span>
                <Link
                  href="/listings/new"
                  className="btn-primary flex items-center gap-2 text-sm py-2"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">New Listing</span>
                  <span className="sm:hidden">New</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="btn-secondary flex items-center gap-2 text-sm py-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
