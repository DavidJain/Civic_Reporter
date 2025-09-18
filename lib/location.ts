export interface LocationData {
  latitude: number
  longitude: number
  accuracy: number
  address: string
}

// Real Vijayawada area names and localities
export const VIJAYAWADA_AREAS = [
  "Governorpet",
  "Labbipet",
  "Patamata",
  "Benz Circle",
  "Gunadala",
  "Kankipadu",
  "Nunna",
  "Gannavaram",
  "Ibrahimpatnam",
  "Mylavaram",
  "Tadepalli",
  "Mangalagiri",
  "Guntur Road",
  "Eluru Road",
  "Bandar Road",
  "Ring Road",
  "Vijayawada Junction",
  "Pandit Nehru Bus Station",
  "Indira Gandhi Stadium",
  "Prakasam Barrage",
  "Bhavani Island",
  "Kondapalli",
  "Jaggayyapeta",
  "Tiruvuru",
  "Vuyyuru",
  "Hanuman Junction",
  "Machilipatnam Road",
  "Buckingham Canal",
  "Krishna River",
  "Budameru River",
  "Ryali",
  "Nidamanuru",
  "Penamaluru",
  "Kanchikacherla",
  "Challapalli",
  "Avanigadda",
  "Gudivada",
  "Kaikaluru",
  "Mudinepalli",
  "Pedana",
  "Bantumilli",
  "Movva",
  "Unguturu",
  "Ghantasala",
  "Koduru",
]

class LocationService {
  // Get current GPS location with high accuracy
  async getCurrentLocation(): Promise<LocationData | null> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null)
        return
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude, accuracy } = position.coords
          const address = await this.reverseGeocode(latitude, longitude)

          resolve({
            latitude,
            longitude,
            accuracy,
            address: address || "Unknown location",
          })
        },
        (error) => {
          console.error("Geolocation error:", error)
          resolve(null)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        },
      )
    })
  }

  // Reverse geocoding to get address from coordinates
  private async reverseGeocode(lat: number, lng: number): Promise<string | null> {
    try {
      // Using a free geocoding service (in production, use Google Maps API)
      const response = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=YOUR_API_KEY&limit=1`,
      )

      if (response.ok) {
        const data = await response.json()
        if (data.results && data.results.length > 0) {
          return data.results[0].formatted
        }
      }

      // Fallback to basic coordinate display
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
    } catch (error) {
      console.error("Reverse geocoding failed:", error)
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
    }
  }

  // Search for specific area in Vijayawada
  searchArea(query: string): string[] {
    if (!query) return VIJAYAWADA_AREAS.slice(0, 10)

    const lowercaseQuery = query.toLowerCase()
    return VIJAYAWADA_AREAS.filter((area) => area.toLowerCase().includes(lowercaseQuery)).slice(0, 10)
  }

  // Get coordinates for a specific area (mock data for demo)
  async getAreaCoordinates(areaName: string): Promise<LocationData | null> {
    // Mock coordinates for Vijayawada areas (in production, use geocoding API)
    const areaCoordinates: Record<string, { lat: number; lng: number }> = {
      Governorpet: { lat: 16.5062, lng: 80.648 },
      Labbipet: { lat: 16.5067, lng: 80.6407 },
      Patamata: { lat: 16.5186, lng: 80.6281 },
      "Benz Circle": { lat: 16.5138, lng: 80.6318 },
      Gunadala: { lat: 16.5205, lng: 80.6404 },
      Kankipadu: { lat: 16.4297, lng: 80.5297 },
      Nunna: { lat: 16.4297, lng: 80.7297 },
      Gannavaram: { lat: 16.5574, lng: 80.8015 },
      Ibrahimpatnam: { lat: 16.4297, lng: 80.3297 },
      Mylavaram: { lat: 16.6297, lng: 80.6297 },
    }

    const coords = areaCoordinates[areaName]
    if (coords) {
      return {
        latitude: coords.lat,
        longitude: coords.lng,
        accuracy: 100,
        address: `${areaName}, Vijayawada, Andhra Pradesh, India`,
      }
    }

    return null
  }

  // Validate if coordinates are within Vijayawada bounds
  isWithinVijayawada(lat: number, lng: number): boolean {
    // Approximate bounds for Vijayawada
    const bounds = {
      north: 16.6,
      south: 16.4,
      east: 80.9,
      west: 80.3,
    }

    return lat >= bounds.south && lat <= bounds.north && lng >= bounds.west && lng <= bounds.east
  }
}

export const locationService = new LocationService()
