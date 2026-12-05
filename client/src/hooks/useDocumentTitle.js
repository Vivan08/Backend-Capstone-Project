import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | TunaCore Labs` : 'TunaCore Labs | PC Components & Peripherals';
  }, [title]);
}
