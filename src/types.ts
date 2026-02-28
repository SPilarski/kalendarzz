export type Category = 'Praca' | 'Osobiste' | 'Pilne' | 'Zdrowie' | 'Towarzyskie';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: string; // ISO string
  category: Category;
  isCompleted: boolean;
}

export const CATEGORIES: Category[] = ['Praca', 'Osobiste', 'Pilne', 'Zdrowie', 'Towarzyskie'];

export const CATEGORY_COLORS: Record<Category, string> = {
  Praca: 'bg-blue-500',
  Osobiste: 'bg-green-500',
  Pilne: 'bg-red-500',
  Zdrowie: 'bg-purple-500',
  Towarzyskie: 'bg-amber-500',
};
