import { Controller, Control, FieldValues, Path } from "react-hook-form";
import {
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface FormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "password";
}

const FormField = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = "text",
}: FormFieldProps<T>) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="gap-2">
          <FormLabel className="text-sm font-medium tracking-wide text-foreground/90">
            {label}
          </FormLabel>
          <FormControl>
            <Input
              type={type}
              placeholder={placeholder}
              {...field}
              className="h-12 rounded-xl border-border/70 bg-background/70 px-4 text-base shadow-sm shadow-black/15 transition-all duration-200 placeholder:text-muted-foreground/80 focus-visible:border-primary/70 focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </FormControl>
          <FormMessage className="text-xs font-medium" />
        </FormItem>
      )}
    />
  );
};

export default FormField;
