// A pretend assistant for the chat examples, so the docs work offline. In an app, replace
// askCoffeeDesk with a fetch to your server that streams the same kind of events.
import type { SourceItem, ToolStatus } from "@tibeb-ui/ai";

export type DeskEvent =
  | { type: "reasoning"; delta: string }
  | { type: "reasoning-end" }
  | {
      type: "tool";
      name: string;
      title: string;
      status: ToolStatus;
      input: object;
      output?: object;
    }
  | { type: "text"; delta: string }
  | { type: "sources"; sources: SourceItem[] };

interface Script {
  reasoning: string;
  tool?: { name: string; title: string; input: object; output: object };
  text: string;
  sources: SourceItem[];
}

const prices: Script = {
  reasoning:
    "The buyer wants today's FOB price for **washed Sidama Grade 1**. I'll check the export price board, convert at today's rate, and compare with last week so they can judge the trend.",
  tool: {
    name: "get_export_prices",
    title: "Checked the export price board",
    input: { region: "Sidama", grade: "G1", process: "washed", date: "2026-12-21" },
    output: { usdPerKg: 6.85, changeOnWeek: "+2.4%", birrPerUsd: 154.2, openLots: 14 },
  },
  text: `Washed **Sidama Grade 1** is trading at **$6.85/kg FOB** today, up 2.4% on last week.

| Coffee | USD/kg | ETB/kg |
| :-- | --: | --: |
| Sidama G1, washed | 6.85 | 1,056 |
| Sidama G2, washed | 5.90 | 910 |
| Guji G1, natural | 7.20 | 1,110 |

At that price a full container (320 bags of 60 kg) comes to about **$131,500**. Shall I draft a quote for the buyer in Hamburg?`,
  sources: [
    {
      title: "Export price board, 21 December",
      href: "https://example.org/coffee/prices/2026-12-21",
      description: "Daily FOB prices by region, grade and process.",
    },
    {
      title: "Exchange rates",
      href: "https://example.com/rates/etb",
      description: "Birr per US dollar, updated each morning.",
    },
    { title: "Price trends, December", href: "https://example.org/coffee/trends" },
  ],
};

const shipping: Script = {
  reasoning:
    "I need lots that are graded, bagged and cleared, with a truck free before the Djibouti cut-off on Friday.",
  tool: {
    name: "find_lots",
    title: "Searched the warehouse",
    input: { warehouse: "Hawassa", status: "cleared", shipBy: "2026-12-26" },
    output: { lots: ["SID-G1-0412", "GUJ-G1-0388", "SID-G2-0419"], trucksFree: 2 },
  },
  text: `Three lots in **Hawassa** can make Friday's cut-off for Djibouti:

1. \`SID-G1-0412\`, Sidama G1 washed, 320 bags
2. \`GUJ-G1-0388\`, Guji G1 natural, 160 bags
3. \`SID-G2-0419\`, Sidama G2 washed, 240 bags

Only **two trucks** are free, so the third lot would wait for Monday. See the [shipping calendar](https://example.com/ships/djibouti) for vessel dates.`,
  sources: [
    { title: "Hawassa warehouse stock", href: "https://example.org/warehouse/hawassa" },
    { title: "Djibouti vessel calendar", href: "https://example.com/ships/djibouti" },
  ],
};

const json: Script = {
  reasoning:
    "They want this week's lots in a format their ERP can import, so JSON with stable keys.",
  text: `Here are this week's lots as JSON:

\`\`\`json
[
  { "lot": "SID-G1-0412", "grade": "G1", "bags": 320, "usdPerKg": 6.85 },
  { "lot": "GUJ-G1-0388", "grade": "G1", "bags": 160, "usdPerKg": 7.2 },
  { "lot": "SID-G2-0419", "grade": "G2", "bags": 240, "usdPerKg": 5.9 }
]
\`\`\`

Weights are in 60 kg bags. Tell me if your ERP expects kilograms instead.`,
  sources: [],
};

const help: Script = {
  reasoning: "The question is outside what I have data for, so I'll say what I can help with.",
  text: "I can help with **export prices**, **lots in the warehouse** and **shipping dates**. Try asking for today's price of Sidama G1.",
  sources: [],
};

function scriptFor(question: string): Script {
  const text = question.toLowerCase();
  if (/json|erp|export (this|the) week/.test(text)) return json;
  if (/price|ዋጋ|cost|birr/.test(text)) return prices;
  if (/ship|djibouti|lot|truck/.test(text)) return shipping;
  return help;
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

/** Splits text into word-sized pieces, keeping spaces and line breaks. */
function pieces(text: string): string[] {
  return text.match(/\s*\S+/g) ?? [];
}

/** Streams the events of a scripted answer, like a server would. Stops when aborted. */
export async function* askCoffeeDesk(
  question: string,
  signal: AbortSignal,
): AsyncGenerator<DeskEvent> {
  const script = scriptFor(question);
  await wait(600, signal);
  for (const delta of pieces(script.reasoning)) {
    await wait(75, signal);
    yield { type: "reasoning", delta };
  }
  yield { type: "reasoning-end" };
  if (script.tool) {
    const { output, ...call } = script.tool;
    yield { type: "tool", ...call, status: "running" };
    await wait(1100, signal);
    yield { type: "tool", ...call, status: "completed", output };
  }
  for (const delta of pieces(script.text)) {
    await wait(28, signal);
    yield { type: "text", delta };
  }
  if (script.sources.length > 0) yield { type: "sources", sources: script.sources };
}
