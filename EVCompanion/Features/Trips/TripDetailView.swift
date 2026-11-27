import SwiftUI

struct TripDetailView: View {
    let trip: TripRecord

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                routeCard
                energyCard
                speedAndWeatherCard
            }
            .padding(.horizontal, 16)
            .padding(.top, 8)
            .padding(.bottom, 28)
        }
        .background(EVTheme.background.ignoresSafeArea())
        .navigationTitle("Trip Details")
        .navigationBarTitleDisplayMode(.inline)
    }

    private var routeCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text(trip.startedAt.formatted(date: .long, time: .shortened))
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(EVTheme.textSecondary)
                Spacer()
                Text(trip.efficiencyRating)
                    .font(.caption.weight(.bold))
                    .padding(.horizontal, 10)
                    .padding(.vertical, 4)
                    .background(EVTheme.electricGreen.opacity(0.18))
                    .foregroundStyle(EVTheme.electricGreen)
                    .clipShape(Capsule())
            }

            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 10) {
                    Circle()
                        .fill(EVTheme.electricGreen)
                        .frame(width: 10, height: 10)
                    Text(trip.startLocation)
                        .font(.headline.weight(.semibold))
                        .foregroundStyle(EVTheme.textPrimary)
                }

                HStack(spacing: 10) {
                    Circle()
                        .fill(EVTheme.chargingCyan)
                        .frame(width: 10, height: 10)
                    Text(trip.endLocation)
                        .font(.headline.weight(.semibold))
                        .foregroundStyle(EVTheme.textPrimary)
                }
            }

            Divider().overlay(EVTheme.border)

            HStack {
                detailMetric(title: "Distance", value: String(format: "%.1f km", trip.distanceKm))
                Spacer()
                detailMetric(title: "Duration", value: "\(trip.durationMinutes) min")
                Spacer()
                detailMetric(title: "Consumption", value: String(format: "%.1f kWh/100", trip.consumptionKWhPer100Km))
            }
        }
        .evCard()
    }

    private var energyCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Energy Breakdown")
                .font(.headline.weight(.semibold))
                .foregroundStyle(EVTheme.textPrimary)

            HStack {
                detailMetric(title: "Energy Consumed", value: String(format: "%.1f kWh", trip.energyUsedKWh))
                Spacer()
                detailMetric(title: "Recuperated", value: String(format: "+%.1f kWh", trip.regeneratedKWh))
            }

            let recupRatio = trip.energyUsedKWh > 0 ? min(1.0, trip.regeneratedKWh / trip.energyUsedKWh) : 0.0
            VStack(alignment: .leading, spacing: 6) {
                Text("Regenerative Braking Recovery (\(Int((recupRatio * 100).rounded()))%)")
                    .font(.caption)
                    .foregroundStyle(EVTheme.textSecondary)

                GeometryReader { proxy in
                    ZStack(alignment: .leading) {
                        Capsule()
                            .fill(Color.white.opacity(0.08))
                        Capsule()
                            .fill(EVTheme.chargingCyan)
                            .frame(width: max(8, proxy.size.width * CGFloat(recupRatio)))
                    }
                }
                .frame(height: 10)
            }
        }
        .evCard()
    }

    private var speedAndWeatherCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Driving Conditions")
                .font(.headline.weight(.semibold))
                .foregroundStyle(EVTheme.textPrimary)

            HStack {
                detailMetric(title: "Avg. Speed", value: String(format: "%.0f km/h", trip.averageSpeedKmh))
                Spacer()
                detailMetric(title: "Max Speed", value: String(format: "%.0f km/h", trip.maxSpeedKmh))
                Spacer()
                detailMetric(title: "Ambient Temp", value: String(format: "%.1f °C", trip.ambientTempC))
            }
        }
        .evCard()
    }

    private func detailMetric(title: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.caption)
                .foregroundStyle(EVTheme.textSecondary)
            Text(value)
                .font(.subheadline.weight(.bold))
                .monospacedDigit()
                .foregroundStyle(EVTheme.textPrimary)
        }
    }
}
