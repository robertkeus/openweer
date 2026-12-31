import ActivityKit
import SwiftUI
import WidgetKit

struct RainLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: RainActivityAttributes.self) { context in
            RainActivityContent(place: context.attributes.locationName,
                                story: context.story)
                .activityBackgroundTint(Color.owPaper)
                .activitySystemActionForegroundColor(Color.owInk)
        } dynamicIsland: { context in
            let story = context.story
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading, priority: 1) {
                    HStack(spacing: 8) {
                        Mark(side: 22, onBlack: true)
                        Text(context.attributes.locationName).copy(14).lineLimit(1).minimumScaleFactor(0.7)
                    }
                    .padding(.leading, 10)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Text(story.short).display(26).monospacedDigit().padding(.trailing, 10)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(spacing: 10) {
                        RainColumns(mmPerHour: context.state.intensities, palette: .onBlack).frame(height: 52)
                        RainActivityCaptions(story: story)
                    }
                    .padding(.horizontal, 10)
                }
            } compactLeading: {
                Mark(side: 18, onBlack: true).padding(.leading, 5)
            } compactTrailing: {
                Text(story.short).copy(14, .semibold).monospacedDigit()
            } minimal: {
                Mark(side: 17, onBlack: true)
            }
            .widgetURL(URL(string: "openweer://rain"))
        }
        .ownSmallLayout()
    }
}

private extension ActivityViewContext<RainActivityAttributes> {
    var story: RainActivityStory { RainActivityStory(state, in: attributes.timeZone, isStale: isStale) }
}

private extension WidgetConfiguration {
    /// Without this, Apple Watch and CarPlay glue the two ends of the Dynamic Island together.
    func ownSmallLayout() -> some WidgetConfiguration {
        if #available(iOS 18.0, *) { return supplementalActivityFamilies([.small]) }
        return self
    }
}
