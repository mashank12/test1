import SwiftUI

enum EVTheme {
    // Surfaces
    static let background = Color(hex: 0x0A0E14)
    static let surface = Color(hex: 0x131A24)
    static let surfaceElevated = Color(hex: 0x1A2332)
    static let border = Color.white.opacity(0.08)

    // Škoda-inspired Electric Accents
    static let electricGreen = Color(hex: 0x78FAAE)
    static let skodaEmerald = Color(hex: 0x4BA82E)
    static let chargingCyan = Color(hex: 0x22D3EE)
    static let climateAmber = Color(hex: 0xF59E0B)
    static let alertRose = Color(hex: 0xF43F5E)

    // Text
    static let textPrimary = Color.white
    static let textSecondary = Color(hex: 0x94A3B8)
    static let textMuted = Color(hex: 0x64748B)

    // Layout
    static let cardCornerRadius: CGFloat = 20
    static let buttonCornerRadius: CGFloat = 16
}

extension Color {
    init(hex: UInt, alpha: Double = 1.0) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255.0,
            green: Double((hex >> 8) & 0xFF) / 255.0,
            blue: Double(hex & 0xFF) / 255.0,
            opacity: alpha
        )
    }
}

struct EVCardModifier: ViewModifier {
    var padding: CGFloat = 16

    func body(content: Content) -> some View {
        content
            .padding(padding)
            .background(EVTheme.surface)
            .clipShape(RoundedRectangle(cornerRadius: EVTheme.cardCornerRadius, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: EVTheme.cardCornerRadius, style: .continuous)
                    .stroke(EVTheme.border, lineWidth: 1)
            )
    }
}

extension View {
    func evCard(padding: CGFloat = 16) -> some View {
        modifier(EVCardModifier(padding: padding))
    }
}
