import SwiftUI

struct ChargingView: View {
    @Environment(VehicleStore.self) private var store

    private let powerOptions: [(label: String, kw: Double)] = [
        ("AC 11 kW", 11.0),
        ("DC 50 kW", 50.0),
        ("DC 135 kW", 135.0)
    ]

    private var chargeLimitBinding: Binding<Double> {
        Binding(
            get: { Double(store.state.chargeLimitPercent) },
            set: { store.setChargeLimit(Int($0.rounded())) }
        )
    }

    private var cableBinding: Binding<Bool> {
        Binding(
            get: { store.state.chargingState.isPluggedIn },
            set: { store.setCableConnected($0) }
        )
    }

    private var scheduleEnabledBinding: Binding<Bool> {
        Binding(
            get: { store.state.scheduledChargeEnabled },
            set: { store.setScheduledChargeEnabled($0) }
        )
    }

    private var scheduleDateBinding: Binding<Date> {
        Binding(
            get: {
                let calendar = Calendar.current
                let now = Date()
                let hour = (store.state.scheduledChargeStartMinutes / 60) % 24
                let minute = store.state.scheduledChargeStartMinutes % 60
                return calendar.date(bySettingHour: hour, minute: minute, second: 0, of: now) ?? now
            },
            set: { store.setScheduledChargeStartDate($0) }
        )
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    gaugeCard
                    chargeLimitCard
                    sessionMetricsCard
                    scheduleCard
                    simulationCard
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 28)
            }
            .background(EVTheme.background.ignoresSafeArea())
            .navigationTitle("Charging")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private var gaugeCard: some View {
        VStack(spacing: 16) {
            BatteryRingGauge(
                batteryPercent: store.state.batteryLevelPercent,
                chargeLimitPercent: store.state.chargeLimitPercent,
                estimatedRangeKm: store.state.estimatedRangeKm,
                chargingState: store.state.chargingState,
                powerKW: store.state.chargingPowerKW
            )

            Button {
                Task { await store.toggleCharging() }
            } label: {
                HStack(spacing: 8) {
                    if store.isPending(.charging) {
                        ProgressView()
                            .tint(EVTheme.background)
                    } else {
                        Image(systemName: store.state.chargingState == .charging ? "stop.fill" : "bolt.fill")
                    }
                    Text(primaryButtonTitle)
                        .font(.headline.weight(.semibold))
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(primaryButtonColor)
                .foregroundStyle(EVTheme.background)
                .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            }
            .buttonStyle(.plain)
            .disabled(store.isPending(.charging))
        }
        .evCard()
    }

    private var primaryButtonTitle: String {
        switch store.state.chargingState {
        case .disconnected:
            return "Cable Disconnected"
        case .pluggedInIdle:
            return "Start Charging"
        case .charging:
            return "Stop Charging"
        case .complete:
            return store.state.batteryLevelPercent < store.state.chargeLimitPercent ? "Resume Charging" : "Target Reached"
        }
    }

    private var primaryButtonColor: Color {
        switch store.state.chargingState {
        case .disconnected:
            return EVTheme.textSecondary
        case .pluggedInIdle, .complete:
            return EVTheme.electricGreen
        case .charging:
            return EVTheme.alertRose
        }
    }

    private var chargeLimitCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Charge Limit")
                    .font(.headline.weight(.semibold))
                    .foregroundStyle(EVTheme.textPrimary)
                Spacer()
                Text("\(store.state.chargeLimitPercent)%  •  \(store.state.targetRangeKm) km")
                    .font(.subheadline.weight(.semibold))
                    .monospacedDigit()
                    .foregroundStyle(EVTheme.electricGreen)
            }

            Slider(value: chargeLimitBinding, in: 50...100, step: 5)
                .tint(EVTheme.electricGreen)

            HStack(spacing: 10) {
                presetButton(title: "Daily 80%", limit: 80)
                presetButton(title: "Extended 90%", limit: 90)
                presetButton(title: "Trip 100%", limit: 100)
            }

            Text(store.state.chargeLimitPercent <= 80
                 ? "Recommended for daily driving to preserve long-term battery health."
                 : "High charge limit selected — ideal before long highway journeys.")
                .font(.caption)
                .foregroundStyle(EVTheme.textSecondary)
        }
        .evCard()
    }

    private func presetButton(title: String, limit: Int) -> some View {
        let isSelected = store.state.chargeLimitPercent == limit
        return Button {
            store.setChargeLimit(limit)
        } label: {
            Text(title)
                .font(.caption.weight(.semibold))
                .frame(maxWidth: .infinity)
                .padding(.vertical, 8)
                .background(isSelected ? EVTheme.electricGreen.opacity(0.2) : EVTheme.surfaceElevated)
                .foregroundStyle(isSelected ? EVTheme.electricGreen : EVTheme.textSecondary)
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .stroke(isSelected ? EVTheme.electricGreen.opacity(0.5) : EVTheme.border, lineWidth: 1)
                )
        }
        .buttonStyle(.plain)
    }

    private var sessionMetricsCard: some View {
        HStack(spacing: 12) {
            metricBox(
                title: "Charger Speed",
                value: "\(Int(store.state.chargingPowerKW)) kW",
                icon: "speedometer",
                tint: EVTheme.chargingCyan
            )
            metricBox(
                title: "Time Remaining",
                value: timeRemainingText,
                icon: "clock.fill",
                tint: EVTheme.electricGreen
            )
            metricBox(
                title: "Battery Net",
                value: "\(Int(store.state.batteryCapacityKWh)) kWh",
                icon: "battery.100",
                tint: EVTheme.textPrimary
            )
        }
    }

    private var timeRemainingText: String {
        if let mins = store.state.estimatedMinutesToTarget {
            let h = mins / 60
            let m = mins % 60
            return h > 0 ? "\(h)h \(m)m" : "\(m) min"
        }
        return store.state.chargingState == .complete ? "Done" : "—"
    }

    private func metricBox(title: String, value: String, icon: String, tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Image(systemName: icon)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(tint)

            Text(value)
                .font(.headline.weight(.bold))
                .monospacedDigit()
                .foregroundStyle(EVTheme.textPrimary)

            Text(title)
                .font(.caption2)
                .foregroundStyle(EVTheme.textSecondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .evCard(padding: 14)
    }

    private var scheduleCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Toggle(isOn: scheduleEnabledBinding) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Off-Peak Schedule")
                        .font(.headline.weight(.semibold))
                        .foregroundStyle(EVTheme.textPrimary)
                    Text("Start charging automatically at preferred tariff")
                        .font(.caption)
                        .foregroundStyle(EVTheme.textSecondary)
                }
            }
            .tint(EVTheme.electricGreen)

            if store.state.scheduledChargeEnabled {
                Divider().overlay(EVTheme.border)
                DatePicker(
                    "Preferred Start Time",
                    selection: scheduleDateBinding,
                    displayedComponents: .hourAndMinute
                )
                .font(.subheadline)
                .foregroundStyle(EVTheme.textPrimary)
                .tint(EVTheme.electricGreen)
            }
        }
        .evCard()
    }

    private var simulationCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Charger Simulation")
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(EVTheme.textSecondary)

            Toggle("Charging Cable Connected", isOn: cableBinding)
                .font(.subheadline.weight(.medium))
                .foregroundStyle(EVTheme.textPrimary)
                .tint(EVTheme.chargingCyan)

            HStack(spacing: 8) {
                ForEach(powerOptions, id: \.kw) { option in
                    let selected = store.state.chargingPowerKW == option.kw
                    Button {
                        store.setChargingPower(option.kw)
                    } label: {
                        Text(option.label)
                            .font(.caption.weight(.semibold))
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 8)
                            .background(selected ? EVTheme.chargingCyan.opacity(0.2) : EVTheme.surfaceElevated)
                            .foregroundStyle(selected ? EVTheme.chargingCyan : EVTheme.textSecondary)
                            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .evCard()
    }
}
