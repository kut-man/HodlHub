import { type ChangeEvent, useState } from "react";
import { format, set } from "date-fns";
import { Calendar as CalendarIcon, Clock2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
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

interface DateTimePickerProps {
  value: Date;
  onValueChange: (value: Date) => void;
  errorMessage?: string;
}

export function DateTimePicker({
  value,
  onValueChange,
  errorMessage,
}: DateTimePickerProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const isInvalid = Boolean(errorMessage);

  const handleDaySelect = (day: Date | undefined) => {
    setIsCalendarOpen(false);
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
    <div className="grid grid-cols-2 gap-3">
      <Field>
        <FieldLabel id="date-label" htmlFor="date">
          Date
        </FieldLabel>
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger
            id="date"
            aria-labelledby="date-label date"
            render={
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent text-base font-normal tabular-nums md:text-sm"
              />
            }
          >
            <CalendarIcon
              data-icon="inline-start"
              className="text-muted-foreground"
            />
            {format(value, "PP")}
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="single"
              defaultMonth={value}
              selected={value}
              onSelect={handleDaySelect}
              disabled={{ after: new Date() }}
            />
          </PopoverContent>
        </Popover>
      </Field>

      <Field data-invalid={isInvalid || undefined}>
        <FieldLabel htmlFor="time">Time</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="time"
            type="time"
            value={format(value, "HH:mm")}
            onChange={handleTimeChange}
            aria-invalid={isInvalid}
            className="appearance-none tabular-nums [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
          />
          <InputGroupAddon>
            <Clock2 />
          </InputGroupAddon>
        </InputGroup>
        {isInvalid ? <FieldError>{errorMessage}</FieldError> : null}
      </Field>
    </div>
  );
}
