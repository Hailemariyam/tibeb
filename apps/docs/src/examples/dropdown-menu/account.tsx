import { formatShortcut } from "@tibeb-ui/hooks";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@tibeb-ui/ui";
import {
  ChevronsUpDown,
  CreditCard,
  Languages,
  LifeBuoy,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import { useState } from "react";

const languages = [
  { value: "en", label: "English" },
  { value: "am", label: "አማርኛ" },
  { value: "om", label: "Afaan Oromoo" },
];

export default function DropdownMenuAccount() {
  const [language, setLanguage] = useState("en");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-auto gap-3 py-1.5 ps-1.5 pe-3">
          <Avatar size="sm">
            <AvatarImage src="avatar-sample.svg" alt="" />
            <AvatarFallback>MA</AvatarFallback>
          </Avatar>
          <span className="grid text-start leading-tight">
            <span className="font-medium">Mekdes Alemu</span>
            <span className="text-xs font-normal text-muted-foreground">Selam Kitchen</span>
          </span>
          <ChevronsUpDown aria-hidden="true" className="ms-2 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60">
        <DropdownMenuLabel className="grid text-sm font-normal text-foreground">
          <span className="font-medium">Mekdes Alemu</span>
          <span className="truncate text-xs text-muted-foreground">
            mekdes@selamkitchen.example
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <User aria-hidden="true" /> Profile
            <DropdownMenuShortcut aria-hidden="true">
              {formatShortcut("mod+shift+p")}
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CreditCard aria-hidden="true" /> Billing
            <DropdownMenuShortcut aria-hidden="true">
              {formatShortcut("mod+b")}
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Settings aria-hidden="true" /> Settings
            <DropdownMenuShortcut aria-hidden="true">
              {formatShortcut("mod+,")}
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Languages aria-hidden="true" /> Language
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
                {languages.map((item) => (
                  <DropdownMenuRadioItem key={item.value} value={item.value} lang={item.value}>
                    {item.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LifeBuoy aria-hidden="true" /> Help and support
        </DropdownMenuItem>
        <DropdownMenuItem>
          <LogOut aria-hidden="true" /> Sign out
          <DropdownMenuShortcut aria-hidden="true">
            {formatShortcut("mod+shift+q")}
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
