import SwiftUI
import SwiftData
import UIKit

struct RecordSheet: View {
    let day: Date
    let existing: DailyRecord?

    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \DailyRecord.dayStart, order: .reverse) private var records: [DailyRecord]

    @State private var weightText: String = ""
    @State private var note: String = ""
    @State private var pendingImages: [UIImage] = []
    @State private var cameraImage: UIImage?
    @State private var showCamera = false
    @State private var errorMessage: String?
    @FocusState private var weightFocused: Bool

    private var lastWeight: Double? {
        if let existing { return existing.weightKg }
        return records.first?.weightKg
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.l) {
                    Text(day.longChinese)
                        .font(.subheadline)
                        .foregroundStyle(Palette.muted)

                    weightField
                    adjusters
                    photoSection
                    noteField
                }
                .padding(Spacing.m)
            }
            .background(Palette.background.ignoresSafeArea())
            .navigationTitle(existing == nil ? "记一笔" : "改今天")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("取消") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("保存") { save() }
                        .fontWeight(.semibold)
                }
            }
            .onAppear {
                let seed = existing?.weightKg ?? lastWeight ?? 60
                weightText = WeightFormat.kg(seed)
                note = existing?.note ?? ""
                weightFocused = existing == nil
            }
            .alert("没能保存", isPresented: Binding(
                get: { errorMessage != nil },
                set: { if !$0 { errorMessage = nil } }
            )) {
                Button("好", role: .cancel) {}
            } message: {
                Text(errorMessage ?? "")
            }
            .fullScreenCover(isPresented: $showCamera) {
                CameraPicker(image: $cameraImage)
                    .ignoresSafeArea()
            }
            .onChange(of: cameraImage) { _, image in
                if let image {
                    pendingImages.append(image)
                    cameraImage = nil
                }
            }
        }
        .presentationDetents([.large])
    }

    private var weightField: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("体重")
                .font(.caption)
                .foregroundStyle(Palette.muted)
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                TextField("0.0", text: $weightText)
                    .keyboardType(.decimalPad)
                    .font(.system(size: 56, weight: .medium, design: .rounded))
                    .foregroundStyle(Palette.ink)
                    .focused($weightFocused)
                    .monospacedDigit()
                Text("kg")
                    .font(.title2.weight(.semibold))
                    .foregroundStyle(Palette.muted)
            }
            .padding(16)
            .diaryCard()
        }
    }

    private var adjusters: some View {
        HStack(spacing: 10) {
            ForEach([-0.1, 0.1], id: \.self) { step in
                Button {
                    nudge(step)
                } label: {
                    Text(step > 0 ? "+0.1" : "−0.1")
                        .font(.subheadline.weight(.semibold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 10)
                        .foregroundStyle(Palette.ink)
                        .background(Palette.card)
                        .clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }
        }
    }

    private var photoSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("当天照片")
                .font(.headline)
                .foregroundStyle(Palette.ink)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    if let existing {
                        ForEach(existing.sortedPhotos, id: \.id) { photo in
                            ZStack(alignment: .topTrailing) {
                                PhotoThumb(filename: photo.filename, size: 96)
                                Button {
                                    RecordService.deletePhoto(photo, context: context)
                                } label: {
                                    Image(systemName: "xmark.circle.fill")
                                        .foregroundStyle(.white, Palette.ink.opacity(0.6))
                                }
                                .offset(x: 4, y: -4)
                            }
                        }
                    }
                    ForEach(Array(pendingImages.enumerated()), id: \.offset) { index, image in
                        ZStack(alignment: .topTrailing) {
                            Image(uiImage: image)
                                .resizable()
                                .scaledToFill()
                                .frame(width: 96, height: 96)
                                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                            Button {
                                pendingImages.remove(at: index)
                            } label: {
                                Image(systemName: "xmark.circle.fill")
                                    .foregroundStyle(.white, Palette.ink.opacity(0.6))
                            }
                            .offset(x: 4, y: -4)
                        }
                    }
                }
            }

            HStack(spacing: 10) {
                Button {
                    if UIImagePickerController.isSourceTypeAvailable(.camera) {
                        showCamera = true
                    } else {
                        errorMessage = "这台设备没有相机。"
                    }
                } label: {
                    Label("拍照", systemImage: "camera")
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                        .foregroundStyle(Palette.sage)
                        .background(Palette.card)
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                }
                .buttonStyle(.plain)

                LibraryImagePicker(images: $pendingImages)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
                    .foregroundStyle(Palette.sage)
                    .background(Palette.card)
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            }
        }
    }

    private var noteField: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("备注（可选）")
                .font(.caption)
                .foregroundStyle(Palette.muted)
            TextField("吃了什么、状态如何…", text: $note, axis: .vertical)
                .lineLimit(3...6)
                .padding(12)
                .diaryCard()
        }
    }

    private func nudge(_ step: Double) {
        let current = Double(weightText.replacingOccurrences(of: ",", with: ".")) ?? lastWeight ?? 60
        let precise = ((current + step) * 10).rounded() / 10
        weightText = WeightFormat.kg(max(20, min(300, precise)))
    }

    private func save() {
        let normalized = weightText.replacingOccurrences(of: ",", with: ".")
        guard let weight = Double(normalized), weight >= 20, weight <= 300 else {
            errorMessage = "请填写 20 到 300 之间的体重。"
            return
        }
        do {
            _ = try RecordService.upsert(
                day: day,
                weightKg: weight,
                note: note.trimmingCharacters(in: .whitespacesAndNewlines),
                newImages: pendingImages,
                existing: existing,
                context: context
            )
            dismiss()
        } catch {
            errorMessage = "照片没能写进手机，请再试一次。"
        }
    }
}
