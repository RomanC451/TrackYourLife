import { FormProvider, useWatch } from "react-hook-form";
import { useEffect } from "react";
import { toast } from "sonner";

import ButtonWithLoading from "@/components/ui/button-with-loading";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useCustomForm from "@/components/forms/useCustomForm";
import { getDateOnly } from "@/lib/date";
import type { BookDto } from "@/services/openapi";
import { BookStatus } from "@/services/openapi";

import {
  bookFormSchema,
  type BookFormValues,
} from "../schemas/bookSchema";
import {
  bookStatusOptions,
  normalizeBookStatus,
  showsFinishedFields,
  showsStartingDate,
} from "../schemas/bookStatusUtils";
import { STATUS_LABEL } from "../../ui/ReadingDisplay";
import {
  readingInputClass,
  readingLabelClass,
  readingPrimaryButtonClass,
} from "../../ui/readingUi";

type BookFormProps = {
  defaultValues?: Partial<BookFormValues>;
  onSubmit: (values: BookFormValues) => Promise<void>;
  submitLabel: string;
  isSubmitting?: boolean;
};

function toDateInputValue(value?: string | null) {
  if (!value) return undefined;
  return value.slice(0, 10);
}

export function bookDtoToFormValues(book: BookDto): BookFormValues {
  const status = normalizeBookStatus(book.status);
  const needsStartDate =
    status === BookStatus.Ongoing || status === BookStatus.Finished;

  return {
    title: book.title,
    author: book.author,
    totalPages: book.totalPages,
    currentPage: book.currentPage,
    status,
    startingDate:
      toDateInputValue(book.startingDate) ??
      (needsStartDate ? getDateOnly(new Date()) : undefined),
    finishDate:
      toDateInputValue(book.finishDate) ??
      (status === BookStatus.Finished ? getDateOnly(new Date()) : undefined),
    rating: book.rating,
  };
}

const emptyDefaults: BookFormValues = {
  title: "",
  author: "",
  totalPages: 1,
  currentPage: 0,
  status: BookStatus.NotStarted,
};

function BookForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isSubmitting,
}: BookFormProps) {
  const form = useCustomForm({
    formSchema: bookFormSchema,
    defaultValues: { ...emptyDefaults, ...defaultValues },
    onSubmit,
    shouldUnregister: false,
  });

  const status = normalizeBookStatus(
    useWatch({
      control: form.form.control,
      name: "status",
      defaultValue: form.form.getValues("status"),
    }),
  );

  const showStartingDate = showsStartingDate(status);
  const showFinishedFields = showsFinishedFields(status);

  useEffect(() => {
    if (status === BookStatus.NotStarted) {
      form.form.setValue("startingDate", undefined);
      form.form.setValue("finishDate", undefined);
      form.form.setValue("rating", undefined);
      return;
    }

    if (!form.form.getValues("startingDate")) {
      form.form.setValue("startingDate", getDateOnly(new Date()), {
        shouldValidate: true,
      });
    }

    if (status === BookStatus.Ongoing) {
      form.form.setValue("finishDate", undefined);
      form.form.setValue("rating", undefined);
      return;
    }

    if (!form.form.getValues("finishDate")) {
      form.form.setValue("finishDate", getDateOnly(new Date()), {
        shouldValidate: true,
      });
    }
  }, [status, form.form]);

  const handleFormSubmit = form.form.handleSubmit(onSubmit, (errors) => {
    const messages = Object.values(errors)
      .map((error) => error?.message)
      .filter((message): message is string => Boolean(message));

    if (messages.length > 0) {
      toast.error(messages.join(" · "));
    }
  });

  return (
    <FormProvider {...form.form}>
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <label htmlFor="title" className={readingLabelClass}>
                  Title
                </label>
                <FormControl>
                  <input
                    id="title"
                    maxLength={300}
                    placeholder="The Left Hand of Darkness"
                    className={readingInputClass}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.form.control}
            name="author"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <label htmlFor="author" className={readingLabelClass}>
                  Author
                </label>
                <FormControl>
                  <input
                    id="author"
                    maxLength={300}
                    placeholder="Ursula K. Le Guin"
                    className={readingInputClass}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.form.control}
            name="totalPages"
            render={({ field }) => (
              <FormItem>
                <label htmlFor="totalPages" className={readingLabelClass}>
                  Total pages
                </label>
                <FormControl>
                  <input
                    id="totalPages"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    step={1}
                    className={`${readingInputClass} tabular`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.form.control}
            name="currentPage"
            render={({ field }) => (
              <FormItem>
                <label htmlFor="currentPage" className={readingLabelClass}>
                  Current page
                </label>
                <FormControl>
                  <input
                    id="currentPage"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    className={`${readingInputClass} tabular`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <label htmlFor="status" className={readingLabelClass}>
                  Status
                </label>
                <Select
                  onValueChange={field.onChange}
                  value={normalizeBookStatus(field.value)}
                >
                  <FormControl>
                    <SelectTrigger id="status" className={readingInputClass}>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {bookStatusOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {STATUS_LABEL[option]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          {showStartingDate && (
            <FormField
              control={form.form.control}
              name="startingDate"
              render={({ field }) => (
                <FormItem>
                  <label htmlFor="startingDate" className={readingLabelClass}>
                    Starting date
                  </label>
                  <FormControl>
                    <input
                      id="startingDate"
                      type="date"
                      className={readingInputClass}
                      value={field.value ?? ""}
                      onChange={(event) =>
                        field.onChange(event.target.value || undefined)
                      }
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  </FormControl>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Left empty, this is set to today.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          {showFinishedFields && (
            <>
              <FormField
                control={form.form.control}
                name="finishDate"
                render={({ field }) => (
                  <FormItem>
                    <label htmlFor="finishDate" className={readingLabelClass}>
                      Finish date
                    </label>
                    <FormControl>
                      <input
                        id="finishDate"
                        type="date"
                        className={readingInputClass}
                        value={field.value ?? ""}
                        onChange={(event) =>
                          field.onChange(event.target.value || undefined)
                        }
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                    </FormControl>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Left empty, this is set to today.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <label htmlFor="rating" className={readingLabelClass}>
                      Rating (1–5)
                    </label>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      value={field.value ? String(field.value) : undefined}
                    >
                      <FormControl>
                        <SelectTrigger
                          id="rating"
                          aria-label="Rating (1–5)"
                          className={readingInputClass}
                        >
                          <SelectValue placeholder="Choose a rating" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {[1, 2, 3, 4, 5].map((value) => (
                          <SelectItem key={value} value={String(value)}>
                            {value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <ButtonWithLoading
            type="submit"
            isLoading={isSubmitting ?? false}
            className={readingPrimaryButtonClass}
          >
            {submitLabel}
          </ButtonWithLoading>
        </div>
      </form>
    </FormProvider>
  );
}

export default BookForm;
