"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export type CalendarProps = React.HTMLAttributes<HTMLDivElement> & {
  month?: Date
  onMonthChange?: (month: Date) => void
  disabled?: (date: Date) => boolean
  disabledDays?: number[]
  fromDate?: Date
  toDate?: Date
}

function Calendar({
  className,
  month: monthDate,
  onMonthChange,
  ...props
}: CalendarProps) {
  const [month, setMonth] = React.useState(monthDate || new Date())

  const prevMonth = () => {
    const newMonth = new Date(month.getFullYear(), month.getMonth() - 1)
    setMonth(newMonth)
    onMonthChange?.(newMonth)
  }

  const nextMonth = () => {
    const newMonth = new Date(month.getFullYear(), month.getMonth() + 1)
    setMonth(newMonth)
    onMonthChange?.(newMonth)
  }

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const days: (number | null)[] = []
  const firstDay = getFirstDayOfMonth(month)
  const daysInMonth = getDaysInMonth(month)

  for (let i = 0; i < firstDay; i++) {
    days.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i)
  }

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]

  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

  return (
    <div className={cn("p-3", className)} {...props}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">
          {monthNames[month.getMonth()]} {month.getFullYear()}
        </h2>
        <div className="space-x-1">
          <button
            onClick={prevMonth}
            className="inline-flex items-center justify-center rounded-lg p-1 hover:bg-accent"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={nextMonth}
            className="inline-flex items-center justify-center rounded-lg p-1 hover:bg-accent"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {dayNames.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-muted-foreground">
            {day}
          </div>
        ))}
        {days.map((day, idx) => (
          <div
            key={idx}
            className={cn(
              "text-center text-sm",
              day === null ? "" : "rounded-lg border border-transparent p-2 hover:bg-accent cursor-pointer"
            )}
          >
            {day}
          </div>
        ))}
      </div>
    </div>
  )
}

export { Calendar }
