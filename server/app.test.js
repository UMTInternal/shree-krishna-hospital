import assert from 'node:assert/strict'
import bcrypt from 'bcryptjs'
import { once } from 'node:events'
import { ObjectId } from 'mongodb'
import test from 'node:test'
import { createApp, validateEnquiry } from './app.js'

const futureDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
const laterDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

test('accepts a requested appointment date and time without assigning a doctor or confirmed slot', () => {
  const result = validateEnquiry({
    type: 'appointment',
    name: 'Test Patient',
    phone: '+91 98765 43210',
    patientPreferredDate: futureDate,
    patientPreferredTime: '16:30',
    message: 'Please call before confirming.',
  })

  assert.equal(result.error, undefined)
  assert.equal(result.enquiry.status, 'new')
  assert.equal(result.enquiry.doctor, undefined)
  assert.equal(result.enquiry.preferredDate, undefined)
  assert.equal(result.enquiry.preferredTime, undefined)
  assert.equal(result.enquiry.patientPreferredDate, futureDate)
  assert.equal(result.enquiry.patientPreferredTime, '16:30')
  assert.equal(result.enquiry.phone, '+919876543210')
  assert.equal(result.enquiry.message, 'Please call before confirming.')
})

test('requires a requested date and time for appointment requests', () => {
  const result = validateEnquiry({
    type: 'appointment',
    name: 'Test Patient',
    phone: '9876543210',
    patientPreferredDate: futureDate,
  })

  assert.match(result.error, /availability date and time/)
})

test('rejects invalid appointment availability dates and times', () => {
  const result = validateEnquiry({
    type: 'appointment',
    name: 'Test Patient',
    phone: '9876543210',
    patientPreferredDate: futureDate,
    patientPreferredTime: '25:30',
  })

  assert.match(result.error, /valid preferred availability time/)
})

test('allows an appointment request without a note', () => {
  const result = validateEnquiry({
    type: 'appointment',
    name: 'Test Patient',
    phone: '9876543210',
    doctor: 'Dr. Deepak Barodiya - Child Specialist',
    preferredDate: futureDate,
    preferredTime: '11:30',
    patientPreferredDate: futureDate,
    patientPreferredTime: '11:30',
  })

  assert.equal(result.error, undefined)
  assert.equal(result.enquiry.message, undefined)
})

test('accepts an appointment request for Dr. Tarla Shilpi', () => {
  const result = validateEnquiry({
    type: 'appointment',
    name: 'Test Patient',
    phone: '+91 98765 43210',
    doctor: 'Dr. Tarla Shilpi - Obstetrician & Gynecologist',
    preferredDate: futureDate,
    patientPreferredDate: futureDate,
    patientPreferredTime: '09:30',
  })

  assert.equal(result.error, undefined)
  assert.equal(result.enquiry.doctor, 'Dr. Tarla Shilpi - Obstetrician & Gynecologist')
})

test('rejects appointment requests for doctors outside the roster', () => {
  const result = validateEnquiry({
    type: 'appointment',
    name: 'Test Patient',
    phone: '9876543210',
    doctor: 'Dr. Unknown Doctor',
    preferredDate: futureDate,
    patientPreferredDate: futureDate,
    patientPreferredTime: '09:30',
  })

  assert.match(result.error, /Choose a doctor/)
})

test('requires a message for general enquiries', () => {
  const result = validateEnquiry({
    type: 'general',
    name: 'Test Patient',
    phone: '9876543210',
  })

  assert.match(result.error, /enquiry message/)
})

test('rejects invalid phone numbers', () => {
  const result = validateEnquiry({
    type: 'general',
    name: 'Test Patient',
    phone: 'abc',
    message: 'Please call me.',
  })

  assert.match(result.error, /Indian mobile number/)
})

test('rejects non-Indian mobile numbers and names containing digits', () => {
  const invalidPhone = validateEnquiry({
    type: 'general',
    name: 'Test Patient',
    phone: '+91 12345 67890',
    message: 'Please call me.',
  })
  const invalidName = validateEnquiry({
    type: 'general',
    name: 'Patient 123',
    phone: '+91 98765 43210',
    message: 'Please call me.',
  })

  assert.match(invalidPhone.error, /Indian mobile number/)
  assert.match(invalidName.error, /valid name/)
})

test('admin can search, date-filter, and sort enquiries', async () => {
  const matchingId = new ObjectId()
  const otherId = new ObjectId()
  const outsideDateRangeId = new ObjectId()
  const startBoundaryId = new ObjectId()
  const endBoundaryId = new ObjectId()
  const records = [
    {
      _id: matchingId,
      type: 'appointment',
      name: 'Test Patient',
      phone: '9876543210',
      status: 'new',
      doctor: 'Dr. Tarla Shilpi - Obstetrician & Gynecologist',
      preferredDate: futureDate,
      createdAt: new Date('2026-12-10T10:00:00.000Z'),
    },
    {
      _id: otherId,
      type: 'general',
      name: 'Another Patient',
      phone: '9876543211',
      status: 'new',
      message: 'General enquiry',
      createdAt: new Date('2026-12-10T09:00:00.000Z'),
    },
    {
      _id: outsideDateRangeId,
      type: 'general',
      name: 'Older Patient',
      phone: '9876543212',
      status: 'new',
      message: 'Older enquiry',
      createdAt: new Date('2026-12-09T10:00:00.000Z'),
    },
    {
      _id: startBoundaryId,
      type: 'general',
      name: 'Start Boundary Patient',
      phone: '9876543213',
      status: 'new',
      message: 'Request at start of India-local date',
      createdAt: new Date('2026-12-09T18:30:00.000Z'),
    },
    {
      _id: endBoundaryId,
      type: 'general',
      name: 'End Boundary Patient',
      phone: '9876543214',
      status: 'new',
      message: 'Request at end of India-local date',
      createdAt: new Date('2026-12-10T18:29:59.999Z'),
    },
  ]
  const matchesFilter = (record, filter) => {
    if (filter.type && record.type !== filter.type) return false
    if (filter.status && record.status !== filter.status) return false
    if (filter.createdAt) {
      if (filter.createdAt.$gte && record.createdAt < filter.createdAt.$gte) return false
      if (filter.createdAt.$lt && record.createdAt >= filter.createdAt.$lt) return false
    }
    if (
      filter.$or &&
      !filter.$or.some((condition) => {
        const [field, expression] = Object.entries(condition)[0]
        return new RegExp(expression.$regex, expression.$options).test(record[field] || '')
      })
    ) {
      return false
    }
    return true
  }
  const enquiries = {
    find(filter) {
      let skip = 0
      let limit = 20
      let sortDirection = -1
      return {
        sort(sortOptions) { sortDirection = sortOptions.createdAt; return this },
        skip(value) { skip = value; return this },
        limit(value) { limit = value; return this },
        async toArray() {
          return records
            .filter((record) => matchesFilter(record, filter))
            .sort((left, right) => (left.createdAt - right.createdAt) * sortDirection)
            .slice(skip, skip + limit)
        },
      }
    },
    async countDocuments(filter) {
      return records.filter((record) => matchesFilter(record, filter)).length
    },
  }
  const app = createApp({
    database: { collection: () => enquiries },
    adminEmail: 'admin@example.com',
    adminPasswordHash: await bcrypt.hash('test-password', 4),
    sessionSecret: 'test-session-secret-that-is-long-enough',
  })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')

  try {
    const address = server.address()
    const baseUrl = `http://127.0.0.1:${address.port}`
    const loginResponse = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'test-password' }),
    })
    const cookie = loginResponse.headers.get('set-cookie').split(';')[0]
    const response = await fetch(`${baseUrl}/api/admin/enquiries?q=tarla`, {
      headers: { Cookie: cookie },
    })
    const result = await response.json()

    assert.equal(response.status, 200)
    assert.equal(result.total, 1)
    assert.equal(result.items[0].id, matchingId.toString())

    const dateRangeResponse = await fetch(
      `${baseUrl}/api/admin/enquiries?from=2026-12-10&to=2026-12-10&sort=oldest`,
      { headers: { Cookie: cookie } }
    )
    const dateRangeResult = await dateRangeResponse.json()
    assert.equal(dateRangeResponse.status, 200)
    assert.equal(dateRangeResult.total, 4)
    assert.deepEqual(
      dateRangeResult.items.map((item) => item.id),
      [
        startBoundaryId.toString(),
        otherId.toString(),
        matchingId.toString(),
        endBoundaryId.toString(),
      ]
    )

    const invalidRangeResponse = await fetch(
      `${baseUrl}/api/admin/enquiries?from=2026-12-11&to=2026-12-10`,
      { headers: { Cookie: cookie } }
    )
    assert.equal(invalidRangeResponse.status, 400)
  } finally {
    server.close()
    await once(server, 'close')
  }
})

test('admin can edit and permanently delete an enquiry', async () => {
  const id = new ObjectId()
  const originalCreatedAt = new Date('2026-12-10T10:00:00.000Z')
  const state = {
    enquiry: {
      _id: id,
      type: 'appointment',
      name: 'Original Name',
      phone: '9876543210',
      status: 'new',
      patientPreferredDate: futureDate,
      patientPreferredTime: '16:30',
      createdAt: originalCreatedAt,
      updatedAt: originalCreatedAt,
    },
  }
  const enquiries = {
    async findOne(filter) {
      return state.enquiry?._id.equals(filter._id) ? state.enquiry : null
    },
    async updateOne(filter, update) {
      if (!state.enquiry?._id.equals(filter._id)) return { matchedCount: 0 }
      state.enquiry = { ...state.enquiry, ...update.$set }
      return { matchedCount: 1 }
    },
    async deleteOne(filter) {
      if (!state.enquiry?._id.equals(filter._id)) return { deletedCount: 0 }
      state.enquiry = null
      return { deletedCount: 1 }
    },
  }
  const app = createApp({
    database: { collection: () => enquiries },
    adminEmail: 'admin@example.com',
    adminPasswordHash: await bcrypt.hash('test-password', 4),
    sessionSecret: 'test-session-secret-that-is-long-enough',
  })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')

  try {
    const address = server.address()
    const baseUrl = `http://127.0.0.1:${address.port}`
    const unauthenticatedResponse = await fetch(`${baseUrl}/api/admin/enquiries/${id}`, {
      method: 'DELETE',
    })
    assert.equal(unauthenticatedResponse.status, 401)

    const loginResponse = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'test-password' }),
    })
    assert.equal(loginResponse.status, 200)
    const cookie = loginResponse.headers.get('set-cookie').split(';')[0]
    const headers = {
      'Content-Type': 'application/json',
      Cookie: cookie,
    }

    const invalidEditResponse = await fetch(`${baseUrl}/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ name: 'Updated Name', phone: 'not-a-phone' }),
    })
    assert.equal(invalidEditResponse.status, 400)
    assert.equal(state.enquiry.name, 'Original Name')

    const prematureConfirmationResponse = await fetch(
      `${baseUrl}/api/admin/enquiries/${id}/status`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: 'confirmed' }),
      }
    )
    assert.equal(prematureConfirmationResponse.status, 400)
    assert.equal(state.enquiry.status, 'new')

    const editResponse = await fetch(`${baseUrl}/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        name: 'Updated Name',
        phone: '+91 98765 43210',
        doctor: 'Dr. Deepak Barodiya - Child Specialist',
        preferredDate: laterDate,
        preferredTime: '17:00',
        patientPreferredDate: futureDate,
        patientPreferredTime: '16:30',
        followUpNote: 'Spoke with patient; plans to visit on Friday.',
      }),
    })
    assert.equal(editResponse.status, 200)
    assert.equal(state.enquiry.name, 'Updated Name')
    assert.equal(state.enquiry.doctor, 'Dr. Deepak Barodiya - Child Specialist')
    assert.equal(state.enquiry.preferredDate, laterDate)
    assert.equal(state.enquiry.preferredTime, '17:00')
    assert.equal(state.enquiry.patientPreferredDate, futureDate)
    assert.equal(state.enquiry.patientPreferredTime, '16:30')
    assert.equal(state.enquiry.followUpNote, 'Spoke with patient; plans to visit on Friday.')
    const confirmationResponse = await fetch(
      `${baseUrl}/api/admin/enquiries/${id}/status`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: 'confirmed' }),
      }
    )
    assert.equal(confirmationResponse.status, 200)
    assert.equal(state.enquiry.status, 'confirmed')
    assert.equal(state.enquiry.createdAt, originalCreatedAt)

    const deleteResponse = await fetch(`${baseUrl}/api/admin/enquiries/${id}`, {
      method: 'DELETE',
      headers,
    })
    assert.equal(deleteResponse.status, 204)
    assert.equal(state.enquiry, null)

    const missingResponse = await fetch(`${baseUrl}/api/admin/enquiries/${id}`, {
      method: 'DELETE',
      headers,
    })
    assert.equal(missingResponse.status, 404)
  } finally {
    server.close()
    await once(server, 'close')
  }
})
