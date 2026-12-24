import SwiftUI

struct NotificationsScreen: View {
    let onContinue: () -> Void

    var body: some View {
        OnboardingPage(title: L("push.title"), text: L("push.body")) {
            VStack(spacing: 0) {
                SampleNotification()
                Spacer(minLength: 24)
                SampleShower()
                Spacer(minLength: 24)
            }
            .padding(.horizontal, 20)
            .padding(.top, 54)
            .accessibilityHidden(true)
        } actions: {
            WideButton(title: L("push.allow"), symbol: "arrow.right") {
                Task {
                    // Registering the token and syncing favourites follow from the
                    // system's callback; see `PushService.handleRegistered`.
                    _ = await PushService.shared.requestAuthorizationAndRegister()
                    onContinue()
                }
            }
            .accessibilityIdentifier("push.allow")
            WideButton(title: L("push.skip"), kind: .ghost, action: onContinue)
                .accessibilityIdentifier("push.skip")
        }
    }
}

/// What you are asked to allow, before iOS asks. The rounding is iOS's own.
private struct SampleNotification: View {
    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Image("AppIconImage")
                .resizable()
                .frame(width: 38, height: 38)
                .clipShape(RoundedRectangle(cornerRadius: 9, style: .continuous))
                .overlay { RoundedRectangle(cornerRadius: 9, style: .continuous).strokeBorder(Color.owLine) }
            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    Text(L("push.rain.title")).copy(15, .semibold)
                    Spacer()
                    Text(L("Nu").lowercased()).copy(13).foregroundStyle(Color.owMuted)
                }
                Text(L("Bij Amsterdam start over 25 min zware regen.")).copy(15)
            }
        }
        .foregroundStyle(Color.owInk)
        .padding(EdgeInsets(top: 14, leading: 14, bottom: 16, trailing: 16))
        .background(Color.owSurface, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }
}

/// The shower that notification is about, as the app draws it.
private struct SampleShower: View {
    var body: some View {
        VStack(spacing: 0) {
            RainColumns(levels: [0, 0, 0, 0, 0, 1, 3, 4, 5, 4, 4, 3, 2, 1, 0, 0])
                .frame(maxHeight: 134)
            Rule().padding(.top, 4)
            HStack {
                Text(verbatim: "14:20")
                Spacer()
                Text(verbatim: "15:35")
            }
            .label()
            .foregroundStyle(Color.owInk)
            .padding(.top, 10)
        }
    }
}
