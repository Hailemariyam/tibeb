import { Rating } from "@tibeb-ui/forms";
import { Badge, Card, CardContent } from "@tibeb-ui/ui";

const products = [
  { name: "Yirgacheffe, washed", origin: "Gedeo zone", rating: 4.7, reviews: 312 },
  { name: "Sidamo, natural", origin: "Sidama", rating: 4.3, reviews: 158 },
  { name: "Harar longberry", origin: "East Hararghe", rating: 3.8, reviews: 74 },
  { name: "Limu, washed", origin: "Jimma zone", rating: null, reviews: 0 },
];

export default function RatingReviews() {
  return (
    <ul className="grid w-full gap-3 sm:grid-cols-2" aria-label="Coffee lots">
      {products.map((product) => (
        <li key={product.name}>
          <Card>
            <CardContent className="grid gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="grid">
                  <span className="font-medium">{product.name}</span>
                  <span className="text-sm text-muted-foreground">{product.origin}</span>
                </div>
                {product.rating !== null && product.rating >= 4.5 ? (
                  <Badge appearance="soft" tone="success">
                    Top rated
                  </Badge>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <Rating readOnly value={product.rating} size="sm" showValue />
                <span className="text-sm text-muted-foreground">
                  {product.reviews > 0 ? `${product.reviews} reviews` : "No reviews yet"}
                </span>
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
