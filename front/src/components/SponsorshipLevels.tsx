import { Crown, User, Users, Award, Trophy, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface SponsorLevel {
  name: string;
  status: string;
  requiredReferrals: number;
  benefits: string[];
  icon: React.ReactNode;
}

const sponsorLevels: SponsorLevel[] = [
  {
    name: "Esclave ASC",
    status: "Niveau 1",
    requiredReferrals: 1,
    benefits: [
      "0% des gains des filleuls actifs",
      "0.5% des recharges des filleuls actifs",
      "Badge Esclave exclusif"
    ],
    icon: <Users />,
  },
  {
    name: "Paysan ASC",
    status: "Niveau 2",
    requiredReferrals: 3,
    benefits: [
      "0% des gains des filleuls actifs",
      "1% des recharges des filleuls actifs",
      "Badge Paysan exclusif"
    ],
    icon: <User />,
  },
  {
    name: "Roturier ASC",
    status: "Niveau 3",
    requiredReferrals: 10,
    benefits: [
      "2% des gains des filleuls actifs",
      "2% des recharges des filleuls actifs",
      "Badge Roturier exclusif"
    ],
    icon: <Trophy />,
  },
  {
    name: "Noble ASC",
    status: "Niveau 4",
    requiredReferrals: 50,
    benefits: [
      "5% des gains des filleuls actifs",
      "4% des recharges des filleuls actifs",
      "Badge Noble exclusif"
    ],
    icon: <Star />,
  },
  {
    name: "Chef de caste",
    status: "Niveau 5",
    requiredReferrals: 100,
    benefits: [
      "10% des gains des filleuls actifs",
      "5% des recharges des filleuls actifs",
      "Badge Chef de caste exclusif",
    ],
    icon: <Crown />,
  },
  {
    name: "Gouverneur ASC",
    status: "Niveau 6",
    requiredReferrals: 200,
    benefits: [
      "15% des gains des filleuls actifs",
      "5% des recharges des filleuls actifs",
      "Badge Gouverneur exclusif",
      
    ],
    icon: <Award />,
  },
  {
    name: "Roi ASC",
    status: "Niveau 7",
    requiredReferrals: 500,
    benefits: [
      "20% des gains des filleuls actifs",
      "7% des recharges des filleuls actifs",
      "Badge Roi exclusif",
      
    ],
    icon: <Crown />,
  },
  {
    name: "Empereur ASC",
    status: "Niveau 8",
    requiredReferrals: 1000,
    benefits: [
      "25% des gains des filleuls actifs",
      "10% des recharges des filleuls actifs",
      "Badge Empereur exclusif",
    ],
    icon: <Crown />,
  }
];

const SponsorshipLevels = () => {
  return (
    <div className="py-12 bg-white dark:bg-black">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
            Système de <span className="text-primary">Parrainage</span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Parrainez des joueurs et gagnez un pourcentage de leurs gains et recharges. Plus vous avez de filleuls actifs, plus votre niveau augmente !
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {sponsorLevels.map((level) => (
            <Card key={level.name} className="flex flex-col transition-all duration-300 hover:border-primary dark:hover:border-primary hover:shadow-lg hover:-translate-y-1">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <Badge variant="outline">
                    {level.status}
                  </Badge>
                  <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center text-accent">
                    {level.icon}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col flex-grow">
                <h3 className="text-xl font-bold mb-1 text-foreground">{level.name}</h3>
                <p className="text-sm mb-4 text-muted-foreground">{level.requiredReferrals} filleuls actifs requis</p>

                <div className="space-y-2 flex-grow">
                  {level.benefits.map((benefit, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary"></div>
                      <span className="text-sm text-foreground/80">{benefit}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SponsorshipLevels;
