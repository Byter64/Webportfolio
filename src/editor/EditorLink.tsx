import React from 'react';
import { useNavigate } from '@keystar/ui/router';

/** Use Keystatic's configured router while preserving normal browser link actions. */
export function EditorLink({href, onClick, ...props}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {href:string}) {
  const navigate = useNavigate();
  return <a {...props} href={href} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (props.target && props.target !== '_self') || props.download !== undefined) return;
    event.preventDefault();
    navigate(href);
  }} />;
}
