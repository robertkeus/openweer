import SwiftUI

struct RainActivityLockScreen: View {
    let place: String
    let story: RainActivityStory

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            WidgetHead(text: L("\(place), nu \(Fmt.time(story.now))"))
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
