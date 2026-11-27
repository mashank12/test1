import SwiftUI

struct StatusBannerView: View {
    let banner: ToastBanner
    let onDismiss: () -> Void

    private var accentColor: Color {
        switch banner.style {
        case .info:
            return EVTheme.chargingCyan
        case .success:
            return EVTheme.electricGreen
        case .warning:
            return EVTheme.climateAmber
        }
    }

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: banner.icon)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(accentColor)

            Text(banner.message)
                .font(.subheadline.weight(.medium))
                .foregroundStyle(EVTheme.textPrimary)
                .lineLimit(2)

            Spacer(minLength: 8)

            Button(action: onDismiss) {
                Image(systemName: "xmark")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(EVTheme.textSecondary)
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 12)
        .background(EVTheme.surfaceElevated.opacity(0.97))
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .stroke(accentColor.opacity(0.45), lineWidth: 1)
        )
        .shadow(color: .black.opacity(0.45), radius: 14, y: 6)
    }
}
