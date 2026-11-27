import SwiftUI
import MapKit

struct DashboardView: View {
    @Environment(VehicleStore.self) private var store

    private let gridColumns = [
        GridItem(.flexible(), spacing: 12),
        GridItem(.flexible(), spacing: 12)
    ]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    headerCard
                    VehicleIllustrationCard(
                        state: store.state,
                        isFlashingHeadlights: store.isFlashingHeadlights
                    )
                    quickControlsSection
                    locationCard
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 28)
            }
            .background(EVTheme.background.ignoresSafeArea())
            .navigationTitle(store.state.vehicleName)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        Task { await store.toggleSentryMode() }
                    } label: {
                        HStack(spacing: 5) {
                            Image(systemName: "shield.lefthalf.filled")
                            Text(store.state.isSentryModeEnabled ? "Sentry On" : "Sentry Off")
                                .font(.caption.weight(.semibold))
                        }
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(
                            store.state.isSentryModeEnabled
                                ? EVTheme.alertRose.opacity(0.18)
                                : Color.white.opacity(0.08)
                        )
                        .foregroundStyle(
                            store.state.isSentryModeEnabled
                                ? EVTheme.alertRose
                                : EVTheme.textSecondary
                        )
                        .clipShape(Capsule())
                    }
                    .disabled(store.isPending(.sentry))
                }
            }
        }
    }

    private var headerCard: some View {
        HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text(store.state.modelName)
                    .font(.headline.weight(.bold))
                    .foregroundStyle(EVTheme.textPrimary)

                HStack(spacing: 8) {
                    Text(store.state.licensePlate)
                        .font(.caption.weight(.semibold))
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(Color.white.opacity(0.08))
                        .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))

                    Text("\(Int(store.state.odometerKm.rounded())) km")
                        .font(.caption)
                        .monospacedDigit()
                        .foregroundStyle(EVTheme.textSecondary)
                }
            }

            Spacer()

            VStack(alignment: .trailing, spacing: 4) {
                HStack(spacing: 6) {
                    Circle()
                        .fill(store.state.isOnline ? EVTheme.electricGreen : EVTheme.textMuted)
                        .frame(width: 8, height: 8)
                    Text(store.state.isOnline ? "Online" : "Asleep")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(store.state.isOnline ? EVTheme.electricGreen : EVTheme.textSecondary)
                }

                Text(store.state.lastUpdated, style: .relative)
                    .font(.caption2)
                    .foregroundStyle(EVTheme.textMuted)
            }
        }
        .evCard(padding: 14)
    }

    private var quickControlsSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Quick Controls")
                .font(.headline.weight(.semibold))
                .foregroundStyle(EVTheme.textPrimary)

            LazyVGrid(columns: gridColumns, spacing: 12) {
                QuickActionButton(
                    title: store.state.isLocked ? "Unlock" : "Lock",
                    subtitle: store.state.isLocked ? "Doors locked" : "Doors unlocked",
                    systemImage: store.state.isLocked ? "lock.fill" : "lock.open.fill",
                    isActive: !store.state.isLocked,
                    accentColor: EVTheme.climateAmber,
                    isLoading: store.isPending(.lock)
                ) {
                    Task { await store.toggleLock() }
                }

                QuickActionButton(
                    title: "Climate",
                    subtitle: store.state.isClimateOn
                        ? String(format: "Target %.1f °C", store.state.targetTemperatureC)
                        : String(format: "Cabin %.1f °C", store.state.interiorTemperatureC),
                    systemImage: "fan.fill",
                    isActive: store.state.isClimateOn,
                    accentColor: EVTheme.climateAmber,
                    isLoading: store.isPending(.climate)
                ) {
                    Task { await store.toggleClimate() }
                }

                QuickActionButton(
                    title: "Charge Port",
                    subtitle: store.state.isChargePortOpen ? "Open" : "Closed",
                    systemImage: "powerplug.fill",
                    isActive: store.state.isChargePortOpen,
                    accentColor: EVTheme.chargingCyan,
                    isLoading: store.isPending(.chargePort)
                ) {
                    Task { await store.toggleChargePort() }
                }

                QuickActionButton(
                    title: "Trunk",
                    subtitle: store.state.isTrunkOpen ? "Open" : "Closed",
                    systemImage: "car.side.rear.open.fill",
                    isActive: store.state.isTrunkOpen,
                    accentColor: EVTheme.electricGreen,
                    isLoading: store.isPending(.trunk)
                ) {
                    Task { await store.toggleTrunk() }
                }

                QuickActionButton(
                    title: "Hood",
                    subtitle: store.state.isHoodOpen ? "Unlatched" : "Closed",
                    systemImage: "car.side.front.open.fill",
                    isActive: store.state.isHoodOpen,
                    accentColor: EVTheme.electricGreen,
                    isLoading: store.isPending(.hood)
                ) {
                    Task { await store.toggleHood() }
                }

                QuickActionButton(
                    title: "Flash & Horn",
                    subtitle: store.isFlashingHeadlights ? "Flashing..." : "Locate vehicle",
                    systemImage: "headlight.high.beam.fill",
                    isActive: store.isFlashingHeadlights,
                    accentColor: Color.white,
                    isLoading: store.isPending(.flashHorn)
                ) {
                    Task { await store.flashAndHorn() }
                }
            }
        }
    }

    private var locationCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Label("Parked Location", systemImage: "location.fill")
                    .font(.headline.weight(.semibold))
                    .foregroundStyle(EVTheme.textPrimary)
                Spacer()
                Text("GPS Live")
                    .font(.caption2.weight(.semibold))
                    .foregroundStyle(EVTheme.electricGreen)
            }

            Map(
                initialPosition: .region(
                    MKCoordinateRegion(
                        center: store.state.coordinate,
                        span: MKCoordinateSpan(latitudeDelta: 0.008, longitudeDelta: 0.008)
                    )
                )
            ) {
                Annotation(store.state.vehicleName, coordinate: store.state.coordinate) {
                    ZStack {
                        Circle()
                            .fill(EVTheme.electricGreen.opacity(0.25))
                            .frame(width: 36, height: 36)
                        Circle()
                            .fill(EVTheme.electricGreen)
                            .frame(width: 16, height: 16)
                            .overlay(
                                Circle()
                                    .stroke(EVTheme.background, lineWidth: 2)
                            )
                    }
                }
            }
            .frame(height: 170)
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))

            HStack(spacing: 8) {
                Image(systemName: "mappin.and.ellipse")
                    .foregroundStyle(EVTheme.textSecondary)
                Text(store.state.parkedAddress)
                    .font(.subheadline)
                    .foregroundStyle(EVTheme.textSecondary)
            }
        }
        .evCard()
    }
}
