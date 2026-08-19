import SwiftUI
import SwiftData

struct TodayView: View {
    @Query(sort: \DailyRecord.dayStart, order: .reverse) private var records: [DailyRecord]
    @Query private var settingsList: [AppSettings]

    @State private var showRecord = false
    @State private var showSettings = false
    @State private var previewImage: IdentifiedImage?

    private var today: Date { Date().startOfDay }
    private var todayRecord: DailyRecord? { DailyRecord.record(on: today, in: records) }
    private var yesterdayRecord: DailyRecord? {
        let y = Calendar.current.date(byAdding: .day, value: -1, to: today) ?? today
        return DailyRecord.record(on: y, in: records)
    }
    private var settings: AppSettings? { settingsList.first }
    private var weekRecords: [DailyRecord] {
        let start = Calendar.current.date(byAdding: .day, value: -6, to: today) ?? today
        return records.filter { $0.dayStart >= start }.sorted { $0.dayStart < $1.dayStart }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.l) {
                    header
                    todayCard
                    statsRow
                    weekStrip
                }
                .padding(.horizontal, Spacing.m)
                .padding(.bottom, 32)
            }
            .background(Palette.background.ignoresSafeArea())
            .navigationTitle("日秤")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showSettings = true
                    } label: {
                        Image(systemName: "gearshape")
                    }
                    .accessibilityLabel("设置")
                }
            }
            .sheet(isPresented: $showRecord) {
                RecordSheet(day: today, existing: todayRecord)
            }
            .sheet(isPresented: $showSettings) {
                SettingsView()
            }
            .fullScreenCover(item: $previewImage) { item in
                FullscreenPhoto(image: item.image)
            }
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(Greeting.text())
                .font(.title2.weight(.semibold))
                .foregroundStyle(Palette.ink)
            Text(Date().longChinese)
                .font(.subheadline)
                .foregroundStyle(Palette.muted)
        }
        .padding(.top, 8)
    }

    private var todayCard: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("今日体重")
                .font(.subheadline.weight(.medium))
                .foregroundStyle(Palette.muted)

            if let record = todayRecord {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 10) {
                        WeightHero(kilograms: record.weightKg)
                        if let yesterday = yesterdayRecord {
                            DeltaChip(delta: record.weightKg - yesterday.weightKg)
                        }
                    }
                    Spacer()
                    photoStack(record)
                }
                if !record.note.isEmpty {
                    Text(record.note)
                        .font(.subheadline)
                        .foregroundStyle(Palette.ink)
                }
                PrimaryButton(title: "更新今天", systemImage: "pencil") {
                    showRecord = true
                }
            } else {
                EmptyState(
                    symbol: "scalemass.fill",
                    title: "今天还没称",
                    subtitle: "记下体重，顺便拍一张。只存在这台手机上。"
                )
                PrimaryButton(title: "记录今天", systemImage: "plus") {
                    showRecord = true
                }
            }
        }
        .padding(20)
        .diaryCard()
    }

    @ViewBuilder
    private func photoStack(_ record: DailyRecord) -> some View {
        let photos = record.sortedPhotos.suffix(2)
        if photos.isEmpty {
            Button {
                showRecord = true
            } label: {
                VStack(spacing: 6) {
                    Image(systemName: "camera")
                    Text("加照片")
                        .font(.caption2)
                }
                .foregroundStyle(Palette.sage)
                .frame(width: 76, height: 76)
                .background(Palette.background)
                .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            }
        } else {
            HStack(spacing: -18) {
                ForEach(Array(photos), id: \.id) { photo in
                    Button {
                        if let image = PhotoStore.load(photo.filename) {
                            previewImage = IdentifiedImage(image: image)
                        }
                    } label: {
                        PhotoThumb(filename: photo.filename, size: 76)
                            .overlay(
                                RoundedRectangle(cornerRadius: 12, style: .continuous)
                                    .stroke(Color.white, lineWidth: 2)
                            )
                    }
                }
            }
        }
    }

    private var statsRow: some View {
        HStack(spacing: 10) {
            StatTile(
                title: "目标",
                value: settings?.goalWeightKg.map { WeightFormat.kg($0) + " kg" } ?? "未设",
                footnote: goalFootnote
            )
            StatTile(
                title: "BMI",
                value: bmiText,
                footnote: bmiLabel
            )
            StatTile(
                title: "7 日均",
                value: weekAverage.map { WeightFormat.kg($0) } ?? "—",
                footnote: "\(weekRecords.count) 天有记录"
            )
        }
    }

    private var weekStrip: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("最近一周")
                .font(.headline)
                .foregroundStyle(Palette.ink)

            HStack(spacing: 8) {
                ForEach(-6...0, id: \.self) { offset in
                    let day = Calendar.current.date(byAdding: .day, value: offset, to: today) ?? today
                    let rec = DailyRecord.record(on: day, in: records)
                    VStack(spacing: 8) {
                        Text(day.weekdayShort)
                            .font(.caption2)
                            .foregroundStyle(Palette.muted)
                        ZStack {
                            Circle()
                                .fill(rec == nil ? Palette.line : Palette.sage.opacity(0.18))
                                .frame(width: 36, height: 36)
                            if let rec {
                                Text(String(format: "%.0f", rec.weightKg))
                                    .font(.system(size: 11, weight: .semibold, design: .rounded))
                                    .foregroundStyle(Palette.sage)
                            } else {
                                Circle()
                                    .fill(Palette.muted.opacity(0.25))
                                    .frame(width: 6, height: 6)
                            }
                        }
                        Text(day.dayNumber)
                            .font(.caption2.weight(day.isSameDay(as: today) ? .bold : .regular))
                            .foregroundStyle(day.isSameDay(as: today) ? Palette.accent : Palette.ink)
                    }
                    .frame(maxWidth: .infinity)
                }
            }
        }
        .padding(16)
        .diaryCard()
    }

    private var weekAverage: Double? {
        guard !weekRecords.isEmpty else { return nil }
        return weekRecords.map(\.weightKg).reduce(0, +) / Double(weekRecords.count)
    }

    private var bmiText: String {
        guard let weight = todayRecord?.weightKg ?? records.first?.weightKg,
              let height = settings?.heightCm,
              let bmi = BMI.value(weightKg: weight, heightCm: height) else {
            return "—"
        }
        return String(format: "%.1f", bmi)
    }

    private var bmiLabel: String {
        guard let weight = todayRecord?.weightKg ?? records.first?.weightKg,
              let height = settings?.heightCm,
              let bmi = BMI.value(weightKg: weight, heightCm: height) else {
            return "先填身高"
        }
        return BMI.label(for: bmi)
    }

    private var goalFootnote: String {
        guard let goal = settings?.goalWeightKg,
              let current = todayRecord?.weightKg ?? records.first?.weightKg else {
            return "在设置里填写"
        }
        let gap = current - goal
        if abs(gap) < 0.05 { return "已经到了" }
        return gap > 0 ? "还差 \(WeightFormat.kg(gap))" : "低于目标 \(WeightFormat.kg(-gap))"
    }
}
