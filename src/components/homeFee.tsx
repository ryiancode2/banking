import Image from "next/image";
import { Button } from "@/components/ui/button";
import homeHero from "@/assets/home-hero.jpg";

export function HeroBanner() {
  return (
    <section className="relative w-full overflow-hidden">
      <div className="relative h-[500px] md:h-[550px] lg:h-[500px]">
        <Image
          src={homeHero}
          alt="Woman with her golden retriever on the front porch of her new home"
          fill
          priority
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/40 to-transparent" />

        <div className="relative h-full max-w-7xl mx-auto px-4 md:px-8 lg:px-16 flex items-center">
          <div className="max-w-md animate-fade-in">
            <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-medium text-foreground mb-4 leading-tight">
              A home of your own
            </h1>
            <p className="text-lg text-foreground/80 mb-6">
              With low down payment options on a fixed-rate mortgage
            </p>
            <Button variant="outline">
              Get started
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
