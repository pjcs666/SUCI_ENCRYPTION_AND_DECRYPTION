import Foundation
import SwiftData

@Model
final class DailyRecord {
    @Attribute(.unique) var dayStart: Date
    var weightKg: Double
    var note: String
    var createdAt: Date
    var updatedAt: Date
    @Relationship(deleteRule: .cascade, inverse: \ProgressPhoto.record)
    var photos: [ProgressPhoto]

    init(
        dayStart: Date,
        weightKg: Double,
        note: String = "",
        createdAt: Date = Date(),
        updatedAt: Date = Date(),
        photos: [ProgressPhoto] = []
    ) {
        self.dayStart = dayStart.startOfDay
        self.weightKg = weightKg
        self.note = note
        self.createdAt = createdAt
        self.updatedAt = updatedAt
        self.photos = photos
    }

    var sortedPhotos: [ProgressPhoto] {
        photos.sorted { $0.createdAt < $1.createdAt }
    }
}

@Model
final class ProgressPhoto {
    var id: UUID
    var filename: String
    var createdAt: Date
    var record: DailyRecord?

    init(id: UUID = UUID(), filename: String, createdAt: Date = Date(), record: DailyRecord? = nil) {
        self.id = id
        self.filename = filename
        self.createdAt = createdAt
        self.record = record
    }
}

@Model
final class AppSettings {
    var heightCm: Double
    var goalWeightKg: Double?
    var reminderEnabled: Bool
    var reminderHour: Int
    var reminderMinute: Int

    init(
        heightCm: Double = 170,
        goalWeightKg: Double? = nil,
        reminderEnabled: Bool = false,
        reminderHour: Int = 8,
        reminderMinute: Int = 0
    ) {
        self.heightCm = heightCm
        self.goalWeightKg = goalWeightKg
        self.reminderEnabled = reminderEnabled
        self.reminderHour = reminderHour
        self.reminderMinute = reminderMinute
    }
}

extension DailyRecord {
    static func record(on day: Date, in records: [DailyRecord]) -> DailyRecord? {
        let start = day.startOfDay
        return records.first { $0.dayStart == start }
    }
}
