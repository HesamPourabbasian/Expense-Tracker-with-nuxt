export type ConfirmTone = 'danger' | 'warning' | 'primary'

export interface ConfirmOptions {
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: ConfirmTone
}

interface ConfirmState {
  isOpen: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
  tone: ConfirmTone
}

let pendingResolver: ((accepted: boolean) => void) | null = null

export function useConfirm() {
  const state = useState<ConfirmState>('confirm_dialog_state', () => ({
    isOpen: false,
    title: 'تأیید عملیات',
    message: '',
    confirmLabel: 'تأیید',
    cancelLabel: 'انصراف',
    tone: 'danger'
  }))

  function resolveConfirm(accepted: boolean) {
    state.value.isOpen = false
    const resolver = pendingResolver
    pendingResolver = null
    resolver?.(accepted)
  }

  function confirm(input: string | ConfirmOptions): Promise<boolean> {
    if (pendingResolver) {
      pendingResolver(false)
      pendingResolver = null
    }

    const opts: ConfirmOptions = typeof input === 'string' ? { message: input } : input
    state.value = {
      isOpen: true,
      title: opts.title || 'تأیید عملیات',
      message: opts.message,
      confirmLabel: opts.confirmLabel || 'تأیید',
      cancelLabel: opts.cancelLabel || 'انصراف',
      tone: opts.tone || 'danger'
    }

    return new Promise<boolean>((resolve) => {
      pendingResolver = resolve
    })
  }

  return {
    state,
    confirm,
    resolveConfirm
  }
}
