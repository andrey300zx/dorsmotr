import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  CloudUpload,
  Download,
  FileSpreadsheet,
  HardHat,
  Map as MapIcon,
  MapPin,
  Menu,
  Plus,
  Route,
  ScanLine,
  Sparkles,
  TriangleAlert,
  X,
} from 'lucide-react'
import { CityMap } from './Map'
import { colors, districts, download, km, money, plan, roads, states, sum, total, type Road } from './data'
import photo from './pothole.jpg'
import '@fontsource-variable/manrope'
import './ui.css'
const nav = [
  ['Карта дорог', MapIcon],
  ['Обследования', Route],
  ['Реестр дефектов', TriangleAlert],
  ['План ремонта', HardHat],
  ['Отчёты', ChartNoAxesCombined],
] as const
const titles = [
  'Карта обследований',
  ...nav.slice(1).map((a) => a[0]),
  'ИИ-ассистент',
  'О платформе',
  'Уведомления',
  'Новое обследование',
  'Карточка участка',
  'Заявка на пилот',
]
function Brand() {
  return (
    <div className="brand">
      <svg width="37" height="36" viewBox="0 0 42 38" fill="currentColor">
        <path d="M0 35 14 5Q15 3 17 3H19L11 35Z M42 35 28 5Q27 3 25 3H23L31 35Z M20 6H22L22.4 12H19.6Z M19.4 16H22.6L23.2 23H18.8Z M18.5 27H23.5L24 35H18Z" />
      </svg>
      Доросмотр
    </div>
  )
}
function AssistantArt() {
  return (
    <svg viewBox="0 0 220 92" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 25 }, (_, i) => (
        <path
          key={i}
          d={`M-8 ${35 + i * 2.7} C55 ${-5 + i * 4}, 79 ${112 - i * 1.6}, 147 ${44 + i * 2.8} S205 ${12 + i * 3}, 244 ${16 + i * 3.1}`}
          stroke="#ffce49"
          strokeWidth=".75"
          opacity={0.69 - i * 0.02}
          fill="none"
        />
      ))}
    </svg>
  )
}
function App() {
  const [page, show] = useState(0),
    [area, setArea] = useState(0),
    [menu, toggle] = useState(false),
    [full, wide] = useState(false)
  const [selected, select] = useState(roads[0]),
    [focus, locate] = useState<Road | null>(null)
  const [limit, budget] = useState(1800000),
    [filter, setFilter] = useState(-1),
    [read, mark] = useState(false)
  const [hours, setHours] = useState(40),
    [speedup, setSpeedup] = useState(25)
  const [answer, reply] = useState(0),
    [newName, name] = useState(''),
    [added, add] = useState<string[]>([]),
    [sent, submit] = useState(false)
  const [back, remember] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (e.key === 'Escape' && !dialog.current?.open) {
        toggle(false)
        wide(false)
      }
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const list = roads.filter((r) => !area || r.area === area)
  const damaged = list.filter((r) => r.status)
  const urgent = damaged.filter((r) => r.status === 2)
  const plans = plan(damaged, limit)
  const visible = (page === 2 ? damaged : list).filter((r) => filter < 0 || r.status === filter)
  function open(n: number) {
    toggle(false)
    show(n)
    setFilter(-1)
    reply(0)
    name('')
    submit(false)
    if (n === 7) mark(true)
  }
  function inspect(r: Road) {
    select(r)
    remember(page)
    open(9)
  }
  function see(r: Road) {
    setArea(r.area === area ? area : 0)
    locate({ ...r })
    open(0)
  }
  useEffect(() => {
    const d = dialog.current!
    if (page) {
      d.showModal()
      d.scrollTop = 0
    } else d.close()
  }, [page])
  const selector = (
    <label className="field">
      Район
      <select
        value={area}
        onChange={(e) => {
          setArea(+e.target.value)
          reply(0)
        }}
      >
        {districts.map((d, i) => (
          <option key={d} value={i}>
            {d}
          </option>
        ))}
      </select>
    </label>
  )
  const rows = (items: Road[]) => (
    <div className="rows">
      {items.map((r) => (
        <button key={r.id} onClick={() => inspect(r)}>
          <i className="dot" style={{ background: colors[r.status] }} />
          <span>
            {r.name} · №{r.id}
            <small>
              {districts[r.area]} р-н · {r.date}
            </small>
          </span>
          <span>
            {page === 1 ? km(r.km) : money(r.cost)}
            <small>{page === 1 ? states[r.status] : r.defect}</small>
          </span>
          <ChevronRight size={16} />
        </button>
      ))}
      {!items.length && <p>По этим условиям участков нет.</p>}
    </div>
  )
  const save = (items: Road[], title: string) => (
    <button className="secondary" disabled={!items.length} onClick={() => download(items, title)}>
      <Download size={17} /> Скачать CSV
    </button>
  )
  return (
    <div className={'shell ' + (full ? 'full ' : '') + (menu ? 'menu' : '')}>
      {menu && <button className="shade" aria-label="Закрыть меню" onClick={() => toggle(false)} />}
      <aside>
        <Brand />
        <nav>
          <h5>Рабочая область</h5>
          {nav.map(([title, Icon], i) => (
            <button key={i} className={i === 0 ? 'active' : ''} onClick={() => open(i)}>
              <Icon />
              {title}
              {i === 2 && <small>{damaged.length}</small>}
            </button>
          ))}
        </nav>
        <div className="spacer" />
        <button className="assistant" onClick={() => open(5)}>
          <span>
            <Sparkles size={20} />
            ИИ-ассистент
            <ArrowUpRight size={18} />
          </span>
          <AssistantArt />
        </button>
        <button className="help" onClick={() => open(6)}>
          <CircleHelp size={20} />О платформе
        </button>
        <div className="profile">
          <b>ИП</b>
          <div>
            Иван Петров<small>Инженер</small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <button className="burger" aria-label="Меню" onClick={() => toggle(true)}>
            <Menu />
          </button>
          <h1>{titles[0]}</h1>
          <div className="city">
            <MapPin size={18} />
            Самара
          </div>
          <div className="spacer" />
          <button className="demo" onClick={() => open(6)}>
            Демо
          </button>
          <button
            className={'bell ' + (read ? '' : 'unread')}
            aria-label="Уведомления"
            onClick={() => open(7)}
          >
            <Bell size={21} />
          </button>
          <button className="primary create" aria-label="Новое обследование" onClick={() => open(8)}>
            <Plus size={20} />
            <span>Новое обследование</span>
          </button>
        </header>
        <CityMap
          list={list}
          area={area}
          setArea={setArea}
          openRoad={inspect}
          focus={focus}
          full={full}
          toggle={() => wide(!full)}
        />
      </div>
      <dialog
        ref={dialog}
        onCancel={() => open(0)}
        aria-label={titles[page]}
        onClick={(e) => {
          if (e.target === dialog.current && e.clientX < dialog.current.getBoundingClientRect().left) open(0)
        }}
      >
        <div className="panelHeader">
          <div>
            <h5>Самара · Демоданные</h5>
            <h2>{titles[page]}</h2>
          </div>
          <button className="close" aria-label="Закрыть" onClick={() => open(0)}>
            <X />
          </button>
        </div>
        <div className="content" key={page}>
          {(page === 1 || page === 2) && (
            <>
              <div className="filters">
                {selector}
                <label className="field">
                  Состояние
                  <select value={filter} onChange={(e) => setFilter(+e.target.value)}>
                    <option value="-1">Все</option>
                    {states.map(
                      (s, i) =>
                        (page === 1 || i > 0) && (
                          <option key={i} value={i}>
                            {s}
                          </option>
                        ),
                    )}
                  </select>
                </label>
              </div>
              {page === 1 && (
                <>
                  <button className="primary" onClick={() => open(8)}>
                    <Plus />
                    Новое обследование
                  </button>
                  {added.map((a, i) => (
                    <p key={i}>Черновик · {a}</p>
                  ))}
                </>
              )}
              <div className="line">
                <b>Участки · {visible.length}</b>
                {save(visible, titles[page])}
              </div>
              {rows(visible)}
            </>
          )}
          {page === 3 && (
            <>
              {selector}
              <label className="field">
                Бюджет на ремонт, ₽
                <input
                  type="number"
                  step="50000"
                  min="0"
                  value={limit || ''}
                  placeholder="0"
                  onChange={(e) => budget(Math.max(0, Math.floor(+e.target.value)))}
                />
              </label>
              <p>
                Срочные работы входят в оба плана. Во втором добавляем остальные участки от меньшей стоимости
                к большей, пока хватает бюджета.
              </p>
              {[plans.urgent, plans.chosen].map((set, i) => (
                <div className="box" key={i}>
                  <h3>{i ? 'С учётом бюджета' : 'Только срочный ремонт'}</h3>
                  <div className="amount">{money(total(set))}</div>
                  <p className={total(set) > limit ? 'red' : ''}>
                    {total(set) > limit ? 'Дефицит' : 'Остаток'} · {money(Math.abs(limit - total(set)))}
                  </p>
                  <div className="line">
                    <span>Отложено · {damaged.length - set.length}</span>
                    {save(set, 'План ' + (i + 1))}
                  </div>
                  <details>
                    <summary>Состав работ · {set.length}</summary>
                    {rows(set)}
                  </details>
                </div>
              ))}
            </>
          )}
          {page === 4 && (
            <>
              {selector}
              <div className="box">
                <h3>Сводка за декабрь 2026</h3>
                <div className="amount">{km(sum(list.map((r) => r.km)))}</div>
                <p>Общая длина обследованных участков</p>
                {states.map((s, i) => (
                  <div key={s} className="line">
                    <span>
                      <i className="dot" style={{ background: colors[i] }} />
                      {s}
                    </span>
                    <b>{list.filter((r) => r.status === i).length}</b>
                  </div>
                ))}
                <div className="line">
                  Оценка ремонта<b>{money(total(list))}</b>
                </div>
              </div>
              {[
                [list, 'Обследования'],
                [damaged, 'Дефектная ведомость'],
              ].map(([items, title]) => (
                <div key={String(title)} className="line">
                  <span>
                    <FileSpreadsheet size={19} />
                    {String(title)}
                  </span>
                  {save(items as Road[], String(title))}
                </div>
              ))}
              <p>CSV открывается в Excel. Все объёмы и расценки условные.</p>
            </>
          )}
          {page === 5 && (
            <>
              {selector}
              <p>
                Демонстрация ответов по готовым вопросам. Расчёты выполняются в браузере без языковой модели.
              </p>
              {[
                'Что ремонтировать в первую очередь?',
                'Сколько стоит весь ремонт?',
                'Какая часть дорог без повреждений?',
              ].map((q, i) => (
                <button key={q} className="question" onClick={() => reply(i + 1)}>
                  {q}
                  <ArrowRight size={17} />
                </button>
              ))}
              {answer > 0 && (
                <div className="box">
                  <h3>
                    <Sparkles size={19} />
                    Доросмотр
                  </h3>
                  <p>
                    {answer === 1
                      ? 'Срочных участков — ' +
                        urgent.length +
                        '. Их ремонт обойдётся в ' +
                        money(total(urgent)) +
                        '.'
                      : answer === 2
                        ? 'Полный ремонт стоит ' +
                          money(total(list)) +
                          '. Из них на срочные работы потребуется ' +
                          money(total(urgent)) +
                          '.'
                        : 'Без повреждений — ' +
                          km(sum(list.filter((r) => !r.status).map((r) => r.km))) +
                          ' из ' +
                          km(sum(list.map((r) => r.km))) +
                          '.'}
                  </p>
                  {answer === 1 && rows(urgent)}
                  <button className="primary" onClick={() => open(3)}>
                    Сравнить планы
                    <ArrowRight size={17} />
                  </button>
                </div>
              )}
            </>
          )}
          {page === 6 && (
            <>
              <h3>Дорожный осмотр</h3>
              <p>
                Карта помогает дорожным службам и муниципалитетам перейти от видеозаписи к перечню работ и
                оценке затрат.
              </p>
              <div className="box">
                <h3>
                  <ScanLine />
                  Как попробовать
                </h3>
                <p>
                  Выберите район, нажмите на цветную линию и изучите карточку. В плане ремонта измените бюджет
                  и сравните варианты. В отчётах можно скачать ведомость.
                </p>
                <p>
                  В демо показана часть Самары. Трассы упрощены, замеры, привязка участков к районам и профиль
                  инженера условные. Анализ видео, ИИ и отправка заявок имитируются.
                </p>
              </div>
              <button className="secondary" onClick={() => inspect(roads[3])}>
                <ScanLine size={17} />
                Пример обнаружения выбоины
              </button>
              <div className="box">
                <h3>Оценка экономии времени</h3>
                <label className="field">
                  Ручная проверка, ч в месяц
                  <input
                    type="number"
                    min="0"
                    value={hours || ''}
                    onChange={(e) => setHours(Math.max(0, +e.target.value))}
                  />
                </label>
                <label className="field">
                  Ожидаемое сокращение времени · {speedup}%
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={speedup}
                    onChange={(e) => setSpeedup(+e.target.value)}
                  />
                </label>
                <div className="amount">{((hours * speedup) / 100).toLocaleString('ru-RU')} ч в месяц</div>
                <small>Расчёт по вашим допущениям. Эффект предстоит измерить на пилоте.</small>
              </div>
              <button className="primary" onClick={() => open(10)}>
                Запросить пилот
                <ArrowRight size={18} />
              </button>
              <p>
                Карта на основе данных{' '}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                  OpenStreetMap
                </a>{' '}
                и{' '}
                <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">
                  OpenFreeMap
                </a>
                .
              </p>
            </>
          )}
          {page === 7 && (
            <>
              <button className="question" onClick={() => open(1)}>
                <CalendarDays />
                Доступны обследования за декабрь
                <ChevronRight />
              </button>
              <button className="question" onClick={() => open(3)}>
                <ClipboardList />
                Срочных участков в выборке · {urgent.length}
                <ChevronRight />
              </button>
            </>
          )}
          {page === 8 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (newName.trim()) {
                  add([
                    newName.trim() +
                      ' · ' +
                      String(new FormData(e.currentTarget).get('date')).split('-').reverse().join('.'),
                    ...added,
                  ])
                  open(1)
                }
              }}
            >
              <p>
                Создайте тестовый черновик. Он останется в списке до перезагрузки. Файлы не отправляются,
                состояние карты не изменится.
              </p>
              <label className="field">
                Название маршрута
                <input
                  required
                  maxLength={70}
                  value={newName}
                  onChange={(e) => name(e.target.value)}
                  placeholder="Например, Московское шоссе"
                />
              </label>
              <label className="field">
                Дата проезда
                <input type="date" name="date" required defaultValue="2026-12-12" />
              </label>
              <label className="upload">
                <CloudUpload />
                Выбрать видео или таблицу
                <input
                  type="file"
                  accept="video/*,.csv,.xlsx"
                  onChange={(e) => {
                    if (!newName) name(e.target.files?.[0]?.name || '')
                  }}
                />
              </label>
              <button className="primary" disabled={!newName.trim()}>
                Создать черновик
              </button>
            </form>
          )}
          {page === 9 && (
            <>
              <div className="line">
                <h3>{selected.name}</h3>№{selected.id}
              </div>
              <span className="status">
                <i className="dot" style={{ background: colors[selected.status] }} />
                {states[selected.status]}
              </span>
              <p>
                {districts[selected.area]} район · {km(selected.km)} · {selected.date}
              </p>
              {selected.status > 0 && (
                <>
                  <figure>
                    <img src={photo} alt="Пример выбоины в асфальте" />
                    <div className="detection">
                      <span>Выбоина · демо</span>
                    </div>
                  </figure>
                  <small>
                    Пример распознавания · Фото{' '}
                    <a
                      href="https://commons.wikimedia.org/wiki/File:Pothole_in_an_asphalt_pavement.jpg"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Frankie Fouganthin
                    </a>{' '}
                    ·{' '}
                    <a
                      href="https://creativecommons.org/licenses/by-sa/4.0/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      CC BY-SA 4.0
                    </a>
                  </small>
                  <div className="box">
                    <h3>{selected.defect}</h3>
                    <p>
                      Ямочный ремонт · {selected.quantity} м² × {money(selected.price)}/м²
                    </p>
                    <div className="amount">{money(selected.cost)}</div>
                  </div>
                </>
              )}
              <div className="line">
                <button className="primary" onClick={() => see(selected)}>
                  <MapPin size={17} />
                  На карте
                </button>
                {back ? (
                  <button className="secondary" onClick={() => open(back)}>
                    Назад
                  </button>
                ) : (
                  <button className="secondary" onClick={() => open(selected.status ? 3 : 1)}>
                    {selected.status ? 'План ремонта' : 'Обследования'}
                  </button>
                )}
              </div>
            </>
          )}
          {page === 10 &&
            (sent ? (
              <h3>
                <Check />
                Демо завершено. Заявка не отправлена.
              </h3>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  submit(true)
                }}
              >
                <p>Проверка формы без отправки. Используйте вымышленные данные.</p>
                <label className="field">
                  Организация
                  <input required />
                </label>
                <label className="field">
                  Рабочая почта
                  <input type="email" placeholder="demo@example.org" required />
                </label>
                <button className="primary">Проверить заявку</button>
              </form>
            ))}
        </div>
      </dialog>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
