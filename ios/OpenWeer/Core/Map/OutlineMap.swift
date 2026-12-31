import CoreLocation
import SwiftUI

/// The Netherlands as plain outlines, for places without a live map: the
/// welcome screen, and with the other countries we cover the widgets. Same look as the basemap in the app.
struct OutlineMap: View {
    /// Rain to draw, as squares in map kilometres.
    let cells: [Cell]
    let window: Window
    /// Belgium, Germany and the United Kingdom as countries of their own, instead of part of what lies around.
    var showsAllCountries = false
    /// Outlines and rain in one ink, for tinted widgets.
    var monochrome = false

    struct Cell {
        let rect: CGRect
        let level: Int
    }

    /// Which part of the map to show: `center` lies at `anchor`, `scale` points per kilometre.
    struct Window {
        let center: CGPoint
        let scale: CGFloat
        var anchor: UnitPoint = .center

        func transform(in size: CGSize) -> CGAffineTransform {
            CGAffineTransform(translationX: size.width * anchor.x, y: size.height * anchor.y)
                .scaledBy(x: scale, y: scale)
                .translatedBy(x: -center.x, y: -center.y)
        }

        /// The corners of what is visible in `size`.
        func corners(in size: CGSize) -> (northWest: CLLocationCoordinate2D, southEast: CLLocationCoordinate2D) {
            let visible = CGRect(origin: .zero, size: size).applying(transform(in: size).inverted())
            return (OutlineProjection.coordinate(visible.origin),
                    OutlineProjection.coordinate(CGPoint(x: visible.maxX, y: visible.maxY)))
        }
    }

    var body: some View {
        Canvas { context, size in
            let transform = window.transform(in: size)
            let outline = Outline.shared
            func fill(_ path: Path, _ color: Color) {
                context.fill(path.applying(transform), with: .color(color), style: FillStyle(eoFill: true))
            }
            func stroke(_ path: Path, _ color: Color, _ width: CGFloat) {
                context.stroke(path.applying(transform), with: .color(color),
                               style: StrokeStyle(lineWidth: width * window.scale, lineJoin: .round))
            }
            if !monochrome {
                fill(outline.neighbours, .owAbroad)
                outline.countries.forEach { fill($0, showsAllCountries ? .owLand : .owAbroad) }
                fill(outline.land, .owLand)
                stroke(outline.graticule, .owGraticule, 0.35)
                stroke(outline.rivers, .owRiver, 0.7)
                fill(outline.lakes, .owSea)
                stroke(outline.narrows, .owSea, 1.7)
            }
            for level in RainClass.levels {
                var path = Path()
                path.addRects(cells.filter { $0.level == level }.map(\.rect), transform: transform)
                context.fill(path, with: .color(monochrome ? .primary.opacity(0.25 + 0.12 * Double(level))
                                                           : RainClass.color(level)))
            }
            var borders = outline.coast
            if showsAllCountries { outline.countries.forEach { borders.addPath($0) } } // in one stroke: they share borders
            stroke(borders, monochrome ? .primary : .owCoast, 0.5)
        }
        .background(monochrome ? Color.clear : Color.owSea)
        .accessibilityHidden(true)
    }
}

/// Mercator in kilometres at 52.2° N, from the top left corner of the outlines.
/// The constants belong to `outline.json` (see `design/map`).
enum OutlineProjection {
    private static let west = 1.55
    private static let kmPerDegree = 111.32 * cos(52.2 * .pi / 180)
    private static let north = mercator(54.15)

    static func point(_ c: CLLocationCoordinate2D) -> CGPoint {
        CGPoint(x: (c.longitude - west) * kmPerDegree, y: (north - mercator(c.latitude)) * kmPerDegree)
    }

    static func coordinate(_ p: CGPoint) -> CLLocationCoordinate2D {
        CLLocationCoordinate2D(latitude: atan(sinh((north - p.y / kmPerDegree) * .pi / 180)) * 180 / .pi,
                               longitude: p.x / kmPerDegree + west)
    }

    /// A square of the slippy-map grid: tile fractions at zoom `z`.
    static func rect(z: Int, x: Double, y: Double, side: Double) -> CGRect {
        let tileDegrees = 360 / pow(2, Double(z))
        return CGRect(x: (x * tileDegrees - 180 - west) * kmPerDegree,
                      y: (north - 180 + y * tileDegrees) * kmPerDegree,
                      width: side * tileDegrees * kmPerDegree, height: side * tileDegrees * kmPerDegree)
    }

    private static func mercator(_ latitude: Double) -> Double {
        log(tan(.pi / 4 + latitude * .pi / 360)) * 180 / .pi
    }
}

/// Natural Earth outlines, clipped to the area around the radar.
private struct Outline {
    let neighbours, land, rivers, lakes, narrows, coast, graticule: Path
    /// Belgium, Germany and the United Kingdom.
    let countries: [Path]
    let shower: [OutlineMap.Cell]

    static let shared = Outline()

    private struct File: Decodable {
        let neighbours, belgium, germany, unitedKingdom, land, rivers, lakes, narrows, coast: String
        let shower: [String]
    }

    private init() {
        guard let url = Bundle.main.url(forResource: "outline", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let file = try? JSONDecoder().decode(File.self, from: data) else {
            preconditionFailure("outline.json is missing from the bundle")
        }
        neighbours = Path(outline: file.neighbours)
        countries = [file.belgium, file.germany, file.unitedKingdom].map(Path.init(outline:))
        land = Path(outline: file.land)
        rivers = Path(outline: file.rivers)
        lakes = Path(outline: file.lakes)
        narrows = Path(outline: file.narrows)
        coast = Path(outline: file.coast)
        var lines = Path()
        let area = CGRect(x: -900, y: -1060, width: 2100, height: 2210)
        for longitude in -11...17 {
            let x = OutlineProjection.point(.init(latitude: 52, longitude: Double(longitude))).x
            lines.move(to: CGPoint(x: x, y: area.minY))
            lines.addLine(to: CGPoint(x: x, y: area.maxY))
        }
        for latitude in 46...62 {
            let y = OutlineProjection.point(.init(latitude: Double(latitude), longitude: 5)).y
            lines.move(to: CGPoint(x: area.minX, y: y))
            lines.addLine(to: CGPoint(x: area.maxX, y: y))
        }
        graticule = lines
        shower = file.shower.enumerated().flatMap { row, levels in
            levels.enumerated().compactMap { column, digit in
                guard let level = digit.wholeNumberValue, level > 0 else { return nil }
                return OutlineMap.Cell(rect: CGRect(x: Double(column) * 4, y: Double(row) * 4,
                                                    width: 3.65, height: 3.65), level: level)
            }
        }
    }
}

extension OutlineMap {
    /// The design's shower over the coast. An illustration, not weather.
    static var sampleShower: [Cell] { Outline.shared.shower }
}

private extension Path {
    /// Reads the `M x yL x y…Z` subset the outlines are written in.
    init(outline text: String) {
        self.init()
        for shape in text.split(separator: "M") {
            let points = shape.replacingOccurrences(of: "Z", with: "").split(separator: "L").compactMap { pair -> CGPoint? in
                let xy = pair.split(separator: " ").compactMap { Double($0) }
                return xy.count == 2 ? CGPoint(x: xy[0], y: xy[1]) : nil
            }
            addLines(points)
            if shape.hasSuffix("Z") { closeSubpath() }
        }
    }
}
