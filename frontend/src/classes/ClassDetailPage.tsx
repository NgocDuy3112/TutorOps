import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardList,
  Coins,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatDeadline, formatVnd } from "../lib/format";
import { MobileShell } from "../layout/MobileShell";
import { EditAssignmentSheet } from "../assignments/EditAssignmentSheet";
import { EditClassSheet, type EditClassSection } from "./EditClassSheet";
import { toast } from "sonner";
import type { Student, TutorClass } from "./ClassesPage";
import { API } from "../lib/api";

type Assignment = {
  id: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  classNames?: string[];
  classIds?: string[];
  students: { id: string; name: string; status: string }[];
};

const CLASS_TAB_TRIGGER_CLASS =
  "min-h-10 rounded-xl px-3 text-sm font-bold transition-colors hover:translate-y-0 hover:text-primary text-slate-700 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm data-[state=active]:hover:text-primary-foreground";

export function ClassDetailPage() {
  const { classId = "" } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<TutorClass | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editSection, setEditSection] = useState<EditClassSection | "full" | null>(
    null,
  );
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [deleting, setDeleting] = useState<Assignment | null>(null);
  const [togglingAuto, setTogglingAuto] = useState(false);

  const classAssignments = useMemo(
    () => assignments.filter((a) => (a.classIds ?? []).includes(classId)),
    [assignments, classId],
  );

  async function load() {
    setLoading(true);
    try {
      const [classes, studentsResponse, assignmentsResponse] = await Promise.all([
        fetch(`${API}/classes`),
        fetch(`${API}/students`),
        fetch(`${API}/assignments`),
      ]);
      if (!classes.ok || !studentsResponse.ok || !assignmentsResponse.ok)
        throw new Error("Không thể tải lớp.");
      const all: TutorClass[] = await classes.json();
      setItem(all.find((x) => x.id === classId) ?? null);
      setStudents(await studentsResponse.json());
      setAssignments(await assignmentsResponse.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, [classId]);

  // Toggle auto-schedule straight from the info card. PATCH replaces every
  // field, so send the full payload built from the current item.
  async function toggleAutoSchedule(checked: boolean) {
    if (!item) return;
    setTogglingAuto(true);
    setItem({ ...item, autoSchedule: checked });
    try {
      const response = await fetch(`${API}/classes/${item.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          defaultPriceVnd: item.defaultPriceVnd,
          pricingMode: item.pricingMode ?? "per_session",
          autoSchedule: item.schedules?.length ? checked : false,
          schedules: item.schedules ?? [],
          note: item.note ?? null,
        }),
      });
      if (!response.ok) throw new Error();
    } catch {
      setItem(item); // revert on failure
      setError("Không thể đổi nhắc buổi dạy. Vui lòng thử lại.");
    } finally {
      setTogglingAuto(false);
    }
  }
  const available = useMemo(
    () =>
      students.filter(
        (s) =>
          !item?.students.some((x) => x.id === s.id) &&
          s.name
            .toLocaleLowerCase("vi")
            .includes(search.toLocaleLowerCase("vi")),
      ),
    [students, item, search],
  );
  const [removing, setRemoving] = useState<Student | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [tab, setTab] = useState<"assignments" | "students" | "info">(
    "assignments",
  );

  async function removeStudent() {
    if (!removing) return;
    const response = await fetch(
      `${API}/classes/${classId}/students/${removing.id}`,
      { method: "DELETE" },
    );
    if (response.ok) {
      void load();
      toast.success(`Đã bỏ ${removing.name} khỏi lớp`);
    }
    setRemoving(null);
  }

  async function addStudent(student: Student) {
    setAdding(student.id);
    try {
      const response = await fetch(
        `${API}/classes/${classId}/students/${student.id}`,
        { method: "POST" },
      );
      if (response.ok) void load();
    } finally {
      setAdding(null);
    }
  }
  async function deleteAssignment() {
    if (!deleting) return;
    const response = await fetch(`${API}/assignments/${deleting.id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      setError("Không thể xóa bài tập. Vui lòng thử lại.");
    } else {
      setAssignments((current) => current.filter((a) => a.id !== deleting.id));
      toast.success(`Đã xoá bài tập “${deleting.title}”`);
      setDeleting(null);
    }
  }

  return (
    <MobileShell>
      <Tabs
        className="contents"
        value={tab}
        onValueChange={(value) =>
          setTab(value as "assignments" | "students" | "info")
        }
      >
      <header className="sticky top-0 z-30 border-b bg-white">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <Button asChild variant="link" className="h-auto p-0 text-primary">
            <Link to="/classes">
              <ArrowLeft size={16} />
              Lớp
            </Link>
          </Button>
          <div className="mt-3 flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-1.5">
              <h1 className="min-w-0 truncate text-2xl font-bold">
                {item?.name || "Lớp"}
              </h1>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0 rounded-lg text-slate-400 hover:text-primary"
                aria-label="Sửa tên lớp"
                onClick={() => setEditSection("full")}
              >
                <Pencil size={15} />
              </Button>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                size="sm"
                className="min-h-10 rounded-2xl px-2.5 text-xs"
                onClick={
                  tab === "assignments"
                    ? () => navigate(`/assignments/new?classId=${classId}`)
                    : () => {
                        setTab("students");
                        setAddOpen(true);
                      }
                }
              >
                <Plus size={14} />
                {tab === "assignments" ? "Thêm bài tập" : "Thêm học sinh"}
              </Button>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 lg:max-w-6xl">
        {loading ? (
          <p className="flex gap-2 text-sm text-muted-foreground">
            <Loader2 className="animate-spin" size={17} />
            Đang tải...
          </p>
        ) : error ? (
          <Card className="border-red-100 bg-red-50">
            <CardContent className="p-4 text-sm text-red-700">
              {error}
            </CardContent>
          </Card>
        ) : !item ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              Không tìm thấy lớp.
            </CardContent>
          </Card>
        ) : (
          <>
            <TabsList
              aria-label="Nội dung lớp"
              className="grid h-auto w-full grid-cols-3 gap-1 rounded-2xl bg-primary/10 p-1"
            >
              <TabsTrigger
                value="info"
                className={CLASS_TAB_TRIGGER_CLASS}
              >
                Thông tin
              </TabsTrigger>
              <TabsTrigger
                value="assignments"
                className={CLASS_TAB_TRIGGER_CLASS}
              >
                Bài tập ({classAssignments.length})
              </TabsTrigger>
              <TabsTrigger
                value="students"
                className={CLASS_TAB_TRIGGER_CLASS}
              >
                Học sinh ({item.students.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="assignments">
            <section className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-4">
              <div className="space-y-2">
                {classAssignments.length ? (
                  classAssignments.map((assignment) => (
                    <ClassAssignmentCard
                      key={assignment.id}
                      assignment={assignment}
                      onInbox={() =>
                        navigate(`/assignments/${assignment.id}/submissions`)
                      }
                      onEdit={() => setEditing(assignment)}
                      onDelete={() => setDeleting(assignment)}
                      onCopied={() => toast.success("Đã sao chép link nộp bài")}
                    />
                  ))
                ) : (
                  <Empty className="rounded-3xl border border-dashed px-6 py-12">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <FileText className="size-7" />
                      </EmptyMedia>
                      <EmptyTitle>Chưa có bài tập</EmptyTitle>
                      <EmptyDescription>
                        Giao bài tập cho lớp này với deadline rõ ràng.
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button
                        className="min-h-11 rounded-2xl"
                        onClick={() =>
                          navigate(`/assignments/new?classId=${classId}`)
                        }
                      >
                        <Plus size={16} />
                        Tạo bài tập
                      </Button>
                    </EmptyContent>
                  </Empty>
                )}
              </div>
            </section>
            </TabsContent>
            <TabsContent value="students">
            <>
            <section className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-4">
              <div className="space-y-2">
                {item.students.length ? (
                  item.students.map((s) => (
                    <Card
                      key={s.id}
                      className="rounded-3xl border-slate-200 shadow-sm shadow-slate-200/70"
                    >
                      <CardContent className="flex items-center gap-3 p-4">
                        <Link
                          to={`/students/${s.id}`}
                          className="flex min-w-0 flex-1 items-center gap-3"
                          aria-label={`Xem hồ sơ ${s.name}`}
                        >
                          <span
                            className="grid size-10 shrink-0 place-items-center rounded-full bg-violet-50 text-sm font-bold text-primary"
                            aria-hidden
                          >
                            {s.name.charAt(0).toUpperCase()}
                          </span>
                          <strong className="min-w-0 truncate">{s.name}</strong>
                        </Link>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="min-h-10 min-w-10 shrink-0 rounded-2xl text-red-600 hover:bg-red-50 hover:text-red-700"
                          aria-label={`Bỏ ${s.name} khỏi lớp`}
                          onClick={() => setRemoving(s)}
                        >
                          <UserMinus size={16} />
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Empty className="rounded-3xl border border-dashed px-6 py-12">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <UserPlus className="size-7" />
                      </EmptyMedia>
                      <EmptyTitle>Lớp chưa có học sinh</EmptyTitle>
                      <EmptyDescription>
                        Thêm học sinh để bắt đầu quản lý buổi dạy và học phí của lớp.
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button
                        className="min-h-11 rounded-2xl"
                        onClick={() => setAddOpen(true)}
                      >
                        <UserPlus size={16} />
                        Thêm học sinh
                      </Button>
                    </EmptyContent>
                  </Empty>
                )}
              </div>
              {addOpen && (
                <div className="mt-3 space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Tìm học sinh"
                      aria-label="Tìm học sinh"
                      className="min-h-11 rounded-2xl pl-9"
                    />
                  </div>
                  <div className="space-y-1">
                    {available.length === 0 ? (
                      <p className="p-3 text-center text-sm text-muted-foreground">
                        {search.trim()
                          ? "Không tìm thấy học sinh."
                          : "Tất cả học sinh đã ở trong lớp này."}
                      </p>
                    ) : (
                      available.map((s) => (
                        <div
                          key={s.id}
                          className="flex min-h-12 items-center gap-3 rounded-xl px-2 transition-colors hover:bg-slate-50"
                        >
                          <span
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-500"
                            aria-hidden
                          >
                            {s.name.charAt(0).toUpperCase()}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                            {s.name}
                          </span>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="min-h-9 min-w-9 shrink-0 rounded-xl text-primary hover:bg-primary/10 hover:text-primary"
                            aria-label={`Thêm ${s.name} vào lớp`}
                            disabled={adding === s.id}
                            onClick={() => void addStudent(s)}
                          >
                            {adding === s.id ? (
                              <Loader2 className="animate-spin" size={15} />
                            ) : (
                              <UserPlus size={15} />
                            )}
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </section>
            </>
            </TabsContent>
            <TabsContent value="info">
            <>
            <InfoCard title="Thông tin lớp" onEdit={() => setEditSection("full")}>
              <InfoRow
                label="Học phí"
                value={
                  item.defaultPriceVnd != null
                    ? `${formatVnd(item.defaultPriceVnd)}${
                        item.pricingMode === "per_hour"
                          ? "/giờ"
                          : item.pricingMode === "per_month"
                            ? "/tháng"
                            : "/buổi"
                      }`
                    : "Chưa đặt"
                }
              />
              {item.schedules?.length ? (
                <ScheduleWeekStrip slots={item.schedules} />
              ) : (
                <InfoRow label="Lịch cố định" value="Chưa có" />
              )}
              <div className="flex items-start justify-between gap-4">
                <dt className="shrink-0 text-muted-foreground">
                  Nhắc buổi trên lịch
                </dt>
                <dd>
                  <Switch
                    checked={item.autoSchedule}
                    disabled={togglingAuto}
                      aria-label="Nhắc buổi dạy trên lịch"
                    onCheckedChange={(checked) =>
                      void toggleAutoSchedule(checked)
                    }
                  />
                </dd>
              </div>
              <InfoRow label="Ghi chú" value={item.note || "—"} />
            </InfoCard>

            </>
            </TabsContent>
          </>
        )}
      </main>
      <AlertDialog open={Boolean(removing)} onOpenChange={(open) => !open && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bỏ học sinh khỏi lớp?</AlertDialogTitle>
            <AlertDialogDescription>
              {removing?.name} sẽ không còn trong lớp này. Học sinh vẫn được giữ trong hệ thống.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button type="button" variant="outline" onClick={() => setRemoving(null)}>Hủy</Button>
            <Button type="button" variant="destructive" onClick={() => void removeStudent()}>Xác nhận</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa bài tập?</AlertDialogTitle>
            <AlertDialogDescription>
              Bài “{deleting?.title}” sẽ được ẩn khỏi danh sách.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleting(null)}>
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void deleteAssignment()}
            >
              Xóa bài
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {editing && (
        <EditAssignmentSheet
          assignment={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void load();
          }}
        />
      )}
      {item && editSection && (
        <EditClassSheet
          classItem={item}
          section={editSection === "full" ? undefined : editSection}
          onClose={() => setEditSection(null)}
          onSaved={() => {
            setEditSection(null);
            void load();
          }}
          onDeleted={() => navigate("/classes")}
        />
      )}
      </Tabs>
    </MobileShell>
  );
}

function ClassAssignmentCard({
  assignment,
  onInbox,
  onEdit,
  onDelete,
  onCopied,
}: {
  assignment: Assignment;
  onInbox: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCopied: () => void;
}) {
  const submitted = assignment.students.filter(
    (student) => student.status === "submitted",
  ).length;
  const multiClass = (assignment.classNames?.length ?? 0) > 1;

  async function copyLink() {
    const response = await fetch(
      `${API}/assignments/${assignment.id}/submission-link`,
      { method: "POST" },
    );
    if (!response.ok) return;
    const { token } = await response.json();
    const link = `${window.location.origin}/assignment-submit/${token}`;
    await navigator.clipboard.writeText(link);
    onCopied();
  }

  return (
    <Card className="rounded-3xl border-slate-200 shadow-sm shadow-slate-200/70">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-primary">
            <FileText size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-bold">{assignment.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {assignment.dueAt
                ? `Deadline: ${formatDeadline(assignment.dueAt)}`
                : "Không có deadline"}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1">
              <Badge className="bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                Nộp {submitted}/{assignment.students.length}
              </Badge>
              {multiClass && (
                <Badge className="bg-violet-50 px-2 py-1 text-xs font-medium text-primary">
                  {assignment.classNames!.length} lớp
                </Badge>
              )}
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="min-h-10 min-w-10 rounded-2xl"
              aria-label="Sửa bài tập"
              onClick={onEdit}
            >
              <Pencil size={15} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="min-h-10 min-w-10 rounded-2xl text-red-600 hover:bg-red-50 hover:text-red-700"
              aria-label="Xóa bài tập"
              onClick={onDelete}
            >
              <Trash2 size={15} />
            </Button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-2xl"
            onClick={onInbox}
          >
            Xem bài làm
          </Button>
          <Button
            type="button"
            className="min-h-11 rounded-2xl"
            onClick={() => void copyLink()}
          >
            Tạo link nộp bài
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

const WEEKDAY_LABELS = [
  "CN",
  "T2",
  "T3",
  "T4",
  "T5",
  "T6",
  "T7",
];

/** Compact week strip: 7 day dots (T2→CN) + per-day detail lines below.
 * Scales with many sessions per day — dots only carry a count badge, the
 * detail list wraps freely instead of cramming times under each dot. */
function ScheduleWeekStrip({
  slots,
}: {
  slots: { weekday: number; startTime: string; endTime: string }[];
}) {
  const byDay = new Map<number, string[]>();
  for (const slot of slots) {
    const times = byDay.get(slot.weekday) ?? [];
    times.push(`${slot.startTime}–${slot.endTime}`);
    byDay.set(slot.weekday, times);
  }
  // Monday-first order reads more naturally for a VN school week.
  const order = [1, 2, 3, 4, 5, 6, 0];
  const activeDays = order.filter((day) => byDay.has(day));
  return (
    <div className="space-y-2.5">
      <div
        role="list"
        aria-label="Các ngày có lịch dạy trong tuần"
        className="grid grid-cols-7 gap-1"
      >
        {order.map((day) => {
          const count = byDay.get(day)?.length ?? 0;
          return (
            <div
              role="listitem"
              key={day}
              className="flex min-w-0 justify-center"
            >
              <span
                className={`relative grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                  count
                    ? "bg-primary text-primary-foreground"
                    : "bg-slate-100 text-slate-400"
                }`}
                aria-hidden
              >
                {WEEKDAY_LABELS[day]}
                {count > 1 && (
                  <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-slate-700 text-[9px] font-bold text-white">
                    {count}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <ul className="space-y-1 text-xs">
        {activeDays.map((day) => (
          <li key={day} className="flex min-w-0 items-baseline gap-2">
            <span
              className="shrink-0 font-bold text-slate-700"
              aria-hidden
            >
              {WEEKDAY_LABELS[day]}
            </span>
            <span className="min-w-0 text-muted-foreground">
              {byDay.get(day)!.join(" · ")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function InfoCard({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <Card className="rounded-3xl border-slate-200 shadow-sm shadow-slate-200/70">
      <CardContent className="p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            {title}
          </h3>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="min-h-9 min-w-9 rounded-xl"
            aria-label={`Sửa ${title.toLowerCase()}`}
            onClick={onEdit}
          >
            <Pencil size={14} />
          </Button>
        </div>
        <dl className="space-y-3 text-sm">{children}</dl>
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-semibold">{value}</dd>
    </div>
  );
}

function formatSchedule(slots: { weekday: number; startTime: string; endTime: string }[]) {
  return slots
    .map(
      (slot) =>
        `${WEEKDAY_LABELS[slot.weekday] ?? "?"} ${slot.startTime}–${slot.endTime}`,
    )
    .join(" · ");
}
