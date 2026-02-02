import Image from "next/image";
import { Button } from "@/components/ui/button";
import futurePlanning from "@/assets/future-planning.jpg";
import investmentOutlook from "@/assets/investment-outlook.jpg";
import savingsGoals from "@/assets/savings-goals.jpg";

const guidanceCards = [
  {
    image: futurePlanning,
    alt: "Person standing in desert with hot air balloons at sunset",
    title: "Step into your future",
    description: "Track goals and get insights for your financial future with LifeSync®",
    buttonText: "Discover how",
  },
  {
    image: investmentOutlook,
    alt: "Person at subway station with train passing",
    title: "Trendlines over headlines",
    description: "Our forecasts and potential investment opportunities for the coming year",
    buttonText: "Get the 2026 Outlook",
  },
  {
    image: savingsGoals,
    alt: "Happy family at airport with luggage",
    title: "Savings you can count on",
    description: "Discover how smart saving moves you closer to your goals",
    buttonText: "Grow your savings",
  },
];

export function FinancialGuidance() {
  return (
    <section className="py-16 px-4 md:px-8 lg:px-16 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-12 h-1 bg-coral mx-auto mb-6"></div>
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground">
            Financial guidance and support
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {guidanceCards.map((card, index) => (
            <div
              key={index}
              className="group animate-fade-in"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="overflow-hidden rounded-lg mb-5 relative h-56">
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                {card.title}
              </h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                {card.description}
              </p>
              <Button variant="outline">
                {card.buttonText}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
