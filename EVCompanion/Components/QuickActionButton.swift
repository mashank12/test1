import SwiftUI

struct QuickActionButton: View {
    let title: String
    let subtitle: String
    let systemImage: String
    let isActive: Bool
    let accentColor: Color
    let isLoading: Bool
    let action: () -> Void

    init(
        title: String,
        subtitle: String,
        systemImage: String,
        isActive: Bool = false,
        accentColor: Color = EVTheme.electricGreen,
        isLoading: Bool = false,
        action: @escaping () -> Void
    ) {
        self.title = title
        self.subtitle = subtitle
        self.systemImage = systemImage
        self.isActive = isActive
        self.accentColor = accentColor
        self.isLoading = isLoading
        self.action = action
    }

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    ZStack {
                        Circle()
                            .fill(isActive ? accentColor.opacity(0.22) : Color.white.opacity(0.06))
                            .frame(width: 38, height: 38)

                        if isLoading {
                            ProgressView()
                                .tint(accentColor)
                                .scaleEffect(0.85)
                        } else {
                            Image(systemName: systemImage)
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundStyle(isActive ? accentColor : EVTheme.textSecondary)
                        }
                    }

                    Spacer()

                    Circle()
                        .fill(isActive ? accentColor : Color.white.opacity(0.14))
                        .frame(width: 7, height: 7)
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(EVTheme.textPrimary)
                        .lineLimit(1)

                    Text(subtitle)
                        .font(.caption)
                        .foregroundStyle(isActive ? accentColor : EVTheme.textSecondary)
                        .lineLimit(1)
                }
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(isActive ? accentColor.opacity(0.09) : EVTheme.surfaceElevated)
            .clipShape(RoundedRectangle(cornerRadius: EVTheme.buttonCornerRadius, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: EVTheme.buttonCornerRadius, style: .continuous)
                    .stroke(isActive ? accentColor.opacity(0.4) : EVTheme.border, lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
        .disabled(isLoading)
    }
}
