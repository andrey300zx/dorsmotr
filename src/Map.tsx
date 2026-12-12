import React, { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronUp,
  CornerDownLeft,
  Layers,
  LocateFixed,
  Maximize,
  Minimize,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
  X,
  TriangleAlert,
} from 'lucide-react'
import base from './samara.webp'
import borders from './districts.json'
import { centers, colors, districts, km, roads, states, sum, distance, type Road, type Point } from './data'
const streets: [number, number, number, string][] = [
  [662, 433, -5, 'Ново-Садовая ул.'],
  [655, 586, -4, 'Московское ш.'],
  [974, 202, -44, 'Московское ш.'],
  [756, 624, 88, 'Революционная ул.'],
  [865, 578, -2, 'ул. Гагарина'],
  [885, 644, -2, 'Аэродромная ул.'],
  [1001, 443, 53, 'Ново-Вокзальная ул.'],
  [1102, 471, -37, 'ул. Победы'],
  [1017, 229, -19, 'ул. Стара-Загора'],
  [1104, 360, 52, 'просп. Кирова'],
  [886, 492, -2, 'ул. Антонова-Овсеенко'],
  [803, 642, 88, 'ул. Авроры'],
  [856, 735, -48, 'ул. Промышленности'],
  [557, 562, -38, 'просп. Ленина'],
  [468, 622, -37, 'Самарская ул.'],
  [365, 678, -68, 'ул. Куйбышева'],
  [811, 345, -47, 'Ново-Садовая ул.'],
  [940, 401, -37, 'просп. Карла Маркса'],
  [609, 670, 52, 'Владимирская ул.'],
  [750, 291, 50, 'ул. Советской Армии'],
  [1130, 317, -37, 'Ставропольская ул.'],
  [938, 547, 87, 'ул. Советской Армии'],
  [756, 708, -2, 'Партизанская ул.'],
  [442, 546, -36, 'Волжский просп.'],
  [1190, 513, 50, 'просп. Кирова'],
]
const labels: Point[] = [
  [0, 0],
  [685, 474],
  [963, 307],
  [877, 527],
  [699, 688],
  [490, 596],
  [1166, 319],
  [378, 705],
]
const markers = [4, 9, 16, 26, 34, 48, 53, 70, 12]
const path = borders.map((line) => 'M' + line.join(' ')).join('')
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))
type Props = {
  area: number
  setArea: (n: number) => void
  list: Road[]
  openRoad: (r: Road) => void
  focus: Road | null
  full: boolean
  toggle: () => void
}
export function CityMap({ area, setArea, list, openRoad, focus, full, toggle }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const [size, resize] = useState<Point>([1000, 800])
  const [w, h] = size
  const [center, move] = useState(centers[0])
  const [zoom, scale] = useState(1)
  const [popup, show] = useState('')
  const [query, search] = useState('')
  const [enabled, enable] = useState([true, true, true])
  const [layers, setLayers] = useState([true, true, true])
  const [pin, setPin] = useState<Road>()
  const [hover, highlight] = useState<Road>()
  const [legend, expand] = useState(window.innerWidth > 700)
  const input = useRef<HTMLInputElement>(null)
  const mobile = w < 680
  const z0 = Math.max(w / 1400, h / 1000, Math.min(w / 762, h / 520), mobile ? h / 585 : 0)
  const z = z0 * zoom
  const cx = clamp(center[0], w / 2 / z, 1400 - w / 2 / z),
    cy = clamp(center[1], h / 2 / z, 1000 - h / 2 / z)
  const left = w / 2 - cx * z,
    top = h / 2 - cy * z
  const results = roads.filter(
    (r) => r.name.toLowerCase().includes(query.trim().toLowerCase()) || r.id.toString() === query.trim(),
  )
  const toggleMenu = (key: string) => show(popup === key ? '' : key)
  function reset() {
    highlight(undefined)
    setPin(undefined)
    move(centers[area])
    scale(area ? 1.55 : 1)
  }
  function choose(a: number) {
    highlight(undefined)
    setPin(undefined)
    setArea(a)
    show('')
    search('')
    enable([true, true, true])
    move(centers[a])
    scale(a ? 1.55 : 1)
  }
  useEffect(() => {
    reset()
    enable([true, true, true])
  }, [area])
  useEffect(() => {
    if (focus) {
      setPin(focus)
      move(focus.mid)
      scale(2)
      enable([true, true, true])
      show('')
    }
  }, [focus])
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => resize([e.contentRect.width, e.contentRect.height]))
    observer.observe(frame.current!)
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        show('')
        input.current?.blur()
      }
      if (e.key === '/' && !document.querySelector('dialog[open]') && e.target !== input.current) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      observer.disconnect()
      window.removeEventListener('keydown', key)
    }
  }, [])
  const pointers = useRef(new Map<number, Point>())
  const start = useRef<Point>([0, 0])
  const moved = useRef(false)
  function zoomBy(factor: number, x = 0, y = 0) {
    const next = clamp(zoom * factor, Math.max(w / 1400, h / 1000) / z0, Math.max(3, 5 / z0))
    move([cx + x * (1 / z - 1 / (next * z0)), cy + y * (1 / z - 1 / (next * z0))])
    scale(next)
  }
  function drag(e: React.PointerEvent) {
    const all = pointers.current,
      p = all.get(e.pointerId)
    if (!p) return
    const next: Point = [e.clientX, e.clientY]
    if (distance(next, start.current) > 4 || all.size > 1) moved.current = true
    if (!moved.current) return
    setPin(undefined)
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId)
    if (all.size === 1) move([cx - (next[0] - p[0]) / z, cy - (next[1] - p[1]) / z])
    else {
      const other = Array.from(all.values()).find((v) => v !== p)!
      zoomBy(distance(next, other) / Math.max(1, distance(p, other)))
    }
    all.set(e.pointerId, next)
  }
  function go(r: Road) {
    input.current?.blur()
    show('')
    search('')
    openRoad(r)
    highlight(undefined)
  }
  const lengths = states.map((_, i) => sum(list.filter((r) => r.status === i).map((r) => r.km)))
  const total = sum(lengths)
  const visible = list.filter((r) => enabled[r.status])
  const labelScale = clamp(z / 1.65, 0.78, 1.15)
  const spot = (p: Point) => ({ left: left + p[0] * z, top: top + p[1] * z })
  return (
    <main className="map" ref={frame} aria-label="Карта дорог Самары">
      <div
        className="surface"
        onPointerDown={(e) => {
          if (!(e.target as Element).closest('button')) setPin(undefined)
          show('')
          input.current?.blur()
          start.current = [e.clientX, e.clientY]
          pointers.current.set(e.pointerId, start.current)
          moved.current = false
        }}
        onPointerMove={drag}
        onPointerUp={(e) => pointers.current.delete(e.pointerId)}
        onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
        onPointerLeave={(e) => {
          pointers.current.delete(e.pointerId)
          highlight(undefined)
        }}
        onClickCapture={(e) => {
          if (moved.current && e.detail) e.stopPropagation()
        }}
        onWheel={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          zoomBy(
            Math.exp(clamp(-e.deltaY * 0.0018, -0.4, 0.4)),
            e.clientX - box.left - w / 2,
            e.clientY - box.top - h / 2,
          )
        }}
      >
        <img
          className="base"
          src={base}
          draggable={false}
          alt=""
          style={{ left, top, width: z * 1400, height: z * 1000 }}
        />
        <svg className="drawing" width={w} height={h}>
          <g
            transform={`translate(${left} ${top}) scale(${z})`}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {layers[0] && (
              <path
                d={path}
                stroke="#58687c"
                strokeOpacity=".82"
                strokeDasharray="7 6"
                strokeWidth="2.1"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {[0, 1, 2].map((pass) =>
              visible.map((r) => (
                <polyline
                  key={pass + '-' + r.id}
                  points={r.path.join(' ')}
                  className={pass === 2 ? 'target' : ''}
                  stroke={['white', colors[r.status], 'transparent'][pass]}
                  strokeWidth={[8.5, 5.5, 19][pass] + (hover === r ? 2 : 0)}
                  vectorEffect="non-scaling-stroke"
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse' && !e.buttons) highlight(r)
                  }}
                  onPointerLeave={() => highlight(undefined)}
                  onClick={() => go(r)}
                />
              )),
            )}
          </g>
        </svg>
        <div className="labels" style={{ fontSize: labelScale * 14 }}>
          {layers[1] &&
            streets.map(
              ([x, y, a, n], i) =>
                (z > 1.3 || i % 3 === 0) && (
                  <span
                    key={i}
                    style={{ ...spot([x, y]), transform: `translate(-50%,-50%) rotate(${a}deg)` }}
                  >
                    {n}
                  </span>
                ),
            )}
          {layers[0] &&
            labels.map((p, i) => {
              const at = spot(p)
              if (!i || at.left < 0 || at.left > w || at.top < 0 || at.top > h) return null
              if (legend && at.left < (w < 970 ? 375 : 410) && at.top > h - 275 && area !== i) return null
              return (
                <button
                  aria-pressed={area === i}
                  key={i}
                  className={area === i ? 'current' : ''}
                  onClick={() => choose(area === i ? 0 : i)}
                  style={at}
                >
                  {districts[i]}
                  <small>район</small>
                </button>
              )
            })}
          <em style={spot([534, 368])}>Волга</em>
          <em style={spot([735, 846])}>Самара</em>
          {layers[1] && (
            <>
              <strong style={spot([559, 620])}>Самара</strong>
              <i style={spot([772, 467])}>
                Парк
                <br />
                Гагарина
              </i>
            </>
          )}
        </div>
        {layers[2] &&
          visible
            .filter(
              (r) =>
                r.status &&
                markers.includes(r.id) &&
                !(r.id === 16 && legend && spot(r.mid).left < 355 && spot(r.mid).top > h - 270),
            )
            .map((r) => (
              <button
                className="marker"
                style={{ ...spot(r.mid), background: colors[r.status] }}
                key={r.id}
                onClick={() => go(r)}
                onMouseEnter={() => highlight(r)}
                onMouseLeave={() => highlight(undefined)}
                aria-label={r.name + ' · ' + states[r.status]}
              >
                <TriangleAlert size={18} strokeWidth={2.5} />
              </button>
            ))}
        {pin && enabled[pin.status] && (
          <button className="selected" onClick={() => go(pin)} style={spot(pin.mid)}>
            {pin.name} · №{pin.id}
          </button>
        )}
        {hover && !pin && (
          <div
            className="hint"
            style={{
              left: clamp(left + hover.mid[0] * z, 115, w - 115),
              top: Math.max(140, top + hover.mid[1] * z),
            }}
          >
            {hover.name} · {km(hover.km)}
            <small>{states[hover.status]}</small>
          </div>
        )}
      </div>
      {popup && <div className="outside" onClick={() => show('')} />}
      <div className="tools">
        <div className="find pop">
          <Search size={20} />
          <input
            ref={input}
            placeholder="Поиск по улице или участку"
            value={query}
            onFocus={() => show('find')}
            onClick={() => show('find')}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results.length) {
                e.preventDefault()
                go(results[0])
              }
            }}
          />
          {query ? (
            <button aria-label="Очистить" onClick={() => search('')}>
              <X size={17} />
            </button>
          ) : (
            <kbd>/</kbd>
          )}
          {popup === 'find' && (
            <div className="drop">
              <h5>{query ? 'Результаты' : 'Обследованные участки'}</h5>
              {results.map((r) => (
                <button key={r.id} onClick={() => go(r)}>
                  <i className="dot" style={{ background: colors[r.status] }} />
                  <span>
                    {r.name} · №{r.id}
                    <small>{districts[r.area]} район</small>
                  </span>
                  <CornerDownLeft size={15} />
                </button>
              ))}
              {!results.length && <p>Нет участков по этому запросу</p>}
            </div>
          )}
        </div>
        <div className="pop areas">
          <button className="tool" aria-label="Выбрать район" onClick={() => toggleMenu('area')}>
            <SlidersHorizontal size={18} />
            <span>{districts[area]}</span>
            <ChevronDown size={16} />
          </button>
          {popup === 'area' && (
            <div className="drop">
              {districts.map((d, i) => (
                <button key={i} onClick={() => choose(i)}>
                  {d}
                  {area === i && <Check size={17} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="pop layers">
          <button className="tool" aria-label="Слои" onClick={() => toggleMenu('layers')}>
            <Layers size={19} />
            <span>Слои</span>
          </button>
          {popup === 'layers' && (
            <div className="drop">
              {['Границы районов', 'Названия улиц', 'Метки дефектов'].map((d, i) => (
                <button key={i} onClick={() => setLayers(layers.map((v, j) => (j === i ? !v : v)))}>
                  {d}
                  <span className={'switch ' + (layers[i] ? 'on' : '')} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {mobile && area > 0 && (
        <button className="picked" onClick={() => choose(0)}>
          {districts[area]} <X size={15} />
        </button>
      )}
      <div className="controls">
        <button
          aria-label="На весь экран"
          title={full ? 'Свернуть карту' : 'Развернуть карту'}
          onClick={toggle}
        >
          {full ? <Minimize /> : <Maximize />}
        </button>
        <div>
          <button title="Приблизить" onClick={() => zoomBy(1.3)}>
            <Plus />
          </button>
          <button title="Отдалить" onClick={() => zoomBy(1 / 1.3)}>
            <Minus />
          </button>
        </div>
        <button title="К центру карты" onClick={reset}>
          <LocateFixed />
        </button>
      </div>
      <section className={'legend ' + (legend ? '' : 'mini')}>
        <button className="legendTitle" onClick={() => expand(!legend)}>
          Состояние дорог{legend ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
        </button>
        {legend && (
          <>
            <div className="summary">
              <b>{km(total)}</b> обследовано
            </div>
            <div className="bar">
              {lengths.map(
                (v, i) =>
                  v > 0 && (
                    <span
                      key={i}
                      style={{ background: colors[i], flex: v, opacity: enabled[i] ? 1 : 0.24 }}
                    />
                  ),
              )}
            </div>
            {states.map((s, i) => (
              <button
                className="key"
                key={s}
                aria-pressed={enabled[i]}
                title="Показать или скрыть на карте"
                onClick={() => {
                  enable(enabled.map((v, j) => (i === j ? !v : v)))
                  highlight(undefined)
                }}
              >
                <i style={{ background: colors[i] }} />
                {s}
                <b>{km(lengths[i])}</b>
              </button>
            ))}
          </>
        )}
      </section>
      <div className="credit">
        <span style={{ width: (1000 * z) / 14.65 > 145 ? (500 * z) / 14.65 : (1000 * z) / 14.65 }}>
          {(1000 * z) / 14.65 > 145 ? '500 м' : '1 км'}
        </span>
        <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">
          © OpenStreetMap
        </a>{' '}
        ·{' '}
        <a target="_blank" rel="noreferrer" href="https://openfreemap.org/">
          OpenFreeMap
        </a>{' '}
        ©{' '}
        <a target="_blank" rel="noreferrer" href="https://openmaptiles.org/">
          OpenMapTiles
        </a>
      </div>
    </main>
  )
}
