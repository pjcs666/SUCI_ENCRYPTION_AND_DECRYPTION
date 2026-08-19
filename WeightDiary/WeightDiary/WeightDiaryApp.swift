import SwiftUI
import SwiftData

@main
struct WeightDiaryApp: App {
    var body: some Scene {
        WindowGroup {
            RootTabView()
                .preferredColorScheme(.light)
        }
        .modelContainer(for: [DailyRecord.self, ProgressPhoto.self, AppSettings.self])
    }
}
