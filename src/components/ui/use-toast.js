import { toast as sonnerToast } from "sonner"

export function toast({ title, description, variant, ...props }) {
  if (variant === "destructive") {
    return sonnerToast.error(title || "Error", {
      description,
      ...props
    })
  }
  return sonnerToast(title, {
    description,
    ...props
  })
}

export function useToast() {
  return {
    toast
  }
}
