import proj4 from 'proj4'
import unzip from './unzip.js';
import binaryAjax from './binaryajax.js';
import parseShp from './parseShp.js';
import parseDbf from 'parsedbf';
const URL = globalThis.URL;
const toUitn8Arr = b => {
  if (!b) {
    throw new Error('forgot to pass buffer');
  }
  if (isArrayBuffer(b)) {
    return new Uint8Array(b);
  }
  if (isArrayBuffer(b.buffer)) {
    if (b.BYTES_PER_ELEMENT === 1) {
      return b;
    }
    return new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  }
  throw new Error('invalid buffer like object')
};
const txtDecoder = new TextDecoder();
const toString = (possibleString) => {
  if (!possibleString) {
    return;
  }
  if (typeof possibleString === 'string') {
    return possibleString;
  }
  if (isArrayBuffer(possibleString) || ArrayBuffer.isView(possibleString) || isDataView(possibleString)) {
    return txtDecoder.decode(possibleString);
  }
}
const toDataView = b => {
  if (!b) {
    throw new Error('forgot to pass buffer');
  }
  if (isDataView(b)) {
    return b;
  }
  if (isArrayBuffer(b)) {
    return new DataView(b);
  }
  if (isArrayBuffer(b.buffer)) {
    return new DataView(b.buffer, b.byteOffset, b.byteLength);
  }
  throw new Error('invalid buffer like object')
};

function isArrayBuffer(subject) {
  return subject instanceof globalThis.ArrayBuffer || Object.prototype.toString.call(subject) === '[object ArrayBuffer]';
}
function isDataView(subject) {
  return subject instanceof globalThis.DataView || Object.prototype.toString.call(subject) === '[object DataView]'
}

export const combine = function ([shp, dbf]) {
  const out = {};
  out.type = 'FeatureCollection';
  out.features = [];
  let i = 0;
  const len = shp.length;
  if (!dbf) {
    dbf = [];
  }
  while (i < len) {
    out.features.push({
      type: 'Feature',
      geometry: shp[i],
      properties: dbf[i] || {}
    });
    i++;
  }
  return out;
};
function getTargetProjection(toEpsg) {
  if (typeof toEpsg !== "string" && typeof toEpsg !== "number") {
    throw new TypeError("toEpsg must be an EPSG code");
  }
  const code = String(toEpsg).trim();
  if (!/^(?:EPSG:)?\d+$/i.test(code)) {
    throw new TypeError("toEpsg must be an EPSG code");
  }
  return `EPSG:${code.replace(/^EPSG:/i, "")}`;
}
function projectionsMatch(source, target, proj4Instance) {
  const sourceCode =
    typeof source === "string" && source.trim().match(/^(?:EPSG:)?(\d+)$/i);
  const targetCode = target.match(/^EPSG:(\d+)$/i);
  if (sourceCode && targetCode && sourceCode[1] === targetCode[1]) {
    return true;
  }

  const sourceProjection = proj4Instance(source).oProj;
  const targetProjection = proj4Instance(target).oProj;
  const projectionName = (projection) => {
    const name = projection.projName.toLowerCase();
    // Esri's LV95 WKT uses this Hotine name for proj4's Swiss Oblique Mercator.
    if (
      name === "hotine_oblique_mercator_azimuth_center" &&
      Math.abs(Number(projection.azimuth) - 90) < 1e-10
    ) {
      return "somerc";
    }
    return name;
  };
  if (projectionName(sourceProjection) !== projectionName(targetProjection)) {
    return false;
  }

  const defaults = {
    x0: 0,
    y0: 0,
    lat0: 0,
    long0: 0,
    k0: 1,
    to_meter: 1,
  };
  const parameters = [
    "a",
    "b",
    "x0",
    "y0",
    "lat0",
    "long0",
    "k0",
    "to_meter",
    "lat1",
    "lat2",
    "lat_ts",
    "zone",
    "south",
    "axis",
    "from_greenwich",
  ];
  for (const parameter of parameters) {
    let sourceValue = sourceProjection[parameter];
    let targetValue = targetProjection[parameter];
    if (parameter === "long0") {
      sourceValue =
        sourceValue === undefined ? sourceProjection.longc : sourceValue;
      targetValue =
        targetValue === undefined ? targetProjection.longc : targetValue;
    }
    if (sourceValue === undefined && defaults[parameter] !== undefined) {
      sourceValue = defaults[parameter];
    }
    if (targetValue === undefined && defaults[parameter] !== undefined) {
      targetValue = defaults[parameter];
    }
    if (sourceValue === undefined || targetValue === undefined) {
      if (sourceValue !== targetValue) {
        return false;
      }
    } else if (
      typeof sourceValue === "number" &&
      typeof targetValue === "number"
    ) {
      if (Math.abs(sourceValue - targetValue) > 1e-8) {
        return false;
      }
    } else if (sourceValue !== targetValue) {
      return false;
    }
  }

  const sourceDatumParams = sourceProjection.datum_params || [];
  const targetDatumParams = targetProjection.datum_params || [];
  const sourceDatumType =
    sourceProjection.datum && sourceProjection.datum.datum_type;
  const targetDatumType =
    targetProjection.datum && targetProjection.datum.datum_type;
  if (
    sourceDatumType !== undefined &&
    targetDatumType !== undefined &&
    sourceDatumType !== targetDatumType
  ) {
    return false;
  }
  for (let i = 0; i < 7; i++) {
    const sourceValue = Number(sourceDatumParams[i] || 0);
    const targetValue = Number(targetDatumParams[i] || 0);
    if (Math.abs(sourceValue - targetValue) > 1e-8) {
      return false;
    }
  }
  return true;
}
export const parseZip = async function (
  buffer,
  whiteList,
  toEpsg,
  proj4Instance = proj4,
) {
  let key;
  buffer = toUitn8Arr(buffer);
  const zip = await unzip(buffer);
  const names = [];
  whiteList = whiteList || [];
  for (key in zip) {
    if (key.indexOf("__MACOSX") !== -1) {
      continue;
    }
    if (key.slice(-4).toLowerCase() === ".shp") {
      names.push(key.slice(0, -4));
      zip[key.slice(0, -3) + key.slice(-3).toLowerCase()] = zip[key];
    } else if (key.slice(-4).toLowerCase() === ".prj") {
      zip[key.slice(0, -3) + key.slice(-3).toLowerCase()] = zip[key];
    } else if (
      key.slice(-5).toLowerCase() === ".json" ||
      whiteList.indexOf(key.split(".").pop()) > -1
    ) {
      names.push(key.slice(0, -3) + key.slice(-3).toLowerCase());
    } else if (
      key.slice(-4).toLowerCase() === ".dbf" ||
      key.slice(-4).toLowerCase() === ".cpg"
    ) {
      zip[key.slice(0, -3) + key.slice(-3).toLowerCase()] = zip[key];
    }
  }
  if (!names.length) {
    throw new Error("no layers founds");
  }
  const geojson = names.map(function (name) {
    let parsed, dbf;
    const lastDotIdx = name.lastIndexOf(".");
    if (lastDotIdx > -1 && name.slice(lastDotIdx).indexOf("json") > -1) {
      parsed = JSON.parse(zip[name]);
      parsed.fileName = name.slice(0, lastDotIdx);
    } else if (whiteList.indexOf(name.slice(lastDotIdx + 1)) > -1) {
      parsed = zip[name];
      parsed.fileName = name;
    } else {
      if (zip[name + ".dbf"]) {
        dbf = parseDbf(zip[name + ".dbf"], zip[name + ".cpg"]);
      }
      parsed = combine([
        _parseShp(
          zip[name + ".shp"],
          zip[name + ".prj"],
          toEpsg,
          proj4Instance,
        ),
        dbf,
      ]);
      parsed.fileName = name;
    }
    return parsed;
  });
  if (geojson.length === 1) {
    return geojson[0];
  } else {
    return geojson;
  }
};
async function getZip(base, whiteList, toEpsg, proj4Instance) {
  const a = await binaryAjax(base);
  return parseZip(a, whiteList, toEpsg, proj4Instance);
}
const handleShp = async (base, toEpsg, proj4Instance) => {
  const args = await Promise.all([
    binaryAjax(base, "shp"),
    binaryAjax(base, "prj"),
  ]);
  return _parseShp(args[0], args[1], toEpsg, proj4Instance);
};
const handleDbf = async (base) => {
  const [dbf, cpg] = await Promise.all([
    binaryAjax(base, "dbf"),
    binaryAjax(base, "cpg"),
  ]);
  if (!dbf) {
    return;
  }
  return parseDbf(dbf, cpg);
};
const checkSuffix = (base, suffix) => {
  const url = new URL(base, globalThis?.document?.location);
  return url.pathname.slice(-4).toLowerCase() === suffix;
};
const fromObject = (
  { shp, dbf, cpg, prj, toEpsg: objectToEpsg },
  toEpsg,
  proj4Instance,
) => {
  const things = [
    _parseShp(
      shp,
      prj,
      toEpsg === undefined ? objectToEpsg : toEpsg,
      proj4Instance,
    ),
  ];
  if (dbf) {
    things.push(_parseDbf(dbf, cpg));
  }
  return combine(things);
};
export const getShapefile = async function (
  base,
  whiteList,
  toEpsg,
  proj4Instance = proj4,
) {
  if (typeof base !== "string") {
    if (isArrayBuffer(base) || ArrayBuffer.isView(base) || isDataView(base)) {
      return parseZip(base, whiteList, toEpsg, proj4Instance);
    }
    if (base.shp) {
      return fromObject(base, toEpsg, proj4Instance);
    }
    throw new TypeError(
      "must be a string, some sort of Buffer, or an object with at least a .shp property",
    );
  }
  if (checkSuffix(base, ".zip")) {
    return getZip(base, whiteList, toEpsg, proj4Instance);
  }
  if (checkSuffix(base, ".shp")) {
    base = base.slice(0, -4);
  }
  const results = await Promise.all([
    handleShp(base, toEpsg, proj4Instance),
    handleDbf(base),
  ]);
  return combine(results);
};
const _parseShp = function (shp, prj, toEpsg, proj4Instance = proj4) {
  shp = toDataView(shp);
  const sourcePrj = prj;
  prj = toString(prj);
  if (typeof prj === "string") {
    const epsgMatch = prj.trim().match(/^epsg:(\d+)$/i);
    if (epsgMatch) {
      prj = `EPSG:${epsgMatch[1]}`;
    }
  }
  if (!prj) {
    prj = "EPSG:4326";
  }
  let transform;
  if (toEpsg !== undefined && toEpsg !== null) {
    const target = getTargetProjection(toEpsg);
    const source =
      sourcePrj && sourcePrj.oProj ? sourcePrj.oProj : prj || "EPSG:4326";
    if (projectionsMatch(source, target, proj4Instance)) {
      transform = false;
    } else {
      const sourceToWgs84 = proj4Instance(source, "EPSG:4326");
      const wgs84ToTarget = proj4Instance("EPSG:4326", target);
      transform = {
        inverse: (coordinates) =>
          wgs84ToTarget.forward(sourceToWgs84.forward(coordinates)),
      };
    }
  } else if (!sourcePrj) {
    transform = false;
  } else if (typeof sourcePrj.inverse === "function") {
    transform = sourcePrj;
  } else if (typeof prj === "string") {
    try {
      transform = proj4Instance(prj);
    } catch (e) {
      transform = false;
    }
  } else {
    transform = prj || false;
  }
  return parseShp(shp, transform);
};
const _parseDbf = function (dbf, cpg) {
  dbf = toDataView(dbf);
  cpg = toString(cpg);
  return parseDbf(dbf, cpg);
};
export default getShapefile;
export { _parseDbf as parseDbf, _parseShp as parseShp };
