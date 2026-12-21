import { Tool } from "@tibeb-ui/ai";

export default function ToolStates() {
  return (
    <div className="grid w-full max-w-2xl gap-3">
      <Tool
        name="get_export_prices"
        title="Checked the export price board"
        status="completed"
        defaultOpen
        input={{ region: "Sidama", grade: "G1", process: "washed" }}
        output={{ usdPerKg: 6.85, changeOnWeek: "+2.4%", openLots: 14 }}
      />
      <Tool
        name="find_lots"
        title="Searching the Hawassa warehouse"
        status="running"
        input={{ warehouse: "Hawassa", status: "cleared" }}
      />
      <Tool name="book_truck" title="Book a truck to Djibouti" status="pending" />
      <Tool
        name="send_quote"
        title="Sending the quote"
        status="error"
        input={{ to: "buyer@example.com", lot: "SID-G1-0412" }}
        errorText="The mail server refused the attachment (over 10 MB)."
      />
    </div>
  );
}
