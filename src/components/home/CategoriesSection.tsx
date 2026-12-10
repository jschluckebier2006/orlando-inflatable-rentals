import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import bounceHouseCategoryImg from "@/assets/bounce-house-category.webp";
import bounceSlideComboImg from "@/assets/bounce-slide-combo-category.webp";
import waterSlideCategoryImg from "@/assets/water-slide-category.webp";
import obstacleCourseImg from "@/assets/obstacle-course-category.webp";
import interactiveGamesImg from "@/assets/interactive-games-category.webp";
import concessionsImg from "@/assets/concessions-category.webp";
import tablesChairsImg from "@/assets/tables-chairs-category.webp";
import tentsImg from "@/assets/tents-category.jpg";
const categories = [
  {
    name: "Bounce Houses",
    description: "Fun bounce houses for all ages and themes",
    href: "/bounce-house-rentals",
    image: bounceHouseCategoryImg,
  },
  {
    name: "Bounce & Slide Combos",
    description: "2-in-1 fun with bounce houses and slides combined",
    href: "/bounce-slide-combo-rentals",
    image: bounceSlideComboImg,
  },
  {
    name: "Water & Dry Slides",
    description: "Beat the Florida heat with exciting water slides",
    href: "/water-slide-rentals",
    image: waterSlideCategoryImg,
  },
  {
    name: "Obstacle Courses",
    description: "Challenge guests with thrilling obstacle courses",
    href: "/obstacle-course-rentals",
    image: obstacleCourseImg,
  },
  {
    name: "Interactive Games",
    description: "Engaging games for competitive fun",
    href: "/interactive-game-rentals",
    image: interactiveGamesImg,
  },
  {
    name: "Concessions",
    description: "Popcorn, snow cones, cotton candy & more",
    href: "/concession-rentals",
    image: concessionsImg,
  },
  {
    name: "Tables & Chairs",
    description: "Comfortable seating for all your guests",
    href: "/table-chair-rentals",
    image: tablesChairsImg,
  },
  {
    name: "Tents",
    description: "Shade and shelter for weddings and parties",
    href: "/tent-rentals",
    image: tentsImg,
  },
];
export function CategoriesSection() {
  return (
    <section className="section-padding">
      <div className="container-page">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Welcome to Orlando Inflatables
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            From bounce houses to concessions, we have everything you need to make your event a hit!
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {categories.map((category) => (
            <Link key={category.name} to={category.href}>
              <Card className="h-full card-hover border-2 border-transparent hover:border-primary/20 overflow-hidden">
                {category.image && (
                  <div className="aspect-[16/9] overflow-hidden">
                    <img width={1600} height={900}
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                )}
                <CardContent className="p-3 sm:p-6">
                  <h3 className="font-display text-base sm:text-xl font-semibold text-foreground sm:mb-2">
                    {category.name}
                  </h3>
                  <p className="hidden sm:block text-muted-foreground">{category.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
