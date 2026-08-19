import SwiftUI
import SwiftData

struct RootTabView: View {
    @Environment(\.modelContext) private var context
    @Query private var settingsList: [AppSettings]

    var body: some View {
        TabView {
            TodayView()
                .tabItem { Label("今日", systemImage: "scalemass") }

            CalendarView()
                .tabItem { Label("日历", systemImage: "calendar") }

            GalleryView()
                .tabItem { Label("相册", systemImage: "photo.on.rectangle") }

            TrendView()
                .tabItem { Label("趋势", systemImage: "chart.xyaxis.line") }
        }
        .tint(Palette.accent)
        .onAppear {
            _ = RecordService.ensureSettings(in: context, existing: settingsList)
        }
    }
}
