import SwiftUI

// Brightboard for Apple Watch: three pages you swipe between.
// Talk (quick words that speak), My Day (now and next), and Timer.
@main
struct BrightboardWatchApp: App {
    var body: some Scene {
        WindowGroup {
            TabView {
                TalkView()
                DayView()
                TimerView()
            }
            .tabViewStyle(.verticalPage)
            .tint(Brand.teal)
        }
    }
}

enum Brand {
    static let teal = Color(red: 15 / 255, green: 118 / 255, blue: 110 / 255)
    static let yellow = Color(red: 0.99, green: 0.89, blue: 0.54)
    static let green = Color(red: 0.73, green: 0.89, blue: 0.68)
    static let red = Color(red: 0.96, green: 0.66, blue: 0.62)
    static let pink = Color(red: 0.96, green: 0.76, blue: 0.85)
    static let blue = Color(red: 0.73, green: 0.83, blue: 0.96)
    static let ink = Color(red: 0.12, green: 0.16, blue: 0.18)
}
