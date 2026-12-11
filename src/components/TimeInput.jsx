import { useState } from 'react'
import { getTimeParts, to24HourTime } from '../utils/time.js'

const timeSelectClassName = 'w-full min-w-0 rounded-xl border bg-white px-2 py-2.5 text-sm font-normal outline-none transition focus:ring-2'

export default function TimeInput({
  ariaLabel,
  name,
  onChange,
  required = false,
  value = '',
}) {
  const [parts, setParts] = useState(() => getTimeParts(value))

  const updatePart = (part, nextValue) => {
    const nextParts = { ...parts, [part]: nextValue }
    const nextTime = to24HourTime(nextParts.hour, nextParts.minute, nextParts.period)
    setParts(nextParts)
    onChange?.(nextTime)
  }

  return (
    <>
      {name && <input name={name} type="hidden" value={value || ''} />}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)] gap-2">
        <select
          aria-label={`${ariaLabel} hour`}
          className={`${timeSelectClassName} border-slate-300 focus:border-teal-500 focus:ring-teal-100`}
          onChange={(event) => updatePart('hour', event.target.value)}
          required={required}
          value={parts.hour}
        >
          <option value="">Hour</option>
          {Array.from({ length: 12 }, (_, index) => String(index + 1)).map((hour) => (
            <option key={hour} value={hour}>{hour}</option>
          ))}
        </select>
        <select
          aria-label={`${ariaLabel} minute`}
          className={`${timeSelectClassName} border-slate-300 focus:border-teal-500 focus:ring-teal-100`}
          onChange={(event) => updatePart('minute', event.target.value)}
          required={required}
          value={parts.minute}
        >
          <option value="">Min</option>
          {Array.from({ length: 60 }, (_, minute) => String(minute).padStart(2, '0')).map((minute) => (
            <option key={minute} value={minute}>{minute}</option>
          ))}
        </select>
        <select
          aria-label={`${ariaLabel} AM or PM`}
          className={`${timeSelectClassName} border-slate-300 focus:border-teal-500 focus:ring-teal-100`}
          onChange={(event) => updatePart('period', event.target.value)}
          required={required}
          value={parts.period}
        >
          <option value="">AM/PM</option>
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>
    </>
  )
}
