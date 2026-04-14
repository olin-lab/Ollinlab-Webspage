export function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t border-border/40 py-8 bg-background">
      <div className="container mx-auto px-4 text-center text-sm text-foreground/60">
        <p>&copy; {currentYear} Ollinlab. All rights reserved.</p>
        <p className="mt-1">Reliable AI for real business problems.</p>
      </div>
    </footer>
  );
}
