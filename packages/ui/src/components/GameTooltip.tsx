import { Tooltip, type TooltipProps } from '@mui/material';
import {
  cloneElement,
  useEffect,
  useId,
  useState,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
  type ReactElement,
} from 'react';

type TooltipMode = 'hover' | 'pinned' | 'focus' | 'touch';
export type GameTooltipProps = Omit<
  TooltipProps,
  | 'open'
  | 'onOpen'
  | 'onClose'
  | 'disableHoverListener'
  | 'disableFocusListener'
  | 'disableInteractive'
  | 'leaveDelay'
> & {
  interactive?: boolean;
};

/** Pointer hover belongs to the source. Alt lets the pointer enter an interactive tooltip. */
export function GameTooltip({
  children,
  id,
  title,
  interactive = false,
  slotProps,
  ...props
}: GameTooltipProps) {
  const generatedId = useId();
  const tooltipId = id ?? generatedId;
  const [mode, setMode] = useState<TooltipMode | null>(null);
  const child = children as ReactElement<HTMLAttributes<HTMLElement>>;
  const hasTitle = title === 0 || !!title;
  const open = mode !== null && hasTitle;

  function closeOnFocusExit(event: ReactFocusEvent) {
    const next = event.relatedTarget;

    if (
      next instanceof Element &&
      (next.closest('[data-game-tooltip-source]')?.getAttribute('data-game-tooltip-source') ===
        tooltipId ||
        document.getElementById(tooltipId)?.contains(next))
    ) {
      return;
    }

    setMode((current) => {
      return current === 'focus' ? null : current;
    });
  }

  useEffect(() => {
    if (!open) {
      return;
    }

    function switchSource(target: EventTarget | null) {
      const next = target instanceof Element && target.closest('[data-game-tooltip-source]');

      if (
        next &&
        next.getAttribute('data-game-tooltip-source') !== tooltipId &&
        !document.getElementById(tooltipId)?.contains(next)
      ) {
        setMode(null);
      }
    }

    function switchOnPointer(event: PointerEvent) {
      if (event.pointerType !== 'touch') {
        switchSource(event.target);
      }
    }

    function switchOnFocus(event: FocusEvent) {
      if (event.target instanceof Element && event.target.matches(':focus-visible')) {
        switchSource(event.target);
      }
    }

    function suppressBrowserAlt(event: KeyboardEvent) {
      if (event.key === 'Alt' && !event.ctrlKey) {
        event.preventDefault();
      }
    }

    function releaseAlt(event: KeyboardEvent) {
      suppressBrowserAlt(event);

      if (!event.altKey) {
        setMode((current) => {
          return current === 'pinned' ? null : current;
        });
      }
    }

    function dismiss() {
      setMode(null);
    }

    document.addEventListener('pointerover', switchOnPointer, true);
    document.addEventListener('focusin', switchOnFocus, true);
    window.addEventListener('keydown', suppressBrowserAlt, true);
    window.addEventListener('keyup', releaseAlt, true);
    window.addEventListener('blur', dismiss);

    return () => {
      document.removeEventListener('pointerover', switchOnPointer, true);
      document.removeEventListener('focusin', switchOnFocus, true);
      window.removeEventListener('keydown', suppressBrowserAlt, true);
      window.removeEventListener('keyup', releaseAlt, true);
      window.removeEventListener('blur', dismiss);
    };
  }, [open, tooltipId]);

  return (
    <Tooltip
      {...props}
      id={tooltipId}
      title={title}
      open={open}
      disableHoverListener
      disableFocusListener
      disableInteractive={!interactive}
      slotProps={{
        ...slotProps,
        transition: { timeout: 0 },
        popper: (ownerState) => {
          const popper =
            typeof slotProps?.popper === 'function'
              ? slotProps.popper(ownerState)
              : slotProps?.popper;

          return {
            ...popper,
            onBlur: (event) => {
              popper?.onBlur?.(event);

              closeOnFocusExit(event);
            },
          };
        },
      }}
      onOpen={() => {
        setMode('touch');
      }}
      onClose={(event) => {
        setMode((current) => {
          return event.type === 'keydown' || current === 'touch' ? null : current;
        });
      }}
    >
      {cloneElement(child, {
        ...(hasTitle ? { 'data-game-tooltip-source': tooltipId } : {}),
        onPointerEnter: (event) => {
          child.props.onPointerEnter?.(event);

          if (event.pointerType !== 'touch' && hasTitle) {
            setMode('hover');
          }
        },
        onPointerLeave: (event) => {
          child.props.onPointerLeave?.(event);

          if (event.pointerType !== 'touch') {
            setMode((current) => {
              return current === 'hover' ? (event.altKey ? 'pinned' : null) : current;
            });
          }
        },
        onFocus: (event) => {
          child.props.onFocus?.(event);

          if (event.target.matches(':focus-visible')) {
            setMode((current) => {
              return current === 'hover' ? current : 'focus';
            });
          }
        },
        onBlur: (event) => {
          child.props.onBlur?.(event);

          closeOnFocusExit(event);
        },
      })}
    </Tooltip>
  );
}
