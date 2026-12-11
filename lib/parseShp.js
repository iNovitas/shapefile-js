

function isClockWise(array) {
  let sum = 0;
  let i = 1;
  const len = array.length;
  let prev, cur;
  const bbox = [array[0][0], array[0][1], array[0][0], array[0][1]];
  while (i < len) {
    prev = cur || array[0];
    cur = array[i];
    sum += ((cur[0] - prev[0]) * (cur[1] + prev[1]));
    i++;
    if (cur[0] < bbox[0]) {
      bbox[0] = cur[0];
    }
    if (cur[1] < bbox[1]) {
      bbox[1] = cur[1];
    }
    if (cur[0] > bbox[2]) {
      bbox[2] = cur[0];
    }
    if (cur[1] > bbox[3]) {
      bbox[3] = cur[1];
    }
  }
  return {
    ring: array,
    clockWise: sum > 0,
    bbox,
    children: []
  }

}

function contains(outer, inner) {
  if (outer.bbox[0] > inner.bbox[0]) {
    return false;
  }
  if (outer.bbox[1] > inner.bbox[1]) {
    return false;
  }
  if (outer.bbox[2] < inner.bbox[2]) {
    return false;
  }
  if (outer.bbox[3] < inner.bbox[3]) {
    return false;
  }
  return true;
}


function handleRings(rings, reversed = false) {
  const outers = [];
  const inners = [];
  for (const ring of rings) {
    const proccessed = isClockWise(ring);
    if (proccessed.clockWise !== reversed) {
      outers.push(proccessed)
    } else {
      inners.push(proccessed)
    }
  }
  const orphens = [];
  for (const inner of inners) {
    let candidate;
    for (const outer of outers) {
      if (contains(outer, inner)) {
        if (!candidate) {
          candidate = outer;
        } else {
          if (contains(candidate, outer)) {
            candidate = outer;
          }
        }

      }
    }
    if (candidate) {
      candidate.children.push(inner.ring);
    } else {
      orphens.push(inner);
    }
  }
  if (reversed) {
    return {
      outers, orphens
    }
  }
  if (orphens.length && !reversed) {
    const otherPosibility = handleRings(rings, true);
    if (otherPosibility.orphens.length === 0) {
      const out = [];
      for (const outer of otherPosibility.outers) {
        out.push([outer.ring.toReversed()].concat(outer.children.map(item => item.toReversed())));
      }
      return out;
    }
  }
  const out = [];
  for (const outer of outers) {
    out.push([outer.ring].concat(outer.children));
  }
  return out;
}
ParseShp.prototype.parsePoint = function (data) {
  return {
    type: 'Point',
    coordinates: this.transformCoord(this.parseCoord(data, 0))
  };
};
ParseShp.prototype.parseZPoint = function (data) {
  return {
    type: 'Point',
    coordinates: this.transformCoord(this.parseCoord(data, 0, 16))
  };
};
ParseShp.prototype.parsePointArray = function (data, offset, num, zOffset) {
  const out = [];
  let done = 0;
  while (done < num) {
    out.push(this.transformCoord(this.parseCoord(data, offset, zOffset)));
    offset += 16;
    if (zOffset !== undefined) {
      zOffset += 8;
    }
    done++;
  }
  return out;
};
ParseShp.prototype.parseArrayGroup = function (data, offset, partOffset, num, tot, zOffset) {
  const out = [];
  let done = 0;
  let curNum; let nextNum = 0;
  let pointNumber;
  while (done < num) {
    done++;
    partOffset += 4;
    curNum = nextNum;
    if (done === num) {
      nextNum = tot;
    } else {
      nextNum = data.getInt32(partOffset, true);
    }
    pointNumber = nextNum - curNum;
    if (!pointNumber) {
      continue;
    }
    out.push(this.parsePointArray(data, offset, pointNumber, zOffset));
    offset += (pointNumber << 4);
    if (zOffset !== undefined) {
      zOffset += pointNumber << 3;
    }
  }
  return out;
};
ParseShp.prototype.parseMultiPoint = function (data, zOffset) {
  const out = {};
  const num = data.getInt32(32, true);
  if (!num) {
    return null;
  }
  const mins = this.transformCoord(this.parseCoord(data, 0));
  const maxs = this.transformCoord(this.parseCoord(data, 16));
  out.bbox = [
    mins[0],
    mins[1],
    maxs[0],
    maxs[1]
  ];
  const offset = 36;
  if (num === 1) {
    out.type = 'Point';
    out.coordinates = this.transformCoord(this.parseCoord(data, offset, zOffset));
  } else {
    out.type = 'MultiPoint';
    out.coordinates = this.parsePointArray(data, offset, num, zOffset);
  }
  return out;
};
ParseShp.prototype.parseZMultiPoint = function (data) {
  const num = data.getInt32(32, true);
  return this.parseMultiPoint(data, 52 + (num << 4));
};
ParseShp.prototype.parsePolyline = function (data, zOffset) {
  const out = {};
  const numParts = data.getInt32(32, true);
  if (!numParts) {
    return null;
  }
  const mins = this.transformCoord(this.parseCoord(data, 0));
  const maxs = this.transformCoord(this.parseCoord(data, 16));
  out.bbox = [
    mins[0],
    mins[1],
    maxs[0],
    maxs[1]
  ];
  const num = data.getInt32(36, true);
  let offset, partOffset;
  if (numParts === 1) {
    out.type = 'LineString';
    offset = 44;
    out.coordinates = this.parsePointArray(data, offset, num, zOffset);
  } else {
    out.type = 'MultiLineString';
    offset = 40 + (numParts << 2);
    partOffset = 40;
    out.coordinates = this.parseArrayGroup(data, offset, partOffset, numParts, num, zOffset);
  }
  return out;
};
ParseShp.prototype.parseZPolyline = function (data) {
  const numParts = data.getInt32(32, true);
  const numPoints = data.getInt32(36, true);
  const zOffset = 56 + (numParts << 2) + (numPoints << 4);
  return this.parsePolyline(data, zOffset);
};
ParseShp.prototype.polyFuncs = function (out) {
  if (!out) {
    return out;
  }
  if (out.type === 'LineString') {
    out.type = 'Polygon';
    out.coordinates = [out.coordinates];
    return out;
  } else {
    out.coordinates = handleRings(out.coordinates)
    if (out.coordinates.length === 1) {
      out.type = 'Polygon';
      out.coordinates = out.coordinates[0];
      return out;
    } else {
      out.type = 'MultiPolygon';
      return out;
    }
  }
};
ParseShp.prototype.parsePolygon = function (data) {
  return this.polyFuncs(this.parsePolyline(data));
};
ParseShp.prototype.parseZPolygon = function (data) {
  return this.polyFuncs(this.parseZPolyline(data));
};
const shpFuncObj = {
  1: 'parsePoint',
  3: 'parsePolyline',
  5: 'parsePolygon',
  8: 'parseMultiPoint',
  11: 'parseZPoint',
  13: 'parseZPolyline',
  15: 'parseZPolygon',
  18: 'parseZMultiPoint'
};

export function ParseShp(buffer, trans) {
  if (!(this instanceof ParseShp)) {
    return new ParseShp(buffer, trans);
  }
  this.buffer = buffer;
  this.headers = this.parseHeader();
  this.shpFuncs(trans);
  this.rows = this.getRows();
}
ParseShp.prototype.shpFuncs = function (tran) {
  let num = this.headers.shpCode;
  if (num > 20) {
    num -= 20;
  }
  if (!(num in shpFuncObj)) {
    throw new Error(`I don't know shp type "${num}"`);
  }
  this.parseFunc = this[shpFuncObj[num]];
  this.trans = tran;
};
ParseShp.prototype.parseCoord = function (data, offset, zOffset) {
  const coordinates = [data.getFloat64(offset, true), data.getFloat64(offset + 8, true)];
  if (zOffset !== undefined) {
    coordinates.push(data.getFloat64(zOffset, true));
  }
  return coordinates;
};
ParseShp.prototype.transformCoord = function (coordinates) {
  return this.trans ? this.trans.inverse(coordinates) : coordinates;
};
ParseShp.prototype.getShpCode = function () {
  return this.parseHeader().shpCode;
};
ParseShp.prototype.parseHeader = function () {
  const view = this.buffer;
  return {
    length: view.getInt32(6 << 2) << 1,
    version: view.getInt32(7 << 2, true),
    shpCode: view.getInt32(8 << 2, true),
    bbox: [
      view.getFloat64(9 << 2, true),
      view.getFloat64(11 << 2, true),
      view.getFloat64(13 << 2, true),
      view.getFloat64(15 << 2, true)
    ]
  };
};
ParseShp.prototype.getRows = function () {
  let offset = 100;
  const len = this.buffer.byteLength - 8;
  const out = [];
  let current;
  while (offset <= len) {
    current = this.getRow(offset);
    if (!current) {
      break;
    }
    offset += 8;
    offset += current.len;
    if (current.type) {
      out.push(this.parseFunc(current.data));
    } else {
      out.push(null);
    }
  }
  return out;
};
ParseShp.prototype.getRow = function (offset) {
  const id = this.buffer.getInt32(offset);
  const len = this.buffer.getInt32(offset + 4) << 1;
  if (len === 0) {
    return {
      id: id,
      len: len,
      type: 0
    };
  }

  if (offset + len + 8 > this.buffer.byteLength) {
    return;
  }
  return {
    id: id,
    len: len,
    data: new DataView(this.buffer.buffer, this.buffer.byteOffset + offset + 12, len - 4),
    type: this.buffer.getInt32(offset + 8, true)
  };
};
export default function (buffer, trans) {
  return new ParseShp(buffer, trans).rows;
};
