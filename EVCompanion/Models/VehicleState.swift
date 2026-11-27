import Foundation
import CoreLocation

enum ChargingState: String, Codable, CaseIterable, Equatable {
    case disconnected
    case pluggedInIdle
    case charging
    case complete

    var displayTitle: String {
        switch self {
        case .disconnected:
            return "Disconnected"
        case .pluggedInIdle:
            return "Plugged In"
        case .charging:
            return "Charging"
        case .complete:
            return "Charge Complete"
        }
    }

    var isPluggedIn: Bool {
        self != .disconnected
    }
}

struct VehicleState: Codable, Equatable {
    var vehicleName: String
    var modelName: String
    var licensePlate: String
    var vinSuffix: String
    var odometerKm: Double
    var isOnline: Bool
    var lastUpdated: Date

    // Battery & Charging (Škoda Enyaq 85 defaults: 77.0 kWh net usable, 545 km WLTP)
    var batteryCapacityKWh: Double
    var batteryLevelPercent: Int
    var maxRangeKm: Double
    var chargeLimitPercent: Int
    var chargingState: ChargingState
    var chargingPowerKW: Double
    var isChargePortOpen: Bool
    var scheduledChargeEnabled: Bool
    var scheduledChargeStartMinutes: Int

    // Security & Access
    var isLocked: Bool
    var isHoodOpen: Bool
    var isTrunkOpen: Bool
    var isSentryModeEnabled: Bool

    // Climate
    var isClimateOn: Bool
    var targetTemperatureC: Double
    var interiorTemperatureC: Double
    var exteriorTemperatureC: Double
    var driverSeatHeatLevel: Int
    var passengerSeatHeatLevel: Int
    var isSteeringWheelHeatOn: Bool
    var isDefrostOn: Bool

    // Location
    var latitude: Double
    var longitude: Double
    var parkedAddress: String

    var estimatedRangeKm: Int {
        Int((Double(batteryLevelPercent) / 100.0 * maxRangeKm).rounded())
    }

    var targetRangeKm: Int {
        Int((Double(chargeLimitPercent) / 100.0 * maxRangeKm).rounded())
    }

    var estimatedMinutesToTarget: Int? {
        guard chargingState == .charging,
              batteryLevelPercent < chargeLimitPercent,
              chargingPowerKW > 0 else {
            return nil
        }
        let remainingRatio = Double(chargeLimitPercent - batteryLevelPercent) / 100.0
        let kwhNeeded = batteryCapacityKWh * remainingRatio
        let hours = kwhNeeded / chargingPowerKW
        return max(1, Int((hours * 60.0).rounded()))
    }

    var coordinate: CLLocationCoordinate2D {
        CLLocationCoordinate2D(latitude: latitude, longitude: longitude)
    }

    var scheduledChargeTimeFormatted: String {
        let hours = (scheduledChargeStartMinutes / 60) % 24
        let minutes = scheduledChargeStartMinutes % 60
        return String(format: "%02d:%02d", hours, minutes)
    }

    mutating func clampLimits() {
        batteryLevelPercent = min(100, max(0, batteryLevelPercent))
        chargeLimitPercent = min(100, max(50, chargeLimitPercent))
        targetTemperatureC = min(28.0, max(16.0, targetTemperatureC))
        driverSeatHeatLevel = min(3, max(0, driverSeatHeatLevel))
        passengerSeatHeatLevel = min(3, max(0, passengerSeatHeatLevel))
        scheduledChargeStartMinutes = min(1439, max(0, scheduledChargeStartMinutes))
    }
}
