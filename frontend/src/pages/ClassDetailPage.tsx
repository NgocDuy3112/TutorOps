import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link, useParams } from "react-router-dom"
import { ChevronLeft } from "lucide-react"
import { getClass, listSessions } from "@/api/classes"
import { listStudents } from "@/api/students"
import CancelSessionDialog from "@/components/CancelSessionDialog"
import PageHeader from "@/components/layout/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  formatDateKey,
  formatSchedules,
  fullName,
  SESSION_STATUS_LABEL,
  todayKey,
} from "@/lib/format"
import { queryKeys } from "@/queries/keys"

function ClassDetailPage() {
  const { id = "" } = useParams()
  const [cancelOpen, setCancelOpen] = useState(false)

  const { data: classItem, isPending } = useQuery({
    queryKey: queryKeys.class(id),
    queryFn: () => getClass(id),
  })
  const { data: students = [] } = useQuery({
    queryKey: queryKeys.students,
    queryFn: listStudents,
  })
  const { data: sessions = [] } = useQuery({
    queryKey: queryKeys.sessions(id),
    queryFn: () => listSessions(id),
  })

  if (isPending) {
    return <Skeleton className="h-40 w-full rounded-xl" />
  }

  if (!classItem) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Không tìm thấy lớp.</p>
        <Link
          to="/classes"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Lớp
        </Link>
      </div>
    )
  }

  const classStudents = students.filter((student) =>
    classItem.studentIds.includes(student.id),
  )
  const upcoming = sessions.filter((session) => session.date >= todayKey())

  return (
    <div className="space-y-5">
      <Link
        to="/classes"
        className="inline-flex items-center gap-0.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
        Lớp
      </Link>

      <PageHeader
        title={classItem.name}
        description={formatSchedules(classItem.schedules)}
        action={
          <>
            {classItem.schedules.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => setCancelOpen(true)}
              >
                Huỷ buổi học
              </Button>
            )}
            <Link
              to={`/classes/${classItem.id}/edit`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Sửa
            </Link>
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Học sinh ({classStudents.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {classStudents.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có học sinh.</p>
          ) : (
            <ul className="divide-y text-sm">
              {classStudents.map((student) => (
                <li key={student.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    to={`/students/${student.id}`}
                    className="font-medium hover:underline"
                  >
                    {fullName(student)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Buổi học</CardTitle>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Chưa có buổi học nào.
            </p>
          ) : (
            <ul className="divide-y text-sm">
              {upcoming.map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <span className="font-medium">
                    {formatDateKey(session.date)}
                  </span>
                  <span className="flex items-center gap-2.5">
                    <span className="text-muted-foreground">
                      {session.startTime}–{session.endTime}
                    </span>
                    <Badge
                      variant={
                        session.status === "cancelled"
                          ? "destructive"
                          : "outline"
                      }
                    >
                      {SESSION_STATUS_LABEL[session.status]}
                    </Badge>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <CancelSessionDialog
        classItem={cancelOpen ? classItem : null}
        onOpenChange={setCancelOpen}
      />
    </div>
  )
}

export default ClassDetailPage
