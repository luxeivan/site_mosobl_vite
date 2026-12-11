import { useEffect } from "react";

/**
 * Закрытие модального окна по Esc.
 *
 * antd (`rc-dialog`) слушает Esc только на своей обёртке, то есть когда фокус
 * внутри окна. Если окно открыли кнопкой на странице и фокус остался на ней,
 * Esc молча не срабатывает — поэтому вешаем свой слушатель на документ.
 *
 * `skipWhenPopover` — не закрывать окно, если сверху открыт Popconfirm/Tooltip:
 * первый Esc должен закрывать его.
 *
 *   useEscToClose(open, onClose);
 */
export default function useEscToClose(open, onClose, { skipWhenPopover = true } = {}) {
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (
        skipWhenPopover &&
        document.querySelector(".ant-popover:not(.ant-popover-hidden)")
      ) {
        return;
      }
      onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, skipWhenPopover]);
}
