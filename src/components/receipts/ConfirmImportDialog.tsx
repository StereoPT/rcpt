"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/constants/routes";
import { useCreateReceipt } from "@/hooks/receipt/useCreateReceipt";
import { formatCurrency } from "@/lib/formatter";
import type { CreateReceiptInput } from "@/schemas/receipt";
import { format } from "date-fns";
import { TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";

type ConfirmImportDialogProps = {
  receipt: CreateReceiptInput;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const ConfirmImportDialog = ({
  receipt,
  open,
  onOpenChange,
}: ConfirmImportDialogProps) => {
  const router = useRouter();
  const { mutateAsync, isPending } = useCreateReceipt();

  // Same rule as the review form: blank or invalid amounts count as 0.
  const amount = (value: number) => (Number.isFinite(value) ? value : 0);
  const sum = receipt.lineItems.reduce(
    (acc, item) => acc + amount(item.netAmount),
    0,
  );
  const difference = Math.round((amount(receipt.total) - sum) * 100) / 100;

  const handleConfirm = async () => {
    try {
      await mutateAsync(receipt);
      onOpenChange(false);
      router.push(ROUTES.receipts);
    } catch {
      onOpenChange(false);
    }
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Import Receipt</DialogTitle>
          <DialogDescription>
            Review the details below before importing.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Store</p>
            <p className="mt-1 truncate font-semibold">{receipt.store}</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Date</p>
            <p className="mt-1 font-semibold">{format(receipt.date, "PP")}</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="mt-1 font-semibold tabular-nums">
              {formatCurrency(receipt.total)}
            </p>
          </div>
          <div className="col-span-3 rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Line Items</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {receipt.lineItems.length}
            </p>
          </div>
        </div>

        {difference !== 0 && (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertTitle>Line Items do not match the total</AlertTitle>
            <AlertDescription>
              The total is {formatCurrency(Math.abs(difference))}{" "}
              {difference > 0 ? "more" : "less"} than the sum of the Line Items
              ({formatCurrency(sum)}). You can still import.
            </AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <DialogClose
            disabled={isPending}
            render={<Button variant="outline" />}
          >
            Cancel
          </DialogClose>
          <Button disabled={isPending} onClick={handleConfirm}>
            {isPending && <Spinner />}
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
