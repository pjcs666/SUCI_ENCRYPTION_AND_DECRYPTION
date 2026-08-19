import Foundation

extension Date {
    var startOfDay: Date {
        Calendar.current.startOfDay(for: self)
    }

    func isSameDay(as other: Date) -> Bool {
        Calendar.current.isDate(self, inSameDayAs: other)
    }

    var weekdayShort: String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "EEE"
        return formatter.string(from: self)
    }

    var monthTitle: String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "yyyy年M月"
        return formatter.string(from: self)
    }

    var longChinese: String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "zh_CN")
        formatter.dateFormat = "M月d日 EEEE"
        return formatter.string(from: self)
    }

    var dayNumber: String {
        String(Calendar.current.component(.day, from: self))
    }
}

enum WeightFormat {
    static func kg(_ value: Double) -> String {
        String(format: "%.1f", value)
    }

    static func signedKg(_ value: Double) -> String {
        let sign = value > 0 ? "+" : ""
        return sign + String(format: "%.1f", value)
    }
}

enum BMI {
    static func value(weightKg: Double, heightCm: Double) -> Double? {
        guard heightCm > 50 else { return nil }
        let meters = heightCm / 100
        return weightKg / (meters * meters)
    }

    static func label(for bmi: Double) -> String {
        switch bmi {
        case ..<18.5: return "偏瘦"
        case ..<24: return "正常"
        case ..<28: return "超重"
        default: return "肥胖"
        }
    }
}

enum Greeting {
    static func text(now: Date = Date()) -> String {
        let hour = Calendar.current.component(.hour, from: now)
        switch hour {
        case 5..<11: return "早上好"
        case 11..<14: return "中午好"
        case 14..<18: return "下午好"
        default: return "晚上好"
        }
    }
}
