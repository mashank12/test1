import SwiftUI

struct ClimateView: View {
    @Environment(VehicleStore.self) private var store

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    temperatureOverviewCard
                    targetControlCard
                    comfortHeatersCard
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 28)
            }
            .background(EVTheme.background.ignoresSafeArea())
            .navigationTitle("Climate")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private var temperatureOverviewCard: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 6) {
                Label("Cabin", systemImage: "thermometer.medium")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(EVTheme.textSecondary)

                Text(String(format: "%.1f °C", store.state.interiorTemperatureC))
                    .font(.system(size: 32, weight: .bold, design: .rounded))
                    .monospacedDigit()
                    .foregroundStyle(store.state.isClimateOn ? EVTheme.climateAmber : EVTheme.textPrimary)

                Text(climateStatusLabel)
                    .font(.caption)
                    .foregroundStyle(store.state.isClimateOn ? EVTheme.climateAmber : EVTheme.textMuted)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .evCard()

            VStack(alignment: .leading, spacing: 6) {
                Label("Exterior", systemImage: "cloud.sun.fill")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(EVTheme.textSecondary)

                Text(String(format: "%.1f °C", store.state.exteriorTemperatureC))
                    .font(.system(size: 32, weight: .bold, design: .rounded))
                    .monospacedDigit()
                    .foregroundStyle(EVTheme.textPrimary)

                Text("Prague Ambient")
                    .font(.caption)
                    .foregroundStyle(EVTheme.textMuted)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .evCard()
        }
    }

    private var climateStatusLabel: String {
        guard store.state.isClimateOn else { return "System Off" }
        let diff = store.state.targetTemperatureC - store.state.interiorTemperatureC
        if abs(diff) < 0.3 {
            return "Maintaining target"
        }
        return diff > 0 ? "Heating cabin..." : "Cooling cabin..."
    }

    private var targetControlCard: some View {
        VStack(spacing: 20) {
            VStack(spacing: 4) {
                Text("TARGET TEMPERATURE")
                    .font(.caption.weight(.semibold))
                    .tracking(0.8)
                    .foregroundStyle(EVTheme.textSecondary)

                HStack(spacing: 28) {
                    Button {
                        store.adjustTargetTemperature(by: -0.5)
                    } label: {
                        Image(systemName: "minus")
                            .font(.title3.weight(.bold))
                            .frame(width: 52, height: 52)
                            .background(EVTheme.surfaceElevated)
                            .foregroundStyle(EVTheme.textPrimary)
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)

                    Text(String(format: "%.1f°", store.state.targetTemperatureC))
                        .font(.system(size: 54, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(store.state.isClimateOn ? EVTheme.climateAmber : EVTheme.textPrimary)
                        .frame(minWidth: 130)

                    Button {
                        store.adjustTargetTemperature(by: 0.5)
                    } label: {
                        Image(systemName: "plus")
                            .font(.title3.weight(.bold))
                            .frame(width: 52, height: 52)
                            .background(EVTheme.surfaceElevated)
                            .foregroundStyle(EVTheme.textPrimary)
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)
                }
            }

            Button {
                Task { await store.toggleClimate() }
            } label: {
                HStack(spacing: 8) {
                    if store.isPending(.climate) {
                        ProgressView()
                            .tint(EVTheme.background)
                    } else {
                        Image(systemName: store.state.isClimateOn ? "power" : "fan.fill")
                    }
                    Text(store.state.isClimateOn ? "Turn Climate Off" : "Start Climate Control")
                        .font(.headline.weight(.semibold))
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(store.state.isClimateOn ? EVTheme.alertRose : EVTheme.climateAmber)
                .foregroundStyle(EVTheme.background)
                .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            }
            .buttonStyle(.plain)
            .disabled(store.isPending(.climate))
        }
        .evCard()
    }

    private var comfortHeatersCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Seats & Defrost")
                .font(.headline.weight(.semibold))
                .foregroundStyle(EVTheme.textPrimary)

            LazyVGrid(
                columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)],
                spacing: 12
            ) {
                QuickActionButton(
                    title: "Driver Seat",
                    subtitle: seatHeatText(store.state.driverSeatHeatLevel),
                    systemImage: "flame.fill",
                    isActive: store.state.driverSeatHeatLevel > 0,
                    accentColor: EVTheme.climateAmber
                ) {
                    store.cycleDriverSeatHeat()
                }

                QuickActionButton(
                    title: "Passenger Seat",
                    subtitle: seatHeatText(store.state.passengerSeatHeatLevel),
                    systemImage: "flame.fill",
                    isActive: store.state.passengerSeatHeatLevel > 0,
                    accentColor: EVTheme.climateAmber
                ) {
                    store.cyclePassengerSeatHeat()
                }

                QuickActionButton(
                    title: "Steering Wheel",
                    subtitle: store.state.isSteeringWheelHeatOn ? "Heating On" : "Off",
                    systemImage: "steeringwheel",
                    isActive: store.state.isSteeringWheelHeatOn,
                    accentColor: EVTheme.climateAmber
                ) {
                    store.toggleSteeringWheelHeat()
                }

                QuickActionButton(
                    title: "Defrost",
                    subtitle: store.state.isDefrostOn ? "Max Defrost" : "Off",
                    systemImage: "wind",
                    isActive: store.state.isDefrostOn,
                    accentColor: EVTheme.chargingCyan,
                    isLoading: store.isPending(.defrost)
                ) {
                    Task { await store.toggleDefrost() }
                }
            }
        }
    }

    private func seatHeatText(_ level: Int) -> String {
        switch level {
        case 1: return "Level 1 (Low)"
        case 2: return "Level 2 (Med)"
        case 3: return "Level 3 (High)"
        default: return "Off"
        }
    }
}
