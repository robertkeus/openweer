import XCTest
import CoreLocation
@testable import OpenWeer

final class APIClientTests: XCTestCase {
    func test_decodeFramesResponse() throws {
        let json = #"""
        {
          "frames": [
            {"id":"obs-202605091200","ts":"2026-05-09T12:00:00Z","kind":"observed","cadence_minutes":5,"max_zoom":9},
            {"id":"b","ts":"2026-05-09T15:00:00Z","kind":"hourly","cadence_minutes":60,"max_zoom":10,"gap":true}
          ],
          "generated_at":"2026-05-09T12:01:00Z"
        }
        """#.data(using: .utf8)!
        let dec = makeDecoder()
        let resp = try dec.decode(FramesResponse.self, from: json)
        XCTAssertEqual(resp.frames.count, 2)
        XCTAssertNil(resp.frames[0].gap, "an older server does not say")
        XCTAssertEqual(resp.frames[1].gap, true)
        XCTAssertEqual(resp.frames[0].kind, .observed)
        XCTAssertEqual(resp.frames[0].cadenceMinutes, 5)
    }

    func test_decodeRainResponse() throws {
        let json = #"""
        {
          "lat":52.37,"lon":4.90,
          "analysis_at":"2026-05-09T12:00:00Z",
          "samples":[
            {"minutes_ahead":0,"mm_per_h":0.0,"valid_at":"2026-05-09T12:00:00Z"},
            {"minutes_ahead":5,"mm_per_h":1.2,"valid_at":"2026-05-09T12:05:00Z"}
          ]
        }
        """#.data(using: .utf8)!
        let dec = makeDecoder()
        let resp = try dec.decode(RainResponse.self, from: json)
        XCTAssertEqual(resp.samples.count, 2)
        XCTAssertTrue(resp.willRain(withinMinutes: 30, threshold: 0.5))
    }

    func test_decodeWeatherResponse() throws {
        let json = #"""
        {
          "station": {"name":"Schiphol","id":"240","lat":52.3,"lon":4.78,"distance_km":12.4},
          "current": {
            "observed_at":"2026-05-09T12:00:00Z",
            "temperature_c":18.4,"feels_like_c":17.0,
            "condition":"partly-cloudy","condition_label":"halfbewolkt",
            "wind_speed_mps":4.5,"wind_speed_bft":3,
            "wind_direction_deg":180,"wind_direction_compass":"Z",
            "humidity_pct":65,"pressure_hpa":1015.2,
            "rainfall_1h_mm":0.0,"rainfall_24h_mm":1.2,
            "cloud_cover_octas":4,"visibility_m":15000
          }
        }
        """#.data(using: .utf8)!
        let dec = makeDecoder()
        let resp = try dec.decode(WeatherResponse.self, from: json)
        XCTAssertEqual(resp.station.name, "Schiphol")
        XCTAssertEqual(resp.current.condition, .partlyCloudy)
        XCTAssertEqual(resp.current.windSpeedBft, 3)
        // Whoever runs the station, also when this version of the app has never heard of them.
        for network in ["knmi", "dwd", "metoffice", "someone-new"] {
            let text = String(decoding: json, as: UTF8.self)
                .replacingOccurrences(of: #""id":"240""#, with: #""id":"240","network":"\#(network)""#)
            XCTAssertTrue(text.contains(network))
            XCTAssertNoThrow(try dec.decode(WeatherResponse.self, from: Data(text.utf8)), network)
        }
    }

    func test_aPositionLeavesThePhoneRounded() {
        XCTAssertEqual(APIClient.path(.init(latitude: 52.36761, longitude: 4.90413)), "52.37/4.90")
    }

    private func makeDecoder() -> JSONDecoder {
        let d = JSONDecoder()
        d.dateDecodingStrategy = .iso8601
        return d
    }

    /// A town and its district are one result; a namesake elsewhere is another.
    func test_searchResultsShowEachPlaceOnce() {
        let json = """
        [{"place_id":1,"lat":"50.0023","lon":"5.7173","name":"Bastenaken","display_name":"Bastenaken, Luxemburg, Wallonië, België"},
         {"place_id":2,"lat":"50.0840","lon":"5.7355","name":"Bastenaken","display_name":"Bastenaken, Luxemburg, Wallonië, België"},
         {"place_id":3,"lat":"50.6000","lon":"4.7000","name":"Bastenaken","display_name":"Bastenaken, Namen, Wallonië, België"},
         {"place_id":4,"lat":"48.8500","lon":"2.3500","name":"Parijs","display_name":"Parijs"},
         {"place_id":5,"lat":"51.5074","lon":"-0.1278","name":"Londen","display_name":"Londen, Groot-Londen, Engeland, Verenigd Koninkrijk"}]
        """
        let places = NominatimClient.places(from: Data(json.utf8))
        XCTAssertEqual(places.map(\.id), ["1", "3", "5"])
        XCTAssertEqual(places.first?.region, "Luxemburg, Wallonië")
        XCTAssertEqual(places.last?.region, "Groot-Londen, Engeland")
    }

    func test_countryMapShowsTheCountryYouAreIn() {
        let netherlands = MapFrame.countryCentre(for: .init(latitude: 52.37, longitude: 4.90))
        XCTAssertEqual(netherlands.latitude, 52.1)
        for city in KnownLocations.all {
            XCTAssertEqual(MapFrame.countryCentre(for: city.coordinate).latitude, netherlands.latitude, city.name)
        }
        for (lat, lon) in [(51.22, 4.40), (51.32, 4.94), (49.68, 5.81), (50.85, 4.35), (51.23, 2.92), (50.63, 5.57)] { // Antwerp, Turnhout, Arlon, Brussels, Ostend, Liège
            XCTAssertEqual(MapFrame.countryCentre(for: .init(latitude: lat, longitude: lon)).latitude, 50.6)
        }
        for (lat, lon) in [(52.52, 13.40), (50.94, 6.96), (49.23, 7.0), (53.58, 6.70)] { // Berlin, Cologne, Saarbrücken, Borkum
            XCTAssertEqual(MapFrame.countryCentre(for: .init(latitude: lat, longitude: lon)).longitude, lon)
        }
        for (lat, lon) in [(51.51, -0.13), (54.60, -5.93), (60.15, -1.15), (50.37, -4.14), (52.48, 1.75)] { // London, Belfast, Lerwick, Plymouth, Lowestoft
            let centre = MapFrame.countryCentre(for: .init(latitude: lat, longitude: lon))
            XCTAssertEqual(centre.latitude, lat)
            XCTAssertEqual(centre.longitude, lon)
        }
    }

    /// From De Panne to the German border and Virton: your place is always on the map.
    func test_largeWidgetHoldsAllOfBelgium() {
        let frame = MapFrame(family: .systemLarge, size: CGSize(width: 364, height: 382))
        for (lat, lon) in [(51.09, 2.59), (50.33, 6.36), (49.57, 5.53), (51.47, 4.76)] {
            let place = CLLocationCoordinate2D(latitude: lat, longitude: lon)
            let corners = frame.window(place: place).corners(in: frame.size)
            XCTAssertTrue((corners.southEast.latitude...corners.northWest.latitude).contains(lat), "\(lat)")
            XCTAssertTrue((corners.northWest.longitude...corners.southEast.longitude).contains(lon), "\(lon)")
        }
    }
}
