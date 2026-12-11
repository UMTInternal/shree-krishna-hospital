import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  TbAmbulance,
  TbArrowLeft,
  TbArrowRight,
  TbBone,
  TbBrain,
  TbCalendarEvent,
  TbCheck,
  TbHeartbeat,
  TbMapPin,
  TbPhoneCall,
  TbStethoscope,
} from 'react-icons/tb'
import { photos } from '../data/photos.js'
import { doctors as allDoctors, initials } from '../data/doctors.js'
import { emergencyContact } from '../data/hospitalPhones.js'

const highlights = [
  {
    value: '24/7',
    label: 'Emergency support',
    icon: TbAmbulance,
  },
  {
    value: allDoctors.length,
    label: 'Doctors listed',
    icon: TbStethoscope,
  },
  {
    value: 'Karond',
    label: 'Bhopal location',
    icon: TbMapPin,
  },
  {
    value: 'Online',
    label: 'Appointment requests',
    icon: TbCalendarEvent,
  },
]

const departments = [
  {
    name: 'Cardiology',
    slug: 'cardiology',
    detail: 'Heart care, diagnostics and preventive cardiac support.',
    icon: TbHeartbeat,
  },
  {
    name: 'Orthopaedics',
    slug: 'orthopaedics',
    detail: 'Bones, joints, mobility and advanced rehabilitation.',
    icon: TbBone,
  },
  {
    name: 'Neurology',
    slug: 'neurosurgery',
    detail: 'Specialist care for brain, nerves and neurological health.',
    icon: TbBrain,
  },
  {
    name: 'General Medicine',
    slug: 'general-medicine',
    detail: 'Complete support for everyday and long-term health.',
    icon: TbStethoscope,
  },
]

// Feature the first three paediatric doctors from the hospital flyer.
const doctors = allDoctors.filter((doctor) => [2, 3, 4].includes(doctor.id))

const facilities = [
  {
    title: 'Reception and registration',
    detail: 'Hospital reception area.',
    image: photos.reception,
  },
  {
    title: 'General ward',
    detail: 'A view of the hospital general ward.',
    image: photos.generalWard,
  },
  {
    title: 'Private room',
    detail: 'A view of a private room at the hospital.',
    image: photos.privateRoomAc,
  },
]

const heroSlides = [
  {
    image: photos.buildingFront,
    eyebrow: 'Care that puts you first',
    title: 'A healthier tomorrow starts with the right care today.',
    text: 'Expert doctors, thoughtful support, and modern facilities come together under one trusted roof.',
  },
  {
    image: photos.reception,
    eyebrow: 'Trusted specialists',
    title: 'Good health deserves a team that truly listens.',
    text: 'From preventive care to complex treatment, our specialists stay with you at every step.',
  },
  {
    image: photos.generalWard2,
    eyebrow: 'Here when you need us',
    title: 'Round-the-clock support for your family.',
    text: 'With 24/7 emergency care and a compassionate team, help is always closer than you think.',
  },
]

const ArrowIcon = () => <TbArrowRight className="h-5 w-5" aria-hidden="true" />

const Home = () => {
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length)
    }, 6000)

    return () => window.clearInterval(timer)
  }, [])

  const showPreviousSlide = () => {
    setActiveSlide((current) => (current - 1 + heroSlides.length) % heroSlides.length)
  }

  const showNextSlide = () => {
    setActiveSlide((current) => (current + 1) % heroSlides.length)
  }

  return (
    <div className="overflow-hidden bg-[#f0f9ff]">

      {/* =====================================================
          HERO
      ====================================================== */}
      <section className="relative min-h-[820px] overflow-hidden bg-slate-950 text-white sm:min-h-[650px] lg:min-h-[700px]">
        {heroSlides.map((slide, index) => (
          <img
            key={slide.image}
            src={slide.image}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              index === activeSlide ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/25" />
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-slate-950/60 to-transparent" />

        <div className="relative mx-auto flex min-h-[820px] max-w-7xl flex-col items-stretch justify-center px-5 pb-32 pt-16 sm:min-h-[650px] sm:flex-row sm:items-center sm:px-8 sm:pb-28 sm:pt-20 lg:min-h-[700px] lg:px-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-teal-800">
              <span className="h-2 w-2 rounded-full bg-teal-600" />
              {heroSlides[activeSlide].eyebrow}
            </span>

            <h1
              key={heroSlides[activeSlide].title}
              className="mt-6 max-w-3xl animate-[hero-copy_0.6s_ease-out_both] text-4xl font-black leading-[1.05] tracking-tight text-white drop-shadow-2xl sm:text-5xl md:text-6xl lg:text-7xl"
            >
              {heroSlides[activeSlide].title}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-100 drop-shadow-lg sm:text-lg">
              {heroSlides[activeSlide].text}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/contact#appointment"
                className="group inline-flex items-center gap-3 rounded-full bg-[#0b9299] px-7 py-4 text-sm font-bold text-white shadow-[0_10px_35px_rgba(11,146,153,0.32)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#087b83]"
              >
                Request an appointment
                <ArrowIcon />
              </Link>

              <a
                href={emergencyContact.callHref}
                className="group inline-flex items-center gap-3 rounded-full border border-white/30 bg-black/20 px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-white/60 hover:bg-white/15"
              >
                <TbPhoneCall className="h-5 w-5 text-teal-200 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                Call emergency
              </a>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/90">
              <span className="inline-flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-teal-400/20 text-xs font-bold text-teal-200">
                  <TbCheck aria-hidden="true" />
                </span>
                Emergency support 24/7
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-teal-400/20 text-xs font-bold text-teal-200">
                  <TbCheck aria-hidden="true" />
                </span>
                Doctor and OPD information
              </span>
            </div>
          </div>

          <a
            href={emergencyContact.callHref}
            className="mt-8 inline-flex w-full max-w-[340px] items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-3 text-slate-900 shadow-lg sm:absolute sm:bottom-8 sm:right-8 sm:mt-0 sm:w-auto sm:p-4 lg:right-10"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-800">
              <TbPhoneCall className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-sm">Emergency line · 24/7</strong>
              <span className="mt-0.5 block text-sm font-semibold text-teal-800">{emergencyContact.label}</span>
            </span>
          </a>

          <div className="absolute bottom-8 left-5 flex items-center gap-2 sm:left-8 lg:left-10">
            <span className="mr-1 rounded-full border border-white/20 bg-black/20 px-3 py-2 text-xs font-bold text-white/90 backdrop-blur-md">
              <span className="text-teal-200">{String(activeSlide + 1).padStart(2, '0')}</span>
              <span className="mx-1.5 text-white/40">/</span>
              {String(heroSlides.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={showPreviousSlide}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur-md transition hover:border-teal-200 hover:bg-teal-500 hover:text-slate-950"
            >
              <TbArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            {heroSlides.map((slide, index) => (
              <button
                key={slide.image}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-current={index === activeSlide ? 'true' : undefined}
                onClick={() => setActiveSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === activeSlide ? 'w-7 bg-teal-200' : 'w-2 bg-white/50 hover:bg-white'
                }`}
              />
            ))}
            <button
              type="button"
              aria-label="Next slide"
              onClick={showNextSlide}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur-md transition hover:border-teal-200 hover:bg-teal-500 hover:text-slate-950"
            >
              <TbArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================
          QUICK INFORMATION
      ====================================================== */}
      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
        <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-4">

          {highlights.map((item, index) => (
            <div
              key={item.label}
              className={`flex items-center gap-3 border-slate-200 px-4 py-5 sm:px-5 sm:py-6 lg:px-6 ${
                index % 2 === 0 ? 'border-r' : ''
              } ${index < 2 ? 'border-b lg:border-b-0' : ''} ${
                index === 1 ? 'lg:border-r' : ''
              }`}
            >

              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-xl text-teal-800 sm:h-12 sm:w-12">
                <item.icon aria-hidden="true" />
              </span>

              <span>
                <strong className="block text-lg font-bold text-slate-900">
                  {item.value}
                </strong>

                <small className="text-xs font-medium text-slate-600 sm:text-sm">
                  {item.label}
                </small>
              </span>

            </div>
          ))}

        </div>
      </section>

      {/* =====================================================
          ABOUT
      ====================================================== */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">

        <div className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">

          <div className="relative">
            <img
              src={photos.generalWard}
              alt="General ward at Shree Krishna Hospital"
              className="h-72 w-full rounded-2xl border border-slate-200 object-cover shadow-md sm:h-[420px]"
            />

            <div className="absolute -bottom-5 right-4 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-md sm:right-6">

              <strong className="block text-2xl font-bold text-teal-800">
                {allDoctors.length}
              </strong>

              <span className="text-xs font-semibold text-slate-600">
                Doctors listed
              </span>

            </div>

          </div>

          <div>

            <p className="text-sm font-bold uppercase tracking-[0.16em] text-teal-800">
              Hospital at a glance
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-slate-950 sm:text-4xl">
              Clear information to help plan your care.
            </h2>

            <p className="mt-6 max-w-xl leading-8 text-slate-600">
              Review doctor listings, OPD details, departments and hospital
              facilities, then contact the team to confirm what you need.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">

              {[
                'Doctor roster and qualifications',
                'OPD timings where listed',
                'Hospital departments',
                'Appointment request form',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700"
                >

                  <span className="grid h-7 w-7 place-items-center rounded-full bg-teal-50 text-sm font-bold text-teal-800">
                    <TbCheck aria-hidden="true" />
                  </span>

                  {item}

                </div>
              ))}

            </div>

            <Link
              to="/about"
              className="group mt-8 inline-flex items-center gap-2 font-bold text-teal-600 transition-colors hover:text-teal-800"
            >
              About the hospital

              <span className="transition-transform duration-300 group-hover:translate-x-1">
                <ArrowIcon />
              </span>
            </Link>

          </div>

        </div>
      </section>

      {/* =====================================================
          DEPARTMENTS
      ====================================================== */}
      <section className="bg-[#eef5f3] py-16 sm:py-20">

        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

            <div>

              <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-600">
                Care under one roof
              </p>

              <h2 className="mt-3 text-3xl font-black text-slate-950 sm:text-4xl">
                Explore our departments
              </h2>

              <p className="mt-4 max-w-xl leading-7 text-slate-600">
                Browse departments and services listed by the hospital.
                Contact the team to confirm clinician availability.
              </p>

            </div>

            <Link
              to="/departments"
              className="inline-flex items-center gap-1.5 font-bold text-teal-600 transition-colors hover:text-teal-800"
            >
              View all departments
              <TbArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {departments.map((item) => (
              <Link
                to={`/departments/${item.slug}`}
                key={item.name}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
              >

                <span className="grid h-12 w-12 place-items-center rounded-xl bg-teal-50 text-2xl text-teal-800">
                  <item.icon aria-hidden="true" />
                </span>

                <h3 className="mt-6 text-lg font-extrabold text-slate-900">
                  {item.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.detail}
                </p>

                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-teal-800">
                  Learn more
                  <TbArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>

              </Link>
            ))}

          </div>

        </div>
      </section>

      {/* =====================================================
          DOCTORS
      ====================================================== */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-600">
              Meet your care team
            </p>

            <h2 className="mt-3 text-3xl font-black text-slate-950 sm:text-4xl">
              Specialists who listen
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-slate-600">
              Review the current doctor roster, qualifications and OPD
              timings where they are listed.
            </p>

          </div>

          <Link
            to="/doctors"
            className="inline-flex items-center gap-1.5 font-bold text-teal-600 transition-colors hover:text-teal-800"
          >
            Meet all doctors
            <TbArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {doctors.map((doctor) => (
            <Link
              to="/doctors"
              key={doctor.id}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >

              <div className="relative h-56 overflow-hidden bg-teal-100">

                <div className="flex h-full w-full items-center justify-center bg-teal-50">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border border-teal-100 bg-white text-3xl font-bold text-teal-800">
                    {initials(doctor.name)}
                  </div>
                </div>

              </div>

              <div className="p-6">

                <h3 className="text-lg font-extrabold text-slate-900">
                  {doctor.name}
                </h3>

                <p className="mt-1 text-sm font-medium text-teal-600">
                  {doctor.speciality}
                </p>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  {doctor.qualification} · {doctor.opdTiming || 'OPD timing not listed'}
                </p>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-teal-800">
                  View profile
                  <TbArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>

              </div>

            </Link>
          ))}

        </div>
      </section>

      {/* =====================================================
          FACILITIES
      ====================================================== */}
      <section className="bg-[#eef5f3] py-16 sm:py-20">

        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

          <div className="max-w-2xl">

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-600">
              Hospital facilities
            </p>

            <h2 className="mt-3 text-3xl font-black text-slate-950 sm:text-4xl">
              Explore the spaces at our hospital.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              View facility information and photos. Contact the hospital to
              confirm current availability before your visit.
            </p>

          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">

            {facilities.map((facility) => (
              <div
                key={facility.title}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <img
                  src={facility.image}
                  alt={facility.title}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="text-lg font-bold text-slate-900">
                    {facility.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {facility.detail}
                  </p>
                </div>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* =====================================================
          PATIENT JOURNEY
      ====================================================== */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">

        <div className="grid items-center gap-12 lg:grid-cols-2">

          <div>

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-600">
              A simpler healthcare journey
            </p>

            <h2 className="mt-3 text-3xl font-black leading-tight text-slate-950 sm:text-4xl lg:text-5xl">
              Send a request, then confirm the details with our team.
            </h2>

            <p className="mt-5 max-w-xl leading-8 text-slate-600">
              Appointment requests are enquiries, not confirmed bookings.
              The hospital team will follow up to confirm availability.
            </p>

          </div>

          <div className="grid gap-4 sm:grid-cols-3">

            {[
              {
                number: '01',
                title: 'Send request',
                text: 'Share your contact details and enquiry online.',
              },
              {
                number: '02',
                title: 'Team follows up',
                text: 'The hospital contacts you about availability.',
              },
              {
                number: '03',
                title: 'Confirm visit',
                text: 'Confirm the appointment details with the hospital.',
              },
            ].map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >

                <span className="text-sm font-black text-teal-500">
                  {step.number}
                </span>

                <h3 className="mt-5 text-lg font-black text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {step.text}
                </p>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* =====================================================
          VISIT INFORMATION
      ====================================================== */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 md:grid-cols-2 lg:px-10">
          <article className="rounded-2xl border border-slate-200 bg-[#f7faf9] p-6 sm:p-8">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-800">
              <TbMapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-slate-900">Visit the hospital</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              House No. 4, Near Post Office, New Jail Road, Karond, Bhopal, Madhya Pradesh.
            </p>
            <a
              href="https://maps.google.com/?q=House+No.+4+Near+Post+Office+New+Jail+Road+Karond+Bhopal"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-teal-800 hover:text-teal-900"
            >
              Get directions
              <ArrowIcon />
            </a>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-[#f7faf9] p-6 sm:p-8">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-800">
              <TbPhoneCall className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-slate-900">Need help planning your visit?</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              Call for emergency assistance, or send an appointment request and the hospital team can follow up with you.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={emergencyContact.callHref}
                className="inline-flex items-center gap-2 rounded-full bg-teal-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-teal-800"
              >
                Emergency: {emergencyContact.label}
              </a>
              <Link
                to="/contact#appointment"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-800 transition-colors hover:border-teal-700 hover:text-teal-800"
              >
                Request appointment
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* =====================================================
          FINAL CTA
      ====================================================== */}
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24 lg:px-10">

        <div className="relative rounded-3xl bg-[#124b46] px-6 py-12 text-white sm:px-12 lg:flex lg:items-center lg:justify-between lg:px-16">

          <div className="relative">

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-300">
              Your health matters
            </p>

            <h2 className="mt-3 max-w-xl text-3xl font-black sm:text-4xl">
              Ready to take the next step?
            </h2>

            <p className="mt-4 max-w-lg leading-7 text-teal-100">
              Talk to our care team and find the right department or
              specialist for your healthcare needs.
            </p>

          </div>

          <Link
            to="/contact#appointment"
            className="group relative mt-8 inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-bold text-teal-900 transition-colors hover:bg-teal-50 lg:mt-0"
          >
            Request an appointment

            <span className="transition-transform duration-300 group-hover:translate-x-1">
              <ArrowIcon />
            </span>

          </Link>

        </div>
      </section>

    </div>
  )
}

export default Home