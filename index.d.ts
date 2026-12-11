import type proj4 from "proj4";

export type Epsg = number | string;
export type Proj4Instance = typeof proj4;

export type BinaryInput = ArrayBuffer | ArrayBufferView;

export type Position = number[];

export interface Point {
  type: "Point";
  coordinates: Position;
}

export interface MultiPoint {
  type: "MultiPoint";
  coordinates: Position[];
}

export interface LineString {
  type: "LineString";
  coordinates: Position[];
}

export interface MultiLineString {
  type: "MultiLineString";
  coordinates: Position[][];
}

export interface Polygon {
  type: "Polygon";
  coordinates: Position[][];
}

export interface MultiPolygon {
  type: "MultiPolygon";
  coordinates: Position[][][];
}

export type Geometry =
  | Point
  | MultiPoint
  | LineString
  | MultiLineString
  | Polygon
  | MultiPolygon;

export interface Feature {
  type: "Feature";
  geometry: Geometry | null;
  properties: Record<string, unknown>;
}

export interface FeatureCollection {
  type: "FeatureCollection";
  features: Feature[];
  fileName?: string;
}

export interface Projection {
  inverse(coordinates: Position): Position;
}

export interface ShapefileObject {
  shp: BinaryInput;
  dbf?: BinaryInput;
  cpg?: BinaryInput | string;
  prj?: BinaryInput | string | Projection;
  toEpsg?: Epsg;
}

export type ShapefileInput = string | BinaryInput | ShapefileObject;
export type WhiteList = string[];
export type ZipFile =
  | DataView
  | (Record<string, unknown> & { fileName: string })
  | (unknown[] & { fileName: string });
export type ShapefileOutput = FeatureCollection | ZipFile | ShapefileOutput[];
export type WhiteListOrEpsg = WhiteList | Epsg;

export declare function getShapefile(
  base: ShapefileInput,
  whiteList?: WhiteListOrEpsg,
  toEpsg?: Epsg,
  proj4Instance?: Proj4Instance,
): Promise<ShapefileOutput>;

export declare function parseZip(
  buffer: BinaryInput,
  whiteList?: WhiteListOrEpsg,
  toEpsg?: Epsg,
  proj4Instance?: Proj4Instance,
): Promise<ShapefileOutput>;

export declare function parseShp(
  shp: BinaryInput,
  prj?: BinaryInput | string | Projection,
  toEpsg?: Epsg,
  proj4Instance?: Proj4Instance,
): Array<Geometry | null>;

export declare function parseDbf(
  dbf: BinaryInput,
  cpg?: BinaryInput | string,
): Array<Record<string, unknown>>;

export declare function combine(
  input: [Array<Geometry | null>, Array<Record<string, unknown>>?],
): FeatureCollection;

export default getShapefile;
