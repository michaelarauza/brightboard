import SwiftUI

// Now and Next for the day's routine. Tap Done to move to the next step.
// Progress is kept on the watch and starts over each morning.
struct Step { let text: String; let emoji: String }
struct Routine { let name: String; let emoji: String; let steps: [Step] }

let routines: [Routine] = [
    Routine(name: "Morning", emoji: "🌅", steps: [
        Step(text: "Wake up", emoji: "⏰"), Step(text: "Bathroom", emoji: "🚽"),
        Step(text: "Get dressed", emoji: "👕"), Step(text: "Eat breakfast", emoji: "🥣"),
        Step(text: "Brush teeth", emoji: "🪥"), Step(text: "Shoes on", emoji: "👟"),
        Step(text: "Backpack", emoji: "🎒"), Step(text: "Go to school", emoji: "🏫")]),
    Routine(name: "After school", emoji: "🏠", steps: [
        Step(text: "Come home", emoji: "🏠"), Step(text: "Wash hands", emoji: "🧼"),
        Step(text: "Snack", emoji: "🍎"), Step(text: "Homework", emoji: "✏️"),
        Step(text: "Play time", emoji: "🧸"), Step(text: "Dinner", emoji: "🍽️")]),
    Routine(name: "Bedtime", emoji: "🌙", steps: [
        Step(text: "Bath", emoji: "🛁"), Step(text: "Pajamas", emoji: "👕"),
        Step(text: "Brush teeth", emoji: "🪥"), Step(text: "Bathroom", emoji: "🚽"),
        Step(text: "Story", emoji: "📖"), Step(text: "Lights off", emoji: "🌙"),
        Step(text: "Sleep", emoji: "😴")]),
    Routine(name: "Weekend", emoji: "☀️", steps: [
        Step(text: "Wake up", emoji: "⏰"), Step(text: "Breakfast", emoji: "🥞"),
        Step(text: "Get dressed", emoji: "👕"), Step(text: "Park", emoji: "🏞️"),
        Step(text: "Lunch", emoji: "🥪"), Step(text: "Quiet time", emoji: "📚"),
        Step(text: "Family time", emoji: "👪")])
]

struct DayView: View {
    @AppStorage("day.routine") private var routineIndex = 0
    @AppStorage("day.step") private var stepIndex = 0
    @AppStorage("day.date") private var savedDay = ""
    @State private var picking = false

    private var routine: Routine { routines[min(max(routineIndex, 0), routines.count - 1)] }
    private var finished: Bool { stepIndex >= routine.steps.count }

    var body: some View {
        VStack(spacing: 6) {
            Button { picking = true } label: {
                Text("\(routine.emoji) \(routine.name)")
                    .font(.system(size: 13, weight: .semibold, design: .rounded))
                    .padding(.horizontal, 10).padding(.vertical, 4)
                    .background(Brand.teal.opacity(0.25), in: Capsule())
            }
            .buttonStyle(.plain)

            if finished {
                Text("🎉").font(.system(size: 48))
                Text("All done!").font(.system(size: 20, weight: .bold, design: .rounded))
                Button("Start over") { stepIndex = 0 }
            } else {
                let now = routine.steps[stepIndex]
                Text("NOW").font(.system(size: 11, weight: .bold)).foregroundStyle(.secondary)
                Text(now.emoji).font(.system(size: 46))
                Text(now.text)
                    .font(.system(size: 19, weight: .bold, design: .rounded))
                    .multilineTextAlignment(.center)
                    .minimumScaleFactor(0.7)
                if stepIndex + 1 < routine.steps.count {
                    let next = routine.steps[stepIndex + 1]
                    Text("Next: \(next.emoji) \(next.text)")
                        .font(.system(size: 13, design: .rounded))
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
                Button {
                    stepIndex += 1
                    WKHaptics.success()
                    if stepIndex < routine.steps.count { Speech.shared.say("Next, " + routine.steps[stepIndex].text) }
                    else { Speech.shared.say("All done!") }
                } label: {
                    Label("Done", systemImage: "checkmark")
                        .font(.system(size: 16, weight: .bold, design: .rounded))
                        .frame(maxWidth: .infinity)
                }
                .tint(Brand.teal)
            }
        }
        .onAppear(perform: resetIfNewDay)
        .sheet(isPresented: $picking) {
            List(routines.indices, id: \.self) { i in
                Button("\(routines[i].emoji) \(routines[i].name)") {
                    routineIndex = i; stepIndex = 0; picking = false
                }
            }
        }
        .navigationTitle("My Day")
    }

    private func resetIfNewDay() {
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"
        let today = f.string(from: Date())
        if savedDay != today { savedDay = today; stepIndex = 0 }
    }
}
