import { useEffect, useState } from 'react'
import {
  TbArrowRight,
  TbArrowUpRight,
  TbBuildingHospital,
  TbCalendarClock,
  TbClipboardList,
  TbLayoutSidebarLeftCollapse,
  TbLayoutSidebarLeftExpand,
  TbEye,
  TbEyeOff,
  TbLayoutDashboard,
  TbLogout,
  TbMenu2,
  TbMessageCircle,
  TbPhoneCall,
  TbSearch,
  TbShieldCheck,
  TbX,
} from 'react-icons/tb'
import hospitalLogo from '../assets/hospital.png'
import TimeInput from '../components/TimeInput.jsx'
import { doctors } from '../data/doctors.js'
import { formatTime } from '../utils/time.js'

const pageSize = 20
const statuses = ['new', 'contacted', 'confirmed', 'completed', 'cancelled']
const statusClassNames = {
  new: 'bg-teal-50 text-teal-800 ring-teal-200',
  contacted: 'bg-cyan-50 text-cyan-800 ring-cyan-200',
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  completed: 'bg-slate-100 text-slate-600 ring-slate-200',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-200',
}
const statusAccentClassNames = {
  new: 'bg-amber-400',
  contacted: 'bg-sky-400',
  confirmed: 'bg-emerald-500',
  completed: 'bg-slate-300',
  cancelled: 'bg-rose-400',
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  let result = {}
  if (response.status !== 204) {
    try {
      result = await response.json()
    } catch {
      throw new Error('The hospital server returned an invalid response.')
    }
  }
  if (!response.ok) {
    const error = new Error(result.error || 'The request could not be completed.')
    error.status = response.status
    throw error
  }
  return result
}

async function fetchEnquiries({
  page = 1,
  type = '',
  status = '',
  search = '',
  from = '',
  to = '',
  sort = 'newest',
} = {}) {
  const query = new URLSearchParams({ page: String(page) })
  if (type) query.set('type', type)
  if (status) query.set('status', status)
  if (search) query.set('q', search)
  if (from) query.set('from', from)
  if (to) query.set('to', to)
  query.set('sort', sort)
  return requestJson(`/api/admin/enquiries?${query}`)
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: true,
  }).format(new Date(value))
}

function getPatientAvailability(enquiry) {
  const date = enquiry.patientPreferredDate || enquiry.preferredDate
  const time = enquiry.patientPreferredTime || enquiry.preferredTime
  return enquiry.patientAvailability || [date, formatTime(time)].filter(Boolean).join(' · ')
}

function getEditFormValues(enquiry) {
  const compactPhone = enquiry.phone.replace(/[\s()-]/g, '')
  const phone =
    /^[6-9]\d{9}$/.test(compactPhone)
      ? `+91${compactPhone}`
      : /^91[6-9]\d{9}$/.test(compactPhone)
        ? `+${compactPhone}`
        : compactPhone

  return {
    name: enquiry.name,
    phone,
    doctor: enquiry.doctor || '',
    preferredDate: enquiry.preferredDate || '',
    preferredTime: enquiry.preferredTime || '',
    patientPreferredDate: enquiry.patientPreferredDate || enquiry.preferredDate || '',
    patientPreferredTime: enquiry.patientPreferredTime || enquiry.preferredTime || '',
    message: enquiry.message || '',
    followUpNote: enquiry.followUpNote || '',
  }
}

function getAdminInitials(email) {
  return email.split('@')[0].slice(0, 2).toUpperCase() || 'AD'
}

function getGreeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function Admin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [authChecked, setAuthChecked] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [activeAdminPage, setActiveAdminPage] = useState('dashboard')
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [enquiries, setEnquiries] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [fromDateFilter, setFromDateFilter] = useState('')
  const [toDateFilter, setToDateFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editingEnquiry, setEditingEnquiry] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [editError, setEditError] = useState('')
  const [isSavingEdit, setIsSavingEdit] = useState(false)
  const [deletingId, setDeletingId] = useState('')

  useEffect(() => {
    let active = true

    requestJson('/api/admin/session')
      .then(async (session) => {
        if (!active || !session.authenticated) return
        const result = await fetchEnquiries()
        if (!active) return
        setAdminEmail(session.email)
        setEnquiries(result.items)
        setTotal(result.total)
      })
      .catch((requestError) => {
        if (active && requestError.status !== 401) {
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (active) setAuthChecked(true)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!editingEnquiry) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSavingEdit) {
        setEditingEnquiry(null)
        setEditError('')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [editingEnquiry, isSavingEdit])

  const loadEnquiries = async (filters = {}) => {
    setIsLoading(true)
    setError('')

    try {
      const result = await fetchEnquiries({
        page,
        type: typeFilter,
        status: statusFilter,
        search: searchQuery,
        from: fromDateFilter,
        to: toDateFilter,
        sort: sortOrder,
        ...filters,
      })
      setEnquiries(result.items)
      setTotal(result.total)
    } catch (requestError) {
      if (requestError.status === 401) {
        setAdminEmail('')
      }
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    setIsSigningIn(true)
    setError('')

    try {
      const session = await requestJson('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      const result = await fetchEnquiries()
      setAdminEmail(session.email)
      setEnquiries(result.items)
      setTotal(result.total)
      setPassword('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSigningIn(false)
    }
  }

  const handleSearch = (event) => {
    event.preventDefault()
    const nextSearch = searchInput.trim()
    setSearchQuery(nextSearch)
    setPage(1)
    loadEnquiries({ search: nextSearch, page: 1 })
  }

  const handleLogout = async () => {
    setError('')
    try {
      await requestJson('/api/admin/logout', { method: 'POST' })
      setAdminEmail('')
      setEnquiries([])
      setTotal(0)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const updateStatus = async (id, status) => {
    setError('')
    setNotice('')
    try {
      await requestJson(`/api/admin/enquiries/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setEnquiries((current) =>
        current.map((item) => (item.id === id ? { ...item, status } : item))
      )
      setNotice('Enquiry status updated.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const startEditing = (enquiry) => {
    setEditingEnquiry(enquiry)
    setEditForm(getEditFormValues(enquiry))
    setEditError('')
    setError('')
    setNotice('')
  }

  const cancelEditing = () => {
    setEditingEnquiry(null)
    setEditError('')
  }

  const saveEnquiry = async (event) => {
    event.preventDefault()
    if (!editingEnquiry) return

    setIsSavingEdit(true)
    setEditError('')
    setError('')
    setNotice('')
    try {
      const result = await requestJson(`/api/admin/enquiries/${editingEnquiry.id}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      })
      setEnquiries((current) =>
        current.map((item) =>
          item.id === editingEnquiry.id ? { ...item, ...result.enquiry } : item
        )
      )
      setEditingEnquiry(null)
      setNotice(result.message)
    } catch (requestError) {
      if (requestError.status === 401) {
        setAdminEmail('')
      }
      setEditError(requestError.message)
    } finally {
      setIsSavingEdit(false)
    }
  }

  const deleteEnquiry = async (enquiry) => {
    const confirmed = window.confirm(
      `Permanently delete the enquiry from ${enquiry.name}? This cannot be undone.`
    )
    if (!confirmed) return

    setDeletingId(enquiry.id)
    setError('')
    setNotice('')
    try {
      await requestJson(`/api/admin/enquiries/${enquiry.id}`, {
        method: 'DELETE',
      })
      const remainingEnquiries = enquiries.filter((item) => item.id !== enquiry.id)
      const nextPage = remainingEnquiries.length === 0 && page > 1 ? page - 1 : page
      setEnquiries(remainingEnquiries)
      setTotal((current) => Math.max(0, current - 1))
      setPage(nextPage)
      if (editingEnquiry?.id === enquiry.id) {
        cancelEditing()
      }
      setNotice('Enquiry permanently deleted.')
      if (nextPage !== page) {
        await loadEnquiries({ page: nextPage })
      }
    } catch (requestError) {
      if (requestError.status === 401) {
        setAdminEmail('')
      }
      setError(requestError.message)
    } finally {
      setDeletingId('')
    }
  }

  if (!authChecked) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-100 px-4">
        <p className="text-sm font-medium text-slate-600">Checking admin session...</p>
      </main>
    )
  }

  if (!adminEmail) {
    return (
      <main className="min-h-screen bg-[#f4f8f7] lg:grid lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden min-h-screen overflow-hidden bg-[#0b3d42] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-24 h-96 w-96 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-56 -left-32 h-[34rem] w-[34rem] rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-16 h-96 w-96 rounded-full border border-white/10" />

          <div className="relative flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-teal-100 ring-1 ring-white/15">
              <TbBuildingHospital aria-hidden="true" className="h-7 w-7" />
            </span>
            <div>
              <p className="text-sm font-bold tracking-[0.12em]">SHREE KRISHNA</p>
              <p className="text-xs font-medium tracking-[0.2em] text-teal-100/75">HOSPITAL &amp; CARE</p>
            </div>
          </div>

          <div className="relative max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-teal-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Hospital administration
            </p>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.12] tracking-tight xl:text-6xl">
              Better care starts with{' '}
              <span className="text-teal-200">better coordination.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-teal-50/75">
              A secure workspace to review appointment requests and keep every patient enquiry moving.
            </p>

            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-300/10 text-teal-100">
                  <TbCalendarClock aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Appointment requests</p>
                  <p className="mt-0.5 text-xs text-teal-50/60">Follow up with clarity</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-300/10 text-teal-100">
                  <TbMessageCircle aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Patient enquiries</p>
                  <p className="mt-0.5 text-xs text-teal-50/60">One organised inbox</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-teal-50/60">
            <span>Patient-first care, every day.</span>
            <span>BHOPAL, MADHYA PRADESH</span>
          </div>
        </section>

        <section className="flex min-h-screen flex-col justify-center px-5 py-8 sm:px-10 lg:px-14 xl:px-20">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-800 text-white">
                <TbBuildingHospital aria-hidden="true" className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-extrabold tracking-wide text-slate-900">SHREE KRISHNA</p>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-slate-500">HOSPITAL &amp; CARE</p>
              </div>
            </div>

            <div className="mb-8 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-800 ring-1 ring-teal-100">
              <TbShieldCheck aria-hidden="true" className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-800">
              Secure administration
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Welcome back
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Sign in to manage appointment requests and patient enquiries.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleLogin}>
              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                Admin email
                <input
                  autoComplete="username"
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 font-normal text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@hospital.com"
                  required
                  type="email"
                  value={email}
                />
              </label>

              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700" htmlFor="admin-password">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                  />
                  <button
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                    onClick={() => setShowPassword((current) => !current)}
                    type="button"
                  >
                    {showPassword ? <TbEyeOff aria-hidden="true" /> : <TbEye aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
                  {error}
                </p>
              )}

              <button
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-800 px-5 py-3.5 font-bold text-white shadow-sm transition hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20 disabled:cursor-wait disabled:opacity-60"
                disabled={isSigningIn}
                type="submit"
              >
                {isSigningIn ? 'Signing in...' : 'Sign in to dashboard'}
                {!isSigningIn && <TbArrowRight aria-hidden="true" className="h-4 w-4" />}
              </button>
            </form>

            <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
              <a className="text-sm font-semibold text-teal-800 transition hover:text-teal-950" href="/">
                Back to hospital website
              </a>
              <span className="text-xs text-slate-400">Admin access only</span>
            </div>
          </div>
        </section>
      </main>
    )
  }

  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1
  const lastItem = Math.min(page * pageSize, total)
  const getSerialNumber = (index) => (page - 1) * pageSize + index + 1
  const adminName = adminEmail.split('@')[0] || 'Administrator'
  const greetingName = adminName.charAt(0).toUpperCase() + adminName.slice(1)

  return (
    <main className="min-h-screen bg-[#f4f7f7] text-slate-800" id="overview">
      <div className={`lg:grid lg:min-h-screen lg:transition-[grid-template-columns] lg:duration-300 ${
        isSidebarCollapsed
          ? 'lg:grid-cols-[80px_minmax(0,1fr)]'
          : 'lg:grid-cols-[236px_minmax(0,1fr)]'
      }`}>
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[236px] flex-col border-r border-white/10 bg-gradient-to-b from-teal-950 via-[#0b3d42] to-slate-950 px-5 py-6 text-white shadow-xl transition-[width,transform] duration-300 ease-in-out lg:sticky lg:top-0 lg:z-20 lg:translate-x-0 lg:shadow-none ${
            isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } ${isSidebarCollapsed ? 'lg:w-20 lg:px-3' : 'lg:w-[236px] lg:px-5'}`}
          id="admin-sidebar"
        >
          <div className={`flex items-center justify-between px-2 ${isSidebarCollapsed ? 'lg:justify-center lg:px-0' : ''}`}>
          <a
            className={`flex min-w-0 items-center gap-3 ${isSidebarCollapsed ? 'lg:justify-center' : ''}`}
            href="#overview"
            onClick={() => setIsMobileSidebarOpen(false)}
            title="Shree Krishna Hospital"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white p-1 shadow-sm">
              <img alt="" className="h-full w-full rounded-xl object-contain" src={hospitalLogo} />
            </span>
            <span className={isSidebarCollapsed ? 'lg:hidden' : ''}>
              <span className="block text-sm font-extrabold tracking-wide text-white">SHREE KRISHNA</span>
              <span className="mt-0.5 block text-[10px] font-bold tracking-[0.19em] text-teal-200/75">HOSPITAL &amp; CARE</span>
            </span>
          </a>
            <button
              aria-label="Close navigation"
              className="grid h-9 w-9 place-items-center rounded-lg text-teal-100 transition hover:bg-white/10 hover:text-white lg:hidden"
              onClick={() => setIsMobileSidebarOpen(false)}
              type="button"
            >
              <TbX aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
          <div className={`mt-4 flex ${isSidebarCollapsed ? 'justify-center' : 'justify-end'}`}>
            <button
              aria-expanded={!isSidebarCollapsed}
              aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-teal-100 transition hover:border-white/20 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-300/20 lg:grid"
              onClick={() => setIsSidebarCollapsed((current) => !current)}
              title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              type="button"
            >
              {isSidebarCollapsed
                ? <TbLayoutSidebarLeftExpand aria-hidden="true" className="h-5 w-5" />
                : <TbLayoutSidebarLeftCollapse aria-hidden="true" className="h-5 w-5" />}
            </button>
          </div>

          <div className="mt-10">
            <p className={`px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-teal-200/55 ${isSidebarCollapsed ? 'lg:hidden' : ''}`}>
              Workspace
            </p>
            <nav aria-label="Admin navigation" className="mt-3 space-y-1">
              <a
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  activeAdminPage === 'dashboard'
                    ? 'border border-teal-200/20 bg-teal-300/15 font-bold text-white shadow-inner'
                    : 'text-teal-50/75 hover:bg-white/10 hover:text-white'
                } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0' : ''}`}
                href="#overview"
                onClick={(event) => {
                  event.preventDefault()
                  setActiveAdminPage('dashboard')
                  setIsMobileSidebarOpen(false)
                }}
                title="Dashboard"
              >
                <TbLayoutDashboard aria-hidden="true" className="h-5 w-5" />
                <span className={isSidebarCollapsed ? 'lg:hidden' : ''}>Dashboard</span>
              </a>
              <a
                className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
                  activeAdminPage === 'requests'
                    ? 'border border-teal-200/20 bg-teal-300/15 font-bold text-white shadow-inner'
                    : 'font-semibold text-teal-50/75 hover:bg-white/10 hover:text-white'
                } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0' : ''}`}
                href="#requests"
                onClick={(event) => {
                  event.preventDefault()
                  setActiveAdminPage('requests')
                  setIsMobileSidebarOpen(false)
                }}
                title="Enquiry inbox"
              >
                <span className="flex items-center gap-3">
                  <TbClipboardList aria-hidden="true" className="h-5 w-5" />
                  <span className={isSidebarCollapsed ? 'lg:hidden' : ''}>Enquiry inbox</span>
                </span>
                <span className={`rounded-full bg-white/10 px-2 py-0.5 text-xs font-bold text-teal-50 ${isSidebarCollapsed ? 'lg:hidden' : ''}`}>
                  {total}
                </span>
              </a>
            </nav>
          </div>

          <div className="mt-auto">
            <div
              className={`rounded-2xl border border-white/10 bg-white/5 p-4 ${isSidebarCollapsed ? 'lg:flex lg:justify-center lg:p-2' : ''}`}
              title={isSidebarCollapsed ? 'Private workspace' : undefined}
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-300/15 text-teal-100 shadow-sm">
                <TbShieldCheck aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className={`mt-3 text-sm font-bold text-white ${isSidebarCollapsed ? 'lg:hidden' : ''}`}>Private workspace</p>
              <p className={`mt-1 text-xs leading-5 text-teal-50/65 ${isSidebarCollapsed ? 'lg:hidden' : ''}`}>
                Patient requests are visible to signed-in administrators only.
              </p>
            </div>
            <a
              className={`mt-4 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-teal-50/75 transition hover:bg-white/10 hover:text-white ${isSidebarCollapsed ? 'lg:justify-center lg:px-0' : ''}`}
              href="/"
              onClick={() => setIsMobileSidebarOpen(false)}
              title="View hospital website"
            >
              <TbArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className={isSidebarCollapsed ? 'lg:hidden' : ''}>View hospital website</span>
            </a>
          </div>
        </aside>
        {isMobileSidebarOpen && (
          <button
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
            type="button"
          />
        )}

        <div className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-8 lg:px-10">
            <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  aria-controls="admin-sidebar"
                  aria-expanded={isMobileSidebarOpen}
                  aria-label={isMobileSidebarOpen ? 'Close navigation' : 'Open navigation'}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 lg:hidden"
                  onClick={() => setIsMobileSidebarOpen((current) => !current)}
                  type="button"
                >
                  {isMobileSidebarOpen
                    ? <TbX aria-hidden="true" className="h-5 w-5" />
                    : <TbMenu2 aria-hidden="true" className="h-5 w-5" />}
                </button>
                <div className="flex items-center gap-3 lg:hidden">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200">
                    <img alt="" className="h-full w-full rounded-lg object-contain" src={hospitalLogo} />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold tracking-wide text-slate-900">SHREE KRISHNA</p>
                    <p className="text-[9px] font-bold tracking-[0.15em] text-slate-500">HOSPITAL &amp; CARE</p>
                  </div>
                </div>
                <div className="hidden items-center gap-3 lg:flex">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-800">
                    <TbCalendarClock aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {new Intl.DateTimeFormat('en-IN', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      }).format(new Date())}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Hospital administration
                    </p>
                  </div>
                </div>
              </div>
              <div className="ml-auto flex items-center gap-3">
                <span className="hidden items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 sm:inline-flex">
                  <TbShieldCheck aria-hidden="true" className="h-4 w-4" />
                  Admin
                </span>
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-bold text-slate-800">{adminEmail}</p>
                  <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    Administrator
                  </p>
                </div>
                <span
                  aria-label={`Signed in as ${adminEmail}`}
                  className="grid h-10 w-10 place-items-center rounded-full bg-teal-100 text-xs font-extrabold text-teal-900 ring-2 ring-white"
                >
                  {getAdminInitials(adminEmail)}
                </span>
                <button
                  aria-label="Sign out"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/10"
                  onClick={handleLogout}
                  type="button"
                >
                  <TbLogout aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            </div>
          </header>

          <nav aria-label="Admin modules" className="border-b border-slate-200 bg-white px-4 sm:px-8 lg:px-10">
            <div className="mx-auto flex max-w-[1400px] items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">
                <TbLayoutDashboard aria-hidden="true" className="h-4 w-4 text-slate-500" />
                My modules
              </span>
              <span aria-hidden="true" className="h-6 w-px bg-slate-200" />
              <a
                className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm transition ${
                  activeAdminPage === 'dashboard'
                    ? 'border-teal-700 font-bold text-teal-800'
                    : 'border-transparent font-semibold text-slate-500 hover:text-teal-800'
                }`}
                href="#overview"
                onClick={(event) => {
                  event.preventDefault()
                  setActiveAdminPage('dashboard')
                }}
              >
                <TbLayoutDashboard aria-hidden="true" className="h-4 w-4" />
                Dashboard
              </a>
              <a
                className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm transition ${
                  activeAdminPage === 'requests'
                    ? 'border-teal-700 font-bold text-teal-800'
                    : 'border-transparent font-semibold text-slate-500 hover:text-teal-800'
                }`}
                href="#requests"
                onClick={(event) => {
                  event.preventDefault()
                  setActiveAdminPage('requests')
                }}
              >
                <TbClipboardList aria-hidden="true" className="h-4 w-4" />
                Patient requests
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-extrabold text-teal-800">
                  {total}
                </span>
              </a>
            </div>
          </nav>

          <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-8 sm:py-9 lg:px-10">
            {activeAdminPage === 'dashboard' && (
              <>
            <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-800 to-[#0b3d42] p-6 text-white shadow-[0_18px_45px_-24px_rgba(13,88,94,0.7)] sm:p-8 lg:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/10" />
              <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.17em] text-teal-50">
                    <TbBuildingHospital aria-hidden="true" className="h-4 w-4" />
                    Hospital overview
                  </p>
                  <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    {getGreeting()}, {greetingName}
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-teal-50/80 sm:text-base">
                    You manage 1 module. Open Patient requests to review appointments and enquiries.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 lg:min-w-[280px]">
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                    <p className="flex items-center gap-2 text-xs font-semibold text-teal-50/80">
                      <TbLayoutDashboard aria-hidden="true" className="h-4 w-4" />
                      Modules
                    </p>
                    <p className="mt-2 text-3xl font-extrabold tracking-tight">1</p>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                    <p className="flex items-center gap-2 text-xs font-semibold text-teal-50/80">
                      <TbClipboardList aria-hidden="true" className="h-4 w-4" />
                      On this page
                    </p>
                    <p className="mt-2 text-3xl font-extrabold tracking-tight">{enquiries.length}</p>
                  </div>
                </div>
              </div>
            </section>

            <div className="mb-3 mt-7 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Your modules</h2>
                <p className="mt-1 text-sm text-slate-500">{total} records across your patient inbox.</p>
              </div>
              <span className="hidden rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 sm:inline-flex">
                1 module
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-600 to-cyan-700 text-white shadow-sm">
                    <TbClipboardList aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-slate-900">Patient requests</h3>
                    <p className="mt-1 text-sm leading-5 text-slate-500">
                      Appointments and general enquiries
                    </p>
                  </div>
                  <TbArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-300" />
                </div>
                <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Requests</p>
                    <p className="mt-0.5 text-lg font-extrabold text-slate-900">{total}</p>
                  </div>
                  <a
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-800 transition hover:text-teal-950"
                    href="#requests"
                    onClick={(event) => {
                      event.preventDefault()
                      setActiveAdminPage('requests')
                    }}
                  >
                    Open panel
                    <TbArrowRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                </div>
              </article>
            </div>
              </>
            )}

            {activeAdminPage === 'requests' && (
            <section
              className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              id="requests"
            >
              <div className="border-b border-slate-200 px-5 py-5 sm:px-7">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <span className="hidden h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-800 sm:grid">
                      <TbClipboardList aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Enquiry inbox</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Search, filter, and review patient requests.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-100">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Secure inbox
                    </span>
                    <label className="grid min-w-[170px] gap-1.5 text-xs font-semibold text-slate-600">
                      Sort by date
                      <select
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                        onChange={(event) => {
                          const nextSortOrder = event.target.value
                          setSortOrder(nextSortOrder)
                          setPage(1)
                          loadEnquiries({ sort: nextSortOrder, page: 1 })
                        }}
                        value={sortOrder}
                      >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                      </select>
                    </label>
                  </div>
                </div>

                <form
                  className="mt-5 flex flex-wrap items-end gap-3 rounded-2xl bg-slate-50 p-3 sm:p-4"
                  onSubmit={handleSearch}
                >
                  <label className="relative min-w-[220px] flex-[1_1_260px]">
                    <span className="sr-only">Search patient name, phone, doctor or enquiry</span>
                    <TbSearch aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                      maxLength={100}
                      onChange={(event) => setSearchInput(event.target.value)}
                      placeholder="Search by patient name, phone, doctor or enquiry..."
                      type="text"
                      value={searchInput}
                    />
                  </label>
                  <button
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/20 disabled:opacity-60"
                    disabled={isLoading}
                    type="submit"
                  >
                    <TbSearch aria-hidden="true" className="h-4 w-4" />
                    Search
                  </button>
                  {searchInput && (
                    <button
                      className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-teal-200 hover:text-teal-800"
                      onClick={() => {
                        setSearchInput('')
                        setSearchQuery('')
                        setPage(1)
                        loadEnquiries({ search: '', page: 1 })
                      }}
                      type="button"
                    >
                      Clear
                    </button>
                  )}
                  <label className="grid min-w-[150px] flex-[0_1_180px] gap-1.5 text-xs font-semibold text-slate-600">
                    Request type
                    <select
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                      onChange={(event) => {
                        const nextType = event.target.value
                        setTypeFilter(nextType)
                        setPage(1)
                        loadEnquiries({ type: nextType, page: 1 })
                      }}
                      value={typeFilter}
                    >
                      <option value="">All requests</option>
                      <option value="appointment">Appointments</option>
                      <option value="general">General enquiries</option>
                    </select>
                  </label>
                  <label className="grid min-w-[150px] flex-[0_1_180px] gap-1.5 text-xs font-semibold text-slate-600">
                    Follow-up status
                    <select
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium capitalize text-slate-800 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                      onChange={(event) => {
                        const nextStatus = event.target.value
                        setStatusFilter(nextStatus)
                        setPage(1)
                        loadEnquiries({ status: nextStatus, page: 1 })
                      }}
                      value={statusFilter}
                    >
                      <option value="">All statuses</option>
                      {statuses.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </label>
                  <label className="grid min-w-[140px] flex-[0_1_160px] gap-1.5 text-xs font-semibold text-slate-600">
                    From date
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                      max={toDateFilter || undefined}
                      onChange={(event) => {
                        const nextFromDate = event.target.value
                        setFromDateFilter(nextFromDate)
                        setPage(1)
                        loadEnquiries({ from: nextFromDate, page: 1 })
                      }}
                      type="date"
                      value={fromDateFilter}
                    />
                  </label>
                  <label className="grid min-w-[140px] flex-[0_1_160px] gap-1.5 text-xs font-semibold text-slate-600">
                    To date
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                      min={fromDateFilter || undefined}
                      onChange={(event) => {
                        const nextToDate = event.target.value
                        setToDateFilter(nextToDate)
                        setPage(1)
                        loadEnquiries({ to: nextToDate, page: 1 })
                      }}
                      type="date"
                      value={toDateFilter}
                    />
                  </label>
                  {(searchInput || typeFilter || statusFilter || fromDateFilter || toDateFilter || sortOrder !== 'newest') && (
                    <button
                      className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-teal-200 hover:text-teal-800"
                      disabled={isLoading}
                      onClick={() => {
                        setSearchInput('')
                        setSearchQuery('')
                        setTypeFilter('')
                        setStatusFilter('')
                        setFromDateFilter('')
                        setToDateFilter('')
                        setSortOrder('newest')
                        setPage(1)
                        loadEnquiries({
                          search: '',
                          type: '',
                          status: '',
                          from: '',
                          to: '',
                          sort: 'newest',
                          page: 1,
                        })
                      }}
                      type="button"
                    >
                      Clear filters
                    </button>
                  )}
                </form>
              </div>

              {error && (
                <p className="mx-5 mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 sm:mx-7" role="alert">
                  {error}
                </p>
              )}
              {notice && (
                <p className="mx-5 mt-5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 sm:mx-7" role="status">
                  {notice}
                </p>
              )}

              {editingEnquiry && (
                <div
                  className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"
                  onClick={(event) => {
                    if (event.target === event.currentTarget && !isSavingEdit) cancelEditing()
                  }}
                >
                <section
                  aria-labelledby="edit-enquiry-heading"
                  aria-modal="true"
                  className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
                  role="dialog"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-teal-800">
                        Patient request
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-slate-900" id="edit-enquiry-heading">
                        Edit {editingEnquiry.type === 'appointment' ? 'appointment' : 'enquiry'}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Update the details, then save your changes.
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="w-fit rounded-full bg-slate-50 px-3 py-1 text-xs font-bold capitalize text-slate-600 ring-1 ring-slate-200">
                        {editingEnquiry.status}
                      </span>
                      <button
                        aria-label="Close edit form"
                        className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
                        disabled={isSavingEdit}
                        onClick={cancelEditing}
                        type="button"
                      >
                        <TbX aria-hidden="true" className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={saveEnquiry}>
                    <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                      Full name
                      <input
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                        maxLength={100}
                        onChange={(event) =>
                          setEditForm((current) => ({ ...current, name: event.target.value }))
                        }
                        autoFocus
                        required
                        value={editForm.name || ''}
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                      Phone number
                      <input
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                        maxLength={13}
                        minLength={13}
                        onChange={(event) =>
                          setEditForm((current) => ({ ...current, phone: event.target.value }))
                        }
                        pattern="\+91[6-9][0-9]{9}"
                        required
                        title="Enter a valid Indian mobile number with +91"
                        type="tel"
                        value={editForm.phone || ''}
                      />
                    </label>
                    {editingEnquiry.type === 'appointment' ? (
                      <>
                        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                          Assigned doctor
                          <select
                            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                            onChange={(event) =>
                              setEditForm((current) => ({
                                ...current,
                                doctor: event.target.value,
                              }))
                            }
                            value={editForm.doctor || ''}
                          >
                            <option value="">Not assigned yet</option>
                            {doctors.map((doctor) => {
                              const option = `${doctor.name} - ${doctor.speciality}`
                              return <option key={option} value={option}>{option}</option>
                            })}
                          </select>
                        </label>
                        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                          Confirmed appointment date
                          <input
                            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                            onChange={(event) =>
                              setEditForm((current) => ({
                                ...current,
                                preferredDate: event.target.value,
                              }))
                            }
                            type="date"
                            value={editForm.preferredDate || ''}
                          />
                        </label>
                        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                          Confirmed appointment time
                          <TimeInput
                            ariaLabel="Confirmed appointment time"
                            key={editForm.preferredTime || 'empty'}
                            onChange={(preferredTime) =>
                              setEditForm((current) => ({ ...current, preferredTime }))
                            }
                            value={editForm.preferredTime || ''}
                          />
                        </label>
                        <div className="rounded-xl border border-teal-100 bg-teal-50/60 px-3.5 py-3 text-sm sm:col-span-2">
                          <p className="font-semibold text-slate-700">Patient availability</p>
                          <p className="mt-1 text-slate-600">
                            {editForm.patientPreferredDate && editForm.patientPreferredTime
                              ? `${editForm.patientPreferredDate} · ${formatTime(editForm.patientPreferredTime)}`
                              : getPatientAvailability(editingEnquiry) || 'Not specified'}
                          </p>
                        </div>
                        <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
                          Patient note (optional)
                          <textarea
                            className="min-h-20 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                            maxLength={1000}
                            onChange={(event) =>
                              setEditForm((current) => ({
                                ...current,
                                message: event.target.value,
                              }))
                            }
                            value={editForm.message || ''}
                          />
                        </label>
                      </>
                    ) : (
                      <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
                        Enquiry message
                        <textarea
                          className="min-h-24 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                          maxLength={1000}
                          onChange={(event) =>
                            setEditForm((current) => ({
                              ...current,
                              message: event.target.value,
                            }))
                          }
                          required
                          value={editForm.message || ''}
                        />
                      </label>
                    )}
                    <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
                      Follow-up note (admin only)
                      <textarea
                        className="min-h-20 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-normal outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                        maxLength={1000}
                        onChange={(event) =>
                          setEditForm((current) => ({
                            ...current,
                            followUpNote: event.target.value,
                          }))
                        }
                        placeholder="For example: Spoke with patient; plans to visit on Friday."
                        value={editForm.followUpNote || ''}
                      />
                    </label>
                    {editError && (
                      <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 sm:col-span-2" role="alert">
                        {editError}
                      </p>
                    )}
                    <div className="flex justify-end gap-3 sm:col-span-2">
                      <button
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                        disabled={isSavingEdit}
                        onClick={cancelEditing}
                        type="button"
                      >
                        Cancel
                      </button>
                      <button
                        className="rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-900 disabled:opacity-50"
                        disabled={isSavingEdit}
                        type="submit"
                      >
                        {isSavingEdit ? 'Saving...' : 'Save changes'}
                      </button>
                    </div>
                  </form>
                </section>
                </div>
              )}

              <div className="hidden overflow-hidden xl:block">
                <table className="w-full table-fixed border-collapse text-left">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                    <tr>
                      <th className="w-[7%] px-3 py-4">S. No.</th>
                      <th className="w-[15%] px-4 py-4">Name</th>
                      <th className="w-[13%] px-3 py-4">Number</th>
                      <th className="w-[32%] px-3 py-4">Request details</th>
                      <th className="w-[16%] px-3 py-4">Follow-up status</th>
                      <th className="w-[17%] px-3 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enquiries.map((item, index) => (
                      <tr className="transition-colors hover:bg-teal-50/35" key={item.id}>
                        <td className="px-3 py-3.5 text-xs font-semibold tabular-nums text-slate-400">
                          {getSerialNumber(index)}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="min-w-0">
                            <p className="max-w-[170px] break-words text-sm font-bold text-slate-900" title={item.name}>
                              {item.name}
                            </p>
                            <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${
                              item.type === 'appointment'
                                ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-100'
                                : 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100'
                            }`}>
                              {item.type === 'appointment' ? 'Appointment' : 'Enquiry'}
                            </span>
                            <p className="mt-1 text-[10px] font-medium text-slate-400">
                              Received {formatDate(item.createdAt)}
                            </p>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <a
                            className="break-all text-sm font-semibold text-teal-800 transition hover:text-teal-950"
                            href={`tel:${item.phone}`}
                          >
                            {item.phone}
                          </a>
                        </td>
                        <td className="max-w-[280px] px-3 py-3.5">
                          {item.type === 'appointment' ? (
                            <>
                              <p className="break-words text-sm font-semibold text-slate-800" title={item.doctor}>
                                {item.doctor || 'Doctor not assigned yet'}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {item.preferredDate
                                  ? `${item.preferredDate}${item.preferredTime ? ` · ${formatTime(item.preferredTime)}` : ''}`
                                  : 'Appointment date and time to be confirmed'}
                              </p>
                              {getPatientAvailability(item) && (
                                <p className="mt-1 text-xs text-slate-600">
                                  Patient availability: {getPatientAvailability(item)}
                                </p>
                              )}
                              {!item.patientAvailability && typeof item.nextAvailable === 'boolean' && (
                                <p className="mt-1 text-xs text-slate-600">
                                  Next available: {item.nextAvailable ? 'Yes' : 'No'}
                                </p>
                              )}
                              {item.message && (
                                <p className="mt-1 max-w-[260px] whitespace-pre-wrap break-words text-xs text-slate-600" title={item.message}>
                                  Note: {item.message}
                                </p>
                              )}
                            </>
                          ) : (
                            <p className="max-w-[260px] whitespace-pre-wrap break-words text-sm text-slate-600" title={item.message}>
                              {item.message}
                            </p>
                          )}
                          {item.followUpNote && (
                            <p className="mt-1 max-w-[260px] whitespace-pre-wrap break-words text-xs font-medium text-teal-800" title={item.followUpNote}>
                              Follow-up: {item.followUpNote}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-3.5">
                          <select
                            aria-label={`Status for ${item.name}`}
                            className={`w-full min-w-0 rounded-lg px-2 py-2 text-xs font-bold capitalize outline-none ring-1 ring-inset focus:ring-2 focus:ring-teal-700/30 ${
                              statusClassNames[item.status] || 'bg-slate-100 text-slate-600 ring-slate-200'
                            }`}
                            onChange={(event) => updateStatus(item.id, event.target.value)}
                            value={item.status}
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex items-center justify-center gap-1 whitespace-nowrap">
                            <button
                              className="min-w-[52px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-bold text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800"
                              onClick={() => startEditing(item)}
                              type="button"
                            >
                              Edit
                            </button>
                            <button
                              aria-label={`Delete request from ${item.name}`}
                              className="min-w-[60px] rounded-lg border border-rose-100 bg-white px-2 py-2 text-xs font-bold text-rose-700 transition hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50"
                              disabled={deletingId === item.id}
                              onClick={() => deleteEnquiry(item)}
                              type="button"
                            >
                              {deletingId === item.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!isLoading && enquiries.length === 0 && (
                      <tr>
                        <td className="px-5 py-14 text-center" colSpan={5}>
                          <p className="font-semibold text-slate-800">No requests found</p>
                          <p className="mt-1 text-sm text-slate-500">Try changing the search or selected filters.</p>
                        </td>
                      </tr>
                    )}
                    {isLoading && (
                      <tr>
                        <td className="px-5 py-10 text-center text-sm font-medium text-slate-500" colSpan={5}>
                          Loading requests...
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 p-4 sm:p-6 xl:hidden">
                {enquiries.length > 0 && (
                  <div className="hidden grid-cols-[minmax(0,0.8fr)_minmax(0,1.25fr)_minmax(220px,0.8fr)] px-5 pb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400 lg:grid">
                    <span>Patient</span>
                    <span>Request details</span>
                    <span>Status &amp; actions</span>
                  </div>
                )}
                {enquiries.map((item, index) => (
                  <article
                    className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md sm:p-5"
                    key={item.id}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-1.5 ${
                        statusAccentClassNames[item.status] || 'bg-slate-300'
                      }`}
                    />
                    <div className="grid gap-4 pl-1 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.25fr)_minmax(220px,0.8fr)] lg:items-center">
                      <div className="min-w-0">
                        <div className="flex min-w-0 items-start gap-2">
                          <span
                            aria-label={`Serial number ${getSerialNumber(index)}`}
                            className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 px-2 text-[10px] font-bold tabular-nums text-slate-500"
                          >
                            #{getSerialNumber(index)}
                          </span>
                          <h3 className="break-words font-bold text-slate-900">{item.name}</h3>
                        </div>
                        <span className={`mt-1.5 inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
                          item.type === 'appointment'
                            ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-100'
                            : 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100'
                        }`}>
                          {item.type === 'appointment' ? 'Appointment request' : 'General enquiry'}
                        </span>
                        <a
                          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-50"
                          href={`tel:${item.phone}`}
                        >
                          <TbPhoneCall aria-hidden="true" className="h-4 w-4" />
                          {item.phone}
                        </a>
                        <p className="mt-2 text-[11px] font-medium text-slate-400">
                          Received {formatDate(item.createdAt)}
                        </p>
                      </div>

                      <div className="border-t border-slate-100 pt-4 lg:border-l lg:border-t-0 lg:py-1 lg:pl-5">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                          Request details
                        </p>
                        {item.type === 'appointment' ? (
                          <div className="mt-2">
                            <p className="font-semibold leading-5 text-slate-900">
                              {item.doctor || 'Doctor not assigned yet'}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {item.preferredDate ? (
                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                                  <TbCalendarClock aria-hidden="true" className="h-3.5 w-3.5 text-teal-700" />
                                  {item.preferredDate}{item.preferredTime ? ` · ${formatTime(item.preferredTime)}` : ''}
                                </span>
                              ) : (
                                <span className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800">
                                  Appointment date and time to be confirmed
                                </span>
                              )}
                              {getPatientAvailability(item) && (
                                <span className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                                  Patient availability: {getPatientAvailability(item)}
                                </span>
                              )}
                            </div>
                            {!item.patientAvailability && typeof item.nextAvailable === 'boolean' && (
                              <p className="mt-2 text-xs font-medium text-slate-600">
                                Next available: {item.nextAvailable ? 'Yes' : 'No'}
                              </p>
                            )}
                            {item.message && (
                              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                                <span className="font-semibold text-slate-700">Note: </span>
                                {item.message}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                            {item.message}
                          </p>
                        )}
                        {item.followUpNote && (
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-teal-800">
                            <span className="font-semibold">Follow-up: </span>
                            {item.followUpNote}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between lg:border-l lg:border-t-0 lg:py-1 lg:pl-5">
                        <label className="grid flex-1 gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                          Follow-up status
                          <select
                            aria-label={`Status for ${item.name}`}
                            className={`w-full rounded-xl px-3 py-2.5 text-xs font-bold capitalize outline-none ring-1 ring-inset focus:ring-2 focus:ring-teal-700/30 ${
                              statusClassNames[item.status] || 'bg-slate-100 text-slate-600 ring-slate-200'
                            }`}
                            onChange={(event) => updateStatus(item.id, event.target.value)}
                            value={item.status}
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                        </label>
                        <div className="flex gap-2">
                          <button
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800"
                            onClick={() => startEditing(item)}
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            className="flex-1 rounded-xl border border-rose-100 bg-white px-3 py-2.5 text-xs font-bold text-rose-700 transition hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50"
                            disabled={deletingId === item.id}
                            onClick={() => deleteEnquiry(item)}
                            type="button"
                          >
                            {deletingId === item.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
                {!isLoading && enquiries.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-14 text-center">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                      <TbClipboardList aria-hidden="true" className="h-6 w-6" />
                    </span>
                    <p className="mt-3 font-semibold text-slate-800">No requests found</p>
                    <p className="mt-1 text-sm text-slate-500">Try changing the selected filters.</p>
                  </div>
                )}
                {isLoading && (
                  <p className="py-6 text-center text-sm font-medium text-slate-500">Loading requests...</p>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <p className="text-xs font-medium text-slate-500">
                  Showing {firstItem}-{lastItem} of {total} requests
                  <span className="mx-2 text-slate-300">·</span>
                  Page {page} of {pageCount}
                </p>
                <div className="flex gap-2">
                  <button
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={page <= 1 || isLoading}
                    onClick={() => {
                      const previousPage = page - 1
                      setPage(previousPage)
                      loadEnquiries({ page: previousPage })
                    }}
                    type="button"
                  >
                    Previous
                  </button>
                  <button
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={page >= pageCount || isLoading}
                    onClick={() => {
                      const nextPage = page + 1
                      setPage(nextPage)
                      loadEnquiries({ page: nextPage })
                    }}
                    type="button"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
            )}

            <footer className="mt-6 flex flex-col justify-between gap-2 pb-4 text-xs text-slate-400 sm:flex-row">
              <p>Shree Krishna Hospital &amp; Care · Admin workspace</p>
              <p>Appointment requests are confirmed by the hospital team after follow-up.</p>
            </footer>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Admin
