import { useEffect, useState } from 'react'
import { TbArrowRight, TbClockHour4, TbExternalLink, TbMapPin, TbPhoneCall } from 'react-icons/tb'
import { appointmentPhones, emergencyContact, hospitalHelplines } from '../data/hospitalPhones.js'
import { doctors } from '../data/doctors.js'

const contactGroups = [
  { label: 'Helpline', phones: hospitalHelplines },
  { label: 'Appointments', phones: appointmentPhones },
]

function getLocalDateInputValue() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}

const Contact = () => {
  const [requestType, setRequestType] = useState('appointment')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submission, setSubmission] = useState(null)

  useEffect(() => {
    if (submission?.type !== 'success') return undefined

    const timeoutId = window.setTimeout(() => setSubmission(null), 2000)
    return () => window.clearTimeout(timeoutId)
  }, [submission])

  // Exact location shared through WhatsApp
  const hospitalLocation =
    'https://maps.app.goo.gl/YV1KpjTErAvL6v747'

  // Exact coordinates of the shared location
  const mapEmbed =
    'https://www.google.com/maps?q=23.3033567,77.3943224&output=embed'

  const handleEnquirySubmit = async (event) => {
    event.preventDefault()

    const startedAt = Date.now()
    const form = event.currentTarget
    const formData = new FormData(form)
    const payload = {
      type: requestType,
      name: formData.get('name'),
      phone: `+91${formData.get('phone')}`,
    }

    if (requestType === 'appointment') {
      payload.doctor = formData.get('doctor')
      payload.preferredDate = formData.get('preferredDate')
      payload.preferredTime = formData.get('preferredTime')
      payload.nextAvailable = formData.get('nextAvailable')
      payload.message = formData.get('message')
    } else {
      payload.message = formData.get('message')
    }

    setIsSubmitting(true)
    setSubmission(null)
    let nextSubmission

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      let result
      try {
        result = await response.json()
      } catch {
        throw new Error('The hospital server returned an invalid response. Please try again.')
      }

      if (!response.ok) {
        throw new Error(result.error || 'Your request could not be submitted.')
      }

      form.reset()
      setRequestType('appointment')
      nextSubmission = {
        type: 'success',
        message:
          requestType === 'appointment'
            ? 'Appointment request submitted successfully. The hospital team will contact you to confirm your appointment.'
            : result.message,
      }
    } catch (error) {
      nextSubmission = {
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Could not reach the hospital server. Please try again.',
      }
    } finally {
      const remainingProcessingTime = Math.max(0, 2000 - (Date.now() - startedAt))
      if (remainingProcessingTime > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, remainingProcessingTime))
      }
      setIsSubmitting(false)
      setSubmission(nextSubmission)
    }
  }

  return (
    <section className="bg-slate-50">

      {/* ================= CONTACT BANNER ================= */}
      <div className="relative overflow-hidden bg-gradient-to-r from-teal-900 via-teal-700 to-cyan-700 px-5 py-8 text-white sm:px-8 lg:px-10">

        {/* Soft Glow */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-cyan-300/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-20 -left-20 h-52 w-52 rounded-full bg-teal-300/10 blur-3xl" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center sm:gap-6">

          {/* Left */}
          <div>

            <div className="mb-2 flex items-center gap-2">

              <span className="h-px w-7 bg-cyan-200" />

              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-100">
                Shri Krishna Hospital & Care
              </span>

            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Contact Us
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-5 text-teal-50/80 sm:text-sm">
              We are here to help you with trusted healthcare and dependable
              support.
            </p>

          </div>

          {/* Emergency Card */}
          <a
            href={emergencyContact.callHref}
            className="group flex shrink-0 items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/15"
          >

            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/15 text-cyan-100">

              <TbPhoneCall className="h-5 w-5" aria-hidden="true" />

            </span>

            <span>

              <span className="block text-[9px] font-medium uppercase tracking-wider text-cyan-100/70">
                Emergency 24/7
              </span>

              <span className="text-sm font-bold text-white">
                {emergencyContact.label}
              </span>

            </span>

          </a>

        </div>

        <section
          id="appointment"
          className="mx-auto mt-10 w-full max-w-4xl scroll-mt-32 rounded-3xl border border-teal-100 bg-white p-5 shadow-[0_15px_45px_rgba(15,23,42,0.08)] sm:p-6"
        >
          <div className="mx-auto max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-teal-600">
              Request an appointment
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Send an appointment request
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Send an appointment request or a general enquiry. The hospital team will contact you to follow up.
            </p>

            <form onSubmit={handleEnquirySubmit} className="mt-5 grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700 sm:col-span-2 xl:col-span-3">
                I want to
                <select
                  className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                  name="type"
                  onChange={(event) => setRequestType(event.target.value)}
                  value={requestType}
                >
                  <option value="appointment">Request an appointment</option>
                  <option value="general">Send a general enquiry</option>
                </select>
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700">
                Full name
                <input
                  autoComplete="name"
                  className="w-full min-w-0 rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                  maxLength={100}
                  minLength={2}
                  name="name"
                  required
                />
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700">
                Phone number
                <span className="flex min-w-0 items-center rounded-xl border border-slate-300 bg-white px-3 transition focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-100">
                  <span aria-hidden="true" className="border-r border-slate-200 pr-3 text-slate-500">
                    +91
                  </span>
                  <input
                    autoComplete="tel-national"
                    className="w-full min-w-0 border-0 bg-transparent px-3 py-2.5 font-normal outline-none"
                    inputMode="numeric"
                    maxLength={10}
                    minLength={10}
                    name="phone"
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                    type="tel"
                    required
                  />
                </span>
              </label>

              {requestType === 'appointment' ? (
                <>
                  <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700">
                    Doctor
                    <select
                      className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                      name="doctor"
                      required
                      defaultValue=""
                    >
                      <option value="" disabled>Select a doctor</option>
                      {doctors.map((doctor) => (
                        <option key={doctor.id} value={`${doctor.name} - ${doctor.speciality}`}>
                          {doctor.name} - {doctor.speciality}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700">
                    Preferred date
                    <input
                      className="w-full min-w-0 rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                      min={getLocalDateInputValue()}
                      name="preferredDate"
                      type="date"
                      required
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-4 sm:contents">
                    <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700">
                      Follow-up time (optional)
                      <input
                        className="w-full min-w-0 rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                        name="preferredTime"
                        type="time"
                      />
                    </label>
                    <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700">
                      Note (optional)
                      <textarea
                        className="min-h-11 w-full min-w-0 resize-y rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                        maxLength={1000}
                        name="message"
                        placeholder="Anything you'd like us to know?"
                        rows={2}
                      />
                    </label>
                  </div>
                  <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700">
                    Next available appointment?
                    <select
                      className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                      name="nextAvailable"
                      required
                      defaultValue=""
                    >
                      <option value="" disabled>Select an option</option>
                      <option value="yes">Yes, next available is fine</option>
                      <option value="no">No, I prefer my selected date</option>
                    </select>
                  </label>
                </>
              ) : (
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-slate-700 sm:col-span-2 xl:col-span-3">
                  How can we help?
                  <textarea
                    className="min-h-24 w-full min-w-0 rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                    maxLength={1000}
                    name="message"
                    required
                    rows={4}
                  />
                </label>
              )}

              <div className="sm:col-span-2 xl:col-span-3">
                <button
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-teal-800"
                  type="submit"
                >
                  <TbPhoneCall className="h-4 w-4" aria-hidden="true" />
                  {isSubmitting
                    ? 'Processing...'
                    : requestType === 'appointment'
                      ? 'Submit appointment request'
                      : 'Send enquiry'}
                </button>
                {submission && (
                  <p
                    aria-live="polite"
                    className={`mt-3 text-sm font-medium ${
                      submission.type === 'success' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                    role={submission.type === 'error' ? 'alert' : 'status'}
                  >
                    {submission.message}
                  </p>
                )}
              </div>
            </form>
          </div>
        </section>

      </div>

      {/* ================= CONTACT INFORMATION ================= */}
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">

        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">

          {/* ================= LEFT CONTENT ================= */}
          <div>

            <span className="text-sm font-bold uppercase tracking-[0.18em] text-teal-600">
              Contact Information
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              We're here for you
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
              For appointments, emergency assistance, or general enquiries,
              you can directly contact Shri Krishna Hospital & Care.
            </p>

            <div className="mt-8 space-y-4">

              {/* ================= PHONE ================= */}
              <a
                href={emergencyContact.callHref}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_15px_35px_rgba(13,148,136,0.12)]"
              >

                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-600 transition-all duration-300 group-hover:bg-teal-600 group-hover:text-white">

                  <TbPhoneCall className="h-6 w-6" aria-hidden="true" />

                </div>

                <div>

                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Phone
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {emergencyContact.label}
                  </p>

                  <p className="mt-1 text-xs text-teal-600">
                    Tap to call
                  </p>

                </div>

              </a>

              {contactGroups.map((group) => (
                <div
                  key={group.label}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)]"
                >
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-600">
                    <TbPhoneCall className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {group.label}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                      {group.phones.map((phone) => (
                        <a
                          key={phone.href}
                          href={phone.href}
                          className="font-semibold text-slate-800 transition-colors hover:text-teal-700"
                        >
                          {phone.label}
                        </a>
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-teal-600">Tap to call</p>
                  </div>
                </div>
              ))}

              {/* ================= ADDRESS ================= */}
              <a
                href={hospitalLocation}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_15px_35px_rgba(13,148,136,0.12)]"
              >

                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-600 transition-all duration-300 group-hover:bg-teal-600 group-hover:text-white">

                  <TbMapPin className="h-6 w-6" aria-hidden="true" />

                </div>

                <div>

                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Address
                  </p>

                  <p className="mt-1 leading-6 font-semibold text-slate-800">
                    House No. 4, Near Post Office,
                    <br />
                    New Jail Road, Karond,
                    <br />
                    Bhopal, MP
                  </p>

                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal-600">
                    Open exact location
                    <TbArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>

                </div>

              </a>

              {/* ================= WORKING HOURS ================= */}
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">

                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">

                  <TbClockHour4 className="h-6 w-6" aria-hidden="true" />

                </div>

                <div>

                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Working Hours
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    Mon - Sun, 24 hours
                  </p>

                  <p className="mt-1 text-xs text-amber-600">
                    Emergency care available
                  </p>

                </div>

              </div>

            </div>

          </div>

          {/* ================= MAP ================= */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-[0_15px_45px_rgba(15,23,42,0.08)]">

            <div className="relative h-full min-h-[320px] overflow-hidden rounded-2xl sm:min-h-[480px]">

              <iframe
                title="Shri Krishna Hospital Exact Location"
                src={mapEmbed}
                className="h-full min-h-[320px] w-full border-0 sm:min-h-[480px]"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Map Button */}
              <a
                href={hospitalLocation}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-xl bg-white px-5 py-3 text-sm font-bold text-teal-700 shadow-[0_8px_25px_rgba(15,23,42,0.20)] transition-all duration-300 hover:-translate-y-1 hover:bg-teal-700 hover:text-white"
              >
                <TbExternalLink className="h-4 w-4" aria-hidden="true" />
                Open in Google Maps
              </a>

            </div>

          </div>

        </div>

      </div>

    </section>
  )
}

export default Contact