import SwiftUI

/// Archivo sets the answer, the system font explains it, Geist Mono labels it.
/// Sizes are the design's, and grow with Dynamic Type.
extension View {
    /// Archivo SemiBold. Large sizes are tracked tighter than small ones.
    func display(_ size: CGFloat) -> some View {
        modifier(TypeStyle(face: .display, size: size))
    }

    /// Geist Mono, for small labels.
    func label(_ size: CGFloat = 12, medium: Bool = false) -> some View {
        modifier(TypeStyle(face: .mono(medium: medium), size: size))
    }

    /// Running text.
    func copy(_ size: CGFloat = 16, _ weight: Font.Weight = .regular) -> some View {
        modifier(TypeStyle(face: .body(weight), size: size))
    }
}

private struct TypeStyle: ViewModifier {
    enum Face {
        case display, mono(medium: Bool), body(Font.Weight)
    }

    let face: Face
    @ScaledMetric private var size: CGFloat
    private let tight: Bool

    init(face: Face, size: CGFloat) {
        self.face = face
        self.tight = size >= 28
        _size = ScaledMetric(wrappedValue: size, relativeTo: size.nearestTextStyle)
    }

    func body(content: Content) -> some View {
        content.font(font).tracking(size * tracking)
    }

    private var font: Font {
        switch face {
        case .display:          return .custom("Archivo-SemiBold", fixedSize: size)
        case .mono(let medium): return .custom(medium ? "GeistMono-Medium" : "GeistMono-Regular", fixedSize: size)
        case .body(let weight): return .system(size: size, weight: weight)
        }
    }

    private var tracking: CGFloat {
        guard case .display = face else { return 0 }
        return tight ? -0.045 : -0.01
    }
}

private extension CGFloat {
    /// The Dynamic Type curve that belongs to a size: big text grows less than small text.
    var nearestTextStyle: Font.TextStyle {
        switch self {
        case 40...:   return .largeTitle
        case 24..<40: return .title2
        case 16..<24: return .body
        case 13..<16: return .subheadline
        default:      return .caption
        }
    }
}

/// The answer: display type set solid, one line per line of `text`. A line that
/// is too wide shrinks instead of breaking inside a word.
struct Headline: View {
    let text: String
    let size: CGFloat
    @ScaledMetric private var scaled: CGFloat

    init(_ text: String, size: CGFloat = 46) {
        self.text = text
        self.size = size
        _scaled = ScaledMetric(wrappedValue: size, relativeTo: size.nearestTextStyle)
    }

    var body: some View {
        // Archivo's own line is 1.088 em; the design sets it at 1.
        VStack(alignment: .leading, spacing: -0.088 * scaled) {
            ForEach(Array(text.split(separator: "\n").enumerated()), id: \.offset) { _, line in
                Text(line).display(size).lineLimit(1).minimumScaleFactor(0.4)
            }
        }
        .fixedSize(horizontal: false, vertical: true) // shrink for width only, never for height
        .padding(.vertical, -0.044 * scaled)
        .foregroundStyle(Color.owInk)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(text.replacingOccurrences(of: "-\n", with: "").replacingOccurrences(of: "\n", with: " "))
    }
}
