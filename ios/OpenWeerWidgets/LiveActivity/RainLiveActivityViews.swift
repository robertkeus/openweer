import SwiftUI
import WidgetKit

/// The lock screen gets the chart; Apple Watch and CarPlay get the words.
struct RainActivityContent: View {
    let place: String
    let story: RainActivityStory

    var body: some View {
        if #available(iOS 18.0, *) {
            RainActivityByFamily(place: place, story: story)
        } else {
            RainActivityLockScreen(place: place, story: story)
        }
    }
}

@available(iOS 18.0, *)
private struct RainActivityByFamily: View {
    @Environment(\.activityFamily) private var family
    let place: String
    let story: RainActivityStory

    var body: some View {
        switch family {
        case .small: RainActivitySmall(place: place, story: story)
        default:     RainActivityLockScreen(place: place, story: story)
        }
    }
}

/// Place, answer, and one more line: about 170 by 70 points on a watch.
struct RainActivitySmall: View {
    let place: String
    let story: RainActivityStory

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(place).copy(12).foregroundStyle(Color.owMuted)
            Headline(story.headline, size: 21)
            Text(story.detail).copy(12).foregroundStyle(Color.owMuted)
        }
        .lineLimit(1)
        .minimumScaleFactor(0.7)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .padding(.horizontal, 12)
        .dynamicTypeSize(...DynamicTypeSize.large)
        .accessibilityElement(children: .combine)
    }
}

struct RainActivityLockScreen: View {
    let place: String
    let story: RainActivityStory

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            WidgetHead(text: "\(place), \(story.radar.firstLowercased)")
            Headline(story.headline, size: 32).padding(.top, 5)
            RainColumns(mmPerHour: story.values).frame(height: 46).padding(.top, 8)
            RainActivityCaptions(story: story).padding(.top, 8)
        }
        .padding(.horizontal, 18)
        .padding(.vertical, 14)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }
}

/// What kind of shower, and when it is over.
struct RainActivityCaptions: View {
    let story: RainActivityStory

    var body: some View {
        HStack {
            Text(story.shower).foregroundStyle(Color.owInk)
            Spacer()
            Text(story.end).foregroundStyle(Color.owMuted)
        }
        .label(11)
        .lineLimit(1)
    }
}
