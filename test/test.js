import shp, { parseShp } from "../lib/index.js";
import proj4 from "proj4";
import { should as shouldRaw, use } from "chai";
import { ParseShp } from "../lib/parseShp.js";
import chaiAsPromised from "chai-as-promised";
const should = shouldRaw();
use(chaiAsPromised);
proj4.defs(
  "EPSG:2056",
  "+proj=somerc +lat_0=46.95240555555556 +lon_0=7.439583333333333 +k_0=1 +x_0=2600000 +y_0=1200000 +ellps=bessel +towgs84=674.374,15.056,405.346,0,0,0,0 +units=m +no_defs",
);
const get = (url) => fetch(url).then((resp) => resp.arrayBuffer());
describe("Shp", function () {
  describe("park and rides not zipped", function () {
    const pandr = shp("http://localhost:3000/files/pandr");
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(80);
    });
  });
  describe("park and rides not zipped but with suffix", function () {
    const pandr = shp("http://localhost:3000/files/pandr.shp");
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(80);
    });
  });
  describe("park and rides not zipped but loaded individually", async function () {
    const pandr = Promise.all([
      get("http://localhost:3000/files/pandr.shp"),
      get("http://localhost:3000/files/pandr.dbf"),
      get("http://localhost:3000/files/pandr.prj"),
    ]).then(([shapefile, dbf, prj]) =>
      shp({
        shp: shapefile,
        dbf,
        prj,
      }),
    );
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(80);
    });
  });
  describe("park and rides zipped", function () {
    const pandr = shp("http://localhost:3000/files/pandr.zip").catch((e) =>
      console.log("ERR", e),
    );
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(80);
    });
  });
  describe("senate unzipped", function () {
    const pandr = shp("http://localhost:3000/test/data/senate");
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(40);
    });
  });
  describe("mixed case zipped", function () {
    const pandr = shp("http://localhost:3000/test/data/mixedcase.zip");
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(40);
    });
  });
  describe("senate zipped", function () {
    const pandr = shp("http://localhost:3000/test/data/senate.zip");
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(40);
    });
  });
  describe("county unzipped", function () {
    const pandr = shp("http://localhost:3000/test/data/counties");
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(14);
    });
  });
  describe("county zipped", function () {
    return shp("http://localhost:3000/test/data/counties.zip")
      .then((thing) => {
        thing.should.contain.keys("type", "features");
        thing.should.have.property("type", "FeatureCollection");
        return thing.features;
      })
      .should.eventually.have.length(14);
  });
  describe("trains zipped", function () {
    const pandr = shp("http://localhost:3000/test/data/train_stations.zip");
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(361);
    });
  });
  describe("trains zipped with query params", function () {
    const pandr = shp(
      "http://localhost:3000/test/data/train_stations.zip?foo=bar",
    );
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(361);
    });
  });
  describe("z", function () {
    it("should include z coordinates in projection transformations", function () {
      return get("http://localhost:3000/test/data/export_multipointz.shp").then(
        function (buffer) {
          const transformedCoordinates = [];
          const trans = {
            inverse: function (coordinates) {
              transformedCoordinates.push(coordinates);
              return [coordinates[0], coordinates[1], coordinates[2] + 1];
            },
          };
          const parsed = new ParseShp(new DataView(buffer), trans);
          parsed.rows[0].coordinates[0][2].should.equal(1201);
          const zCoordinates = transformedCoordinates.filter(
            (coordinates) => coordinates.length === 3,
          );
          zCoordinates.should.have.length(3);
          const coordinateView = new DataView(new ArrayBuffer(24));
          [1, 2, 3].forEach((coordinate, index) => {
            coordinateView.setFloat64(index * 8, coordinate, true);
          });
          const callsBeforeParsing = transformedCoordinates.length;
          parsed.parseCoord(coordinateView, 0, 16).should.deep.equal([1, 2, 3]);
          transformedCoordinates.should.have.length(callsBeforeParsing);
          zCoordinates.forEach(function (coordinates) {
            coordinates.should.have.length(3);
          });
        },
      );
    });
    it("should include z coordinates when transforming polyline vertices", function () {
      return get("http://localhost:3000/test/data/export_polylinez.shp").then(
        function (buffer) {
          const transformedCoordinates = [];
          const trans = {
            inverse: function (coordinates) {
              transformedCoordinates.push(coordinates);
              return [coordinates[0], coordinates[1], coordinates[2] + 1];
            },
          };
          const parsed = new ParseShp(new DataView(buffer), trans);
          const zCoordinates = transformedCoordinates.filter(
            (coordinates) => coordinates.length === 3,
          );
          zCoordinates.should.have.length(6);
          parsed.rows[0].coordinates[0][0][2].should.equal(801);
        },
      );
    });
    it("should work with multipoint z", function () {
      return shp("http://localhost:3000/test/data/export_multipointz")
        .then(function (resp) {
          return resp.features[0].geometry.coordinates;
        })
        .should.eventually.deep.equal([
          [-123.00000000000001, 48.00000000000001, 1200],
          [-122, 47, 2500],
          [-121, 46, 3600],
        ]);
    });
    it("should work with polyline z", function () {
      return shp("http://localhost:3000/test/data/export_polylinez")
        .then(function (resp) {
          return resp.features[0].geometry.coordinates;
        })
        .should.eventually.deep.equal([
          [
            [-119.99999999999999, 45, 800],
            [-119, 44, 1100],
            [-118.00000000000001, 43, 2300],
          ],
          [
            [-115, 40, 0],
            [-114.00000000000001, 39, 0],
            [-113, 38, 0],
          ],
        ]);
    });
  });
  describe("target projection", function () {
    it("should assume EPSG:4326 when no source projection is provided", async function () {
      const buffer = await get(
        "http://localhost:3000/test/data/export_multipointz.shp",
      );
      const view = new DataView(buffer);
      const coordinates = parseShp(view, undefined, undefined, proj4)[0]
        .coordinates[0];
      [-123, 48, 1200].forEach(function (expected, index) {
        coordinates[index].should.be.closeTo(expected, 0.01);
      });

      const projected = parseShp(view, undefined, 3857, proj4)[0]
        .coordinates[0];
      const expected = proj4("EPSG:4326", "EPSG:3857").forward([
        -123, 48, 1200,
      ]);
      projected.forEach(function (coordinate, index) {
        coordinate.should.be.closeTo(expected[index], 0.01);
      });
    });
    it("should read shapefiles labeled with EPSG:2056", async function () {
      const buffer = await get(
        "http://localhost:3000/test/data/export_multipointz.shp",
      );
      const parsed = parseShp(new DataView(buffer), "epsg:2056", undefined, proj4);
      const expected = proj4("EPSG:2056").inverse([-123, 48, 1200]);
      parsed[0].coordinates[0].forEach(function (coordinate, index) {
        coordinate.should.be.closeTo(expected[index], 0.01);
      });
    });
    it("should transform shapefile coordinates to EPSG:2056", function () {
      return get("http://localhost:3000/test/data/export_multipointz.shp").then(
        function (buffer) {
          const parsed = parseShp(
            new DataView(buffer),
            "EPSG:4326",
            2056,
            proj4,
          );
          const expected = proj4("EPSG:4326", "EPSG:2056").forward([
            -123, 48, 1200,
          ]);
          parsed[0].coordinates[0].forEach(function (coordinate, index) {
            coordinate.should.be.closeTo(expected[index], 0.01);
          });
        },
      );
    });
    it("should transform parseShp output to the requested EPSG", function () {
      return get("http://localhost:3000/test/data/export_multipointz.shp").then(
        function (buffer) {
          const parsed = parseShp(
            new DataView(buffer),
            "EPSG:4326",
            "EPSG:3857",
          );
          const expected = proj4("EPSG:4326", "EPSG:3857").forward([
            -123, 48, 1200,
          ]);
          parsed[0].coordinates[0].forEach(function (coordinate, index) {
            coordinate.should.be.closeTo(expected[index], 0.01);
          });
        },
      );
    });
    it("should transform through WGS84 when a source and target EPSG are specified", async function () {
      const buffer = await get(
        "http://localhost:3000/test/data/export_multipointz.shp",
      );
      const sourceCoordinate = [2665398.2728, 1258206.4703, 1200];
      const view = new DataView(buffer);
      view.setFloat64(148, sourceCoordinate[0], true);
      view.setFloat64(156, sourceCoordinate[1], true);
      const parsed = parseShp(view, "EPSG:2056", "EPSG:3857", proj4);
      const wgs84Coordinate = proj4("EPSG:2056", "EPSG:4326").forward(
        sourceCoordinate,
      );
      const expected = proj4("EPSG:4326", "EPSG:3857").forward(wgs84Coordinate);
      parsed[0].coordinates[0].forEach(function (coordinate, index) {
        coordinate.should.be.closeTo(expected[index], 0.01);
      });
    });
    it("should not transform when the source PRJ matches the target EPSG", async function () {
      const buffer = await get(
        "http://localhost:3000/test/data/export_multipointz.shp",
      );
      const sourceCoordinate = [2665398.2728, 1258206.4703, 1200];
      const view = new DataView(buffer);
      view.setFloat64(148, sourceCoordinate[0], true);
      view.setFloat64(156, sourceCoordinate[1], true);
      const swissWkt =
        'PROJCS["CH1903+_LV95",GEOGCS["GCS_CH1903+",DATUM["D_CH1903+",SPHEROID["Bessel_1841",6377397.155,299.1528128]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]],PROJECTION["Hotine_Oblique_Mercator_Azimuth_Center"],PARAMETER["False_Easting",2600000.0],PARAMETER["False_Northing",1200000.0],PARAMETER["Scale_Factor",1.0],PARAMETER["Azimuth",90.0],PARAMETER["Longitude_Of_Center",7.43958333333333],PARAMETER["Latitude_Of_Center",46.9524055555556],UNIT["Meter",1.0]]';
      for (const sourcePrj of ["EPSG:2056", swissWkt]) {
        const parsed = parseShp(view, sourcePrj, 2056, proj4);
        parsed[0].coordinates[0].should.deep.equal(sourceCoordinate);
      }
    });
    it("should use a supplied proj4 instance when loading a shapefile URL", function () {
      return shp(
        "http://localhost:3000/test/data/export_multipointz",
        undefined,
        2056,
        proj4,
      ).then(function (result) {
        const expected = proj4("EPSG:4326", "EPSG:2056").forward([
          -123, 48, 1200,
        ]);
        result.features[0].geometry.coordinates[0].forEach(
          function (coordinate, index) {
            coordinate.should.be.closeTo(expected[index], 0.01);
          },
        );
      });
    });
    it("should accept a target EPSG when loading a shapefile URL", function () {
      return shp(
        "http://localhost:3000/test/data/export_multipointz",
        undefined,
        3857,
      ).then(function (result) {
        const expected = proj4("EPSG:4326", "EPSG:3857").forward([
          -123, 48, 1200,
        ]);
        result.features[0].geometry.coordinates[0].forEach(
          function (coordinate, index) {
            coordinate.should.be.closeTo(expected[index], 0.01);
          },
        );
      });
    });
    it("should accept a target EPSG when loading a ZIP buffer", async function () {
      const buffer = await get(
        "http://localhost:3000/test/data/train_stations.zip",
      );
      const [source, target] = await Promise.all([
        shp(buffer),
        shp(buffer, undefined, 3857, proj4),
      ]);
      const expected = proj4("EPSG:4326", "EPSG:3857").forward(
        source.features[0].geometry.coordinates,
      );
      target.features[0].geometry.coordinates.forEach(
        function (coordinate, index) {
          coordinate.should.be.closeTo(expected[index], 0.01);
        },
      );
    });
    it("should accept a toEpsg property on shapefile objects", async function () {
      const buffer = await get(
        "http://localhost:3000/test/data/export_multipointz.shp",
      );
      const result = await shp({
        shp: buffer,
        prj: "EPSG:4326",
        toEpsg: 3857,
      });
      const expected = proj4("EPSG:4326", "EPSG:3857").forward([
        -123, 48, 1200,
      ]);
      result.features[0].geometry.coordinates[0].forEach(
        function (coordinate, index) {
          coordinate.should.be.closeTo(expected[index], 0.01);
        },
      );
    });
  });
  describe("empty attributes table", function () {
    const pandr = shp("http://localhost:3000/files/empty-shp.zip");
    it("should have the right keys", function () {
      return pandr.should.eventually.contain.keys("type", "features");
    });
    it("should be the right type", function () {
      return pandr.should.eventually.have.property("type", "FeatureCollection");
    });
    it("should have the right number of features", function () {
      return pandr
        .then(function (a) {
          return a.features;
        })
        .should.eventually.have.length(2);
    });
  });
  describe("errors", function () {
    it("bad file should be rejected", function () {
      return shp("http://localhost:3000/test/data/bad").should.be.rejected;
    });
    it("imaginary file file should be rejected", function (done) {
      shp("http://localhost:3000/test/data/notthere").then(
        function () {
          done(true);
        },
        function () {
          done();
        },
      );
    });
    it("bad zip be rejected", function () {
      return shp("http://localhost:3000/test/data/badzip.zip").should.be
        .rejected;
    });
    it("no shp in zip", function () {
      return shp("http://localhost:3000/test/data/noshp.zip").should.be
        .rejected;
    });
  });
  describe("encoding", function () {
    it("should work for utf.zip", function () {
      return shp("http://localhost:3000/test/data/utf.zip")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.map(function (feature) {
            return feature.properties.field;
          });
        })
        .should.eventually.deep.equal(["💩", "Hněvošický háj"]);
    });
    it("should work for utf", function () {
      return shp("http://localhost:3000/test/data/utf")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.map(function (feature) {
            return feature.properties.field;
          });
        })
        .should.eventually.deep.equal(["💩", "Hněvošický háj"]);
    });
    it("should work for codepage.zip", function () {
      return shp("http://localhost:3000/test/data/codepage.zip")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.map(function (feature) {
            return feature.properties.field;
          });
        })
        .should.eventually.deep.equal(["??", "Hněvošický háj"]);
    });
    it("should work for codepage", function () {
      return shp("http://localhost:3000/test/data/codepage")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.map(function (feature) {
            return feature.properties.field;
          });
        })
        .should.eventually.deep.equal(["??", "Hněvošický háj"]);
    });
    it("should work for codepage individually", function () {
      return Promise.all([
        get("http://localhost:3000/test/data/codepage.shp"),
        get("http://localhost:3000/test/data/codepage.dbf"),
        get("http://localhost:3000/test/data/codepage.prj"),
        get("http://localhost:3000/test/data/codepage.cpg"),
      ])
        .then(([shapefile, dbf, prj, cpg]) =>
          shp({
            shp: shapefile,
            dbf,
            prj,
            cpg,
          }),
        )
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.map(function (feature) {
            return feature.properties.field;
          });
        })
        .should.eventually.deep.equal(["??", "Hněvošický háj"]);
    });
    it("should work for a stupid code page", function () {
      return shp("http://localhost:3000/test/data/htmlcpg")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.map(function (feature) {
            return feature.properties.field;
          });
        })
        .should.eventually.deep.equal(["💩", "Hněvošický háj"]);
    });
    it("should work for a stupid prj", function () {
      return shp("http://localhost:3000/test/data/htmlprj")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.map(function (feature) {
            return feature.properties.field;
          });
        })
        .should.eventually.deep.equal(["💩", "Hněvošický háj"]);
    });
    it("should work for a stupid prj and query params", function () {
      return shp("http://localhost:3000/test/data/htmlprj?blah=baz")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.map(function (feature) {
            return feature.properties.field;
          });
        })
        .should.eventually.deep.equal(["💩", "Hněvošický háj"]);
    });
  });
  describe("misc stuff", function () {
    it("should work for a null geom", function () {
      return shp("http://localhost:3000/test/data/LGA_2013_AUST")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          item.features[4].geometry.coordinates.length.should.equal(21);
          item.features[4].properties.LGA_NAME13.should.equal(
            "Kangaroo Island (DC)",
          );
          return item.features.length;
        })
        .should.eventually.equal(13);
    });
    it("should work for with this shapfile", function () {
      return shp("http://localhost:3000/test/data/T8Th4_6n.zip")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.length;
        })
        .should.eventually.equal(3);
    });
    it("should work for with this shapfile with a query param", function () {
      return shp("http://localhost:3000/test/data/T8Th4_6n.zip?foo=bar")
        .then(function (item) {
          item.should.contain.keys("type", "features");
          return item.features.length;
        })
        .should.eventually.equal(3);
    });
    it("file too long", function () {
      return shp("http://localhost:3000/test/data/ipra_dresden_polygon");
    });
    it("should handle missing dbf", function () {
      return shp("http://localhost:3000/test/data/no-dbf")
        .then((thing) => {
          thing.should.contain.keys("type", "features");
          thing.should.have.property("type", "FeatureCollection");
          return thing.features;
        })
        .should.eventually.have.length(14);
    });
    it("should handle missing dbf in a zip", function () {
      return shp("http://localhost:3000/test/data/no-dbf.zip")
        .then((thing) => {
          thing.should.contain.keys("type", "features");
          thing.should.have.property("type", "FeatureCollection");
          return thing.features;
        })
        .should.eventually.have.length(14);
    });
    it("should work with a line that has zero points", function () {
      return shp("http://localhost:3000/test/data/zero-len-line.zip")
        .then((thing) => {
          thing.should.contain.keys("type", "features");
          thing.should.have.property("type", "FeatureCollection");
          should.equal(thing.features[1].geometry, null);
          return thing.features;
        })
        .should.eventually.have.length(3);
    });
    it("should handle .mshp files", function () {
      return shp("http://localhost:3000/test/data/qgis.zip")
        .then((thing) => {
          thing.should.contain.keys("type", "features");
          thing.should.have.property("type", "FeatureCollection");
          return thing.features;
        })
        .should.eventually.have.length(2);
    });
    it("should handle weirdly ordered rings", function () {
      return shp("http://localhost:3000/test/data/SHP_Exclude.zip")
        .then((thing) => {
          thing.should.contain.keys("type", "features");
          thing.should.have.property("type", "FeatureCollection");
          return thing.features[0].geometry.coordinates;
        })
        .should.eventually.have.length(2);
    });
    it("should handle files that lie about their length", function () {
      return shp("http://localhost:3000/test/data/badlen.zip")
        .then((thing) => {
          thing.should.contain.keys("type", "features");
          thing.should.have.property("type", "FeatureCollection");
          return thing.features;
        })
        .should.eventually.have.length(203);
    });
    it("should handle freestanding holes", function () {
      return shp("http://localhost:3000/test/data/multi-poly-shape.zip")
        .then((thing) => {
          thing.should.contain.keys("type", "features");
          thing.should.have.property("type", "FeatureCollection");
          return thing.features[0].geometry.coordinates;
        })
        .should.eventually.have.length(2);
    });
    it("should handle freestanding holes that also have holes", function () {
      return fetch("http://localhost:3000/test/data/bad-winding.json")
        .then((resp) => {
          resp.ok.should.equal(true);
          return resp.json();
        })
        .then((badWinding) => {
          const polyFuncs = ParseShp.prototype.polyFuncs;
          const out = polyFuncs(badWinding);
          out.type.should.equal("Polygon");
          return out.coordinates.should.have.length(2);
        });
    });
    it("should handle nested multi polygon shapes", function () {
      return shp("http://localhost:3000/test/data/layer-cake.zip")
        .then((thing) => {
          thing.should.contain.keys("type", "features");
          thing.should.have.property("type", "FeatureCollection");
          return thing.features[0].geometry.coordinates[0];
        })
        .should.eventually.have.length(2);
    });
  });
});
