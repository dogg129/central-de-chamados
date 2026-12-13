"use client"

import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

// Client Component: abre a confirmação (AlertDialog). O botão "Excluir chamado" envia
// o formulário oculto (ligado pelo atributo form=), que chama a Server Action.
// O servidor confere de novo se o usuário é administrador.
export function DeleteTicketButton({
  action,
  code,
}: {
  action: () => Promise<void>
  code: string
}) {
  const formId = `delete-${code}`
  return (
    <>
      <form id={formId} action={action} />
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" />}>Excluir</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Excluir chamado?</AlertDialogTitle>
          <AlertDialogDescription>
            O chamado {code} será excluído. Essa ação é permanente.
          </AlertDialogDescription>
          <div className="mt-2 flex justify-end gap-3">
            <AlertDialogClose render={<Button variant="outline" />}>Cancelar</AlertDialogClose>
            <Button type="submit" form={formId} variant="destructive">
              Excluir chamado
            </Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
