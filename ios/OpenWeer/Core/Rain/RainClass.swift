import SwiftUI

/// The six rain classes. Level 0 is dry; 1...6 start at 0.1, 0.5, 1, 2, 5 and 10 mm/h.
enum RainClass {
    static let thresholds: [Double] = [0.1, 0.5, 1, 2, 5, 10]
    static let levels = 1...6

    static func level(mmPerHour: Double) -> Int {
        thresholds.count { mmPerHour >= $0 }
    }

    /// A day total is a sum, not a rate, so it has its own coarser steps.
    static func level(dayTotalMm mm: Double) -> Int {
        guard mm >= 0.1 else { return 0 }
        return 2 + [1, 4, 10].count { mm > $0 }
    }

    static func color(_ level: Int) -> Color { Color("Rain\(level)") }

    /// "Zware bui"
    static func shower(mmPerHour mm: Double) -> String {
        switch mm {
        case ..<1: return L("Lichte bui")
        case ..<5: return L("Matige bui")
        default:   return L("Zware bui")
        }
    }
}
