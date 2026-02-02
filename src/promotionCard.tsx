import { CreditCard, GraduationCap, PiggyBank, ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

const promoCards = [
  {
    icon: CreditCard,
    iconBg: "bg-coral-light",
    iconColor: "text-coral",
    title: "Earn a $200 cash rewards bonus",
    description: "Plus, earn unlimited 2% cash rewards on purchases with $0 annual fee. Terms apply.",
    linkText: "Learn more",
  },
  {
    icon: GraduationCap,
    iconBg: "bg-coral-light",
    iconColor: "text-coral",
    title: "New customer? Say hello to a $125 bonus",
    description: "Open a Clear Access Banking account, great for students & more, complete offer requirements",
    linkText: "See offer details",
  },
  {
    icon: PiggyBank,
    iconBg: "bg-teal-light",
    iconColor: "text-teal",
    title: "Start saving",
    description: "Open an FDIC-insured savings account online in minutes",
    linkText: "Open online",
  },
];

export function PromotionCards() {
  return (
    <section className="py-8 px-4 md:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {promoCards.map((card, index) => (
            <div
              key={index}
              className="bg-card rounded-lg p-6 shadow-card hover:shadow-card-hover transition-shadow duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`w-12 h-12 ${card.iconBg} rounded-lg flex items-center justify-center mb-4`}>
                <card.icon className={`w-6 h-6 ${card.iconColor}`} />
              </div>
              <h3 className="font-serif text-lg font-semibold text-foreground mb-2 leading-tight">
                {card.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                {card.description}
              </p>
              <Button variant="link" className="group">
                {card.linkText}
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          ))}
          
          {/* Interest Rates Card */}
          <div
            className="bg-card rounded-lg p-6 shadow-card hover:shadow-card-hover transition-shadow duration-300 animate-fade-in"
            style={{ animationDelay: "300ms" }}
          >
            <p className="text-sm text-muted-foreground mb-3">Interest rates today</p>
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <div className="text-gold text-4xl font-bold">%</div>
                <div className="absolute -top-1 -right-2 text-gold text-lg">+</div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="h-2 w-16 bg-gold rounded-full"></div>
                <div className="h-2 w-12 bg-gold/60 rounded-full"></div>
                <div className="h-2 w-14 bg-gold/40 rounded-full"></div>
              </div>
            </div>
            <Button variant="link" className="group">
              Check rates
              <ChevronDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
