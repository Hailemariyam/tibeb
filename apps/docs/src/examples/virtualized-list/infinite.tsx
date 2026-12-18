import { VirtualizedList } from "@tibeb-ui/data-display";
import { Avatar, AvatarFallback } from "@tibeb-ui/ui";
import { useCallback, useState } from "react";

interface Customer {
  id: number;
  name: string;
  branch: string;
}

const first = [
  "Abebe",
  "Hana",
  "Mekdes",
  "Dawit",
  "Selam",
  "Yonas",
  "Tigist",
  "Bereket",
  "Liya",
  "Samuel",
];
const last = ["Kebede", "Girma", "Alemu", "Tesfaye", "Haile", "Bekele", "Mengistu", "Assefa"];
const branches = [
  "Bole",
  "Piassa",
  "Merkato",
  "Hawassa",
  "Bahir Dar",
  "Adama",
  "Mekelle",
  "Dire Dawa",
];
const TOTAL = 240;
const PAGE = 30;

function customer(id: number): Customer {
  return {
    id,
    name: `${first[id % first.length]} ${last[(id * 3) % last.length]}`,
    branch: branches[(id * 5) % branches.length] ?? "Bole",
  };
}

// Stands in for GET /customers?offset=…&limit=30.
function fetchPage(offset: number): Promise<Customer[]> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      const count = Math.min(PAGE, TOTAL - offset);
      resolve(Array.from({ length: count }, (_, index) => customer(offset + index + 1)));
    }, 800);
  });
}

export default function VirtualizedListInfinite() {
  const [customers, setCustomers] = useState<Customer[]>(() =>
    Array.from({ length: PAGE }, (_, index) => customer(index + 1)),
  );
  const [loading, setLoading] = useState(false);

  const loadMore = useCallback(() => {
    setLoading(true);
    void fetchPage(customers.length).then((page) => {
      setCustomers((current) => [...current, ...page]);
      setLoading(false);
    });
  }, [customers.length]);

  return (
    <div className="grid w-full max-w-md gap-2">
      <VirtualizedList
        aria-label="Customers"
        items={customers}
        getItemKey={(item) => item.id}
        totalCount={TOTAL}
        hasMore={customers.length < TOTAL}
        loadingMore={loading}
        onEndReached={loadMore}
        estimateSize={56}
        height={320}
        renderItem={(item) => (
          <div className="flex items-center gap-3 px-4 py-2">
            <Avatar size="sm">
              <AvatarFallback>
                {item.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="grid">
              <span className="text-sm font-medium">{item.name}</span>
              <span className="text-xs text-muted-foreground">
                CIF {String(item.id).padStart(6, "0")} · {item.branch} branch
              </span>
            </div>
          </div>
        )}
      />
      <p className="text-sm text-muted-foreground">
        {customers.length} of {TOTAL} customers loaded. Scroll to load 30 more.
      </p>
    </div>
  );
}
