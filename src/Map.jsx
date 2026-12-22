import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Plus, Minus, Footprints, FlaskConical, Star, Scan, ChevronRight, X } from 'lucide-react'
import { addBase } from './cartography'
import { center } from './data'
export const GoldStar = ({ size = 17 }) => (
  <Star size={size} color="#eca409" fill="#ffbc21" strokeWidth={1.6} />
)
export const Steps = ({ size = 18 }) => <Footprints size={size} color="#2877dc" strokeWidth={2.25} />
export const Flask = ({ size = 18 }) => <FlaskConical size={size} color="#8454d9" strokeWidth={2.25} />
function Pin({ place: p }) {
  return (
    <div className={'pin ' + (p.lab ? 'purple' : '')}>
      <div>{p.lab ? <FlaskConical size={19} strokeWidth={2.5} /> : <Plus size={23} strokeWidth={4.5} />}</div>
      {!!(p.same || p.walk) && <i>{p.same ? <GoldStar size={15} /> : <Steps size={14} />}</i>}
    </div>
  )
}
export function MapView({ places, open, hover, single, visible, showList, filtersKey }) {
  const element = useRef(null),
    mapRef = useRef(),
    pins = useRef(new Map())
  const [picked, pick] = useState(null)
  const [zoom, setZoom] = useState(13.5)
  function reset() {
    const map = mapRef.current
    if (!map) return
    pick(null)
    if (places.length === 1) map.setView(places[0].coords, 14.5, { animate: false })
    else if (places.length && (filtersKey || single))
      map.fitBounds(
        places.map((p) => p.coords),
        { maxZoom: 14, padding: [54, 78], animate: false },
      )
    else map.setView(center, single ? 13 : 13.5, { animate: false })
  }
  useEffect(() => {
    const map = L.map(element.current, {
      attributionControl: false,
      zoomControl: false,
      zoomSnap: 0.25,
      zoomDelta: 0.75,
      minZoom: 12.75,
      maxZoom: 16,
      maxBoundsViscosity: 1,
      fadeAnimation: false,
    })
    mapRef.current = map
    map.setView(center, 13.5)
    L.control.attribution({ prefix: false }).addTo(map)
    addBase(map)
    map.on('click', () => pick(null))
    map.on('zoomend', () => setZoom(map.getZoom()))
    const size = new ResizeObserver(() => map.invalidateSize({ animate: false }))
    size.observe(element.current)
    return () => {
      size.disconnect()
      map.remove()
    }
  }, [])
  useEffect(() => {
    if (visible) {
      mapRef.current.invalidateSize({ animate: false })
      reset()
    }
  }, [filtersKey, visible, single])
  useEffect(() => {
    const entries = pins.current
    const map = mapRef.current
    for (const p of places) {
      const host = document.createElement('div')
      const root = createRoot(host)
      root.render(<Pin place={p} />)
      const icon = L.divIcon({
        html: host,
        className: 'pin-anchor',
        iconSize: [40, 45],
        iconAnchor: [20, 43],
      })
      const marker = L.marker(p.coords, { icon, title: p.name, keyboard: true, autoPanOnFocus: false }).addTo(
        map,
      )
      marker.on('click', () => {
        pick(p)
        const pt = map.latLngToContainerPoint(p.coords)
        const { x, y } = map.getSize()
        const clamped = (v, min, max) => Math.min(max, Math.max(min, v))
        map.panBy([pt.x - clamped(pt.x, 60, x - 60), pt.y - clamped(pt.y, 90, y - 165)])
      })
      const elem = marker.getElement()
      elem.setAttribute('aria-label', p.name)
      elem.onkeydown = (e) => {
        if (e.key === ' ') {
          e.preventDefault()
          marker.fire('click')
        }
      }
      entries.set(p.id, { marker, root })
    }
    return () => {
      for (const { marker, root } of entries.values()) {
        marker.remove()
        queueMicrotask(() => root.unmount())
      }
      entries.clear()
    }
  }, [places])
  useEffect(() => {
    for (const [id, { marker }] of pins.current) {
      const on = (hover ?? picked?.id) === id
      marker.getElement().classList.toggle('highlight', on)
      marker.setZIndexOffset(on ? 1200 : 0)
    }
  }, [hover, picked, places])
  return (
    <section className="map" aria-label="Mapa de centros" hidden={!visible}>
      <div ref={element} className="tiles" />
      <aside className="map-controls">
        <button className="float" aria-label="Centrar mapa" title="Centrar mapa" onClick={reset}>
          <Scan />
        </button>
        <div className="float">
          <button aria-label="Acercar" disabled={zoom >= 16} onClick={() => mapRef.current.zoomIn()}>
            <Plus />
          </button>
          <button aria-label="Alejar" disabled={zoom <= 12.75} onClick={() => mapRef.current.zoomOut()}>
            <Minus />
          </button>
        </div>
      </aside>
      {picked && places.includes(picked) ? (
        <div className="map-preview float">
          <button className="preview-link" onClick={() => open(picked)}>
            <img alt="" src={picked.img} />
            <span>
              <b>{picked.name}</b>
              <small>{picked.address}</small>
              <strong>
                Ver ficha <ChevronRight size={14} />
              </strong>
            </span>
          </button>
          <button className="icon" aria-label="Cerrar vista previa" onClick={() => pick(null)}>
            <X size={18} />
          </button>
        </div>
      ) : (
        <div className="legend float">
          <span>
            <b>
              <Plus size={15} strokeWidth={4} />
            </b>
            Centro médico
          </span>
          <span>
            <b>
              <FlaskConical size={13} strokeWidth={2.5} />
            </b>
            Laboratorio
          </span>
          <span>
            <GoldStar />
            Misma visita
          </span>
          <span>
            <Steps />
            Sin cita
          </span>
        </div>
      )}
      {single && !picked && (
        <button className="mobile-count float" onClick={showList}>
          Ver {places.length} {places.length === 1 ? 'centro' : 'centros'} <ChevronRight size={16} />
        </button>
      )}
    </section>
  )
}
