// THE NAMES ALONG THE ROAD, shown while riding, on the map and on the signs. ur: Urdu, at: latitude and longitude from OpenStreetMap (read through Overture Maps, 31 Dec 2026). Both rides are much shorter than in real life
import * as K from './route.js'
const z = (n) => K.zone(n)
// real places around Depalpur and Hujra Shah Muqeem in Okara district, in the order of the ride
const VILLAGE = () => [
  { s: 0, ur: 'لدھے وال', en: 'Ladhewall', at: [30.5820, 73.7007] }, { s: z('after').b + 12, ur: 'دیپالپور', en: 'Depalpur', at: [30.6692, 73.6514] }, { s: z('rail').a - 40, ur: 'اوکاڑہ', en: 'Okara', at: [30.8091, 73.4493] },
  { s: z('avenue').a + 190, ur: 'کھنگراں والا', en: 'Khangran Wala', at: [30.8321, 73.7170] }, { s: z('avenue').a + 290, ur: 'شیر گڑھ', en: 'Sher Garh', at: [30.8292, 73.7388] }, { s: z('avenue').a + 410, ur: 'راج گڑھ', en: 'Raj Garh', at: [30.7891, 73.8149] }, { s: z('finish').a - 24, ur: 'سہتی', en: 'Sehti', at: [30.7816, 73.8243] },
]
// Lahore: eight of the places on Ather's own map picture. quiet = not on the small map
const LAHORE = () => [
  { s: 0, ur: 'ریلوے اسٹیشن', en: 'Railway Station', at: [31.5723, 74.3361] }, { s: z('food').a, ur: 'اندرون لاہور', en: 'Old Lahore', at: [31.5800, 74.3256], quiet: 1 }, { s: z('mosque').a - 24, ur: 'بادشاہی مسجد', en: 'Badshahi Mosque', at: [31.5881, 74.3097] }, { s: z('darbar').a, ur: 'داتا دربار', en: 'Data Darbar', at: [31.5777, 74.3055] },
  { s: z('gpo').a + 10, ur: 'جی پی او', en: 'GPO', at: [31.5656, 74.3142] }, { s: z('zoo').a + 4, ur: 'چڑیا گھر', en: 'Lahore Zoo', at: [31.5563, 74.3259] }, { s: z('canal').a, ur: 'کینال روڈ', en: 'Canal Road', at: [31.5443, 74.3498] }, { s: z('mughal').a, ur: 'مغلپورہ', en: 'Mughalpura', at: [31.5604, 74.3794] }, { s: z('finish').a - 60, ur: 'شالامار باغ', en: 'Shalimar Gardens', at: [31.5871, 74.3825] },
]
export const PINDS = K.CITY ? LAHORE() : VILLAGE()

// THE JOURNEY IN SCENES: a few words as each part of the road begins. Urdu or Punjabi first, then English
export const SCENES = (K.CITY
  ? [['food', 'Androon Lahore, the old city'], ['mosque', 'Badshahi Masjid ahead'], ['mall', 'Mall Road, tree by tree'], ['canal', 'Nehar, the canal road'], ['railup', 'Phatak, the railway crossing'], ['finish', 'Pohanch gaye! Almost there']]
  : [['edge', 'Khet, the fields begin'], ['canal', 'Nehar, along the canal'], ['after', 'Sarson, mustard in flower'], ['railup', 'Phatak, the railway crossing'], ['village', 'Gali, the narrow lane'], ['avenue', 'Makai, the tall maize'], [1, 'Dhaan, rice standing in water'], [2, 'Simbal, the trees in red flower'], ['finish', 'Ghar! You are almost home']]).map(([n, text]) => ({ s: n === 1 ? K.SEHTI.rice[0] - 6 : n === 2 ? K.SEHTI.simbal[0] : z(n).a + 4, text }))
