import React, { useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Modal.css';

/**
 * Composant Modal générique pour éviter les chevauchements
 * 
 * Props:
 * - children: Contenu de la modale
 * - onClose: Fonction appelée pour fermer la modale
 * - isOpen: Booléen pour contrôler l'affichage
 * - title: Titre de la modale (optionnel)
 * - closeOnOverlayClick: Fermer en cliquant sur l'overlay (défaut: true)
 * - closeOnEscape: Fermer avec la touche Escape (défaut: true)
 */
function Modal({ children, onClose, isOpen = false, title = null, closeOnOverlayClick = true, closeOnEscape = true }) {
  const modalRef = useRef(null);
  const previousActiveElement = useRef(null);

  // Gérer le focus trap
  const handleFocus = useCallback((e) => {
    if (!modalRef.current) return;
    
    const focusableElements = modalRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (!modalRef.current.contains(e.target)) {
      if (e.target === firstElement && e.shiftKey) {
        lastElement.focus();
        e.preventDefault();
      } else if (e.target === lastElement && !e.shiftKey) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  }, []);

  // Gérer la fermeture avec Escape
  const handleKeyDown = useCallback((e) => {
    if (closeOnEscape && e.key === 'Escape') {
      onClose();
    }
  }, [onClose, closeOnEscape]);

  // Sauvegarder l'élément actif et ajouter les event listeners
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement;
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('focusin', handleFocus);
      document.body.style.overflow = 'hidden';
      
      // Focus sur le premier élément focusable
      const focusableElements = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusableElements && focusableElements.length > 0) {
        focusableElements[0].focus();
      }
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocus);
      document.body.style.overflow = '';
      
      if (previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    };
  }, [isOpen, handleKeyDown, handleFocus]);

  // Ne pas afficher si non ouvert
  if (!isOpen) return null;

  // Créer le contenu de la modale
  const modalContent = (
    <div
      className="modal-overlay"
      onClick={closeOnOverlayClick ? onClose : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      <div
        className="modal-content"
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        tabIndex="-1"
      >
        {title && (
          <header className="modal-header">
            <h2 id="modal-title">{title}</h2>
            <button 
              className="close-button" 
              onClick={onClose}
              aria-label="Fermer"
            >
              &times;
            </button>
          </header>
        )}
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );

  // Utiliser un portal pour éviter les problèmes de z-index
  return createPortal(modalContent, document.body);
}

export default Modal;
