import SwiftUI

struct TripsView: View {
    @Environment(VehicleStore.self) private var store
    @State private var showResetAlert = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    summaryCard
                    tripsListSection
                    demoVehicleSection
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 28)
            }
            .background(EVTheme.background.ignoresSafeArea())
            .navigationTitle("Trips & Stats")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        Task { await store.simulateTrip() }
                    } label: {
                        if store.isPending(.simulateTrip) {
                            ProgressView()
                                .tint(EVTheme.electricGreen)
                        } else {
                            Label("Simulate Trip", systemImage: "plus.circle.fill")
                                .font(.subheadline.weight(.semibold))
                                .foregroundStyle(EVTheme.electricGreen)
                        }
                    }
                    .disabled(store.isPending(.simulateTrip))
                }
            }
            .alert("Reset Demo Data?", isPresented: $showResetAlert) {
                Button("Cancel", role: .cancel) {}
                Button("Reset", role: .destructive) {
                    store.resetDemoData()
                }
            } message: {
                Text("This restores the Škoda Enyaq 85 battery, controls, and trip log back to default demo values.")
            }
        }
    }

    private var summaryCard: some View {
        let summary = store.tripSummary
        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Efficiency Overview")
                    .font(.headline.weight(.semibold))
                    .foregroundStyle(EVTheme.textPrimary)
                Spacer()
                Text("\(summary.tripCount) trips")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(EVTheme.textSecondary)
            }

            HStack(spacing: 12) {
                statBlock(
                    value: String(format: "%.1f", summary.totalDistanceKm),
                    unit: "km",
                    label: "Distance",
                    tint: EVTheme.textPrimary
                )
                statBlock(
                    value: String(format: "%.1f", summary.averageConsumptionKWhPer100Km),
                    unit: "kWh/100km",
                    label: "Avg. Consumption",
                    tint: EVTheme.electricGreen
                )
                statBlock(
                    value: String(format: "%.1f", summary.totalRecuperatedKWh),
                    unit: "kWh",
                    label: "Recuperated",
                    tint: EVTheme.chargingCyan
                )
            }
        }
        .evCard()
    }

    private func statBlock(value: String, unit: String, label: String, tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(value)
                .font(.title3.weight(.bold))
                .monospacedDigit()
                .foregroundStyle(tint)
            Text(unit)
                .font(.caption2.weight(.semibold))
                .foregroundStyle(EVTheme.textSecondary)
            Text(label)
                .font(.caption2)
                .foregroundStyle(EVTheme.textMuted)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(10)
        .background(EVTheme.surfaceElevated)
        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private var tripsListSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Recent Trips")
                .font(.headline.weight(.semibold))
                .foregroundStyle(EVTheme.textPrimary)

            ForEach(store.trips) { trip in
                NavigationLink {
                    TripDetailView(trip: trip)
                } label: {
                    tripRow(trip)
                }
                .buttonStyle(.plain)
            }
        }
    }

    private func tripRow(_ trip: TripRecord) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("\(trip.startLocation) → \(trip.endLocation)")
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(EVTheme.textPrimary)
                        .lineLimit(1)

                    Text(trip.endedAt.formatted(date: .abbreviated, time: .shortened))
                        .font(.caption)
                        .foregroundStyle(EVTheme.textSecondary)
                }

                Spacer()

                Image(systemName: "chevron.right")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(EVTheme.textMuted)
            }

            HStack(spacing: 14) {
                Label(String(format: "%.1f km", trip.distanceKm), systemImage: "point.topleft.down.curvedto.point.bottomright.up")
                Label("\(trip.durationMinutes) min", systemImage: "clock")
                Label(String(format: "%.1f kWh/100km", trip.consumptionKWhPer100Km), systemImage: "bolt.fill")
                    .foregroundStyle(EVTheme.electricGreen)
            }
            .font(.caption.weight(.medium))
            .monospacedDigit()
            .foregroundStyle(EVTheme.textSecondary)
        }
        .evCard(padding: 14)
    }

    private var demoVehicleSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Vehicle Profile & Demo Controls")
                .font(.headline.weight(.semibold))
                .foregroundStyle(EVTheme.textPrimary)

            VStack(spacing: 8) {
                profileRow(label: "Model", value: store.state.modelName)
                profileRow(label: "VIN Ending", value: "••••\(store.state.vinSuffix)")
                profileRow(label: "Usable Battery", value: String(format: "%.0f kWh", store.state.batteryCapacityKWh))
                profileRow(label: "Odometer", value: String(format: "%.1f km", store.state.odometerKm))
            }

            Button(role: .destructive) {
                showResetAlert = true
            } label: {
                Label("Reset Demo Data", systemImage: "arrow.counterclockwise")
                    .font(.subheadline.weight(.semibold))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
                    .background(EVTheme.alertRose.opacity(0.14))
                    .foregroundStyle(EVTheme.alertRose)
                    .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            }
            .buttonStyle(.plain)
            .padding(.top, 4)
        }
        .evCard()
    }

    private func profileRow(label: String, value: String) -> some View {
        HStack {
            Text(label)
                .font(.subheadline)
                .foregroundStyle(EVTheme.textSecondary)
            Spacer()
            Text(value)
                .font(.subheadline.weight(.semibold))
                .monospacedDigit()
                .foregroundStyle(EVTheme.textPrimary)
        }
    }
}
