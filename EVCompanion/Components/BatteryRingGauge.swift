import SwiftUI

struct BatteryRingGauge: View {
    let batteryPercent: Int
    let chargeLimitPercent: Int
    let estimatedRangeKm: Int
    let chargingState: ChargingState
    let powerKW: Double

    private var progress: Double {
        Double(min(100, max(0, batteryPercent))) / 100.0
    }

    private var limitProgress: Double {
        Double(min(100, max(50, chargeLimitPercent))) / 100.0
    }

    private var ringColor: Color {
        switch chargingState {
        case .charging:
            return EVTheme.chargingCyan
        case .complete:
            return EVTheme.electricGreen
        case .pluggedInIdle, .disconnected:
            return batteryPercent <= 20 ? EVTheme.alertRose : EVTheme.electricGreen
        }
    }

    var body: some View {
        ZStack {
            // Background track
            Circle()
                .stroke(Color.white.opacity(0.08), lineWidth: 18)

            // Charge level arc
            Circle()
                .trim(from: 0, to: progress)
                .stroke(
                    AngularGradient(
                        colors: [ringColor.opacity(0.65), ringColor],
                        center: .center,
                        startAngle: .degrees(0),
                        endAngle: .degrees(360 * max(0.05, progress))
                    ),
                    style: StrokeStyle(lineWidth: 18, lineCap: .round)
                )
                .rotationEffect(.degrees(-90))
                .animation(.easeInOut(duration: 0.45), value: progress)

            // Target limit tick marker
            GeometryReader { proxy in
                let size = min(proxy.size.width, proxy.size.height)
                let radius = size / 2.0
                let angle = Angle.degrees(limitProgress * 360.0 - 90.0)
                let x = radius + cos(angle.radians) * radius
                let y = radius + sin(angle.radians) * radius

                Circle()
                    .fill(Color.white)
                    .frame(width: 8, height: 8)
                    .overlay(
                        Circle()
                            .stroke(EVTheme.background, lineWidth: 2)
                    )
                    .position(x: x, y: y)
                    .animation(.easeInOut(duration: 0.25), value: limitProgress)
            }

            // Center telemetry readout
            VStack(spacing: 6) {
                HStack(spacing: 4) {
                    if chargingState == .charging {
                        Image(systemName: "bolt.fill")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(EVTheme.chargingCyan)
                    }
                    Text(chargingState.displayTitle.uppercased())
                        .font(.caption.weight(.semibold))
                        .tracking(0.8)
                        .foregroundStyle(ringColor)
                }

                HStack(alignment: .firstTextBaseline, spacing: 2) {
                    Text("\(batteryPercent)")
                        .font(.system(size: 52, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(EVTheme.textPrimary)
                    Text("%")
                        .font(.title2.weight(.semibold))
                        .foregroundStyle(EVTheme.textSecondary)
                }

                Text("\(estimatedRangeKm) km range")
                    .font(.subheadline.weight(.medium))
                    .monospacedDigit()
                    .foregroundStyle(EVTheme.textSecondary)

                if chargingState == .charging {
                    Text("\(Int(powerKW)) kW")
                        .font(.caption.weight(.semibold))
                        .monospacedDigit()
                        .padding(.horizontal, 10)
                        .padding(.vertical, 4)
                        .background(EVTheme.chargingCyan.opacity(0.16))
                        .foregroundStyle(EVTheme.chargingCyan)
                        .clipShape(Capsule())
                }
            }
        }
        .frame(width: 224, height: 224)
        .padding(12)
    }
}
