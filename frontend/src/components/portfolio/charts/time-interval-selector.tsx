import type { ComponentProps } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TimeIntervalSelector(
  props: ComponentProps<typeof Tabs>
) {
  return (
    <Tabs {...props} defaultValue="1d">
      <TabsList className="h-7">
        <TabsTrigger className="px-2 text-xs" value="5m">
          5m
        </TabsTrigger>
        <TabsTrigger className="px-2 text-xs" value="1h">
          1h
        </TabsTrigger>
        <TabsTrigger className="px-2 text-xs" value="6h">
          6h
        </TabsTrigger>
        <TabsTrigger className="px-2 text-xs" value="1d">
          1d
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
