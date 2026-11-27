import Foundation

enum VehicleAction: Hashable {
    case lock
    case trunk
    case hood
    case chargePort
    case climate
    case charging
    case flashHorn
    case sentry
    case defrost
    case simulateTrip
}

protocol VehicleTelemetryServicing: Sendable {
    func simulateCommandLatency() async
    func generateDemoTrip(currentTempC: Double) -> TripRecord
}

struct MockVehicleTelemetryService: VehicleTelemetryServicing {
    private let commandDelayMilliseconds: Int

    init(commandDelayMilliseconds: Int = 280) {
        self.commandDelayMilliseconds = commandDelayMilliseconds
    }

    func simulateCommandLatency() async {
        guard commandDelayMilliseconds > 0 else { return }
        try? await Task.sleep(for: .milliseconds(commandDelayMilliseconds))
    }

    func generateDemoTrip(currentTempC: Double) -> TripRecord {
        let routes: [(String, String, Double, Double, Double)] = [
            ("Václavské náměstí 42", "Prague Airport (PRG)", 19.4, 44.0, 95.0),
            ("Prague Center", "Průhonice Park", 17.8, 39.0, 88.0),
            ("Home Garage", "Dejvice Tech Hub", 12.6, 34.0, 68.0),
            ("Karlín Office Hub", "Beroun", 38.5, 76.0, 124.0),
            ("Vinohrady", "Říčany", 24.2, 51.0, 102.0)
        ]

        let selected = routes.randomElement() ?? routes[0]
        let distance = selected.2
        let consumptionFactor = Double.random(in: 14.8...18.2) / 100.0
        let energyUsed = ((distance * consumptionFactor) * 10).rounded() / 10
        let regenerated = ((energyUsed * Double.random(in: 0.16...0.26)) * 10).rounded() / 10
        let durationMinutes = max(12, Int(((distance / selected.3) * 60.0).rounded()))
        let end = Date()
        let start = Calendar.current.date(byAdding: .minute, value: -durationMinutes, to: end) ?? end

        return TripRecord(
            id: UUID(),
            startedAt: start,
            endedAt: end,
            startLocation: selected.0,
            endLocation: selected.1,
            distanceKm: distance,
            energyUsedKWh: energyUsed,
            regeneratedKWh: regenerated,
            averageSpeedKmh: selected.3,
            maxSpeedKmh: selected.4,
            ambientTempC: currentTempC
        )
    }
}
