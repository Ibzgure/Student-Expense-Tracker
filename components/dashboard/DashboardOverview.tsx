"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { CreditCard, DollarSign, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import ExpenseChart from "./ExpenseChart";
import CategoryBreakdown from "./CategoryBreakdown";
import { getUserExpenses } from "../../lib/expenseService";
import type { Expense } from "../../lib/expenseService";
import type { FC } from "react";

interface StatItem {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: React.ComponentType<{ className?: string }>;
}

const DashboardOverview = () => {
  const { user, isLoaded } = useUser();
  const [stats, setStats] = useState<StatItem[]>([
    {
      title: "Total Expenses",
      value: "$0.00",
      change: "+0%",
      trend: "up",
      icon: DollarSign,
    },
    {
      title: "This Month",
      value: "$0.00",
      change: "0%",
      trend: "down",
      icon: CreditCard,
    },
    {
      title: "Average Daily",
      value: "$0.00",
      change: "+0%",
      trend: "up",
      icon: TrendingUp,
    },
    {
      title: "Budget Left",
      value: "$0.00",
      change: "0%",
      trend: "down",
      icon: TrendingDown,
    },
  ]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded || !user) return;

    const fetchExpenses = async () => {
      try {
        setLoading(true);
        const userExpenses = await getUserExpenses(user.id);
        setExpenses(userExpenses);

        // Calculate stats
        const totalExpenses = userExpenses.reduce(
          (sum: number, exp: Expense) => sum + (exp.amount || 0),
          0
        );

        // Get current month expenses
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const thisMonthExpenses: Expense[] = userExpenses.filter((exp: Expense) => {
          const expDate = new Date(exp.date);
          return (
            expDate.getMonth() === currentMonth &&
            expDate.getFullYear() === currentYear
          );
        });

        const thisMonthTotal = thisMonthExpenses.reduce(
          (sum: number, exp: Expense) => sum + (exp.amount || 0),
          0
        );

        // Calculate average daily (for this month)
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const averageDaily = thisMonthTotal / daysInMonth;

        // Budget left (assuming $1000 monthly budget - adjust as needed)
        const monthlyBudget = 1000;
        const budgetLeft = Math.max(monthlyBudget - thisMonthTotal, 0);

        // Calculate percentage change (simplified - compare with last month)
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
        const lastMonthExpenses = userExpenses.filter((exp) => {
          const expDate = new Date(exp.date);
          return (
            expDate.getMonth() === lastMonth.getMonth() &&
            expDate.getFullYear() === lastMonth.getFullYear()
          );
        });

        const lastMonthTotal = lastMonthExpenses.reduce(
          (sum: number, exp: Expense) => sum + (exp.amount || 0),
          0
        );

        const percentageChange =
          lastMonthTotal > 0
            ? (((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100).toFixed(1)
            : "0";

        // Update stats
        setStats([
          {
            title: "Total Expenses",
            value: `$${totalExpenses.toFixed(2)}`,
            change: `${percentageChange}%`,
            trend: parseFloat(percentageChange) >= 0 ? "up" : "down",
            icon: DollarSign,
          },
          {
            title: "This Month",
            value: `$${thisMonthTotal.toFixed(2)}`,
            change: `${percentageChange}%`,
            trend: parseFloat(percentageChange) >= 0 ? "down" : "up",
            icon: CreditCard,
          },
          {
            title: "Average Daily",
            value: `$${averageDaily.toFixed(2)}`,
            change: "+0%",
            trend: "up",
            icon: TrendingUp,
          },
          {
            title: "Budget Left",
            value: `$${budgetLeft.toFixed(2)}`,
            change: `${((budgetLeft / monthlyBudget) * 100).toFixed(0)}%`,
            trend: budgetLeft > monthlyBudget * 0.2 ? "up" : "down",
            icon: TrendingDown,
          },
        ]);
      } catch (error) {
        console.error("Error fetching expenses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [user, isLoaded]);

  if (!isLoaded || loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-24" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-32 mb-2" />
                <div className="h-4 bg-muted rounded w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-heading font-bold text-foreground">
                {stat.value}
              </div>
              <p
                className={`text-xs ${
                  stat.trend === "up" ? "text-success" : "text-destructive"
                } mt-1`}
              >
                {stat.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        <ExpenseChart expenses={expenses} />
        <CategoryBreakdown expenses={expenses} />
      </div>

      {/* Suggestions Card */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardHeader>
          <CardTitle className="font-heading">💡 Smart Suggestions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2" />
            <div>
              <p className="font-medium text-foreground">
                Reduce dining expenses
              </p>
              <p className="text-sm text-muted-foreground">
                You&apos;ve spent 30% more on dining out this month. Consider meal prepping to save $150.
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-primary rounded-full mt-2" />
            <div>
              <p className="font-medium text-foreground">
                Entertainment budget alert
              </p>
              <p className="text-sm text-muted-foreground">
                You&apos;re approaching your entertainment budget limit. $80 remaining for this month.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardOverview;