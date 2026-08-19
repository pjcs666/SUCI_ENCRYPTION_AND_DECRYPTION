import SwiftUI
import SwiftData
import UIKit

struct SettingsView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Query private var settingsList: [AppSettings]
    @Query(sort: \DailyRecord.dayStart) private var records: [DailyRecord]

    @State private var heightText = ""
    @State private var goalText = ""
    @State private var reminderEnabled = false
    @State private var reminderTime = Calendar.current.date(from: DateComponents(hour: 8, minute: 0)) ?? Date()
    @State private var confirmWipe = false
    @State private var shareItem: IdentifiedURL?

    var body: some View {
        NavigationStack {
            List {
                Section("身体数据") {
                    HStack {
                        Text("身高")
                        Spacer()
                        TextField("厘米", text: $heightText)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                            .frame(width: 80)
                        Text("cm")
                            .foregroundStyle(Palette.muted)
                    }
                    HStack {
                        Text("目标体重")
                        Spacer()
                        TextField("可选", text: $goalText)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                            .frame(width: 80)
                        Text("kg")
                            .foregroundStyle(Palette.muted)
                    }
                }

                Section {
                    Toggle("每天提醒我称重", isOn: $reminderEnabled)
                    if reminderEnabled {
                        DatePicker("提醒时间", selection: $reminderTime, displayedComponents: .hourAndMinute)
                    }
                } header: {
                    Text("提醒")
                } footer: {
                    Text("提醒只在这台 iPhone 上弹出，不会上传任何数据。")
                }

                Section("数据") {
                    LabeledContent("已记录天数", value: "\(records.count) 天")
                    LabeledContent("照片", value: "\(records.reduce(0) { $0 + $1.photos.count }) 张")
                    Button("导出体重 CSV") { exportCSV() }
                    Button("清空全部记录", role: .destructive) { confirmWipe = true }
                }

                Section("关于") {
                    Text("日秤是一个只存在于本机的体重日记。每天记一笔体重，拍一张当天的状态。数据用 SwiftData 存在 iPhone 上，照片放在 App 沙盒里。")
                        .font(.footnote)
                        .foregroundStyle(Palette.muted)
                }
            }
            .scrollContentBackground(.hidden)
            .background(Palette.background.ignoresSafeArea())
            .navigationTitle("设置")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("完成") {
                        persist()
                        dismiss()
                    }
                    .fontWeight(.semibold)
                }
            }
            .onAppear { load() }
            .confirmationDialog("会删掉所有体重和照片，而且不能恢复。", isPresented: $confirmWipe, titleVisibility: .visible) {
                Button("全部删除", role: .destructive) { wipe() }
                Button("取消", role: .cancel) {}
            }
            .sheet(item: $shareItem) { item in
                ShareSheet(url: item.url)
            }
        }
    }

    private func load() {
        let current = RecordService.ensureSettings(in: context, existing: settingsList)
        heightText = current.heightCm > 0 ? String(format: "%.0f", current.heightCm) : ""
        if let goal = current.goalWeightKg {
            goalText = WeightFormat.kg(goal)
        }
        reminderEnabled = current.reminderEnabled
        var comps = DateComponents()
        comps.hour = current.reminderHour
        comps.minute = current.reminderMinute
        reminderTime = Calendar.current.date(from: comps) ?? reminderTime
    }

    private func persist() {
        let current = RecordService.ensureSettings(in: context, existing: settingsList)
        if let height = Double(heightText), height >= 80, height <= 250 {
            current.heightCm = height
        }
        let goal = Double(goalText.replacingOccurrences(of: ",", with: "."))
        current.goalWeightKg = (goal != nil && (goal! >= 20 && goal! <= 300)) ? goal : nil
        current.reminderEnabled = reminderEnabled
        current.reminderHour = Calendar.current.component(.hour, from: reminderTime)
        current.reminderMinute = Calendar.current.component(.minute, from: reminderTime)
        Task {
            await ReminderService.sync(
                enabled: current.reminderEnabled,
                hour: current.reminderHour,
                minute: current.reminderMinute
            )
        }
    }

    private func wipe() {
        for record in records {
            RecordService.deleteRecord(record, context: context)
        }
    }

    private func exportCSV() {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = Calendar.current.timeZone
        formatter.dateFormat = "yyyy-MM-dd"
        let header = "date,weight_kg,note,photo_count\n"
        let rows = records.map { record in
            let date = formatter.string(from: record.dayStart)
            let note = record.note.replacingOccurrences(of: "\"", with: "'")
            return "\(date),\(WeightFormat.kg(record.weightKg)),\"\(note)\",\(record.photos.count)"
        }.joined(separator: "\n")
        let csv = header + rows
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("richeng-weights.csv")
        try? csv.write(to: url, atomically: true, encoding: .utf8)
        shareItem = IdentifiedURL(url: url)
    }
}

struct IdentifiedURL: Identifiable {
    let id = UUID()
    let url: URL
}

struct ShareSheet: UIViewControllerRepresentable {
    let url: URL

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: [url], applicationActivities: nil)
    }

    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}
