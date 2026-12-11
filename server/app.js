import bcrypt from 'bcryptjs'
import cookieParser from 'cookie-parser'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import jwt from 'jsonwebtoken'
import { ObjectId } from 'mongodb'
import path from 'node:path'
import process from 'node:process'
import { doctors } from '../src/data/doctors.js'

const sessionCookie = 'skh_admin_session'
const allowedTypes = new Set(['appointment', 'general'])
const allowedStatuses = new Set([
  'new',
  'contacted',
  'confirmed',
  'completed',
  'cancelled',
])
const doctorOptions = new Set(
  doctors.map((doctor) => `${doctor.name} - ${doctor.speciality}`)
)

const asyncHandler = (handler) => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next)
}

function getText(value, maximumLength) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed && trimmed.length <= maximumLength ? trimmed : null
}

function normalizeIndianPhone(value) {
  if (typeof value !== 'string' || !/^[+()\d\s-]+$/.test(value)) return null

  const compact = value.replace(/[\s()-]/g, '')
  const international = /^\d{10}$/.test(compact) ? `+91${compact}` : compact
  return /^\+91[6-9]\d{9}$/.test(international) ? international : null
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

function isValidTime(value) {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

function getIndiaToday() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10)
}

export function validateEnquiry(body, { requirePatientAvailability = true } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Please submit a valid request.' }
  }

  const type = body.type
  const name = getText(body.name, 100)
  const phone = normalizeIndianPhone(body.phone)

  if (!allowedTypes.has(type)) {
    return { error: 'Choose appointment or general enquiry.' }
  }
  if (!name || !/^[\p{L}\p{M}][\p{L}\p{M} .'’-]{0,99}$/u.test(name)) {
    return { error: 'Enter a valid name using letters only (up to 100 characters).' }
  }
  if (!phone) {
    return { error: 'Enter a valid Indian mobile number with a +91 country code and 10 digits.' }
  }

  const enquiry = {
    type,
    name,
    phone,
    status: 'new',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  if (type === 'appointment') {
    const hasDoctor = body.doctor !== undefined && body.doctor !== null && body.doctor !== ''
    const doctor = hasDoctor ? getText(body.doctor, 160) : null
    const hasPreferredDate =
      body.preferredDate !== undefined &&
      body.preferredDate !== null &&
      body.preferredDate !== ''
    const preferredDate = hasPreferredDate ? body.preferredDate : null
    const hasPatientPreferredDate =
      body.patientPreferredDate !== undefined &&
      body.patientPreferredDate !== null &&
      body.patientPreferredDate !== ''
    const patientPreferredDate = hasPatientPreferredDate ? body.patientPreferredDate : null
    const hasPatientPreferredTime =
      body.patientPreferredTime !== undefined &&
      body.patientPreferredTime !== null &&
      body.patientPreferredTime !== ''
    const patientPreferredTime = hasPatientPreferredTime ? body.patientPreferredTime : null
    const hasPreferredTime =
      body.preferredTime !== undefined &&
      body.preferredTime !== null &&
      body.preferredTime !== ''
    const preferredTime = hasPreferredTime ? body.preferredTime : null

    if (hasDoctor && (!doctor || !doctorOptions.has(doctor))) {
      return { error: 'Choose a doctor from the list.' }
    }
    if (
      hasPreferredDate &&
      (!isValidDate(preferredDate) || preferredDate < getIndiaToday())
    ) {
      return { error: 'Choose a valid appointment date that is today or later.' }
    }
    if (
      requirePatientAvailability &&
      (!hasPatientPreferredDate || !hasPatientPreferredTime)
    ) {
      return { error: 'Choose your preferred availability date and time.' }
    }
    if (
      hasPatientPreferredDate &&
      (!isValidDate(patientPreferredDate) || patientPreferredDate < getIndiaToday())
    ) {
      return { error: 'Choose a valid availability date that is today or later.' }
    }
    if (hasPatientPreferredTime && !isValidTime(patientPreferredTime)) {
      return { error: 'Choose a valid preferred availability time.' }
    }
    if (hasPreferredTime && !isValidTime(preferredTime)) {
      return { error: 'Choose a valid confirmed appointment time.' }
    }

    if (doctor) enquiry.doctor = doctor
    if (preferredDate) enquiry.preferredDate = preferredDate
    if (preferredTime) enquiry.preferredTime = preferredTime
    if (patientPreferredDate) enquiry.patientPreferredDate = patientPreferredDate
    if (patientPreferredTime) enquiry.patientPreferredTime = patientPreferredTime
    const message = getText(body.message, 1000)
    if (body.message && !message) {
      return { error: 'Keep your note under 1000 characters.' }
    }
    if (message) enquiry.message = message
  } else {
    const message = getText(body.message, 1000)
    if (!message) return { error: 'Enter an enquiry message (up to 1000 characters).' }
    enquiry.message = message
  }

  return { enquiry }
}

export function createApp({
  database,
  adminEmail,
  adminPasswordHash,
  sessionSecret,
  staticDirectory,
}) {
  const app = express()
  const enquiries = database.collection('enquiries')
  const secureCookie = process.env.NODE_ENV === 'production'

  if (secureCookie) app.set('trust proxy', 1)

  app.use(helmet({ contentSecurityPolicy: false }))
  app.use(express.json({ limit: '16kb' }))
  app.use(cookieParser())

  const publicRequestLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' },
  })
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many login attempts. Please try again later.' },
  })

  const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookie,
    path: '/',
    maxAge: 8 * 60 * 60 * 1000,
  }

  const requireAdmin = (request, response, next) => {
    const token = request.cookies[sessionCookie]
    if (!token) {
      return response.status(401).json({ error: 'Please sign in.' })
    }

    try {
      const session = jwt.verify(token, sessionSecret)
      if (session.sub !== adminEmail) {
        return response.status(401).json({ error: 'Please sign in again.' })
      }
      request.adminEmail = session.sub
      return next()
    } catch {
      return response.status(401).json({ error: 'Please sign in again.' })
    }
  }

  app.get('/api/health', (request, response) => {
    response.json({ status: 'ok' })
  })

  app.post(
    '/api/enquiries',
    publicRequestLimiter,
    asyncHandler(async (request, response) => {
      const result = validateEnquiry(request.body)
      if (result.error) {
        return response.status(400).json({ error: result.error })
      }

      const saved = await enquiries.insertOne(result.enquiry)
      return response.status(201).json({
        message: 'Your request was received. The hospital will contact you.',
        id: saved.insertedId.toString(),
      })
    })
  )

  app.post(
    '/api/admin/login',
    loginLimiter,
    asyncHandler(async (request, response) => {
      const email =
        typeof request.body?.email === 'string'
          ? request.body.email.trim().toLowerCase()
          : ''
      const password =
        typeof request.body?.password === 'string' ? request.body.password : ''

      const emailMatches = email === adminEmail.toLowerCase()
      const passwordMatches = await bcrypt.compare(password, adminPasswordHash)

      if (!emailMatches || !passwordMatches) {
        return response.status(401).json({ error: 'Email or password is incorrect.' })
      }

      const token = jwt.sign({ sub: adminEmail }, sessionSecret, {
        expiresIn: '8h',
      })
      response.cookie(sessionCookie, token, cookieOptions)
      return response.json({ email: adminEmail })
    })
  )

  app.get('/api/admin/session', (request, response) => {
    const token = request.cookies[sessionCookie]
    if (!token) return response.json({ authenticated: false })

    try {
      const session = jwt.verify(token, sessionSecret)
      if (session.sub !== adminEmail) {
        return response.json({ authenticated: false })
      }
      return response.json({ authenticated: true, email: session.sub })
    } catch {
      return response.json({ authenticated: false })
    }
  })

  app.post('/api/admin/logout', requireAdmin, (request, response) => {
    const clearOptions = { ...cookieOptions }
    delete clearOptions.maxAge
    response.clearCookie(sessionCookie, clearOptions)
    response.status(204).end()
  })

  app.get('/api/admin/enquiries', requireAdmin, asyncHandler(async (request, response) => {
    const pageValue = Number.parseInt(request.query.page, 10)
    const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1
    const pageSize = 20
    const filter = {}
    const searchTerm = typeof request.query.q === 'string' ? request.query.q.trim() : ''
    const fromDate = typeof request.query.from === 'string' ? request.query.from : ''
    const toDate = typeof request.query.to === 'string' ? request.query.to : ''
    const sortOrder = request.query.sort || 'newest'

    if (request.query.from && (!fromDate || !isValidDate(fromDate))) {
      return response.status(400).json({ error: 'Choose a valid start date.' })
    }
    if (request.query.to && (!toDate || !isValidDate(toDate))) {
      return response.status(400).json({ error: 'Choose a valid end date.' })
    }
    if (fromDate && toDate && fromDate > toDate) {
      return response.status(400).json({ error: 'Start date must be on or before end date.' })
    }
    if (sortOrder !== 'newest' && sortOrder !== 'oldest') {
      return response.status(400).json({ error: 'Choose a valid date sort order.' })
    }

    if (request.query.status && allowedStatuses.has(request.query.status)) {
      filter.status = request.query.status
    }
    if (request.query.type && allowedTypes.has(request.query.type)) {
      filter.type = request.query.type
    }
    if (fromDate || toDate) {
      const createdAt = {}
      if (fromDate) createdAt.$gte = new Date(`${fromDate}T00:00:00+05:30`)
      if (toDate) {
        createdAt.$lt = new Date(
          new Date(`${toDate}T00:00:00+05:30`).valueOf() + 24 * 60 * 60 * 1000
        )
      }
      filter.createdAt = createdAt
    }
    if (searchTerm) {
      const escapedSearch = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const searchRegex = { $regex: escapedSearch, $options: 'i' }
      filter.$or = [
        { name: searchRegex },
        { phone: searchRegex },
        { doctor: searchRegex },
        { message: searchRegex },
      ]
    }

    const [items, total] = await Promise.all([
      enquiries
        .find(filter)
        .sort({ createdAt: sortOrder === 'oldest' ? 1 : -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .toArray(),
      enquiries.countDocuments(filter),
    ])

    response.json({
      items: items.map(({ _id, ...item }) => ({
        ...item,
        id: _id.toString(),
      })),
      total,
      page,
      pageSize,
    })
  }))

  app.patch(
    '/api/admin/enquiries/:id',
    requireAdmin,
    asyncHandler(async (request, response) => {
      const { id } = request.params
      if (!ObjectId.isValid(id)) {
        return response.status(400).json({ error: 'Invalid enquiry ID.' })
      }

      const objectId = new ObjectId(id)
      const existing = await enquiries.findOne({ _id: objectId })
      if (!existing) {
        return response.status(404).json({ error: 'Enquiry not found.' })
      }
      if (
        !request.body ||
        typeof request.body !== 'object' ||
        Array.isArray(request.body)
      ) {
        return response.status(400).json({ error: 'Submit valid enquiry details.' })
      }

      const validation = validateEnquiry({
        ...request.body,
        type: existing.type,
      }, { requirePatientAvailability: false })
      if (validation.error) {
        return response.status(400).json({ error: validation.error })
      }

      const {
        name,
        phone,
        doctor,
        preferredDate,
        preferredTime,
        patientPreferredDate,
        patientPreferredTime,
        message,
      } = validation.enquiry
      const rawFollowUpNote = request.body.followUpNote
      const followUpNote =
        rawFollowUpNote == null || rawFollowUpNote === ''
          ? null
          : getText(rawFollowUpNote, 1000)
      if (rawFollowUpNote && !followUpNote) {
        return response.status(400).json({
          error: 'Keep the follow-up note under 1000 characters.',
        })
      }
      const updatedFields = { name, phone, updatedAt: new Date() }
      updatedFields.followUpNote = followUpNote

      if (existing.type === 'appointment') {
        Object.assign(updatedFields, {
          doctor: doctor || null,
          preferredDate: preferredDate || null,
          preferredTime: preferredTime || null,
          patientPreferredDate: patientPreferredDate || existing.patientPreferredDate || null,
          patientPreferredTime: patientPreferredTime || existing.patientPreferredTime || null,
          patientAvailability: null,
          nextAvailable: null,
          message: message || null,
        })
      } else {
        updatedFields.message = message
      }

      const result = await enquiries.updateOne(
        { _id: objectId },
        { $set: updatedFields }
      )
      if (!result.matchedCount) {
        return response.status(404).json({ error: 'Enquiry not found.' })
      }

      return response.json({
        message: 'Enquiry details updated.',
        enquiry: { id, ...updatedFields },
      })
    })
  )

  app.delete(
    '/api/admin/enquiries/:id',
    requireAdmin,
    asyncHandler(async (request, response) => {
      const { id } = request.params
      if (!ObjectId.isValid(id)) {
        return response.status(400).json({ error: 'Invalid enquiry ID.' })
      }

      const result = await enquiries.deleteOne({ _id: new ObjectId(id) })
      if (!result.deletedCount) {
        return response.status(404).json({ error: 'Enquiry not found.' })
      }
      return response.status(204).end()
    })
  )

  app.patch(
    '/api/admin/enquiries/:id/status',
    requireAdmin,
    asyncHandler(async (request, response) => {
      const { id } = request.params
      const { status } = request.body ?? {}

      if (!ObjectId.isValid(id)) {
        return response.status(400).json({ error: 'Invalid enquiry ID.' })
      }
      if (!allowedStatuses.has(status)) {
        return response.status(400).json({ error: 'Choose a valid enquiry status.' })
      }

      const objectId = new ObjectId(id)
      if (status === 'confirmed') {
        const enquiry = await enquiries.findOne({ _id: objectId })
        if (!enquiry) {
          return response.status(404).json({ error: 'Enquiry not found.' })
        }
        if (
          enquiry.type === 'appointment' &&
          (!enquiry.doctor || !enquiry.preferredDate || !enquiry.preferredTime)
        ) {
          return response.status(400).json({
            error: 'Assign an available doctor, appointment date, and time before confirming.',
          })
        }
      }

      const result = await enquiries.updateOne(
        { _id: objectId },
        { $set: { status, updatedAt: new Date() } }
      )

      if (!result.matchedCount) {
        return response.status(404).json({ error: 'Enquiry not found.' })
      }
      response.json({ message: 'Enquiry status updated.' })
    })
  )

  app.use('/api', (request, response) => {
    response.status(404).json({ error: 'API route not found.' })
  })

  if (staticDirectory) {
    app.use(express.static(staticDirectory))
    app.use((request, response, next) => {
      if (request.method !== 'GET') return next()
      response.sendFile(path.join(staticDirectory, 'index.html'), (error) => {
        if (error) next(error)
      })
    })
  }

  app.use((error, request, response, next) => {
    if (response.headersSent) return next(error)

    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json({ error: 'Request body must be valid JSON.' })
    }

    console.error('Request failed:', error)
    return response.status(500).json({ error: 'The request could not be completed.' })
  })

  return app
}
