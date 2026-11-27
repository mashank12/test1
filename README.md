# Enyaq Companion (iOS / SwiftUI MVP)

Native iOS 17+ SwiftUI companion app MVP for the **Škoda Enyaq 85** (77 kWh net battery, 545 km WLTP range) with English UI, live telemetry simulation, and local persistence.

## Features
- **Vehicle Tab (`DashboardView`)**: Live SoC & range bar, vehicle silhouette with lock/trunk/hood/port indicators, 2×3 quick remote controls (Lock/Unlock, Climate, Charge Port, Trunk, Hood, Flash & Horn), Sentry Mode toggle, and MapKit parked location.
- **Charging Tab (`ChargingView`)**: Animated `BatteryRingGauge` with target limit marker, Start/Stop charging, 50–100% charge limit slider & presets, charger speed simulator (`11 kW AC`, `50 kW DC`, `135 kW DC`), remaining time calculation, and off-peak charging schedule.
- **Climate Tab (`ClimateView`)**: Cabin vs. exterior temperature readout, 16.0–28.0 °C target temperature control with simulated cabin warm-up/cool-down, 3-level driver/passenger seat heaters, steering wheel heat, and windshield defrost.
- **Trips Tab (`TripsView` & `TripDetailView`)**: Efficiency overview (total distance, average `kWh/100 km`, recuperated energy), trip history with detail breakdowns, `+ Simulate Trip` generator, and `Reset Demo Data`.

## Requirements
- **Xcode 15 or Xcode 16** (with iOS 17+ Simulator)

## Running the App
1. Open `EVCompanion.xcodeproj` in Xcode.
2. Select an iOS 17+ Simulator (e.g. `iPhone 16`).
3. Press `Cmd + R` to build and run, or `Cmd + U` to run `EVCompanionTests`.

Or run tests from Terminal once Xcode is installed:
```bash
xcodebuild test \
  -project EVCompanion.xcodeproj \
  -scheme EVCompanion \
  -destination 'platform=iOS Simulator,name=iPhone 16'
```
