import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"

function NotFoundPage() {
  return (
    <Empty className="min-h-[50dvh]">
      <EmptyHeader>
        <EmptyTitle>Không tìm thấy trang</EmptyTitle>
        <EmptyDescription>Đường dẫn này không tồn tại.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link
          to="/dashboard"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Về tổng quan
        </Link>
      </EmptyContent>
    </Empty>
  )
}

export default NotFoundPage
