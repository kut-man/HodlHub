import {
  type ChangeEvent,
  type ComponentProps,
  useEffect,
  useRef,
} from "react";
import { format, set } from "date-fns";
import { Calendar as CalendarIcon, Clock2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function DayButton(props: ComponentProps<typeof CalendarDayButton>) {
  const ref = useRef<HTMLButtonElement>(null);
  const isFocused = props.modifiers.focused;

  useEffect(() => {
    if (isFocused) ref.current?.focus();
  }, [isFocused]);

  const propsWithRef = { ...props, ref };
  return <CalendarDayButton {...propsWithRef} />;
}

interface DateTimePickerProps {
  value: Date;
  onValueChange: (value: Date) => void;
}

export function DateTimePicker({ value, onValueChange }: DateTimePickerProps) {
  const handleDaySelect = (day: Date | undefined) => {
    if (!day) return;
    onValueChange(
      set(day, {
        hours: value.getHours(),
        minutes: value.getMinutes(),
        seconds: 0,
        milliseconds: 0,
      })
    );
  };

  const handleTimeChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.value) return;
    const [hours, minutes] = event.target.value.split(":").map(Number);
    onValueChange(set(value, { hours, minutes, seconds: 0, milliseconds: 0 }));
  };

  return (
    <Field>
      <FieldLabel>Date &amp; Time</FieldLabel>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal tabular-nums"
            />
          }
        >
          <CalendarIcon
            data-icon="inline-start"
            className="text-muted-foreground"
          />
          {format(value, "PPP · HH:mm")}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="flex w-auto flex-col gap-3 p-3"
        >
          <Calendar
            mode="single"
            components={{ DayButton }}
            selected={value}
            onSelect={handleDaySelect}
            disabled={{ after: new Date() }}
            className="p-0"
          />
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="time-from">Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  onChange={handleTimeChange}
                  value={format(value, "HH:mm")}
                  id="time-from"
                  type="time"
                  className="appearance-none tabular-nums [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
                <InputGroupAddon>
                  <Clock2 className="text-muted-foreground" />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
        </PopoverContent>
      </Popover>
    </Field>
  );
}
