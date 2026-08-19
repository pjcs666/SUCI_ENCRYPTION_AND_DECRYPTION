import SwiftUI
import UIKit

struct EmptyState: View {
    let symbol: String
    let title: String
    let subtitle: String

    var body: some View {
        VStack(spacing: 10) {
            Image(systemName: symbol)
                .font(.system(size: 36, weight: .regular))
                .foregroundStyle(Palette.sage)
            Text(title)
                .font(.headline)
                .foregroundStyle(Palette.ink)
            Text(subtitle)
                .font(.subheadline)
                .foregroundStyle(Palette.muted)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 28)
        .padding(.horizontal, 20)
    }
}

struct WeightHero: View {
    let kilograms: Double
    var size: CGFloat = 56

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 6) {
            Text(WeightFormat.kg(kilograms))
                .font(.system(size: size, weight: .medium, design: .rounded))
                .foregroundStyle(Palette.ink)
                .monospacedDigit()
            Text("kg")
                .font(.system(size: size * 0.32, weight: .semibold, design: .rounded))
                .foregroundStyle(Palette.muted)
        }
    }
}

struct DeltaChip: View {
    let delta: Double

    var body: some View {
        let down = delta < 0
        let flat = abs(delta) < 0.05
        HStack(spacing: 4) {
            Image(systemName: flat ? "equal" : (down ? "arrow.down" : "arrow.up"))
            Text(flat ? "持平" : "\(WeightFormat.signedKg(delta)) kg")
        }
        .font(.caption.weight(.semibold))
        .foregroundStyle(flat ? Palette.muted : (down ? Palette.down : Palette.up))
        .padding(.horizontal, 10)
        .padding(.vertical, 5)
        .background((flat ? Palette.line : (down ? Palette.down : Palette.up)).opacity(0.12))
        .clipShape(Capsule())
    }
}

struct StatTile: View {
    let title: String
    let value: String
    let footnote: String

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.caption)
                .foregroundStyle(Palette.muted)
            Text(value)
                .font(.system(.title3, design: .rounded).weight(.semibold))
                .foregroundStyle(Palette.ink)
                .lineLimit(1)
                .minimumScaleFactor(0.7)
            Text(footnote)
                .font(.caption2)
                .foregroundStyle(Palette.muted)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .diaryCard()
    }
}

struct PrimaryButton: View {
    let title: String
    let systemImage: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Label(title, systemImage: systemImage)
                .font(.headline)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .foregroundStyle(.white)
                .background(Palette.accent)
                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
        .buttonStyle(.plain)
    }
}

struct PhotoThumb: View {
    let filename: String
    var size: CGFloat = 72

    var body: some View {
        Group {
            if let image = PhotoStore.load(filename) {
                Image(uiImage: image)
                    .resizable()
                    .scaledToFill()
            } else {
                Rectangle().fill(Palette.line)
            }
        }
        .frame(width: size, height: size)
        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}

struct IdentifiedImage: Identifiable {
    let id = UUID()
    let image: UIImage
}

struct FullscreenPhoto: View {
    let image: UIImage
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        ZStack(alignment: .topTrailing) {
            Color.black.ignoresSafeArea()
            Image(uiImage: image)
                .resizable()
                .scaledToFit()
                .ignoresSafeArea()
            Button {
                dismiss()
            } label: {
                Image(systemName: "xmark.circle.fill")
                    .font(.title)
                    .symbolRenderingMode(.hierarchical)
                    .foregroundStyle(.white)
                    .padding()
            }
        }
    }
}
