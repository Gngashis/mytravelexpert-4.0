import { parseStructuredItinerary } from '../src/services/conciergeItineraryExtractor';

const sample1 = `**5N/6D Sikkim & Darjeeling Classic**

*Bagdogra (IXB) → Gangtok (3N) → Darjeeling (2N) → Bagdogra*

• **Day 1:** Bagdogra (IXB) / NJP → Gangtok (125 km, 4.5–5 hrs via Teesta Valley corridor). Evening stroll on pedestrian MG Marg. (Stay: Kingston Gangtok / Rufina Pinasa)
• **Day 2:** Excursion to Tsomgo Lake (3,753 m) & Baba Mandir; optional Nathula Pass permit clearance. (Stay: Gangtok)
• **Day 3:** Gangtok local cultural highlights: Rumtek Monastery, Do Drul Chorten & Ropeway ride. (Stay: Gangtok)
• **Day 4:** Gangtok → Darjeeling via Peshok Tea Gardens (98 km, 3.5–4 hrs). Evening promenade along Chowrasta. (Stay: Divine Himalayan Resort)
• **Day 5:** Early dawn Kanchenjunga sunrise at Tiger Hill (2,590 m); Batasia Loop, Ghoom Monastery & Himalayan Zoo. (Stay: Darjeeling)
• **Day 6:** Darjeeling → Bagdogra Airport (IXB) / NJP descent (70 km, 2.5–3 hrs) for departure.`;

const sample2 = `**5N/6D North Sikkim Gentle Pacing Circuit (Senior-Friendly)**

*Bagdogra (IXB) → Gangtok (2N) → Lachung (2N) → Gangtok (1N) → Bagdogra* (2 Nights Gangtok + 2 Nights Lachung + 1 Night Gangtok)

• **Day 1:** Bagdogra (IXB) / NJP → Gangtok Arrival & Gentle Rest — Chauffeur pickup at Bagdogra; scenic ascent via Teesta Valley (4.5–5 hrs); rest and gentle stroll on pedestrian MG Marg. (Stay: Kingston Gangtok / Rufina Pinasa)
• **Day 2:** Gangtok Leisure & Low-Altitude Cultural Sights — Relaxed morning at Do Drul Chorten and Namgyal Institute of Tibetology; senior-friendly ride on Gangtok Ropeway with zero strenuous walking. (Stay: Gangtok)
• **Day 3:** Gangtok → Lachung Scenic Mountain Drive — Comfortable transfer in executive high-clearance SUV via Seven Sisters Waterfall and Singhik viewpoint (6–7 hrs with frequent tea & comfort breaks); check into warm Lachung lodge with room heating arranged. (Stay: Lachung Mountain Lodge)
• **Day 4:** Yumthang Valley of Flowers Nature Excursion — Morning drive to picturesque Yumthang Valley (3,564 m, ~1.5 hrs); enjoy flat meadow walks and rhododendron sanctuary with vehicle-equipped oxygen cylinder on standby. Skip extreme Zero Point (4,724 m) for senior comfort. Afternoon rest in Lachung. (Stay: Lachung)
• **Day 5:** Lachung → Gangtok Safe Descent (Essential Buffer Night) — Scenic daylight return drive down to Gangtok (5.5–6 hrs); evening rest at partner hotel. Staging this night in Gangtok is essential to prevent missed flights and road fatigue. (Stay: Gangtok)
• **Day 6:** Gangtok → Bagdogra Airport (IXB) / NJP Departure — Smooth morning descent via Sevoke corridor (4.5 hrs) to Bagdogra Airport for your scheduled afternoon departure flight.

> [!IMPORTANT]
> **Senior High-Altitude Safety Advisory:**
> Designed specifically for senior travelers: completely skips extreme Gurudongmar Lake (5,430 m) to prevent hypobaric hypoxia, focuses on scenic Yumthang Valley (3,564 m) with vehicle oxygen support, and eliminates dangerous same-day mountain drives to the airport.
>
> *Medical Notice: AI itineraries are for general planning only and do not constitute clinical medical advice. Please consult your family physician before visiting high-altitude Himalayan sectors.*`;

console.log('Testing Sample 1 (Classic Itinerary)...');
const res1 = parseStructuredItinerary(sample1);
console.log('Sample 1 parsed successfully:', Boolean(res1));
if (res1) {
  console.log('Title:', res1.title);
  console.log('Duration:', res1.durationLabel);
  console.log('Route:', res1.routeSummary);
  console.log('Days count:', res1.days.length);
  console.log('Day 1:', res1.days[0].title, 'Photo:', res1.days[0].photoUrl, 'Stay:', res1.days[0].stay);
  console.log('Day 5:', res1.days[4].title, 'Photo:', res1.days[4].photoUrl, 'Caption:', res1.days[4].photoCaption);
}

console.log('\nTesting Sample 2 (Senior North Sikkim Itinerary)...');
const res2 = parseStructuredItinerary(sample2);
console.log('Sample 2 parsed successfully:', Boolean(res2));
if (res2) {
  console.log('Title:', res2.title);
  console.log('Duration:', res2.durationLabel);
  console.log('Route:', res2.routeSummary);
  console.log('Has Advisory:', Boolean(res2.advisory));
  console.log('Has Medical Notice:', Boolean(res2.medicalNotice));
  console.log('Day 4 Photo:', res2.days[3].photoUrl, 'Caption:', res2.days[3].photoCaption);
}

if (!res1 || !res2 || res1.days.length !== 6 || res2.days.length !== 6) {
  console.error('FAILED unit tests!');
  process.exit(1);
} else {
  console.log('\n✅ ALL ITINERARY EXTRACTOR UNIT TESTS PASSED!');
}
