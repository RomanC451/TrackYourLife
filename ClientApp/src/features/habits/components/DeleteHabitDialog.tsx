import { Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

import { btnDanger, cancelCls, habitDialogClass } from "./habitUi";

type DeleteHabitDialogProps = {
  kind: "good" | "bad";
  name: string;
  onClose: () => void;
  onConfirm: () => void;
};

function DeleteHabitDialog({
  kind,
  name,
  onClose,
  onConfirm,
}: DeleteHabitDialogProps) {
  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className={cn(habitDialogClass, "p-0")}>
        <AlertDialogHeader className="space-y-1 px-4 pt-4 text-left sm:px-5">
          <AlertDialogTitle className="text-base font-semibold tracking-tight text-balance">
            Delete “{name}”?
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-0.5 text-[13px] leading-snug text-pretty text-muted-foreground">
            {kind === "good"
              ? "This removes the habit, its streaks and its full check-off history. It can’t be undone."
              : "This removes the habit and its slip history. It can’t be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row items-center justify-end gap-2 px-4 pt-4 pb-4 sm:space-x-0 sm:px-5 sm:pb-5">
          <AlertDialogCancel
            className={cn(
              cancelCls,
              "mt-0 border-0 bg-transparent shadow-none",
            )}
          >
            Keep habit
          </AlertDialogCancel>
          <AlertDialogAction className={btnDanger} onClick={onConfirm}>
            <Trash2 className="size-3.5" aria-hidden />
            Delete habit
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteHabitDialog;
