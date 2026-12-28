import { useQuery } from "@tanstack/react-query"
import { Link, useParams } from "react-router-dom"
import { ChevronLeft } from "lucide-react"
import { getTutor } from "@/api/tutors"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { fullName } from "@/lib/format"
import { queryKeys } from "@/queries/keys"

function TutorDetailPage() {
  const { id = "" } = useParams()
  const { data: tutor, isPending } = useQuery({
    queryKey: queryKeys.tutor(id),
    queryFn: () => getTutor(id),
  })

  if (isPending) {
    return <Skeleton className="h-40 w-full rounded-xl" />
  }

  if (!tutor) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Không tìm thấy gia sư.
        </p>
        <Link
          to="/tutors"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Gia sư
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Link
          to="/tutors"
          className="inline-flex items-center gap-0.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Gia sư
        </Link>
        <h1 className="font-heading text-xl font-semibold tracking-tight">
          {fullName(tutor)}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Email</p>
            <p className="mt-0.5">{tutor.email}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Môn dạy</p>
            <p className="mt-0.5">{tutor.subjects.join(", ") || "—"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default TutorDetailPage
