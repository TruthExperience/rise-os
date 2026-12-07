// Legacy alias for POST /api/pitboss/setups/recommend.
//
// This route held a full copy of the recommend handler that started as the
// original and then drifted: it never gained the track-archetype starter layer,
// so the same request produced a different setup depending on which of the two
// URLs a client called. Rather than maintain two generators, this path now
// serves the canonical handler so both URLs are identical by construction.

export const dynamic = 'force-dynamic';

export { POST } from '@/app/api/pitboss/setups/recommend/route';
