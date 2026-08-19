import SwiftUI
import SwiftData

struct CalendarView: View {
    @Query(sort: \DailyRecord.dayStart, order: .reverse) private var records: [DailyRecord]
    @State private var month: Date = Date().startOfDay
    @State private var selectedDay: Date = Date().startOfDay

    private var recordMap: [Date: DailyRecord] {
        Dictionary(uniqueKeysWithValues: records.map { ($0.dayStart, $0) })
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.l) {
                    monthHeader
                    weekdayHeader
                    monthGrid
                    selectedCard
                }
                .padding(.horizontal, Spacing.m)
                .padding(.bottom, 32)
            }
            .background(Palette.background.ignoresSafeArea())
            .navigationTitle("日历")
            .navigationDestination(for: Date.self) { day in
                DayDetailView(day: day)
            }
        }
    }

    private var monthHeader: some View {
        HStack {
            Button {
                month = Calendar.current.date(byAdding: .month, value: -1, to: month) ?? month
            } label: {
                Image(systemName: "chevron.left")
                    .frame(width: 36, height: 36)
            }
            Spacer()
            Text(month.monthTitle)
                .font(.title3.weight(.semibold))
                .foregroundStyle(Palette.ink)
            Spacer()
            Button {
                month = Calendar.current.date(byAdding: .month, value: 1, to: month) ?? month
            } label: {
                Image(systemName: "chevron.right")
                    .frame(width: 36, height: 36)
            }
        }
        .foregroundStyle(Palette.ink)
        .padding(.top, 8)
    }

    private var weekdayHeader: some View {
        HStack {
            ForEach(["一", "二", "三", "四", "五", "六", "日"], id: \.self) { name in
                Text(name)
                    .font(.caption)
                    .foregroundStyle(Palette.muted)
                    .frame(maxWidth: .infinity)
            }
        }
    }

    private var monthGrid: some View {
        let days = daysInMonth()
        return LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: 7), spacing: 6) {
            ForEach(Array(days.enumerated()), id: \.offset) { _, day in
                if let day {
                    dayCell(day)
                } else {
                    Color.clear.frame(height: 52)
                }
            }
        }
        .padding(12)
        .diaryCard()
    }

    private func dayCell(_ day: Date) -> some View {
        let rec = recordMap[day.startOfDay]
        let isSelected = day.isSameDay(as: selectedDay)
        let isToday = day.isSameDay(as: Date())

        return Button {
            selectedDay = day.startOfDay
        } label: {
            VStack(spacing: 4) {
                Text(day.dayNumber)
                    .font(.subheadline.weight(isToday ? .bold : .regular))
                    .foregroundStyle(isSelected ? .white : Palette.ink)
                Circle()
                    .fill(rec == nil ? Color.clear : (isSelected ? Color.white : Palette.accent))
                    .frame(width: 5, height: 5)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 8)
            .background(isSelected ? Palette.accent : Color.clear)
            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        }
        .buttonStyle(.plain)
    }

    private var selectedCard: some View {
        let rec = recordMap[selectedDay.startOfDay]
        return VStack(alignment: .leading, spacing: 14) {
            Text(selectedDay.longChinese)
                .font(.headline)
                .foregroundStyle(Palette.ink)

            if let rec {
                HStack(alignment: .center) {
                    WeightHero(kilograms: rec.weightKg, size: 36)
                    Spacer()
                    HStack(spacing: 8) {
                        ForEach(rec.sortedPhotos.prefix(3), id: \.id) { photo in
                            PhotoThumb(filename: photo.filename, size: 56)
                        }
                    }
                }
                if !rec.note.isEmpty {
                    Text(rec.note)
                        .font(.subheadline)
                        .foregroundStyle(Palette.muted)
                }
                NavigationLink(value: selectedDay) {
                    Text("查看这一天")
                        .font(.subheadline.weight(.semibold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                        .foregroundStyle(.white)
                        .background(Palette.sage)
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                }
            } else {
                Text("这一天还没有记录。")
                    .font(.subheadline)
                    .foregroundStyle(Palette.muted)
                NavigationLink(value: selectedDay) {
                    Text("补记")
                        .font(.subheadline.weight(.semibold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                        .foregroundStyle(.white)
                        .background(Palette.accent)
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                }
            }
        }
        .padding(18)
        .diaryCard()
    }

    private func daysInMonth() -> [Date?] {
        let calendar = Calendar.current
        guard let interval = calendar.dateInterval(of: .month, for: month) else { return [] }
        let firstWeekday = calendar.component(.weekday, from: interval.start)
        // Convert Sunday=1 ... Saturday=7 into Monday-first offset: Mon=0
        let mondayFirst = (firstWeekday + 5) % 7
        let dayCount = calendar.range(of: .day, in: .month, for: month)?.count ?? 0
        var result: [Date?] = Array(repeating: nil, count: mondayFirst)
        for day in 1...dayCount {
            var comps = calendar.dateComponents([.year, .month], from: month)
            comps.day = day
            result.append(calendar.date(from: comps))
        }
        return result
    }
}
