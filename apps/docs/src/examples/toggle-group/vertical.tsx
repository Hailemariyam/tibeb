import { ToggleGroup, ToggleGroupItem } from "@tibeb-ui/ui";
import { Bike, Car, Footprints, Mountain, Satellite, TrafficCone } from "lucide-react";

export default function ToggleGroupVertical() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <div className="grid gap-2">
        <p className="text-xs font-medium text-muted-foreground">Map layers</p>
        <ToggleGroup
          type="multiple"
          variant="outline"
          orientation="vertical"
          defaultValue={["traffic"]}
          aria-label="Map layers"
        >
          <ToggleGroupItem value="satellite" className="justify-start">
            <Satellite aria-hidden="true" /> Satellite
          </ToggleGroupItem>
          <ToggleGroupItem value="terrain" className="justify-start">
            <Mountain aria-hidden="true" /> Terrain
          </ToggleGroupItem>
          <ToggleGroupItem value="traffic" className="justify-start">
            <TrafficCone aria-hidden="true" /> Traffic
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="grid gap-2">
        <p className="text-xs font-medium text-muted-foreground">Travel mode</p>
        <ToggleGroup
          type="single"
          orientation="vertical"
          spacing={1}
          defaultValue="walk"
          aria-label="Travel mode"
        >
          <ToggleGroupItem value="drive" aria-label="Drive">
            <Car aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="cycle" aria-label="Cycle">
            <Bike aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="walk" aria-label="Walk">
            <Footprints aria-hidden="true" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}
