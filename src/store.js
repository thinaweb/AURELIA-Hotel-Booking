// Shared state saved in Browser LocalStorage (no backend / database needed)
import { ref, watch, computed } from 'vue'

function useLocalList(key, seed) {
  let initial = seed
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) initial = JSON.parse(raw)
  } catch {
    /* ignore broken storage and use seed */
  }
  const data = ref(initial)
  watch(data, (v) => localStorage.setItem(key, JSON.stringify(v)), { deep: true })
  return data
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const photo = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=85`
export const photos = {
  hero1: photo('1566073771259-6a8506099945', 1800),
  hero2: photo('1582719478250-c89cae4dc85b', 1800),
  hero3: photo('1571896349842-33c89424de2d', 1800),
  lagoon: photo('1571896349842-33c89424de2d', 1000),
  villas: photo('1582719478250-c89cae4dc85b', 1000),
  spa: photo('1540555700478-4be289fbecef', 1000),
  interior: photo('1618773928121-c32242e63f39', 1400),
  dining: photo('1414235077428-338989a2e8c0', 1000),
  member: photo('1590490360182-c33d57733427', 1000),
  lobby: photo('1542314831-068cd1dbfeeb', 1200),
}

/* ---------- Seed data ---------- */
const seedUsers = [
  { id: 'u1', fullName: 'Aurelia Guest', email: 'guest@aurelia.com', password: '123456' },
]

const seedRooms = [
  {
    id: 'r1', name: 'Horizon Infinity Pool Villa', category: 'Ocean Villas', price: 680, quantity: 3, area: '185 m²', guests: 4,
    img: photo('1618773928121-c32242e63f39'),
    description: 'Cantilevered cliffside villa featuring a heated infinity plunge pool, travertine sun terrace and dedicated butler service.',
    amenities: ['Infinity Pool', '24h Butler', 'Sea View', 'Chauffeur', 'Soaking Tub'],
  },
  {
    id: 'r2', name: 'Emerald Lagoon Villa', category: 'Ocean Villas', price: 790, quantity: 2, area: '215 m²', guests: 4,
    img: photo('1582719478250-c89cae4dc85b'),
    description: 'Direct access to the tranquil coastal lagoon with shaded outdoor dining sala and private botanical courtyard.',
    amenities: ['Lagoon Access', 'Private Sala', 'Spa Credit', 'King Bed'],
  },
  {
    id: 'r3', name: 'Botanical Garden Suite', category: 'Garden Suites', price: 460, quantity: 5, area: '110 m²', guests: 2,
    img: photo('1590490360182-c33d57733427'),
    description: 'Surrounded by frangipani gardens, with handcrafted teak furnishings, outdoor rain shower and a deep soaking tub.',
    amenities: ['Garden Terrace', 'Rain Shower', 'Breakfast Included', 'Espresso Bar'],
  },
  {
    id: 'r4', name: 'Limestone Terrace Suite', category: 'Garden Suites', price: 520, quantity: 4, area: '128 m²', guests: 3,
    img: photo('1591088398332-8a7791972843'),
    description: 'Minimalist sanctuary with warm limestone walls, expansive shaded daybed terrace and serene morning light.',
    amenities: ['Daybed Terrace', 'Late Check-Out', 'Wine Cellar', 'Yoga Mats'],
  },
  {
    id: 'r5', name: 'Aurelia Sky Penthouse', category: 'Penthouse', price: 1250, quantity: 1, area: '320 m²', guests: 6,
    img: photo('1578683010236-d716f9a3f461'),
    description: 'Our crown residence spanning the top floor with 360° coastal panoramas, private chef kitchen and rooftop pool.',
    amenities: ['Rooftop Pool', 'Private Chef', '360° Panorama', 'Chauffeur', '3 Bedrooms'],
  },
  {
    id: 'r6', name: 'Sanctuary Crown Residence', category: 'Penthouse', price: 1490, quantity: 1, area: '380 m²', guests: 6,
    img: photo('1566665797739-1674de7a421a'),
    description: 'Unmatched privacy with a private spa suite, panoramic glass lounge, cinema room and sunset dining deck.',
    amenities: ['Private Spa', 'Cinema Room', 'Sunset Deck', '24h Concierge'],
  },
]

const seedGuests = [
  { id: 'g1', guestId: 'G-001', fullName: 'Sok Dara', gender: 'Male', dob: '1998-04-12', email: 'dara@example.com', phone: '012345678', nationality: 'Cambodian' },
  { id: 'g2', guestId: 'G-002', fullName: 'Chan Sophea', gender: 'Female', dob: '2000-09-30', email: 'sophea@example.com', phone: '098765432', nationality: 'Cambodian' },
]

const seedFeedbacks = [
  { id: 'f1', name: 'Elena Rostova', email: 'elena@example.com', category: 'Service', rating: 5, comment: 'The twilight infinity pool overlooking the cliffs felt surreal. Impeccable butler service from arrival to departure.', recommend: true },
  { id: 'f2', name: 'Sovannarith Sok', email: 'rith@example.com', category: 'Facilities', rating: 5, comment: 'Architectural perfection. Calm emerald stone, warm teak, and the thermal spa ritual was deeply restorative.', recommend: true },
]

/* ---------- Collections ---------- */
export const users = useLocalList('aurelia_users', seedUsers)
export const rooms = useLocalList('aurelia_rooms', seedRooms)
export const guests = useLocalList('aurelia_guests', seedGuests)
export const bookings = useLocalList('aurelia_bookings', [])
export const messages = useLocalList('aurelia_messages', [])
export const feedbacks = useLocalList('aurelia_feedbacks', seedFeedbacks)
export const profiles = useLocalList('aurelia_profiles', [])

/* ---------- Session ---------- */
export const session = useLocalList('aurelia_session', null)
export const isLoggedIn = computed(() => !!session.value)

export function loginUser(user) {
  session.value = { id: user.id, fullName: user.fullName, email: user.email }
}
export function logoutUser() {
  session.value = null
}

/* ---------- Room categories ---------- */
export const categoryStyle = {
  'Ocean Villas': { icon: '🌊', img: photo('1582719478250-c89cae4dc85b') },
  'Garden Suites': { icon: '🌿', img: photo('1590490360182-c33d57733427') },
  Penthouse: { icon: '👑', img: photo('1578683010236-d716f9a3f461') },
  'Deluxe Rooms': { icon: '🛏️', img: photo('1618773928121-c32242e63f39') },
}
export const categories = Object.keys(categoryStyle)
export const roomImg = (r) => r.img || categoryStyle[r.category]?.img || ''
