import type { ReactNode } from "react";
import {
  BookOpen,
  BriefcaseBusiness,
  Car,
  CircleDollarSign,
  Gift,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
  Zap
} from "lucide-react";

export const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Transport",
  "Bills & Utilities",
  "Shopping",
  "Entertainment",
  "Health",
  "Education",
  "Other"
];

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Bonus",
  "Investments",
  "Gift",
  "Other"
];

export function iconFor(category: string): ReactNode {
  const map: Record<string, ReactNode> = {
    Food: <Utensils size={17} />,
    "Food & Dining": <Utensils size={17} />,
    Transport: <Car size={17} />,
    Bills: <Zap size={17} />,
    "Bills & Utilities": <Zap size={17} />,
    Shopping: <ShoppingBag size={17} />,
    Salary: <BriefcaseBusiness size={17} />,
    Freelance: <Sparkles size={17} />,
    Bonus: <CircleDollarSign size={17} />,
    Investments: <TrendingUp size={17} />,
    Gift: <Gift size={17} />,
    Education: <BookOpen size={17} />,
    Health: <ShieldCheck size={17} />,
    Entertainment: <Gift size={17} />
  };
  return map[category] || <CircleDollarSign size={17} />;
}
