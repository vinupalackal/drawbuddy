// Separate from the protected drawing fixture. Coordinates are on a 4 x 3 grid.
export const flatTarget = Object.freeze({
  version: 'flat-v1',
  columns: 4,
  rows: 3,
  patches: [
    '#ffffff', '#000000', '#808080', '#ff0000',
    '#00ff00', '#0000ff', '#243d8f', '#d9def0',
    '#bd4492', '#17866d', '#e79839', '#0000ff',
  ],
  composite: {index: 11, color: '#ff0000', opacity: 0.5},
});

export function integerDeviceCrop(bounds, dpr, viewport) {
  if (!bounds || !Number.isFinite(dpr) || dpr <= 0) throw Error('Missing calibration geometry');
  const {x, y, width, height} = bounds;
  const edges = [x, y, x + width, y + height].map(value => value * dpr);
  if (edges.some(value => !Number.isFinite(value) || Math.abs(value - Math.round(value)) > 1e-6) ||
      width !== height || width <= 0 || x < 0 || y < 0 ||
      x + width > viewport[0] || y + height > viewport[1]) {
    throw Error('Calibration surface is not square, in bounds and device-pixel aligned');
  }
  return edges.map(Math.round);
}

export const safariOffsetProfile = 'safari-offset-v2';
export const safariOffsetY = 64;
export const calibrationSide = 512;
export const whiteTarget = {
  version: 'white-v1', columns: 1, rows: 1, patches: ['#ffffff'],
  composite: {index: 0, color: '#ffffff', opacity: 1},
};

export function calibrationCrop(bounds, dpr, viewport, offsetY) {
  const crop = integerDeviceCrop(bounds, dpr, viewport);
  if (bounds.x !== 0 || bounds.y !== offsetY || bounds.width !== calibrationSide) {
    throw Error('Unexpected calibration surface layout');
  }
  return crop;
}
