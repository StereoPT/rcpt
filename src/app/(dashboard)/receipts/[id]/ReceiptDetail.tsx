"use client";

import { DeleteDialog } from "@/components/DeleteDialog";
import { LoadingState } from "@/components/LoadingState";
import { EditReceiptDialog } from "@/components/receipts/EditReceiptDialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROUTES } from "@/constants/routes";
import { useDeleteReceipt } from "@/hooks/receipt/useDeleteReceipt";
import { useReceipt } from "@/hooks/receipt/useReceipt";
import { formatCurrency } from "@/lib/formatter";
import { format } from "date-fns";
import { ArrowLeft, Pencil, Trash2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type ReceiptDetailProps = {
  id: string;
};

export const ReceiptDetail = ({ id }: ReceiptDetailProps) => {
  const { data: receipt, isPending } = useReceipt(id);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const router = useRouter();
  const { isPending: isDeleting, mutateAsync: deleteReceipt } =
    useDeleteReceipt(id);

  const handleDelete = async () => {
    await deleteReceipt();
    router.push(ROUTES.receipts);
  };

  if (isPending || !receipt) return <LoadingState />;

  const lineItemsSum = receipt.lineItems.reduce(
    (acc, item) => acc + item.netAmount,
    0,
  );
  const difference = Math.round((receipt.total - lineItemsSum) * 100) / 100;

  return (
    <>
      <div className="flex items-center gap-4">
        <Button
          aria-label="Back to Receipts"
          nativeButton={false}
          render={<Link href={ROUTES.receipts} />}
          size="icon"
          variant="outline"
        >
          <ArrowLeft />
        </Button>
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            {receipt.store}
          </h1>
          <p className="text-muted-foreground">
            {format(receipt.date, "PPP")} · {formatCurrency(receipt.total)}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button onClick={() => setShowEditDialog(true)} variant="outline">
            <Pencil /> Edit
          </Button>
          <Button
            onClick={() => setShowDeleteAlert(true)}
            variant="destructive"
          >
            <Trash2 /> Delete
          </Button>
        </div>
      </div>

      {showDeleteAlert && (
        <DeleteDialog
          description={
            <span>
              This will permanently delete the <b>{receipt.store}</b> Receipt
              and all of its Line Items. This action cannot be undone.
            </span>
          }
          isPending={isDeleting}
          onDelete={handleDelete}
          onOpenChange={setShowDeleteAlert}
          open={showDeleteAlert}
        />
      )}

      {showEditDialog && (
        <EditReceiptDialog
          onOpenChange={setShowEditDialog}
          open={showEditDialog}
          receipt={receipt}
        />
      )}

      {difference !== 0 && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>Line Items do not match the total</AlertTitle>
          <AlertDescription>
            The total is {formatCurrency(Math.abs(difference))}{" "}
            {difference > 0 ? "more" : "less"} than the sum of the Line Items.
            Check for missing or mis-read lines.
          </AlertDescription>
        </Alert>
      )}

      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Quantity</TableHead>
              <TableHead className="text-right">Net amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receipt.lineItems.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.description}</TableCell>
                <TableCell className="text-right">{item.quantity}</TableCell>
                <TableCell className="text-right">
                  {formatCurrency(item.netAmount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={2}>Line Items total</TableCell>
              <TableCell className="text-right">
                {formatCurrency(lineItemsSum)}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </>
  );
};
