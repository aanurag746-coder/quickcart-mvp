export type Product = {
  id: string;
  name: string;
  name_hi: string;
  category: string;
  category_hi: string;
  price_paise: number;
  unit: string;
  emoji: string;
  in_stock: boolean;
};

export const demoProducts: Product[] = [
  { id: "demo-1", name: "Fresh Milk", name_hi: "ताज़ा दूध", category: "Dairy", category_hi: "डेयरी", price_paise: 6000, unit: "1 L", emoji: "🥛", in_stock: true },
  { id: "demo-2", name: "Banana", name_hi: "केला", category: "Fruits", category_hi: "फल", price_paise: 4500, unit: "1 dozen", emoji: "🍌", in_stock: true },
  { id: "demo-3", name: "Tomato", name_hi: "टमाटर", category: "Vegetables", category_hi: "सब्ज़ियाँ", price_paise: 3000, unit: "1 kg", emoji: "🍅", in_stock: true },
  { id: "demo-4", name: "Potato", name_hi: "आलू", category: "Vegetables", category_hi: "सब्ज़ियाँ", price_paise: 2800, unit: "1 kg", emoji: "🥔", in_stock: true },
  { id: "demo-5", name: "Apples", name_hi: "सेब", category: "Fruits", category_hi: "फल", price_paise: 14000, unit: "1 kg", emoji: "🍎", in_stock: true },
  { id: "demo-6", name: "Bread", name_hi: "ब्रेड", category: "Bakery", category_hi: "बेकरी", price_paise: 4000, unit: "1 pack", emoji: "🍞", in_stock: true },
  { id: "demo-7", name: "Bath Soap", name_hi: "नहाने का साबुन", category: "Personal Care", category_hi: "पर्सनल केयर", price_paise: 3500, unit: "1 bar", emoji: "🧼", in_stock: true },
  { id: "demo-8", name: "Potato Chips", name_hi: "आलू चिप्स", category: "Snacks", category_hi: "स्नैक्स", price_paise: 2000, unit: "1 pack", emoji: "🍟", in_stock: true },
  { id: "demo-9", name: "Orange Juice", name_hi: "संतरे का जूस", category: "Beverages", category_hi: "पेय पदार्थ", price_paise: 8500, unit: "1 L", emoji: "🧃", in_stock: true },
  { id: "demo-10", name: "Dishwash Liquid", name_hi: "बर्तन धोने का लिक्विड", category: "Home Care", category_hi: "होम केयर", price_paise: 9900, unit: "500 ml", emoji: "🧴", in_stock: true }
];
