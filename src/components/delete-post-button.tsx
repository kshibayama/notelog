"use client";

type DeletePostButtonProps = {
  action: (formData: FormData) => Promise<void>;
  children: React.ReactNode;
  confirmMessage: string;
};

export function DeletePostButton({
  action,
  children,
  confirmMessage,
}: DeletePostButtonProps) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      <button className="button-danger" type="submit">
        {children}
      </button>
    </form>
  );
}
