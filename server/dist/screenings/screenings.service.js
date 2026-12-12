var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { BadGatewayException, Injectable } from '@nestjs/common';
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
function distanceMeters(lat1, lng1, lat2, lng2) {
    const rad = (d) => (d * Math.PI) / 180;
    const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 +
        Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.sqrt(a));
}
let ScreeningsService = class ScreeningsService {
    async findNearby(dto) {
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
        let response;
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
        }
        catch {
            throw new BadGatewayException('Could not reach the map data service, try again');
        }
        if (!response.ok) {
            throw new BadGatewayException(`Map data service error (${response.status}). It may be busy, try again shortly.`);
        }
        const data = await response.json();
        const items = (data.elements ?? [])
            .map((el) => {
            const lat = el.lat ?? el.center?.lat;
            const lng = el.lon ?? el.center?.lon;
            if (lat == null || lng == null)
                return null;
            const t = el.tags ?? {};
            const address = t['addr:full'] ??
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
            .sort((a, b) => a.distanceMeters - b.distanceMeters)
            .slice(0, limit);
        return { count: items.length, items };
    }
};
ScreeningsService = __decorate([
    Injectable()
], ScreeningsService);
export { ScreeningsService };
//# sourceMappingURL=screenings.service.js.map