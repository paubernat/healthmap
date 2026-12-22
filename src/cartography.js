import L from 'leaflet'
import { VectorTile } from '@mapbox/vector-tile'
import { PbfReader } from 'pbf'

// Draw the bundled OpenFreeMap extract in Canvas so the demo also works without WebGL.
const tiles = new Map()
function load(x, y) {
  const url = '/map/' + x + '-' + y + '.pbf'
  if (!tiles.has(url))
    tiles.set(
      url,
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((b) => new VectorTile(new PbfReader(new Uint8Array(b))).layers),
    )
  return tiles.get(url)
}
const widths = {
  motorway: 5.7,
  trunk: 5.5,
  primary: 4.7,
  secondary: 3.5,
  tertiary: 2.9,
  minor: 1.55,
  service: 0.7,
  rail: 1.1,
  path: 0.65,
  track: 0.65,
}
function render(canvas, layers, { x, y, z }) {
  const c = canvas.getContext('2d')
  const scale = 2 ** (z - 13)
  c.scale(canvas.width / 256, canvas.width / 256)
  c.translate(-256 * (x % scale), -256 * (y % scale))
  c.lineCap = c.lineJoin = 'round'
  const draw = (name, color, road = false) => {
    const l = layers[name]
    if (!l) return
    const ratio = (scale * 256) / l.extent
    const groups = {}
    for (let i = 0; i < l.length; i++) {
      const f = l.feature(i)
      const key = f.properties.class
      const shade = road ? widths[key] && key : typeof color === 'string' ? color : color[key]
      if (!shade) continue
      const bounds = f.bbox()
      if (
        bounds[0] * ratio > 256 * (1 + (x % scale)) + 8 ||
        bounds[1] * ratio > 256 * (1 + (y % scale)) + 8 ||
        bounds[2] * ratio < 256 * (x % scale) - 8 ||
        bounds[3] * ratio < 256 * (y % scale) - 8
      )
        continue
      const path = (groups[shade] ??= new Path2D())
      for (const line of f.loadGeometry()) {
        for (const [j, p] of line.entries()) path[j ? 'lineTo' : 'moveTo'](p.x * ratio, p.y * ratio)
        if (f.type === 3) path.closePath()
      }
    }
    for (const [k, path] of Object.entries(groups)) {
      if (!road && name !== 'waterway') {
        c.fillStyle = k
        c.fill(path)
        continue
      }
      if (name === 'waterway') {
        c.lineWidth = 2.8 * scale
        c.strokeStyle = k
        c.stroke(path)
        continue
      }
      const w = widths[k] * scale ** 0.7
      c.lineWidth = w + (w >= 2.8 ? 0.95 : 0.35)
      c.strokeStyle = k === 'rail' ? '#d7d6d4' : w >= 2.8 ? '#d8d6d2' : '#e6e5e3'
      c.stroke(path)
    }
    if (road)
      for (const [k, path] of Object.entries(groups)) {
        c.lineWidth = widths[k] * scale ** 0.7
        c.strokeStyle = k === 'rail' ? '#d9d7d4' : k === 'motorway' || k === 'trunk' ? '#fff5ce' : '#fff'
        c.stroke(path)
      }
  }
  draw('landuse', {
    hospital: '#eee2e4',
    school: '#e9e6e1',
    railway: '#e4e3e1',
    university: '#e8e4de',
    pitch: '#c5e5c1',
    cemetery: '#d2e7cb',
    zoo: '#c6e8be',
  })
  draw('landcover', { wood: '#afdcae', grass: '#c3e6ba', farmland: '#d9e8cb' })
  draw('water', '#9cd4ee')
  draw('waterway', { river: '#9cd4ee', canal: '#9cd4ee' })
  draw('transportation', null, true)
}
const localGrid = L.GridLayer.extend({
  createTile(coords, done) {
    const t = document.createElement('canvas')
    t.width = t.height = 512
    const scale = 2 ** (coords.z - 13)
    load(Math.floor(coords.x / scale), Math.floor(coords.y / scale))
      .then((layers) => {
        render(t, layers, coords)
        done(null, t)
      })
      .catch((err) => done(err, t))
    return t
  },
})
// Labels positioned independently to prevent collisions at tile boundaries.
const labels = [
  ['Madrid', 40.4168, -3.7038, 'city'],
  ['Chamberí', 40.436, -3.7106],
  ['Salamanca', 40.4276, -3.6829],
  ['Retiro', 40.4079, -3.6769],
  ['Arganzuela', 40.4008, -3.6999],
  ['Tetuán', 40.459, -3.7009],
  ['Chamartín', 40.455, -3.6765],
  ['Moncloa', 40.438, -3.7264],
  ['Latina', 40.399, -3.744],
  ['Carabanchel', 40.383, -3.7304],
  ['Usera', 40.382, -3.7015],
  ['Moratalaz', 40.405, -3.644],
  ['Ciudad Lineal', 40.441, -3.647],
  ['Puente de Vallecas', 40.39, -3.657],
  ['Parque del Retiro', 40.415, -3.684, 'park'],
  ['Casa de Campo', 40.423, -3.751, 'park'],
  ['Parque del Oeste', 40.432, -3.729, 'park'],
  ['Madrid Río', 40.395, -3.711, 'park'],
  ['El Viso', 40.443, -3.684, 'small'],
  ['Malasaña', 40.426, -3.708, 'small'],
  ['Chueca', 40.423, -3.696, 'small'],
  ['La Latina', 40.411, -3.711, 'small'],
  ['Lavapiés', 40.408, -3.701, 'small'],
  ['Atocha', 40.4069, -3.69, 'small'],
  ['Goya', 40.423, -3.675, 'small'],
  ['Ventas', 40.43, -3.657, 'small'],
  ['Argüelles', 40.429, -3.72, 'small'],
  ['Delicias', 40.397, -3.69, 'small'],
  ['Legazpi', 40.391, -3.695, 'small'],
  ['Pacífico', 40.403, -3.671, 'small'],
  ['Ibiza', 40.418, -3.673, 'small'],
  ['Prosperidad', 40.443, -3.67, 'small'],
  ['Cuatro Caminos', 40.448, -3.704, 'small'],
  ['Universidad', 40.448, -3.732, 'small'],
  ['Puerta del Ángel', 40.411, -3.734, 'small'],
  ['Príncipe Pío', 40.421, -3.722, 'small'],
  ['Estrella', 40.413, -3.661, 'small'],
  ['Aluche', 40.39, -3.76, 'small'],
  ['M-30', 40.417, -3.658, 'route'],
  ['M-30', 40.39, -3.678, 'route'],
  ['A-5', 40.407, -3.743, 'route'],
  ['A-6', 40.451, -3.742, 'route'],
  ['A-2', 40.443, -3.658, 'route'],
  ['P.º de la Castellana', 40.439, -3.691, 'road', -69],
  ['C. de Alcalá', 40.4214, -3.683, 'road', -16],
  ['Gran Vía', 40.4208, -3.7055, 'road', -12],
  ['C. de Atocha', 40.4126, -3.699, 'road', 32],
  ['P.º de las Delicias', 40.4015, -3.6939, 'road', 73],
  ['C. de Bravo Murillo', 40.443, -3.704, 'road', -84],
  ['C. de Francisco Silvela', 40.434, -3.673, 'road', -47],
  ['Av. de América', 40.44, -3.667, 'road', -26],
  ['C. de O’Donnell', 40.421, -3.667, 'road', 1],
  ['C. de la Princesa', 40.43, -3.715, 'road', -47],
  ['C. de Segovia', 40.414, -3.718, 'road', -8],
  ['C. de Embajadores', 40.402, -3.703, 'road', 58],
  ['P.º de la Chopera', 40.394, -3.701, 'road', 31],
  ['C. de Toledo', 40.405, -3.709, 'road', 69],
  ['Av. de la Ciudad de Barcelona', 40.404, -3.679, 'road', 34],
  ['C. de Serrano', 40.432, -3.687, 'road', -80],
]
export function addBase(map) {
  const bounds = L.latLngBounds(
    map.unproject([4009 * 256, 3086 * 256], 13),
    map.unproject([4015 * 256, 3092 * 256], 13),
  )
  map.setMaxBounds(bounds)
  new localGrid({
    minNativeZoom: 13,
    maxNativeZoom: 16,
    keepBuffer: 1,
    bounds,
    attribution:
      '<a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a>',
  }).addTo(map)
  const pane = map.createPane('text')
  pane.style.zIndex = 410
  pane.style.pointerEvents = 'none'
  const resize = () => {
    pane.className =
      'leaflet-pane leaflet-text-pane ' + (map.getZoom() < 13.3 ? 'less' : map.getZoom() >= 14 ? 'more' : '')
  }
  resize()
  map.on('zoomend', resize)
  for (const [label, lat, lng, kind = 'district', deg = 0] of labels) {
    const icon = L.divIcon({
      className: 'place ' + kind,
      iconSize: [0, 0],
      html: '<span style="transform:translate(-50%,-50%) rotate(' + deg + 'deg)">' + label + '</span>',
    })
    L.marker([lat, lng], { icon, pane: 'text', interactive: false, keyboard: false }).addTo(map)
  }
}
