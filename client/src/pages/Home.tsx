import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { ShoppingItemCard } from "@/components/ShoppingItemCard";
import { AddItemDialog } from "@/components/AddItemDialog";
import { EditItemDialog } from "@/components/EditItemDialog";
import { CategoryFilter } from "@/components/CategoryFilter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogOut, ShoppingBag } from "lucide-react";
import { type ShoppingItem, type InsertShoppingItem, CATEGORIES } from "@shared/schema";

// todo: remove mock functionality - replace with real API calls
const mockItems: ShoppingItem[] = [
  {
    id: "1",
    userId: "user1",
    name: "Chicken Breast",
    category: CATEGORIES.PROTEIN,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    userId: "user1",
    name: "Greek Yogurt",
    category: CATEGORIES.PROTEIN,
    completed: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    userId: "user1",
    name: "Whole Wheat Bread",
    category: CATEGORIES.GROCERIES,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "4",
    userId: "user1",
    name: "Spinach",
    category: CATEGORIES.VEGETABLES,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "5",
    userId: "user1",
    name: "Bananas",
    category: CATEGORIES.FRUITS,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function Home() {
  const { user } = useAuth();
  const [items, setItems] = useState<ShoppingItem[]>(mockItems); // todo: remove mock functionality
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null);

  // todo: remove mock functionality - replace with real API calls
  const handleAddItem = (newItem: InsertShoppingItem) => {
    const item: ShoppingItem = {
      id: Date.now().toString(),
      userId: user?.id || "user1",
      name: newItem.name,
      category: newItem.category,
      completed: newItem.completed || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setItems(prev => [...prev, item]);
    console.log('Added item:', item);
  };

  // todo: remove mock functionality - replace with real API calls
  const handleToggleComplete = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
    console.log('Toggled item:', id);
  };

  // todo: remove mock functionality - replace with real API calls
  const handleUpdateItem = (id: string, updates: Partial<InsertShoppingItem>) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates, updatedAt: new Date() } : item
    ));
    console.log('Updated item:', id, updates);
  };

  // todo: remove mock functionality - replace with real API calls
  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    console.log('Deleted item:', id);
  };

  const filteredItems = selectedCategory 
    ? items.filter(item => item.category === selectedCategory)
    : items;

  const itemCounts = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const completedCount = filteredItems.filter(item => item.completed).length;
  const totalCount = filteredItems.length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold" data-testid="text-app-title">
              ShopList
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user && (
              <>
                <Avatar className="h-8 w-8" data-testid="avatar-user">
                  <AvatarImage src={(user as any).profileImageUrl || undefined} />
                  <AvatarFallback>
                    {((user as any).firstName?.[0] || (user as any).email?.[0] || "U").toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    console.log('Logout triggered'); // todo: remove mock functionality
                    window.location.href = "/api/logout";
                  }}
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 pb-24">
        {/* Progress Summary */}
        <div className="py-6">
          <h2 className="text-2xl font-bold mb-2" data-testid="text-welcome">
            Welcome back{(user as any)?.firstName ? `, ${(user as any).firstName}` : ''}!
          </h2>
          <p className="text-muted-foreground" data-testid="text-progress">
            {totalCount === 0 
              ? "Your shopping list is empty. Add some items to get started!"
              : `${completedCount} of ${totalCount} items completed`
            }
          </p>
        </div>

        {/* Category Filter */}
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          itemCounts={itemCounts}
        />

        {/* Shopping Items */}
        <div className="space-y-3 py-4">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {selectedCategory ? `No ${selectedCategory.toLowerCase()} items` : "No items yet"}
              </h3>
              <p className="text-muted-foreground">
                {selectedCategory 
                  ? `Add some ${selectedCategory.toLowerCase()} to your list`
                  : "Start building your shopping list by adding items"
                }
              </p>
            </div>
          ) : (
            filteredItems
              .sort((a, b) => {
                // Sort by completion status (incomplete first), then by creation date
                if (a.completed !== b.completed) {
                  return a.completed ? 1 : -1;
                }
                return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
              })
              .map((item) => (
                <ShoppingItemCard
                  key={item.id}
                  item={item}
                  onToggleComplete={handleToggleComplete}
                  onEdit={setEditingItem}
                  onDelete={handleDeleteItem}
                />
              ))
          )}
        </div>
      </main>

      {/* Add Item FAB */}
      <AddItemDialog onAddItem={handleAddItem} />

      {/* Edit Item Dialog */}
      <EditItemDialog
        item={editingItem}
        open={!!editingItem}
        onOpenChange={(open) => !open && setEditingItem(null)}
        onUpdateItem={handleUpdateItem}
      />
    </div>
  );
}