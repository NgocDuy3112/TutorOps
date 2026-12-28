import { useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ChevronLeft, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  createClass,
  getClass,
  updateClass,
  type ScheduleSlot,
  type TutorClass,
} from "@/api/classes"
import PageHeader from "@/components/layout/PageHeader"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { queryKeys } from "@/queries/keys"

const WEEKDAY_ITEMS = [
  { value: "1", label: "Thứ 2" },
  { value: "2", label: "Thứ 3" },
  { value: "3", label: "Thứ 4" },
  { value: "4", label: "Thứ 5" },
  { value: "5", label: "Thứ 6" },
  { value: "6", label: "Thứ 7" },
  { value: "0", label: "Chủ nhật" },
]

const WEEKDAY_LABELS: Record<string, string> = Object.fromEntries(
  WEEKDAY_ITEMS.map((item) => [item.value, item.label]),
)

type ClassFormProps = {
  initial: TutorClass | null
}

function ClassForm({ initial }: ClassFormProps) {
  const id = initial?.id
  const editing = Boolean(initial)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [name, setName] = useState(initial?.name ?? "")
  const [subject, setSubject] = useState(initial?.subject ?? "")
  const [price, setPrice] = useState(
    initial?.defaultPriceVnd == null ? "" : String(initial.defaultPriceVnd),
  )
  const [note, setNote] = useState(initial?.note ?? "")
  const [schedules, setSchedules] = useState<ScheduleSlot[]>(
    () => initial?.schedules.map((slot) => ({ ...slot })) ?? [],
  )

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: name.trim(),
        subject: subject.trim() || null,
        defaultPriceVnd: price.trim() === "" ? null : Number(price),
        note: note.trim() || null,
        schedules,
      }
      return editing ? updateClass(id ?? "", payload) : createClass(payload)
    },
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ["classes"] })
      void queryClient.invalidateQueries({ queryKey: ["sessions"] })
      toast.success(editing ? "Đã cập nhật lớp" : "Đã tạo lớp")
      navigate(`/classes/${saved.id}`)
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra.")
    },
  })

  function addSlot() {
    setSchedules((current) => [
      ...current,
      { weekday: 2, startTime: "18:00", endTime: "19:30" },
    ])
  }

  function updateSlot(index: number, patch: Partial<ScheduleSlot>) {
    setSchedules((current) =>
      current.map((slot, slotIndex) =>
        slotIndex === index ? { ...slot, ...patch } : slot,
      ),
    )
  }

  function removeSlot(index: number) {
    setSchedules((current) =>
      current.filter((_, slotIndex) => slotIndex !== index),
    )
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim() === "") {
      toast.error("Tên lớp là bắt buộc.")
      return
    }
    mutation.mutate()
  }

  return (
    <div className="space-y-5">
      <Link
        to={editing ? `/classes/${id}` : "/classes"}
        className="inline-flex items-center gap-0.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
        Lớp
      </Link>

      <PageHeader title={editing ? "Sửa lớp" : "Tạo lớp"} />

      <form onSubmit={submit} className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin lớp</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tên lớp</Label>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="subject">Môn học</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Học phí mặc định (₫)</Label>
                <Input
                  id="price"
                  type="number"
                  min={0}
                  step={1000}
                  inputMode="numeric"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="note">Ghi chú</Label>
              <Textarea
                id="note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lịch học</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {schedules.length === 0 ? (
              <p className="rounded-xl border border-dashed px-4 py-5 text-center text-sm text-muted-foreground">
                Lớp chưa có lịch cố định.
              </p>
            ) : (
              schedules.map((slot, index) => (
                <div
                  key={index}
                  className="space-y-3 rounded-xl border bg-background p-3"
                >
                  <div className="flex items-center gap-2">
                    <Select
                      items={WEEKDAY_LABELS}
                      value={String(slot.weekday)}
                      onValueChange={(value) => {
                        if (value != null) {
                          updateSlot(index, { weekday: Number(value) })
                        }
                      }}
                    >
                      <SelectTrigger className="w-full flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {WEEKDAY_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Xoá buổi học"
                      className="size-9 shrink-0 text-muted-foreground"
                      onClick={() => removeSlot(index)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor={`start-${index}`}
                        className="text-xs font-normal text-muted-foreground"
                      >
                        Bắt đầu
                      </Label>
                      <Input
                        id={`start-${index}`}
                        type="time"
                        value={slot.startTime}
                        onChange={(event) =>
                          updateSlot(index, { startTime: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor={`end-${index}`}
                        className="text-xs font-normal text-muted-foreground"
                      >
                        Kết thúc
                      </Label>
                      <Input
                        id={`end-${index}`}
                        type="time"
                        value={slot.endTime}
                        onChange={(event) =>
                          updateSlot(index, { endTime: event.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={addSlot}
            >
              <Plus />
              Thêm buổi
            </Button>
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Link
            to={editing ? `/classes/${id}` : "/classes"}
            className={buttonVariants({ variant: "outline", className: "flex-1 sm:flex-none" })}
          >
            Hủy
          </Link>
          <Button
            type="submit"
            className="flex-1 sm:flex-none"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Đang lưu..." : "Lưu"}
          </Button>
        </div>
      </form>
    </div>
  )
}

function ClassFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const { data: classItem, isPending } = useQuery({
    queryKey: queryKeys.class(id ?? ""),
    queryFn: () => getClass(id ?? ""),
    enabled: editing,
  })

  if (!editing) {
    return <ClassForm key="new" initial={null} />
  }

  if (isPending) {
    return <Skeleton className="h-64 w-full rounded-xl" />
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

  return <ClassForm key={classItem.id} initial={classItem} />
}

export default ClassFormPage
