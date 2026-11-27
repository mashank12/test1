import XCTest
@testable import EVCompanion

private struct InstantTelemetryService: VehicleTelemetryServicing {
    func simulateCommandLatency() async {}

    func generateDemoTrip(currentTempC: Double) -> TripRecord {
        let now = Date()
        return TripRecord(
            id: UUID(),
            startedAt: now.addingTimeInterval(-1800),
            endedAt: now,
            startLocation: "Prague Center",
            endLocation: "Karlín Office Hub",
            distanceKm: 20.0,
            energyUsedKWh: 3.6,
            regeneratedKWh: 0.6,
            averageSpeedKmh: 40.0,
            maxSpeedKmh: 75.0,
            ambientTempC: currentTempC
        )
    }
}

@MainActor
final class VehicleStoreTests: XCTestCase {
    private var suiteName: String!
    private var userDefaults: UserDefaults!
    private var persistence: VehiclePersistenceStore!

    override func setUp() {
        super.setUp()
        suiteName = "ev.companion.tests.\(UUID().uuidString)"
        userDefaults = UserDefaults(suiteName: suiteName)!
        persistence = VehiclePersistenceStore(userDefaults: userDefaults, storageKey: "test_snapshot")
    }

    override func tearDown() {
        userDefaults.removePersistentDomain(forName: suiteName)
        userDefaults = nil
        persistence = nil
        super.tearDown()
    }

    func testEnyaq85RangeAndChargeTimeCalculations() {
        var state = MockFixtures.defaultState()
        state.batteryCapacityKWh = 77.0
        state.maxRangeKm = 545.0
        state.batteryLevelPercent = 50
        state.chargeLimitPercent = 80
        state.chargingPowerKW = 11.0
        state.chargingState = .charging

        XCTAssertEqual(state.estimatedRangeKm, 273)
        XCTAssertEqual(state.targetRangeKm, 436)
        // 30% of 77 kWh = 23.1 kWh / 11 kW = 2.1h = 126 min
        XCTAssertEqual(state.estimatedMinutesToTarget, 126)
    }

    func testChargeLimitClampingAndCompletionTransition() async {
        let store = VehicleStore(persistence: persistence, telemetry: InstantTelemetryService())

        store.setChargeLimit(120)
        XCTAssertEqual(store.state.chargeLimitPercent, 100)

        store.setChargeLimit(30)
        XCTAssertEqual(store.state.chargeLimitPercent, 50)

        await store.toggleCharging()
        XCTAssertEqual(store.state.chargingState, .complete)
    }

    func testTelemetrySimulationAdvancesChargingAndClimate() async {
        let store = VehicleStore(persistence: persistence, telemetry: InstantTelemetryService())
        store.setChargeLimit(70)
        await store.toggleCharging()
        await store.toggleClimate()

        let initialBattery = store.state.batteryLevelPercent
        let initialTemp = store.state.interiorTemperatureC

        store.advanceSimulationTick()

        XCTAssertEqual(store.state.batteryLevelPercent, initialBattery + 1)
        XCTAssertGreaterThan(store.state.interiorTemperatureC, initialTemp)

        store.advanceSimulationTick()
        XCTAssertEqual(store.state.batteryLevelPercent, 70)
        XCTAssertEqual(store.state.chargingState, .complete)
    }

    func testPersistenceAcrossStoreReinitialization() async {
        let store = VehicleStore(persistence: persistence, telemetry: InstantTelemetryService())
        XCTAssertTrue(store.state.isLocked)

        await store.toggleLock()
        store.setChargeLimit(90)
        store.setTargetTemperature(23.5)

        let reloaded = VehicleStore(persistence: persistence, telemetry: InstantTelemetryService())
        XCTAssertFalse(reloaded.state.isLocked)
        XCTAssertEqual(reloaded.state.chargeLimitPercent, 90)
        XCTAssertEqual(reloaded.state.targetTemperatureC, 23.5, accuracy: 0.01)
    }

    func testSimulateTripUpdatesLogOdometerAndSummary() async {
        let store = VehicleStore(persistence: persistence, telemetry: InstantTelemetryService())
        let initialCount = store.trips.count
        let initialOdometer = store.state.odometerKm
        let initialBattery = store.state.batteryLevelPercent

        await store.simulateTrip()

        XCTAssertEqual(store.trips.count, initialCount + 1)
        XCTAssertEqual(store.state.odometerKm, initialOdometer + 20.0, accuracy: 0.1)
        XCTAssertLessThan(store.state.batteryLevelPercent, initialBattery)
        XCTAssertGreaterThan(store.tripSummary.totalDistanceKm, 178.0)
    }
}
