import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CalendarX2 } from "lucide-react"
import { toast } from "sonner"
import { cancelSession, listSessions } from "@/api/classes"
import type { TutorClass } from "@/api/classes"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDateKey, todayKey } from "@/lib/format"
import { queryKeys } from "@/queries/keys"

type CancelSessionDialogProps = {
  classItem: TutorClass | null
  onOpenChange: (open: boolean) => void
}

function CancelSessionDialog({
  classItem,
  onOpenChange,
}: CancelSessionDialogProps) {
  const queryClient = useQueryClient()
  const classId = classItem?.id ?? ""

  const { data: sessions = [], isPending } = useQuery({
    queryKey: queryKeys.sessions(classId),
    queryFn: () => listSessions(classId),
    enabled: Boolean(classItem),
  })

  const mutation = useMutation({
    mutationFn: cancelSession,
    onSuccess: (session) => {
      void queryClient.invalidateQueries({ queryKey: ["sessions"] })
      toast.success(
        `Đã huỷ buổi học ${formatDateKey(session.date)} lúc ${session.startTime}`,
      )
      onOpenChange(false)
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra.")
    },
  })

  const upcoming = sessions.filter(
    (session) => session.status === "scheduled" && session.date >= todayKey(),
  )

  return (
    <Dialog open={Boolean(classItem)} onOpenChange={onOpenChange}>
      <DialogContent className="max-sm:top-auto max-sm:bottom-0 max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-b-none max-sm:rounded-t-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Huỷ buổi học</DialogTitle>
          <DialogDescription>
            Chọn buổi học muốn huỷ của lớp {classItem?.name}.
          </DialogDescription>
        </DialogHeader>

        {isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : upcoming.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center">
            <CalendarX2 className="size-5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Không còn buổi học nào sắp tới.
            </p>
          </div>
        ) : (
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {upcoming.map((session) => (
              <Button
                key={session.id}
                variant="outline"
                className="h-auto w-full justify-between rounded-xl px-3.5 py-3"
                disabled={mutation.isPending}
                onClick={() => mutation.mutate(session.id)}
              >
                <span className="font-medium">
                  {formatDateKey(session.date)}
                </span>
                <span className="text-muted-foreground">
                  {session.startTime}–{session.endTime}
                </span>
              </Button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default CancelSessionDialog
