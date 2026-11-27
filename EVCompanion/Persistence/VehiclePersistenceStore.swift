import Foundation

struct VehicleSnapshot: Codable, Equatable {
    var state: VehicleState
    var trips: [TripRecord]
}

protocol VehiclePersisting {
    func loadSnapshot() -> VehicleSnapshot
    func saveSnapshot(_ snapshot: VehicleSnapshot)
    func resetToDefault() -> VehicleSnapshot
}

final class VehiclePersistenceStore: VehiclePersisting {
    private let userDefaults: UserDefaults
    private let storageKey: String
    private let encoder: JSONEncoder
    private let decoder: JSONDecoder

    init(
        userDefaults: UserDefaults = .standard,
        storageKey: String = "enyaq_companion_snapshot_v1"
    ) {
        self.userDefaults = userDefaults
        self.storageKey = storageKey

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        self.encoder = encoder

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        self.decoder = decoder
    }

    func loadSnapshot() -> VehicleSnapshot {
        guard let data = userDefaults.data(forKey: storageKey),
              var decoded = try? decoder.decode(VehicleSnapshot.self, from: data) else {
            let fallback = MockFixtures.defaultSnapshot()
            saveSnapshot(fallback)
            return fallback
        }
        decoded.state.clampLimits()
        return decoded
    }

    func saveSnapshot(_ snapshot: VehicleSnapshot) {
        var sanitized = snapshot
        sanitized.state.clampLimits()
        guard let data = try? encoder.encode(sanitized) else { return }
        userDefaults.set(data, forKey: storageKey)
    }

    @discardableResult
    func resetToDefault() -> VehicleSnapshot {
        let fresh = MockFixtures.defaultSnapshot()
        saveSnapshot(fresh)
        return fresh
    }
}

enum MockFixtures {
    static func defaultSnapshot(referenceDate: Date = Date()) -> VehicleSnapshot {
        VehicleSnapshot(
            state: defaultState(referenceDate: referenceDate),
            trips: defaultTrips(referenceDate: referenceDate)
        )
    }

    static func defaultState(referenceDate: Date = Date()) -> VehicleState {
        VehicleState(
            vehicleName: "My Enyaq",
            modelName: "Škoda Enyaq 85",
            licensePlate: "EL 4829A",
            vinSuffix: "894210",
            odometerKm: 14_628.4,
            isOnline: true,
            lastUpdated: referenceDate,
            batteryCapacityKWh: 77.0,
            batteryLevelPercent: 68,
            maxRangeKm: 545.0,
            chargeLimitPercent: 80,
            chargingState: .pluggedInIdle,
            chargingPowerKW: 11.0,
            isChargePortOpen: true,
            scheduledChargeEnabled: true,
            scheduledChargeStartMinutes: 23 * 60,
            isLocked: true,
            isHoodOpen: false,
            isTrunkOpen: false,
            isSentryModeEnabled: true,
            isClimateOn: false,
            targetTemperatureC: 21.5,
            interiorTemperatureC: 16.0,
            exteriorTemperatureC: 9.5,
            driverSeatHeatLevel: 0,
            passengerSeatHeatLevel: 0,
            isSteeringWheelHeatOn: false,
            isDefrostOn: false,
            latitude: 50.0755,
            longitude: 14.4378,
            parkedAddress: "Václavské náměstí 42, Prague"
        )
    }

    static func defaultTrips(referenceDate: Date = Date()) -> [TripRecord] {
        let calendar = Calendar.current
        func hoursAgo(_ hours: Int, durationMinutes: Int) -> (Date, Date) {
            let end = calendar.date(byAdding: .hour, value: -hours, to: referenceDate) ?? referenceDate
            let start = calendar.date(byAdding: .minute, value: -durationMinutes, to: end) ?? end
            return (start, end)
        }

        let t1 = hoursAgo(4, durationMinutes: 34)
        let t2 = hoursAgo(19, durationMinutes: 22)
        let t3 = hoursAgo(46, durationMinutes: 78)
        let t4 = hoursAgo(72, durationMinutes: 28)
        let t5 = hoursAgo(102, durationMinutes: 52)
        let t6 = hoursAgo(134, durationMinutes: 16)

        return [
            TripRecord(
                id: UUID(uuidString: "11111111-1111-1111-1111-111111111101")!,
                startedAt: t1.0,
                endedAt: t1.1,
                startLocation: "Karlín Office Hub",
                endLocation: "Václavské náměstí 42",
                distanceKm: 24.6,
                energyUsedKWh: 3.9,
                regeneratedKWh: 0.9,
                averageSpeedKmh: 43.4,
                maxSpeedKmh: 82.0,
                ambientTempC: 10.0
            ),
            TripRecord(
                id: UUID(uuidString: "11111111-1111-1111-1111-111111111102")!,
                startedAt: t2.0,
                endedAt: t2.1,
                startLocation: "Home Garage",
                endLocation: "Karlín Office Hub",
                distanceKm: 15.2,
                energyUsedKWh: 2.3,
                regeneratedKWh: 0.6,
                averageSpeedKmh: 41.5,
                maxSpeedKmh: 70.0,
                ambientTempC: 8.5
            ),
            TripRecord(
                id: UUID(uuidString: "11111111-1111-1111-1111-111111111103")!,
                startedAt: t3.0,
                endedAt: t3.1,
                startLocation: "Prague Center",
                endLocation: "Mladá Boleslav",
                distanceKm: 68.4,
                energyUsedKWh: 12.6,
                regeneratedKWh: 1.8,
                averageSpeedKmh: 89.2,
                maxSpeedKmh: 132.0,
                ambientTempC: 7.0
            ),
            TripRecord(
                id: UUID(uuidString: "11111111-1111-1111-1111-111111111104")!,
                startedAt: t4.0,
                endedAt: t4.1,
                startLocation: "Letná Park",
                endLocation: "Home Garage",
                distanceKm: 18.9,
                energyUsedKWh: 2.8,
                regeneratedKWh: 0.8,
                averageSpeedKmh: 40.5,
                maxSpeedKmh: 65.0,
                ambientTempC: 11.0
            ),
            TripRecord(
                id: UUID(uuidString: "11111111-1111-1111-1111-111111111105")!,
                startedAt: t5.0,
                endedAt: t5.1,
                startLocation: "Prague West",
                endLocation: "Karlštejn",
                distanceKm: 41.7,
                energyUsedKWh: 6.4,
                regeneratedKWh: 1.5,
                averageSpeedKmh: 58.1,
                maxSpeedKmh: 96.0,
                ambientTempC: 12.5
            ),
            TripRecord(
                id: UUID(uuidString: "11111111-1111-1111-1111-111111111106")!,
                startedAt: t6.0,
                endedAt: t6.1,
                startLocation: "Home Garage",
                endLocation: "Supermarket Chodov",
                distanceKm: 9.8,
                energyUsedKWh: 1.6,
                regeneratedKWh: 0.4,
                averageSpeedKmh: 36.8,
                maxSpeedKmh: 55.0,
                ambientTempC: 9.0
            )
        ]
    }
}
