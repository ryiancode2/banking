import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import communityService from "@/assets/community-service.jpg";
import communityCommitment from "@/assets/community-commitment.jpg";

const communityCards = [
  {
    image: communityService,
    alt: "Volunteers distributing food boxes at community drive-through event",
    title: "Who we are",
    description: "We help strengthen communities through inclusion, economic empowerment, and sustainability.",
    buttonText: "About Us",
  },
  {
    image: communityCommitment,
    alt: "Two women farmers at a greenhouse farm holding fresh produce",
    title: "Why we're committed to communities",
    description: "We don't just serve our communities—we are our communities. We're committed to helping customers and neighborhoods across the country thrive.",
    buttonText: "Our Stories",
  },
];

export function CommunitySection() {
  return (
    <section className="py-16 px-4 md:px-8 lg:px-16 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-4">
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground mb-4">
            Serving our customers and communities
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            It doesn't happen with one transaction, in one day on the job, or in one quarter. It's earned relationship by relationship.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          {communityCards.map((card, index) => (
            <div
              key={index}
              className="group bg-card rounded-lg overflow-hidden shadow-card hover:shadow-card-hover transition-shadow duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="overflow-hidden relative h-72">
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6 border-l-4 border-l-coral">
                <h3 className="font-serif text-xl font-semibold text-foreground mb-3">
                  {card.title}
                </h3>
                <p className="text-muted-foreground mb-5 leading-relaxed">
                  {card.description}
                </p>
                <Button variant="outline">
                  {card.buttonText}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
