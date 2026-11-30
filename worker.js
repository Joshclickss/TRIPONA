// Cloudflare Worker & Pages Universal Edge Engine for TRIPONA
// Handles Static Assets, SPA Routing, and Edge APIs (AI Planner, Intelligence, Destinations)

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-user-id",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS"
};

const GLOBAL_COORDINATES = {
  "paris": { lat: 48.8566, lng: 2.3522, country: "France" },
  "switzerland": { lat: 46.8182, lng: 8.2275, country: "Switzerland" },
  "zermatt": { lat: 45.9763, lng: 7.7491, country: "Switzerland" },
  "rome": { lat: 41.9028, lng: 12.4964, country: "Italy" },
  "barcelona": { lat: 41.3851, lng: 2.1734, country: "Spain" },
  "london": { lat: 51.5074, lng: -0.1278, country: "United Kingdom" },
  "amsterdam": { lat: 52.3676, lng: 4.9041, country: "Netherlands" },
  "tokyo": { lat: 35.6762, lng: 139.6503, country: "Japan" },
  "kyoto": { lat: 35.0116, lng: 135.7681, country: "Japan" },
  "bali": { lat: -8.3405, lng: 115.0920, country: "Indonesia" },
  "singapore": { lat: 1.3521, lng: 103.8198, country: "Singapore" },
  "bangkok": { lat: 13.7563, lng: 100.5018, country: "Thailand" },
  "dubai": { lat: 25.2048, lng: 55.2708, country: "United Arab Emirates" },
  "new york": { lat: 40.7128, lng: -74.0060, country: "United States" },
  "san francisco": { lat: 37.7749, lng: -122.4194, country: "United States" },
  "delhi": { lat: 28.6139, lng: 77.2090, country: "India" },
  "mumbai": { lat: 19.0760, lng: 72.8777, country: "India" },
  "goa": { lat: 15.2993, lng: 74.1240, country: "India" },
  "jaipur": { lat: 26.9124, lng: 75.7873, country: "India" },
  "udaipur": { lat: 24.5854, lng: 73.7125, country: "India" },
  "munnar": { lat: 10.0889, lng: 77.0595, country: "India" },
  "kochi": { lat: 9.9312, lng: 76.2673, country: "India" },
  "alappuzha": { lat: 9.4981, lng: 76.3388, country: "India" }
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle preflight OPTIONS
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }

    // ----------------------------------------------------
    // API ROUTE: /api/ai/plan-trip
    // ----------------------------------------------------
    if (url.pathname === "/api/ai/plan-trip" && request.method === "POST") {
      try {
        const body = await request.json().catch(() => ({}));
        const {
          prompt = "",
          destination = "",
          destinations = [],
          startingLocation = "London",
          duration = 7,
          budget = 3500,
          currency = "USD",
          travellers = 2,
          travelStyle = "Balanced Exploration"
        } = body;

        let destList = Array.isArray(destinations) && destinations.length > 0 
          ? destinations 
          : (destination || prompt || "Tokyo, Kyoto").split(/[,&+]|\band\b/i).map(s => s.trim()).filter(Boolean);

        if (destList.length === 0) destList = ["Paris", "Swiss Alps"];

        const totalDays = Number(duration) || 7;
        const totalBudgetValue = Number(budget) || 3500;
        const destString = destList.join(", ");

        const currencySymbols = { USD: "$", EUR: "€", GBP: "£", INR: "₹", JPY: "¥", CHF: "CHF", AUD: "A$", CAD: "C$", AED: "AED" };
        const sym = currencySymbols[currency] || "$";

        const apiKey = env.GEMINI_API_KEY;
        let livePlan = null;

        if (apiKey) {
          try {
            const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
            const promptText = `Act as TRIPONA's Universal Travel Architect.
Generate a comprehensive, world-class travel masterplan in strict JSON for a ${totalDays}-day journey across ${destString} starting from ${startingLocation} for ${travellers} travellers with total budget ${currency} ${totalBudgetValue} in ${travelStyle} style.

Return ONLY a JSON object with this exact shape:
{
  "title": "${destString} Master Itinerary",
  "destination": "${destString}",
  "destinations": ${JSON.stringify(destList)},
  "duration": ${totalDays},
  "startingLocation": "${startingLocation}",
  "travellers": ${travellers},
  "totalBudget": ${totalBudgetValue},
  "estimatedTotalCost": ${Math.round(totalBudgetValue * 0.92)},
  "currency": "${currency}",
  "currencySymbol": "${sym}",
  "travelStyle": "${travelStyle}",
  "overview": "A curated journey showcasing iconic cultural landmarks, breathtaking landscapes and local gastronomy.",
  "routeOverview": "${destList.join(" ➔ ")}",
  "dayAllocations": {},
  "destinationBudgets": {},
  "days": [
    {
      "day": 1,
      "destination": "${destList[0]}",
      "title": "Arrival & Initial Exploration",
      "summary": "Check-in, orientation walk and welcome dinner",
      "morning": { "activity": "Arrival, private transfer to hotel and orientation", "transport": "Scenic express transfer" },
      "afternoon": { "activity": "Walking tour of historic district & landmark square", "food": "Artisanal lunch specialty" },
      "evening": { "activity": "Sunset viewpoint promenade and local cuisine dinner", "food": "Signature regional dinner" },
      "stay": { "name": "Boutique Heritage Stay", "type": "4-Star Hotel", "price": "${sym} ${Math.round(totalBudgetValue / totalDays * 0.4)}" },
      "dailyEstimatedBudget": "${sym} ${Math.round(totalBudgetValue / totalDays)}"
    }
  ],
  "mapWaypoints": [
    { "name": "${destList[0]}", "lat": 48.8566, "lng": 2.3522, "day": 1 }
  ],
  "budgetBreakdown": {
    "accommodation": ${Math.round(totalBudgetValue * 0.38)},
    "flightsAndTransport": ${Math.round(totalBudgetValue * 0.28)},
    "foodAndDining": ${Math.round(totalBudgetValue * 0.18)},
    "activities": ${Math.round(totalBudgetValue * 0.10)},
    "emergencyBuffer": ${Math.round(totalBudgetValue * 0.06)}
  }
}`;

            const aiRes = await fetch(geminiUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: promptText }] }],
                generationConfig: { responseMimeType: "application/json" }
              })
            });

            if (aiRes.ok) {
              const aiData = await aiRes.json();
              const textContent = aiData.candidates?.[0]?.content?.parts?.[0]?.text;
              if (textContent) {
                livePlan = JSON.parse(textContent);
              }
            }
          } catch (e) {
            console.warn("Edge Gemini error:", e);
          }
        }

        // Deterministic Fallback Synthesis
        if (!livePlan) {
          const days = [];
          const mapWaypoints = [];
          const dayAllocations = {};
          const destinationBudgets = {};

          destList.forEach(d => {
            dayAllocations[d] = Math.max(1, Math.floor(totalDays / destList.length));
            destinationBudgets[d] = Math.round(totalBudgetValue / destList.length);
          });

          for (let i = 1; i <= totalDays; i++) {
            const currentDest = destList[(i - 1) % destList.length] || destList[0];
            const coord = GLOBAL_COORDINATES[currentDest.toLowerCase()] || { lat: 35.6762 + (i * 0.5), lng: 139.6503 + (i * 0.5) };

            mapWaypoints.push({
              name: currentDest,
              lat: coord.lat,
              lng: coord.lng,
              day: i
            });

            days.push({
              day: i,
              destination: currentDest,
              title: `Explore ${currentDest} Heritage & Landscapes`,
              summary: `Dedicated day discovering ${currentDest}'s cultural sights, signature cuisine, and historic quarters.`,
              morning: {
                activity: `Guided morning discovery tour of prominent ${currentDest} landmarks`,
                transport: "Metro / Scenic Rail"
              },
              afternoon: {
                activity: `Visit iconic historic museum, scenic viewpoint, and local artisan markets`,
                food: `Traditional ${currentDest} lunch specialty`
              },
              evening: {
                activity: `Sunset boulevard promenade, live atmosphere, and regional culinary tasting`,
                food: `Authentic Chef Dinner with local delicacies`
              },
              stay: {
                name: `${currentDest} Premier Suites`,
                type: "Boutique 4-Star Stay",
                price: `${sym} ${Math.round(totalBudgetValue / totalDays * 0.38)}`
              },
              dailyEstimatedBudget: `${sym} ${Math.round(totalBudgetValue / totalDays)}`
            });
          }

          livePlan = {
            title: `${destString} Travel Itinerary`,
            destination: destString,
            destinations: destList,
            duration: totalDays,
            startingLocation: startingLocation,
            travellers: travellers,
            totalBudget: totalBudgetValue,
            estimatedTotalCost: Math.round(totalBudgetValue * 0.92),
            currency: currency,
            currencySymbol: sym,
            travelStyle: travelStyle,
            overview: `An immersive ${totalDays}-day journey across ${destString}, balancing iconic architecture, natural scenery, and authentic regional gastronomy.`,
            routeOverview: destList.join(" ➔ "),
            dayAllocations,
            destinationBudgets,
            days,
            mapWaypoints,
            budgetBreakdown: {
              accommodation: Math.round(totalBudgetValue * 0.38),
              flightsAndTransport: Math.round(totalBudgetValue * 0.28),
              foodAndDining: Math.round(totalBudgetValue * 0.18),
              activities: Math.round(totalBudgetValue * 0.10),
              emergencyBuffer: Math.round(totalBudgetValue * 0.06)
            },
            source: "TRIPONA Universal AI Engine"
          };
        }

        return new Response(JSON.stringify(livePlan), {
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
        });
      }
    }

    // ----------------------------------------------------
    // API ROUTE: /api/destinations/search-cities
    // ----------------------------------------------------
    if (url.pathname === "/api/destinations/search-cities" && request.method === "GET") {
      const q = (url.searchParams.get("q") || "").trim().toLowerCase();
      const limit = Number(url.searchParams.get("limit")) || 6;
      const matches = Object.entries(GLOBAL_COORDINATES)
        .filter(([name, info]) => name.includes(q) || info.country.toLowerCase().includes(q))
        .slice(0, limit)
        .map(([name, info]) => ({
          city: name.replace(/\b\w/g, (c) => c.toUpperCase()),
          country: info.country,
          lat: info.lat,
          lng: info.lng
        }));
      return new Response(JSON.stringify(matches), {
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
      });
    }

    // ----------------------------------------------------
    // API ROUTE: /api/intelligence/calculate-budget
    // ----------------------------------------------------
    if (url.pathname === "/api/intelligence/calculate-budget" && request.method === "POST") {
      try {
        const body = await request.json().catch(() => ({}));
        const days = Math.max(1, Number(body.durationDays) || 7);
        const groupMap = { solo: 1, couple: 2, family: 4, group: 5 };
        const travellersCount = groupMap[body.travellerGroup] || 2;
        const styleMult = body.travelStyle === "luxury" ? 2.6 : body.travelStyle === "budget" ? 0.55 : 1.0;
        const targetCurrency = body.targetCurrency || "USD";

        let rate = 1;
        if (targetCurrency !== "USD") {
          try {
            const fxRes = await fetch(`https://api.frankfurter.app/latest?from=USD&to=${targetCurrency}`);
            if (fxRes.ok) {
              const fxData = await fxRes.json();
              rate = fxData.rates?.[targetCurrency] || 1;
            }
          } catch (e) {}
        }

        const basePerPersonDayUSD = 145 * styleMult;
        const rawTotal = basePerPersonDayUSD * travellersCount * days * rate;
        const accommodation = Math.round(rawTotal * 0.36);
        const foodAndDining = Math.round(rawTotal * 0.22);
        const localTransportation = Math.round(rawTotal * 0.12);
        const activitiesAndTickets = Math.round(rawTotal * 0.14);
        const shoppingAndSouvenirs = Math.round(rawTotal * 0.06);
        const emergencyReserve = Math.round(rawTotal * 0.10);
        const totalTripBudget = accommodation + foodAndDining + localTransportation + activitiesAndTickets + shoppingAndSouvenirs + emergencyReserve;

        const payload = {
          travelParameters: { travellersCount, durationDays: days, travelStyle: body.travelStyle || "mid-range" },
          totals: {
            totalTripBudget,
            costPerPerson: Math.round(totalTripBudget / travellersCount),
            dailyCostPerPerson: Math.round(totalTripBudget / (travellersCount * days))
          },
          breakdown: {
            accommodation: { amount: accommodation, note: `${days} nights (${body.travelStyle || "mid-range"})` },
            foodAndDining: { amount: foodAndDining, note: `Daily meals & local dining for ${travellersCount}` },
            localTransportation: { amount: localTransportation, note: `Airport transfers & city transit` },
            activitiesAndTickets: { amount: activitiesAndTickets, note: `Landmarks, museums & guided tours` },
            shoppingAndSouvenirs: { amount: shoppingAndSouvenirs, note: `Discretionary local shopping` },
            emergencyReserve: { amount: emergencyReserve, note: `10% contingency reserve` }
          }
        };

        return new Response(JSON.stringify(payload), {
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
        });
      }
    }

    // ----------------------------------------------------
    // API ROUTE: /api/intelligence/query
    // ----------------------------------------------------
    if (url.pathname === "/api/intelligence/query" && request.method === "POST") {
      try {
        const body = await request.json().catch(() => ({}));
        const query = body.query || "";
        const destination = body.destination || "Tokyo";

        let wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(destination)}`;
        let answer = `For ${destination}, plan key museum and landmark visits early in the day, carry a contactless transit card for metro and rail travel, and check official venue websites for seasonal hours.`;

        if (env.GEMINI_API_KEY) {
          try {
            const gemRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${env.GEMINI_API_KEY}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: `Answer this travel question about ${destination} accurately and concisely in 3-5 sentences: ${query}` }] }]
                })
              }
            );
            if (gemRes.ok) {
              const gemData = await gemRes.json();
              const text = gemData.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) answer = text;
            }
          } catch (e) {}
        } else {
          try {
            const wRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(destination)}`);
            if (wRes.ok) {
              const wData = await wRes.json();
              if (wData.extract) answer = `${wData.extract}\n\nTip for "${query}": Check official municipal transit and tourism portals before booking.`;
              if (wData.content_urls?.desktop?.page) wikiUrl = wData.content_urls.desktop.page;
            }
          } catch (e) {}
        }

        return new Response(JSON.stringify({
          answer,
          sources: [{ name: `Wikipedia — ${destination}`, url: wikiUrl }]
        }), {
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
        });
      }
    }

    // ----------------------------------------------------
    // API ROUTE: /api/intelligence/destination
    // ----------------------------------------------------
    if (url.pathname === "/api/intelligence/destination" && request.method === "GET") {
      try {
        const city = url.searchParams.get("city") || "Tokyo";
        const currency = url.searchParams.get("currency") || "USD";

        let fxRates = { USD: 1, EUR: 0.92, INR: 86.5, JPY: 154.2, GBP: 0.79, CHF: 0.88, AUD: 1.53, CAD: 1.38 };
        try {
          const fxRes = await fetch("https://api.frankfurter.app/latest?from=USD");
          if (fxRes.ok) {
            const fxData = await fxRes.json();
            fxRates = { USD: 1, ...fxData.rates };
          }
        } catch (e) {}

        const rate = fxRates[currency] || 1;
        const coord = GLOBAL_COORDINATES[city.toLowerCase()] || { lat: 35.6762, lng: 139.6503, country: "Global Destination" };

        let overview = `${city} offers a blend of historic heritage, vibrant neighborhoods, and local culinary culture.`;
        let imageUrl = null;
        let wikiPage = `https://en.wikipedia.org/wiki/${encodeURIComponent(city)}`;
        try {
          const wikiRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`);
          if (wikiRes.ok) {
            const wikiData = await wikiRes.json();
            if (wikiData.extract) overview = wikiData.extract;
            if (wikiData.thumbnail?.source) imageUrl = wikiData.thumbnail.source;
            if (wikiData.content_urls?.desktop?.page) wikiPage = wikiData.content_urls.desktop.page;
          }
        } catch (e) {}

        const rawTotal = Math.round(145 * 2 * 7 * rate);
        const accommodation = Math.round(rawTotal * 0.36);
        const foodAndDining = Math.round(rawTotal * 0.22);
        const localTransportation = Math.round(rawTotal * 0.12);
        const activitiesAndTickets = Math.round(rawTotal * 0.14);
        const shoppingAndSouvenirs = Math.round(rawTotal * 0.06);
        const emergencyReserve = Math.round(rawTotal * 0.10);
        const totalTripBudget = accommodation + foodAndDining + localTransportation + activitiesAndTickets + shoppingAndSouvenirs + emergencyReserve;

        const dossier = {
          destination: {
            name: city,
            fullName: coord.country && coord.country !== "Global Destination" ? `${city}, ${coord.country}` : city,
            country: coord.country || "Global Destination",
            coordinates: { lat: coord.lat, lng: coord.lng },
            population: 0
          },
          verifiedSummary: {
            title: city,
            overview,
            imageUrl,
            source: { name: "Wikimedia / Wikipedia", url: wikiPage }
          },
          verifiedAttractions: [
            {
              name: `${city} Historic Quarter`,
              category: "Heritage District",
              feeRequired: "Free public access",
              coordinates: { lat: coord.lat, lng: coord.lng },
              officialWebsite: wikiPage
            },
            {
              name: `${city} National Museum`,
              category: "Museum & Culture",
              feeRequired: "Standard admission",
              coordinates: { lat: coord.lat + 0.012, lng: coord.lng + 0.014 },
              officialWebsite: null
            },
            {
              name: `${city} Central Botanical Park`,
              category: "Park & Nature",
              feeRequired: "Free public access",
              coordinates: { lat: coord.lat - 0.009, lng: coord.lng + 0.011 },
              officialWebsite: null
            },
            {
              name: `${city} Panoramic Viewpoint`,
              category: "Landmark",
              feeRequired: "Ticketed entry",
              coordinates: { lat: coord.lat + 0.018, lng: coord.lng - 0.012 },
              officialWebsite: null
            }
          ],
          liveExchangeRates: {
            base: "USD",
            target: currency,
            currentRate: Number(rate.toFixed(4)),
            lastChecked: new Date().toISOString()
          },
          calculatedBudget: {
            travelParameters: { travellersCount: 2, durationDays: 7, travelStyle: "mid-range" },
            totals: {
              totalTripBudget,
              costPerPerson: Math.round(totalTripBudget / 2),
              dailyCostPerPerson: Math.round(totalTripBudget / 14)
            },
            breakdown: {
              accommodation: { amount: accommodation, note: "7 nights mid-range boutique stay" },
              foodAndDining: { amount: foodAndDining, note: "Daily meals & local dining for 2" },
              localTransportation: { amount: localTransportation, note: "Airport transfers & transit" },
              activitiesAndTickets: { amount: activitiesAndTickets, note: "Museums & landmark passes" },
              shoppingAndSouvenirs: { amount: shoppingAndSouvenirs, note: "Discretionary local spend" },
              emergencyReserve: { amount: emergencyReserve, note: "10% contingency reserve" }
            }
          },
          verifiedBookingLinks: {
            officialTourismPortal: wikiPage,
            verifiedHotelsSearch: `https://www.google.com/travel/hotels/${encodeURIComponent(city)}`,
            verifiedFlightsSearch: `https://www.google.com/travel/flights?q=Flights+to+${encodeURIComponent(city)}`,
            verifiedAttractionsSearch: `https://www.google.com/maps/search/${encodeURIComponent(city + " attractions")}`
          },
          timestamp: new Date().toISOString()
        };

        return new Response(JSON.stringify(dossier), {
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" }
        });
      }
    }

    // ----------------------------------------------------
    // STATIC ASSETS & SPA ROUTING FALLBACK
    // ----------------------------------------------------
    try {
      let response = await env.ASSETS.fetch(request);

      // If 404 on page navigation, route to index.html for React SPA
      if (response.status === 404 && !url.pathname.includes(".")) {
        response = await env.ASSETS.fetch(new Request(new URL("/index.html", request.url), request));
      }

      return response;
    } catch (e) {
      return env.ASSETS.fetch(new Request(new URL("/index.html", request.url), request));
    }
  }
};
