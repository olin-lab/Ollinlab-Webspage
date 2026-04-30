import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Free Tools', href: '/receipt-analyzer' },
  { label: 'What We Do', href: '/#use-cases' },
  { label: 'Who We Are', href: '/#about' },
  { label: 'Pricing', href: '/#pricing' },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/images/ollin-icon.png" alt="Ollinlab icon" width={28} height={28} className="dark:invert" />
          <span className="font-brand text-3xl text-primary">Ollinlab</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <Button size="sm" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground ml-2">
            <Link href="/#contact">Contact</Link>
          </Button>
        </nav>

        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9">
                <Menu className="h-4 w-4" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="grid gap-4 py-6">
                <Link href="/" className="flex items-center gap-2 mb-4">
                  <span className="font-brand text-3xl text-primary">Ollinlab</span>
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="flex w-full items-center py-2 text-base font-medium hover:text-accent transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/#contact"
                  className="flex w-full items-center py-2 text-base font-medium text-accent hover:text-accent/80 transition-colors"
                >
                  Contact
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
