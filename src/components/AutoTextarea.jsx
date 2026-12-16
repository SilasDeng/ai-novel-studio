import { forwardRef, useCallback, useEffect, useRef } from 'react';

const AutoTextarea = forwardRef(function AutoTextarea(
  { value, onChange, maxHeight = 160, minHeight = 44, className = '', ...props },
  forwardedRef,
) {
  const innerRef = useRef(null);

  const setRefs = useCallback(
    (node) => {
      innerRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );

  const resize = useCallback(() => {
    const node = innerRef.current;
    if (!node) return;
    node.style.height = 'auto';
    const next = Math.min(Math.max(node.scrollHeight, minHeight), maxHeight);
    node.style.height = `${next}px`;
  }, [maxHeight, minHeight]);

  useEffect(() => {
    resize();
  }, [value, resize]);

  return (
    <textarea
      {...props}
      ref={setRefs}
      rows={1}
      value={value}
      onChange={onChange}
      className={`auto-textarea ${className}`}
      style={{ maxHeight }}
    />
  );
});

export default AutoTextarea;
