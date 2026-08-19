import SwiftUI
import SwiftData
import Charts

enum TrendRange: String, CaseIterable, Identifiable {
    case week = "7 天"
    case month = "30 天"
    case quarter = "90 天"
    case all = "全部"

    var id: String { rawValue }

    var days: Int? {
        switch self {
        case .week: return 7
        case .month: return 30
        case .quarter: return 90
        case .all: return nil
        }
    }
}

struct TrendView: View {
    @Query(sort: \DailyRecord.dayStart) private var records: [DailyRecord]
    @Query private var settingsList: [AppSettings]
    @State private var range: TrendRange = .month

    private var filtered: [DailyRecord] {
        guard let days = range.days else { return records }
        let start = Calendar.current.date(byAdding: .day, value: -(days - 1), to: Date().startOfDay) ?? Date()
        return records.filter { $0.dayStart >= start }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.l) {
                    Picker("范围", selection: $range) {
                        ForEach(TrendRange.allCases) { item in
                            Text(item.rawValue).tag(item)
                        }
                    }
                    .pickerStyle(.segmented)

                    if filtered.count < 2 {
                        EmptyState(
                            symbol: "chart.xyaxis.line",
                            title: "记录再多几天",
                            subtitle: "至少两天数据，曲线才会画出来。"
                        )
                        .diaryCard()
                    } else {
                        chartCard
                        summaryGrid
                    }
                }
                .padding(Spacing.m)
            }
            .background(Palette.background.ignoresSafeArea())
            .navigationTitle("趋势")
        }
    }

    private var chartCard: some View {
        Chart(filtered, id: \.dayStart) { record in
            AreaMark(
                x: .value("日期", record.dayStart),
                y: .value("体重", record.weightKg)
            )
            .foregroundStyle(Palette.accent.opacity(0.14))
            .interpolationMethod(.catmullRom)

            LineMark(
                x: .value("日期", record.dayStart),
                y: .value("体重", record.weightKg)
            )
            .foregroundStyle(Palette.accent)
            .interpolationMethod(.catmullRom)
            .lineStyle(StrokeStyle(lineWidth: 2.5))

            PointMark(
                x: .value("日期", record.dayStart),
                y: .value("体重", record.weightKg)
            )
            .foregroundStyle(Palette.accent)
            .symbolSize(30)

            if let goal = settingsList.first?.goalWeightKg {
                RuleMark(y: .value("目标", goal))
                    .foregroundStyle(Palette.sage)
                    .lineStyle(StrokeStyle(lineWidth: 1, dash: [5, 4]))
                    .annotation(position: .top, alignment: .trailing) {
                        Text("目标 \(WeightFormat.kg(goal))")
                            .font(.caption2)
                            .foregroundStyle(Palette.sage)
                    }
            }
        }
        .chartYScale(domain: yDomain)
        .chartXAxis {
            AxisMarks(values: .automatic(desiredCount: 4)) { _ in
                AxisGridLine(stroke: StrokeStyle(lineWidth: 0.5))
                    .foregroundStyle(Palette.line)
                AxisValueLabel(format: .dateTime.month(.abbreviated).day())
            }
        }
        .chartYAxis {
            AxisMarks(position: .leading, values: .automatic(desiredCount: 4)) { value in
                AxisGridLine(stroke: StrokeStyle(lineWidth: 0.5))
                    .foregroundStyle(Palette.line)
                AxisValueLabel {
                    if let kg = value.as(Double.self) {
                        Text(WeightFormat.kg(kg))
                    }
                }
            }
        }
        .frame(height: 240)
        .padding(16)
        .diaryCard()
    }

    private var summaryGrid: some View {
        let weights = filtered.map(\.weightKg)
        let first = weights.first ?? 0
        let last = weights.last ?? 0
        let minW = weights.min() ?? 0
        let maxW = weights.max() ?? 0
        let change = last - first

        return VStack(spacing: 10) {
            HStack(spacing: 10) {
                StatTile(title: "起始", value: WeightFormat.kg(first) + " kg", footnote: filtered.first?.dayStart.longChinese ?? "")
                StatTile(title: "当前", value: WeightFormat.kg(last) + " kg", footnote: filtered.last?.dayStart.longChinese ?? "")
            }
            HStack(spacing: 10) {
                StatTile(title: "变化", value: WeightFormat.signedKg(change) + " kg", footnote: change <= 0 ? "下降或持平" : "上升")
                StatTile(title: "最低 / 最高", value: "\(WeightFormat.kg(minW)) / \(WeightFormat.kg(maxW))", footnote: "\(filtered.count) 天")
            }
        }
    }

    private var yDomain: ClosedRange<Double> {
        let weights = filtered.map(\.weightKg)
        var minW = (weights.min() ?? 50) - 1.5
        var maxW = (weights.max() ?? 80) + 1.5
        if let goal = settingsList.first?.goalWeightKg {
            minW = min(minW, goal - 0.5)
            maxW = max(maxW, goal + 0.5)
        }
        if minW == maxW {
            return (minW - 1)...(maxW + 1)
        }
        return minW...maxW
    }
}
