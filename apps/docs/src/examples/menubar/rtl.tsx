import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@tibeb-ui/navigation";
import { DirectionScope, PortalContainerProvider } from "@tibeb-ui/ui";
import { useState } from "react";

function Item({ label, shortcut }: { label: string; shortcut?: string }) {
  return (
    <MenubarItem>
      {label}
      {/* Shortcuts keep their key order inside a right-to-left menu. */}
      {shortcut ? <MenubarShortcut aria-hidden="true">{shortcut}</MenubarShortcut> : null}
    </MenubarItem>
  );
}

export default function MenubarRightToLeft() {
  const [scope, setScope] = useState<HTMLDivElement | null>(null);
  const [ruler, setRuler] = useState(true);
  const [language, setLanguage] = useState("ar");

  return (
    <DirectionScope dir="rtl" lang="ar" ref={setScope} className="w-full max-w-md">
      {/* Menus render inside the scope, so they open right to left too. */}
      <PortalContainerProvider container={scope}>
        <Menubar aria-label="المستند">
          <MenubarMenu>
            <MenubarTrigger>ملف</MenubarTrigger>
            <MenubarContent>
              <Item label="مستند جديد" shortcut="Ctrl+N" />
              <Item label="فتح…" shortcut="Ctrl+O" />
              <MenubarSub>
                <MenubarSubTrigger>مشاركة</MenubarSubTrigger>
                <MenubarSubContent>
                  <Item label="نسخ الرابط" />
                  <Item label="إرسال بالبريد" />
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem variant="destructive">حذف</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>تحرير</MenubarTrigger>
            <MenubarContent>
              <Item label="تراجع" shortcut="Ctrl+Z" />
              <Item label="إعادة" shortcut="Ctrl+Y" />
              <MenubarSeparator />
              <Item label="نسخ" shortcut="Ctrl+C" />
              <Item label="لصق" shortcut="Ctrl+V" />
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>عرض</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem checked={ruler} onCheckedChange={setRuler}>
                إظهار المسطرة
              </MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarLabel inset>اللغة</MenubarLabel>
              <MenubarRadioGroup value={language} onValueChange={setLanguage}>
                <MenubarRadioItem value="ar">العربية</MenubarRadioItem>
                {/* Amharic reads left to right; lang lets screen readers pronounce it. */}
                <MenubarRadioItem value="am" lang="am">
                  አማርኛ
                </MenubarRadioItem>
                <MenubarRadioItem value="en" lang="en">
                  English
                </MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </PortalContainerProvider>
    </DirectionScope>
  );
}
