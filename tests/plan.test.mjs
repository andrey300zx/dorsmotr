import { test } from 'node:test'
import assert from 'node:assert/strict'
import { roads, states, plan, total, districts } from '../src/data.ts'

test('Все участки имеют уникальный код, геометрию, район и состояние', () => {
  assert.equal(roads.length, new Set(roads.map((r) => r.id)).size)
  for (const road of roads) {
    assert.ok(districts[road.area] && states[road.status])
    assert.ok(road.path.length > 1 && road.km > 0 && road.mid.every(Number.isFinite))
    assert.equal(road.cost, road.quantity * road.price)
    assert.equal(road.status === 0, road.cost === 0)
  }
})
test('Срочные работы сохраняются независимо от бюджета, остальные учитывают лимит', () => {
  districts.forEach((_, i) => {
    const items = roads.filter((r) => r.status && (!i || r.area === i))
    const required = items.filter((r) => r.status === 2)
    for (const cap of [0, total(required), 1800000, total(items)]) {
      const { urgent, chosen } = plan(items, cap)
      assert.deepEqual(required, urgent)
      assert.ok(required.every((r) => chosen.includes(r)))
      assert.ok(total(chosen) <= Math.max(cap, total(required)))
      if (cap >= total(items)) assert.equal(chosen.length, items.length)
    }
  })
})
