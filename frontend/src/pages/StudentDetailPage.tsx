import { useQuery } from "@tanstack/react-query"
import { Link, useParams } from "react-router-dom"
import { ChevronLeft } from "lucide-react"
import { listClasses } from "@/api/classes"
import { getStudent } from "@/api/students"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatSchedules, fullName } from "@/lib/format"
import { queryKeys } from "@/queries/keys"

function StudentDetailPage() {
  const { id = "" } = useParams()
  const { data: student, isPending } = useQuery({
    queryKey: queryKeys.student(id),
    queryFn: () => getStudent(id),
  })
  const { data: classes = [] } = useQuery({
    queryKey: queryKeys.classes,
    queryFn: listClasses,
  })

  if (isPending) {
    return <Skeleton className="h-40 w-full rounded-xl" />
  }

  if (!student) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Không tìm thấy học sinh.
        </p>
        <Link
          to="/students"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Học sinh
        </Link>
      </div>
    )
  }

  const studentClasses = classes.filter((item) =>
    item.studentIds.includes(student.id),
  )

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Link
          to="/students"
          className="inline-flex items-center gap-0.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Học sinh
        </Link>
        <h1 className="font-heading text-xl font-semibold tracking-tight">
          {fullName(student)}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Email</p>
            <p className="mt-0.5">{student.email || "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Điện thoại</p>
            <p className="mt-0.5">{student.phone}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Môn học</p>
            <p className="mt-0.5">{student.subjects.join(", ") || "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Ghi chú</p>
            <p className="mt-0.5">{student.notes || "—"}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lớp đang theo học</CardTitle>
        </CardHeader>
        <CardContent>
          {studentClasses.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Chưa tham gia lớp nào.
            </p>
          ) : (
            <ul className="divide-y text-sm">
              {studentClasses.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <Link
                    to={`/classes/${item.id}`}
                    className="font-medium hover:underline"
                  >
                    {item.name}
                  </Link>
                  <span className="text-muted-foreground">
                    {formatSchedules(item.schedules)}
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

export default StudentDetailPage
