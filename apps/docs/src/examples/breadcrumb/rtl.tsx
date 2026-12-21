import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@tibeb-ui/navigation";
import { DirectionScope } from "@tibeb-ui/ui";

export default function BreadcrumbRtl() {
  return (
    <DirectionScope dir="rtl" lang="ar">
      {/* The landmark name is translated too; separators point the other way on their own. */}
      <Breadcrumb aria-label="مسار التنقل">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#/components/breadcrumb">الرئيسية</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#/components/breadcrumb">العملاء</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>شركة الحبشة للقهوة</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </DirectionScope>
  );
}
