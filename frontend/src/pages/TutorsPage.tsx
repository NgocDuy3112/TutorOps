import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { listTutors } from "@/api/tutors"
import type { Tutor } from "@/api/tutors"
import PageHeader from "@/components/layout/PageHeader"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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

function initials(tutor: Tutor) {
  return `${tutor.lastName[0] ?? ""}${tutor.firstName[0] ?? ""}`.toUpperCase()
}

function TutorsPage() {
  const { data: tutors = [], isPending } = useQuery({
    queryKey: queryKeys.tutors,
    queryFn: listTutors,
  })

  return (
    <div className="space-y-5">
      <PageHeader title="Gia sư" />
      {isPending ? (
        <div className="space-y-2.5">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ) : tutors.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Chưa có gia sư</EmptyTitle>
            <EmptyDescription>
              Danh sách gia sư sẽ hiển thị ở đây.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ItemGroup className="gap-2.5">
          {tutors.map((tutor) => (
            <Item
              key={tutor.id}
              variant="outline"
              className="rounded-xl bg-card px-3.5 py-3"
              render={<Link to={`/tutors/${tutor.id}`} />}
            >
              <ItemMedia>
                <Avatar size="lg">
                  <AvatarFallback>{initials(tutor)}</AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{fullName(tutor)}</ItemTitle>
                <ItemDescription>{tutor.email}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      )}
    </div>
  )
}

export default TutorsPage
