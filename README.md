# Shapefile.js

Pure JavaScript library for parsing Shapefiles, returning GeoJSON coordinates in WGS84 by default.
For shapefiles with Z coordinates, available heights are included in projection transformations.

By default, coordinates are returned in WGS84. When a source projection file is missing, the source
coordinates are assumed to be WGS84. To use a different EPSG coordinate system, pass its code (as a
number or string) as the third argument when loading a file, ZIP, or ZIP buffer:

When a target EPSG is specified, coordinates are transformed from the source projection to WGS84
and then from WGS84 to the target projection.

By default, the library uses its own `proj4` instance. After registering the required definitions on
your application's instance, pass it as the fourth argument:

```js
import proj4 from "proj4";

const geojson = await shp("files/pandr.zip", undefined, 2056, proj4);
```

For `parseShp`, pass the target EPSG as its third argument after the source projection and the
optional `proj4` instance as its fourth:

```js
import { parseShp } from "shpjs";
const geojson = parseShp(shpBuffer, prjBuffer, 2056, proj4);
```

The same fourth argument is available on `parseZip`.

When passing a shapefile object to `shp`, the target can also be supplied as a `toEpsg` property.

## Usage

For use in node, rollup, webpack and where ever ESM modules are used we have a lovely package you can install via npm or yarn or whatever.

    npm install shpjs --save

TypeScript declarations are included with the package.

If you need a stand alone file to include in your webpage the old fashioned way then you can grab the built version that's either included in the repo or you can use unpkg.

    https://unpkg.com/shpjs@latest/dist/shp.js

or

    https://unpkg.com/shpjs@latest/dist/shp.min.js

When using this library in some sort of bundler for the browser, no polyfills for node apis are required, the only thing needed is some sort of dependency resolver plugin like [rollup node-resolve](https://www.npmjs.com/package/@rollup/plugin-node-resolve) if your bundler doesn't have it, you are almost certainly already using one to get this library anyway.

Addtionally you can import it directly into an esm based web script with

```js
import shp from "https://unpkg.com/shpjs@latest/dist/shp.esm.js";
```

## API

There are 3 ways to use it:

1\. you can pass it a url to a shapefile, either to the shapefile itself (with or without the .shp suffix)

```javascript
import shp from "shpjs";
//for the shapefiles in the folder called 'files' with the name pandr.shp
const geojson = await shp("files/pandr.shp");
```

or you can pass it a url to a a .zip file which contains the shapefile

```javascript
//for the shapefiles in the files folder called pandr.shp
const geojson = await shp("files/pandr.zip");
```

2\. you can pass in in a binary buffer (ArrayBuffer, TypedArray, DataView, Node Buffer) containing a zip file containing at least one shapefile like from a file in node:

```javascript
// in node
const data = await fs.readFile("./path/to/shp.zip");
const geojson = await shp(data);
```

or the [File API](https://developer.mozilla.org/en-US/docs/Web/API/File) in the browser

```javascript
// in browser from some sort of file upload
const data = await file.arrayBuffer();
const geojson = await shp(data);
```

3\. You can pass in an object with `shp`, `dbf`, `prj`, and `cpg` properties.

```javascript
const object = {};
object.shp = await fs.readFile("./path/to/file.shp");
// dbf is optional, but needed if you want attributes
object.dbf = await fs.readFile("./path/to/file.dbf");
// prj is optional, but needed if your file is in some projection you don't want it in
object.prj = await fs.readFile("./path/to/file.prj");
// cpg is optional but needed if your dbf is in some weird (non utf8) encoding.
object.cpg = await fs.readFile("./path/to/file.cpg");

const geojson = await shp(object);
```

## on zipfiles

If there is only one shp in the zipefile it returns geojson, if there are multiple then it will be an array. All of the geojson objects have an extra key `fileName` the value of which is the
name of the shapefile minus the extension (I.E. the part of the name that's the same for all of them).

# links

- [wikipedia article](https://en.wikipedia.org/wiki/Shapefile)
- [ESRI white paper](http://www.esri.com/library/whitepapers/pdfs/shapefile.pdf)
- [This page on Xbase](http://www.clicketyclick.dk/databases/xbase/format/dbf.html)

## Demos

- [Countries/zipfile](http://calvinmetcalf.github.io/shapefile-js)
- [Google maps](http://calvinmetcalf.github.io/shapefile-js/site/map.html)
- [Local Zipfile](http://leaflet.calvinmetcalf.com)
- [Projected big with web workers](http://calvinmetcalf.github.io/shapefile-js/site/proj.html)

## About

Descended in a ship of theseus way from [RandomEtc's shapefile library](https://github.com/RandomEtc/shapefile-js) no code is shared.

- [World Borders shapefile](http://thematicmapping.org/downloads/world_borders.php) is CC-BY-SA 3.0.
- Park and Ride shapefile is from [MassDOT](http://mass.gov/massdot) and is public domain.
- MA town boundaries from [MassGIS](http://www.mass.gov/anf/research-and-tech/it-serv-and-support/application-serv/office-of-geographic-information-massgis/) and is public domain
- NJ County Boundaries from [NJgin](https://njgin.state.nj.us/NJ_NJGINExplorer/index.jsp) and should be public domain.
- [Proj4js](https://github.com/proj4js/proj4js) by me et al MIT
- Other test datasets copyright their respective owners.
