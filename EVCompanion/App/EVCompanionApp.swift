import SwiftUI

@main
struct EVCompanionApp: App {
    @State private var store = VehicleStore()

    var body: some Scene {
        WindowGroup {
            RootTabView()
                .environment(store)
                .preferredColorScheme(.dark)
        }
    }
}
