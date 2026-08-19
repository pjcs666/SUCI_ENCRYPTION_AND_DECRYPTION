import SwiftUI
import SwiftData

struct GalleryItem: Identifiable {
    var id: UUID { photo.id }
    let photo: ProgressPhoto
    let record: DailyRecord
}

struct GalleryView: View {
    @Query(sort: \DailyRecord.dayStart, order: .reverse) private var records: [DailyRecord]
    @State private var preview: IdentifiedImage?
    @State private var showCompare = false

    private var items: [GalleryItem] {
        records.flatMap { record in
            record.sortedPhotos.map { GalleryItem(photo: $0, record: record) }
        }
    }

    var body: some View {
        NavigationStack {
            Group {
                if items.isEmpty {
                    EmptyState(
                        symbol: "photo.on.rectangle.angled",
                        title: "还没有照片",
                        subtitle: "记录体重时拍一张，之后可以按天回看，也能左右对比。"
                    )
                    .padding()
                } else {
                    ScrollView {
                        LazyVGrid(columns: [GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8)], spacing: 8) {
                            ForEach(items) { item in
                                Button {
                                    if let image = PhotoStore.load(item.photo.filename) {
                                        preview = IdentifiedImage(image: image)
                                    }
                                } label: {
                                    ZStack(alignment: .bottomLeading) {
                                        Group {
                                            if let image = PhotoStore.load(item.photo.filename) {
                                                Image(uiImage: image)
                                                    .resizable()
                                                    .scaledToFill()
                                            } else {
                                                Palette.line
                                            }
                                        }
                                        .frame(maxWidth: .infinity)
                                        .aspectRatio(1, contentMode: .fill)
                                        .clipped()

                                        Text(item.record.dayStart.formatted(.dateTime.month().day()) + " · " + WeightFormat.kg(item.record.weightKg) + " kg")
                                            .font(.caption2.weight(.semibold))
                                            .foregroundStyle(.white)
                                            .padding(.horizontal, 8)
                                            .padding(.vertical, 6)
                                            .background(.black.opacity(0.45))
                                    }
                                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                                }
                            }
                        }
                        .padding(Spacing.m)
                    }
                }
            }
            .background(Palette.background.ignoresSafeArea())
            .navigationTitle("相册")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button("对比") { showCompare = true }
                        .disabled(items.count < 2)
                }
            }
            .sheet(isPresented: $showCompare) {
                PhotoCompareView(items: items)
            }
            .fullScreenCover(item: $preview) { item in
                FullscreenPhoto(image: item.image)
            }
        }
    }
}

struct PhotoCompareView: View {
    let items: [GalleryItem]
    @Environment(\.dismiss) private var dismiss
    @State private var left: UUID?
    @State private var right: UUID?

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                HStack(spacing: 8) {
                    compareSlot(selected: $left, placeholder: "较早")
                    compareSlot(selected: $right, placeholder: "较晚")
                }
                .padding(12)
                .frame(maxHeight: .infinity)

                Divider()
                picker("左边", selection: $left)
                picker("右边", selection: $right)
            }
            .background(Palette.background.ignoresSafeArea())
            .navigationTitle("对比两张")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("完成") { dismiss() }
                }
            }
            .onAppear {
                left = items.last?.id
                right = items.first?.id
            }
        }
    }

    @ViewBuilder
    private func compareSlot(selected: Binding<UUID?>, placeholder: String) -> some View {
        VStack(spacing: 8) {
            if let item = items.first(where: { $0.id == selected.wrappedValue }),
               let image = PhotoStore.load(item.photo.filename) {
                Image(uiImage: image)
                    .resizable()
                    .scaledToFit()
                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                Text("\(item.record.dayStart.longChinese) · \(WeightFormat.kg(item.record.weightKg)) kg")
                    .font(.caption)
                    .foregroundStyle(Palette.muted)
                    .multilineTextAlignment(.center)
            } else {
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(Palette.card)
                    .overlay {
                        Text("选一张\(placeholder)的照片")
                            .font(.subheadline)
                            .foregroundStyle(Palette.muted)
                    }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private func picker(_ title: String, selection: Binding<UUID?>) -> some View {
        Picker(title, selection: selection) {
            Text("未选").tag(UUID?.none)
            ForEach(items) { item in
                Text(item.record.dayStart.formatted(.dateTime.year().month().day()) + "  \(WeightFormat.kg(item.record.weightKg)) kg")
                    .tag(Optional(item.id))
            }
        }
        .pickerStyle(.menu)
        .padding(.horizontal)
        .padding(.vertical, 6)
    }
}
