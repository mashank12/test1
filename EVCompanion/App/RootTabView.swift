import SwiftUI

struct RootTabView: View {
    @Environment(VehicleStore.self) private var store

    var body: some View {
        ZStack(alignment: .top) {
            TabView {
                DashboardView()
                    .tabItem {
                        Label("Vehicle", systemImage: "car.fill")
                    }

                ChargingView()
                    .tabItem {
                        Label("Charging", systemImage: "bolt.car.fill")
                    }

                ClimateView()
                    .tabItem {
                        Label("Climate", systemImage: "fan.fill")
                    }

                TripsView()
                    .tabItem {
                        Label("Trips", systemImage: "road.lanes")
                    }
            }
            .tint(EVTheme.electricGreen)

            if let toast = store.activeToast {
                StatusBannerView(banner: toast) {
                    store.dismissToast()
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .animation(.spring(response: 0.32, dampingFraction: 0.85), value: store.activeToast?.id)
        .task {
            await store.runTelemetryLoop()
        }
    }
}
