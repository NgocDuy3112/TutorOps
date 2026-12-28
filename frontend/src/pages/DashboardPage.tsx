import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { listClasses, listSessions } from "@/api/classes"
import { listStudents } from "@/api/students"
import PageHeader from "@/components/layout/PageHeader"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { SESSION_STATUS_LABEL, todayKey } from "@/lib/format"
import { queryKeys } from "@/queries/keys"

function DashboardPage() {
  const studentsQuery = useQuery({
    queryKey: queryKeys.students,
    queryFn: listStudents,
  })
  const classesQuery = useQuery({
    queryKey: queryKeys.classes,
    queryFn: listClasses,
  })
  const sessionsQuery = useQuery({
    queryKey: queryKeys.sessions(),
    queryFn: () => listSessions(),
  })

  const loading =
    studentsQuery.isPending || classesQuery.isPending || sessionsQuery.isPending
  const today = todayKey()
  const todaySessions = (sessionsQuery.data ?? []).filter(
    (session) => session.date === today,
  )
  const classNames = new Map(
    (classesQuery.data ?? []).map((item) => [item.id, item.name]),
  )

  const stats = [
    { label: "Học sinh", value: studentsQuery.data?.length ?? 0 },
    { label: "Lớp", value: classesQuery.data?.length ?? 0 },
    { label: "Hôm nay", value: todaySessions.length },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="Tổng quan" />
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} size="sm">
            <CardHeader>
              <CardTitle className="text-xs font-normal text-muted-foreground sm:text-sm">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-7 w-10" />
              ) : (
                <p className="font-heading text-xl font-semibold sm:text-2xl">
                  {stat.value}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Buổi học hôm nay</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-14 w-full rounded-xl" />
          ) : todaySessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Không có buổi học nào hôm nay.
            </p>
          ) : (
            <ul className="divide-y">
              {todaySessions.map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <Link
                    to={`/classes/${session.classId}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {classNames.get(session.classId) ?? session.classId}
                  </Link>
                  <span className="flex items-center gap-2.5">
                    <span className="text-sm text-muted-foreground">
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
    </div>
  )
}

export default DashboardPage
