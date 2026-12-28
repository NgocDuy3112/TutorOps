import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import type { TutorClass } from "@/api/classes"
import { listClasses } from "@/api/classes"
import CancelSessionDialog from "@/components/CancelSessionDialog"
import PageHeader from "@/components/layout/PageHeader"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { formatSchedules } from "@/lib/format"
import { queryKeys } from "@/queries/keys"

function ClassesPage() {
  const [cancellingClass, setCancellingClass] = useState<TutorClass | null>(
    null,
  )
  const { data: classes = [], isPending } = useQuery({
    queryKey: queryKeys.classes,
    queryFn: listClasses,
  })

  return (
    <div className="space-y-5">
      <PageHeader
        title="Lớp"
        action={
          <Link
            to="/classes/new"
            className={buttonVariants({ size: "sm" })}
          >
            <Plus />
            Tạo lớp
          </Link>
        }
      />

      {isPending ? (
        <div className="space-y-2.5">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : classes.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Chưa có lớp</EmptyTitle>
            <EmptyDescription>
              Tạo lớp để quản lý lịch học và buổi học.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="space-y-2.5">
          {classes.map((classItem) => (
            <Card key={classItem.id} size="sm">
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <Link
                    to={`/classes/${classItem.id}`}
                    className="font-medium hover:underline"
                  >
                    {classItem.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {formatSchedules(classItem.schedules)}
                  </p>
                </div>
                {classItem.schedules.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-destructive hover:text-destructive sm:w-auto"
                    onClick={() => setCancellingClass(classItem)}
                  >
                    Huỷ buổi học
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CancelSessionDialog
        classItem={cancellingClass}
        onOpenChange={(open) => {
          if (!open) setCancellingClass(null)
        }}
      />
    </div>
  )
}

export default ClassesPage
