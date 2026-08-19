import Foundation
import UIKit

enum PhotoStore {
    private static var root: URL {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("ProgressPhotos", isDirectory: true)
    }

    static func save(_ image: UIImage, id: UUID = UUID()) throws -> String {
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        let filename = "\(id.uuidString).jpg"
        let url = root.appendingPathComponent(filename)
        let resized = image.resized(maxDimension: 1800)
        guard let data = resized.jpegData(compressionQuality: 0.82) else {
            throw PhotoStoreError.encodeFailed
        }
        try data.write(to: url, options: .atomic)
        return filename
    }

    static func load(_ filename: String) -> UIImage? {
        let url = root.appendingPathComponent(filename)
        guard let data = try? Data(contentsOf: url) else { return nil }
        return UIImage(data: data)
    }

    static func delete(_ filename: String) {
        let url = root.appendingPathComponent(filename)
        try? FileManager.default.removeItem(at: url)
    }
}

enum PhotoStoreError: Error {
    case encodeFailed
}

extension UIImage {
    func resized(maxDimension: CGFloat) -> UIImage {
        let longest = max(size.width, size.height)
        guard longest > maxDimension else { return self }
        let scale = maxDimension / longest
        let newSize = CGSize(width: size.width * scale, height: size.height * scale)
        let format = UIGraphicsImageRendererFormat.default()
        format.scale = 1
        let renderer = UIGraphicsImageRenderer(size: newSize, format: format)
        return renderer.image { _ in
            draw(in: CGRect(origin: .zero, size: newSize))
        }
    }
}
