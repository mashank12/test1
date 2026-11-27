import SwiftUI

struct VehicleIllustrationCard: View {
    let state: VehicleState
    let isFlashingHeadlights: Bool

    private var batteryBarColor: Color {
        if state.chargingState == .charging {
            return EVTheme.chargingCyan
        }
        return state.batteryLevelPercent <= 20 ? EVTheme.alertRose : EVTheme.electricGreen
    }

    var body: some View {
        VStack(spacing: 16) {
            // Vehicle Silhouette & Live Status Badges
            ZStack {
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(
                        LinearGradient(
                            colors: [
                                EVTheme.skodaEmerald.opacity(0.18),
                                EVTheme.surfaceElevated,
                                EVTheme.background.opacity(0.9)
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(height: 170)

                if isFlashingHeadlights {
                    RadialGradient(
                        colors: [Color.white.opacity(0.55), Color.clear],
                        center: UnitPoint(x: 0.82, y: 0.56),
                        startRadius: 4,
                        endRadius: 110
                    )
                    .frame(height: 170)
                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    .transition(.opacity)
                }

                VStack(spacing: 10) {
                    HStack(spacing: 8) {
                        statusPill(
                            icon: state.isLocked ? "lock.fill" : "lock.open.fill",
                            text: state.isLocked ? "Locked" : "Unlocked",
                            tint: state.isLocked ? EVTheme.electricGreen : EVTheme.climateAmber
                        )

                        if state.isTrunkOpen {
                            statusPill(icon: "car.side.rear.open.fill", text: "Trunk Open", tint: EVTheme.climateAmber)
                        }

                        if state.isHoodOpen {
                            statusPill(icon: "car.side.front.open.fill", text: "Hood Open", tint: EVTheme.climateAmber)
                        }

                        Spacer()

                        if state.isChargePortOpen {
                            statusPill(
                                icon: "powerplug.fill",
                                text: state.chargingState == .charging ? "Charging" : "Port Open",
                                tint: EVTheme.chargingCyan
                            )
                        }
                    }

                    Spacer()

                    // SUV Hero Visual
                    ZStack {
                        Image(systemName: "suv.side.fill")
                            .resizable()
                            .scaledToFit()
                            .frame(height: 76)
                            .foregroundStyle(
                                LinearGradient(
                                    colors: [Color.white.opacity(0.95), Color(hex: 0x94A3B8)],
                                    startPoint: .top,
                                    endPoint: .bottom
                                )
                            )
                            .shadow(color: EVTheme.electricGreen.opacity(0.22), radius: 16, y: 6)

                        if isFlashingHeadlights {
                            Image(systemName: "sun.max.fill")
                                .font(.title2)
                                .foregroundStyle(Color.white)
                                .offset(x: 84, y: 4)
                                .shadow(color: .white, radius: 10)
                        }
                    }

                    Spacer()
                }
                .padding(14)
            }
            .animation(.easeInOut(duration: 0.25), value: isFlashingHeadlights)

            // Battery & Range Readout
            VStack(spacing: 10) {
                HStack(alignment: .lastTextBaseline) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Battery & Range")
                            .font(.caption.weight(.medium))
                            .foregroundStyle(EVTheme.textSecondary)
                        HStack(alignment: .firstTextBaseline, spacing: 6) {
                            Text("\(state.batteryLevelPercent)%")
                                .font(.system(size: 30, weight: .bold, design: .rounded))
                                .monospacedDigit()
                                .foregroundStyle(EVTheme.textPrimary)

                            Text("•  \(state.estimatedRangeKm) km")
                                .font(.headline.weight(.semibold))
                                .monospacedDigit()
                                .foregroundStyle(EVTheme.textSecondary)
                        }
                    }

                    Spacer()

                    VStack(alignment: .trailing, spacing: 2) {
                        Text("Limit \(state.chargeLimitPercent)%")
                            .font(.caption.weight(.semibold))
                            .monospacedDigit()
                            .foregroundStyle(EVTheme.textSecondary)

                        if state.chargingState == .charging, let minutes = state.estimatedMinutesToTarget {
                            Text("\(minutes) min left")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(EVTheme.chargingCyan)
                        } else {
                            Text(state.chargingState.displayTitle)
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(batteryBarColor)
                        }
                    }
                }

                // Linear battery bar with charge limit marker
                GeometryReader { proxy in
                    let width = proxy.size.width
                    let fillWidth = width * CGFloat(state.batteryLevelPercent) / 100.0
                    let limitX = width * CGFloat(state.chargeLimitPercent) / 100.0

                    ZStack(alignment: .leading) {
                        Capsule()
                            .fill(Color.white.opacity(0.08))
                            .frame(height: 10)

                        Capsule()
                            .fill(batteryBarColor)
                            .frame(width: max(8, fillWidth), height: 10)
                            .animation(.easeInOut(duration: 0.4), value: state.batteryLevelPercent)

                        Rectangle()
                            .fill(Color.white.opacity(0.9))
                            .frame(width: 2, height: 16)
                            .offset(x: max(0, min(width - 2, limitX)))
                    }
                }
                .frame(height: 16)
            }
        }
        .evCard()
    }

    private func statusPill(icon: String, text: String, tint: Color) -> some View {
        HStack(spacing: 5) {
            Image(systemName: icon)
                .font(.caption2.weight(.bold))
            Text(text)
                .font(.caption2.weight(.semibold))
        }
        .padding(.horizontal, 9)
        .padding(.vertical, 5)
        .background(tint.opacity(0.18))
        .foregroundStyle(tint)
        .clipShape(Capsule())
    }
}
