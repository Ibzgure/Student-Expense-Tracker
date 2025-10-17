"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

// Local Expense type to avoid missing module error
type Expense = {
  id?: string;
  amount: number;
  category?: string;
  date?: string;
  description?: string;
};

interface CategoryBreakdownProps {
  expenses: Expense[];
}

const CategoryBreakdown = ({ expenses }: CategoryBreakdownProps) => {
  const categoryColors: { [key: string]: string } = {
    Food: "#F87171",
    Transport: "#60A5FA",
    Entertainment: "#FBBF24",
    Shopping: "#34D399",
    Other: "#A78BFA",
  };

  // Process expenses by category
  const getCategoryData = () => {
    const categoryTotals: { [key: string]: number } = {};

    expenses.forEach((expense) => {
      const category = expense.category || "Other";
      categoryTotals[category] =
        (categoryTotals[category] || 0) + (expense.amount || 0);
    });

    // Convert to array format for PieChart
    const data = Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2)),
      color: categoryColors[name] || "#E5E7EB",
    }));

    return data.length > 0
      ? data
      : [
          { name: "No Data", value: 0, color: "#E5E7EB" },
        ];
  };

  const data = getCategoryData();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Category Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length > 0 && data[0].name !== "No Data" ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "transparent",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value) => {
                  const num = Number(value);
                  return isNaN(num) ? String(value) : `$${num.toFixed(2)}`;
                }}
              />
              <Legend className="text-xs" />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No expense data available
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CategoryBreakdown;