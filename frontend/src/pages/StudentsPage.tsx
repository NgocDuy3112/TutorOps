import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { listStudents } from "@/api/students"
import type { Student } from "@/api/students"
import PageHeader from "@/components/layout/PageHeader"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"
import { fullName } from "@/lib/format"
import { queryKeys } from "@/queries/keys"

const STATUS_LABEL: Record<Student["status"], string> = {
  active: "Đang học",
  inactive: "Tạm nghỉ",
  archived: "Lưu trữ",
}

function initials(student: Student) {
  return `${student.lastName[0] ?? ""}${student.firstName[0] ?? ""}`.toUpperCase()
}

function StudentsPage() {
  const { data: students = [], isPending } = useQuery({
    queryKey: queryKeys.students,
    queryFn: listStudents,
  })

  return (
    <div className="space-y-5">
      <PageHeader title="Học sinh" />
      {isPending ? (
        <div className="space-y-2.5">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ) : students.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Chưa có học sinh</EmptyTitle>
            <EmptyDescription>
              Danh sách học sinh sẽ hiển thị ở đây.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ItemGroup className="gap-2.5">
          {students.map((student) => (
            <Item
              key={student.id}
              variant="outline"
              className="rounded-xl bg-card px-3.5 py-3"
              render={<Link to={`/students/${student.id}`} />}
            >
              <ItemMedia>
                <Avatar size="lg">
                  <AvatarFallback>{initials(student)}</AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{fullName(student)}</ItemTitle>
                <ItemDescription>{student.email || student.phone || "—"}</ItemDescription>
              </ItemContent>
              <Badge
                variant={
                  student.status === "active" ? "secondary" : "outline"
                }
              >
                {STATUS_LABEL[student.status]}
              </Badge>
            </Item>
          ))}
        </ItemGroup>
      )}
    </div>
  )
}

export default StudentsPage
