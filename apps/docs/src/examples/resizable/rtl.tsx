import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@tibeb-ui/layouts";
import { DirectionScope } from "@tibeb-ui/ui";

const chats = [
  { name: "ليلى حسن", text: "أرسلت لك جدول الرحلة إلى أديس أبابا." },
  { name: "عمر خالد", text: "الاجتماع غدًا في التاسعة صباحًا." },
  { name: "سارة يوسف", text: "شكرًا على الصور الجميلة!" },
];

export default function ResizableRtl() {
  return (
    <DirectionScope dir="rtl" lang="ar" className="w-full max-w-2xl">
      <ResizablePanelGroup className="h-64 rounded-xl border bg-surface text-sm">
        <ResizablePanel id="chats" defaultSize="38%" minSize="25%">
          <h3 className="border-b px-4 py-2.5 font-semibold">المحادثات</h3>
          <ul className="divide-y">
            {chats.map((chat) => (
              <li key={chat.name} className="grid gap-0.5 px-4 py-2.5">
                <span className="font-medium">{chat.name}</span>
                <span className="truncate text-muted-foreground">{chat.text}</span>
              </li>
            ))}
          </ul>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="تغيير حجم قائمة المحادثات" />
        <ResizablePanel id="conversation" minSize="35%">
          <div className="grid gap-3 p-4">
            <h3 className="font-semibold">ليلى حسن</h3>
            <p className="w-fit max-w-[85%] rounded-lg bg-muted px-3 py-2">
              أرسلت لك جدول الرحلة إلى أديس أبابا. نصل يوم الخميس.
            </p>
            <p className="ms-auto w-fit max-w-[85%] rounded-lg bg-primary px-3 py-2 text-primary-foreground">
              رائع، سأحجز الفندق اليوم.
            </p>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </DirectionScope>
  );
}
