import { BadGatewayException, Injectable } from '@nestjs/common';
import { NearbyCinemasDto } from './dto/nearby-cinemas.dto.js';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// Great-circle distance in meters
function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(a));
}

@Injectable()
export class ScreeningsService {
  async findNearby(dto: NearbyCinemasDto) {
    const radius = dto.radius ?? 5000;
    const limit = dto.limit ?? 20;

    const query = `
      [out:json][timeout:25];
      (
        node["amenity"="cinema"](around:${radius},${dto.lat},${dto.lng});
        way["amenity"="cinema"](around:${radius},${dto.lat},${dto.lng});
        relation["amenity"="cinema"](around:${radius},${dto.lat},${dto.lng});
      );
      out center tags;
    `;

    let response: Response;
    try {
      response = await fetch(OVERPASS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'CineSocial/1.0 (university project)',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new BadGatewayException('Could not reach the map data service, try again');
    }

    if (!response.ok) {
      throw new BadGatewayException(
        `Map data service error (${response.status}). It may be busy, try again shortly.`,
      );
    }

    const data: any = await response.json();

    const items = (data.elements ?? [])
      .map((el: any) => {
        // Nodes carry lat/lon directly; ways/relations carry a computed center
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (lat == null || lng == null) return null;

        const t = el.tags ?? {};
        const address =
          t['addr:full'] ??
          ([
            [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '),
            t['addr:city'],
          ]
            .filter(Boolean)
            .join(', ') || null);

        return {
          placeId: `osm:${el.type}/${el.id}`,
          name: t.name ?? 'Cinema',
          address,
          rating: null,
          ratingCount: null,
          location: { lat, lng },
          openNow: null,
          openingHours: t.opening_hours ?? null,
          website: t.website ?? t['contact:website'] ?? null,
          phone: t.phone ?? t['contact:phone'] ?? null,
          mapsUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
          distanceMeters: Math.round(distanceMeters(dto.lat, dto.lng, lat, lng)),
        };
      })
      .filter(Boolean)
      .sort((a: any, b: any) => a.distanceMeters - b.distanceMeters)
      .slice(0, limit);

    return { count: items.length, items };
  }
}