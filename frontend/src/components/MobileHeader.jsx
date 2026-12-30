export default function MobileHeader({ onOpenMenu, isMenuOpen }) {
  return (
    <header className="md:hidden flex items-center justify-between px-gutter-md py-gutter-sm bg-surface-container-lowest border-b border-outline-variant">
      <span className="font-headline text-headline-md text-on-surface">
        Rehearsal Lab
      </span>
      <button
        type="button"
        aria-label="Open groups navigation"
        aria-expanded={isMenuOpen}
        onClick={onOpenMenu}
        className="inline-flex items-center justify-center p-gutter-sm rounded text-on-surface-variant hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span className="material-symbols-outlined">menu</span>
      </button>
    </header>
  );
}
