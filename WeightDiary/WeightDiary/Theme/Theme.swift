import SwiftUI

enum Palette {
    static let background = Color(hex: 0xF6F1EA)
    static let card = Color.white
    static let ink = Color(hex: 0x2C2A26)
    static let muted = Color(hex: 0x8A847A)
    static let line = Color(hex: 0xE8E1D6)
    static let accent = Color(hex: 0xC45C3E)
    static let sage = Color(hex: 0x4F6F5E)
    static let down = Color(hex: 0x3E7A5C)
    static let up = Color(hex: 0xC45C3E)
}

enum Spacing {
    static let s: CGFloat = 8
    static let m: CGFloat = 16
    static let l: CGFloat = 24
}

extension Color {
    init(hex: UInt, alpha: Double = 1) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: alpha
        )
    }
}

struct CardModifier: ViewModifier {
    func body(content: Content) -> some View {
        content
            .background(Palette.card)
            .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
            .shadow(color: Color.black.opacity(0.04), radius: 12, x: 0, y: 4)
    }
}

extension View {
    func diaryCard() -> some View {
        modifier(CardModifier())
    }
}
