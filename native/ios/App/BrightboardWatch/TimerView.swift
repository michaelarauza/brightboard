import SwiftUI
import WatchKit
import UserNotifications

enum WKHaptics {
    static func success() { WKInterfaceDevice.current().play(.success) }
    static func done() { WKInterfaceDevice.current().play(.notification) }
}

// A visual countdown: the red circle shrinks as time runs out.
// When time is up the watch taps the wrist and says "Time's up".
struct TimerView: View {
    @State private var total: TimeInterval = 5 * 60
    @State private var endDate: Date? = nil
    @State private var pausedLeft: TimeInterval? = nil
    @State private var announced = false

    private let presets: [Int] = [1, 2, 5, 10]

    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.5)) { context in
            let left = remaining(at: context.date)
            VStack(spacing: 6) {
                ZStack {
                    Circle().stroke(Color.gray.opacity(0.3), lineWidth: 3)
                    PieShape(fraction: total > 0 ? left / total : 0)
                        .fill(Brand.red)
                        .padding(5)
                    Text(format(left))
                        .font(.system(size: 26, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(Brand.ink)
                        .padding(.horizontal, 6)
                        .background(.white.opacity(0.85), in: RoundedRectangle(cornerRadius: 8))
                }
                .frame(height: 100)
                .onChange(of: left <= 0) { _, isZero in
                    if isZero && endDate != nil && !announced { finish() }
                }

                if endDate == nil && pausedLeft == nil {
                    HStack(spacing: 4) {
                        ForEach(presets, id: \.self) { m in
                            Button("\(m)m") { total = TimeInterval(m * 60) }
                                .font(.system(size: 13, weight: .semibold))
                                .tint(Int(total) == m * 60 ? Brand.teal : .gray)
                        }
                    }
                    Button("Start") { start(seconds: total) }.tint(Brand.teal)
                } else {
                    HStack(spacing: 6) {
                        Button(endDate != nil ? "Pause" : "Resume") { togglePause() }
                        Button("Reset") { reset() }
                    }
                    .font(.system(size: 14, weight: .semibold))
                }
            }
        }
        .navigationTitle("Timer")
    }

    private func remaining(at date: Date) -> TimeInterval {
        if let end = endDate { return max(0, end.timeIntervalSince(date)) }
        if let p = pausedLeft { return p }
        return total
    }

    private func start(seconds: TimeInterval) {
        announced = false
        endDate = Date().addingTimeInterval(seconds)
        pausedLeft = nil
        scheduleNotification(in: seconds)
    }

    private func togglePause() {
        if let end = endDate {
            pausedLeft = max(0, end.timeIntervalSinceNow)
            endDate = nil
            UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
        } else if let p = pausedLeft, p > 0 {
            start(seconds: p)
        }
    }

    private func reset() {
        endDate = nil; pausedLeft = nil; announced = false
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
    }

    private func finish() {
        announced = true
        WKHaptics.done()
        Speech.shared.say("Time's up")
        endDate = nil; pausedLeft = 0
    }

    // So the wrist still gets a tap if the screen goes dark before time is up.
    private func scheduleNotification(in seconds: TimeInterval) {
        let center = UNUserNotificationCenter.current()
        center.requestAuthorization(options: [.alert, .sound]) { ok, _ in
            guard ok else { return }
            center.removeAllPendingNotificationRequests()
            let c = UNMutableNotificationContent()
            c.title = "Time's up"
            c.body = "Brightboard timer"
            c.sound = .default
            let t = UNTimeIntervalNotificationTrigger(timeInterval: max(1, seconds), repeats: false)
            center.add(UNNotificationRequest(identifier: "bb-timer", content: c, trigger: t))
        }
    }

    private func format(_ s: TimeInterval) -> String {
        let n = Int(s.rounded(.up))
        return String(format: "%d:%02d", n / 60, n % 60)
    }
}

struct PieShape: Shape {
    var fraction: Double
    var animatableData: Double { get { fraction } set { fraction = newValue } }
    func path(in rect: CGRect) -> Path {
        var p = Path()
        let c = CGPoint(x: rect.midX, y: rect.midY)
        let r = min(rect.width, rect.height) / 2
        guard fraction > 0 else { return p }
        p.move(to: c)
        p.addArc(center: c, radius: r, startAngle: .degrees(-90),
                 endAngle: .degrees(-90 + 360 * min(fraction, 1)), clockwise: false)
        p.closeSubpath()
        return p
    }
}
