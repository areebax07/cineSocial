'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock, Globe, MapPin, Navigation, Phone, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  Button, EmptyState, ErrorText, PageHeader, Spinner, inputClass, panelClass,
} from '@/components/shared/ui';

interface Cinema {
  placeId: string;
  name: string;
  address: string | null;
  rating: number | null;
  ratingCount: number | null;
  location: { lat: number; lng: number };
  openingHours: string | null;
  website: string | null;
  phone: string | null;
  mapsUrl: string;
  distanceMeters: number;
}

const formatDistance = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`);
const directions = ({ lat, lng }: Cinema['location']) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export default function ScreeningsPage() {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [radius, setRadius] = useState(5000);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const cinemas = useQuery({
    queryKey: ['cinemas', position, radius],
    enabled: !!position,
    retry: false,
    queryFn: async () =>
      (await api.get<{ items: Cinema[] }>('/screenings/nearby', { params: { ...position, radius } })).data.items,
  });

  const locate = () => {
    if (!navigator.geolocation) return setGeoError('This browser can’t share your location.');
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude });
        setLocating(false);
      },
      (err) => {
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Location is blocked. Allow it in your browser settings and try again.'
            : 'Couldn’t find your location. Try again.',
        );
        setLocating(false);
      },
      { timeout: 10000 },
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-0">
      <PageHeader title="Cinemas Near You" subtitle="Find a big screen and get there." />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button busy={locating} onClick={locate}>
          <MapPin className="h-4 w-4" /> {position ? 'Update my location' : 'Use my location'}
        </Button>
        <select value={radius} onChange={(e) => setRadius(Number(e.target.value))} aria-label="Search radius" className={cn(inputClass, 'w-auto')}>
          {[2000, 5000, 10000, 25000, 50000].map((r) => (
            <option key={r} value={r}>Within {r / 1000} km</option>
          ))}
        </select>
      </div>
      {geoError && <p role="alert" className="mb-3 text-xs text-rose-400">{geoError}</p>}
      {!position && !locating && <EmptyState title="Where are you?" hint="Share your location to see nearby cinemas." />}
      {(locating || cinemas.isLoading) && <Spinner />}
      <ErrorText error={cinemas.error} onRetry={() => cinemas.refetch()} />
      {cinemas.data?.length === 0 && <EmptyState title="No cinemas in range" hint="Try a wider radius." />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cinemas.data?.map((c, i) => (
          <motion.article
            key={c.placeId}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.04, 0.4) }}
            whileHover={{ y: -5 }}
            className={cn(panelClass, 'flex flex-col gap-2 p-5 text-xs text-zinc-400 hover:border-[#E5A93B]/50 hover:shadow-[0_14px_36px_rgba(229,169,59,0.16)]')}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-serif-editorial text-2xl text-white">{c.name}</h2>
              <span className="shrink-0 rounded-full border border-[#E5A93B]/40 px-2 py-0.5 font-mono-meta text-[11px] text-[#E5A93B]">
                {formatDistance(c.distanceMeters)}
              </span>
            </div>
            <p className="flex items-center gap-1.5">
              <Star className={cn('h-3.5 w-3.5', c.rating && 'fill-[#E5A93B] text-[#E5A93B]')} />
              {c.rating ? `${c.rating.toFixed(1)} (${c.ratingCount})` : 'Not rated'}
            </p>
            {c.address && <p>{c.address}</p>}
            {c.openingHours && <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{c.openingHours}</p>}
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
              <a href={directions(c.location)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-2xl bg-[#E5A93B] px-4 py-2 font-semibold text-[#09090B] hover:bg-[#f0b74c]">
                <Navigation className="h-3.5 w-3.5" /> Directions
              </a>
              <a href={c.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#E5A93B]">Map</a>
              {c.website && /^https?:\/\//.test(c.website) && (
                <a href={c.website} target="_blank" rel="noopener noreferrer" aria-label="Website" className="hover:text-[#E5A93B]"><Globe className="h-4 w-4" /></a>
              )}
              {c.phone && <a href={`tel:${c.phone}`} aria-label="Call cinema" className="hover:text-[#E5A93B]"><Phone className="h-4 w-4" /></a>}
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
