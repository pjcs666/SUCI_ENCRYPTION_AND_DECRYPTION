import Foundation
import UserNotifications

enum ReminderService {
    static func sync(enabled: Bool, hour: Int, minute: Int) async {
        let center = UNUserNotificationCenter.current()
        await center.removePendingNotificationRequests(withIdentifiers: ["daily-weigh-in"])

        guard enabled else { return }

        let granted: Bool
        do {
            granted = try await center.requestAuthorization(options: [.alert, .sound, .badge])
        } catch {
            return
        }
        guard granted else { return }

        let content = UNMutableNotificationContent()
        content.title = "该称体重了"
        content.body = "花十秒记下今天的体重，拍一张照片。"
        content.sound = .default

        var date = DateComponents()
        date.hour = hour
        date.minute = minute
        let trigger = UNCalendarNotificationTrigger(dateMatching: date, repeats: true)
        let request = UNNotificationRequest(identifier: "daily-weigh-in", content: content, trigger: trigger)
        try? await center.add(request)
    }
}
