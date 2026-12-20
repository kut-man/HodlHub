import type { ComponentProps } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TimeIntervalSelector(
  props: ComponentProps<typeof Tabs>
) {
  return (
    <Tabs {...props} defaultValue="1d">
      <TabsList className="grid h-fit w-full grid-cols-4 p-[2px]">
        <TabsTrigger className="h-[28px]" value="5m">
          5m
        </TabsTrigger>
        <TabsTrigger className="h-[28px]" value="1h">
          1h
        </TabsTrigger>
        <TabsTrigger className="h-[28px]" value="6h">
          6h
        </TabsTrigger>
        <TabsTrigger className="h-[28px]" value="1d">
          1d
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
