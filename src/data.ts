export const districts = [
  'Все районы',
  'Октябрьский',
  'Промышленный',
  'Советский',
  'Железнодорожный',
  'Ленинский',
  'Кировский',
  'Самарский',
]
export const states = ['Без повреждений', 'Умеренные повреждения', 'Срочный ремонт']
export const colors = ['#16b575', '#ff941c', '#f34547']
export const money = (n: number) => n.toLocaleString('ru-RU') + ' ₽'
export const km = (n: number) =>
  n.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' км'
export const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0)
export type Point = [number, number]
export const centers: Point[] = [
  [765, 507],
  [665, 486],
  [956, 322],
  [940, 544],
  [693, 686],
  [485, 587],
  [1145, 345],
  [386, 688],
]
// Each line starts with district, street, and a sequence of condition codes.
// A pipe separates the surveyed sections of one road.
const source: [number, string, string, string][] = [
  [
    1,
    'Ново-Садовая ул.',
    '0102',
    '518 556 553 531 582 512|627 473 648 458|665 446 684 445 699 446 713 427 727 418 742 395|775 357 813 327',
  ],
  [2, 'Ново-Садовая ул.', '010', '813 327 843 304 857 285|891 218|936 132'],
  [1, 'Московское шоссе', '0210', '588 572 683 567 701 561|735 538 778 497|795 481 812 453|843 372'],
  [2, 'Московское шоссе', '1020', '843 372 851 352 903 279|947 230 989 187|1039 136|1080 97'],
  [1, 'ул. Мичурина', '10', '550 600 588 572|708 479'],
  [1, 'просп. Масленникова', '21', '633 469 669 517|702 561'],
  [1, 'Революционная ул.', '0', '708 479 749 530'],
  [4, 'Революционная ул.', '10', '749 530 767 555 768 594|770 662'],
  [1, 'ул. Советской Армии', '01', '749 236 738 257 798 331|858 405'],
  [3, 'ул. Советской Армии', '020', '858 405 915 480 924 500|927 529 929 585|931 613 945 637'],
  [4, 'ул. Гагарина', '10', '682 571 697 590 705 596 768 594|820 591'],
  [3, 'ул. Гагарина', '012', '820 591 930 585|976 583|1025 580 1041 571'],
  [3, 'ул. Дыбенко', '0', '820 552 927 547 981 545 992 538'],
  [4, 'Аэродромная ул.', '20', '738 664 825 660|924 655'],
  [4, 'ул. Авроры', '010', '806 476 816 490 819 503 817 518 820 591|825 660 829 748|843 815'],
  [3, 'ул. Антонова-Овсеенко', '1', '821 505 842 506 979 498'],
  [2, 'ул. 22-го Партсъезда', '02', '879 356 940 434|988 499'],
  [3, 'ул. 22-го Партсъезда', '10', '988 499 1049 576|1082 625 1172 756'],
  [2, 'ул. Стара-Загора', '010', '859 406 957 332|980 315 994 278 1013 257|1027 247 1079 230'],
  [2, 'Ново-Вокзальная ул.', '120', '907 263 958 328|997 378|1095 508'],
  [6, 'просп. Кирова', '01020', '951 167 964 197 1003 254|1066 337|1142 437|1182 489 1212 533|1257 600'],
  [3, 'ул. Победы', '01', '976 581 1061 518|1147 451'],
  [6, 'ул. Победы', '0', '1147 451 1229 389'],
  [6, 'ул. Свободы', '10', '1097 458 1222 363|1239 330 1250 300'],
  [5, 'Волжский просп.', '01', '396 602 440 564 480 534|513 510 530 503'],
  [5, 'Полевая ул.', '2', '495 524 551 599'],
  [4, 'Владимирская ул.', '01', '555 597 593 650|603 664 613 687 623 701'],
  [5, 'Самарская ул.', '10', '518 556 456 603|437 645 426 672'],
  [7, 'ул. Куйбышева', '01', '396 602 383 634|334 757'],
  [5, 'Красноармейская ул.', '02', '383 634 473 670|521 690'],
  [4, 'Партизанская ул.', '0', '669 618 716 654 730 662 745 691 782 694 897 688'],
  [3, 'ул. Промышленности', '10', '749 793 839 748 891 695|945 637 995 582'],
  [2, 'Солнечная ул.', '0', '814 297 822 268 854 233 868 215 884 160 924 95'],
  [6, 'ул. Стара-Загора', '2', '1079 230 1163 168'],
]
export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
function section(id: number, area: number, name: string, status: number, path: Point[]) {
  const lengths = path.slice(1).map((p, i) => distance(p, path[i]))
  const length = sum(lengths)
  let half = length / 2,
    mid = path[0]
  for (let i = 0; i < lengths.length; i++) {
    if (half <= lengths[i]) {
      mid = path[i].map((v, j) => v + ((path[i + 1][j] - v) * half) / lengths[i]) as Point
      break
    }
    half -= lengths[i]
  }
  const quantity = status ? (status === 2 ? 18 : 6) + ((id * 7) % 17) : 0
  const price = status === 2 ? 4800 : 2400
  return {
    id,
    area,
    name,
    status,
    path,
    mid,
    km: length * 0.01465,
    quantity,
    cost: quantity * price,
    price,
    date: String(12 - (id % 10)).padStart(2, '0') + '.12.2026',
    defect: ['Без дефектов', 'Мелкие выбоины', 'Глубокие выбоины'][status],
  }
}
export type Road = ReturnType<typeof section>
export const roads: Road[] = []
for (const [area, name, codes, shape] of source) {
  let last: Point | undefined
  shape.split('|').forEach((part, i) => {
    const values = part.split(' ').map(Number)
    const path: Point[] = last ? [last] : []
    for (let j = 0; j < values.length; j += 2) path.push([values[j], values[j + 1]])
    roads.push(section(roads.length + 1, area, name, +codes[i], path))
    last = path.at(-1)
  })
}
export const total = (list: Road[]) => sum(list.map((r) => r.cost))
export function plan(list: Road[], limit: number) {
  const urgent = list.filter((r) => r.status === 2)
  const chosen = [...urgent]
  const optional = list.filter((r) => r.status === 1).sort((a, b) => a.cost - b.cost)
  for (const road of optional) if (total(chosen) + road.cost <= limit) chosen.push(road)
  return { urgent, chosen }
}
export function download(list: Road[], title: string) {
  const header = 'Участок;Район;Улица;Дата;Длина (км);Состояние;Дефект;Площадь (м²);Цена (руб/м²);Сумма (руб)'
  const rows = list.map((r) =>
    [
      r.id,
      districts[r.area],
      r.name,
      r.date,
      r.km.toFixed(2).replace('.', ','),
      states[r.status],
      r.defect,
      r.quantity,
      r.price,
      r.cost,
    ].join(';'),
  )
  const url = URL.createObjectURL(
    new Blob(['\ufeff' + [header, ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'Демо — ' + title + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
