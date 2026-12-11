import assert from 'node:assert/strict'
import test from 'node:test'
import { formatTime, getTimeParts, to24HourTime } from './time.js'

test('formats 24-hour values with AM and PM labels', () => {
  assert.equal(formatTime('00:00'), '12:00 AM')
  assert.equal(formatTime('12:00'), '12:00 PM')
  assert.equal(formatTime('16:30'), '4:30 PM')
  assert.equal(formatTime('invalid'), 'invalid')
})

test('converts AM/PM selections to the API 24-hour value', () => {
  assert.deepEqual(getTimeParts('00:30'), { hour: '12', minute: '30', period: 'AM' })
  assert.deepEqual(getTimeParts('12:00'), { hour: '12', minute: '00', period: 'PM' })
  assert.equal(to24HourTime('12', '00', 'AM'), '00:00')
  assert.equal(to24HourTime('12', '00', 'PM'), '12:00')
  assert.equal(to24HourTime('4', '30', 'PM'), '16:30')
  assert.equal(to24HourTime('13', '00', 'PM'), '')
})
