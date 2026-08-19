import SwiftUI
import SwiftData

@MainActor
enum RecordService {
    static func upsert(
        day: Date,
        weightKg: Double,
        note: String,
        newImages: [UIImage],
        existing: DailyRecord?,
        context: ModelContext
    ) throws -> DailyRecord {
        let record: DailyRecord
        if let existing {
            existing.weightKg = weightKg
            existing.note = note
            existing.updatedAt = Date()
            record = existing
        } else {
            record = DailyRecord(dayStart: day.startOfDay, weightKg: weightKg, note: note)
            context.insert(record)
        }

        for image in newImages {
            let filename = try PhotoStore.save(image)
            let photo = ProgressPhoto(filename: filename, record: record)
            context.insert(photo)
        }
        return record
    }

    static func deletePhoto(_ photo: ProgressPhoto, context: ModelContext) {
        PhotoStore.delete(photo.filename)
        context.delete(photo)
    }

    static func deleteRecord(_ record: DailyRecord, context: ModelContext) {
        for photo in record.photos {
            PhotoStore.delete(photo.filename)
        }
        context.delete(record)
    }

    static func ensureSettings(in context: ModelContext, existing: [AppSettings]) -> AppSettings {
        if let first = existing.first {
            return first
        }
        let settings = AppSettings()
        context.insert(settings)
        return settings
    }
}
