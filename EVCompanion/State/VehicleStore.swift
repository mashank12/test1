import Foundation
import Observation
#if canImport(UIKit)
import UIKit
#endif

struct ToastBanner: Equatable, Identifiable {
    enum Style: Equatable {
        case info
        case success
        case warning
    }

    let id = UUID()
    let message: String
    let icon: String
    let style: Style
}

@Observable
@MainActor
final class VehicleStore {
    private(set) var state: VehicleState
    private(set) var trips: [TripRecord]
    private(set) var pendingActions: Set<VehicleAction> = []
    private(set) var isFlashingHeadlights = false
    private(set) var activeToast: ToastBanner?

    private let persistence: VehiclePersisting
    private let telemetry: VehicleTelemetryServicing
    private let tickIntervalSeconds: Double
    private var toastDismissTask: Task<Void, Never>?
    private var flashResetTask: Task<Void, Never>?

    var tripSummary: TripSummary {
        TripSummary.compute(from: trips)
    }

    init(
        persistence: VehiclePersisting = VehiclePersistenceStore(),
        telemetry: VehicleTelemetryServicing = MockVehicleTelemetryService(),
        tickIntervalSeconds: Double = 2.0
    ) {
        let snapshot = persistence.loadSnapshot()
        self.state = snapshot.state
        self.trips = snapshot.trips
        self.persistence = persistence
        self.telemetry = telemetry
        self.tickIntervalSeconds = tickIntervalSeconds
    }

    func isPending(_ action: VehicleAction) -> Bool {
        pendingActions.contains(action)
    }

    // MARK: - Telemetry Loop

    func runTelemetryLoop() async {
        while !Task.isCancelled {
            try? await Task.sleep(for: .seconds(tickIntervalSeconds))
            guard !Task.isCancelled else { break }
            advanceSimulationTick()
        }
    }

    func advanceSimulationTick() {
        var didMutate = false

        // Simulate active battery charging
        if state.chargingState == .charging {
            if state.batteryLevelPercent < state.chargeLimitPercent {
                state.batteryLevelPercent = min(state.chargeLimitPercent, state.batteryLevelPercent + 1)
                state.lastUpdated = Date()
                didMutate = true

                if state.batteryLevelPercent >= state.chargeLimitPercent {
                    state.chargingState = .complete
                    showToast(
                        "Charging complete (\(state.chargeLimitPercent)%)",
                        icon: "bolt.circle.fill",
                        style: .success
                    )
                }
            } else {
                state.chargingState = .complete
                state.lastUpdated = Date()
                didMutate = true
            }
        }

        // Simulate cabin temperature progression
        if state.isClimateOn {
            let diff = state.targetTemperatureC - state.interiorTemperatureC
            if abs(diff) >= 0.25 {
                let step = diff > 0 ? 0.5 : -0.5
                let next = state.interiorTemperatureC + step
                if (diff > 0 && next >= state.targetTemperatureC) || (diff < 0 && next <= state.targetTemperatureC) {
                    state.interiorTemperatureC = state.targetTemperatureC
                } else {
                    state.interiorTemperatureC = (next * 10).rounded() / 10
                }
                state.lastUpdated = Date()
                didMutate = true
            }
        } else {
            let ambientDiff = state.exteriorTemperatureC - state.interiorTemperatureC
            if abs(ambientDiff) >= 0.2 {
                let drift = ambientDiff > 0 ? 0.1 : -0.1
                state.interiorTemperatureC = ((state.interiorTemperatureC + drift) * 10).rounded() / 10
                didMutate = true
            }
        }

        if didMutate {
            persist()
        }
    }

    // MARK: - Vehicle Access & Security Commands

    func toggleLock() async {
        await performCommand(.lock) {
            state.isLocked.toggle()
            showToast(
                state.isLocked ? "Vehicle locked" : "Vehicle unlocked",
                icon: state.isLocked ? "lock.fill" : "lock.open.fill",
                style: .info
            )
        }
    }

    func toggleTrunk() async {
        await performCommand(.trunk) {
            state.isTrunkOpen.toggle()
            showToast(
                state.isTrunkOpen ? "Trunk opened" : "Trunk closed",
                icon: "car.side.rear.open.fill",
                style: .info
            )
        }
    }

    func toggleHood() async {
        await performCommand(.hood) {
            state.isHoodOpen.toggle()
            showToast(
                state.isHoodOpen ? "Hood unlatched" : "Hood closed",
                icon: "car.side.front.open.fill",
                style: .info
            )
        }
    }

    func toggleChargePort() async {
        await performCommand(.chargePort) {
            if state.chargingState == .charging {
                showToast("Stop charging before closing port", icon: "exclamationmark.triangle.fill", style: .warning)
                return
            }
            state.isChargePortOpen.toggle()
            if !state.isChargePortOpen {
                state.chargingState = .disconnected
            }
            showToast(
                state.isChargePortOpen ? "Charge port opened" : "Charge port closed",
                icon: "ev.plug.dc.ccs2",
                style: .info
            )
        }
    }

    func toggleSentryMode() async {
        await performCommand(.sentry) {
            state.isSentryModeEnabled.toggle()
            showToast(
                state.isSentryModeEnabled ? "Sentry Mode armed" : "Sentry Mode disarmed",
                icon: "shield.lefthalf.filled",
                style: .info
            )
        }
    }

    func flashAndHorn() async {
        await performCommand(.flashHorn) {
            isFlashingHeadlights = true
            flashResetTask?.cancel()
            flashResetTask = Task { [weak self] in
                try? await Task.sleep(for: .seconds(1.5))
                self?.isFlashingHeadlights = false
            }
            showToast("Headlights flashed & horn sounded", icon: "light.beacon.max.fill", style: .info)
        }
    }

    // MARK: - Charging Commands

    func setCableConnected(_ connected: Bool) {
        triggerHaptic(.light)
        if connected {
            state.isChargePortOpen = true
            state.chargingState = state.batteryLevelPercent >= state.chargeLimitPercent ? .complete : .pluggedInIdle
            showToast("Charging cable connected", icon: "ev.charger.fill", style: .info)
        } else {
            state.chargingState = .disconnected
            showToast("Charging cable disconnected", icon: "ev.charger", style: .info)
        }
        state.lastUpdated = Date()
        persist()
    }

    func toggleCharging() async {
        await performCommand(.charging) {
            switch state.chargingState {
            case .disconnected:
                showToast("Connect charging cable first", icon: "cable.connector", style: .warning)
            case .pluggedInIdle:
                if state.batteryLevelPercent >= state.chargeLimitPercent {
                    state.chargingState = .complete
                    showToast("Battery is already at \(state.chargeLimitPercent)% limit", icon: "checkmark.circle.fill", style: .success)
                } else {
                    state.chargingState = .charging
                    showToast("Charging started at \(Int(state.chargingPowerKW)) kW", icon: "bolt.fill", style: .success)
                }
            case .charging:
                state.chargingState = .pluggedInIdle
                showToast("Charging stopped", icon: "pause.circle.fill", style: .info)
            case .complete:
                if state.batteryLevelPercent < state.chargeLimitPercent {
                    state.chargingState = .charging
                    showToast("Charging resumed", icon: "bolt.fill", style: .success)
                } else {
                    showToast("Charge limit (\(state.chargeLimitPercent)%) reached", icon: "checkmark.circle.fill", style: .success)
                }
            }
        }
    }

    func setChargeLimit(_ limitPercent: Int) {
        let clamped = min(100, max(50, limitPercent))
        guard clamped != state.chargeLimitPercent else { return }
        state.chargeLimitPercent = clamped
        if state.chargingState == .charging && state.batteryLevelPercent >= clamped {
            state.chargingState = .complete
        } else if state.chargingState == .complete && state.batteryLevelPercent < clamped {
            state.chargingState = .pluggedInIdle
        }
        state.lastUpdated = Date()
        persist()
    }

    func setChargingPower(_ powerKW: Double) {
        triggerHaptic(.light)
        state.chargingPowerKW = powerKW
        state.lastUpdated = Date()
        persist()
    }

    func setScheduledChargeEnabled(_ enabled: Bool) {
        triggerHaptic(.light)
        state.scheduledChargeEnabled = enabled
        state.lastUpdated = Date()
        persist()
    }

    func setScheduledChargeStartDate(_ date: Date) {
        let components = Calendar.current.dateComponents([.hour, .minute], from: date)
        let minutes = (components.hour ?? 23) * 60 + (components.minute ?? 0)
        state.scheduledChargeStartMinutes = min(1439, max(0, minutes))
        state.lastUpdated = Date()
        persist()
    }

    // MARK: - Climate Commands

    func toggleClimate() async {
        await performCommand(.climate) {
            state.isClimateOn.toggle()
            if !state.isClimateOn {
                state.isDefrostOn = false
            }
            showToast(
                state.isClimateOn ? "Climate control started (\(formatTemp(state.targetTemperatureC)))" : "Climate control turned off",
                icon: "fan.fill",
                style: .info
            )
        }
    }

    func adjustTargetTemperature(by delta: Double) {
        setTargetTemperature(state.targetTemperatureC + delta)
    }

    func setTargetTemperature(_ temperatureC: Double) {
        let stepped = ((temperatureC * 2.0).rounded() / 2.0)
        let clamped = min(28.0, max(16.0, stepped))
        guard clamped != state.targetTemperatureC else { return }
        triggerHaptic(.light)
        state.targetTemperatureC = clamped
        state.lastUpdated = Date()
        persist()
    }

    func cycleDriverSeatHeat() {
        triggerHaptic(.light)
        state.driverSeatHeatLevel = (state.driverSeatHeatLevel + 1) % 4
        if state.driverSeatHeatLevel > 0 && !state.isClimateOn {
            state.isClimateOn = true
        }
        state.lastUpdated = Date()
        persist()
    }

    func cyclePassengerSeatHeat() {
        triggerHaptic(.light)
        state.passengerSeatHeatLevel = (state.passengerSeatHeatLevel + 1) % 4
        if state.passengerSeatHeatLevel > 0 && !state.isClimateOn {
            state.isClimateOn = true
        }
        state.lastUpdated = Date()
        persist()
    }

    func toggleSteeringWheelHeat() {
        triggerHaptic(.light)
        state.isSteeringWheelHeatOn.toggle()
        if state.isSteeringWheelHeatOn && !state.isClimateOn {
            state.isClimateOn = true
        }
        state.lastUpdated = Date()
        persist()
    }

    func toggleDefrost() async {
        await performCommand(.defrost) {
            state.isDefrostOn.toggle()
            if state.isDefrostOn {
                state.isClimateOn = true
                state.targetTemperatureC = max(state.targetTemperatureC, 24.0)
                showToast("Windshield defrost activated", icon: "windshield.front.and.heat.waves", style: .info)
            } else {
                showToast("Windshield defrost off", icon: "windshield.front.and.heat.waves", style: .info)
            }
        }
    }

    // MARK: - Trips & Demo Utilities

    func simulateTrip() async {
        await performCommand(.simulateTrip) {
            let trip = telemetry.generateDemoTrip(currentTempC: state.exteriorTemperatureC)
            trips.insert(trip, at: 0)
            state.odometerKm = ((state.odometerKm + trip.distanceKm) * 10).rounded() / 10

            let netEnergyUsed = max(0.5, trip.energyUsedKWh - trip.regeneratedKWh)
            let percentDrain = max(1, Int(((netEnergyUsed / state.batteryCapacityKWh) * 100.0).rounded()))
            state.batteryLevelPercent = max(8, state.batteryLevelPercent - percentDrain)
            if state.chargingState == .complete && state.batteryLevelPercent < state.chargeLimitPercent {
                state.chargingState = .disconnected
                state.isChargePortOpen = false
            }

            showToast(
                String(format: "Logged %.1f km trip to %@", trip.distanceKm, trip.endLocation),
                icon: "road.lanes",
                style: .success
            )
        }
    }

    func resetDemoData() {
        triggerHaptic(.medium)
        let fresh = persistence.resetToDefault()
        state = fresh.state
        trips = fresh.trips
        showToast("Demo data restored", icon: "arrow.counterclockwise.circle.fill", style: .info)
    }

    func dismissToast() {
        toastDismissTask?.cancel()
        activeToast = nil
    }

    // MARK: - Helpers

    private func performCommand(_ action: VehicleAction, mutation: () -> Void) async {
        guard !pendingActions.contains(action) else { return }
        pendingActions.insert(action)
        triggerHaptic(.medium)

        await telemetry.simulateCommandLatency()
        mutation()
        state.lastUpdated = Date()
        pendingActions.remove(action)
        persist()
    }

    private func persist() {
        persistence.saveSnapshot(VehicleSnapshot(state: state, trips: trips))
    }

    private func showToast(_ message: String, icon: String, style: ToastBanner.Style) {
        toastDismissTask?.cancel()
        activeToast = ToastBanner(message: message, icon: icon, style: style)
        toastDismissTask = Task { [weak self] in
            try? await Task.sleep(for: .seconds(2.8))
            guard !Task.isCancelled else { return }
            self?.activeToast = nil
        }
    }

    private func formatTemp(_ temp: Double) -> String {
        String(format: "%.1f °C", temp)
    }

    private enum HapticWeight {
        case light
        case medium
    }

    private func triggerHaptic(_ weight: HapticWeight) {
        #if canImport(UIKit)
        let style: UIImpactFeedbackGenerator.FeedbackStyle = (weight == .light) ? .light : .medium
        let generator = UIImpactFeedbackGenerator(style: style)
        generator.impactOccurred()
        #endif
    }
}
