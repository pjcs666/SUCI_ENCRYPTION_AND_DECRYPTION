import SwiftUI
import SwiftData

struct DayDetailView: View {
    let day: Date

    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \DailyRecord.dayStart) private var records: [DailyRecord]

    @State private var showEditor = false
    @State private var confirmDelete = false
    @State private var previewImage: IdentifiedImage?

    private var liveRecord: DailyRecord? {
        DailyRecord.record(on: day, in: records)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Spacing.l) {
                if let liveRecord {
                    weightSection(liveRecord)
                    photosSection(liveRecord)
                    if !liveRecord.note.isEmpty {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("备注")
                                .font(.caption)
                                .foregroundStyle(Palette.muted)
                            Text(liveRecord.note)
                                .foregroundStyle(Palette.ink)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(16)
                        .diaryCard()
                    }
                    Button(role: .destructive) {
                        confirmDelete = true
                    } label: {
                        Text("删除这一天")
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 12)
                    }
                } else {
                    EmptyState(
                        symbol: "plus.circle",
                        title: "还没有这一天",
                        subtitle: "可以补记体重和照片。"
                    )
                    .diaryCard()
                    PrimaryButton(title: "补记", systemImage: "plus") {
                        showEditor = true
                    }
                }
            }
            .padding(Spacing.m)
        }
        .background(Palette.background.ignoresSafeArea())
        .navigationTitle(day.longChinese)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            if liveRecord != nil {
                ToolbarItem(placement: .primaryAction) {
                    Button("编辑") { showEditor = true }
                }
            }
        }
        .sheet(isPresented: $showEditor) {
            RecordSheet(day: day, existing: liveRecord)
        }
        .fullScreenCover(item: $previewImage) { item in
            FullscreenPhoto(image: item.image)
        }
        .confirmationDialog("删除这一天的体重和照片？", isPresented: $confirmDelete, titleVisibility: .visible) {
            Button("删除", role: .destructive) {
                if let liveRecord {
                    RecordService.deleteRecord(liveRecord, context: context)
                    dismiss()
                }
            }
            Button("取消", role: .cancel) {}
        }
    }

    private func weightSection(_ record: DailyRecord) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("体重")
                .font(.caption)
                .foregroundStyle(Palette.muted)
            WeightHero(kilograms: record.weightKg)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(20)
        .diaryCard()
    }

    private func photosSection(_ record: DailyRecord) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("照片")
                .font(.headline)
            if record.sortedPhotos.isEmpty {
                Text("这一天没有照片。")
                    .font(.subheadline)
                    .foregroundStyle(Palette.muted)
            } else {
                LazyVGrid(columns: [GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8)], spacing: 8) {
                    ForEach(record.sortedPhotos, id: \.id) { photo in
                        Button {
                            if let image = PhotoStore.load(photo.filename) {
                                previewImage = IdentifiedImage(image: image)
                            }
                        } label: {
                            Group {
                                if let image = PhotoStore.load(photo.filename) {
                                    Image(uiImage: image)
                                        .resizable()
                                        .scaledToFill()
                                } else {
                                    Palette.line
                                }
                            }
                            .frame(maxWidth: .infinity)
                            .aspectRatio(1, contentMode: .fill)
                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                        }
                    }
                }
            }
        }
        .padding(16)
        .diaryCard()
    }
}
