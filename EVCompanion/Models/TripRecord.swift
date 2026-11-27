import Foundation

struct TripRecord: Codable, Identifiable, Equatable {
    let id: UUID
    let startedAt: Date
    let endedAt: Date
    let startLocation: String
    let endLocation: String
    let distanceKm: Double
    let energyUsedKWh: Double
    let regeneratedKWh: Double
    let averageSpeedKmh: Double
    let maxSpeedKmh: Double
    let ambientTempC: Double

    var durationMinutes: Int {
        max(1, Int((endedAt.timeIntervalSince(startedAt) / 60.0).rounded()))
    }

    var consumptionKWhPer100Km: Double {
        guard distanceKm > 0 else { return 0 }
        return (energyUsedKWh / distanceKm) * 100.0
    }

    var efficiencyRating: String {
        switch consumptionKWhPer100Km {
        case ..<15.5:
            return "Excellent"
        case 15.5..<18.5:
            return "Good"
        default:
            return "Dynamic"
        }
    }
}

struct TripSummary: Equatable {
    let totalDistanceKm: Double
    let totalEnergyUsedKWh: Double
    let totalRecuperatedKWh: Double
    let averageConsumptionKWhPer100Km: Double
    let tripCount: Int

    static func compute(from trips: [TripRecord]) -> TripSummary {
        let totalDistance = trips.reduce(0.0) { $0 + $1.distanceKm }
        let totalEnergy = trips.reduce(0.0) { $0 + $1.energyUsedKWh }
        let totalRecup = trips.reduce(0.0) { $0 + $1.regeneratedKWh }
        let avgConsumption = totalDistance > 0 ? (totalEnergy / totalDistance) * 100.0 : 0.0
        return TripSummary(
            totalDistanceKm: totalDistance,
            totalEnergyUsedKWh: totalEnergy,
            totalRecuperatedKWh: totalRecup,
            averageConsumptionKWhPer100Km: avgConsumption,
            tripCount: trips.count
        )
    }
}
