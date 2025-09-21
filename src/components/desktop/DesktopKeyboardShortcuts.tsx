import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export const DesktopKeyboardShortcuts = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyboardShortcuts = (e: KeyboardEvent) => {
      // Only handle shortcuts when Ctrl/Cmd is pressed and no input is focused
      if (!e.ctrlKey && !e.metaKey) return;
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

      switch (e.key) {
        case '1':
          e.preventDefault();
          navigate('/');
          toast.info('Navigated to Dashboard');
          break;
        case '2':
          e.preventDefault();
          navigate('/editor');
          toast.info('Navigated to Item Editor');
          break;
        case '3':
          e.preventDefault();
          navigate('/checkin-out');
          toast.info('Navigated to Check In/Out');
          break;
        case '4':
          e.preventDefault();
          navigate('/checklist');
          toast.info('Navigated to Checklist');
          break;
        case '5':
          e.preventDefault();
          navigate('/logs');
          toast.info('Navigated to Activity Logs');
          break;
        case '6':
          e.preventDefault();
          navigate('/stock-alerts');
          toast.info('Navigated to Stock Alerts');
          break;
        case '7':
          e.preventDefault();
          navigate('/settings');
          toast.info('Navigated to Settings');
          break;
        case '/':
        case 'f':
          e.preventDefault();
          // Focus search field if available
          const searchInput = document.querySelector('[data-desktop-search]') as HTMLInputElement;
          if (searchInput) {
            searchInput.focus();
            searchInput.select();
            toast.info('Search focused');
          }
          break;
        case 'n':
          e.preventDefault();
          if (window.location.pathname === '/editor') {
            // Trigger new item creation
            const newButton = document.querySelector('[data-desktop-new-item]') as HTMLButtonElement;
            if (newButton) {
              newButton.click();
              toast.info('New item mode');
            }
          } else {
            navigate('/editor');
            toast.info('New item editor opened');
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyboardShortcuts);
    return () => document.removeEventListener('keydown', handleKeyboardShortcuts);
  }, [navigate]);

  return null; // This is a hooks-only component
};