import SwiftUI

// The same 12 quick words as the phone's Talk screen. Tap a word to hear it.
struct Word: Identifiable {
    let id = UUID()
    let text: String
    let emoji: String
    let color: Color
}

let quickWords: [Word] = [
    Word(text: "I", emoji: "🙋", color: Brand.yellow),
    Word(text: "you", emoji: "👉", color: Brand.yellow),
    Word(text: "want", emoji: "🤲", color: Brand.green),
    Word(text: "more", emoji: "➕", color: Brand.green),
    Word(text: "help", emoji: "🆘", color: Brand.green),
    Word(text: "stop", emoji: "✋", color: Brand.red),
    Word(text: "yes", emoji: "👍", color: Brand.pink),
    Word(text: "no", emoji: "👎", color: Brand.red),
    Word(text: "all done", emoji: "🏁", color: Brand.pink),
    Word(text: "go", emoji: "🟢", color: Brand.green),
    Word(text: "like", emoji: "❤️", color: Brand.blue),
    Word(text: "don't", emoji: "🚫", color: Brand.red)
]

struct TalkView: View {
    private let columns = [GridItem(.flexible(), spacing: 6), GridItem(.flexible(), spacing: 6)]

    var body: some View {
        ScrollView {
            LazyVGrid(columns: columns, spacing: 6) {
                ForEach(quickWords) { w in
                    Button {
                        Speech.shared.say(w.text)
                    } label: {
                        VStack(spacing: 2) {
                            Text(w.emoji).font(.system(size: 30))
                            Text(w.text)
                                .font(.system(size: 14, weight: .bold, design: .rounded))
                                .foregroundStyle(Brand.ink)
                                .lineLimit(1)
                                .minimumScaleFactor(0.7)
                        }
                        .frame(maxWidth: .infinity, minHeight: 62)
                        .background(w.color, in: RoundedRectangle(cornerRadius: 12))
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(w.text)
                }
            }
        }
        .navigationTitle("Talk")
    }
}
