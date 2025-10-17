"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
type Expense = {
  id?: string;
  amount: number;
  date: string;
  category?: string;
  description?: string;
};

interface ExpenseChartProps {
  expenses: Expense[];
}

const ExpenseChart = ({ expenses }: ExpenseChartProps) => {
  // Process expenses to get weekly spending trend
  const getWeeklyData = () => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const weeklyTotals: { [key: string]: number } = {
      Mon: 0,
      Tue: 0,
      Wed: 0,
      Thu: 0,
      Fri: 0,
      Sat: 0,
      Sun: 0,
    };

    const today = new Date();
    const currentDayOfWeek = today.getDay();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - (currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1));

    // Filter expenses from this week
    expenses.forEach((expense) => {
      const expenseDate = new Date(expense.date);
      
      // Check if expense is within this week
      if (expenseDate >= weekStart && expenseDate <= today) {
        const dayOfWeek = expenseDate.getDay();
        const dayName = days[dayOfWeek === 0 ? 6 : dayOfWeek - 1];
        weeklyTotals[dayName] += expense.amount || 0;
      }
    });

    // Format data for chart
    return days.map((day) => ({
      name: day,
      amount: parseFloat(weeklyTotals[day].toFixed(2)),
    }));
  };

  const chartData = getWeeklyData();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">
          Weekly Spending Trend
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-muted"
            />
            <XAxis dataKey="name" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: any) =>
                typeof value === "number"
                  ? [`$${value.toFixed(2)}`, "Amount"]
                  : [`$${parseFloat(String(value || 0)).toFixed(2)}`, "Amount"]
              }
            />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--primary))", r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default ExpenseChart;